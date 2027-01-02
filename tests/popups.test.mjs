// Step 79: a popup has one shape below its name, and a land says only what counts now.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Landscape, Pile } = loadRules();
const { Explainer, pageWith } = loadPage();
const plain = (words) => words.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const shapes = (words) => words.match(/class="rows[^"]*"/g) ?? [];

// Tiles of one land in a column, as [owner, owner, ...] from the top. An open one has no end.
function popupOf(land, owners, { isCivilisation = true, isOpen = true, change = () => {} } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPPP") }), new Card("PPPP"), 4, null, isCivilisation);
  game.board.squares.clear();
  if (isCivilisation) Object.assign(game.civilisation.scourges, { awaited: [] });
  owners.forEach((player, row) => {
    const edges = row === 0 ? `PP${land}P` : row === owners.length - 1 && !isOpen ? `${land}PPP` : `${land}P${land}P`;
    game.board.put(new Card(edges), row, 0, player);
    game.civilisation?.cardLaid(Landscape.finishedAt(game.board, row, 0), game.board.at(row, 0), player);
  });
  change(game);
  return pageWith(game).explainer.land(game.board.at(0, 0), land, [50, 90]);
}

test("D1149: all rows of a popup stand in one shape, and pills alone in none", () => {
  const words = Explainer.rows([["Cost", Explainer.good("W"), true], ["Every evening", Explainer.evening(2), true], null, ["Near", "", true]]);
  assert.deepEqual(shapes(words), ['class="rows oneShape"']);
  assert.equal(words.match(/<dt/g).length, 2, "an empty row is left out");
  assert.doesNotMatch(words, /class="bare"/);
  assert.match(Explainer.rows([["Every evening", Explainer.evening(2), true]]), /^<dl class="rows"><div class="bare">/);
  assert.equal(Explainer.rows([null]), "");
  assert.match(html, /\.rows\.oneShape > div \{[^}]*border: 0;[^}]*background: none;/);
});

test("D1149: the big creatures keep their one capsule", () => {
  assert.deepEqual(shapes(Explainer.line([["Takes", "x"], ["Wants", "y"]])), ['class="rows line"']);
});

test("D1150: an open land has one line for each player, with the points and the goods of their tiles until now", () => {
  const words = popupOf("M", [1, 1, 1, 2]);
  assert.match(plain(words), /player 1 \+9 2 stone 1 bronze player 2 \+3 1 stone$/);
  assert.match(words, /--columns:3/);
  assert.equal(shapes(words).length, 1);
});

test("D1150: below four tiles they count once, and tiles of nobody have no line", () => {
  assert.match(plain(popupOf("M", [1, 1, 0])), /player 1 \+2 2 stone$/);
});

test("D1150: a city, and every land without Civilisation, has only points", () => {
  for (const words of [popupOf("C", [2, 1]), popupOf("L", [2, 1], { isCivilisation: false })]) {
    assert.match(plain(words), /player 1 \+2 player 2 \+2$/);
    assert.match(words, /--columns:2/);
    assert.doesNotMatch(words, /class="onTop"/);
  }
});

test("D1151: what closing brings on top is a badge at the picture, and gone when the land is closed", () => {
  const badge = (words) => words.match(/class="onTop">([\s\S]*?)<\/div>/)?.[1];
  assert.match(plain(badge(popupOf("M", [1, 2]))), /^Closed: \+1 bronze$/);
  assert.match(plain(badge(popupOf("H", [1, 2]))), /^Closed: \+1 bronze Minotaur$/);
  assert.equal(badge(popupOf("M", [1, 2], { isOpen: false })), undefined);
});

test("D1152: only a closed land where nothing is built shows what one can build", () => {
  assert.doesNotMatch(plain(popupOf("M", [1, 2])), /oracle|altar/);
  const closed = popupOf("M", [1, 2], { isOpen: false });
  assert.match(plain(closed), /build oracle altar$/);
  assert.match(closed, /disc whole closed/);
  assert.doesNotMatch(closed, /class="owners"/);
  const built = popupOf("M", [1, 2], { isOpen: false, change: (game) => { game.civilisation.sites[0].wonder = { kind: "oracle", player: 1, more: 0 }; } });
  assert.doesNotMatch(plain(built), /build/);
});

test("D995: a closed land stands in a golden ring, and says no points and no goods any more", () => {
  const words = popupOf("L", [1, 2], { isOpen: false });
  assert.match(words, /class="disc whole closed"/);
  assert.doesNotMatch(plain(words), /\+\d|fish/);
});

test("D1147: the badge names the good for closing, and there is none for a city or without Civilisation", () => {
  assert.match(plain(Explainer.whenClosed("M", true)), /^\+1 bronze$/);
  assert.match(plain(Explainer.whenClosed("L", true)), /^\+1 fish$/);
  assert.equal(Explainer.whenClosed("M", false), "");
  assert.equal(Explainer.whenClosed("C", true), "");
});

test("D1152: How to play says what each tile gives and that four tiles count three times", () => {
  const rules = plain(html.slice(html.indexOf("How to win points"), html.indexOf('id="civRules"')));
  assert.match(rules, /Mountains 1 point for each tile/);
  assert.match(rules, /4 tiles or more\. Then each tile counts three times/);
});
