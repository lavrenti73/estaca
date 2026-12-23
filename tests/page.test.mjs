// Checks that hold for every app made with the mini loop.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { html, scripts, loadRules } from "./load.mjs";

test("every script in the page can be read by the browser", () => {
  assert.ok(scripts.length > 0, "the page has no script");
  for (const { attributes, code } of scripts) {
    assert.doesNotMatch(attributes, /type=["']module["']/, "use a plain <script>, not a module");
    new vm.Script(code); // throws on a syntax error
  }
});

test("the page is one file: it needs no other file of the repository", () => {
  const tags = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1");
  const links = [...tags.matchAll(/<(?:script|link|img|audio|video|source|iframe)\b[^>]*?\s(?:src|href)=["']([^"']+)["']/gi)]
    .map((m) => m[1]);
  const local = links.filter((l) => !/^(https:|data:|#)/.test(l));
  assert.deepEqual(local, [], "put these inside index.html");
});

test("the rules run without a page", () => {
  loadRules(); // throws if the rules use document, window or a missing name
});
