// Tests for the sun by day, and for Icarus.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Sky, controlsOf, pageWith, screen } = loadPage();
const { Game } = loadRules();
const ROOM = { left: 0, top: 88, width: 1180, height: 644 };
const SUN = { x: 500, y: 100, size: 100 };
const plain = (value) => JSON.parse(JSON.stringify(value));

// A page without a screen, at noon, with cards at these squares of the map.
function daySky(squares = [[0, 0]], { hour = 0.5, moving = true, crumbling = false, middle = { x: 50, y: 50 } } = {}) {
  const has = new Set(squares.map(String));
  const page = pageWith({ board: { cards: squares.map(([row, column]) => ({ row, column })), at: (row, column) => has.has(`${row},${column}`) || undefined } });
  Object.assign(page, { moving, crumbling });
  Object.assign(page.view, { freePart: () => ROOM, cardSize: 70, middle });
  return Object.assign(page.sky, { hour, drawn: 0, sunNow: () => SUN, drawSun() { this.drawn++; } });
}
const called = (...args) => { const sky = daySky(...args); sky.callIcarus(); return sky; };
const pass = (sky, seconds) => { for (let i = 0; i < Math.round(seconds * 50); i++) sky.stepIcarus(0.02); };

test("D225: the sun rises at the left at dawn, is highest at noon, sets at the right at dusk, and is gone at night", () => {
  const [dawn, noon, dusk] = [0.25, 0.5, 0.75].map((hour) => Sky.sunPlace(hour, ROOM, 100));
  assert.ok(dawn.x < 120 && dusk.x > 960 && Math.abs(noon.x - 540) < 1);
  assert.ok(noon.y < dawn.y && noon.y >= ROOM.top && Math.abs(dawn.y - dusk.y) < 0.001);
  assert.deepEqual([0, 0.1, 0.9, 1, 2].map((hour) => Sky.skyAt(hour).sun), [0, 0, 0, 0, 0]);
  assert.equal(Sky.skyAt(1.5).sun, 1);
  for (let hour = 0; hour < 3; hour += 0.01) {
    const { sun, moon } = Sky.skyAt(hour);
    assert.ok(Math.min(sun, moon) <= 0.5, `both are clear at ${hour}`);
    assert.ok(Math.max(sun, moon) >= 0.5, `none is clear at ${hour}`);
  }
});

test("D225: the sun is red when it is low, and never brighter than the land", () => {
  const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const brightness = (color) => rgb(color).reduce((sum, value, i) => sum + value * [0.299, 0.587, 0.114][i], 0);
  const [, noonGreen] = rgb(Sky.sunColors(0.5).disc), [, duskGreen] = rgb(Sky.sunColors(0.75).disc);
  assert.ok(noonGreen > duskGreen + 60);
  for (let hour = 0.2; hour <= 0.8; hour += 0.02) assert.ok(brightness(Sky.sunColors(hour).disc) < brightness("#efe2a6"));
});

test("D227: a tap on the sun goes to the sun, and a card or a square in front of it gets the tap itself", () => {
  const sky = daySky();
  assert.ok(sky.isOnSun(550, 150) && sky.isOnSun(589, 150) && !sky.isOnSun(600, 150));
  const map = { closest: () => null }, calls = [];
  screen.elements = { map };
  const controls = Object.assign(controlsOf({ sky: { isOnMoon: () => false, isOnSun: () => true, callIcarus: () => calls.push("sun") }, life: { touch: () => calls.push("card") } }), { chooseSquare: () => calls.push("square") });
  const thing = (selector) => ({ closest: (asked) => asked === selector ? {} : null });
  for (const target of [thing(".square"), thing(".card"), map]) controls.tapMap({ target, clientX: 0, clientY: 0 });
  assert.deepEqual(calls, ["square", "card", "sun"]);
});

test("D228: Icarus starts behind a card, is beside the sun after 3.2 seconds, and comes where no card hides him", () => {
  const { icarus } = called([[2, 0]]), [x, y] = Sky.icarusAt(icarus, 0);
  assert.ok(Math.abs(SUN.x + x - 590) < 0.01 && Math.abs(SUN.y + y - (ROOM.top + 322 + 140)) < 0.01);
  const distance = (at) => Math.hypot(at[0] - 50, at[1] - 50);
  assert.ok(distance(Sky.icarusAt(icarus, 3.2)) < 110 && distance(Sky.icarusAt(icarus, 3.2)) > 60);
  assert.ok(distance(Sky.icarusAt(icarus, 5.4)) < distance(Sky.icarusAt(icarus, 3.2)));
  // Cards at the right of the sun: he comes from the left. And the other way round.
  const beside = (columns) => called(columns.flatMap((column) => [[-3, column], [-4, column], [-2, column]])).icarus.near[0];
  assert.ok(beside([0, 1, 2]) < 50);
  assert.ok(beside([-4, -3, -2, -1]) > 50);
});

test("D229: his feathers fall out one by one, and then he falls", () => {
  const { icarus } = called(), feathers = (age) => (Sky.flyerPicture({ ...icarus, age }).match(/class="feather"/g) ?? []).length;
  assert.equal(feathers(3.5), 16);
  assert.ok(feathers(4.5) < 16 && feathers(4.5) > 0);
  assert.equal(feathers(5.6), 0);
  assert.ok(Sky.icarusAt(icarus, 7)[1] > Sky.icarusAt(icarus, 6)[1] + 50);
});

test("D230: he hits the sea after 7.5 seconds, inside the free part of the screen, where few cards hide it", () => {
  const { icarus } = called(), [x, y] = icarus.sea;
  const now = Sky.icarusAt(icarus, 7.4999);
  assert.ok(Math.hypot(now[0] - x, now[1] - y) < 1);
  assert.ok(SUN.y + y < ROOM.top + ROOM.height && SUN.y + y > ROOM.top + ROOM.height - 50);
  const wall = called(Array.from({ length: 9 }, (_, i) => [3, i - 4])).icarus.sea[0];  // the bottom is full of cards, except at both ends
  assert.ok(wall > 0 - SUN.x && wall < ROOM.width - SUN.x);
  const picture = (age) => Sky.icarusPicture({ ...icarus, age });
  assert.ok(!picture(3).includes('class="sea"') && picture(8).includes('class="sea"') && picture(7.7).includes('class="drop"'));
});

test("D231: he comes up, swims towards the middle, and after 12.6 seconds all is over", () => {
  const sky = called(), { icarus } = sky, picture = (age) => Sky.icarusPicture({ ...icarus, age });
  assert.ok(!picture(7.5).includes('class="swimmer"') && picture(9).includes('class="swimmer"'));
  assert.ok(Math.abs(SUN.x + icarus.home - 590) <= Math.abs(SUN.x + icarus.sea[0] - 590));
  for (let age = 0; age < 12.6; age += 0.05) assert.ok(!/NaN|undefined/.test(picture(age) + Sky.sunPicture({ ...icarus, age })), `at ${age}`);
  pass(sky, 12.5);
  assert.notEqual(sky.icarus, null);
  pass(sky, 0.2);
  assert.equal(sky.icarus, null);
});

test("D233: one Icarus at a time, and none at night, with nothing moving, or while the old world falls", () => {
  const sky = called(), first = sky.icarus;
  pass(sky, 1);
  sky.callIcarus();
  assert.equal(sky.icarus, first);
  sky.clearIcarus();
  assert.equal(sky.icarus, null);
  for (const more of [{ hour: 0 }, { hour: 1.9 }, { moving: false }, { crumbling: true }]) assert.equal(called([[0, 0]], more).icarus, null, JSON.stringify(more));
  for (const hour of [0.3, 1.5, 2.7]) assert.ok(called([[0, 0]], { hour }).icarus, `at ${hour}`);
});

test("D232, D233: the sky stands still while he flies, and nothing changes in the game", () => {
  const game = Game.for(2), look = () => JSON.stringify([game.player, game.board.cards.length, game.pile.left, game.coins]), before = look();
  const sky = Object.assign(called(), { sinceSky: 0, untilStar: 99, hourOfGame: () => 2, showSky() {}, moveSky() {} });
  sky.game.over = false;
  sky.passTime(0.1);
  assert.equal(sky.hour, 0.5);
  sky.clearIcarus();
  sky.passTime(0.1);
  assert.ok(sky.hour > 0.5);
  sky.page.game = game;
  sky.callIcarus();
  pass(sky, 13);
  assert.equal(look(), before);
  assert.ok(plain(game.score.totals).every((points) => points === 0));
});
