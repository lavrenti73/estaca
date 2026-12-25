// Playing alone: new goods land in the own chest before the bar changes and the computer plays.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules, scripts } from "./load.mjs";

const { Card, Game, Pile, Rival } = loadRules();
const { controlsOf, pageWith, screen } = loadPage();
const code = scripts.at(-1).code;
const FLIGHT = Number(code.match(/const GOOD_FLIES = (\d+)/)[1]);

// The player has just laid a card that won these goods, and has them. Now it is the turn of the computer.
function afterWinning(goods, { rival = new Rival("Owl"), winner = 1 } = {}) {
  const pile = Object.assign(new Pile(), { cards: Array(30).fill("PPPP") });
  const game = new Game(pile, new Card("PPPP"), 2, rival, true), { civilisation } = game;
  game.player = 2;
  civilisation.goods[0] = { W: 2, O: 1, L: 0, M: 0 };
  civilisation.goods[1] = { W: 0, O: 0, L: 0, M: 2 };
  civilisation.brought = goods.map((good) => ({ good, player: winner, row: 0, column: 0 }));
  for (const good of goods) civilisation.goods[winner - 1][good] += 1;
  const page = pageWith(game);
  page.flights.keepOwnChest();
  return page;
}
const numbersIn = (chest) => [...chest.matchAll(/<\/svg>(\d+)<\/span>/g)].map(([, number]) => Number(number));
const chestOf = (page) => numbersIn(page.banner.coins(page.banner.inBar)).slice(1); // without the coins
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

test("D454: alone, the own chest stays in the bar, and each number goes up when its good lands", () => {
  const page = afterWinning(["L", "L"]);
  assert.equal(page.banner.inBar, 1);
  same(chestOf(page), [2, 1, 0, 0]);
  page.flights.landIn("L");
  same(chestOf(page), [2, 1, 1, 0]);
  page.flights.landIn("L");
  same(chestOf(page), [2, 1, 2, 0]);
  page.flights.landIn("L"); // nothing more is on its way
  same(chestOf(page), [2, 1, 2, 0]);
});

test("D454: the goods belong to the player at once, only the picture waits", () => {
  same(afterWinning(["L", "L"]).game.civilisation.goods[0], { W: 2, O: 1, L: 2, M: 0 });
});

test("D454: the bar changes at once when the player won nothing, the computer won the goods, or two people play", () => {
  for (const page of [afterWinning([]), afterWinning(["W"], { winner: 2 }), afterWinning(["W"], { rival: null })]) {
    assert.equal(page.flights.ownChest, null);
    assert.equal(page.banner.inBar, 2);
  }
});

// What the computer does, and after how many milliseconds.
async function rivalsStart(ownChest) {
  const start = performance.now(), said = {};
  const page = { game: { rival: new Rival("Owl"), rivalsDeed: {} }, flights: { ownChest }, waitsForAge: false, crumbling: false };
  page.flights.letChestGo = () => { said.chest = performance.now() - start; page.flights.ownChest = null; };
  const controls = controlsOf(page);
  await new Promise((done) => {
    controls.letRivalAct = async () => { said.plays = performance.now() - start; done(); return false; };
    controls.playRival();
  });
  return said;
}

test("D455: the bar stays until the goods have landed and a moment more, and only then the computer begins", async () => {
  assert.equal(afterWinning(["W"]).flights.ownChest.stays, FLIGHT + 800);
  const { chest, plays } = await rivalsStart({ coming: [], stays: 1500 });
  assert.ok(chest >= 1490, `the bar changed after ${chest}`);
  assert.ok(plays - chest >= 490 && plays - chest < 1000, `it began ${plays - chest} later`);
});

test("D455: when nothing was won the computer waits 1.1 seconds, as before", async () => {
  const { chest, plays } = await rivalsStart(null);
  assert.equal(chest, undefined);
  assert.ok(plays >= 1090 && plays < 1400, `it began after ${plays}`);
});

test("D456: when nothing moves, the new numbers are there at once and stay for a moment", () => {
  screen.lessMotion = true;
  try {
    const page = afterWinning(["L", "L"]);
    same(chestOf(page), [2, 1, 2, 0]);
    assert.equal(page.flights.ownChest.stays, 800);
  } finally {
    screen.lessMotion = false;
  }
});

test("D456: a new game ends the waiting", async () => {
  const page = { game: { rival: new Rival("Owl") }, flights: { ownChest: { coming: [], stays: 50 }, letChestGo: () => assert.fail("the old game went on") } };
  const controls = controlsOf(page);
  const waiting = controls.playRival();
  page.game = {};
  await waiting;
  assert.match(code, /start\(game\) \{[\s\S]*?this\.flights\.begin\(\);[\s\S]*?\n {2}\}/);
});
