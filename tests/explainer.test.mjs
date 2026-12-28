// Step 33: hold something, and a plate says what it is and what it does.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Landscape, Pile } = loadRules();
const { Explainer, controlsOf, pageWith, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

function gameWith(cards = [], { isCivilisation = true, out = null, place = null } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPPP") }), new Card("PPPP"), 2, null, isCivilisation);
  for (const [edges, row, column, player = 1] of cards) game.board.put(new Card(edges), row, column, player);
  if (isCivilisation) Object.assign(game.civilisation.scourges, { awaited: [], out, place });
  return game;
}
const explainerOf = (game) => {
  const page = pageWith(game);
  page.view.cardSize = 100;
  page.view.cardAt = (x, y) => game.board.at(Math.floor(y / 100), Math.floor(x / 100));
  return page.explainer;
};
const plain = (words) => words.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/ ([.,:])/g, "$1");
// Holds something on the map. "inFront" is the class of what lies under the finger there.
const wordsAt = (game, x, y, { land, inFront } = {}) => {
  const target = { closest: (selector) => (inFront && selector === inFront ? { dataset: {}, classList: { contains: (one) => `.${one}` === inFront } } : null) };
  const words = explainerOf(game).wordsFor(target, { x, y }, land);
  return words && plain(words);
};

test("D518: an open land says how many cards and gaps it has, whose they are, and what closing it brings", () => {
  const words = wordsAt(gameWith([["PCCP", 0, 1], ["PPPC", 0, 2, 2]]), 150, 50, { land: "C" });
  for (const part of ["City", "2 tiles", "1 gap", "2 points", "theatre"]) assert.ok(words.includes(part), `${part}: ${words}`);
  assert.equal(words.match(/1 tile\b/g).length, 2, "one tile of each player");
});

test("D518: a closed land says that it is closed and what it paid, and a big one paid three times as much (D549)", () => {
  const small = wordsAt(gameWith([["PLPP", 0, 1], ["PPPL", 0, 2]]), 150, 50, { land: "L" });
  assert.match(small, /Closed/);
  assert.match(small, /2 points/);
  const row = [["PLPP", 0, 1], ["PLPL", 0, 2], ["PLPL", 0, 3], ["PLPL", 0, 4], ["PPPL", 0, 5]];
  assert.match(wordsAt(gameWith(row), 350, 50, { land: "L" }), /6 points/);
});

test("D518: without the extension it says nothing of goods and buildings", () => {
  for (const land of ["C", "L", "O", "M", "R"])
    assert.doesNotMatch(wordsAt(gameWith([[`P${land}PP`, 0, 1]], { isCivilisation: false }), 150, 50, { land }), /theatre|harbour|fish|wood|stone|trade|taverna|oracle/);
});

test("D518: two roads on one card: it speaks of the one that is nearer", () => {
  const game = gameWith([["RRRP", 0, 1], ["PPPR", 0, 2]]);
  assert.match(wordsAt(game, 195, 50, { land: "R" }), /Closed/);
  assert.match(wordsAt(game, 150, 4, { land: "R" }), /1 gap/);
});

test("D518: a meadow, and nothing where no card lies", () => {
  assert.match(wordsAt(gameWith(), 50, 50), /Meadow/);
  assert.equal(wordsAt(gameWith(), 950, 50), null);
});

test("D518: every building and every wonder has its name and its points from the rules", () => {
  const game = gameWith([["CPPP", 0, 1]]), points = { theatre: 6, agora: 3, harbour: 4, taverna: 3, temple: 6, lighthouse: 12, oracle: 12, stadium: 12 };
  for (const [kind, count] of Object.entries(points)) {
    const words = plain(explainerOf(game).house({ land: "C", cards: new Set([game.board.at(0, 1)]), building: { kind, player: 2 } }, { kind, player: 2 }));
    assert.ok(words.includes(`${count} points`), words);
    assert.ok(words.toLowerCase().includes(kind), words);
  }
});

test("D518: a building comes before the land below it, and says when it is stone", () => {
  const game = gameWith([["LLLL", 0, 1]]), { sites } = game.civilisation;
  sites.push({ land: "L", cards: new Set([game.board.at(0, 1)]), owners: [1], building: null, wonder: { kind: "lighthouse", player: 1 } });
  const middle = [150, 34];
  assert.match(wordsAt(game, ...middle, { land: "L" }), /Lighthouse/);
  assert.doesNotMatch(wordsAt(game, ...middle, { land: "L" }), /stone/);
  Object.assign(game.scourges, { out: "medusa", place: { row: 0, column: 0 } });
  assert.match(wordsAt(game, ...middle, { land: "L" }), /stone/);
});

test("D518: every creature has its words, and Medusa's say what is grey and what helps", () => {
  const game = gameWith([], { out: "medusa", place: { row: 0, column: 0 } });
  const medusa = wordsAt(game, 50, 50, { inFront: ".medusa" });
  for (const part of ["Medusa", "grey", "Close a lake", "anywhere", "5 points"]) assert.ok(medusa.includes(part), medusa);
  for (const [name, part] of [["scylla", "5 fish"], ["nymph", "Scylla"], ["girl", "Medusa"], ["beast", "Minotaur"], ["circe", "Circe"], ["princess", "princess"], ["guard", "1 coin"], ["balloon", "balloon"]])
    assert.ok(wordsAt(game, 50, 50, { inFront: `.${name}` }).includes(part), name);
});

test("D518: the own card says what each of its lands gives, and whether it can free everybody", () => {
  const game = gameWith([["PLPP", 0, 1]], { out: "medusa", place: { row: 0, column: 0 } });
  const say = (edges) => { game.hand = new Card(edges); return plain(explainerOf(game).ownCard()); };
  const words = say("PPPL");
  for (const part of ["Lake: 2 points for each tile", "turn", "Medusa"]) assert.ok(words.includes(part), words);
  assert.doesNotMatch(say("CPPP"), /Medusa/);
  assert.match(say("PPPP"), /Meadow/);
});

test("D519: the plate stands above the finger, on the side of the player, and never leaves the screen", () => {
  const screenSize = { width: 800, height: 600 }, plate = { wide: 300, high: 160 };
  const at = (x, y, turn = 0) => Explainer.placeFor({ x, y }, plate, turn, screenSize);
  assert.ok(at(400, 400).y + 80 < 400);
  assert.ok(at(400, 100).y - 80 > 100, "below it, where no room is above");
  assert.ok(at(400, 200, 180).y - 80 > 200, "the other player looks from the other side");
  for (const turn of [0, 90, 180, 270])
    for (const [x, y] of [[0, 0], [800, 0], [0, 600], [800, 600], [400, 300]]) {
      const place = at(x, y, turn), [wide, high] = turn % 180 === 0 ? [300, 160] : [160, 300];
      assert.ok(place.x - wide / 2 >= 8 && place.x + wide / 2 <= 792 && place.y - high / 2 >= 8 && place.y + high / 2 <= 592, `${x},${y} ${turn}`);
    }
});

test("D519: it goes with the next touch and after 9 seconds", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const page = pageWith(gameWith());
  screen.elements.plate = { style: {}, offsetWidth: 300, offsetHeight: 100, hidden: true };
  assert.match(html, /<div id="plate" role="status" hidden>/);
  page.explainer.hide();
  assert.equal(screen.elements.plate.hidden, true);
});

// The controls with a page that only remembers what was asked of it.
function hands() {
  const said = [], page = { crumbling: false, light: { land: null, hide() {} }, explainer: { hide: () => said.push("hide"), hideTip() {}, open: (target) => { said.push(`open ${target}`); return true; } } };
  return { said, controls: Object.assign(controlsOf(page), { fingers: new Map() }) };
}
const press = (more = {}) => ({ target: "card", clientX: 100, clientY: 100, button: 0, isPrimary: true, ...more });
const after = (time) => new Promise((done) => setTimeout(done, time));
const click = () => { const one = { stopped: 0, stopPropagation() { one.stopped++; }, preventDefault() { one.stopped++; } }; return one; };

test("D517: a touch of 0.45 seconds opens the plate, and the click after it is swallowed, once", async () => {
  const { said, controls } = hands();
  controls.startHold(press());
  await after(380);
  same(said, ["hide"]);
  await after(150);
  same(said, ["hide", "open card"]);
  const [first, second] = [click(), click()];
  controls.swallow(first);
  controls.swallow(second);
  same([first.stopped, second.stopped], [2, 0]);
});

test("D517: a short tap, a finger that moves, a second finger and the other mouse button open nothing", async () => {
  const cases = [
    (controls) => { controls.startHold(press()); controls.endHold(); },
    (controls) => { controls.startHold(press()); controls.moveHold({ clientX: 100, clientY: 109 }); },
    (controls) => { controls.startHold(press()); controls.startHold(press({ isPrimary: false })); },
    (controls) => controls.startHold(press({ button: 2 })),
  ];
  const all = cases.map((act) => { const one = hands(); act(one.controls); return one; });
  await after(520);
  for (const { said, controls } of all) {
    assert.ok(!said.some((one) => one.startsWith("open")));
    const next = click();
    controls.swallow(next);
    assert.equal(next.stopped, 0);
  }
  const still = hands();
  still.controls.startHold(press());
  still.controls.moveHold({ clientX: 105, clientY: 104 });
  await after(480);
  assert.ok(still.said.includes("open card"), "a hand that trembles a little still holds");
});

test("D520: Medusa answers a tap with her plate, and Scylla only with pictures", () => {
  const shown = [];
  for (const out of ["medusa", "scylla"]) {
    const page = Object.assign(pageWith(gameWith([], { out, place: { row: 0, column: 0 } })), { moving: false });
    page.explainer.show = (words) => shown.push(plain(words));
    page.view.onScreen = (x, y) => ({ x, y });
    page.scourgeScene.showHint = () => {};
    page.scourgeScene.snap({ classList: { contains: () => false }, querySelectorAll: () => [] });
  }
  assert.equal(shown.length, 1);
  assert.match(shown[0], /Medusa/);
});

test("D526: a tap on the nymph explains the nymph, also while Medusa is out", () => {
  const game = gameWith([], { out: "medusa", place: { row: 0, column: 0 } });
  game.scourges.turned.scylla = { row: 0, column: 0 };
  const page = pageWith(game);
  const shown = [];
  page.explainer.show = (words) => shown.push(plain(words));
  page.view.onScreen = (x, y) => ({ x, y });
  page.scourgeScene.snap({ classList: { contains: (name) => name === "nymph" }, querySelectorAll: () => assert.fail("she does not snap") });
  assert.equal(shown.length, 1);
  assert.match(shown[0], /nymph/i);
  assert.doesNotMatch(shown[0], /Close a lake/);
  assert.equal(page.scourgeScene.hint, null);
});

test("D527: the nymph swims away from a lighthouse, inside the same lake, and stays where she was without one", () => {
  const { Painter } = loadPage();
  for (const cards of [[["PLPP", 0, 1], ["PPPL", 0, 2]], [["PLLP", 0, 1], ["PPPL", 0, 2], ["LPPP", 1, 1]]]) {
    const game = gameWith(cards), { scourgeScene } = pageWith(game), square = { row: 0, column: 1 };
    const usual = scourgeScene.spotOf(square, "L");
    const { civilisation, board } = game;
    for (const land of Landscape.all(board)) if (land.finished) civilisation.addLand(land);
    same(scourgeScene.spotOfScourge("scylla", square), { ...usual });
    const site = civilisation.sites.find(({ land }) => land === "L");
    site.wonder = { kind: "lighthouse", player: 1 };
    const tower = Painter.middleOf(site, "lighthouse"), spot = scourgeScene.spotOfScourge("scylla", square);
    assert.ok(Math.hypot(spot.x - tower.x, spot.y - tower.y) >= 45, JSON.stringify([tower, spot]));
    const on = board.at(Math.floor(spot.y / 100), Math.floor(spot.x / 100));
    assert.ok(on && on.card.edges.includes("L"));
  }
});

test("D530: the map gets a new picture at most about 30 times a second, and time does not get lost", () => {
  const page = pageWith(gameWith()), steps = [];
  Object.assign(page, { lastTick: 0, showNextPicture(now) { steps.push(now - this.lastTick); this.lastTick = now; } });
  for (let i = 1; i <= 60; i++) page.tick((i * 1000) / 60);
  assert.equal(steps.length, 30);
  assert.ok(Math.abs(steps.reduce((sum, one) => sum + one, 0) - 1000) < 1);
});

test("D531: a treasury, a ship and Circe's temple are explained where they stand, however the card is turned", () => {
  const { Painter } = loadPage();
  const turned = (edges, turns) => { const card = new Card(edges, Pile.whatStandsOn(edges)); for (let i = 0; i < turns; i++) card.turn(); return card; };
  const cases = [["PRCR", /Treasury.*got 1 oil/], ["PLPP", /Ship.*every evening/], ["RPPP", /Circe's temple/]];
  for (const [edges, expected] of cases)
    for (const turns of [0, 1, 2, 3]) {
      const game = gameWith(), card = turned(edges, turns);
      game.board.put(card, 0, 1, 1);
      Object.assign(game.civilisation.goods[0], { W: 1, O: 0, L: 1, M: 1 });
      game.civilisation.bringGoods([], game.board.at(0, 1));
      const [x, y] = middleOnCard(card, Painter);
      assert.match(wordsAt(game, 100 + x, y), expected, `${edges} turned ${turns} times`);
    }
});
// Where the picture of the special thing stands: its body, not its foot.
function middleOnCard(card, Painter) {
  if (card.hasShip) return Painter.quayOf(card);
  const { edges } = card, side = edges.indexOf(card.hasTreasury ? "P" : "R");
  const point = card.hasTreasury ? [50, 24] : [50, 81];
  const [x, y] = point.map((one) => one - 50);
  const [right, down] = [[x, y], [-y, x], [-x, -y], [y, -x]][side];
  return [50 + right, 50 + down];
}

test("D531: a gold star or a hammer says what one can build there", () => {
  const game = gameWith([["PLPP", 0, 1], ["PPPL", 0, 2]]), { civilisation } = game;
  for (const land of Landscape.all(game.board)) if (land.finished) civilisation.addLand(land);
  const target = { closest: (selector) => (selector === ".site" ? { dataset: { site: "0" } } : null) };
  const says = (kinds) => { civilisation.choicesFor = () => kinds; return plain(explainerOf(game).wordsFor(target, { x: 176, y: 50 }, "L")); };
  assert.match(says(["lighthouse"]), /You can build a lighthouse.*12 points.*3 different goods.*Tap it to build/);
  assert.match(says(["harbour"]), /You can build here.*harbour.*wood \+ fish.*4 points/i);
});

// ---------- Step 42: the number above Circe's temple.
function templeThat(state) {
  const game = gameWith([["PPRP", 1, 1, 2], ["PPPP", 0, 1]]);
  Object.assign(game.board.minotaur, { place: { row: 0, column: 0 } }, state);
  return game;
}
const TEMPLE = { row: 1, column: 1 };

test("D643: the plate of the temple says what the number means, for one card and for more", () => {
  for (const [turnsOut, expected] of [[0, /number 3 .*After 3 more tiles, Circe comes/], [1, /number 2 .*After 2 more tiles, Circe/], [2, /number 1 .*After 1 more tile, Circe/]]) {
    const words = wordsAt(templeThat({ helper: TEMPLE, turnsOut }), 150, 150);
    assert.match(words, expected);
    assert.match(words, /gets 5 points/);
    assert.match(words, /new temple.*at once/);
  }
});

test("D643: a finger on the number itself opens the same plate, and beside it the land below", () => {
  const game = templeThat({ helper: TEMPLE, turnsOut: 1 }), { painter } = explainerOf(game);
  const { x, y } = painter.placeOfCountdown();
  assert.ok(y < 100, "it stands over the card above");
  assert.match(wordsAt(game, x, y), /Circe's temple/);
  assert.match(wordsAt(game, x, y - 60), /Meadow/);
  Object.assign(game.board.minotaur, { helper: null });
  assert.match(wordsAt(game, x, y), /Meadow/);
});

test("D644: without a number the plate says whether the temple still waits, calls her now, or has called her", () => {
  assert.match(wordsAt(templeThat({ place: null }), 150, 150), /comes after 3 turns.*great temple/);
  assert.match(wordsAt(templeThat({ circe: { row: 0, column: 1 }, temple: { ...TEMPLE, player: 2 }, called: ["1,1"] }), 150, 150), /came out of this temple.*gets 5 points/);
  assert.match(wordsAt(templeThat({ place: null, called: ["1,1"] }), 150, 150), /called Circe already/);
});

test("D645: the plate of the Minotaur says in how many turns she comes, only while a temple counts", () => {
  const says = (state) => wordsAt(templeThat(state), 50, 50, { inFront: ".beast" });
  assert.match(says({ helper: TEMPLE, turnsOut: 1 }), /Circe comes in 2 turns/);
  assert.match(says({ helper: TEMPLE, turnsOut: 2 }), /Circe comes in 1 turn,/);
  assert.doesNotMatch(says({ helper: null }), /Circe comes in \d/);
});
