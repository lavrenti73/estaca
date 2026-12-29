// Step 61: every building and every wonder pays in the evening, the crown ends the game, and one sees which tile brings a building down.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Landscape, Rival } = loadRules();
const { Crown, Painter, PriceList, controlsOf, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), plain(expected));
const words = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
const [BUILDINGS, WONDERS] = [read("BUILDINGS"), read("WONDERS")];
const KINDS = [...Object.keys(BUILDINGS), ...Object.keys(WONDERS)];
const EVERY = { theatre: 1, agora: 2, harbour: 1, taverna: 1, temple: 1, catapult: 1, lighthouse: 2, oracle: 2, stadium: 2, library: 2, altar: 2 };

// One place on two tiles of player 1, with this building or wonder on it.
function gameWith(kind, { age = 1, out = null, at = { row: 0, column: 0 } } = {}) {
  const { land } = BUILDINGS[kind] ?? WONDERS[kind];
  const game = Game.for(2, null, true, undefined, kind === "catapult"), { civilisation, board } = game;
  board.squares.clear();
  const cards = { V: ["RRRP", "PPPP"], T: ["PPRP", "PPPP"] }[land] ?? [`P${land}PP`, `PPP${land}`];
  cards.forEach((edges, column) => board.put(new Card(edges), 0, column, 1));
  civilisation.ages.age = age;
  civilisation.addSite(land, new Set(board.cards), [1]);
  const site = civilisation.sites.at(-1);
  Object.assign(site, { home: { row: 0, column: 0 }, [kind in WONDERS ? "wonder" : "building"]: { kind, player: 1 } });
  if (out) Object.assign(civilisation.scourges, { awaited: [], out, place: at });
  return { game, civilisation, site };
}
const paid = ({ civilisation }) => civilisation.payToday().map(({ player, points }) => [player, points]);

test("D941: every building and every wonder pays its owner every evening: 1, and an agora or a wonder 2", () => {
  same(KINDS.sort(), Object.keys(EVERY).sort());
  for (const [kind, points] of Object.entries(EVERY)) same(paid(gameWith(kind)), [[1, points]], kind);
});

test("D941: what stands in an open land pays nothing, and what is stone pays nothing either", () => {
  for (const kind of KINDS) {
    const open = gameWith(kind);
    open.site.isBroken = true;
    same(paid(open), [], kind);
    const stone = gameWith(kind, { age: 3, out: "medusa" });
    same(paid(stone), [], kind);
    same(stone.civilisation.withheldToday().map(({ player, points, by }) => [player, points, by]), [[1, EVERY[kind], "medusa"]], kind);
  }
});

test("D942: the ship of a harbour brings the same point, not a second one", () => {
  for (const age of [1, 2, 3, 4]) same(paid(gameWith("harbour", { age })), [[1, 1]], `age ${age}`);
  const upgraded = gameWith("harbour", { age: 3 });
  upgraded.site.building.isUpgraded = true;
  same(paid(upgraded).sort(), [[1, 1], [1, 3]]);
});

test("D943: the computers count what a building still pays until the end", () => {
  const left = (eveningsLeft) => KINDS.map((kind) => Rival.pointsOf(kind, { eveningsLeft }));
  const [now, later] = [left(0), left(6)];
  same(later.map((points, i) => points - now[i]), KINDS.map((kind) => 6 * EVERY[kind]));
});

test("D944: in the evening each building and each wonder shows its number, and has a small sun before", () => {
  for (const kind of KINDS) {
    const { game, civilisation } = gameWith(kind);
    const { painter } = pageWith(game);
    assert.match(painter.eveningPicture(civilisation.payToday()), new RegExp(`\\+${EVERY[kind]}<`), kind);
    civilisation.evenings = [civilisation.laid + 1];
    assert.equal([...painter.paySuns().matchAll(/class="pays"/g)].length, 1, kind);
  }
});

test("D945: the price list, the plate of a long press and \"How to play\" say what each one pays", () => {
  for (const kind of KINDS) {
    const { game, site } = gameWith(kind), page = pageWith(game);
    assert.match(words(PriceList.pointsPicture(kind, { age: 1, missing: 0 })), new RegExp(`\\+${EVERY[kind]} ?in the evening`), kind);
    assert.match(words(page.explainer.house(site, site.building ?? site.wonder)), new RegExp(`Every evening.*\\+${EVERY[kind]}`), kind);
  }
  const rules = words(html.match(/<div id="civRules" hidden>[\s\S]*?<!-- the end of the extension -->/)[0]);
  for (const line of [/6 points, and 1 every evening/, /3 points, and 2 every evening/, /12 points, and 2 every evening/, /15 points each, and 2 every evening/]) assert.match(rules, line);
});

// ---------- The end

test("D936: the game is over with the last tile, and nobody throws anything", () => {
  const game = Game.for(2, null, true);
  Object.assign(game.pile, { cards: ["PPPP"], gateAt: null });
  game.civilisation.evenings = [1];
  game.reveal();
  const [{ row, column }] = game.places;
  game.choose(row, column); game.choose(row, column);
  same([game.over, game.mayAct, game.persians ?? null], [true, false, null]);
  assert.doesNotMatch(html.replace(/[A-Za-z0-9+/]{200,}/g, ""), /Persian|Last Battle|\bfleet\b|Saviour/);
});

test("D937: at the end a popup crowns the winner and lists the points of everybody, the best first", () => {
  const page = pageWith(Game.for(3, null));
  page.game.score.totals = [12, 40, 25];
  const says = words(new Crown(page).words());
  assert.match(says, /Player 2 wins!/);
  assert.match(says, /40 points.*25 points.*12 points/);
  page.game.score.totals = [40, 40, 25];
  assert.match(words(new Crown(page).words()), /Player 1 and Player 2 win!/);
});

test("D938: the popup comes once, waits for everything else, and not into a new game", async () => {
  const page = pageWith(Game.for(2, null)), crown = new Crown(page);
  page.moving = false;
  page.finale.play = async () => {};
  page.view.showWholeMap = page.draw = () => {};
  let opened = 0;
  crown.openFor = () => opened++;
  Object.defineProperty(page.game, "over", { value: true });
  let waits = 2;
  Object.defineProperty(crown, "mustWait", { get: () => waits-- > 0 });
  const box = read("byId")("crown");
  box.querySelector = () => ({});
  read("document").getElementById = () => box;
  crown.draw();
  crown.draw();
  await new Promise((done) => setTimeout(done, 150));
  assert.equal(opened, 1);
  crown.isShown = false;
  waits = 1;
  crown.draw();
  page.game = Game.for(2, null);
  await new Promise((done) => setTimeout(done, 150));
  assert.equal(opened, 1, "a new game has begun");
});

// ---------- Aiming

// Player 1 has a catapult at 0,0. Player 2 has a theatre in a city of two tiles, and the tile of player 1 in it carries nothing.
function warOn(more = []) {
  const game = Game.for(2, null, true, read("LENGTHS").normal, true), { board, civilisation } = game;
  board.squares.clear();
  const lay = (edges, row, column, player) => { board.put(new Card(edges), row, column, player); civilisation.cardLaid(Landscape.finishedAt(board, row, column), board.at(row, column), player); };
  for (const card of [["PPCP", 0, 0, 1], ["CPPP", 1, 0, 1], ["PCPP", 0, 2, 2], ["PPPC", 0, 3, 2], ...more]) lay(...card);
  game.newest = { row: 1, column: 0 };
  for (const own of civilisation.goods) Object.assign(own, { W: 9, O: 9, L: 9, M: 9, B: 9 });
  const cityAt = (column) => civilisation.sites.find(({ land, cards }) => land === "C" && [...cards].some((one) => one.column === column));
  game.build(cityAt(0), "catapult");
  game.player = 2;
  game.build(cityAt(2), "theatre");
  game.player = 1;
  return { game, site: cityAt(0), theirs: cityAt(2), lay };
}
const aimedAt = (picture, kind) => [...picture.matchAll(new RegExp(`<g class="target ?([^"]*)" data-row="(-?\\d+)" data-column="(-?\\d+)"`, "g"))].map(([, more, row, column]) => ({ more, row: Number(row), column: Number(column) })).filter(({ more }) => more.split(" ").includes(kind));

test("D946: while one aims, a tap on a building aims at the tile that carries it, wherever its picture lies", () => {
  const { game, site, theirs } = warOn(), page = pageWith(game);
  page.aim = { site, target: null };
  const houses = aimedAt(page.painter.siegePicture(), "house");
  same(houses.map(({ row, column }) => ({ row, column })), [theirs.home]);
  let told = "";
  const controls = controlsOf(page), [house] = houses;
  page.draw = () => {};
  controls.focusOn = () => {};
  page.view.onScreen = () => ({ x: 0, y: 0 });
  page.explainer.show = (plate) => { told = plate; };
  Object.defineProperty(controls, "mayPlay", { value: true });
  const element = { dataset: { row: String(house.row), column: String(house.column) } };
  controls.tapMap({ target: { closest: (selector) => (selector === ".target" ? element : null) } });
  same(page.aim.target, theirs.home);
  assert.match(words(told), /Theatre.*Cost.*stone ?= ?\+\d/, "D968: the plate before the shot");
  game.shoot(site, page.aim.target);
  game.suffer();
  assert.ok(!game.civilisation.sites.some(({ building }) => building?.kind === "theatre"), "the theatre falls");
});

test("D947: only the tile that carries a building has the red frame, and what falls stands beside its number", () => {
  const { game, site, theirs } = warOn(), page = pageWith(game);
  page.aim = { site, target: null };
  const picture = page.painter.siegePicture();
  same(aimedAt(picture, "carries").map(({ row, column }) => ({ row, column })), [theirs.home]);
  assert.match(picture, /aria-label="Aim at the theatre of player 2, for 8 points"/);
  assert.ok(Painter.lootSign(8, [{ kind: "theatre" }]).length > Painter.lootSign(8).length + 100);
});

test("D947: a building that nobody can hit has no mark: too far away, an own one, or in the city where the catapult stands", () => {
  const marks = (change) => {
    const { game, site, theirs } = warOn(), page = pageWith(game);
    change({ game, site, theirs });
    page.aim = { site, target: null };
    const picture = page.painter.siegePicture();
    return [aimedAt(picture, "house").length, aimedAt(picture, "carries").length];
  };
  same(marks(() => {}), [1, 1]);
  same(marks(({ theirs }) => { theirs.building.player = 1; }), [0, 0]);
  same(marks(({ theirs }) => { theirs.home = { row: 0, column: 30 }; }), [0, 0]);
});
