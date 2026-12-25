// Tests for the shell that flies into the eye of the moon.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { loadPageClass, loadRules, html } from "./load.mjs";

const Page = loadPageClass();
const { Game } = loadRules();
const ROOM = { left: 0, top: 88, width: 1180, height: 644 };
const MOON = { x: 100, y: 250, size: 100 };

// A page without a screen, at night, with cards at these squares of the map.
function nightPage(squares = [[0, 0]], more = {}) {
  const page = Object.assign(Object.create(Page.prototype), { game: { board: { cards: squares.map(([row, column]) => ({ row, column })) } },
    hour: 0, moving: true, crumbling: false, cardSize: 70, middle: { x: 50, y: 50 }, shot: null, drawn: 0, ...more });
  return Object.assign(page, { freePart: () => ROOM, moonNow: () => MOON, lessMotion: () => false, drawMoon() { this.drawn++; } });
}
const pass = (page, seconds) => { for (let i = 0; i < Math.round(seconds * 50); i++) page.stepShot(0.02); };
const far = ([x, y], [toX, toY]) => Math.hypot(x - toX, y - toY);
const plain = (value) => JSON.parse(JSON.stringify(value));

test("D193: only a tap on the moon, or close to its middle, counts as one", () => {
  const page = nightPage();
  assert.ok(page.isOnMoon(150, 300) && page.isOnMoon(150 + 39, 300));
  assert.ok(!page.isOnMoon(150 + 45, 300) && !page.isOnMoon(600, 300));
  page.moonNow = () => ({ x: 100, y: 250, size: 68 });
  assert.ok(page.isOnMoon(134 + 27.5, 284) && !page.isOnMoon(134 + 29, 284));
});

test("D193: a card or a marked square in front of the moon gets the tap", () => {
  // Controls runs here with a small stand-in for the page.
  const code = html.match(/\n  tapMap\(([\s\S]*?)\n  }/)[0];
  const map = {}, calls = [];
  const context = vm.createContext({ byId: () => map });
  const controls = vm.runInContext(`({${code}})`, context);
  Object.assign(controls, { dragged: false, chooseSquare: () => calls.push("square"),
    page: { isOnMoon: () => true, isOnSun: () => false, shootAtMoon: () => calls.push("moon"), touch: () => calls.push("card"), knockHelmet: () => calls.push("guard") } });
  const thing = (selector) => ({ closest: (asked) => asked === selector ? {} : null });
  map.closest = () => null;
  for (const target of [thing(".square"), thing(".guard"), thing(".card"), map]) controls.tapMap({ target, clientX: 0, clientY: 0 });
  controls.page.isOnMoon = () => false;
  controls.tapMap({ target: map, clientX: 0, clientY: 0 });
  controls.dragged = true;
  controls.tapMap({ target: map, clientX: 0, clientY: 0 });
  assert.deepEqual(calls, ["square", "guard", "card", "moon", "card"]);
});

test("D194: the shell starts behind a card on the screen and hits the eye on the side it comes from", () => {
  for (const [column, eye] of [[2, [61, 46]], [-9, [38, 46]]]) {
    const page = nightPage([[0, column]], { middle: { x: 300, y: 50 } });
    if (column < 0) page.moonNow = () => ({ x: 1000, y: 250, size: 100 }), page.middle = { x: -100, y: 50 };
    page.shootAtMoon();
    const { from, eye: hit } = page.shot, moon = page.moonNow();
    const onScreen = 590 + (column * 100 + 50 - page.middle.x) * 0.7;
    assert.ok(Math.abs(moon.x + from[0] * moon.size / 100 - onScreen) < 0.01);
    assert.deepEqual(plain(hit), eye);
    assert.ok(far(Page.flightAt(page.shot, 0), from) < 0.001 && far(Page.flightAt(page.shot, 1), hit) < 0.001);
  }
});

test("D194: it climbs in an arc, never out of the top of the screen, and also flies when no card is on the screen", () => {
  for (const squares of [[[2, 3]], [[-3, 0]], [[40, 40]]]) {
    const page = nightPage(squares);
    page.shootAtMoon();
    for (let i = 0; i <= 50; i++) {
      const [, y] = Page.flightAt(page.shot, i / 50);
      assert.ok(MOON.y + y * MOON.size / 100 >= ROOM.top, `row ${squares[0][0]}: at ${y}`);
    }
  }
  const page = nightPage([[2, 3]]);
  page.shootAtMoon();
  const heights = Array.from({ length: 51 }, (_, i) => Page.flightAt(page.shot, i / 50)[1]);
  assert.ok(Math.min(...heights) < 46, "it comes from above into the eye");
});

test("D195: the moon wakes up, has the shell in its eye, loses it and sleeps again as before", () => {
  const page = nightPage([[2, 3]]), asleep = Page.moonPicture(null);
  page.shootAtMoon();
  const at = (age) => Page.moonPicture({ ...page.shot, age });
  assert.ok(!asleep.includes("shell") && !at(0.2).includes("shell"));
  assert.ok(at(1).includes('class="shell"') && at(3).includes('class="shell stuck"') && at(4.8).includes('class="shell"'));
  assert.ok(!at(7).includes("shell"));
  for (let age = 0; age < 8.6; age += 0.02) assert.ok(!/NaN|undefined/.test(at(age)), `at ${age}`);
  assert.equal(at(8), asleep);
  pass(page, 8.5);
  assert.notEqual(page.shot, null);
  pass(page, 0.2);
  assert.equal(page.shot, null);
});

test("D196: while a shell flies, another tap does nothing, and later the next one may fly", () => {
  const page = nightPage();
  page.shootAtMoon();
  const first = page.shot;
  pass(page, 1);
  page.shootAtMoon();
  assert.equal(page.shot, first);
  assert.ok(first.age > 0.9);
  pass(page, 8);
  page.shootAtMoon();
  assert.ok(page.shot && page.shot !== first);
});

test("D197: no shell by day, with nothing moving, or while the old world falls", () => {
  for (const more of [{ hour: 0.5 }, { hour: 1.35 }, { moving: false }, { crumbling: true }]) {
    const page = nightPage([[0, 0]], more);
    page.shootAtMoon();
    assert.equal(page.shot, null, JSON.stringify(more));
  }
  for (const hour of [0, 0.2, 0.85, 1, 3]) {
    const page = nightPage([[0, 0]], { hour });
    page.shootAtMoon();
    assert.ok(page.shot, `at ${hour}`);
  }
});

test("D197: a shell that flies is taken away", () => {
  const page = nightPage();
  page.shootAtMoon();
  page.clearShot();
  assert.equal(page.shot, null);
  assert.ok(page.drawn > 0);
});

test("D196: a shell changes nothing in the game", () => {
  const game = Game.for(2), before = JSON.stringify([game.player, game.board.cards.length, game.pile.left, game.coins]);
  const page = nightPage();
  page.game = game;
  page.shootAtMoon();
  pass(page, 9);
  assert.equal(JSON.stringify([game.player, game.board.cards.length, game.pile.left, game.coins]), before);
});
