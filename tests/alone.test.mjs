// Playing alone on a tablet or a computer: one bar for the player, and a small plate for the computer.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile, Rival } = loadRules();
const { View, controlsOf, pageWith, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const numbersIn = (chest) => [...chest.matchAll(/<\/svg>(\d+)<\/span>/g)].map(([, number]) => Number(number));

// The player has just won these goods, and now it is the turn of the Fox.
function foxesTurn(won = []) {
  const pile = Object.assign(new Pile(), { cards: Array(30).fill("PPPP") });
  const game = new Game(pile, new Card("PPPP"), 2, new Rival("Fox"), true), { civilisation } = game;
  game.player = 2;
  civilisation.goods[0] = { W: 2, O: 1, L: won.length, M: 0 };
  civilisation.goods[1] = { W: 0, O: 0, L: 0, M: 4 };
  civilisation.brought = won.map((good) => ({ good, player: 1, row: 0, column: 0 }));
  const page = pageWith(game);
  page.view.alone = true;
  page.flights.keepOwnChest();
  return page;
}

test("D473: alone, there is one bar on tablets and computers, and phones keep their panel", () => {
  const layout = (width, height, alone = true) => View.layoutFor({ width, height }, false, 2, alone);
  for (const [width, height] of [[1180, 820], [820, 1180], [1440, 900], [660, 500]]) assert.equal(layout(width, height), "alone");
  assert.equal(layout(844, 390), "beside", "a phone held sideways");
  assert.equal(layout(390, 844), "below", "a phone");
  assert.equal(layout(659, 700), "below");
  assert.equal(layout(1180, 820, false), "beside", "two people on a computer");
  assert.match(html, /\.ownbar:not\(\.over\) #panel \{[^}]*width: 566px/);
});

test("D474: the bar keeps the chest of the player on the turn of the computer, and only the border goes", () => {
  const { banner } = foxesTurn();
  assert.equal(banner.inBar, 1);
  assert.equal(banner.whoseTurn, 2);
  same(numbersIn(banner.coins(banner.inBar)), [3, 2, 1, 0, 0]);
  assert.doesNotMatch(banner.plateOf(1), / now"/);
  assert.match(banner.plateOf(2), / now"/);
});

test("D474: goods land in the chest while the computer already plays", async () => {
  const page = foxesTurn(["L", "L"]);
  const fish = () => numbersIn(page.banner.coins(1))[3];
  assert.equal(page.banner.whoseTurn, 2, "nothing waits for the goods");
  assert.equal(fish(), 0);
  const start = performance.now(), controls = controlsOf(page);
  page.flights.letChestGo = () => assert.fail("the chest is always there");
  await new Promise((done) => {
    controls.letRivalAct = async () => { done(); return false; };
    Object.defineProperty(page.game, "rivalsDeed", { get: () => ({}) });
    controls.playRival();
  });
  const waited = performance.now() - start;
  assert.ok(waited >= 1090 && waited < 1500, `the computer began after ${waited}`);
  assert.equal(fish(), 0, "they still fly");
  page.flights.landIn("L");
  page.flights.landIn("L");
  assert.equal(fish(), 2);
  assert.equal(page.flights.ownChest, null);
});

test("D475: the plate of the computer has its flag, head, points and own goods", () => {
  const { banner, game } = foxesTurn();
  game.score.totals[1] = 117;
  const plate = banner.plateOf(2);
  assert.match(plate, /class="flag"[\s\S]*class="head"[\s\S]*<b>117<\/b>/);
  same(numbersIn(banner.coins(2)), [3, 0, 0, 0, 4]);
  assert.match(html, /\.ownbar:not\(\.over\) #other \{[^}]*width: 346px; height: 52px/);
});

test("D476: the card of the computer lies beside its plate, and that of the player in the bar", () => {
  const { banner, game } = foxesTurn();
  same(banner.shownCards, { own: null, theirs: null });
  game.reveal();
  assert.equal(banner.shownCards.theirs, game.hand);
  assert.equal(banner.shownCards.own, null);
  game.player = 1;
  assert.equal(banner.shownCards.own, game.hand);
  assert.equal(banner.shownCards.theirs, null);
  game.player = 2;
  banner.view.alone = false;
  assert.equal(banner.shownCards.own, game.hand, "on a phone there is one place for both");
});

test("D477: the map gives up its upper part only when a card, or a square next to one, would lie below the plate", () => {
  const view = { middle: { x: 50, y: 50 }, cardSize: 60 }, free = { left: 0, top: 0, width: 1180, height: 732 };
  const plate = { left: 828, right: 1174, top: 6, bottom: 58 };
  const at = (row, column) => View.liesBelow(plate, [{ row, column }], view, free);
  assert.equal(at(0, 0), false);
  assert.equal(at(-5, 0), false, "above, but not at the corner");
  assert.equal(at(0, 6), false, "at the side, but not above");
  assert.equal(at(-6, 6), true, "a card below the plate");
  assert.equal(at(-5, 6), true, "the square above this card");
  assert.equal(at(-4, 3), false, "only a corner of its neighbours comes near");
});

// A card for which a coin helps in every game: its road comes to a meadow with a free square behind it.
function coinTurn({ player, alone = true, withCivilisation = true }) {
  const pile = Object.assign(new Pile(), { cards: Array(30).fill("PPPP") });
  const game = new Game(pile, new Card("CPCP"), 2, new Rival("Fox"), withCivilisation);
  game.player = player;
  game.hand = new Card("RPPP");
  const page = pageWith(game);
  page.view.alone = alone;
  const classes = new Set(), said = {};
  screen.elements.purse = {
    classList: { toggle: (name, isOn) => (isOn ? classes.add(name) : classes.delete(name)) },
    setAttribute: (name, value) => (said[name] = String(value)),
  };
  const drawn = () => (page.banner.drawPurse(), [...classes].sort());
  return { game, banner: page.banner, drawn, said };
}

test("D631: when the Fox takes a coin, the chest of the player stays quiet and that of the Fox shows it", () => {
  for (const withCivilisation of [true, false]) {
    const { game, banner, drawn, said } = coinTurn({ player: 2, withCivilisation });
    assert.equal(game.canPay, true);
    same(drawn(), []);
    game.takeCoin();
    assert.equal(game.coinTaken, true);
    same(drawn(), []);
    assert.equal(said["aria-pressed"], "false");
    assert.doesNotMatch(said["aria-label"], /Put the coin back/);
    same([banner.hasTaken(1), banner.hasTaken(2)], [false, true]);
  }
  assert.match(html, /#other \.purse\.taken/);
});

test("D631: the own coin still glows when it helps, and stands higher when it is taken", () => {
  const { game, banner, drawn, said } = coinTurn({ player: 1 });
  same(drawn(), ["helps"]);
  game.takeCoin();
  same(drawn(), ["helps", "taken"]);
  assert.equal(said["aria-pressed"], "true");
  same([banner.hasTaken(1), banner.hasTaken(2)], [true, false]);
});

test("D631: on a phone the one chest is that of the Fox in its turn, so its coin shows there", () => {
  const { game, drawn } = coinTurn({ player: 2, alone: false });
  same(drawn(), []);
  game.takeCoin();
  same(drawn(), ["helps", "taken"]);
});
