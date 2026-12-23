// Verification: compares each phase with the phase just before it.
// Run: node tests/verify.mjs architecture 1   (the phase, then the number of the step)
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { scripts, classNames } from "./load.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const cells = (line) => line.split("|").slice(1, -1).map((cell) => cell.trim());
const ids = (text, letter) => text.match(new RegExp(`\\b${letter}\\d+\\b`, "g")) ?? [];

// The rows of every table in the text whose first cell matches.
const rows = (text, firstCell) => text.split("\n").map(cells).filter(([first = ""]) => firstCell.test(first));

const requirementsFile = read("../docs/requirements.md");

export const needs = rows(requirementsFile, /^N\d+$/)
  .map(([id, text = "", notMetIf = ""]) => ({ id, text, notMetIf }));

export const requirements = rows(requirementsFile, /^R\d+$/)
  .map(([id, step = "", text = "", need = "", failsIf = ""]) =>
    ({ id, step: step.replace(/\D/g, ""), text, needs: ids(need, "N"), failsIf }));

// The table that starts with "| Component |" in docs/architecture.md.
const componentTable = read("../docs/architecture.md").split(/^\| Component \|.*$/m)[1]?.trimStart().split(/\n\s*\n/)[0] ?? "";
export const components = componentTable.split("\n").slice(1).map(cells).filter(([name]) => name)
  .map(([name, , , answersFor = ""]) => ({ name, answersFor: ids(answersFor, "R") }));

export const behaviours = rows(read("../docs/design.md"), /^D\d+$/)
  .map(([id, component = "", text = "", answersFor = "", checkedBy = ""]) =>
    ({ id, component, text, answersFor: ids(answersFor, "R"), checkedBy }));

export const steps = rows(read("../docs/plan.md"), /^\d+$/)
  .map(([number, , state = ""]) => ({ number, state: state.toLowerCase() }));

export const testNames = readdirSync(new URL(".", import.meta.url))
  .filter((name) => name.endsWith(".test.mjs"))
  .flatMap((name) => [...read(name).matchAll(/^\s*test\(\s*["'`](D\d+):/gm)].map((m) => m[1]));

const ofStep = (step) => requirements.filter((r) => r.step === String(step));

export const phases = {
  // Requirements have no phase before them: the student judges them. This checks that they are complete.
  requirements(step) {
    const gaps = [];
    if (ofStep(step).length === 0) gaps.push(`Step ${step} has no requirement`);
    for (const n of needs) if (!n.text || !n.notMetIf) gaps.push(`${n.id} has an empty cell`);
    for (const r of ofStep(step)) {
      if (!r.text || !r.failsIf) gaps.push(`${r.id} has an empty cell`);
      if (r.needs.length === 0 || r.needs.some((id) => !needs.some((n) => n.id === id))) gaps.push(`${r.id} names no need that exists`);
    }
    return gaps;
  },

  // Architecture against requirements: is every requirement covered by a component?
  architecture(step) {
    const gaps = [];
    for (const r of ofStep(step)) {
      if (!components.some((c) => c.answersFor.includes(r.id))) gaps.push(`No component answers for ${r.id}: ${r.text}`);
    }
    for (const c of components) {
      if (c.answersFor.length === 0) gaps.push(`${c.name} answers for no requirement`);
      for (const id of c.answersFor) if (!requirements.some((r) => r.id === id)) gaps.push(`${c.name} answers for ${id}, which does not exist`);
    }
    return gaps;
  },

  // Design against architecture: is every component worked out, for each requirement it answers for?
  design(step) {
    const gaps = [];
    for (const c of components) {
      for (const r of ofStep(step).filter(({ id }) => c.answersFor.includes(id))) {
        if (!behaviours.some((b) => b.component === c.name && b.answersFor.includes(r.id))) gaps.push(`${c.name} has no behaviour for ${r.id}: ${r.text}`);
      }
    }
    for (const b of behaviours) {
      const component = components.find((c) => c.name === b.component);
      if (!b.text) gaps.push(`${b.id} has an empty cell`);
      if (!component) gaps.push(`${b.id} belongs to "${b.component}", which is not in the architecture`);
      else if (b.answersFor.length === 0 || b.answersFor.some((id) => !component.answersFor.includes(id))) gaps.push(`${b.id} serves a requirement that ${b.component} does not answer for`);
    }
    return gaps;
  },

  // Implementation against design: is every component a class, and does every behaviour have a check?
  implementation(step) {
    const gaps = [];
    const classes = scripts.flatMap((s) => classNames(s.code));
    const inStep = ofStep(step).map((r) => r.id);
    const mine = behaviours.filter((b) => b.answersFor.some((id) => inStep.includes(id)));
    for (const name of new Set(mine.map((b) => b.component.replace(/\s/g, "")))) {
      if (!classes.includes(name)) gaps.push(`The code has no class ${name}`);
    }
    for (const b of mine) {
      if (!/^by eye/i.test(b.checkedBy) && !testNames.includes(b.id)) gaps.push(`${b.id} has no test named "${b.id}: ..."`);
    }
    return gaps;
  },
};

// Only when run by hand, not when a test imports this file.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [phase, step] = process.argv.slice(2);
  if (!Object.hasOwn(phases, phase ?? "") || !/^\d+$/.test(step ?? "")) {
    console.error("Use: node tests/verify.mjs <requirements|architecture|design|implementation> <step number>");
    process.exit(2);
  }
  const all = [...new Set([...phases.requirements(step), ...phases[phase](step)])];
  console.log(all.length ? `${phase}, step ${step}: ${all.length} gap(s)\n- ${all.join("\n- ")}` : `${phase}, step ${step}: no gap found`);
  process.exitCode = all.length ? 1 : 0;
}
