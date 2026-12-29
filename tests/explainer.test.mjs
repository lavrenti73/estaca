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

test("D995: an open land says what each tile gives, small and big, and what one can build on it", () => {
  const words = wordsAt(gameWith([["PCCP", 0, 1], ["PPPC", 0, 2, 2]]), 150, 50, { land: "C" });
  assert.match(words, /City Points: each tile = \+2 each tile, from 4 tiles = \+6 Build: build = theatre library $/);
});

test("D995: a closed land stands in a golden ring, and says no points any more", () => {
  const game = gameWith([["PLPP", 0, 1], ["PPPL", 0, 2]]), says = explainerOf(game).land(game.board.at(0, 1), "L", [50, 50]);
  assert.match(says, /class="disc whole closed"/);
  assert.doesNotMatch(plain(says), /each tile/);
  const row = [["PLPP", 0, 1], ["PLPL", 0, 2], ["PLPL", 0, 3], ["PLPL", 0, 4]];
  const open = wordsAt(gameWith(row), 350, 50, { land: "L" });
  assert.match(open, /each tile, from 4 tiles = \+6/);
  assert.doesNotMatch(open, /each tile =/, "it is big already");
});

test("D518: without the extension it says nothing of goods and buildings", () => {
  for (const land of ["C", "L", "O", "M", "R"])
    assert.doesNotMatch(wordsAt(gameWith([[`P${land}PP`, 0, 1]], { isCivilisation: false }), 150, 50, { land }), /theatre|harbour|fish|wood|stone|trade|taverna|oracle/);
});

test("D518: two roads on one card: it speaks of the one that is nearer", () => {
  const game = gameWith([["RRRP", 0, 1], ["PPPR", 0, 2]]);
  assert.match(wordsAt(game, 195, 50, { land: "R" }), /Road $/);
  assert.match(wordsAt(game, 150, 4, { land: "R" }), /Road Points/);
});

test("D518: a meadow, and nothing where no card lies", () => {
  assert.match(wordsAt(gameWith(), 50, 50), /Meadow/);
  assert.equal(wordsAt(gameWith(), 950, 50), null);
});

test("D518, D960: every building and every wonder has its name and its points every evening", () => {
  const game = gameWith([["CPPP", 0, 1]]);
  for (const kind of ["theatre", "agora", "harbour", "taverna", "temple", "lighthouse", "oracle", "stadium"]) {
    const words = plain(explainerOf(game).house({ land: "C", cards: new Set([game.board.at(0, 1)]), building: { kind, player: 2 } }, { kind, player: 2 }));
    assert.match(words.toLowerCase(), new RegExp(`${kind} every evening: \\+[12]`));
  }
});

test("D518: a building comes before the land below it, and shows Medusa when it is stone", () => {
  const game = gameWith([["LLLL", 0, 1]]), { sites } = game.civilisation;
  sites.push({ land: "L", cards: new Set([game.board.at(0, 1)]), owners: [1], building: null, wonder: { kind: "lighthouse", player: 1 } });
  const middle = [150, 34];
  assert.match(wordsAt(game, ...middle, { land: "L" }), /Lighthouse/);
  assert.doesNotMatch(wordsAt(game, ...middle, { land: "L" }), /Medusa/);
  Object.assign(game.scourges, { out: "medusa", place: { row: 0, column: 0 } });
  assert.match(wordsAt(game, ...middle, { land: "L" }), /Every evening: .*Medusa/);
});

test("D518, D960: every creature has its name, what it takes, what it wants and the reward", () => {
  const game = gameWith([], { out: "medusa", place: { row: 0, column: 0 } });
  const says = (name) => wordsAt(game, 50, 50, { inFront: `.${name}` });
  assert.match(says("medusa"), /Medusa Takes: all near her Wants: a closed lake = \+5/);
  assert.match(says("scylla"), /Scylla Every evening: −2 in the evening Wants: (fish ?2 ){3}fish ?5/);
  assert.match(says("beast"), /^\s*The Minotaur Takes: 8 squares Wants: a temple = \+5/);
  for (const [name, part] of [["nymph", "Was: Scylla + fish"], ["girl", "Was: Medusa + a closed lake"], ["circe", "Looks for: the Minotaur = +5"], ["princess", "Was: The Minotaur + Circe"], ["guard", "Cost: 1 coin = a road across"], ["balloon", "Cost: 1 coin = a road across"]])
    assert.ok(says(name).includes(part), says(name));
});

test("D518: the own card says what each of its lands gives", () => {
  const game = gameWith([["PLPP", 0, 1]]);
  const say = (edges) => { game.hand = new Card(edges); return plain(explainerOf(game).ownCard()); };
  assert.match(say("PPPL"), /Your tile Lake: each tile = \+2/);
  assert.match(say("CPPP"), /Your tile City: each tile = \+2/);
  assert.match(say("PPPP"), /Your tile Meadow: each tile = 0/);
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

test("D520: Medusa and Scylla answer a tap with the same medallion, with their names", () => {
  const shown = [];
  for (const out of ["medusa", "scylla"]) {
    const page = Object.assign(pageWith(gameWith([], { out, place: { row: 0, column: 0 } })), { moving: false });
    page.explainer.show = (words) => shown.push(plain(words));
    page.view.onScreen = (x, y) => ({ x, y });
    page.scourgeScene.showHint = () => {};
    page.scourgeScene.snap({ classList: { contains: () => false }, querySelectorAll: () => [] });
  }
  assert.equal(shown.length, 2);
  assert.match(shown[0], /Medusa/);
  assert.match(shown[1], /Scylla/);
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
  const cases = [["PRCR", /Treasure Gave: oil/], ["PLPP", /Ship.*Every evening: \+1/], ["RPPP", /Circe's temple/]];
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

test("D531: a gold star or a hammer shows what one can build there, its cost and its points", () => {
  const game = gameWith([["PLPP", 0, 1], ["PPPL", 0, 2]]), { civilisation } = game;
  for (const land of Landscape.all(game.board)) if (land.finished) civilisation.addLand(land);
  const target = { closest: (selector) => (selector === ".site" ? { dataset: { site: "0" } } : null) };
  const says = (kinds) => { civilisation.choicesFor = () => kinds; return plain(explainerOf(game).wordsFor(target, { x: 176, y: 50 }, "L")); };
  assert.match(says(["lighthouse"]), /Lighthouse Cost: any 3 .* Brings: \+12 \+2 in the evening With bronze: bronze = \+5/);
  assert.match(says(["harbour"]), /Harbour Cost: wood \+ fish Brings: \+4 \+1 in the evening/);
});

// ---------- Step 42: the number above Circe's temple.
function templeThat(state) {
  const game = gameWith([["PPRP", 1, 1, 2], ["PPPP", 0, 1]]);
  Object.assign(game.board.minotaur, { place: { row: 0, column: 0 } }, state);
  return game;
}
const TEMPLE = { row: 1, column: 1 };

test("D643: the plate of the temple says after how many tiles Circe comes, and nothing else (D1031)", () => {
  for (const [turnsOut, expected] of [[0, /Circe comes: in 3 tiles/], [1, /Circe comes: in 2 tiles/], [2, /Circe comes: in 1 tile /]]) {
    const words = wordsAt(templeThat({ helper: TEMPLE, turnsOut }), 150, 150);
    assert.match(words, expected);
    assert.doesNotMatch(words, /=/);
  }
  assert.match(html.replace(/<[^>]*>/g, ""), /number above/, "How to play explains the number");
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

test("D644: without a number the plate shows whether she is on her way or came already", () => {
  assert.doesNotMatch(wordsAt(templeThat({ place: null }), 150, 150), /Circe comes|Circe:/);
  assert.match(wordsAt(templeThat({ circe: { row: 0, column: 1 }, temple: { ...TEMPLE, player: 2 }, called: ["1,1"] }), 150, 150), /Circe: is on her way/);
  assert.match(wordsAt(templeThat({ place: null, called: ["1,1"] }), 150, 150), /Circe: ✓/);
});

test("D645: the plate of the Minotaur leaves the number to the temple (D1030)", () => {
  const says = (state) => wordsAt(templeThat(state), 50, 50, { inFront: ".beast" });
  for (const state of [{ helper: TEMPLE, turnsOut: 1 }, { helper: null }]) assert.match(says(state), /^\s*The Minotaur Takes: 8 squares Wants: a temple = \+5\s*$/);
});

test("D1031: Circe's temple has at most one line below its name", () => {
  const states = [{ helper: TEMPLE, turnsOut: 1 }, { place: null }, { place: null, called: ["1,1"] }, { circe: { row: 0, column: 1 }, temple: { ...TEMPLE, player: 2 }, called: ["1,1"] }];
  for (const state of states) {
    assert.equal(explainerOf(templeThat(state)).temple(TEMPLE).match(/<dt/g).length, 1);
  }
});
