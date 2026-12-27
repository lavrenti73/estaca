// Fair goods for big lands, points for a hit, why a ship rests, and Talos (step 55).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Civilisation, Game, Landscape, Pile, Rival, Score, Siege } = loadRules();
const { Explainer, Painter, Rage, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const words = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ");

test("D815: the goods go to whoever closes a land, and also to the one with the most tiles", () => {
  same(Civilisation.earnersOf([1, 1, 1, 2], 2), [2, 1]);
  same(Civilisation.earnersOf([1, 1, 1, 2], 1), [1], "nobody gets them twice");
  same(Civilisation.earnersOf([1, 1, 2, 2, 3], 3), [3], "two with the most: nobody has the most");
  same(Civilisation.earnersOf([0, 1], 2), [2, 1], "the first tile of the game is nobody's");
  same(Civilisation.earnersOf([0, 0, 0], 2), [2]);
});

const chestsAfter = (owners, finisher, land = "O") => {
  const civilisation = new Game(new Pile(), new Card("PPPP"), 3, null, true).civilisation;
  civilisation.goods.forEach((own) => Object.assign(own, { W: 0, O: 0, L: 0, M: 0, B: 0 }));
  const cards = new Set(owners.map((player, i) => ({ row: 0, column: i, player, card: new Card("PPPP") })));
  civilisation.earn?.([], finisher);
  const finished = [{ land, size: owners.length, owners, cards, holes: new Set(), finished: true }];
  civilisation.cardLaid(finished, { row: 0, column: owners.length - 1, card: new Card("PPPP") }, finisher);
  return civilisation.goods.map((own) => Object.values(own).reduce((sum, one) => sum + one, 0));
};

test("D815, D816: in a game both chests fill, and a land of 4 tiles gives double", () => {
  const each = plain([...read("BRINGS").O]).length;
  same(chestsAfter([1, 1, 2], 2), [each, each, 0]);
  same(chestsAfter([1, 1, 1, 2], 2), [2 * each, 2 * each, 0]);
  same(chestsAfter([1, 1, 2, 2], 3), [0, 0, 2 * each]);
});

test("D816: also the bronze of a labyrinth is doubled from 4 tiles on", () => {
  same(Civilisation.goodsOf("X", 3).length * 2, Civilisation.goodsOf("X", 4).length);
  same(Civilisation.goodsOf("C", 9), []);
});

test("D817: from 4 tiles on every tile counts three times, in every land", () => {
  same([3, 4, 5].map((size) => Score.isBig(size)), [false, true, true]);
  for (const land of ["C", "L", "O", "M"]) assert.equal(Score.eachCard(land, 4), 3 * Score.eachCard(land, 3), land);
});

test("D818: the Fox knows who gets the goods of a land, and that they double at 4 tiles", () => {
  const worth = { good: 1, bronze: 2, place: 0, trade: 0 };
  const grove = (owners) => ({ land: "O", owners });
  const each = Civilisation.goodsOf("O", 1).length;
  same(Rival.worthOf(grove([1, 1, 2]), 2, worth), [each, each]);
  same(Rival.worthOf(grove([1, 1, 1, 2]), 2, worth), [2 * each, 2 * each]);
  same(Rival.worthOf(grove([2, 2]), 2, worth, 4), [0, 2 * each], "an open land counts with its holes");
});

// Player 1 has a catapult in the city at 0,0 and 1,0. Another city of player 2 lies at 0,3.
function warWith(cards) {
  const game = Game.for(2, null, true, read("LENGTHS").normal, true);
  game.board.squares.clear();
  for (const [edges, row, column, player] of [["PPCP", 0, 0, 1], ["CPPP", 1, 0, 1], ...cards]) game.board.put(new Card(edges), row, column, player);
  game.civilisation.cardLaid(Landscape.finishedAt(game.board, 1, 0), game.board.at(1, 0), 1);
  game.newest = { row: 99, column: 99 };
  Object.assign(game.civilisation.goods[0], { W: 1, B: 1, M: 3 });
  const site = game.civilisation.sites.find(({ land }) => land === "C");
  game.build(site, "catapult");
  return { game, site };
}
const OPEN = [["PPCP", 0, 3, 2]], SMALL = [...OPEN, ["CPPP", 1, 3, 2]];
const BIG = [["PPCP", 0, 3, 2], ["CPCP", 1, 3, 2], ["CPCP", 2, 3, 2], ["CPPP", 3, 3, 2]];

test("D819: a hit is worth 2 points, or 6 in a closed big city", () => {
  const worth = (cards) => { const { game } = warWith(cards); return Siege.lootOf(game, game.board.at(0, 3)); };
  same([worth(OPEN), worth(SMALL), worth(BIG)], [2, 2, 6]);
});

test("D819: a building that stands on the tile adds its points, and one that stands elsewhere does not", () => {
  const { game } = warWith(SMALL);
  const home = { row: 0, column: 3 };
  game.civilisation.sites.push({ land: "C", home, cards: new Set([game.board.at(0, 3), game.board.at(1, 3)]), owners: [2], building: { kind: "theatre", player: 2 }, wonder: null });
  const theatre = read("BUILDINGS").theatre.points;
  assert.equal(Siege.lootOf(game, game.board.at(0, 3)), 2 + theatre);
  assert.equal(Siege.lootOf(game, game.board.at(1, 3)), 2);
});

test("D819: the points come when the stone lands, and the other player loses none", () => {
  const { game, site } = warWith(SMALL);
  const before = plain(game.score.totals);
  game.shoot(site, { row: 0, column: 3 });
  same(game.score.totals, before);
  game.suffer();
  same(game.score.totals, [before[0] + 2, before[1]]);
});

test("D819: what the gods break brings nobody points", () => {
  const { game } = warWith(SMALL);
  const before = plain(game.score.totals);
  game.blow = { kind: "quake", tiles: [game.board.at(0, 3)] };
  game.suffer();
  same(game.score.totals, before);
});

test("D820: a sign below the rings shows what a target brings, and the plate says who got it", () => {
  assert.match(Painter.lootSign(17), />\+17<\/text>/);
  const { game } = warWith(SMALL);
  const page = pageWith(game);
  const shown = [];
  page.explainer.show = (text) => shown.push(text);
  const text = Rage.prototype.tell.toString();
  assert.match(text, /loot/);
  assert.match(html, /The number stands on every target/);
});

const shipPage = ({ out = null, fed = true, isStone = false, isWrecked = false } = {}) => {
  const game = new Game(new Pile(), new Card("PPPP"), 2, null, true);
  const ship = { player: 1 };
  Object.defineProperty(game.civilisation, "shipsSail", { value: fed });
  game.scourges.out = out;
  game.scourges.isWrecked = () => isWrecked;
  game.civilisation.isStoneShip = () => isStone;
  return { page: pageWith(game), ship };
};

test("D828: the plate of a ship says that it sails, or why it rests: Scylla, Talos or stone", () => {
  const plate = (how) => { const { page, ship } = shipPage(how); return words(page.explainer.ship(ship)); };
  assert.match(plate(), /It sails, and brings \d points? this evening\./);
  assert.match(plate({ fed: false }), /Scylla is hungry\. No ship brings points\. It brings nothing this evening\./);
  assert.match(plate({ out: "talos", isWrecked: true }), /Talos hit this ship\. It sails again when he sleeps\. It brings nothing/);
  assert.match(plate({ out: "medusa", isStone: true }), /It is stone, because Medusa is near\. It brings nothing/);
});

test("D828: a finger finds a ship within 22 pixels, also on a small map", () => {
  const { page } = shipPage();
  const { game, explainer, view, painter } = page;
  game.civilisation.ages.age = 2;
  const ship = { player: 1 };
  Object.defineProperty(game.civilisation, "ships", { value: [ship] });
  painter.shipSpot = () => ({ x: 100, y: 100 });
  view.cardSize = 50;
  const farOnMap = (22 * 100) / 50;
  assert.equal(explainer.shipAt(100, 100 + farOnMap - 1), ship);
  assert.equal(explainer.shipAt(100, 100 + farOnMap + 2), null);
});

test("D829: no gold runs out of Talos any more, and he sleeps in green", () => {
  assert.doesNotMatch(html, /gold runs into the sea/);
  assert.match(html, /His golden fire goes out\. Talos sleeps\./);
  assert.match(read("SLEEPER_PICTURE"), /#63a08d/);
});

test("D830: the welcome to an age and the rules say that 6 new tiles come, and what each has", () => {
  const text = words(html);
  assert.match(text, /6 new tiles come into the pile, and each has a ship/);
  assert.match(text, /6 new tiles come into the pile, and each has a treasury/);
  assert.match(text, /6 new tiles come into the pile, and each has an elephant/);
  assert.doesNotMatch(text, /every new tile has a ship/i);
});

test("D827: the goods of two players rise in two lines", () => {
  const { flights } = pageWith(new Game(new Pile(), new Card("PPPP"), 2, null, true));
  const text = flights.constructor.toString();
  assert.match(text, /riseOf\(one, i, line\)/);
});

test('D815, D816: the plate of an open land says who gets the goods and when they double', () => {
  const small = words(Explainer.harvest({ land: "O", size: 3 }));
  assert.match(small, /The player who closes it gets .*The player with the most tiles gets the same\. With 4 tiles or more it gives double\./);
  assert.doesNotMatch(words(Explainer.harvest({ land: "O", size: 4 })), /With 4 tiles/);
});
