// The good of a treasury comes out of its chest of gold.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Civilisation } = loadRules();
const { Flights } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));

test("D463: the good of a treasury rises out of its chest, and other goods from their land", () => {
  const grove = { edges: "ORPR" }; // the grove is above, and the treasury below
  const [, fromGrove] = Flights.sourceOf({ good: "W", from: null }, grove);
  const [, fromChest] = Flights.sourceOf({ good: "W", from: "treasury" }, grove);
  assert.ok(fromGrove < 30 && fromChest > 70, `${fromGrove} and ${fromChest}`);
});

test("D463: a card that finishes a land and has a treasury brings goods from both", () => {
  const civilisation = new Civilisation(2, 96);
  const card = Object.assign(new Card("OPRP"), { holds: "treasury" }), placed = { card, row: 0, column: 0, player: 1 };
  civilisation.cardLaid([{ land: "O", cards: new Set([placed]) }], placed, 1);
  assert.deepEqual(plain(civilisation.brought).map(({ good, from }) => [good, from]), [["W", null], ["W", null], ["O", null], ["L", "treasury"]]);
});

test("D463: \"How to play\" speaks of the chest of gold, and the welcome shows the treasury", () => {
  assert.match(html, /treasury with a big <b>chest of gold<\/b>/);
  assert.match(html, /TREASURY_PICTURE, "Every new tile has a <b>treasury<\/b>\. Lay it, and you get a good\."/);
});
