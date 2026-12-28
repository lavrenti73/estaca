// Tests of the lines on the cards: they meet at the sides, they are jagged, and a card keeps its own.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Painter, pageWith } = loadPage();
const { Card, Pile } = loadRules();
const plain = (value) => JSON.parse(JSON.stringify(value));

const allCards = () => { const pile = new Pile(); return Array.from({ length: 96 }, () => pile.next()); };
const landsOf = ({ edges }) => [...new Set(edges)].filter((land) => "CLOMH".includes(land));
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

test("D57: a land crosses the side of a card at 14 and 86, and a labyrinth at a wall of its rooms, however the card is turned", () => {
  for (const start of allCards()) for (let turns = 0; turns < 4; turns++) {
    const card = turned(start.edges, turns);
    for (const land of landsOf(card)) {
      const found = plain(Painter.landShape(card, land, 7, [false, false, false, false])).borders
        .flatMap((line) => [crossing(line[0]), crossing(line.at(-1))]);
      const expected = [0, 1, 2, 3].filter((side) => card.edges[side] === land).flatMap((side) => (land === "H" ? [12.5, 87.5] : [14, 86]).map((at) => `${side} ${at}`));
      assert.deepEqual(found.map(({ side, at }) => `${side} ${at}`).sort(), expected, `${card.edges} ${land}`);
    }
  }
});

test("D57: a road crosses the side of a card in the middle, however the card is turned", () => {
  for (const start of allCards()) for (let turns = 0; turns < 4; turns++) {
    const card = turned(start.edges, turns);
    if (!card.edges.includes("R")) continue;
    const found = plain(Painter.roadLines(card, 7)).flatMap((line) => [crossing(line[0]), crossing(line.at(-1))]).filter((place) => place !== null);
    assert.deepEqual(found.map(({ side }) => side).sort(), [0, 1, 2, 3].filter((side) => card.edges[side] === "R"), card.edges);
    for (const { at } of found) assert.equal(at, 50);
  }
});

test("D58: two cards of the same kind have different borders", () => {
  const card = new Card("LPRP");
  assert.notDeepEqual(plain(Painter.landShape(card, "L", 1)).borders, plain(Painter.landShape(card, "L", 2)).borders);
});

test("D58: a card keeps its own line when it is turned", () => {
  const before = plain(Painter.landShape(new Card("LOMM"), "M", 3)).borders;
  const after = plain(Painter.landShape(turned("LOMM", 1), "M", 3)).borders;
  const quarter = ([x, y]) => [100 - y, x];
  assert.deepEqual(after, before.map((line) => line.map(quarter)));
  const road = plain(Painter.roadLine(new Card("PRPR"), 3));
  assert.deepEqual(plain(Painter.roadLine(turned("PRPR", 2), 3)), road.map(quarter).map(quarter));
});

test("D58: water is the most jagged, then mountains, groves, and city walls", () => {
  const average = (land) => {
    const card = new Card(`${land}PPP`);
    let sum = 0;
    for (let seed = 1; seed <= 60; seed++) sum += lengthOf(plain(Painter.landShape(card, land, seed)).borders[0]);
    return sum / 60;
  };
  const [water, mountain, grove, wall] = [..."LMOC"].map(average);
  assert.ok(water > mountain && mountain > grove && grove > wall, `${water} ${mountain} ${grove} ${wall}`);
});

// Everything that stands on a card, as the page draws it, with the lands of that card and what is drawn after each thing.
function drawn(card, seed) {
  const { painter } = pageWith({});
  painter.seeds.set(card, seed);
  const parts = painter.cardPicture(card).split(/(?=<g data-land=")/).slice(1).map((part) => ({ land: part[14], part }));
  const areas = Object.fromEntries(landsOf(card).map((land) => [land, plain(Painter.landShape(card, land, seed)).area]));
  return parts.flatMap(({ land, part }, i) => part.split('<g class="thing">').slice(1).map((thing) => {
    const [, x, y, size] = /translate\((\S+?),(\S+?)\) scale\((\S+?)\)/.exec(thing).map(Number);
    return { land, feet: [x, y], areas, later: parts.slice(i + 1).map((one) => one.land).filter((one) => one in areas),
      points: cornersOf(thing).map(([right, down]) => [x + right * size, y + down * size]) };
  }));
}
// The corners of the filled shapes of a drawing. The middle of a round part counts with its highest point.
function cornersOf(thing) {
  const found = [];
  for (const [, path] of thing.matchAll(/<path d="([^"]+)" fill="#/g)) {
    let x = 0, y = 0;
    for (const [, letter, rest] of path.matchAll(/([a-z])([^a-z]*)/gi)) {
      const numbers = (rest.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number), relative = letter !== letter.toUpperCase();
      const kind = letter.toUpperCase(), size = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7 }[kind];
      for (let i = 0; size && i < numbers.length; i += size) {
        const before = [x, y], [right, down] = kind === "H" ? [numbers[i], relative ? 0 : y] : kind === "V" ? [relative ? 0 : x, numbers[i]] : numbers.slice(i + size - 2, i + size);
        [x, y] = relative ? [x + right, y + down] : [right, down];
        if (kind === "A") found.push([(before[0] + x) / 2, (before[1] + y) / 2 - numbers[i + 1]]);
        found.push([x, y]);
      }
    }
  }
  return found;
}
function isInside([x, y], area) {
  let inside = false;
  area.forEach(([ax, ay], i) => {
    const [bx, by] = area.at(i - 1);
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}
// Each kind of card in each of its four turns, with 40 different shorelines, and everything that stands on them.
const manyCards = [...new Set(allCards().map(({ edges }) => edges))].flatMap((edges) => [0, 1, 2, 3].flatMap((turns) =>
  Array.from({ length: 40 }, (_, i) => ({ card: turned(edges, turns), seed: i * 7.3 + 5 }))))
  .map((one) => ({ ...one, things: drawn(one.card, one.seed) }));

test("D130: the temple at the end of a road never stands in a lake, a city, a grove or mountains, and nothing covers it", () => {
  let temples = 0;
  for (const { card, seed, things } of manyCards) for (const { land, points, areas, later } of things) {
    if (land !== "R") continue;
    temples++;
    assert.deepEqual(later, [], card.edges);
    for (const [x, y] of points) assert.ok(x > 0 && x < 100 && y > 0 && y < 100, `${card.edges}: the temple is cut off`);
    const wet = Object.keys(areas).filter((other) => points.some((point) => isInside(point, areas[other])));
    assert.deepEqual(wet, [], `${card.edges}, seed ${seed}`);
  }
  assert.ok(temples > 0);
});

test("D131: no house, tree or peak has its foot in another land, and no other land covers it", () => {
  for (const { card, seed, things } of manyCards) for (const { land, feet, points, areas, later } of things) {
    const others = Object.keys(areas).filter((other) => other !== land);
    assert.deepEqual(others.filter((other) => isInside(feet, areas[other])), [], `${land} of ${card.edges}, seed ${seed}`);
    const hidden = points.filter((point) => later.some((other) => other !== land && isInside(point, areas[other])));
    assert.ok(hidden.length <= points.length * 0.05, `${land} of ${card.edges}, seed ${seed}: ${hidden.length} of ${points.length} corners covered`);
  }
});

test("D132: water, walls and trees lie below a road, but a road that ends in a land goes below that land", () => {
  for (const { card, seed } of manyCards) {
    if (!card.edges.includes("R")) continue;
    const { painter } = pageWith({});
    painter.seeds.set(card, seed);
    const order = [...painter.cardPicture(card).matchAll(/data-land="(.)"/g)].map((m) => m[1]);
    const end = card.edges.split("R").length === 2 ? card.edges[(card.edges.indexOf("R") + 2) % 4] : null;
    assert.equal(order.indexOf("R"), "CLOMH".includes(end ?? "-") ? 0 : order.length - 1, card.edges);
  }
});
