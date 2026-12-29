// The gate of Hades, the underworld below it, and the shades (step 71).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const rules = loadRules();
const { Card, Game, Pile, Rival, RivalBelow, Underworld } = rules;
const { MapTurn, Controls, Shades, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const HADES = "hades", FIRST = () => 0;
const long = read("LENGTHS").long;

// Draws the whole pile and says at which tile the gate came.
function gateIn(game) {
  const all = game.pile.left;
  for (let i = 1; i <= all; i++) if (game.pile.next().holds === HADES) return i;
  return null;
}
// An underworld with these tiles in the hands of the players, one after the other.
function below(players, ...edges) {
  const game = new Underworld(players, null, FIRST);
  game.pile.cards = edges.toReversed();
  return game;
}
function lay(game, row, column, turns = 0) {
  game.reveal();
  for (let i = 0; i < turns; i++) game.turn();
  game.choose(row, column);
  game.choose(row, column);
  assert.equal(game.hand, null, "the tile fits there");
}
function playAll(game) {
  const owl = new RivalBelow("Owl");
  while (!game.isDone) {
    game.reveal();
    const move = owl.chooseMove(game.viewForRival);
    game.prepare(move);
    game.choose(move.row, move.column);
    game.choose(move.row, move.column);
  }
  return game;
}

test("D1301: one gate of Hades is in every pile, in the first half but not too early, and the pile is as high as before", () => {
  for (const [length, all, first, last] of [[undefined, 96, 24, 48], [long, 144, 36, 72]])
    for (const withAges of [true, false])
      for (let i = 0; i < 40; i++) {
        const game = Game.for(2, null, withAges, length);
        assert.equal(game.pile.left, all);
        const at = gateIn(game);
        assert.ok(at > first && at <= last, `${at} of ${all}`);
        assert.equal(gateIn(game), null, "there is only one");
      }
});
test("D1301: a new age and its temples never take the gate away", () => {
  const { pile } = Game.for(2, null, true);
  for (const age of [2, 3, 4]) pile.bringIn(age);
  assert.equal(pile.left, 96);
  assert.ok(gateIn({ pile }) !== null);
});
test("D1302: the gate fits beside every tile, and a strange land still only into a hole", () => {
  const { board } = new Game(new Pile(), new Card("CLMO"));
  same(board.places(new Card("XXXX", HADES)).length, 4);
  same(board.places(new Card("XXXX", "hydra")).length, 0);
});
test("D1313: the Owl and the Fox can lay it, and the gate itself brings nothing", () => {
  for (const name of ["Owl", "Fox"]) {
    const game = Game.for(2, new Rival(name), true);
    game.pile.gateAt = game.pile.cards.length;
    game.player = 2;
    game.playRival();
    assert.ok(game.isAtGate);
    same([game.tricks.size, game.player], [0, 1]);
  }
});
test("D1303: 12 tiles for each of two players, 10 for three and 8 for four, and then it is done", () => {
  for (const [players, all] of [[2, 24], [3, 30], [4, 32]]) {
    const game = new Underworld(players);
    assert.equal(game.pile.left, all);
    playAll(game);
    same([game.laid, game.isDone, game.over], [all, true, false]);
  }
});
test("D1304: a labyrinth brings 3 points a tile and a field 2, to those who built them, and nothing else comes from below", () => {
  const game = below(2, "PPHP", "APPP");
  lay(game, -1, 0); // the gate closes it at once: 3, and 2 for the last tile
  same(game.score.totals, [5, 0]);
  lay(game, 1, 0);
  same(game.score.totals, [5, 4]);
  assert.equal(game.board.minotaur.place, null, "no Minotaur comes out");
  same([game.civilisation, game.scourges, game.sinking, game.coins], [null, null, null, [0, 0]]);
});
test("D1305: a shade wakes on an open field, and after every tile it goes one tile further, never back if it can go on", () => {
  const game = below(2, "PAPP");
  lay(game, 1, 0); // the field looks to the right, where nothing lies yet
  same(game.shades.map(({ at }) => at), [{ row: 1, column: 0 }]);
  const all = playAll(new Underworld(2)).shades;
  assert.ok(all.length > 0 && all.length <= 8);
  const steps = new Underworld(2, null);
  let before = [];
  while (!steps.isDone) {
    steps.reveal();
    while (steps.places.length === 0) steps.turn();
    const square = steps.places[0];
    steps.choose(square.row, square.column); steps.choose(square.row, square.column);
    const now = steps.free.map(({ id, at }) => ({ id, ...at }));
    for (const one of now) {
      const old = before.find(({ id }) => id === one.id);
      if (old) assert.ok(Math.abs(old.row - one.row) + Math.abs(old.column - one.column) <= 1);
    }
    assert.equal(new Set(now.map(({ row, column }) => `${row},${column}`)).size, now.length, "never two on one tile");
    assert.ok(now.every((one) => !steps.board.at(one.row, one.column).card.isStrange), "never at the gate");
    before = now;
  }
});
test("D1306: who stands on a tile of a structure that closes is caught: 1, 2, 3... points for every player", () => {
  const game = below(3, "PPPP");
  const cards = new Set([{ row: 5, column: 5 }, { row: 5, column: 6 }]);
  game.shades = [{ id: 0, at: { row: 5, column: 5 }, caught: 0 }, { id: 1, at: { row: 5, column: 6 }, caught: 0 }, { id: 2, at: { row: 9, column: 9 }, caught: 0 }];
  game.catchShades([{ cards }]);
  same([game.score.totals, game.caught, game.free.length, game.catches.map(({ points }) => points)], [[3, 3, 3], 2, 1, [1, 2]]);
  game.catchShades([{ cards: new Set([{ row: 9, column: 9 }]) }]);
  same([game.score.totals, Underworld.pointsFor(8)], [[6, 6, 6], 36]);
});
// Controls with a page that only writes down what is asked of it.
function controlsWith(game) {
  const told = [], page = { game, afterCard: () => told.push("news"), flights: { keepOwnChest() {} }, draw: async () => told.push("draw"), turn: { go: () => told.push("turn") } };
  const controls = Object.assign(Object.create(Controls.prototype), { page, placeForFocus: () => ({ focus() {} }), playRival: () => told.push("rival") });
  return { controls, told };
}
test("D1307: the map turns at once when the gate lies, and what the gate has brought is shown after the way back", async () => {
  const game = Game.for(2, null, true);
  game.pile.gateAt = game.pile.cards.length;
  game.reveal();
  assert.equal(game.hand.holds, HADES);
  const [{ row, column }] = game.places, { controls, told } = controlsWith(game);
  await controls.choose(row, column);
  same(told, ["draw"]); // the first tap only shows it there
  await controls.choose(row, column);
  same(told, ["draw", "turn"]);
  await controls.showMove(game);
  same(told, ["draw", "turn", "news", "draw"]);
});
test("D1307: the map turns back after the last tile below, once its points were shown", async () => {
  const game = new Underworld(2);
  game.pile.cards.length = 1;
  game.reveal();
  while (game.places.length === 0) game.turn();
  const [{ row, column }] = game.places, { controls, told } = controlsWith(game);
  await controls.choose(row, column);
  await controls.choose(row, column);
  same(told, ["draw", "news", "draw", "turn"]);
});
test("D1310: Cerberus has two recordings of his own, one for a poke and one for the moment when the underworld opens", () => {
  same([read("SOUND").hades.tape, read("SOUND").growl.tape], ["bark", "growl"]);
  for (const name of ["bark", "growl"]) assert.match(html, new RegExp(`^  ${name}: "[A-Za-z0-9+/=]{10000,30000}"`, "m"));
});
test("D1307: while the map turns nobody can play, and the Owl and the Fox wait", () => {
  const page = pageWith(Game.for(2, null, true));
  const controls = Object.assign(Object.create(Controls.prototype), { page });
  assert.ok(controls.mayPlay && !page.showsScene);
  page.turn.isOn = true;
  assert.ok(!controls.mayPlay && page.showsScene);
});
test("D1308: from below the island is turned over like in a mirror, and the gate stays in its place", () => {
  const view = { middle: { x: 250, y: -80 }, cardSize: 60 }, gate = { row: -2, column: 3 };
  const other = MapTurn.mirrored(view, gate);
  const farAbove = { x: gate.column * 100 + 50 - view.middle.x, y: gate.row * 100 + 50 - view.middle.y };
  const farBelow = { x: 50 - other.middle.x, y: 50 - other.middle.y };
  same([farBelow.x, farBelow.y, other.cardSize], [-farAbove.x, farAbove.y, 60]);
});
test("D1309: the chests below are those of the game above, and the shades that are free haunt the map without changing it", () => {
  const above = Game.for(2, null, true), page = pageWith(above);
  above.civilisation.goods[0].W = 7;
  page.game = new Underworld(2);
  page.turn.above = { game: above };
  assert.equal(page.banner.goodsOf(1).W, 7);
  page.game = above;
  page.turn.above = null;
  const totals = [...above.score.totals], shades = new Shades(page);
  shades.haunt(3, { row: 0, column: 0 });
  shades.draw = () => {}; // there is no map to draw on
  for (let i = 0; i < 600; i++) shades.step(0.1);
  same([shades.all.length, above.score.totals, above.board.cards.length], [3, totals, 1]);
});
test("D1309: when a god breaks the tile below a shade, it floats back to the gate", () => {
  const game = Game.for(2, null, true), shades = new Shades(pageWith(game));
  shades.haunt(1, { row: 0, column: 0 });
  shades.all[0].square = { row: 7, column: 7 };
  shades.look();
  same(shades.all[0].square, { row: 0, column: 0 });
});
test("D1310: the words say tiles and name what is below", () => {
  assert.match(html, /<b>gate of Hades<\/b>/);
  assert.ok(read("SOUND").hades && read("STRANGERS").hades.name === "Cerberus");
});
