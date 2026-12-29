// The mix of cards: most hold one thing only, and a road shares a card only with a city (step 36). No land has just two sides that touch (step 34).
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Landscape, Pile } = loadRules();
const { Painter } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const cards = () => new Pile().cards;
const count = (edges) => cards().filter((one) => turns(one).includes(edges)).length;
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

test("D538: only four lands have just two sides that touch, one of each kind (D611), more go straight across or have three sides", () => {
  const { touching, opposite, three, four } = shapes();
  same(touching.sort(), ["CCPP", "LLPP", "MMPP", "OOPP"]);
  same([opposite.length, three.length, four.length], [15, 6, 0]);
});

test("D221: at least 60 of the 216 holes with three sides have a usual card (D553), and every one a strange land", () => {
  assert.equal(cards().length, 96);
  const filled = new Set(cards().filter((edges) => edges !== "XXXX").flatMap(turns).map((edges) => edges.slice(0, 3)));
  assert.ok(filled.size >= 60, `${filled.size}`);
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

test("D537: the crowded cards of step 34 are still gone", () => {
  for (const gone of ["CLCO", "LOLM", "OMOC", "MCML", "CLLP", "OLLP", "CCRR", "OORR", "MMRR", "HCPO", "HLPM", "LRMR"]) same(count(gone), 0);
});

test("D548: no straight road passes one land, and no lake, grove or mountains have a meadow on the fourth side", () => {
  same(["CRPR", "LRPR", "ORPR", "MRPR", "HRPR", "LLLP", "OOOP", "MMMP"].map(count), Array(8).fill(0));
});

test("D553: 67 of the 96 cards hold one thing only", () => {
  const pile = new Pile(), things = (edges) => new Set(edges.replaceAll("P", "")).size;
  assert.equal(pile.cards.filter((edges) => things(edges) === 1 && edges !== "XXXX").length, 67);
  same(["CPPP", "LPPP", "OPPP", "MPPP", "HPPP"].map(count), [3, 6, 10, 10, 8]);
  same(["CPCP", "LPLP", "OPOP", "MPMP", "HPHP", "CCCP"].map(count), [2, 3, 4, 6, 0, 0]);
  same(["PRPR", "PPRR", "RRRP", "PPRP"].map(count), [2, 2, 3, 4]);
});

test("D554: a road shares a card only with a city, and no village lies beside a land", () => {
  const shared = cards().filter((edges) => /R/.test(edges) && /[CLOMH]/.test(edges));
  assert.equal(shared.length, 8);
  for (const edges of shared) assert.ok(!/[LOMH]/.test(edges), edges);
  same(["CPRP", "CCCR", "RRCP", "RRPC", "CRRR"].map(count), [4, 2, 1, 1, 0]);
});

test("D554: two lands lie face to face with a way between them, or a large one beside another", () => {
  same(["CPLP", "OPLP", "MPCP", "CPOP", "LPMP", "OPMP"].map(count), [1, 2, 0, 2, 4, 0]);
  same(["CCCM", "CCCO", "LLLC", "LLLM", "OOOL", "MMMO"].map(count), [0, 1, 1, 1, 1, 0]);
});

test("D554: only a road beside a lake, a grove or mountains has no card in a corner, and mountains beside a city or a grove (D1078)", () => {
  const corners = new Set(cards().flatMap(turns).map((edges) => edges.slice(0, 2)));
  const missing = [..."CLOMPR"].flatMap((one) => [..."CLOMPR"].map((other) => one + other)).filter((both) => !corners.has(both));
  same(missing, ["CM", "LR", "OM", "OR", "MC", "MO", "MR", "RL", "RO", "RM"]);
});
