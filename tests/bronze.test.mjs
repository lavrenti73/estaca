// Bronze: a fifth good, from labyrinths and mountains, that brings more points in every gift and wonder (step 49).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, readAloud } from "./load.mjs";

const { Board, Card, Civilisation, Game, Landscape, Pile, Rival, Score } = loadRules();
const { Explainer, Flights, PriceList, Statue, controlsOf, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const goods = (W, O, L, M, B) => ({ W, O, L, M, B });
const pileOf = (...cards) => Object.assign(new Pile(), { cards });
const LAST = 4;

// Player 1 has the upper half of this land, and player 2 closes it.
function civOf(land) {
  const board = new Board(new Card(`PP${land}P`));
  board.at(0, 0).player = 1;
  board.put(new Card(`${land}PPP`), 1, 0, 2);
  const civ = new Civilisation(2, 96);
  civ.fillChests(2, "");
  civ.cardLaid(Landscape.finishedAt(board, 1, 0), board.at(1, 0), 2);
  return civ;
}
// A game in this age. Player 1 has these goods, and the statue still needs so many stones.
function gameWith(own, { age = LAST, missing = 9, sites = [] } = {}) {
  const game = new Game(pileOf(...Array(30).fill("PPPP")), new Card("PPPP"), 2, null, true), { civilisation } = game, { ages } = civilisation;
  ages.age = age;
  Object.assign(civilisation.goods[0], own);
  civilisation.scourges.awaited = [];
  civilisation.sites.push(...sites);
  ages.stones = Array(Math.max(0, ages.missing - missing)).fill(1);
  assert.equal(ages.missing, missing);
  return game;
}
const siteOn = (land) => ({ land, cards: new Set([{ card: new Card(`${land}PPP`), row: 0, column: 5, player: 1 }]), owners: [1], building: null, wonder: null });
// A stand-in for a page around this game, and its controls.
function pageOf(game) {
  const page = pageWith(game);
  Object.assign(page, { draw() {}, changing: false, moving: false, opening: game.civilisation.ages.opening });
  return { page, controls: Object.assign(controlsOf(page), { focusOn() {}, closeMenu() {} }) };
}
const thing = (selector, dataset = {}, more = {}) => {
  const element = { dataset, ...more };
  element.closest = (asked) => (asked === selector || asked in more ? element : null);
  return element;
};

test("D729: whoever closes a labyrinth gets 2 bronze, and nobody else gets any", () => {
  same(civOf("H").goods, [goods(0, 0, 0, 0, 0), goods(0, 0, 0, 0, 2)]);
});

test("D729: the bronze rises from the labyrinth of the last card", () => {
  const card = { edges: "PPHP" };
  same(Flights.sourceOf({ good: "B", from: null }, card), plain(Flights.sourceOf({ good: "W", from: null }, { edges: "PPOP" })));
});

test("D760: whoever closes mountains gets 2 stones and 1 bronze, and the bronze rises from the mountains", () => {
  same(civOf("M").goods, [goods(0, 0, 0, 0, 0), goods(0, 0, 0, 2, 1)]);
  const card = { edges: "PPMP" };
  same(Flights.sourceOf({ good: "B", from: null }, card), plain(Flights.sourceOf({ good: "M", from: null }, card)));
});

test("D761: a wonder with bronze brings 5 points more, and the wonder remembers it", () => {
  for (const [own, points] of [[goods(1, 0, 0, 1, 4), 17], [goods(1, 1, 0, 1, 0), 12]]) {
    const range = siteOn("M"), game = gameWith(own, { age: 3, missing: 3, sites: [range] });
    game.build(range, "oracle");
    same([game.score.totals[0], range.wonder.more], [points, points - 12]);
  }
});

test("D762: the plate of a wonder shows +17 with bronze and +12 when one keeps it", () => {
  const range = siteOn("M"), page = pageWith(gameWith(goods(1, 1, 1, 1, 1), { age: 3, missing: 3, sites: [range] }));
  const numberOn = () => page.painter.wonderPicture("oracle").match(/>\+(\d+)</)[1];
  assert.equal(numberOn(), "17");
  page.kept = "BW";
  assert.equal(numberOn(), "12");
});

test("D762: a tap on a wonder says the points that it brought", () => {
  const range = siteOn("M"), game = gameWith(goods(1, 0, 0, 1, 1), { age: 3, missing: 3, sites: [range] });
  game.build(range, "oracle");
  assert.match(new Explainer(pageWith(game)).house(range, range.wonder), /17 points/);
});

test("D763: the price list says +5 with bronze at the gift and at each wonder, and nowhere else", () => {
  const ages = { age: LAST, missing: 5 };
  for (const kind of ["gift", "oracle", "stadium", "library"]) assert.match(PriceList.pointsPicture(kind, ages), /\+5 with [\s\S]*bronze/, kind);
  for (const kind of ["theatre", "agora"]) assert.doesNotMatch(PriceList.pointsPicture(kind, ages), /bronze/, kind);
  assert.match(readAloud(html), /<b>Mountains<\/b> give <b>2 stones and 1 bronze<\/b>/);
  assert.match(html, /Then you get <b>5 points more<\/b>, every time/);
});

test("D730: a treasury and an elephant never give bronze, also to a player who has none", () => {
  for (const [holds, count] of [["treasury", 1], ["elephant", 2]]) {
    const civ = new Civilisation(2, 96);
    Object.assign(civ.goods[0], goods(5, 5, 5, 5, 0));
    civ.cardLaid([], { card: new Card("PCPP", holds), row: 0, column: 0, player: 1 }, 1);
    assert.equal(civ.goods[0].B, 0, holds);
    assert.equal(civ.brought.length, count, holds);
  }
});

test("D731: bronze is one of the three different goods for a gift and for a wonder", () => {
  const gift = gameWith(goods(1, 1, 0, 0, 1), { age: 1, missing: 3 });
  assert.equal(gift.canGive, true);
  gift.give();
  same(gift.civilisation.goods[0], goods(0, 0, 0, 0, 0));
  const range = siteOn("M"), { civilisation } = gameWith(goods(1, 0, 0, 1, 1), { age: 3, missing: 3, sites: [range] });
  same(civilisation.choicesFor(range, 1), ["oracle"]);
  civilisation.build(range, "oracle", 1);
  same(civilisation.goods[0], goods(0, 0, 0, 0, 0));
});

test("D731: no building asks for bronze, and three other goods are enough for every gift and wonder", () => {
  for (const { goods: parts, takesAny } of new Civilisation(2, 96).pricesFor(1)) assert.ok(takesAny || parts.every(({ good }) => good !== "B"));
  const game = gameWith(goods(1, 1, 1, 0, 0));
  assert.equal(game.canGive, true);
});

test("D732: with bronze the unfinished Colossus gets 5 stones instead of 3", () => {
  for (const [own, stones] of [[goods(1, 1, 0, 0, 1), 5], [goods(1, 1, 1, 0, 0), 3]]) {
    const game = gameWith(own);
    game.give();
    assert.equal(9 - game.civilisation.ages.missing, stones);
  }
});

test("D732: 5 stones never raise more than he needs", () => {
  const game = gameWith(goods(1, 1, 0, 0, 1), { missing: 4 });
  game.give();
  assert.equal(game.civilisation.ages.missing, 0);
});

test("D732, D761: for Athena, bronze brings no more stones, but 5 points more", () => {
  const game = gameWith(goods(1, 1, 0, 0, 1), { age: 2, missing: 5 });
  game.give();
  same([game.civilisation.ages.missing, game.score.totals[0]], [2, 8]);
});

test("D733: a gift with bronze for the Colossus brings 8 points at once, also when he is finished", () => {
  const now = gameWith(goods(1, 1, 0, 0, 1)), later = gameWith(goods(1, 1, 0, 0, 1), { missing: 0 }), without = gameWith(goods(1, 1, 1, 0, 0));
  for (const game of [now, later, without]) game.give();
  same([now, later, without].map(({ score }) => score.totals[0]), [8, 8, 3]);
});

test("D734: without a choice bronze goes first, then the goods that one has most of", () => {
  for (const [age, missing] of [[1, 3], [3, 3], [LAST, 9], [LAST, 0]]) same(gameWith(goods(4, 1, 3, 2, 1), { age, missing }).civilisation.offeringOf(1), ["B", "W", "L"]);
});

test("D735: with five kinds a player keeps two, and each tap changes one of them", () => {
  const { civilisation } = gameWith(goods(3, 2, 2, 1, 1), { age: 2, missing: 5 });
  const keptWith = (kept) => ["W", "O", "L", "M", "B"].filter((good) => !civilisation.offeringOf(1, kept).includes(good)).join("");
  assert.equal(keptWith(null), "LM");
  const first = civilisation.keptAfter("W", 1, null); // a bright one: it stays now, and the one kept longest goes
  assert.equal(first.length, 2);
  assert.ok(first.includes("W"));
  const second = civilisation.keptAfter("O", 1, first);
  assert.equal([...second].toSorted().join(""), "OW");
  const third = civilisation.keptAfter("O", 1, second); // a pale one: it goes now, and another one stays
  assert.ok(third.length === 2 && !third.includes("O") && third.includes("W"), third);
});

test("D736: a tap on the plate changes what is kept, the plate stays open, and the gift takes the others", () => {
  const { page, controls } = pageOf(gameWith(goods(1, 1, 1, 1, 1))), { game } = page;
  page.statue.isAsked = true;
  controls.tapStatue({ target: thing(".offered", { good: "B" }, { ".gift": true }) });
  assert.ok(page.kept.includes("B") && page.statue.isAsked);
  controls.tapStatue({ target: thing(".gift") });
  assert.equal(game.civilisation.goods[0].B, 1);
  same([Object.values(game.civilisation.goods[0]).reduce((sum, one) => sum + one), game.score.totals[0]], [2, 3]);
});

test("D737: below the plate stands +8 now with bronze, and +3 without", () => {
  const ages = { age: LAST, missing: 5 };
  assert.match(Statue.promise(0, ages, 5), />\+8</);
  assert.match(Statue.promise(0, ages), />\+3</);
});

test("D738: 96 cards, 10 of them with a labyrinth", () => {
  const { cards } = new Pile(), count = (edges) => cards.filter((one) => one === edges).length;
  same([cards.length, ...["HPPP", "HPHP", "PRPR", "MPPP"].map(count)], [96, 8, 2, 5, 7]);
});

test("D740: a labyrinth that one holds, the price list and \"How to play\" speak of bronze", () => {
  const game = gameWith(goods(1, 1, 1, 1, 1)), page = pageWith(game);
  const text = new Explainer(page).whatItHides({ land: "H", size: 2, finished: false });
  assert.match(text.replace(/<[^>]*>/g, ""), /gets 2 bronze/);
  assert.match(text, /Minotaur/);
  game.civilisation = null;
  assert.doesNotMatch(new Explainer(page).whatItHides({ land: "H", size: 2, finished: false }), /bronze/);
  assert.match(readAloud(html), /Close a <b>labyrinth<\/b> and you get <b>2 bronze<\/b>/);
  assert.match(readAloud(html), /With <b>bronze<\/b> he grows faster!/);
  same(read("GOODS").B, "bronze");
  assert.ok(read("GOOD_PICTURE").B.length > 100);
});

test("D741: the Fox counts a bronze as a good and its 5 points, and the Owl gives bronze by the same rules", () => {
  const worth = { good: 3, bronze: 8, place: 0, trade: 0 };
  const of = (land) => Rival.worthOf({ land, owners: [1, 2], cards: new Set() }, 2, worth);
  same([of("H"), of("M"), of("L")], [[0, 16], [0, 14], [0, 6]]);
  const game = gameWith({}, { missing: 9 }), { civilisation } = game;
  Object.assign(game, { rival: new Rival("Owl", () => 0.5), player: 2 });
  Object.assign(civilisation.goods[1], goods(1, 1, 0, 0, 1));
  game.act({ isGift: true });
  same([civilisation.ages.missing, game.score.totals[1]], [4, 8]);
});
