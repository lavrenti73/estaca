// More than one deed in a turn, and the end of the old world before "Who plays?".
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile, Rival } = loadRules();
const { controlsOf, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// A chest that pays for three gifts.
function richGame(rival = null) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(20).fill("PPPP") }), new Card("PPPP"), 2, rival, true);
  for (const chest of game.civilisation.goods) Object.assign(chest, { W: 3, O: 3, L: 3, M: 0 });
  game.civilisation.ages.statue = [5, 11, 4, 9];
  return game;
}

function layAnywhere(game) {
  game.reveal();
  while (game.places.length === 0) game.turn(); // a tile of the new age may fit only when it is turned
  const [{ row, column }] = game.places;
  for (let i = 0; i < 2; i++) game.choose(row, column);
}

test("D470: a player gives once in a turn, again in the next one, and not with a card in the hand", () => {
  const game = richGame();
  for (const left of [2, 1]) {
    assert.equal(game.canGive, true);
    game.give();
    same([game.civilisation.goods[0].W, game.player], [left, 1]);
    assert.equal(game.canGive, false, "one gift in a turn");
    game.give();
    assert.equal(game.civilisation.goods[0].W, left, "a second one costs nothing and brings nothing");
    for (const player of [1, 2]) {
      assert.equal(game.player, player);
      layAnywhere(game);
    }
  }
  const other = richGame();
  other.give();
  other.reveal();
  same([other.hand !== null, other.canGive, other.sitesToBuild], [true, false, []]);
});

test("D471: the rival gives once too, and then plays its card", () => {
  const rival = Object.assign(new Rival("Owl"), { wantsToGive: () => true });
  const game = richGame(rival);
  game.player = 2;
  game.playRival();
  same([game.civilisation.goods[1].W, game.player, game.board.cards.length], [2, 1, 2]);
});

// The controls of a game, and what happens, in order.
function leaving(game) {
  const said = [];
  const dialog = (name) => ({ showModal: () => said.push(name), close() {} });
  screen.elements = { sure: dialog("sure?"), players: dialog("who plays?") };
  const page = { game, update: { ask() {} }, crumble: async () => { said.push("falls"); }, start: (next) => { page.game = next; said.push("new land"); } };
  return { said, controls: Object.assign(controlsOf(page), { closeMenu() {} }) };
}

test("D472: a running game asks first, and then the world falls before the question who plays", async (t) => {
  t.after(() => { screen.elements = {}; });
  const running = richGame();
  running.reveal();
  const { said, controls } = leaving(running);
  await controls.leaveGame();
  same(said, ["sure?"]);
  await controls.endGame();
  same(said, ["sure?", "falls", "new land", "who plays?"]);
  assert.equal(controls.hasStarted(controls.page.game), false);
});

test("D472: a finished game needs no question, and an untouched one does not fall", async (t) => {
  t.after(() => { screen.elements = {}; });
  const finished = leaving({ over: true, hand: null, board: { cards: [1, 2] } });
  await finished.controls.leaveGame();
  same(finished.said, ["falls", "new land", "who plays?"]);
  const fresh = leaving(new Game());
  await fresh.controls.leaveGame();
  same(fresh.said, ["who plays?"]);
});
