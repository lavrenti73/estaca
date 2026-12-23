// Tests of the app's own rules. Claude replaces this example in step 1.
// A real test names the behaviour it checks: test("D1: the ball turns back at the wall", ...)
import test from "node:test";
import assert from "node:assert/strict";
import { loadRules } from "./load.mjs";

const { Rules } = loadRules();

test("the start message names the app", () => {
  assert.equal(new Rules().startMessage("Pong"), "Pong starts here.");
});
