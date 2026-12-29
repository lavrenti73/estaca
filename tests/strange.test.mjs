// The strange lands: four tiles that fit into any hole, their tricks, and their creatures in stop-motion (step 68).
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { html, loadPage, loadRules, readAloud } from "./load.mjs";

const rules = loadRules();
const { Ages, Board, Card, Civilisation, Game, Landscape, Pile, Rival } = rules;
const rule = (name) => vm.runInContext(name, rules);
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const goods = (W, O, L, M, B = 0) => ({ W, O, L, M, B });
const strange = (kind = "hydra") => new Card("XXXX", kind);
const KINDS = ["fleece", "harpies", "hydra", "teeth"];
const longPile = () => new Pile(rule("LENGTHS").long);
const count = (list) => list.reduce((sum, one) => ({ ...sum, [one]: (sum[one] ?? 0) + 1 }), {});

// A hole at 1,1 with these lands around it: the tiles above, to the right, below and to the left of it.
function boardAround(above, right, below, left) {
  const board = new Board(null);
  board.squares.clear();
  if (above) board.put(new Card(`PP${above}P`), 0, 1, 1);
  if (right) board.put(new Card(`PPP${right}`), 1, 2, 2);
  if (below) board.put(new Card(`${below}PPP`), 2, 1, 1);
  if (left) board.put(new Card(`P${left}PP`), 1, 0, 2);
  return board;
}
// A game where player 1 lays this strange land into the hole.
function gameWith(kind, { civ = true, own = {}, theirs = {}, points = [0, 0], around = ["C", "R", "M", "P"], players = 2 } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), undefined, players, null, civ);
  Object.assign(game, { board: boardAround(...around), hand: strange(kind) });
  Object.assign(game.score.totals, points);
  if (civ) {
    game.civilisation.goods.forEach((one) => Object.assign(one, goods(0, 0, 0, 0)));
    Object.assign(game.civilisation.goods[0], own);
    Object.assign(game.civilisation.goods[1], theirs);
  }
  return game;
}

test("D1073: a strange land fits beside every tile, in every turn, and is no land itself", () => {
  for (const land of "CLOMRHP") {
    assert.ok(strange().fitsBeside(new Card(land.repeat(4)), 0), land);
    assert.ok(new Card(land.repeat(4)).fitsBeside(strange(), 2), land);
  }
  same(strange().lands, []);
  assert.equal(new Card("CPPP").fitsBeside(new Card("LLLL"), 0), false);
});

test("D1074: it lies only in a hole, with three or four tiles around it, whatever they are", () => {
  assert.ok(boardAround("C", "R", "M", "H").fits(strange(), 1, 1));
  assert.ok(boardAround("C", "R", "M").fits(strange(), 1, 1));
  assert.equal(boardAround("C", "R").fits(strange(), 1, 1), false);
  assert.equal(boardAround("C", "R").crossingAt(strange(), 1, 1), null, "also not for a coin");
  assert.equal(new Board(new Card("PPPP")).fitsSomewhere(strange()), false);
  const beside = boardAround("C", "R", "M", "H");
  beside.minotaur.place = { row: 0, column: 0 };
  assert.equal(beside.fits(strange(), 1, 1), false, "nobody lays beside the Minotaur");
});

test("D1075: every land around it ends there, and a land that has no other gap is finished", () => {
  const board = boardAround("C", "R", "M", "P");
  board.put(new Card("RPRP"), 1, 2, 2); // this road does not reach the hole
  board.put(new Card("PRPR"), 1, 2, 2); // this one does, and goes on to the other side
  board.put(strange(), 1, 1, 1);
  same(Landscape.finishedAt(board, 1, 1).map(({ land, size }) => [land, size]), [["C", 1], ["M", 1]]);
  assert.equal(new Landscape(board, 1, 2, "R").openEdges, 1);
  board.put(new Card("PPPR"), 1, 3, 1);
  same(Landscape.finishedAt(board, 1, 3).map(({ land, size }) => [land, size]), [["R", 2]]);
});

test("D1075: a land that touches the strange land twice is finished once, and a tile beside one can finish its land", () => {
  const board = boardAround("L", "L", "O", "P");
  board.put(new Card("PPLL"), 0, 2, 1); // joins the lake above with the lake to the right
  board.put(new Card("PLLP"), 0, 1, 1);
  board.put(new Card("LPPL"), 1, 2, 2);
  board.put(strange(), 1, 1, 1);
  same(Landscape.finishedAt(board, 1, 1).map(({ land }) => land).sort(), ["L", "O"]);
  const after = new Board(strange());
  after.put(new Card("CPPP"), 1, 0, 1);
  same(Landscape.finishedAt(after, 1, 0).map(({ land, finished }) => [land, finished]), [["C", true]]);
});

test("D1076: eight strange tiles among 96 and twelve among 144, each kind equally often", () => {
  for (const [pile, all, each] of [[new Pile(), 96, 2], [longPile(), 144, 3]]) {
    assert.equal(pile.left, all);
    const drawn = Array.from({ length: all }, () => pile.next()).filter(({ edges }) => edges === "XXXX");
    same(count(drawn.map(({ holds }) => holds)), Object.fromEntries(["hydra", "teeth", "harpies", "fleece"].map((kind) => [kind, each])));
  }
  const kinds = new Set(Array.from({ length: 60 }, () => { const pile = new Pile(); return pile.next((card) => card.edges === "XXXX").holds; }));
  same([...kinds].sort(), KINDS);
});

test("D1077: a new age never takes a strange land out of the pile", () => {
  for (let i = 0; i < 40; i++) {
    const pile = new Pile();
    pile.keepTemplesForLater();
    for (const age of [2, 3, 4]) pile.bringIn(age);
    same([pile.left, pile.kinds.XXXX], [96, 8]);
  }
  const few = Object.assign(new Pile(), { cards: ["XXXX", "PPPP", "XXXX", "PPPP", "XXXX"] });
  few.bringIn(2);
  same([few.left, few.kinds.XXXX], [5, 3]);
});

test("D1078: mountains meet only water on a tile, a labyrinth only ends, and there are as many mountains as before", () => {
  const usual = new Pile().cards, long = longPile().cards;
  for (const edges of long) {
    if (edges.includes("M")) assert.match(edges, /^[MLP]+$/, edges);
    if (edges.includes("H")) assert.equal(edges, "HPPP");
    if (edges.includes("O")) assert.match(edges, /^[OCLP]+$/, edges);
  }
  same([usual, long].map((cards) => cards.filter((edges) => edges.includes("M")).length), [22, 34]);
});

test("D1079: the Hydra gives two of the good one has most of, the Fleece 5 points, and only to who lays it", () => {
  const swamp = gameWith("hydra", { own: goods(1, 3, 0, 2, 9), around: ["P", "P", "P", "P"] });
  swamp.place(1, 1);
  same(swamp.civilisation.goods.slice(0, 2), [goods(1, 5, 0, 2, 9), goods(0, 0, 0, 0)]);
  const grove = gameWith("fleece", { around: ["P", "P", "P", "P"] });
  grove.place(1, 1);
  same(grove.score.totals, [5, 0]);
  same(grove.tricks.get("1,1"), { kind: "fleece", player: 1, points: 5 });
});

test("D1079: a point for each tile around the dragon's teeth, corners too, but not for the field itself", () => {
  const game = gameWith("teeth", { around: ["P", "P", "P", "P"] });
  game.board.put(new Card("PPPP"), 0, 0, 1);
  game.board.put(new Card("PPPP"), 0, 2, 2);
  game.board.put(new Card("PPPP"), 0, 3, 2); // too far
  game.place(1, 1);
  same(game.score.totals, [6, 0]);
  assert.equal(game.tricks.get("1,1").points, 6);
});

test("D1079: the Harpies steal one good from the other player with the most points who has any, and never bronze", () => {
  const steal = (goodsOf, points) => {
    const game = gameWith("harpies", { players: 3, points, around: ["P", "P", "P", "P"] });
    goodsOf.forEach((one, i) => Object.assign(game.civilisation.goods[i], one));
    game.place(1, 1);
    return game;
  };
  const game = steal([goods(0, 0, 0, 5), goods(1, 0, 2, 0, 4), goods(1, 0, 0, 0)], [50, 9, 3]);
  same(game.civilisation.goods.slice(0, 3), [goods(0, 0, 1, 5), goods(1, 0, 1, 0, 4), goods(1, 0, 0, 0)]);
  same(game.tricks.get("1,1"), { kind: "harpies", player: 1, goods: "L", victim: 2 });
  same(steal([{}, goods(0, 0, 0, 0, 4), goods(1, 0, 0, 0)], [0, 9, 3]).civilisation.goods.slice(0, 3), [goods(1, 0, 0, 0), goods(0, 0, 0, 0, 4), goods(0, 0, 0, 0)]);
  same(steal([{}, {}, {}], [0, 9, 3]).civilisation.goods.slice(0, 3), Array(3).fill(goods(0, 0, 0, 0)));
});

test("D1080: without \"Civilisation\" the four give points: 3, one for each tile around, 2 and 5", () => {
  const points = (kind) => {
    const game = gameWith(kind, { civ: false, points: [0, 7], around: ["P", "P", "P", "P"] });
    game.place(1, 1);
    return game.score.totals;
  };
  same(["hydra", "teeth", "harpies", "fleece"].map(points), [[3, 7], [4, 7], [2, 7], [5, 7]]);
});

test("D1081: the good that a player has most of is never bronze, and at a draw the first", () => {
  const civ = new Civilisation(2, 96);
  Object.assign(civ.goods[0], goods(1, 2, 2, 0, 7));
  Object.assign(civ.goods[1], goods(0, 0, 0, 0, 7));
  same([civ.mostOf(1), civ.mostOf(2)], ["O", "W"]);
});

test("D1082: Athena and the Colossus need more stones, because more lands close", () => {
  const stones = (length) => [2, 3, 4].map((players) => [2, 3, 4, 5].map((_, i) => rule("LENGTHS")[length].statue[players - 2][i]));
  same(stones("normal"), [[9, 12, 10, 14], [5, 8, 7, 10], [3, 5, 6, 8]]);
  same(stones("long"), [[14, 20, 18, 26], [9, 13, 11, 19], [6, 10, 10, 15]]);
  assert.equal(new Game(new Pile(), undefined, 2, null, true).civilisation.ages.missing, 9);
  assert.ok(Ages);
});

test("D1083: a strange land closes the hole that no usual tile fills, rather than one where many fit", () => {
  const worth = (board, left) => { board.put(strange(), 1, 1, 1); return Rival.beautyOf({ board, left }, { row: 1, column: 1 }); };
  const left = ["PPPP", "CPPP", "XXXX"];
  const easy = worth(boardAround("P", "P", "P", "P"), left), hard = worth(boardAround("C", "R", "M", "H"), left);
  assert.equal(hard - easy, rule("TASTE"));
  const board = boardAround("C", "R", "M", "H");
  board.put(new Card("PPPP"), 1, 1, 1);
  assert.equal(Rival.beautyOf({ board, left }, { row: 1, column: 1 }), easy, "only a strange land is worth more there");
  assert.equal(board.at(1, 1).card.edges, "PPPP", "nothing changes on the board");
});

// ---------- The page
const { Controls, Explainer, Flights, Strangers, pageWith, read, screen } = loadPage();
const words = (plate) => plate.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ");
function strangersOn(game) {
  const played = [], page = pageWith(game);
  Object.assign(page, { moving: true, sounds: { play: (name, late) => played.push([name, late]), once: (name) => played.push([name]) } });
  page.strangers = new Strangers(page);
  page.strangers.look();
  return { page, played, strangers: page.strangers };
}
const laid = (kind, more) => { const game = gameWith(kind, { around: ["P", "P", "P", "P"], own: goods(1, 0, 0, 0), theirs: goods(1, 0, 0, 0), ...more }); game.place(1, 1); return game; };

test("D1085: the points of a trick fly from the tile to their player, once, and stolen goods come out of the chest of their owner", () => {
  const game = laid("fleece"), { page } = strangersOn(game);
  page.signs.told = page.signs.constructor.newsOf(game);
  page.signs.noteTrick();
  page.signs.noteTrick();
  same(page.signs.coming.map(({ player, points, square }) => [player, points, square.row, square.column]), [[1, 5, 1, 1]]);
  const thief = laid("harpies"), stolen = thief.civilisation.brought.at(-1);
  same([stolen.from, stolen.good, stolen.player, stolen.victim], ["harpies", "W", 1, 2]);
  const flights = Object.assign(Object.create(Flights.prototype), { page: { game: thief, banner: { placeInChest: (player) => ({ getBoundingClientRect: () => ({ left: 100 * player, top: 10, width: 20, height: 20 }) }) } } });
  same(flights.riseOf(stolen, 0, 0), { x: 210, y: 20 });
});

test("D1086: ten pictures a second, a walk to a tile beside home and back, and the dragon never leaves", () => {
  const game = laid("hydra"), { strangers } = strangersOn(game), [one] = strangers.all.values();
  let drawn = 0;
  strangers.draw = function () { drawn++; this.shown = Math.floor(this.time * read("STOP_MOTION")); };
  strangers.step(1 / 60);
  const before = drawn;
  for (let i = 0; i < 60; i++) strangers.step(1 / 60);
  assert.ok(Math.abs(drawn - before - 10) <= 1, `${drawn - before} pictures`);
  const seen = new Set();
  for (let i = 0; i < 6000; i++) { strangers.step(0.05); seen.add(`${one.at.row},${one.at.column}`); }
  assert.ok(seen.size > 2 && [...seen].every((square) => { const [row, column] = square.split(",").map(Number); return Math.max(Math.abs(row - 1), Math.abs(column - 1)) <= 1 && game.board.at(row, column); }), [...seen].join(" "));
  const grove = strangersOn(laid("fleece")).strangers, [dragon] = grove.all.values();
  for (let i = 0; i < 2000; i++) grove.step(0.05);
  same([dragon.at, dragon.to], [{ row: 1, column: 1 }, null]);
});

test("D1086: a creature is no obstacle, and never walks to a monster or to another strange land", () => {
  const game = laid("teeth"), { strangers } = strangersOn(game), [one] = strangers.all.values();
  game.board.minotaur.place = { row: 0, column: 1 };
  game.board.put(strange("fleece"), 1, 2, 1);
  same(strangers.waysOf(one).map(({ row, column }) => `${row},${column}`).sort(), ["1,0", "2,1"]);
  one.at = { row: 2, column: 1 };
  game.board.minotaur.place = null;
  assert.ok(game.board.fits(new Card("PPPP"), 3, 1), "somebody can lay beside it");
});

test("D1087: a tap on a creature moves it and is heard, without a popup, and the Hydra gets one more head each time", () => {
  const { page, played, strangers } = strangersOn(laid("hydra")), [one] = strangers.all.values();
  let told = 0;
  page.explainer = { showOnMap: () => told++, special: () => "" };
  page.view.onMap = () => { const { x, y } = strangers.spotOf(one); return { x, y: y - 12 }; };
  strangers.time = 60;
  played.length = 0;
  const heads = [];
  for (let i = 0; i < 6; i++) { assert.equal(strangers.tap(0, 0), true); heads.push(5 + one.extra); strangers.time += 3; }
  same([heads, told, played.length, played[0]], [[6, 7, 8, 9, 6, 7], 0, 6, ["hydra"]]);
  strangers.time += read("HEADS_STAY") + 1;
  strangers.tap(0, 0);
  assert.equal(5 + one.extra, 6, "after a while she begins again with 5");
  page.view.onMap = () => ({ x: 950, y: 950 });
  assert.equal(strangers.tap(0, 0), false, "elsewhere the map answers as always");
});

test("D1088: a tap on the land says what it gave, and the tile in the hand what it would bring", () => {
  const says = (kind) => { const game = laid(kind), page = pageWith(game); return words(page.explainer.special(game.board.at(1, 1), [50, 50])); };
  assert.match(says("hydra"), /The Hydra[\s\S]*wood[\s\S]*wood/);
  assert.match(says("teeth"), /The skeletons[\s\S]*4/);
  assert.match(says("harpies"), /The Harpies[\s\S]*wood/);
  assert.match(says("fleece"), /The Golden Fleece[\s\S]*5/);
  const game = gameWith("fleece"), page = pageWith(game);
  assert.match(words(page.explainer.ownCard()), /The grove of the Golden Fleece[\s\S]*5/);
  const { strangers, page: other } = strangersOn(laid("hydra"));
  let told = 0;
  other.explainer = { showOnMap: () => told++, special: () => "" };
  other.view.onMap = () => ({ x: 104, y: 104 });
  assert.equal(strangers.tap(0, 0), true);
  assert.equal(told, 1);
});

test("D1089: each creature has its recording, heard when it comes and when somebody pokes it", () => {
  const { SOUND, RECORDING } = { SOUND: read("SOUND"), RECORDING: read("RECORDING") };
  const tapes = KINDS.map((kind) => SOUND[kind].tape);
  assert.equal(new Set(tapes).size, 4);
  for (const tape of tapes) assert.ok(RECORDING[tape].length > 5000, tape);
  const { played, strangers } = strangersOn(laid("harpies"));
  same(played, [["harpies", 1.5]]);
  strangers.look();
  assert.equal(played.length, 1, "it comes once");
});

test("D1090: \"How to play\" has the four strange lands, with goods or with points", () => {
  const text = readAloud(html);
  const part = text.slice(text.indexOf('id="strangeRules"'));
  for (const name of ["Hydra", "skeletons", "Harpies", "Golden Fleece"]) assert.ok(part.includes(name), name);
  assert.match(part, /any hole/);
  assert.match(part, /2[\s\S]{0,40}of the good that you have most of/);
  assert.match(part, /class="noGoods"[^>]*>[^<]*<b>3 points/);
  assert.ok(Controls && Explainer && screen);
});

test("D1091: no god and no catapult breaks a strange land", () => {
  const { Siege, Wrath } = rules, game = laid("hydra");
  game.newest = { row: 0, column: 1 };
  assert.equal(Wrath.isSpared(game, game.board.at(1, 1)), true);
  assert.equal(Wrath.isSpared(game, game.board.at(2, 1)), false);
  const site = { cards: new Set([game.board.at(1, 0)]), home: { row: 1, column: 0 }, building: { player: 2 } };
  assert.ok(!Siege.targetsOf(game, site).some(({ card }) => card.isStrange));
});

test("D1092: the extra points for the lands that a strange land closes stand on it", () => {
  const board = boardAround("C", "P", "P", "P");
  board.put(strange(), 1, 1, 1);
  const score = new rules.Score(2), finished = Landscape.finishedAt(board, 1, 1);
  same(score.perCard(finished, board.at(1, 1)).map(({ row, column, points, extra }) => [row, column, points, extra]).sort(), [[0, 1, 2, 0], [1, 1, 0, 2]]);
  score.add(finished, 1);
  same(score.totals, [4, 0]);
});
