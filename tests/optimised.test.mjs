// Step 53: the same pictures, as smooth as before, with less hidden work.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage } from "./load.mjs";

const { screen, pageWith, controlsOf, read } = loadPage();
const [Game, Card] = ["Game", "Card"].map(read);
const same = (one, other) => assert.deepEqual(JSON.parse(JSON.stringify(one)), other);

// A stand-in for an element. It counts how often somebody writes into it.
function element(more = {}) {
  const attributes = new Map(), styles = new Map(), one = { writes: 0, animated: 0 };
  let picture = "";
  return Object.assign(one, {
    attributes, styles,
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute(name, value) { one.writes++; attributes.set(name, String(value)); },
    hasChildNodes: () => picture !== "",
    querySelector: () => null,
    querySelectorAll: () => [],
    contains: (other) => other === one,
    animate() { one.animated++; return { finished: Promise.resolve() }; },
    style: { setProperty(name, value) { one.writes++; styles.set(name, value); } },
  }, more) && Object.defineProperty(one, "innerHTML", { get: () => picture, set(text) { one.writes++; picture = text; } });
}

test("D780: the cards and the edge of the earth lie on sheets of their own, each a layer for the browser", () => {
  const at = ["under", "land", "map"].map((id) => html.indexOf(`<svg id="${id}"`));
  assert.ok(at[0] > 0 && at[0] < at[1] && at[1] < at[2], "from below to above");
  assert.match(html, /#under, #land, #map \{ will-change: transform; \}/);
});

test("D780: a new map writes the cards again only when they have changed", () => {
  const page = pageWith(new Game(undefined, new Card("PPPP")));
  screen.elements = { under: element(), land: element(), map: element(), fallers: element() };
  page.life.findMoving = () => {};
  page.painter.whatStandsOnCards = () => "";
  const { land, map } = screen.elements;
  const draw = () => { try { page.putTogether([], false); } catch (error) { assert.fail(error.stack); } };
  draw();
  assert.match(land.innerHTML, /class="card"/);
  assert.ok(!map.innerHTML.includes('class="card"'));
  const { writes } = land;
  draw();
  assert.equal(land.writes, writes, "the same cards are not written again");
  page.game.board.put(new Card("PPPP"), 0, 1, 1);
  draw();
  assert.equal(land.writes, writes + 1);
  screen.elements = {};
});

test("D780: the waterfalls are found on the lowest sheet, so they go on flowing", () => {
  const streams = [element()], page = pageWith(new Game());
  screen.elements = { under: element({ querySelectorAll: (selector) => (selector === ".stream" ? streams : []) }), map: element() };
  page.life.findMoving({ boats: [], balloons: [], bridges: [] }, []);
  assert.equal(page.life.streams.length, 1);
  screen.elements = {};
});

test("D781: all sheets always show the same part of the map, and shake together", () => {
  const page = pageWith(new Game());
  const sheets = { under: element(), land: element(), light: element(), map: element({ getBoundingClientRect: () => ({ width: 1000, height: 800 }) }) };
  sheets.map.style = { setProperty() {} };
  screen.elements = sheets;
  Object.assign(page.view, { middle: { x: 50, y: 50 }, cardSize: 50, freePart: () => ({ left: 0, top: 0, width: 1000, height: 800 }) });
  page.banner.writeMessage = () => {};
  const views = () => new Set(Object.values(sheets).map((sheet) => sheet.getAttribute("viewBox")));
  page.view.look();
  same([...views()], ["-950 -750 2000 1600"]);
  page.view.middle = { x: 250, y: 50 };
  page.view.look();
  same([...views()], ["-750 -750 2000 1600"]);
  page.rage.shake(0, 3, 600);
  same(Object.values(sheets).map(({ animated }) => animated), [1, 1, 1, 1]);
  screen.elements = {};
});

test("D782: a tap on a card reaches the card below the map, and a tap beside it the map", () => {
  const map = { closest: () => null }, card = { closest: (asked) => (asked === ".card" ? card : null) }, land = { contains: (one) => one === card || one === land };
  screen.elements = { map, land };
  let below = [map, card, land];
  screen.document.elementsFromPoint = () => below;
  const touched = [], page = pageWith(new Game());
  page.view.onMap = () => ({ x: 0, y: 0 });
  const controls = controlsOf({ view: page.view, sky: { isOnMoon: () => false, isOnSun: () => false }, life: { touch: (target) => touched.push(target) } });
  controls.tapMap({ target: map, clientX: 0, clientY: 0 });
  below = [map, land];
  controls.tapMap({ target: map, clientX: 0, clientY: 0 });
  assert.ok(touched[0] === card && touched[1] === map);
  screen.elements = {};
});

test("D783: what an element has already is not written again", () => {
  const [setAttr, setPicture, setStyle] = ["setAttr", "setPicture", "setStyle"].map(read);
  const one = element();
  for (const value of [0.5, 0.5, "0.5"]) setAttr(one, "opacity", value);
  assert.equal(one.writes, 1);
  for (const picture of ["", "<g/>", "<g/>"]) setPicture(one, picture);
  assert.equal(one.writes, 2);
  for (const color of ["#112233", "#112233", "#112234"]) setStyle(one, "--sky-top", color);
  assert.equal(one.writes, 4);
  const other = element();
  setPicture(other, "<g/>");
  assert.equal(other.innerHTML, "<g/>", "a new element gets its first picture, also when an old one had the same");
});

test("D783: the sky writes nothing while moon, sun and colours stay where they are", () => {
  const page = pageWith(new Game()), main = element();
  screen.elements = { sun: element(), moon: element(), stars: element() };
  screen.document.querySelector = (selector) => (selector === "main" ? main : null);
  page.sounds = { follow() {} };
  page.view.freePart = () => ({ left: 0, top: 0, width: 900, height: 700 });
  page.sky.hour = 1.4;
  page.sky.showSky();
  const all = [main, ...Object.values(screen.elements)], count = () => all.reduce((sum, one) => sum + one.writes, 0);
  const before = count();
  assert.ok(before > 0);
  page.sky.showSky();
  assert.equal(count(), before);
  page.sky.hour = 1.45;
  page.sky.showSky();
  assert.ok(count() > before);
  screen.elements = {};
});

test("D784: whoever is far outside the screen is not drawn, and is drawn again before one can see them", () => {
  const page = pageWith(new Game()), drawn = [];
  const animal = (name, left) => ({ name, land: "O", left, top: 0, size: 1 });
  page.life.living = [animal("near", 0), animal("edge", 1100), animal("far", 5000)];
  page.life.moveAnimal = ({ name }) => drawn.push(name);
  page.life.drawCast = () => {};
  screen.elements = { fallers: element(), effects: element() };
  page.view.screen = { left: 0, top: 0, right: 1000, bottom: 800 };
  const move = () => { drawn.length = 0; page.life.moveEverybody(); return [...drawn]; };
  same(move(), ["near", "edge", "far"]); // everybody once, on a new map
  same(move(), ["near", "edge"]);
  page.view.screen = { left: 4300, top: 0, right: 5300, bottom: 800 };
  same(move(), ["far"]);
  page.moving = false;
  same(move(), ["near", "edge", "far"]); // the last picture, when everything stops
  screen.elements = {};
});

test("D785: also a flame or a light outside the map takes its steps with the other pictures, and is let go when it is gone", () => {
  const page = pageWith(new Game());
  const sways = (iterations) => ({ playState: "running", currentTime: 0, effect: { getTiming: () => ({ iterations }) }, pause() { this.playState = "paused"; } });
  const [flame, flight] = [sways(Infinity), sways(1)];
  page.holdSwaying([flame, flight]);
  page.holdSwaying([flame, flight]);
  assert.ok(flame.playState === "paused" && flight.playState === "running" && page.swaying.length === 1);
  page.stepSwaying(1 / 30);
  assert.ok(Math.abs(flame.currentTime - 1000 / 30) < 0.01 && flight.currentTime === 0);
  flame.playState = "idle"; // it has left the page: writing its time would bring it back
  page.stepSwaying(1);
  assert.ok(flame.currentTime < 40 && page.swaying.length === 0);
  assert.match(html, /addEventListener\("animationstart"/);
});

test("D786: the picture rate stays: 30 pictures of the map in a second, whatever the screen can do, and no switch for less", () => {
  for (const rate of [60, 120]) {
    const page = pageWith(new Game()), at = [];
    Object.assign(page, { lastTick: 0, showNextPicture(now) { at.push(now); this.lastTick = now; } });
    for (let i = 1; i <= rate; i++) page.tick((i * 1000) / rate);
    assert.ok(at.length >= 30, `${at.length} pictures at ${rate}`);
    assert.ok(at.every((now, i) => i === 0 || now - at[i - 1] < 34), "one after the other, without a gap");
  }
  assert.ok(!/low.?power/i.test(html));
});

test("D787: a scene goes on where it was when somebody comes back to the game", () => {
  const page = pageWith(new Game()), { scene } = page;
  const ages = [];
  scene.playing = { kind: "out", age: 1 };
  scene.draw = ({ age }) => ages.push(age);
  scene.last = performance.now() - 60000; // a minute in another app
  scene.goOn();
  scene.tick(performance.now() + 40);
  assert.ok(ages[0] > 1 && ages[0] < 1.1, `age ${ages[0]}`);
});
