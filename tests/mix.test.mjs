// The mix of cards: no land on just two sides that touch (step 34), more straight across for big moments (step 35), or on three sides (step 18).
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

test("D538: no land has just two sides that touch, more go straight across or have three sides", () => {
  const { touching, opposite, three, four } = shapes();
  same(touching, []);
  same([opposite.length, three.length, four.length], [16, 12, 4]);
});

test("D221: at least 120 of the 216 holes with three sides have a card, and so have the pictures", () => {
  assert.equal(cards().length, 96);
  const filled = new Set(cards().flatMap(turns).map((edges) => edges.slice(0, 3)));
  assert.ok(filled.size >= 120, `${filled.size}`);
  assert.ok(turns("CPPM").some((edges) => cards().includes(edges)), "CPPM");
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

test("D537: the crowded cards are gone, and the quiet ends, simple bands and villages are there", () => {
  const count = (edges) => cards().filter((one) => turns(one).includes(edges)).length;
  for (const gone of ["CLCO", "LOLM", "OMOC", "MCML", "CLLP", "OLLP", "CCRR", "OORR", "MMRR", "HCPO", "HLPM", "LRMR"]) same(count(gone), 0);
  same(["CPPP", "LPPP", "OPPP", "MPPP", "HPPP", "RRRP"].map(count), [1, 1, 1, 1, 2, 5]);
  same(["CPCP", "LPLP", "OPOP", "MPMP"].map(count), [3, 4, 4, 3]);
  same(count("LRRM"), 1); // the only card for a corner with mountains and then a lake, clockwise
  same(["CRRR", "LRRR", "ORRR", "MRRR"].map(count), [1, 1, 1, 1]); // the villages with a land stay
});

test("D548: roads with one land beside them make room for bands, villages and roads between two lands", () => {
  const count = (edges) => cards().filter((one) => turns(one).includes(edges)).length;
  same(["CRPR", "LRPR", "ORPR", "MRPR", "CCCP", "LLLP", "OOOP", "MMMP"].map(count), Array(8).fill(0));
  same(["CCCM", "LLLC", "OOOL", "MMMO", "LROP", "MPCR", "CPOR", "MPPR", "PRPR"].map(count), Array(9).fill(2));
  same(["PPRR", "HPHP", "HPPP"].map(count), [3, 2, 2]);
  const corners = new Set(cards().flatMap(turns).map((edges) => edges.slice(0, 2)));
  for (const one of "CLOMPR") for (const other of "CLOMPR") assert.ok(corners.has(one + other), one + other); // R69
});
