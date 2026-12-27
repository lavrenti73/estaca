// The faults that the second code review found, each at the place where it happened.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile, Rival } = loadRules();
const { Banner, Statue, controlsOf, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// The computer has its turn. "said" is what the console got.
function rivalsTurn({ cards = Array(30).fill("PPPP"), withCivilisation = true } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards }), new Card("PPPP"), 2, new Rival("Owl"), withCivilisation);
  game.player = 2;
  const said = [];
  screen.console.error = (...words) => said.push(words);
  const page = {
    game, crumbling: false, waitsForAge: false, changing: false, openSite: null, kept: null, drawn: 0, sounds: { play() {} },
    view: { alone: true, bringIntoView() {} },
    flights: { ownChest: null, keepOwnChest() {} },
    async draw() { page.drawn++; },
    afterCard() {},
    give() { game.give(page.kept); },
  };
  return { game, page, said, controls: controlsOf(page) };
}

test("D482: the game also starts in a browser that blocks saving, and the box is off then", () => {
  screen.storage = () => { throw new Error("The operation is insecure."); };
  try {
    const controls = controlsOf({});
    assert.equal(controls.wantedLastTime(), false);
    assert.doesNotThrow(() => controls.remember(true));
  } finally {
    screen.storage = null;
  }
});

test("D483: whoever reveals a card without giving leaves no choice to the next player", () => {
  const game = new Game(undefined, undefined, 2, null, true);
  const page = { game, kept: "M", draw() {} };
  controlsOf(page).reveal();
  assert.notEqual(game.hand, null);
  assert.equal(page.kept, null);
});

test("D483: the computer gives what it has most of, whatever a person chose to keep", async () => {
  const { game, page, controls } = rivalsTurn();
  game.civilisation.goods[1] = { W: 1, O: 1, L: 1, M: 1 };
  page.kept = "W";
  await controls.playRival();
  same(game.civilisation.goods[1], { W: 0, O: 0, L: 0, M: 1 });
});

test("D484: a fault while the computer builds, or in its first moment of thinking, does not end the game", async () => {
  const faults = [
    (rival) => { rival.chooseDeed = () => { throw new Error("a fault"); }; },
    (rival) => { rival.think = function* () { throw new Error("a fault"); }; },
  ];
  await Promise.all(faults.map(async (breakIt) => {
    const { game, page, controls } = rivalsTurn();
    breakIt(game.rival);
    await controls.playRival();
    same([game.board.cards.length, game.player, game.hand], [2, 1, null]);
    assert.ok(page.drawn > 0);
  }));
});

test("D484: the fault is told, not hidden, and a coin that was taken goes back", async () => {
  const { game, said, controls } = rivalsTurn({ withCivilisation: false });
  game.rival.think = function* () { game.coinTaken = true; throw new Error("a fault"); };
  await controls.playRival();
  same([said.length, game.coins, game.coinTaken, game.board.cards.length], [1, [3, 3], false, 2]);
});

test("D484: a fault after a new game began changes nothing in it", async () => {
  const { page, controls } = rivalsTurn();
  const next = new Game();
  page.game.rival.think = function* () { page.game = next; throw new Error("a fault"); };
  await controls.playRival();
  same([next.board.cards.length, next.hand], [1, null]);
});

test("D485: when no card fits any more after the computer has built, its last turn comes, and then that of the player", async () => {
  const { game, page, said, controls } = rivalsTurn();
  let deeds = 1;
  game.rival.chooseDeed = () => (deeds-- > 0 ? {} : null);
  controls.letRivalAct = async () => { game.pile.cards = []; return true; };
  await controls.playRival();
  same([game.persians.heard, game.isLastRound, game.player, game.hand, said], [1, true, 1, null, []]);
  assert.ok(page.drawn > 0, "the last round is drawn");
});

test("D486: alone, a tap on the chest of the computer opens no list, also while it plays", () => {
  const { game, page, controls } = rivalsTurn();
  const opened = [];
  page.banner = Object.assign(Object.create(Banner.prototype), { page, view: page.view });
  page.priceList = { open: (player) => opened.push(player) };
  const purse = { closest: () => purse };
  controls.tapOther(purse);
  game.player = 1;
  controls.tapOther(purse);
  same(opened, [2, 2]); // the list of the computer, which nobody sees: see PriceList.isFor
});

test("D487: a building, a gift and a fish are paid first, and a payment that fails gives no points", () => {
  const game = new Game(undefined, undefined, 2, null, true);
  game.civilisation.goods[0] = { W: 1, O: 1, L: 1, M: 0 };
  game.civilisation.pay = () => { throw new Error("a fault"); };
  assert.throws(() => game.give());
  same([game.score.totals, game.civilisation.ages.stones], [[0, 0], []]);
});

test("D488: the plate of Athena shows as many stones as the rules give", () => {
  const game = new Game(undefined, undefined, 2, null, true);
  const { ages } = game.civilisation;
  ages.addBuilding();
  ages.addThanks();
  assert.equal(ages.stones.length, 2);
  const ways = new Map(Statue.waysToFinish({ ages, scourges: { out: "scylla", awaited: [] } }).map(({ way, number }) => [way, number]));
  same([ways.get("missing"), ways.get("building")], [ages.missing, "+1"]);
});

test("D489: a card is laid somewhere, turned until it fits, and never for a coin", () => {
  const game = new Game(Object.assign(new Pile(), { cards: ["PPPR", "PPPR"] }), new Card("PPRP"));
  game.reveal();
  game.board.put(new Card("PPPP"), 0, 1, 0);
  game.board.put(new Card("PPPP"), 0, -1, 0);
  game.board.put(new Card("PPPP"), -1, 0, 0);
  game.coinTaken = true;
  game.layAnywhere();
  same([game.board.cards.length, game.hand, game.coinTaken, game.coins, game.player], [5, null, false, [3, 3], 2]);
  const { row, column } = game.newest;
  assert.equal(game.board.misfits(new Card("PPPP"), row, column), null, "it lies there");
});
