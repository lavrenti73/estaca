// Tests for the flat earth: its edge, the water that runs off it, and the people who fall.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Life, Painter, pageWith } = loadPage();
const { Board, Card, Landscape, Game } = loadRules();
const plain = (value) => JSON.parse(JSON.stringify(value));

// A map from rows of [edges, row, column].
function boardOf(...cards) {
  const board = new Board(new Card(cards[0][0]));
  for (const [edges, row, column] of cards.slice(1)) board.put(new Card(edges), row, column, 1);
  return board;
}
// Everybody on this map, on a page without a screen.
const lifeOn = (board) => pageWith({ board }).life;
const roadOf = (board) => new Landscape(board, board.cards[0].row, board.cards[0].column, "R");
const at = (board, row, column) => board.at(row, column);
// Lets one person walk for some seconds, and counts how often they stop at an end and how often they fall.
function watch(life, walker, seconds) {
  let stops = 0, falls = 0;
  for (let i = 0; i < seconds * 30; i++) {
    const { wait, away } = walker;
    life.stepWalker(walker, 1 / 30);
    if (walker.wait > wait) stops++;
    if (walker.away > away) falls++;
  }
  return { stops, falls };
}

test("D74: rock hangs only below a card without a card under it", () => {
  const board = boardOf(["PPPP", 0, 0], ["PPPP", 1, 0], ["PPPP", 0, 1]);
  assert.equal(Painter.rockLine(board, at(board, 0, 0)).length, 0);
  assert.ok(Painter.rockLine(board, at(board, 1, 0)).length > 2);
  assert.ok(Painter.rockLine(board, at(board, 0, 1)).every(([, y]) => y > 100));
});

test("D74: the rock goes on from one card to the next without a step", () => {
  const board = boardOf(["PPPP", 0, 0], ["PPPP", 0, 1]);
  const left = Painter.rockLine(board, at(board, 0, 0)), right = Painter.rockLine(board, at(board, 0, 1));
  assert.ok(Math.abs(left.at(-1)[1] - right[0][1]) < 0.01);
});

test("D75: water runs off where a lake is open at the bottom, left or right, and not where a card lies", () => {
  const board = boardOf(["LLLL", 0, 0]);
  assert.deepEqual(plain(Painter.waterfalls(board, at(board, 0, 0))), [1, 2, 3]);
  board.put(new Card("LPPP"), 1, 0, 1);
  assert.deepEqual(plain(Painter.waterfalls(board, at(board, 0, 0))), [1, 3]);
  assert.deepEqual(plain(Painter.waterfalls(board, at(board, 1, 0))), []);
});

test("D77: an end of a road is open only where no card lies", () => {
  const both = boardOf(["PRPR", 0, 0]);
  assert.deepEqual(plain(lifeOn(both).routeOf(roadOf(both)).ends.map(({ side }) => side)).sort(), [1, 3]);
  const one = boardOf(["PRPR", 0, 0], ["PPPR", 0, 1]);
  assert.deepEqual(plain(lifeOn(one).routeOf(roadOf(one)).ends.map(({ side }) => side)), [3]);
  const none = boardOf(["PRPP", 0, 0], ["PPPR", 0, 1]);
  assert.equal(lifeOn(none).routeOf(roadOf(none)).ends.length, 0);
});

test("D77: the open ends lie on the edge of the earth", () => {
  const board = boardOf(["PRPR", 0, 0], ["PRPR", 0, 1]);
  const { route, ends } = lifeOn(board).routeOf(roadOf(board));
  const places = ends.map(({ far }) => Math.round(Life.placeOn(route, far).x)).sort((a, b) => a - b);
  assert.deepEqual(plain(places), [0, 200]);
});

test("D77: somebody stops at an open end before anything else happens", () => {
  const board = boardOf(["PRPR", 0, 0]), life = lifeOn(board);
  const [walker] = life.walkersOn(roadOf(board));
  while (walker.wait === 0) life.stepWalker(walker, 1 / 30);
  assert.ok(walker.ends.some(({ far }) => far === walker.far));
  assert.equal(life.fallers.length, 0);
});

test("D78: every third person who comes to an open end falls", () => {
  const board = boardOf(["PRPR", 0, 0]), life = lifeOn(board);
  const [walker] = life.walkersOn(roadOf(board));
  walker.visits = 0;
  const { stops, falls } = watch(life, walker, 400);  // the last one may still be building
  assert.ok(stops >= 12, `only ${stops} stops`);
  assert.ok(Math.abs(falls - stops / 3) <= 1, `${falls} falls after ${stops} stops`);
});

test("D78: nobody falls on a road without an open end", () => {
  const board = boardOf(["PRPP", 0, 0], ["PPPR", 0, 1]), life = lifeOn(board);
  const [walker] = life.walkersOn(roadOf(board));
  assert.deepEqual(watch(life, walker, 200), { stops: 0, falls: 0 });
});

test("D80: who fell walks again some seconds later, far from an open end", () => {
  const board = boardOf(["PRPR", 0, 0], ["PPPR", 0, 1]), life = lifeOn(board);
  const [walker] = life.walkersOn(roadOf(board));
  life.fallFrom(walker, walker.ends[0]);
  assert.equal(life.fallers.length, 1);
  assert.ok(walker.away > 2);
  while (walker.away > 0) life.stepWalker(walker, 1 / 30);
  assert.ok(Life.placeOn(walker.route, walker.far).x > 100, "back on the card that is far from the edge");
});

test("D82: a fall changes nothing in the game", () => {
  const game = new Game();
  const state = () => JSON.stringify([game.board.cards, game.score, game.player, game.pile, game.hand]);
  const before = state();
  const life = lifeOn(game.board);
  life.page.game = game;
  const [walker] = life.walkersOn(roadOf(game.board));
  assert.ok(watch(life, walker, 200).falls > 0);
  assert.equal(state(), before);
});

test("D82: nobody walks or falls when nothing may move", () => {
  const board = boardOf(["PRPR", 0, 0]), life = lifeOn(board);
  life.page.moving = false;
  const [walker] = life.walkersOn(roadOf(board)), { far } = walker;
  assert.deepEqual(watch(life, walker, 100), { stops: 0, falls: 0 });
  assert.equal(walker.far, far);
});

// Drawing the map again happens at every turn of a card, and makes new walkers from the old ones.
test("D77: who looks down at the edge still does so after the map is drawn again", () => {
  const board = boardOf(["RPRP", 0, 0]), life = lifeOn(board);
  life.living = life.walkersOn(roadOf(board));
  while (life.living[0].wait === 0) life.stepWalker(life.living[0], 1 / 30);
  const { wait, visits } = life.living[0];
  const [again] = life.walkersOn(roadOf(board));
  assert.deepEqual([again.wait, again.visits], [wait, visits]);
});

test("D80: who has fallen is not on the road as well when the map is drawn again", () => {
  const board = boardOf(["PPRP", 0, 0]), life = lifeOn(board);
  life.living = life.walkersOn(roadOf(board));
  while (life.living[0].away === 0) life.stepWalker(life.living[0], 1 / 30);
  assert.ok(life.walkersOn(roadOf(board))[0].away > 0);
});

test("D103: who is on a road that is just finished stands still, and walks on after the celebration", () => {
  const board = boardOf(["PPRP", 0, 0], ["RPPP", 1, 0]), life = lifeOn(board), road = roadOf(board);
  const [walker] = life.living = life.walkersOn(road), before = walker.far;
  life.effects = [{ land: "R", cards: road.cards, age: 1 }];
  life.stepWalker(walker, 0.1);
  assert.equal(walker.far, before);
  life.effects = [];
  life.stepWalker(walker, 0.1);
  assert.notEqual(walker.far, before);
});

test("D106: work lies at each open side of a road or a city, and is gone when a card closes that side", () => {
  const board = boardOf(["CRPR", 0, 0]);
  const open = (land) => plain(Painter.openSides(board, land).map(({ row, column, side }) => [row, column, side]));
  assert.deepEqual(open("R"), [[0, 0, 1], [0, 0, 3]]);
  assert.deepEqual(open("C"), [[0, 0, 0]]);
  board.put(new Card("PPPR"), 0, 1, 1);
  board.put(new Card("PPCP"), -1, 0, 2);
  assert.deepEqual(open("R"), [[0, 0, 3]]);
  assert.deepEqual(open("C"), []);
});

test("D107: who comes to an open end builds there for 10 seconds, and then looks down", () => {
  const board = boardOf(["PRPR", 0, 0]), life = lifeOn(board);
  const [walker] = life.walkersOn(roadOf(board));
  assert.equal(Life.builds(walker), false);
  while (walker.wait === 0) life.stepWalker(walker, 0.1);
  let seconds = 0;
  for (; Life.builds(walker); seconds += 0.1) life.stepWalker(walker, 0.1);
  assert.ok(Math.abs(seconds - 10) < 0.2, `${seconds} seconds`);
  assert.ok(walker.wait > 1, "still there, to look down");
});

const builders = (people) => people.filter(({ post }) => post !== null);

test("D111: every open end of a road has its own worker, who stays there, and two from nine cards", () => {
  const board = boardOf(["PRPR", 0, 0]), life = lifeOn(board);
  life.living = life.walkersOn(roadOf(board));
  assert.equal(builders(life.living).length, 2);
  for (let i = 0; i < 3000; i++) life.living.forEach((one) => life.stepWalker(one, 1 / 30));
  assert.ok(builders(life.living).every(Life.builds), "still at work after 100 seconds");
  for (const column of [1, 2, 3, 4, 5, 6, 7]) board.put(new Card("PRPR"), 0, column, 1);
  assert.equal(builders(life.walkersOn(roadOf(board))).length, 2);
  board.put(new Card("PRPR"), 0, 8, 1);
  assert.equal(builders(life.walkersOn(roadOf(board))).length, 4);
});

test("D112: when a card closes an end, nobody vanishes: its worker goes to another end, or walks", () => {
  const board = boardOf(["PRPR", 0, 0]), life = lifeOn(board);
  life.living = life.walkersOn(roadOf(board));
  const before = life.living.length;
  board.put(new Card("PRPR"), 0, 1, 1);
  life.living = life.walkersOn(roadOf(board));
  assert.equal(builders(life.living).length, 2);
  for (let i = 0; i < 900; i++) life.living.forEach((one) => life.stepWalker(one, 1 / 30));
  assert.ok(builders(life.living).every(Life.builds), "the worker has walked to the new end");
  board.put(new Card("PPPR"), 0, 2, 1);
  board.put(new Card("PRPP"), 0, -1, 1);
  life.living = life.walkersOn(roadOf(board));
  assert.equal(builders(life.living).length, 0);
  assert.ok(life.living.length >= before);
});

test("D113: every worker has their own rhythm and rests now and then", () => {
  const seconds = Array.from({ length: 600 }, (_, i) => i / 10);
  const works = (beat) => seconds.map((time) => Life.strokeAt(beat, time));
  for (const beat of [1, 2, 3, 4, 5]) {
    const strokes = works(beat);
    assert.ok(strokes.every((part) => part >= 0 && part < 1));
    assert.ok(strokes.filter((part) => part === 0).length > 60, "rests more than a tenth of the time");
    const same = works(beat + 1).filter((part, i) => part > 0 && Math.abs(part - strokes[i]) < 0.05).length;
    assert.ok(same < 200, `${same} of 600 moments in step`);
  }
});

test("D114: workers who start one after the other have different work", () => {
  const board = boardOf(...Array.from({ length: 9 }, (_, column) => ["PRPR", 0, column])), life = lifeOn(board);
  const jobs = life.walkersOn(roadOf(board)).map(({ job }) => job);
  assert.deepEqual([...new Set(jobs)].sort(), ["carry", "hammer", "shovel", "watch"]);
});
