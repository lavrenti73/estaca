// Reads index.html, so that the tests can use the code inside it.
import { readFileSync } from "node:fs";
import vm from "node:vm";

export const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

// Goods stand in the texts as "{2 wood}", and the page draws a symbol there. This gives the text as somebody reads it aloud.
export const readAloud = (text) => text.replace(/\{((?:(?:\d+|no) )?(?:wood|oil|fish|stones?|bronze))(?:, named)?\}/g, "$1");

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

// Runs the last script without its final lines, which start the app, and returns its classes.
// "screen" stands in for the real one: whether somebody wants less motion, the elements that a test needs, and what the device has saved.
export function loadPage() {
  const code = scripts.at(-1).code.split(/^const page = new Page/m)[0], screen = { lessMotion: false, elements: {}, console: {}, storage: null, AudioContext: undefined, OfflineAudioContext: undefined };
  const matchMedia = (query) => ({ matches: query.includes("reduced-motion") && screen.lessMotion });
  const document = { getElementById: (id) => screen.elements[id] ?? { focus() {} }, querySelector: (selector) => (selector === "dialog[open]" ? null : { focus() {}, getAnimations: () => [], animate() {} }) };
  screen.document = document;
  // The music waits for its next phrase all the time. A test does not wait for that.
  const patient = (action, time, ...more) => { const timer = setTimeout(action, time, ...more); if (time >= 4000) timer.unref(); return timer; };
  const context = vm.createContext({ matchMedia, document, performance, setTimeout: patient, clearTimeout, setInterval, clearInterval, queueMicrotask, console: screen.console, atob });
  context.requestAnimationFrame = () => 0; // the next picture never comes by itself
  context.cancelAnimationFrame = () => {};
  // What the page uses to ask its website for a newer version.
  for (const name of ["location", "fetch", "sessionStorage"]) Object.defineProperty(context, name, { get: () => screen[name] });
  Object.assign(context, { AbortController, TextDecoder });
  // A browser without sound has no AudioContext.
  Object.defineProperty(context, "AudioContext", { get: () => screen.AudioContext });
  Object.defineProperty(context, "OfflineAudioContext", { get: () => screen.OfflineAudioContext });
  Object.defineProperty(context, "navigator", { get: () => screen.navigator });
  // As in a browser that blocks saving, "storage" can throw as soon as somebody asks for it.
  context.storageNow = () => (typeof screen.storage === "function" ? screen.storage() : screen.storage);
  vm.runInContext(`Object.setPrototypeOf(globalThis, Object.create(Object.getPrototypeOf(globalThis), { localStorage: { get: () => storageNow() } }))`, context);
  // As in the browser, the page can use what the rules define.
  vm.runInContext(scripts.find((s) => /\bid=["']rules["']/.test(s.attributes)).code, context, { filename: "rules" });
  vm.runInContext(scripts.find((s) => /\bid=["']recordings["']/.test(s.attributes))?.code ?? "", context, { filename: "recordings" });
  vm.runInContext(code, context, { filename: "page" });
  const classes = Object.fromEntries(classNames(code).map((name) => [name, vm.runInContext(name, context)]));
  // A page without a screen: it is never started and draws nothing, but everybody on it can move.
  const pageWith = (game) => Object.assign(new classes.Page(), { game, moving: true });
  // The controls without their buttons, for a small stand-in for the page. What a test does not need for itself is added here.
  const parts = () => ({ view: { landUnder: () => undefined, onMap: () => ({ x: 0, y: 0 }) }, statue: { isAsked: false }, poke: { tap: () => false, answer() {}, shipThing: () => ({ body: null }), bodyOf: () => null }, signs: { cancel() {}, later() {} }, scourgeScene: { isAsked: false }, maze: { tap: () => false }, rage: { isOn: false }, flights: { ownChest: null }, turn: { isOn: false, above: null, go() {} }, shades: { tap: () => false }, explainer: { landHeld: () => null, hide() {}, hideTip() {} }, light: { land: null, hide() {} } });
  const controlsOf = (page) => {
    for (const [name, part] of Object.entries(parts())) if (!(name in page)) page[name] = part;
    return Object.assign(Object.create(classes.Controls.prototype), { page, dragged: false });
  };
  return { ...classes, screen, pageWith, controlsOf, read: (name) => vm.runInContext(name, context) }; // "read" gives a constant of the page
}
