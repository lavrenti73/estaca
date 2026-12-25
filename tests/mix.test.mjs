// The mix of cards of step 18: few lands on two sides that touch, more straight across or on three sides.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Landscape, Pile } = loadRules();
const { Painter } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const cards = () => new Pile().cards;
const turns = (edges) => [0, 1, 2, 3].map((n) => edges.slice(n) + edges.slice(0, n));

// How often each shape of a land is in the pile.
function shapes() {
  const found = { touching: [], opposite: [], three: [], four: [] };
  for (const edges of cards()) for (const land of "CLOMH") {
    const sides = [0, 1, 2, 3].filter((side) => edges[side] === land);
    if (sides.length === 2) found[sides[1] - sides[0] === 2 ? "opposite" : "touching"].push(edges);
    if (sides.length === 3) found.three.push(edges);
    if (sides.length === 4) found.four.push(edges);
  }
  return found;
}

test("D220: few lands have two sides that touch, more go straight across or have three sides", () => {
  const { touching, opposite, three, four } = shapes();
  same(touching.toSorted(), ["CCRR", "CLLP", "HHPP", "MMRR", "OLLP", "OORR"]);
  same([opposite.length, three.length, four.length], [11, 14, 4]);
});

test("D221: at least 150 of the 216 holes with three sides have a card, and so have the pictures", () => {
  assert.equal(cards().length, 96);
  const filled = new Set(cards().flatMap(turns).map((edges) => edges.slice(0, 3)));
  assert.ok(filled.size >= 150, `${filled.size}`);
  for (const hole of ["OLLP", "CLLP", "CPPM"]) assert.ok(turns(hole).some((edges) => cards().includes(edges)), hole);
  assert.ok(filled.has("MMR"), "mountains right and below, road left");
});

test("D220: a land between two others is one landscape, and a road into a land is finished there", () => {
  const between = new Board(new Card("CLCO"));
  same(new Landscape(between, 0, 0, "C").openEdges, 2);
  const road = new Board(new Card("CCCR"));
  road.put(new Card("PRPP"), 0, -1, 1);
  same(Landscape.finishedAt(road, 0, -1).map(({ land, size }) => [land, size]), [["R", 2]]);
});

test("D223: beside a land from side to side, another land reaches less far into the card", () => {
  const depth = (edges) => {
    const all = Array.from({ length: 40 }, (_, seed) => Math.max(...Painter.landShape(new Card(edges), "L", seed * 7.3).area.map(([, y]) => y)));
    return all.reduce((sum, one) => sum + one, 0) / all.length;
  };
  for (const land of "COM") {
    const beside = depth(`L${land}P${land}`), elsewhere = depth("LPPP");
    assert.ok(beside < elsewhere - 3, `${beside} ${elsewhere}`);
  }
});
