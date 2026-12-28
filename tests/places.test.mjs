// One upgrade for each place, any three different goods, villages, six days, and coins for a new age.
import test from "node:test";
import assert from "node:assert/strict";
import { loadRules } from "./load.mjs";

const { Ages, Board, Card, Civilisation, Game, Landscape, Pile, Score } = loadRules();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const placed = (edges, player, holds = null, column = 0) => ({ card: new Card(edges, holds), row: 0, column, player });
const goodsFrom = ([W, O, L, M, B = 0]) => ({ W, O, L, M, B });
// The extension with one place on each of these lands, all of player 1.
function civWith(goods, { lands = "C", age = 1 } = {}) {
  const civ = new Civilisation(2, 96);
  [...lands].forEach((land, column) => civ.addSite(land, new Set([placed("PPPP", 1, null, column)]), [1]));
  civ.goods[0] = goodsFrom(goods);
  while (civ.ages.age < age) civ.ages.addBuilding();
  return civ;
}
const placeOf = (civ, land) => civ.sites.find((site) => site.land === land);

test("D391: with 96 cards there are six evenings, one in each day", () => {
  same(new Civilisation(2, 96).evenings, [12, 28, 44, 60, 76, 92]);
});

test("D391: in the evening a trade road pays 1, or 2 with a building in its city, a theatre 1 and an agora 2", () => {
  const civ = civWith([5, 5, 5, 5], { lands: "CV" }), [city, village] = civ.sites;
  civ.roads.push({ cards: new Set(city.cards), owners: [1] });
  same(civ.payToday().map(({ points }) => points), [1]);
  civ.build(city, "theatre", 1);
  same(civ.payToday().map(({ points }) => points), [2, 1]);
  civ.build(village, "agora", 1);
  same(civ.payToday().map(({ points }) => points), [2, 1, 2]);
});

test("D393: a harbour pays its owner 1 in every age: before the Archaic Age by itself, and then by its ship, never twice", () => {
  for (const [age, paid] of [[1, [[1, 1]]], [2, [[1, 1]]], [3, [[1, 1]]]]) {
    const civ = civWith([1, 0, 1, 0], { lands: "L", age });
    civ.build(civ.sites[0], "harbour", 1);
    same(civ.payToday().map(({ player, points }) => [player, points]), paid);
  }
});

test("D395: when an age begins everybody has 3 coins, however many they had", () => {
  const game = new Game(undefined, undefined, 3, null, true);
  game.coins = [0, 3, 1];
  game.beginAge({ age: 2, shares: [], first: null });
  same(game.coins, [3, 3, 3]);
});

test("D399: each place has its one building", () => {
  const civ = civWith([5, 5, 5, 5], { lands: "CVLOTMH" });
  same(Object.fromEntries(civ.sites.map((site) => [site.land, civ.choicesFor(site, 1)])),
    { C: ["theatre"], V: ["agora"], L: ["harbour"], O: ["taverna"], T: ["temple"], M: [], H: [] });
});

test("D399: each building costs its two goods", () => {
  for (const [land, kind, left] of [["C", "theatre", [1, 2, 2, 1]], ["V", "agora", [2, 2, 1, 1]], ["L", "harbour", [1, 2, 1, 2]], ["O", "taverna", [1, 1, 2, 2]], ["T", "temple", [2, 1, 2, 1]]]) {
    const civ = civWith([2, 2, 2, 2], { lands: land });
    civ.build(civ.sites[0], kind, 1);
    same(civ.goods[0], goodsFrom(left));
  }
});

test("D399, D834: where a building stands comes no wonder but its own upgrade, and where a wonder stands no building", () => {
  const civ = civWith([9, 9, 9, 9], { lands: "LLO", age: 3 }), [first, second, grove] = civ.sites;
  same([civ.choicesFor(first, 1), civ.choicesFor(grove, 1)], [["lighthouse"], ["stadium"]]);
  civ.build(first, "harbour", 1);
  civ.build(second, "lighthouse", 1);
  same([civ.choicesFor(first, 1), civ.choicesFor(second, 1)], [["harbour"], []]);
});

test("D400: the points at once", () => {
  const pointsFor = (kind) => { const score = new Score(2); score.addBuilding(1, kind); return score.totals[0]; };
  same(["theatre", "agora", "harbour", "taverna", "temple"].map(pointsFor), [6, 3, 4, 3, 6]);
  const score = new Score(2);
  score.addBuilding(2, "oracle");
  same(score.totals, [0, 12]);
});

test("D402: a card where three roads meet is a village, and no other card", () => {
  same(["RRRP", "CRRR", "MRRR", "CRPR", "PPRR", "PRPP", "CCCC"].map((edges) => new Card(edges).hasVillage), [true, true, true, false, false, false, false]);
});

test("D403: the village is ready at once, for whoever laid it, and nothing has to be closed", () => {
  const civ = new Civilisation(2, 96);
  civ.cardLaid([], placed("RRRP", 2), 2);
  civ.goods = [1, 2].map(() => goodsFrom([0, 0, 1, 1]));
  same([civ.placesFor(1).length, civ.placesFor(2).map((site) => civ.choicesFor(site, 2))], [0, [["agora"]]]);
});

test("D406: a small temple grows once", () => {
  const civ = new Civilisation(2, 96);
  civ.cardLaid([], placed("PPRP", 1), 1);
  civ.goods[0] = goodsFrom([0, 2, 0, 2]);
  const [temple] = civ.sites;
  same(civ.choicesFor(temple, 1), ["temple"]);
  civ.build(temple, "temple", 1);
  same([civ.choicesFor(temple, 1), civ.greatTemples], [[], [{ row: 0, column: 0 }]]);
});

test("D407: with a great temple Circe goes three cards, and beside it he stops nobody", () => {
  const board = new Board(new Card("PPPP")), { minotaur } = board;
  for (let column = 1; column < 9; column++) board.put(new Card("PPPP"), 0, column, 1);
  minotaur.place = { row: 0, column: 8 };
  minotaur.circe = { row: 0, column: 0 };
  assert.equal(minotaur.refuses({ row: 1, column: 8 }), true);
  minotaur.temples = [{ row: 0, column: 7 }];
  assert.equal(minotaur.refuses({ row: 1, column: 8 }), false);
  minotaur.follow(board);
  assert.equal(minotaur.circe.column, 3);
});

test("D409: a gift takes any three different goods, and refuses two kinds, however many there are", () => {
  for (const [goods, can] of [[[1, 1, 1, 0], true], [[1, 1, 0, 1], true], [[1, 0, 1, 1], true], [[0, 1, 1, 1], true], [[9, 9, 0, 0], false], [[3, 0, 0, 0], false]])
    assert.equal(civWith(goods).canGive(1), can, goods.join());
});

test("D409: without a choice it takes the kinds that one has most of, and with a choice it keeps that one", () => {
  const after = (goods, kept) => { const civ = civWith(goods); civ.give(1, kept); return Object.values(civ.goods[0]); };
  same(after([1, 4, 2, 3]), [1, 3, 1, 2, 0]);
  same(after([1, 1, 1, 1]), [0, 0, 0, 1, 0]);
  same(after([1, 4, 2, 3], "O"), [0, 4, 1, 2, 0]);
  same(after([1, 4, 0, 3], "O"), [0, 3, 0, 2, 0]);
});

test("D409: a wonder takes three different goods too, and also with a choice", () => {
  const civ = civWith([2, 2, 2, 2], { lands: "M", age: 3 });
  civ.build(civ.sites[0], "oracle", 1, "W");
  same([civ.goods[0], civ.sites[0].wonder.kind], [goodsFrom([2, 1, 1, 1]), "oracle"]);
  same(civWith([5, 5, 0, 0], { lands: "M", age: 3 }).choicesFor(civ.sites[0], 1), []);
});

test("D409: the game hands on which good is kept", () => {
  const game = new Game(undefined, undefined, 2, null, true);
  game.civilisation.goods[0] = goodsFrom([1, 1, 1, 1]);
  game.act({ kept: "L" });
  same(game.civilisation.goods[0], goodsFrom([0, 0, 1, 0]));
});

test("D410: whatever the goods are, a gift is 3 stones, 3 points now and 4 when the age begins", () => {
  for (const goods of [[1, 1, 1, 0], [0, 1, 1, 1]]) {
    const game = new Game(undefined, undefined, 2, null, true), { ages } = game.civilisation;
    ages.statue = [5, 11, 4, 9];
    game.civilisation.goods[0] = goodsFrom(goods);
    game.give();
    same([ages.stones, game.score.totals], [[1, 1, 1], [3, 0]]);
    for (let i = 0; i < 4; i++) ages.addBuilding();
    same(ages.opening.shares, [{ player: 1, points: 4 }]);
  }
});

test("D413: a finished lake brings two fish", () => {
  const board = new Board(new Card("PPLP"));
  board.put(new Card("LPPP"), 1, 0, 2);
  const civ = new Civilisation(2, 96);
  civ.fillChests(2, "");
  civ.cardLaid(Landscape.finishedAt(board, 1, 0), board.at(1, 0), 2);
  same(civ.goods[1], goodsFrom([0, 0, 2, 0]));
});
