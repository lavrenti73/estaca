// Reads index.html, so that the tests can use the code inside it.
import { readFileSync } from "node:fs";
import vm from "node:vm";

export const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

// Every <script> of the page: its attributes and its code.
export const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .map(([, attributes, code]) => ({ attributes, code }));

// The names of all classes in the page. Comments do not count.
export const classNames = (code) =>
  [...code.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").matchAll(/^\s*class\s+(\w+)/gm)].map((m) => m[1]);

// Runs <script id="rules"> alone, without a page, and returns its classes and functions.
export function loadRules() {
  const rules = scripts.find((s) => /\bid=["']rules["']/.test(s.attributes));
  if (!rules) throw new Error('index.html has no <script id="rules">');
  const context = vm.createContext({});
  vm.runInContext(rules.code, context, { filename: "rules" });
  for (const name of classNames(rules.code)) context[name] = vm.runInContext(name, context);
  return context;
}

// Runs the last script without its final lines, which start the app, and returns the class Page.
// Only the parts of Page that do not touch the page can be tested this way.
export function loadPageClass() {
  const code = scripts.at(-1).code.split(/^const page = new Page/m)[0];
  const context = vm.createContext({});
  // As in the browser, the page can use what the rules define.
  vm.runInContext(scripts.find((s) => /\bid=["']rules["']/.test(s.attributes)).code, context, { filename: "rules" });
  vm.runInContext(code, context, { filename: "page" });
  return vm.runInContext("Page", context);
}
