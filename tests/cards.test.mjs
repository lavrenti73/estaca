// Tests of the lines on the cards: they meet at the sides, they are jagged, and a card keeps its own.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPageClass, loadRules } from "./load.mjs";

const Page = loadPageClass();
const { Card, Pile } = loadRules();
const plain = (value) => JSON.parse(JSON.stringify(value));

const allCards = () => { const pile = new Pile(); return Array.from({ length: 40 }, () => pile.next()); };
const landsOf = ({ edges }) => [...new Set(edges)].filter((land) => "CLOM".includes(land));
const turned = (edges, turns) => { const card = new Card(edges); for (let i = 0; i < turns; i++) card.turn(); return card; };
const lengthOf = (line) => line.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - line[i][0], y - line[i][1]), 0);

// The place on the side of a card where a line ends, measured clockwise, or null inside the card.
function crossing([x, y]) {
  if (y === 0) return { side: 0, at: x };
  if (x === 100) return { side: 1, at: y };
  if (y === 100) return { side: 2, at: 100 - x };
  if (x === 0) return { side: 3, at: 100 - y };
  return null;
}

test("D57: a land crosses the side of a card at 14 and 86, however the card is turned", () => {
  for (const start of allCards()) for (let turns = 0; turns < 4; turns++) {
    const card = turned(start.edges, turns);
    for (const land of landsOf(card)) {
      const found = plain(Page.landShape(card, land, 7, [false, false, false, false])).borders
        .flatMap((line) => [crossing(line[0]), crossing(line.at(-1))]);
      const expected = [0, 1, 2, 3].filter((side) => card.edges[side] === land).flatMap((side) => [`${side} 14`, `${side} 86`]);
      assert.deepEqual(found.map(({ side, at }) => `${side} ${at}`).sort(), expected, `${card.edges} ${land}`);
    }
  }
});

test("D57: a road crosses the side of a card in the middle, however the card is turned", () => {
  for (const start of allCards()) for (let turns = 0; turns < 4; turns++) {
    const card = turned(start.edges, turns);
    if (!card.edges.includes("R")) continue;
    const line = plain(Page.roadLine(card, 7));
    const found = [crossing(line[0]), crossing(line.at(-1))].filter((place) => place !== null);
    assert.deepEqual(found.map(({ side }) => side).sort(), [0, 1, 2, 3].filter((side) => card.edges[side] === "R"), card.edges);
    for (const { at } of found) assert.equal(at, 50);
  }
});

test("D58: two cards of the same kind have different borders", () => {
  const card = new Card("LPRP");
  assert.notDeepEqual(plain(Page.landShape(card, "L", 1)).borders, plain(Page.landShape(card, "L", 2)).borders);
});

test("D58: a card keeps its own line when it is turned", () => {
  const before = plain(Page.landShape(new Card("LOMM"), "M", 3)).borders;
  const after = plain(Page.landShape(turned("LOMM", 1), "M", 3)).borders;
  const quarter = ([x, y]) => [100 - y, x];
  assert.deepEqual(after, before.map((line) => line.map(quarter)));
  const road = plain(Page.roadLine(new Card("PRPR"), 3));
  assert.deepEqual(plain(Page.roadLine(turned("PRPR", 2), 3)), road.map(quarter).map(quarter));
});

test("D58: water is the most jagged, then mountains, groves, and city walls", () => {
  const average = (land) => {
    const card = new Card(`${land}PPP`);
    let sum = 0;
    for (let seed = 1; seed <= 60; seed++) sum += lengthOf(plain(Page.landShape(card, land, seed)).borders[0]);
    return sum / 60;
  };
  const [water, mountain, grove, wall] = [..."LMOC"].map(average);
  assert.ok(water > mountain && mountain > grove && grove > wall, `${water} ${mountain} ${grove} ${wall}`);
});
