// Each building gives Athena a stone: the plate says so before, and the stone flies to her after (step 37).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game } = loadRules();
const { Page, Scene, Statue, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);

// Athena in this age with these stones, and the page of a game that can build.
function pageIn({ age = 1, stones = [] } = {}) {
  const game = Game.for(2, null, true);
  Object.assign(game.civilisation.ages, { statue: [5, 11, 4, 9], age, stones: [...stones], isColossusFinished: age === 4 });
  const page = pageWith(game);
  page.statue.draw = () => {};
  const calls = [];
  page.welcome.comeSoon = () => calls.push("welcome");
  page.statue.grow = (count) => calls.push(`grow ${count}`);
  return { game, page, calls, statue: page.statue, ages: game.civilisation.ages };
}
const build = ({ page, ages }) => page.doDeed(() => ages.addBuilding(), page.statue.shown);

test("D604: the plate of a building shows a white stone with +1, and not when the last statue is finished", () => {
  for (const [age, isShown] of [[1, true], [2, true], [3, true], [4, false]]) {
    const { page } = pageIn({ age });
    page.openSite = { building: null };
    const plate = page.painter.choicePicture("theatre", 0);
    assert.equal(plate.includes(`class="forAthena"`), isShown);
    assert.equal(/aria-label="[^"]*It gives Athena a stone"/.test(plate), isShown);
  }
  assert.match(read("Painter").stoneSign(1), /\+1</);
});

test("D605: she shows the stone only when it has landed, and a gift at once", () => {
  const { page, statue, ages, calls } = pageIn();
  build({ page, ages });
  same(ages.stones, [0]);
  same(statue.shown, { age: 1, stones: [], missing: 5 });
  page.doDeed(() => ages.addGift(2));
  same(statue.shown, { age: 1, stones: [2, 2, 2], missing: 2 });
  statue.land();
  same(statue.shown.stones, ages.stones);
  assert.equal(statue.shown.missing, ages.missing);
  assert.equal(calls.filter((call) => call === "grow 1").length, 0, "the stone of the building does not fall as well");
});

test("D606: the stone that finishes her starts the new age only when it has landed, and nobody plays until then", () => {
  const made = pageIn({ stones: [1, 1, 2] });
  const { page, statue, ages, calls } = made;
  build(made);
  build(made);
  assert.equal(ages.age, 2);
  same(statue.shown, { age: 1, stones: [1, 1, 2], missing: 2 });
  assert.equal(page.waitsForAge, true);
  statue.land();
  same([statue.shown, calls], [{ age: 1, stones: [1, 1, 2, 0], missing: 1 }, []]);
  statue.land();
  same([statue.shown, calls], [{ age: 1, stones: [], missing: 0 }, ["welcome"]], "until somebody enters the age one sees her finished");
});

test("D606: without a flight she grows and the age begins as before", () => {
  const { page, ages, calls } = pageIn({ stones: [1, 1, 2] });
  page.doDeed(() => ages.addBuilding());
  page.doDeed(() => ages.addBuilding());
  same(calls, ["grow 1", "welcome"]);
});

test("D605: every building sends a stone, also those of the Owl and the Fox, but not without motion or to a finished Athena", () => {
  const { build: act } = Page.prototype;
  for (const [canMove, missing, flies] of [[true, 3, 1], [false, 3, 0], [true, 0, 0]]) {
    let sent = 0;
    const page = {
      canMove, game: { player: 2, civilisation: { ages: { missing } }, build() {} }, statue: { shown: {} }, signs: { addBuilding() {} }, sounds: { play() {} },
      doDeed: (deed) => deed(), draw() {}, flights: { sendStone: () => sent++ },
    };
    act.call(page, {}, "theatre");
    assert.equal(sent, flies);
  }
  assert.match(html, /if \(site\) page\.build\(site, kind\);/, "the computer builds with the same function");
});

test("D607: the stone waits for an open picture of a creature, and lands also when its flight fails", async () => {
  const { page, statue } = pageIn(), { flights } = page;
  const states = [];
  statue.inAir = 1;
  flights.stoneGoes = async () => { states.push(page.scene.isOpen); throw new Error("no animation"); };
  page.scene.playing = { age: 1 };
  const flight = flights.sendStone({}, "theatre").catch(() => states.push("failed"));
  await new Promise((done) => setTimeout(done, 3500));
  same(states, []);
  page.scene.playing = null;
  await flight;
  same([states, statue.inAir], [[false, "failed"], 0]);
});

test("D607: a new game forgets the stones in the air", async () => {
  const { page, statue } = pageIn();
  statue.inAir = 1;
  const flight = page.flights.sendStone({}, "theatre");
  page.flights.stoneGoes = () => assert.fail("the old stone still rises");
  page.game = Game.for(2, null, true);
  statue.begin();
  await flight;
  same([statue.inAir, statue.unfinished], [0, null]);
});

test("D607: an open picture goes on when the age changes, and one that is not open waits", () => {
  const scene = new Scene({ waitsForAge: true });
  scene.draw = () => {};
  scene.playing = { kind: "out", age: 2, isShort: false };
  scene.grow(1);
  assert.equal(scene.playing.age, 3);
  scene.playing.age = -1;
  scene.grow(0.5);
  assert.equal(scene.playing.age, -1);
});

test("D641: the stone is lifted into the row where it belongs", () => {
  const { statue } = pageIn({ stones: [1] }), [left, top, wide, high] = read("STATUE_BOX");
  assert.match(html, new RegExp(`<svg id="statue" viewBox="${[left, top, wide, high].join(" ")}"`));
  assert.ok(Math.abs(statue.nextRow - (103 - 30)) < 0.01, "the second of five rows");
  screen.elements.statue = { getBoundingClientRect: () => ({ left: 10, top: 20, width: wide / 2, height: high / 2 }) };
  same(statue.onScreen(48, 74), { x: 10 + (48 - left) / 2, y: 20 + (74 - top) / 2 });
});

// ---------- Step 41: one hears the stone. Step 42: how it comes to her.
// Flights with a screen that only remembers what is put on it. "arrive" ends the movement that runs now.
function flightsOnPaper() {
  const made = pageIn(), { page } = made, log = [];
  const moves = [];
  const element = { animate: (steps) => ({ finished: new Promise((done) => moves.push({ steps, done })) }), remove: () => log.push("removed"), querySelector: () => element };
  read("document").body = { insertAdjacentHTML: (_, picture) => log.push(picture.match(/class="(\w+)"/)[1]), lastElementChild: element };
  page.sounds = { play: (name) => log.push(name) };
  page.view.onScreen = () => ({ x: 200, y: 300 });
  read("Painter").middleOf = () => ({ x: 0, y: 0 });
  read("Flights").puff = (x, y) => log.push(`puff ${Math.round(x)},${Math.round(y)}`);
  screen.elements.statue = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 164, height: 298 }) };
  return { ...made, flights: page.flights, log, moves };
}

test("D640: the stone rises a little over its building and is gone in smoke. It does not fly over the map", async () => {
  const { flights, log, moves } = flightsOnPaper();
  const going = flights.stoneGoes({}, "theatre");
  same(log, ["flying"]);
  for (const { transform } of moves[0].steps) assert.match(transform, /^translate\(200px,(300|254)px\)/);
  moves[0].done();
  await going;
  same(log, ["flying", "removed", "puff 200,254"]);
});

test("D636: it appears in smoke before Athena, a rope lifts it, and one hears it only when it is in its row", async () => {
  const { flights, log, moves, statue } = flightsOnPaper();
  const lifted = flights.stoneIsLifted();
  same(log, ["hoist", "puff 74,104"]);
  const load = moves.at(-1), high = load.steps.map(({ transform }) => Number(transform.match(/,([-\d.]+)px/)[1]));
  assert.equal(high.at(-1), statue.nextRow);
  assert.ok(high.at(-2) < statue.nextRow, "it stops above its row and is let down");
  load.done();
  await lifted;
  same(log.slice(2), ["removed", "gift"]);
});

test("D642: two stones come one after the other, and a flight that fails holds up nobody", async () => {
  const { page, statue } = pageIn(), { flights } = page, log = [];
  statue.inAir = 2;
  flights.stoneGoes = async (site) => { log.push(`${site.name} goes`); if (site.name === "one") throw new Error("no animation"); };
  flights.stoneIsLifted = async () => { log.push(`lifted, ${statue.inAir} in the air`); };
  const first = flights.sendStone({ name: "one" }, "theatre").catch(() => log.push("failed"));
  await Promise.all([first, flights.sendStone({ name: "two" }, "theatre")]);
  same(log, ["one goes", "failed", "two goes", "lifted, 1 in the air"]);
  assert.equal(statue.inAir, 0);
});

test("D637: the page asks only for sounds that exist", () => {
  const names = [...html.matchAll(/sounds\.play\("(\w+)"/g)].map(([, name]) => name);
  assert.ok(names.length > 8);
  same(names.filter((name) => !(name in read("SOUND"))), []);
});
