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
const shown = []; // the popups that came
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
  shown.length = 0;
  page.explainer.show = (words) => shown.push(words);
  page.statue.poke();
  return { page, parts, ends: () => element.ends.forEach((done) => done()) };
}
const settled = () => new Promise((done) => setTimeout(done, 5));

test("D459: the popup of the statue comes together with the stonemason, and he goes by himself", async () => {
  const { page, parts, ends } = pokedBox(true);
  assert.equal(parts.length, 2, "and the small Athena (D896)");
  assert.match(parts[1].markup, /class="mason"/);
  await new Promise((done) => setTimeout(done, 5));
  assert.equal(shown.length, 1);
  page.statue.poke();
  assert.equal(parts.length, 2, "a second poke does nothing");
  ends();
  await settled();
  assert.equal(parts.length, 0);
  assert.match(code, /const MASON_TIME = 5000;/);
});

test("D459: when nothing moves, the same popup comes alone, and she answers every poke", () => {
  const { page, parts } = pokedBox(false);
  assert.equal(parts.length, 0);
  assert.equal(shown.length, 1);
  page.statue.poke();
  assert.equal(shown.length, 2);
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
