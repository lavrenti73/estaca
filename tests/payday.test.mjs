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

test("D611: the pile has one simple corner for each of four lands, and four roads fewer", () => {
  const { cards } = new Pile(), count = (edges) => cards.filter((one) => one === edges).length;
  same(["CCPP", "LLPP", "OOPP", "MMPP", "HHPP"].map(count), [1, 1, 1, 1, 0]);
  same([count("PRPR"), count("PPRR"), cards.length], [5, 5, 96]);
});

test("D611: a corner closes the hole of the student: a city above and at the right, meadow below", () => {
  const game = townGame();
  game.board.put(new Card("PPCP"), 5, 6, 1);
  game.board.put(new Card("PPPC"), 6, 7, 1);
  game.board.put(new Card("PPPP"), 7, 6, 1);
  assert.equal(game.board.fits(new Card("CCPP"), 6, 6), true);
});

// ---------- The gift

test("D612: below the plate of a gift stand +3 now and +6 later, turned to the player and away from Athena", () => {
  for (const turn of [0, 90, 180, 270]) {
    const picture = Statue.promise(turn, { age: 1, missing: 5 });
    assert.equal(wordsOf(picture), "+3 now +6 later");
    const [, y, turned] = picture.match(/translate\(56,([\d.]+)\) rotate\((\d+)\)/).map(Number);
    const reach = turn % 180 === 0 ? 30 : 50; // half of the two signs, seen from below
    assert.equal(turned, turn);
    assert.ok(y - reach >= 196 + 54, "below the plate, which is 54 wide to each side");
  }
});

test("D613: the price list says +3, and +6 later with the head of Athena", () => {
  const picture = PriceList.pointsPicture("gift", { age: 1, missing: 5 });
  assert.equal(wordsOf(picture), "+3 +5 with bronze +6 later");
  assert.match(picture, /class="later"><svg/);
});

test("D614: her plate shows who waits for how many points, and nothing when nobody gave", () => {
  assert.equal(wordsOf(Statue.waitingPicture({ gifts: [2, 0, 1] })), "+12 +6");
  assert.equal(Statue.waitingPicture({ gifts: [0, 0] }), "");
  const places = [...Statue.waitingPicture({ gifts: [1, 1, 1, 1] }).matchAll(/<g transform="translate\(([-\d.]+),0\)"/g)].map(([, x]) => Number(x));
  assert.ok(places.length === 4 && Math.max(...places.map(Math.abs)) <= 60, "four of them stay inside the plate");
});

// ---------- A tap closes the picture of a creature

function sceneOf() {
  const looks = new Set(), thing = () => ({ style: {}, setAttribute() {}, toggleAttribute() {} });
  screen.elements.scene = Object.assign(thing(), { classList: { toggle: (name, isOn) => looks[isOn ? "add" : "delete"](name) } });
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
  assert.match(html, /#scene\.ready > \* \{ pointer-events: auto/);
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

test("D621: each of them has one sun, grey when it pays nothing, and none is smaller than 20 pixels", () => {
  const { painter, view } = pageWith(townGame({ out: "scylla", place: { row: 9, column: 9 } }));
  painter.shipSpot = () => ({ x: 350, y: 350 });
  for (const cardSize of [18, 60, 150]) {
    Object.defineProperty(view, "cardSize", { value: cardSize, configurable: true });
    const suns = [...painter.paySuns().matchAll(/<g class="pays"[\s\S]*?scale\(([\d.]+)\)[\s\S]*?r="11\.500" fill="([^"]+)"/g)];
    same(suns.map(([, , sky]) => sky), ["#fff3cf", "#d9d9d4"]);
    for (const [, size] of suns) assert.ok((23 * size * cardSize) / 100 >= 19.9, `${cardSize}`);
  }
});

test("D621: the sun of a road lies on the road, also in a bend, and not on a well", () => {
  same(Painter.besideRoad(new Card("PRPR")), [50, 50]);
  const [x, y] = Painter.besideRoad(new Card("RRPP"));
  assert.ok(x > 50 && y < 50);
  const game = townGame(), { painter } = pageWith(game);
  const cards = [["PRRR", 0], ["PRPR", 1]].map(([edges, column]) => ({ row: 0, column, card: new Card(edges) }));
  same(painter.spotOfPay({ kind: "road", cards: new Set(cards) }), { x: 150, y: 50 });
});

test("D621: after the last evening there are no suns", () => {
  const game = townGame();
  game.civilisation.evenings = [];
  assert.equal(pageWith(game).painter.paySuns(), "");
});

test("D622: a tap on a sun opens its plate, and nothing on the card below it", () => {
  const { page, explainer } = { page: pageWith(townGame()), explainer: { payer: (number) => `sun ${number}`, show: (...all) => shown.push(all) } }, shown = [], touched = [];
  const sun = { dataset: { payer: "1" } }, target = { closest: (selector) => (selector === ".pays" ? sun : null) };
  const controls = controlsOf({ game: page.game, explainer, maze: { tap: () => touched.push("maze") }, life: { touch: () => touched.push("card") } });
  Object.assign(controls, { closePrice: () => false, closeFish: () => false });
  controls.tapMap({ target, clientX: 40, clientY: 60 });
  same([shown, touched], [[["sun 1", 40, 60]], []]);
  assert.match(wordsOf(page.explainer.wordsFor(target, { x: 0, y: 0 })), /^Ship/, "holding it says the same");
});

test("D623: the plate says who gets how much, or why nobody gets anything now", () => {
  const says = (number, more) => wordsOf(pageWith(townGame(more)).explainer.payer(number));
  assert.match(says(0), /^Trade road It gives points every evening : ?.*\+1.*\+1/);
  assert.match(says(1, { out: "scylla", place: { row: 9, column: 9 } }), /Scylla is hungry\. No ship brings points\. It gives nothing this evening\. Later again: .*\+1/);
  assert.match(says(0, { out: "medusa", place: HERE }), /It is stone , because Medusa is near\./);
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

test("D625: the harp comes only after the bubbles", () => {
  assert.match(scripts.at(-1).code, /"calmed", now\.eaten > before\.eaten \? FEEDING\.flies \/ 1000 \+ 2 : afterLands\]/);
});

// ---------- Princess Medusa, and stars

test("D626: Medusa becomes a friendly princess with a crown, everywhere", () => {
  const [CREATURES, SCENES, PICTURE, GOLD] = ["CREATURES", "SCENES", "SCOURGE_PICTURE", "GOLD"].map(read);
  assert.equal(CREATURES.girl.title, "Princess Medusa");
  assert.notEqual(CREATURES.girl.title, CREATURES.princess.title);
  assert.equal(SCENES.girl.does, "Now she is a friendly princess.");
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
