// Tests for the shell that flies into the eye of the moon.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Sky, controlsOf, pageWith, screen } = loadPage();
const { Game } = loadRules();
const ROOM = { left: 0, top: 88, width: 1180, height: 644 };
const MOON = { x: 100, y: 250, size: 100 };

// A page without a screen, at night, with cards at these squares of the map.
function nightSky(squares = [[0, 0]], { hour = 0, moving = true, crumbling = false, middle = { x: 50, y: 50 } } = {}) {
  const page = pageWith({ board: { cards: squares.map(([row, column]) => ({ row, column })) } });
  Object.assign(page, { moving, crumbling });
  Object.assign(page.view, { freePart: () => ROOM, cardSize: 70, middle });
  return Object.assign(page.sky, { hour, drawn: 0, moonNow: () => MOON, drawMoon() { this.drawn++; } });
}
const pass = (sky, seconds) => { for (let i = 0; i < Math.round(seconds * 50); i++) sky.stepShot(0.02); };
const far = ([x, y], [toX, toY]) => Math.hypot(x - toX, y - toY);
const plain = (value) => JSON.parse(JSON.stringify(value));

test("D193: only a tap on the moon, or close to its middle, counts as one", () => {
  const sky = nightSky();
  assert.ok(sky.isOnMoon(150, 300) && sky.isOnMoon(150 + 39, 300));
  assert.ok(!sky.isOnMoon(150 + 45, 300) && !sky.isOnMoon(600, 300));
  sky.moonNow = () => ({ x: 100, y: 250, size: 68 });
  assert.ok(sky.isOnMoon(134 + 27.5, 284) && !sky.isOnMoon(134 + 29, 284));
});

test("D193: a card or a marked square in front of the moon gets the tap", () => {
  // Controls runs here with a small stand-in for the page.
  const map = {}, calls = [];
  screen.elements = { map };
  const controls = Object.assign(controlsOf({ sky: { isOnMoon: () => true, isOnSun: () => false, shootAtMoon: () => calls.push("moon") }, life: { touch: () => calls.push("card"), knockHelmet: () => calls.push("guard") } }), { chooseSquare: () => calls.push("square") });
  const thing = (selector) => ({ closest: (asked) => asked === selector ? {} : null });
  map.closest = () => null;
  for (const target of [thing(".square"), thing(".guard"), thing(".card"), map]) controls.tapMap({ target, clientX: 0, clientY: 0 });
  controls.page.sky.isOnMoon = () => false;
  controls.tapMap({ target: map, clientX: 0, clientY: 0 });
  controls.dragged = true;
  controls.tapMap({ target: map, clientX: 0, clientY: 0 });
  assert.deepEqual(calls, ["square", "guard", "card", "moon", "card"]);
});

test("D194: the shell starts behind a card on the screen and hits the eye on the side it comes from", () => {
  for (const [column, eye] of [[2, [61, 46]], [-9, [38, 46]]]) {
    const sky = nightSky([[0, column]], { middle: { x: 300, y: 50 } });
    if (column < 0) sky.moonNow = () => ({ x: 1000, y: 250, size: 100 }), sky.view.middle = { x: -100, y: 50 };
    sky.shootAtMoon();
    const { from, eye: hit } = sky.shot, moon = sky.moonNow();
    const onScreen = 590 + (column * 100 + 50 - sky.view.middle.x) * 0.7;
    assert.ok(Math.abs(moon.x + from[0] * moon.size / 100 - onScreen) < 0.01);
    assert.deepEqual(plain(hit), eye);
    assert.ok(far(Sky.flightAt(sky.shot, 0), from) < 0.001 && far(Sky.flightAt(sky.shot, 1), hit) < 0.001);
  }
});

test("D194: it climbs in an arc, never out of the top of the screen, and also flies when no card is on the screen", () => {
  for (const squares of [[[2, 3]], [[-3, 0]], [[40, 40]]]) {
    const sky = nightSky(squares);
    sky.shootAtMoon();
    for (let i = 0; i <= 50; i++) {
      const [, y] = Sky.flightAt(sky.shot, i / 50);
      assert.ok(MOON.y + y * MOON.size / 100 >= ROOM.top, `row ${squares[0][0]}: at ${y}`);
    }
  }
  const sky = nightSky([[2, 3]]);
  sky.shootAtMoon();
  const heights = Array.from({ length: 51 }, (_, i) => Sky.flightAt(sky.shot, i / 50)[1]);
  assert.ok(Math.min(...heights) < 46, "it comes from above into the eye");
});

test("D195: the moon wakes up, has the shell in its eye, loses it and sleeps again as before", () => {
  const sky = nightSky([[2, 3]]), asleep = Sky.moonPicture(null);
  sky.shootAtMoon();
  const at = (age) => Sky.moonPicture({ ...sky.shot, age });
  assert.ok(!asleep.includes("shell") && !at(0.2).includes("shell"));
  assert.ok(at(1).includes('class="shell"') && at(3).includes('class="shell stuck"') && at(4.8).includes('class="shell"'));
  assert.ok(!at(7).includes("shell"));
  for (let age = 0; age < 8.6; age += 0.02) assert.ok(!/NaN|undefined/.test(at(age)), `at ${age}`);
  assert.equal(at(8), asleep);
  pass(sky, 8.5);
  assert.notEqual(sky.shot, null);
  pass(sky, 0.2);
  assert.equal(sky.shot, null);
});

test("D196: while a shell flies, another tap does nothing, and later the next one may fly", () => {
  const sky = nightSky();
  sky.shootAtMoon();
  const first = sky.shot;
  pass(sky, 1);
  sky.shootAtMoon();
  assert.equal(sky.shot, first);
  assert.ok(first.age > 0.9);
  pass(sky, 8);
  sky.shootAtMoon();
  assert.ok(sky.shot && sky.shot !== first);
});

test("D197: no shell by day, with nothing moving, or while the old world falls", () => {
  for (const more of [{ hour: 0.5 }, { hour: 1.35 }, { moving: false }, { crumbling: true }]) {
    const sky = nightSky([[0, 0]], more);
    sky.shootAtMoon();
    assert.equal(sky.shot, null, JSON.stringify(more));
  }
  for (const hour of [0, 0.2, 0.85, 1, 3]) {
    const sky = nightSky([[0, 0]], { hour });
    sky.shootAtMoon();
    assert.ok(sky.shot, `at ${hour}`);
  }
});

test("D197: a shell that flies is taken away", () => {
  const sky = nightSky();
  sky.shootAtMoon();
  sky.clearShot();
  assert.equal(sky.shot, null);
  assert.ok(sky.drawn > 0);
});

test("D196: a shell changes nothing in the game", () => {
  const game = Game.for(2), before = JSON.stringify([game.player, game.board.cards.length, game.pile.left, game.coins]);
  const sky = nightSky();
  sky.page.game = game;
  sky.shootAtMoon();
  pass(sky, 9);
  assert.equal(JSON.stringify([game.player, game.board.cards.length, game.pile.left, game.coins]), before);
});
