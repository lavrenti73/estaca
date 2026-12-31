// Step 38: four corner cards, what a gift to Athena brings, what pays every evening, and stars.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Painter, PriceList, Scene, ScourgeScene, Signs, Statue, controlsOf, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const wordsOf = (picture) => picture.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const HERE = { row: 0, column: 0 };

// A trade road between two cities, with a card of each player, a ship of player 2 on a lake above it, and an agora of player 1.
function townGame({ age = 2, out = null, place = null } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), new Card("PRPC"), 2, null, true);
  game.board.put(new Card("PRPR"), 0, 1, 1);
  game.board.put(new Card("PCPR"), 0, 2, 2);
  game.board.put(new Card("PLPL", "ship"), 3, 3, 2);
  const { civilisation } = game, { ages, scourges } = civilisation;
  while (ages.age < age) ages.addBuilding();
  Object.assign(scourges, { awaited: [], out, place });
  const cards = new Set(game.board.cards.filter(({ row }) => row === 0));
  civilisation.roads = [{ cards, owners: [1, 2], row: 0, column: 0 }];
  civilisation.cardLaid([], { row: 3, column: 3, card: new Card("PLPL", "ship") }, 2);
  return game;
}

// ---------- The corners

test("D611: the pile has one simple corner for each of four lands, and fewer roads (D1078)", () => {
  const { cards } = new Pile(), count = (edges) => cards.filter((one) => one === edges).length;
  same(["CCPP", "LLPP", "OOPP", "MMPP", "HHPP"].map(count), [1, 1, 1, 1, 0]);
  same([count("PRPR"), count("PPRR"), cards.length], [2, 2, 96]);
});

test("D611: a corner closes the hole of the student: a city above and at the right, meadow below", () => {
  const game = townGame();
  game.board.put(new Card("PPCP"), 5, 6, 1);
  game.board.put(new Card("PPPC"), 6, 7, 1);
  game.board.put(new Card("PPPP"), 7, 6, 1);
  assert.equal(game.board.fits(new Card("CCPP"), 6, 6), true);
});

// ---------- The gift

test("D613: the price list says +3, and +4 later with the head of Athena", () => {
  const picture = PriceList.pointsPicture("gift", { age: 1, missing: 5 });
  assert.equal(wordsOf(picture), "+3 +4 when the statue is finished");
  assert.match(picture, /<b class="pill"><svg/);
});

// ---------- A tap closes the picture of a creature

function sceneOf() {
  const looks = new Set(), thing = () => ({ style: {}, setAttribute() {}, toggleAttribute() {} });
  screen.elements.scene = Object.assign(thing(), { classList: { toggle: (name, isOn) => looks[isOn ? "add" : "delete"](name) } });
  screen.elements.sceneWords = Object.assign(thing(), { offsetHeight: 80, classList: { toggle() {} } });
  screen.elements.closeScene = thing();
  screen.elements.map = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  const view = { freePart: () => ({ left: 0, top: 0, width: 900, height: 700 }), turnOf: () => 0, onScreen: () => ({ x: 10, y: 10 }) };
  const scene = new Scene({ game: { board: { minotaur: {} } }, view, canMove: true, signs: { showAfterScene() {} } });
  return { scene, looks };
}

test("D615: the picture takes a tap from 0.6 seconds on", () => {
  const { scene, looks } = sceneOf();
  const isReady = (age) => { scene.draw({ kind: "out", square: HERE, player: 1, age, isShort: false }); return looks.has("ready"); };
  same([0.1, 0.5, 0.7, 5].map(isReady), [false, false, true, true]);
  assert.match(html, /#scene \{[^}]*pointer-events: none/, "until then a tap goes to the map");
  // A fixed circle takes the tap: what is drawn behind it is drawn anew between the press and the click.
  assert.match(html, /<g id="scenePicture"><\/g><circle id="sceneTap" r="104" fill="transparent"\/><\/svg>/);
  assert.match(html, /#scene\.ready #sceneTap \{ pointer-events: auto/);
});

test("D1055: nothing makes the corners of the round picture round, because Safari then cuts off the points", () => {
  for (const [rule] of html.matchAll(/^ *#scene(\.ready)?( >[^{]*)? \{[^}]*\}/gm)) assert.doesNotMatch(rule, /border-radius|overflow|clip-path/);
});

test("D616: a tap on the picture closes it as the (x) does", () => {
  const { scene } = sceneOf();
  scene.draw = () => {};
  scene.add("scylla", HERE, 1);
  scene.playing.age = 3;
  screen.elements.scene.onclick();
  assert.ok(scene.playing.age > 11 && scene.playing.age < 12, "it only goes back to its square");
});

// ---------- The evening

// Signs whose later deeds are written down, and done when the test wants.
function eveningOf({ paid, losses = [], canMove = true, players = 2 }) {
  const game = townGame(), deeds = [], flown = [];
  game.score.totals = [20, 30];
  const page = pageWith(game), { signs } = page;
  Object.defineProperty(page, "canMove", { value: canMove, configurable: true });
  page.flights.flyPoints = (list) => flown.push(list.length);
  signs.drawPlates = () => {};
  signs.showLosses = (list) => { signs.losing = list; };
  signs.later = (name, wait, deed) => deeds.push({ name, wait, deed });
  signs.payday = { stage: "waits", part: 0, ...Signs.totalsOf(paid, losses, players) };
  signs.beginPayday({ paid, losses }, 1000);
  const next = () => { const one = deeds.shift(); one.deed(); return one; };
  return { game, page, signs, deeds, flown, next, totals: () => [1, 2].map((player) => page.banner.totalOf(player)) };
}
const PAID = [{ ...HERE, player: 1, points: 2 }, { ...HERE, player: 1, points: 1 }, { ...HERE, player: 2, points: 1 }];

test("D617: the points rise for 0.9 seconds and fly for 0.8, then the numbers stand there", () => {
  const { deeds, flown, next } = eveningOf({ paid: PAID });
  same(deeds.map(({ name, wait }) => [name, wait]), [["payday flies", 1900], ["payday", 2700]]);
  next();
  same(flown, [3]);
});

test("D618: each plate shows the sum of its signs beside a setting sun for 4 seconds, and the loss comes with it", () => {
  const { page, signs, next, deeds } = eveningOf({ paid: PAID, losses: [{ player: 2, points: 2 }] });
  same([1, 2].map((player) => page.banner.payPicture(player)), ["", ""]);
  next();
  same(signs.losing, []);
  next();
  same([1, 2].map((player) => wordsOf(page.banner.payPicture(player))), ["+3", "+1 −2"]);
  assert.match(page.banner.payPicture(1), /<svg/);
  same(signs.losing, [{ player: 2, points: 2 }]);
  assert.equal(deeds[0].wait, 4000);
  assert.match(html, /\.player:has\(> \.payday\) > :is\(\.flag, \.head, b\) \{ visibility: hidden/, "in place of the flag and the total");
});

test("D618: who gets nothing sees no number", () => {
  const { page, next } = eveningOf({ paid: PAID.slice(0, 2) });
  next();
  next();
  assert.equal(page.banner.payPicture(2), "");
});

test("D619: the total waits for the number, and is right in the end, also with a loss", () => {
  const { signs, next, deeds, totals } = eveningOf({ paid: PAID, losses: [{ player: 2, points: 2 }] });
  same(totals(), [17, 31]);
  next();
  next();
  same(totals(), [17, 31], "while the number stands there");
  next();
  signs.countIn(performance.now() - 450);
  assert.ok(totals()[0] >= 18 && totals()[0] <= 19, "half way");
  signs.countIn(performance.now() - 1000);
  same([totals(), signs.payday], [[20, 30], null]);
  assert.ok(deeds.every(({ name }) => name === "payday"));
});

test("D619: without motion nothing flies, and the total is there at once after the number", () => {
  const { deeds, flown, next, totals } = eveningOf({ paid: PAID, canMove: false });
  same(deeds.map(({ name, wait }) => [name, wait]), [["payday", 1000]]);
  next();
  next();
  same([totals(), flown], [[20, 30], []]);
});

test("D619: at the end of the game a plate shows the true total", () => {
  const { page } = eveningOf({ paid: PAID });
  Object.defineProperty(page.game, "over", { value: true });
  same([page.banner.totalOf(1), page.banner.payPicture(1)], [20, ""]);
});

// ---------- The suns

test("D620: one list says what pays, whom and how much, and the evening pays just that", () => {
  const { civilisation } = townGame();
  same(civilisation.payers.map(({ kind, owners, points, pays }) => [kind, owners, points, pays]), [["road", [1, 2], 1, true], ["ship", [2], 1, true]]);
  const sum = (list) => list.reduce((all, { player, points }) => { all[player] = (all[player] ?? 0) + points; return all; }, {});
  const promised = civilisation.payers.filter(({ pays }) => pays).flatMap(({ owners, points }) => owners.map((player) => ({ player, points })));
  same(sum(civilisation.payToday()), sum(promised));
});

test("D620: while Scylla is hungry no ship pays, and near Medusa nothing does", () => {
  const paysNow = (more) => townGame(more).civilisation.payers.map(({ kind, pays }) => [kind, pays]);
  same(paysNow({ out: "scylla", place: { row: 9, column: 9 } }), [["road", true], ["ship", false]]);
  same(paysNow({ out: "medusa", place: HERE }), [["road", false], ["ship", true]]);
  same(paysNow({ age: 1 }), [["road", true]]);
});

const sunsOf = (painter) => [...painter.paySuns().matchAll(/<g class="pays" data-payer="(\d+)" transform="translate\(([\d.-]+),([\d.-]+)\) rotate\([\d.-]+\)"><circle r="([\d.]+)" fill="transparent"\/>([\s\S]*?)(?=<g class="pays"|$)/g)]
  .map(([, payer, x, y, reach, picture]) => ({ payer: Number(payer), x: Number(x), y: Number(y), reach: Number(reach), picture }));

test("D621: each of them has one sun, grey when it pays nothing, and as large as an emblem at every size of the map", () => {
  const { painter, view } = pageWith(townGame({ out: "scylla", place: { row: 9, column: 9 } }));
  painter.shipSpot = () => ({ x: 350, y: 350 });
  for (const cardSize of [18, 60, 150]) {
    Object.defineProperty(view, "cardSize", { value: cardSize, configurable: true });
    const suns = sunsOf(painter);
    same(suns.map(({ picture }) => /fill="([^"]+)"/.exec(picture)[1]), ["#e2574c", "#d9d9d4"]);
    assert.match(suns[0].picture, /^<g transform="scale\(0\.93\)"><circle r="10"/);
    assert.match(suns[1].picture, /^<g transform="scale\(0\.93\)"><g transform="[^"]*scale\(0\.87\)"><circle r="11\.500"/); // the grey one is drawn 23 wide
    for (const { reach } of suns) assert.ok(reach >= 10 && reach <= 11, "no finger area covers the sun beside it");
  }
});

test("D1129: the suns stand in the row at the top of a tile, or in the column below its emblem where a ship would hide them", () => {
  const { painter, view } = pageWith(townGame()), tile = { row: 0, column: 1, player: 1, card: new Card("PRPR") };
  view.cardSize = 100;
  painter.rowsFor = (thing, length) => Painter.linesOnTile(tile, length);
  painter.shipSpot = () => ({ x: 950, y: 950 });
  same(sunsOf(painter).map(({ x, y }) => [x, y]), [[135, 13], [157, 13]]);
  painter.shipSpot = () => ({ x: 157, y: 4 }); // the ship covers the row
  same(sunsOf(painter).map(({ x, y }) => [x, y]), [[113, 35], [113, 57]]);
  const [{ places: [first] }] = Painter.linesOnTile({ row: 0, column: 0, player: 0 }, 1);
  same(first, { x: 13, y: 13 }, "the first tile has no emblem");
});

test("D1130: a road has its sun near its middle, and a building between two tiles on the one of its owner", () => {
  const { painter } = pageWith(townGame());
  const tileOf = (thing) => Math.floor(painter.rowsFor(thing).sort((one, other) => one.far - other.far)[0].places[0].x / 100);
  const road = ["PRPR", "PRPR", "PRPR"].map((edges, column) => ({ row: 0, column, player: 1, card: new Card(edges) }));
  assert.equal(tileOf({ kind: "road", cards: new Set(road), owners: [1] }), 1);
  const city = [["PCPP", 1], ["PPPC", 2]].map(([edges, player], column) => ({ row: 0, column, player, card: new Card(edges) }));
  const site = { land: "C", cards: new Set(city), home: null };
  same([1, 2].map((player) => tileOf({ kind: "theatre", site, cards: site.cards, owners: [player] })), [0, 1]);
});

// A lake of two tiles of player 1, with a lighthouse in it.
function lakeWithTower(player = 1) {
  const game = townGame({ age: 3 }), { civilisation } = game;
  const cards = new Set([["PLPP", 7], ["PPPL", 8]].map(([edges, column]) => game.board.put(new Card(edges), 7, column, 1) ?? game.board.at(7, column)));
  const site = { land: "L", cards, owners: [1, 2], building: null, wonder: { kind: "lighthouse", player, more: 0 }, home: { row: 7, column: 7 } };
  civilisation.sites.push(site);
  return { game, site };
}

test("D1132: the row on a tile is: who laid it, who owns the building, and then the sun, also when both are the same player", () => {
  for (const player of [1, 2]) {
    const { game, site } = lakeWithTower(player), { painter } = pageWith(game);
    const [owner, sun] = painter.rowsOnTiles();
    same([owner.owner, sun.payer.site === site], [player, true]);
    const { x, y } = owner;
    assert.ok((x % 100 === 35 && y % 100 === 13 && sun.x === x + 22 && sun.y === y) || (x % 100 === 13 && y % 100 === 35 && sun.x === x && sun.y === y + 22), `${x},${y} ${sun.x},${sun.y}`);
    assert.doesNotMatch(painter.buildingsPicture(), /class="flag"/, "none stands at the foot of the building any more");
    game.civilisation.evenings = [];
    assert.match(painter.flagsPicture(), /class="owner"/, "it stays after the last evening");
    assert.doesNotMatch(painter.flagsPicture(), /class="pays"/);
  }
});

test("D1133: a building that Talos hits right after it was built stops nothing: its points no longer come", () => {
  const { game, site } = lakeWithTower(), { signs } = pageWith(game), shown = [];
  signs.put = (...all) => shown.push(all);
  signs.later = (name, wait, what) => what();
  signs.addBuilding(site, "lighthouse", 1, false);
  const [one] = signs.built;
  game.civilisation.destroy({ site });
  signs.showBuildings();
  signs.showBuildingPoints(one, 1000);
  same([signs.built.length, shown.length], [0, 0]);
});

test("D1134: the computer waits until the rubble has settled, and only then has its turn", async () => {
  const { game } = lakeWithTower(), page = pageWith(game), { scourgeScene } = page;
  Object.defineProperty(page, "canMove", { value: true, configurable: true });
  assert.equal(scourgeScene.throwLasts, 0);
  scourgeScene.rockEnds = performance.now() + 3000;
  assert.ok(scourgeScene.throwLasts > 2500 && scourgeScene.throwLasts <= 3000);
  assert.match(html, /await pause\(page\.scourgeScene\.throwLasts\)[^\n]*\n    if \(waitsForGoods\)/);
  assert.match(html, /this\.rockEnds = start \+ 1000 \* lasts;/);
});

test("D1131: the emblems and the suns lie below everybody who walks, and a tap still finds a sun there", () => {
  const { page, painter } = ((one) => ({ page: one, painter: one.painter }))(pageWith(townGame()));
  assert.match(painter.flagsPicture(), /class="pays"/);
  const place = (id) => html.indexOf(`<svg id="${id}"`);
  assert.ok(place("land") < place("flags") && ["walks", "beasts", "built", "map"].every((id) => place("flags") < place(id)));
  const sun = { closest: (asked) => (asked === ".pays" ? sun : null) }, map = { closest: () => null }, land = { closest: () => null, contains: () => false };
  screen.elements = { map, land };
  screen.document.elementsFromPoint = () => [map, sun, land];
  assert.ok(page.view.landUnder(0, 0) === sun);
  screen.elements = {};
});

test("D621: after the last evening there are no suns", () => {
  const game = townGame();
  game.civilisation.evenings = [];
  assert.equal(pageWith(game).painter.paySuns(), "");
});

test("D622: a tap on a sun opens its plate, and nothing on the card below it", () => {
  const { page, explainer } = { page: pageWith(townGame()), explainer: { payer: (number) => `sun ${number}`, spotOf: () => ({ x: 7, y: 8 }), showOnMap: (...all) => shown.push(all) } }, shown = [], touched = [];
  const sun = { dataset: { payer: "1" } }, target = { closest: (selector) => (selector === ".pays" ? sun : null) };
  const controls = controlsOf({ game: page.game, explainer, maze: { tap: () => touched.push("maze") }, life: { touch: () => touched.push("card") } });
  Object.assign(controls, { closePrice: () => false, closeFish: () => false });
  controls.tapMap({ target, clientX: 40, clientY: 60 });
  same([shown, touched], [[["sun 1", { x: 7, y: 8 }]], []]);
  assert.match(wordsOf(page.explainer.wordsFor(target, { x: 0, y: 0 })), /^Ship/, "holding it says the same");
});

test("D623: the plate says who gets how much every evening, or who stops it", () => {
  const says = (number, more) => wordsOf(pageWith(townGame(more)).explainer.payer(number));
  assert.match(says(0), /^Trade road Every evening.*\+1.*\+1/);
  assert.match(says(1, { out: "scylla", place: { row: 9, column: 9 } }), /\+1.*Scylla/);
  assert.match(says(0, { out: "medusa", place: HERE }), /Medusa/);
});

// ---------- Scylla eats

test("D624: a fish is heard as a splash when it has arrived, and the last one as a gulp (D625)", () => {
  const FEEDING = read("FEEDING"), SOUND = read("SOUND"), RECORDING = read("RECORDING");
  same([FEEDING.flies, SOUND.fish.tape, SOUND.full.tape], [1300, "fish", "full"]);
  assert.ok(FEEDING.splash < 100, "the smoke comes with the splash");
  const bytes = (name) => Buffer.from(RECORDING[name], "base64").length;
  assert.ok(bytes("fish") < 8000 && bytes("full") > 2 * bytes("fish"));
  assert.match(scripts.at(-1).code, /now\.eaten === HUNGER\.fish \? "full" : "fish", FEEDING\.flies \/ 1000\]/);
});

test("D625: the harp comes only after the bubbles, with the magic in the picture of the nymph", () => {
  const { flies } = read("FEEDING"), harp = read("SCENE_HEARD").nymph[0], opens = read("SCENES").nymph.waits;
  assert.ok(harp[0] === "calmed" && opens + harp[1] >= flies / 1000 + 1.9, "2 seconds after the fish has landed");
});

// ---------- Princess Medusa, and stars

test("D626: Medusa becomes a friendly princess with a crown, everywhere", () => {
  const [CREATURES, PICTURE, GOLD] = ["CREATURES", "SCOURGE_PICTURE", "GOLD"].map(read);
  assert.equal(CREATURES.girl.title, "Princess Medusa");
  assert.notEqual(CREATURES.girl.title, CREATURES.princess.title);
  assert.match(html, /Then she is a friendly <b>princess<\/b>/);
  assert.ok(PICTURE.girl.includes(`z" fill="${GOLD}" stroke`), "her crown");
  assert.doesNotMatch(html, /friendly girl|The girl"|<b>girl<\/b>/);
});

test("D627: five stars rise when a creature is transformed, in the pictures and on the map, and no heart", () => {
  const joy = read("joyStars"), stars = (picture) => picture.split('class="joy"').length - 1;
  same([-0.1, 0.4, 1.5, 1.7].map((age) => stars(joy(0, 0, age))), [0, 5, 5, 0]);
  for (const kind of ["meets", "nymph", "girl"]) {
    const most = Math.max(...Array.from({ length: 120 }, (_, i) => stars(Scene.picture(kind, i / 10))));
    assert.equal(most, 5, kind);
  }
  assert.equal(stars(ScourgeScene.magic(0, 0, 1)), 5);
  assert.doesNotMatch(html, /heart/i);
});
