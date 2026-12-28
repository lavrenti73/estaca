// Scaffolds and workers where something is built, and the version in the menu.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";
import { steps } from "./verify.mjs";

const { Ages } = loadRules();
const { Painter, Signs, Statue } = loadPage();
const code = scripts.at(-1).code;
const count = (picture, name) => picture.split(`class="${name}`).length - 1;

test("D479: Athena stands in a scaffold with four people as long as a stone is missing", () => {
  const ages = { age: 1, stones: [1, 2, 0], missing: 3 };
  const picture = Statue.athena(ages, true);
  assert.equal(count(picture, "scaffold"), 1);
  assert.equal(count(picture, "builder"), 4);
  assert.ok(picture.indexOf('class="scaffold') < picture.indexOf('clip-path="url(#athena)"'), "the scaffold is behind her");
  for (const finished of [{ age: 3, stones: [], missing: 0 }]) assert.equal(count(Statue.athena(finished, true), "scaffold"), 0);
  assert.equal(count(Statue.athena(ages), "scaffold"), 0, "in the price list she stands alone");
});

test("D479: the people work only when things move", () => {
  assert.match(html, /\.still :is\([^)]*\.stroke[^)]*\) \{ animation: none; \}/);
  assert.match(html, /prefers-reduced-motion: reduce\) \{ [^}]*\.stroke[^}]*animation: none/);
});

test("D480: a building stands in its scaffold for 3 seconds, the scaffold goes, and the points stay 3 seconds", () => {
  const stage = (age, moves = true) => Signs.buildingStage(age, moves);
  assert.deepEqual({ ...stage(0) }, { hasScaffold: true, pointsIn: 3000, pointsLeft: 3000 });
  assert.equal(stage(2000).pointsIn, 1000);
  assert.deepEqual({ ...stage(3200) }, { hasScaffold: true, pointsIn: 0, pointsLeft: 2800 });
  assert.equal(stage(3600).hasScaffold, false);
  assert.equal(stage(6000).pointsLeft, 0);
  assert.deepEqual({ ...stage(0, false) }, { hasScaffold: false, pointsIn: 0, pointsLeft: 3000 }, "when nothing moves it is there at once");
});

test("D480: four workers and a block stand on the scaffold, also at a wonder", () => {
  for (const isWonder of [false, true]) {
    const picture = Painter.siteScaffold(isWonder);
    assert.equal(count(picture, "builder"), 4);
    assert.equal(count(picture, "block"), 1);
  }
});

test("D480: two buildings after each other each keep their scaffold and their points", () => {
  assert.match(code, /this\.built = \[\]/);
  assert.match(code, /this\.built\.push\(/);
});

test("D481: the version in the menu is at least the number of the newest step, with the day and the time", () => {
  const [, version, made] = code.match(/const VERSION = \{ number: (\d+), made: "([^"]+)" \}/);
  const built = steps.filter(({ state }) => /implementation|validation|accepted/.test(state)).map(({ number }) => Number(number));
  assert.ok(Number(version) >= Math.max(...built), "each file for the website has a number of its own: D987");
  assert.match(made, /^\d{1,2} [A-Z][a-z]{2} 20\d\d, \d\d:\d\d$/);
  assert.match(html, /<p id="version"><\/p>\s*<\/div>\s*<\/details>/, "it is the last line of the menu");
});
