// Step 75: the daily fight in the texts, smaller emblems and suns, and the lighter meadows.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Board, Card, Game, Pile } = loadRules();
const { pageWith, read } = loadPage();
const NAMES = { hydra: "The Hydra", teeth: "The skeletons", harpies: "The Harpies", fleece: "The Golden Fleece" };
// What the popup of this strange land shows, for a game with goods or without.
const popup = (holds) => {
  const board = new Board(null), game = Object.assign(new Game(Object.assign(new Pile(), { cards: ["PPPP"] }), undefined, 2), { board });
  board.put(new Card("XXXX", holds), 1, 1, 1);
  return pageWith(game).explainer.special(board.at(1, 1), [50, 50]);
};

test("D1136: the popup of each of the four monsters says against whom it can fight each day, and that a win brings 5 points", () => {
  for (const holds of Object.keys(NAMES)) {
    const [, row] = popup(holds).split("Daily fight won");
    assert.ok(row, holds);
    const faces = [...row.matchAll(/class="hidden"> ([^<]+)</g)].map(([, name]) => name).filter((name) => Object.values(NAMES).includes(name));
    assert.deepEqual([...new Set(faces)].sort(), Object.entries(NAMES).filter(([one]) => one !== holds).map(([, name]) => name).sort(), holds);
    assert.equal(row.split('class="foes"')[1].split("<svg").length - 1 >= 3, true, "three pictures");
    assert.match(row.replace(/<[^>]*>/g, " "), /=\s*\+?5\b/, holds);
  }
  assert.doesNotMatch(popup("hades"), /fight/i, "Cerberus never fights");
});

test("D1138: \"How to play\" has a paragraph on the daily fight with crossed swords, and no water beside the skeletons", () => {
  const strange = html.slice(html.indexOf('<div id="strangeRules">'), html.indexOf('data-strange="hades"'));
  const [paragraph] = strange.match(/<p><svg[^>]*data-fight>[\s\S]*?<\/p>/) ?? [""];
  assert.match(paragraph, /The daily fight:/);
  for (const said of ["Hydra", "skeletons", "Harpies", "dragon", "5 points", "Chance"]) assert.ok(paragraph.includes(said), said);
  assert.doesNotMatch(strange, /water/i);
  assert.match(html, /\[data-fight\]"\)\.innerHTML = CROSSED_SWORDS/);
  assert.equal(read("CROSSED_SWORDS").split(read("SWORD")).length - 1, 2, "two swords");
});

test("D1139: emblems and suns on the tiles are 0.93 of their size, and their middles stay", () => {
  assert.match(read("emblemOnTile")(1), /translate\(13,13\) scale\(0\.93\) translate\(-10,-10\)/);
  assert.match(read("emblemAt")(35, 13, 2, "owner"), /^<g class="owner" transform="translate\(35,13\) scale\(0\.93\) translate\(-10,-10\)">/);
  assert.equal(read("SUNS_APART"), 22);
  assert.match(html, /fill="transparent"\/><g transform="scale\(\$\{SIGN_SIZE\}\)">\$\{paySun/, "a finger still finds the whole sun");
});

test("D1140: every meadow lies on the lighter yellow, and the shore keeps its sand", () => {
  assert.equal(read("MEADOW_GROUND"), "#f2e8b8");
  assert.equal(read("SAND"), "#efe2a6");
  const board = new Board(null), game = Object.assign(new Game(Object.assign(new Pile(), { cards: ["PPPP"] }), undefined, 2), { board });
  for (const card of [new Card("PPPP"), new Card("LPPP"), new Card("CPRP")]) assert.match(pageWith(game).painter.cardPicture(card), /<rect width="100" height="100" fill="#f2e8b8"\/>/);
});
