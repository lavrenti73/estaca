// The extension: goods, buildings, trade roads and evenings.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, readAloud } from "./load.mjs";

const { Board, Card, Civilisation, Game, Landscape, Pile, Rival, Score } = loadRules();
const { Banner, controlsOf, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const pileOf = (...cards) => Object.assign(new Pile(), { cards });

// Numbers between 0 and 1 that are always the same for the same seed.
function chanceFrom(seed) {
  let now = seed;
  return () => { now = (now * 16807) % 2147483647; return now / 2147483647; };
}
// Cards as [row, column, edges, player].
function mapOf(...cards) {
  const [[, , first, owner = 0], ...others] = cards, board = new Board(new Card(first));
  board.at(0, 0).player = owner;
  for (const [row, column, edges, player = 1] of others) board.put(new Card(edges), row, column, player);
  return board;
}
const emptyChests = (players) => Array.from({ length: players }, () => ({ W: 0, O: 0, L: 0, M: 0, B: 0 }));
// The extension after the last of these cards was laid by this player.
function civOf(board, player = 1, civ = Object.assign(new Civilisation(2, 96), { goods: emptyChests(2) })) {
  const last = board.cards.at(-1);
  civ.cardLaid(Landscape.finishedAt(board, last.row, last.column), last, player);
  return civ;
}
// A finished land in two halves: player 1 has the upper one, and "owner" the lower one, who finishes it.
const halves = (land, owner) => mapOf([0, 0, `PP${land}P`, 1], [1, 0, `${land}PPP`, owner]);
// A finished road in one row. Player 1 has the first card, and "owner" the others.
const roadOver = (edges, owner = 2) =>
  mapOf([0, 0, "PRPP", 1], ...edges.map((card, i) => [0, i + 1, card, owner]), [0, edges.length + 1, "PPPR", owner]);
const roadsOf = (board) => civOf(board).roads.length;
const rich = (game, player, goods) => Object.assign(game.civilisation.goods[player - 1], goods);
// A game with a finished city of player 1 and player 2.
function gameWithCity(goods, more = {}) {
  const game = Object.assign(new Game(pileOf("PPPP", "PPPP", "PPPP"), new Card("PPCP"), 2, null, true), more);
  game.board.put(new Card("CPPP"), 1, 0, 2);
  game.board.at(0, 0).player = 1;
  game.civilisation.cardLaid(Landscape.finishedAt(game.board, 1, 0), game.board.at(1, 0), 2);
  rich(game, 1, goods);
  return game;
}

test("D282: without the extension there is none, and the game knows no goods and no places", () => {
  const game = new Game();
  same([game.civilisation, game.sitesToBuild], [null, []]);
  assert.equal(new Game(undefined, undefined, 2, null, true).civilisation instanceof Civilisation, true);
});

test("D283: a finished grove, lake, range or labyrinth pays both its owners, and whoever finishes it one good more. Other lands give nothing", () => {
  for (const [land, other, goods] of [["O", [1, 0, 0, 0, 0], [1, 1, 0, 0, 0]], ["L", [0, 0, 1, 0, 0], [0, 0, 2, 0, 0]], ["M", [0, 0, 0, 1, 0], [0, 0, 0, 1, 1]], ["C", [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], ["H", [0, 0, 0, 0, 1], [0, 0, 0, 0, 2]]]) {
    const { goods: [first, second] } = civOf(halves(land, 2), 2);
    same([Object.values(first), Object.values(second)], [other, goods]);
  }
});

test("D446: a grove of two own tiles pays for a taverna, and one wood is left, for a theatre or a harbour", () => {
  const civ = civOf(halves("O", 1), 1);
  civ.build(civ.sites[0], "taverna", 1);
  same(civ.goods[0], { W: 1, O: 0, L: 0, M: 0, B: 0 });
});

test("D283: what is not finished gives nothing", () => {
  same(civOf(mapOf([0, 0, "PPPP"], [1, 0, "PPOP"])).goods[0], { W: 0, O: 0, L: 0, M: 0, B: 0 });
});

test("D284: a finished city and a finished lake have one place, for everybody with a card in it", () => {
  for (const [land, kind] of [["C", "theatre"], ["L", "harbour"]]) {
    const civ = civOf(halves(land, 2), 2);
    civ.goods = [1, 2].map(() => ({ W: 1, O: 0, L: 1, M: 1 }));
    same([civ.sites.length, civ.placesFor(1).length, civ.placesFor(2).length], [1, 1, 1]);
    civ.build(civ.sites[0], kind, 2);
    same([civ.placesFor(1), civ.sites[0].building], [[], { kind, player: 2 }]);
  }
});

test("D284: who has no card in the city cannot build there", () => {
  const civ = civOf(halves("C", 1), 2);
  civ.goods[1] = { W: 1, O: 1, L: 1, M: 1 };
  same(civ.placesFor(2), []);
});

test("D286: one can choose between the buildings of this land that one can pay for", () => {
  const choicesWith = (land, W, O, L, M) => { const civ = civOf(halves(land, 1)); civ.goods[0] = { W, O, L, M }; return plain(civ.choicesFor(civ.sites[0], 1)).sort(); };
  same(choicesWith("C", 2, 2, 2, 0), []);
  same(choicesWith("C", 1, 0, 0, 1), ["theatre"]);
  same(choicesWith("C", 0, 1, 1, 1), []);
  same(choicesWith("C", 1, 1, 1, 1), ["theatre"]);
  same(choicesWith("L", 1, 1, 1, 1), ["harbour"]);
  same(["O", "M"].map((land) => choicesWith(land, 1, 1, 1, 1)), [["taverna"], []]);
});

test("D285: a theatre costs stone and wood, an agora stone and fish, a harbour wood and fish", () => {
  for (const [land, kind, left] of [["C", "theatre", [1, 2, 2, 1]], ["C", "agora", [2, 2, 1, 1]], ["L", "harbour", [1, 2, 1, 2]]]) {
    const civ = civOf(halves(land, 1));
    civ.goods[0] = { W: 2, O: 2, L: 2, M: 2 };
    civ.build(civ.sites[0], kind, 1);
    same(Object.values(civ.goods[0]), left);
  }
});

test("D287: a trade road passes a city and also a grove, a lake or mountains", () => {
  for (const land of ["O", "L", "M"]) assert.equal(roadsOf(roadOver(["CRPR", `${land}RPR`])), 1, land);
  same([["CRPR"], ["ORPR", "LRPR"], ["CRPR", "HRPR"], ["PRPR"], ["CRPR", "PRPR"]].map((cards) => roadsOf(roadOver(cards))), [0, 0, 0, 0, 0]);
  assert.equal(roadsOf(roadOver(["CROR"])), 1);
});

test("D287: a card that the road crosses for a coin counts too", () => {
  const board = roadOver(["CRPR", "OPPP"]);
  board.at(0, 2).card.ferry = 3;
  assert.equal(roadsOf(board), 1);
});

test("D556: two cities that a road joins trade with each other, and so do a city and a village", () => {
  assert.equal(roadsOf(roadOver(["CRPR", "CRPR"])), 1);
  assert.equal(roadsOf(roadOver(["CRPR", "PRPR", "CRPR"])), 1);
  const board = mapOf([0, 0, "PRCP"], [0, 1, "RRPR"]);
  assert.equal(Civilisation.isTradeRoad(new Landscape(board, 0, 0, "R")), true);
  const plain = mapOf([0, 0, "PRPP"], [0, 1, "RRPR"]);
  assert.equal(Civilisation.isTradeRoad(new Landscape(plain, 0, 0, "R")), false, "a village without a city");
});

test("D288: in the evening each trade road pays 1 to everybody with a card in it, once", () => {
  const civ = civOf(roadOver(["CRPR", "ORPR", "PRPR"]));
  same(civ.payToday().map(({ player, points }) => [player, points]), [[1, 1], [2, 1]]);
});

test("D288: it pays 2 when a building stands in one of its cities, whoever built it", () => {
  const board = mapOf([0, 0, "PRPP", 1], [0, 1, "CRPR", 1], [0, 2, "ORPR", 1], [0, 3, "PPPR", 1], [-1, 1, "PPCP", 2]);
  const civ = new Civilisation(2, 96);
  civ.cardLaid(Landscape.finishedAt(board, 0, 3), board.at(0, 3), 1);
  civ.cardLaid(Landscape.finishedAt(board, -1, 1), board.at(-1, 1), 2);
  assert.equal(civ.payToday()[0].points, 1);
  civ.goods[1] = { W: 1, O: 0, L: 0, M: 1 };
  civ.build(civ.sites.find(({ land }) => land === "C"), "theatre", 2);
  same(civ.payToday().map(({ player, points }) => [player, points]), [[1, 2], [2, 1]]); // and 1 for the theatre itself
});

test("D290: every game can start with the extension, and also without", () => {
  for (const players of [2, 3, 4]) assert.equal(Game.for(players, null, true).civilisation.goods.length, players);
  assert.ok(Game.for(2, new Rival("Fox"), true).civilisation);
  assert.equal(Game.for(3).civilisation, null);
});

test("D291: one builds before the card, once a turn, and then the turn goes on", () => {
  const game = gameWithCity({ W: 2, M: 2 });
  same([game.sitesToBuild.length, game.player], [1, 1]);
  game.build(game.sitesToBuild[0], "theatre");
  same([game.player, game.score.totals, game.sitesToBuild], [1, [6, 0], []]);
  game.reveal();
  assert.ok(game.hand);
});

test("D291: a second place can be built in the same turn, while the goods last", () => {
  const game = gameWithCity({ W: 2, M: 2 });
  const [site] = game.civilisation.sites;
  game.civilisation.sites.push({ ...site });
  game.build(site, "theatre");
  same([game.player, game.sitesToBuild.length], [1, 1]);
  game.build(game.sitesToBuild[0], "theatre");
  same([game.sitesToBuild, game.score.totals], [[], [12, 0]]);
});

test("D291: with a card in the hand, or without the goods, nobody builds", () => {
  const game = gameWithCity({ W: 1, M: 1 });
  const [site] = game.sitesToBuild;
  game.build(site, "agora");
  assert.equal(site.building, null);
  game.reveal();
  game.build(site, "theatre");
  same([game.sitesToBuild, site.building, game.score.totals], [[], null, [0, 0]]);
});

test("D292: with 96 cards evening comes six times, the first time after card 12", () => {
  const civ = new Civilisation(2, 96), found = [];
  for (let card = 1; card <= 96; card++) {
    const left = civ.eveningsLeft;
    civ.cardLaid([], { row: 0, column: card }, 1);
    if (civ.isEvening) found.push(card);
    assert.equal(civ.eveningsLeft, left - (civ.isEvening ? 1 : 0));
  }
  same([found, civ.eveningsLeft], [[12, 28, 44, 60, 76, 92], 0]);
});

test("D292: the card counts first, and then the trade road that it has just finished", () => {
  const game = new Game(pileOf("PPPP", "PPPR"), new Card("PRPP"), 2, null, true);
  game.board.put(new Card("CROR"), 0, 1, 2);
  game.civilisation.evenings = [1];
  game.reveal();
  for (let i = 0; i < 2; i++) game.choose(0, 2);
  // The road has 3 cards: 1 point for each own card, and 2 extra for player 1. Then 1 for each of them.
  same([game.score.lastFinished[0].points, game.score.totals], [[3, 1], [4, 2]]);
});

test("D293: a theatre gives 6 points, an agora 3 and a harbour 4", () => {
  same(["theatre", "agora", "harbour"].map((kind) => { const score = new Score(3); score.addBuilding(3, kind); return score.totals; }), [[0, 0, 6], [0, 0, 3], [0, 0, 4]]);
});

test("D294: the points of the evening are added, apart from those of the last card", () => {
  const score = new Score(2);
  score.addExtras([{ player: 1, points: 2 }, { player: 2, points: 4 }, { player: 1, points: 2 }]);
  same([score.totals, score.lastFinished, score.lastExtras.length], [[4, 4], [], 3]);
  score.add([], 1);
  same(score.lastExtras, []);
});

const sumOfEvening = ({ score }) => score.lastExtras.filter(({ player }) => player === 2).reduce((sum, { points }) => sum + points, 0); // the turn ends in the evening
test("D295: the Owl builds as soon as it can, when it does not give", () => {
  const game = gameWithCity({}, { rival: new Rival("Owl", chanceFrom(3)), player: 2 });
  game.civilisation.ages.gifts = [0, 1];
  rich(game, 2, { W: 1, O: 3, L: 0, M: 2 });
  game.playRival();
  same([game.civilisation.sites[0].building, game.score.totals[1]], [{ kind: "theatre", player: 2 }, 6 + sumOfEvening(game)]);
  same(game.civilisation.goods[1], { W: 0, O: 3, L: 0, M: 1, B: 0 });
});

test("D296: the Fox builds first where the other player can build too", () => {
  const civ = civOf(halves("C", 2), 2), [shared] = civ.sites;
  const own = { ...shared, owners: [2] };
  civ.sites = [own, shared];
  civ.goods[1] = { W: 1, O: 0, L: 0, M: 1 };
  assert.equal(new Rival("Fox").chooseBuilding(civ, 2).site, shared);
  assert.equal(new Rival("Owl").chooseBuilding(civ, 2).site, own);
  civ.goods[1].W = 0;
  assert.equal(new Rival("Fox").chooseBuilding(civ, 2), null);
});

test("D296: the Fox lays a card where it gets a good, and without the extension it does not know them", () => {
  // Mountains and a road of two cards give the same points. Only the mountains give goods, two stones and a bronze.
  const board = mapOf([0, 0, "PMPR", 2]), worth = { good: 2.5, bronze: 7.5, place: 2, trade: 6 };
  const pointsAt = (edges, row, column, more) => {
    const table = { board, coins: [3, 3], player: 2, ...more };
    const move = { edges, row, column, crossing: null }, points = Rival.lay(table, move);
    Rival.takeBack(table, move);
    return plain(points);
  };
  same([pointsAt("PPPM", 0, 1, {}), pointsAt("PRPP", 0, -1, {})], [[0, 4], [0, 4]]);
  same([pointsAt("PPPM", 0, 1, { worth }), pointsAt("PRPP", 0, -1, { worth })], [[0, 16.5], [0, 4]]);
});

test("D297: \"Who plays?\" has the box, off at first, and it remembers the last choice", () => {
  const box = html.match(/<label id="civLabel">[\s\S]*?<\/label>/)[0];
  assert.match(box, /type="checkbox" id="civ"/);
  assert.doesNotMatch(box, /checked/);
  assert.match(box.replace(/<[^>]*>/g, " "), /Civilisation/);
  const known = {}, storage = { getItem: (key) => known[key] ?? null, setItem: (key, value) => { known[key] = String(value); } };
  const controls = controlsOf({});
  screen.storage = storage;
  assert.equal(controls.wantedLastTime(), false);
  controls.remember(true);
  assert.equal(controls.wantedLastTime(), true);
  controls.remember(false);
  assert.equal(controls.wantedLastTime(), false);
  screen.storage = { getItem() { throw new Error("closed"); }, setItem() { throw new Error("full"); } };
  assert.doesNotThrow(() => controls.remember(true));
  assert.equal(controls.wantedLastTime(), false);
  screen.storage = null;
});

test("D299, D739: the chest is one line: coin, wood, oil, fish, stone and bronze with their numbers", () => {
  const banner = Object.assign(Object.create(Banner.prototype), { page: { turn: { above: null }, game: gameWithCity({ W: 4, O: 2, L: 0, M: 1, B: 5 }), flights: { ownChest: null } } });
  const text = banner.coins(1).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").trim().split(/\s+/);
  same(text, ["3", "4", "2", "0", "1", "5"]);
  banner.page.game = new Game();
  same([banner.coins(1).match(/<svg/g).length, /\d<\/span>/.test(banner.coins(1))], [3, false]);
});

test("D307: the part \"Civilisation\" in \"How to play\" has the numbers of the rules", () => {
  const part = readAloud(html).match(/<div id="civRules" hidden>[\s\S]*?<!-- the end of the extension -->/)[0].replace(/<\/td><td>/g, " | ").replace(/<[^>]*>/g, "");
  const scoreFor = (kind) => { const score = new Score(2); score.addBuilding(1, kind); return score.totals[0]; };
  for (const [kind, cost] of [["theatre", "stone + wood"], ["agora", "stone + fish"], ["harbour", "wood + fish"], ["taverna", "wood + oil"], ["temple", "stone + oil"]]) {
    const row = part.split("\n").find((line) => line.includes(kind) && line.includes(cost));
    assert.ok(row?.includes(`${scoreFor(kind)} points`), `${kind}: ${row}`);
  }
  const civ = civOf(roadOver(["CRPR", "ORPR"]));
  assert.equal(civ.payToday()[0].points, Number(part.match(/evening it gives (\d+) point /)[1]));
  assert.equal(civ.payToday()[0].points * 2, Number(part.match(/theatre in the city it gives (\d+) points/)[1]));
});

// A stand-in for the page that writes down what happens.
function pageFor(game) {
  const said = [];
  const page = { game, changing: false, openSite: null, build(site, kind) { game.build(site, kind); page.openSite = null; }, draw: () => said.push("draw"), life: { touch: () => said.push("touch") }, view: { bringIntoView() {} } };
  return { page, said, controls: Object.assign(controlsOf(page), { focusOn() {}, closeMenu() {} }) };
}
const thing = (selector, dataset = {}) => {
  const element = { dataset };
  element.closest = (asked) => (asked === selector ? element : null);
  return element;
};

test("D308: the box decides about the next game", async () => {
  for (const checked of [true, false]) {
    let started = null;
    screen.elements = { civ: { checked }, players: { close() {} }, pile: { focus() {} } };
    await controlsOf({ game: new Game(), start: (game) => { started = game; }, sounds: { play() {} } }).newGame(2);
    assert.equal(started.civilisation !== null, checked);
  }
  screen.elements = {};
});

test("D309: a tap on a place opens the fan, and a tap on a building builds it", () => {
  const { page, controls } = pageFor(gameWithCity({ W: 1, M: 1 }));
  const [site] = page.game.sitesToBuild;
  controls.tapMap({ target: thing(".site", { site: "0" }) });
  assert.equal(page.openSite, site);
  controls.tapMap({ target: thing(".choice", { kind: "theatre" }) });
  same([page.openSite, site.building, page.game.hand], [null, { kind: "theatre", player: 1 }, null]);
});

test("D309: a tap anywhere else, the same place, the pile or Escape closes the fan and builds nothing", () => {
  const { page, controls } = pageFor(gameWithCity({ W: 1, M: 1 }));
  const [site] = page.game.sitesToBuild, open = () => controls.tapMap({ target: thing(".site", { site: "0" }) });
  const ways = [
    () => controls.tapMap({ target: thing(".card") }),
    open,
    () => controls.pressKey({ preventDefault() {} }, "Escape", thing(".choice"), {}),
    () => controls.reveal(),
  ];
  for (const close of ways) {
    open();
    assert.equal(page.openSite, site);
    close();
    same([page.openSite, site.building], [null, null]);
  }
});

test("D309: Enter does the same as a tap", () => {
  const { page, controls } = pageFor(gameWithCity({ W: 1, M: 1 }));
  const press = (target) => controls.pressKey({ preventDefault() {} }, "Enter", target, {});
  press(thing(".site", { site: "0" }));
  press(thing(".choice", { kind: "theatre" }));
  assert.equal(page.game.civilisation.sites[0].building.kind, "theatre");
});

test("D447: \"How to play\" says that a grove pays wood, and oil for every third tile", () => {
  assert.ok(readAloud(html).replace(/<[^>]*>/g, "").includes("An olive grove pays 1 wood, but every third tile of yours pays 1 oil"));
});

test("D453: of a grove or a lake that it closes, the Fox counts its own tiles and one good more", () => {
  const worth = { good: 1, place: 0, trade: 0 };
  same(["O", "L"].map((land) => Rival.worthOf({ land, owners: [1, 2] }, 1, worth)), [[2, 1], [2, 1]]);
});
