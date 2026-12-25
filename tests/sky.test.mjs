// Tests for the sky: one game has three days, with a moon and a few shooting stars at night.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPageClass, loadRules } from "./load.mjs";

const Page = loadPageClass();
const { Game, Pile } = loadRules();
const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const brightness = (color) => rgb(color).reduce((sum, value, i) => sum + value * [0.299, 0.587, 0.114][i], 0);
const hours = Array.from({ length: 1001 }, (_, i) => i / 1000);

// A page without a screen, on which "laid" of 60 cards are laid. It counts how often a shooting star is sent.
function pageAt(laid, hour) {
  const game = { board: { cards: Array(laid + 1) }, pile: { left: 60 - laid }, hand: null, over: laid === 60 };
  const page = Object.assign(Object.create(Page.prototype), { game, hour, moving: true, crumbling: false, sinceSky: 0, untilStar: 0, sent: 0 });
  return Object.assign(page, { showSky() {}, moveSky() {}, sendStar() { this.sent++; } });
}
const pass = (page, seconds) => { for (let i = 0; i < seconds * 10; i++) page.passTime(0.1); };

test("D115: a day goes through night, crimson dawn, day, crimson dusk and night", () => {
  const red = (hour) => { const [r, g, b] = rgb(Page.skyAt(hour).bottom); return r > 1.8 * g && r > 1.8 * b; };
  const night = JSON.stringify(Page.skyAt(0));
  for (const hour of [0.1, 0.95, 1, 2.05, 3]) assert.equal(JSON.stringify(Page.skyAt(hour)), night);
  assert.ok(red(0.25) && red(0.75) && red(1.25) && red(2.75));
  assert.ok(!red(0.05) && !red(0.5));
  assert.ok(brightness(Page.skyAt(0.5).middle) > 2 * brightness(Page.skyAt(0).middle));
});

test("D115: the colours never jump, and the sky is always darker than the land", () => {
  hours.slice(1).forEach((hour, i) => {
    const before = Page.skyAt(hours[i]), now = Page.skyAt(hour);
    for (const part of ["top", "middle", "bottom"]) {
      rgb(now[part]).forEach((value, n) => assert.ok(Math.abs(value - rgb(before[part])[n]) <= 3, `${part} jumps at ${hour}`));
      assert.ok(brightness(now[part]) < 0.75 * brightness("#efe2a6"), `${part} is too bright at ${hour}`);
    }
  });
});

test("D115: the stars are gone by day", () => {
  assert.equal(Page.skyAt(0).stars, 1);
  assert.equal(Page.skyAt(0.5).stars, 0);
});

test("D252: with 96 cards it is midnight after cards 32, 64 and 96", () => {
  const hourAfter = (laid) => {
    const page = pageAt(0, 0);
    page.game = { board: { cards: Array(laid + 1) }, pile: { left: 96 - laid }, hand: null, over: laid === 96 };
    return page.hourOfGame();
  };
  assert.deepEqual([0, 32, 64, 96].map(hourAfter), [0, 1, 2, 3]);
});

test("D224: one game has three days, by the cards of a real pile", () => {
  const { left } = new Pile();
  assert.equal(left % 3, 0);
  const page = pageAt(0, 0);
  page.game = { board: { cards: Array(left / 3 + 1) }, pile: { left: 2 * left / 3 }, hand: null, over: false };
  assert.equal(page.hourOfGame(), 1);
});

test("D116: the cards that are laid give the hour, three days in one game, also when the game ends with cards left", () => {
  assert.equal(pageAt(0, 0).hourOfGame(), 0);
  assert.equal(pageAt(30, 0).hourOfGame(), 1.5);
  assert.equal(pageAt(20, 0).hourOfGame(), 1);
  assert.equal(pageAt(60, 0).hourOfGame(), 3);
  const page = pageAt(58, 0);
  page.game.over = true;
  assert.equal(page.hourOfGame(), 3);
  const real = Object.assign(Object.create(Page.prototype), { game: new Game() });
  real.game.reveal();
  assert.equal(real.hourOfGame(), 0);
});

test("D116: the sky creeps, a whole day takes at least 400 seconds, and it stops when nobody plays", () => {
  const page = pageAt(60, 0);
  pass(page, 100);
  assert.ok(page.hour > 0.24 && page.hour <= 0.2501, `${page.hour} after 100 seconds`);
  const one = pageAt(1, 0);
  pass(one, 300);
  assert.ok(Math.abs(one.hour - 3 / 60) < 0.0001);
  const later = one.hour;
  pass(one, 60);
  assert.ok(Math.abs(one.hour - later) < 0.0001);
});

test("D117: the moon rises at the left at dusk, is highest at midnight, sets at the right at dawn, and is gone by day", () => {
  const room = { left: 0, top: 88, width: 1180, height: 644 };
  const [dusk, midnight, dawn] = [0.75, 1, 1.25].map((hour) => Page.moonPlace(hour, room, 100));
  assert.ok(dusk.x < 120 && dawn.x > 960 && Math.abs(midnight.x - 540) < 1);
  assert.ok(midnight.y < dusk.y && Math.abs(dusk.y - dawn.y) < 0.001 && midnight.y >= room.top);
  assert.deepEqual(Page.moonPlace(0, room, 100), midnight);
  assert.equal(Page.skyAt(0.5).moon, 0);
  assert.ok(Page.skyAt(0.05).moon === 1 && Page.skyAt(0.95).moon === 1);
});

test("D118: a shooting star comes every 1 to 2 minutes at night, and none by day", () => {
  const night = pageAt(0, 0);
  night.untilStar = Page.waitForStar();
  pass(night, 1200);
  assert.ok(night.sent >= 9 && night.sent <= 20, `${night.sent} in 20 minutes`);
  const day = pageAt(30, 1.5);
  pass(day, 1200);
  assert.equal(day.sent, 0);
});

test("D119: nothing in the sky goes on while the old world falls", () => {
  const page = Object.assign(pageAt(60, 0.2), { crumbling: true });
  pass(page, 200);
  assert.equal(page.hour, 0.2);
  assert.equal(page.sent, 0);
});

test("D276: the moon and the sun glide with every picture, and only the colours wait for half a second", () => {
  const page = pageAt(60, 0), places = { moon: [], sun: [] }, putInSky = Page.putInSky;
  let painted = 0;
  Object.assign(page, { skyRoom: { left: 0, top: 88, width: 1180, height: 644 }, moveSky: Page.prototype.moveSky, showSky() { painted++; this.sinceSky = 0; this.moveSky(); } });
  Page.putInSky = (id, { x }) => places[id].push(x);
  try {
    page.hour = 0.8;  // the moon rises
    for (let picture = 0; picture < 120; picture++) page.passTime(1 / 60);
    page.hour = 1.3;  // the sun climbs
    for (let picture = 0; picture < 120; picture++) page.passTime(1 / 60);
  } finally {
    Page.putInSky = putInSky;
  }
  for (const xs of [places.moon.slice(0, 120), places.sun.slice(120)]) {
    assert.equal(xs.length, 120);
    xs.slice(1).forEach((x, i) => assert.ok(x > xs[i] && x - xs[i] < 0.3, `a step of ${x - xs[i]} pixels`));
  }
  assert.ok(painted >= 7 && painted <= 8, `${painted} times new colours in 4 seconds`);
});
