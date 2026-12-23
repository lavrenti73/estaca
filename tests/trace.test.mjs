// Repeats the verification of every phase that a step has already passed.
// A step "in design" has passed Requirements and Architecture. Its state is in docs/plan.md.
import test from "node:test";
import assert from "node:assert/strict";
import { phases, steps, needs, requirements, behaviours, testNames } from "./verify.mjs";

const order = Object.keys(phases);

function passedPhases(state) {
  if (/validation|accepted/.test(state)) return order;
  const now = order.findIndex((phase) => state.includes(phase));
  return now < 0 ? [] : order.slice(0, now);
}

for (const { number, state } of steps) {
  for (const phase of passedPhases(state)) {
    test(`step ${number}: ${phase} has no gap`, () => assert.deepEqual(phases[phase](number), []));
  }
}

test("no ID is used twice", () => {
  const all = [...needs, ...requirements, ...behaviours].map(({ id }) => id);
  assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), []);
});

test("every test of a behaviour names one that exists", () => {
  assert.deepEqual(testNames.filter((id) => !behaviours.some((b) => b.id === id)), []);
});
