// The flag of each player, wherever the game names a player.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, scripts } from "./load.mjs";

const { Banner } = loadPage();
const RED_TRIANGLE = /fill="#d62f1f"[^>]*><path d="M10,4L15\.400,13\.200H4\.600z"/, BLUE_SQUARE = /fill="#1f5fd0"[^>]*><path d="M6,6H14V14H6z"/;

test("D122: player 1 has a red round emblem with a triangle and player 2 a blue one with a square, without a pole", () => {
  assert.match(Banner.flag(1), RED_TRIANGLE);
  assert.doesNotMatch(Banner.flag(1), BLUE_SQUARE);
  assert.match(Banner.flag(2), BLUE_SQUARE);
  assert.doesNotMatch(Banner.flag(2), RED_TRIANGLE);
});

test("D958: the shapes of the emblems are written only once in the code, and no flag on a pole is left", () => {
  const code = scripts.map((script) => script.code).join("");
  assert.equal(code.split("M10,4L15.400,13.200H4.600z").length - 1, 1);
  assert.equal(code.split("M6,6H14V14H6z").length - 1, 1);
  assert.doesNotMatch(code, /M3,0L19,6L3,12z|M3,0H18V12H3z/, "the old cloths");
});

test("D125: the emblem of the right player stands before each name in a sentence", () => {
  const [before, afterFirst, afterSecond] = Banner.withFlags("This finishes: city. Player 1 +6, Player 2 +4.").split(/Player [12]/);
  assert.match(before, RED_TRIANGLE);
  assert.match(afterFirst, BLUE_SQUARE);
  assert.doesNotMatch(afterSecond, /<svg/);
});

test("D125: the words stay the same, and a sentence without a name has no flag", () => {
  const words = (html) => html.replace(/<[^>]*>/g, "");
  assert.equal(words(Banner.withFlags("The pile is empty. Player 2 wins, 80 to 64.")), "The pile is empty. Player 2 wins, 80 to 64.");
  assert.equal(Banner.withFlags("It is a draw, 50 to 50."), "It is a draw, 50 to 50.");
});
