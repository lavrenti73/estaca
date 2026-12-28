// The flag of each player, wherever the game names a player.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, scripts } from "./load.mjs";

const page = loadPage(), { Banner } = page, PLAYER_ANIMAL = page.read("PLAYER_ANIMAL");
const LION = PLAYER_ANIMAL[1], DRAGON = PLAYER_ANIMAL[2];

test("D122: player 1 has a red round emblem with a lion and player 2 a blue one with a dragon, without a pole", () => {
  assert.ok(Banner.flag(1).includes(LION) && !Banner.flag(1).includes(DRAGON));
  assert.match(Banner.flag(1), /fill="#d62f1f"/);
  assert.ok(Banner.flag(2).includes(DRAGON) && !Banner.flag(2).includes(LION));
  assert.match(Banner.flag(2), /fill="#1f5fd0"/);
});

test("D958: one drawing makes the emblem everywhere, with an animal, and no flag on a pole and no old sign is left", () => {
  const code = scripts.map((script) => script.code).join("");
  assert.equal(code.split("function emblem(").length - 1, 1);
  assert.doesNotMatch(code, /M3,0L19,6L3,12z|M3,0H18V12H3z/, "the old cloths");
  assert.doesNotMatch(code, /M10,4L15\.400,13\.200H4\.600z|M6,6H14V14H6z/, "the triangle and the square");
});

test("D125: the emblem of the right player stands before each name in a sentence", () => {
  const [before, afterFirst, afterSecond] = Banner.withFlags("This finishes: city. Player 1 +6, Player 2 +4.").split(/Player [12]/);
  assert.ok(before.includes(LION));
  assert.ok(afterFirst.includes(DRAGON));
  assert.doesNotMatch(afterSecond, /<svg/);
});

test("D125: the words stay the same, and a sentence without a name has no flag", () => {
  const words = (html) => html.replace(/<[^>]*>/g, "");
  assert.equal(words(Banner.withFlags("The pile is empty. Player 2 wins, 80 to 64.")), "The pile is empty. Player 2 wins, 80 to 64.");
  assert.equal(Banner.withFlags("It is a draw, 50 to 50."), "It is a draw, 50 to 50.");
});
