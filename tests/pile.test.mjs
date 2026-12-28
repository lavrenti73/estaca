// The pile of cards from below, and the lighter bars (step 37).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Game } = loadRules();
const { Flights, controlsOf, pageWith, read, screen } = loadPage();
const css = html.match(/<style>[\s\S]*?<\/style>/)[0];
const rule = (selector) => css.split("\n").filter((line) => line.trim().startsWith(selector + " {")).join("\n");

// The pile and the place beside it, as the page draws them now.
function trayOf(game, crown) {
  const element = () => ({ firstElementChild: {}, lastElementChild: {}, setAttribute() {}, focus() {}, classList: { toggle() {} } });
  for (const id of ["pile", "hand", "theirs", "again"]) screen.elements[id] = element();
  const { banner, page = banner.page } = pageWith(game);
  if (crown) page.crown = crown;
  banner.drawPurse = () => {};
  banner.drawTray();
  return screen.elements;
}

test("D591: the numbers in the bars are light, and the own plate has more room than its flag needs", () => {
  assert.match(rule("body:not(.over) :is(.player b, .token)"), /font-weight: 500/);
  assert.match(rule(".tribute"), /font-weight: 500/);
  const own = ":is(.table, .low):not(.over) .player.mine";
  assert.match(rule(own), /height: 62px; padding: 0 17px 0 13px/);
  assert.match(rule(`${own} > .flag`), /width: 32px; height: 32px/);
});

test("D592: on a phone three or four plates share the row", () => {
  assert.match(rule("body.many:not(.over, .table, .low, .beside) .player.plate"), /flex: 1 1 0; justify-content: center; max-width: 92px/);
});

test("D600: the pile is one card from below, with the colours of the earth, however many are left", () => {
  const below = read("CARD_FROM_BELOW");
  for (const colour of ["#8a5a3a", "#5f3d2b"]) assert.ok(below.includes(colour) && String(read("rockPicture")).includes(colour), `${colour} as at the edge of the map`);
  const game = new Game();
  for (const left of [30, 2, 1]) {
    Object.defineProperty(game.pile, "left", { value: left, configurable: true });
    const { pile } = trayOf(game);
    assert.equal(pile.firstElementChild.innerHTML, below);
    assert.equal(pile.lastElementChild.textContent, left);
  }
  Object.defineProperty(game.pile, "left", { value: 0 });
  assert.equal(trayOf(game).pile.firstElementChild.innerHTML, read("EMPTY_PLACE"));
});

test("D601: the pile glows only when a card can be taken, slowly, and stands still for who wants less motion", () => {
  assert.match(rule("#pile::before"), /opacity: 0;/);
  assert.match(rule("#pile:not(:disabled)::before"), /animation: breathes 3\.2s ease-in-out infinite/);
  assert.match(rule(".still #pile:not(:disabled)::before"), /animation: none/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ #pile:not\(:disabled\)::before \{ animation: none; \}/);
  assert.doesNotMatch(css, /#pile[^{]*\{[^}]*--mark/, "no pink frame");
  const game = new Game();
  assert.equal(trayOf(game).pile.disabled, false);
  game.reveal();
  assert.equal(trayOf(game).pile.disabled, true);
});

test("D602: the empty place beside the pile has no line", () => {
  assert.doesNotMatch(read("EMPTY_PLACE"), /stroke/);
  assert.equal(trayOf(new Game()).hand.firstElementChild.innerHTML, read("EMPTY_PLACE"));
});

test("D603: a card that was taken turns over once, and not without motion", () => {
  const { turnOver } = Flights;
  let turns = 0;
  Flights.turnOver = () => turns++;
  try {
    for (const canMove of [false, true]) {
      const game = new Game();
      const page = { game, canMove, draw() {}, view: {}, sounds: { play() {} } };
      const controls = controlsOf(page);
      Object.defineProperty(controls, "mayPlay", { value: true });
      controls.placeForFocus = () => ({ focus() {} });
      controls.focusOn = () => {};
      controls.reveal();
      assert.ok(game.hand);
      assert.equal(turns, Number(canMove));
      controls.reveal();
      assert.equal(turns, Number(canMove), "the same card does not turn over again");
    }
  } finally {
    Flights.turnOver = turnOver;
  }
});

test("D603: the back goes from the pile to the place of the card, and is taken away", () => {
  const moves = [];
  const animate = function (steps, { duration }) { moves.push({ steps, duration }); return this; };
  const back = { animate, removed: false, remove() { this.removed = true; } };
  const document = read("document");
  screen.elements.pile = { offsetLeft: 90, offsetTop: 8 };
  screen.elements.hand = { offsetLeft: 20, offsetTop: 8, append(one) { this.has = one; }, firstElementChild: { animate } };
  document.createElement = () => back;
  try {
    Flights.turnOver();
  } finally {
    delete document.createElement;
  }
  assert.equal(screen.elements.hand.has, back);
  assert.equal(back.innerHTML.includes(read("CARD_FROM_BELOW")), true);
  assert.equal(moves[0].steps[0].transform, "translate(70px,0px)");
  assert.equal(moves[1].steps.at(-1).transform, "none");
  assert.ok(moves.every(({ duration }) => duration === 420));
  back.onfinish();
  assert.equal(back.removed, true);
});

test("D1032: after the last tile nobody sees \"New game\" in the bar until the winner is shown", () => {
  const game = new Game();
  Object.defineProperty(game, "over", { value: true });
  assert.equal(trayOf(game).again.hidden, true, "the points are counted, or the island sinks");
  assert.equal(trayOf(game, { isOpen: true }).again.hidden, false);
  assert.equal(trayOf(game, { isOpen: false }).again.hidden, true, "a new game");
});
