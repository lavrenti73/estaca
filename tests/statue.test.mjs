// A poke at Athena says how to finish her, and points of three digits fit in the plate beside the head of the computer.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Statue, pageWith, screen } = loadPage();
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const code = scripts.at(-1).code;

function gameIn(age) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), new Card("PPPP"), 2, null, true);
  game.civilisation.ages.statue = [5, 11, 4, 9];
  while (game.civilisation.ages.age < age) game.civilisation.ages.addBuilding();
  return game;
}
// What each line of the plate says: its name and its number.
const linesOf = (game) =>
  [...Statue.howToFinish(game.civilisation).matchAll(/data-way="(\w+)"[\s\S]*?<text[^>]*>(\+?\d+)<\/text>/g)].map(([, way, number]) => `${way} ${number}`);

test("D458: the plate says how many stones are missing, and what a gift and a building bring", () => {
  const game = gameIn(1);
  assert.deepEqual(linesOf(game), ["missing 5", "gift +3", "building +1"]);
  assert.match(Statue.howToFinish(game.civilisation), />3 of<\/text>/);
  game.civilisation.ages.addBuilding();
  assert.equal(linesOf(game)[0], "missing 4");
});

test("D458: Scylla is on the plate in her age, until she is a nymph again", () => {
  const game = gameIn(2), { scourges } = game.civilisation;
  assert.deepEqual(linesOf(game), ["missing 11", "gift +3", "building +1", "scylla +1"]);
  Object.assign(scourges, { out: "scylla", awaited: ["medusa"], place: { row: 0, column: 0 } });
  assert.ok(linesOf(game).includes("scylla +1"));
  const before = game.civilisation.ages.missing;
  game.turnBack();
  assert.equal(before - game.civilisation.ages.missing, 1, "the number on the plate is that of the rules");
  assert.ok(!linesOf(game).some((line) => line.startsWith("scylla")));
});

// A box for her that only counts what is put in and taken away.
function pokedBox(moving) {
  const parts = [];
  const element = (markup) => ({
    markup, style: {}, querySelector: () => element(""), animate: () => ({ finished: new Promise((done) => element.ends.push(done)) }),
    remove() { parts.splice(parts.indexOf(this), 1); },
  });
  element.ends = [];
  const box = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 200 }),
    querySelectorAll: () => [], querySelector: () => element(""), get lastElementChild() { return parts.at(-1); }, get firstElementChild() { return parts[0]; },
    insertAdjacentHTML: (where, markup) => (where === "afterbegin" ? parts.unshift(element(markup)) : parts.push(element(markup))),
  };
  screen.elements.statue = box;
  const page = pageWith(gameIn(1));
  page.moving = moving;
  page.statue.poke();
  return { page, parts, ends: () => element.ends.forEach((done) => done()) };
}
const settled = () => new Promise((done) => setTimeout(done, 5));

test("D459: the plate comes and goes together with the stonemason", async () => {
  const { page, parts, ends } = pokedBox(true);
  assert.equal(parts.length, 2, "and the small Athena (D896)");
  assert.match(parts[1].markup, /class="mason"[\s\S]*class="how"|class="how"[\s\S]*class="mason"/);
  page.statue.poke();
  assert.equal(parts.length, 2, "a second poke does nothing");
  ends();
  await settled();
  assert.equal(parts.length, 0);
  assert.match(code, /const MASON_TIME = 5000;/);
});

test("D459: when nothing moves, the plate comes alone and goes after the same time", (t) => {
  const { page, parts } = pokedBox(false);
  t.after(() => clearTimeout(page.signs.timers.how));
  assert.equal(parts.length, 1);
  assert.ok(parts[0].markup.includes(`class="how"`) && !parts[0].markup.includes("mason"));
  page.statue.begin(); // a new game stops the timers, and she answers again
  assert.equal(page.statue.isPoked, false);
  assert.match(code, /signs\.later\("how", MASON_TIME,/);
});

test("D457: the points of both fit beside the head of the computer in the panel beside the map", () => {
  const size = (selector, property, part = 1) => {
    const rule = css.split("\n").find((line) => line.trim().startsWith(selector + " {"));
    assert.ok(rule, selector);
    return rule.match(new RegExp(`[ ;{]${property}: ([^;}]+)`))[1].split(" ").map(parseFloat).at(part - 1);
  };
  const solo = ".solo.beside:not(.over)", gap = size(`${solo} .player`, "gap");
  const digits = 3 * 0.6 * size("body:not(.over) .player b", "font-size");
  const padding = size(`${solo} .player.plate`, "padding", 2) + size(`${solo} .player.plate`, "padding", 4);
  const own = padding + size(`${solo} .player > .flag`, "width") + gap + digits;
  const other = own + gap + size(`${solo} .player > .head`, "width");
  const inside = size(`${solo} #panel`, "width") - 2 * 13; // its padding and its border
  const needed = own + other + size(`${solo} .who`, "gap", 2);
  assert.ok(needed <= inside, `${needed} of ${inside} pixels`);
});
