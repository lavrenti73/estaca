// Step 59: in the evening the map shows what Medusa, Scylla or Talos kept back, at each thing that did not pay.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Painter, Signs, pageWith, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);

// Both players have a tile in a trade road, player 1 a theatre at its end, and player 2 a ship.
function gameWith(out, place) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), new Card("PRPC"), 2, null, true);
  game.board.put(new Card("PRPR"), 0, 1, 1);
  game.board.put(new Card("PRPR"), 0, 2, 2);
  game.board.put(new Card("PCPR"), 0, 3, 2);
  game.board.put(new Card("PLPL", "ship"), 5, 5, 2);
  const { civilisation } = game;
  while (civilisation.ages.age < 3) civilisation.ages.addBuilding();
  Object.assign(civilisation.scourges, { awaited: [], out, place });
  const cards = game.board.cards.filter(({ row }) => row === 0);
  civilisation.roads = [{ cards: new Set(cards), owners: [1, 2] }];
  civilisation.addSite("C", new Set([cards.at(-1)]), [1]);
  civilisation.sites[0].building = { kind: "theatre", player: 1 };
  civilisation.newShips = [{ player: 2, row: 5, column: 5 }];
  return game;
}
const AT_ROAD = { row: 0, column: 1 }, FAR = { row: 9, column: 9 };
const pictureOf = (game, cardSize = 100) => {
  const page = pageWith(game), { civilisation } = game;
  page.view.cardSize = cardSize;
  return page.painter.keptPicture(civilisation.withheldToday(), civilisation.payToday());
};
const count = (picture, part) => picture.split(part).length - 1;

test("D915: what is kept back knows its road or its ship", () => {
  const { civilisation } = gameWith("medusa", AT_ROAD), [road] = civilisation.roads;
  const kept = civilisation.withheldToday();
  same(kept.map(({ player, row, column, points, by }) => [player, row, column, points, by]), [[1, 0, 1, 2, "medusa"], [2, 0, 2, 2, "medusa"]]);
  assert.ok(kept.every(({ cards }) => cards === road.cards));
  same(gameWith("scylla", FAR).civilisation.withheldToday().map(({ row, column, isShip }) => [row, column, isShip]), [[5, 5, true]]);
});

test("D915: for a road that still pays 1, only the missing 1 is kept back", () => {
  const { civilisation } = gameWith("medusa", FAR);
  civilisation.roads[0].cards = new Set([...civilisation.roads[0].cards].slice(0, 3));
  civilisation.sites[0].cards.add([...civilisation.roads[0].cards].at(-1)); // the city touches the road,
  civilisation.scourges.turnsToStone = ({ building }) => Boolean(building); // and only the theatre is stone
  same(civilisation.withheldToday().map(({ player, points }) => [player, points]), [[1, 1], [2, 1], [1, 1]]); // the last one is the 1 of the theatre itself
});

test("D916: each thing shows its points, crossed out, with the head of the monster, and a stopped road has a grey line", () => {
  const picture = pictureOf(gameWith("medusa", AT_ROAD));
  same([count(picture, `class="keptBack"`), count(picture, ">+2</text>"), count(picture, `stroke="#c22a1e"`)], [2, 2, 2]);
  assert.match(picture, /#77787a/);
  const ship = pictureOf(gameWith("scylla", FAR));
  same([count(ship, `class="keptBack"`), count(ship, ">+1</text>")], [1, 1]);
  assert.doesNotMatch(ship, /#77787a/); // the road pays
});

test("D917: the signs get larger on a small map, and none covers another", () => {
  const spots = (picture) => [...picture.matchAll(/<g transform="translate\((-?[\d.]+),(-?[\d.]+)\) rotate\(0\)" pointer-events="none"><g class="points"><g transform="scale\(([\d.]+)\)">/g)].map(([, ...all]) => all.map(Number));
  const [near, small] = [100, 40].map((cardSize) => spots(pictureOf(gameWith("medusa", AT_ROAD), cardSize)));
  same([near, small].map((all) => all.map(([, , size]) => size)), [[1, 1], [2.5, 2.5]]);
  const box = { x: 0, y: 0, wide: 10, high: 10 }, boxes = [];
  for (let i = 0; i < 10; i++) boxes.push(Painter.freeBox(box, boxes)); // ten at the same place
  same(boxes[0], box);
  for (const one of boxes) for (const other of boxes) if (one !== other) assert.ok(Math.abs(one.x - other.x) >= 10 || Math.abs(one.y - other.y) >= 10);
});

test("D918: the signs stay when the next tile comes, and go when the plate counts", () => {
  const game = gameWith("medusa", AT_ROAD), page = pageWith(game), drawn = [];
  page.painter.keptPicture = (withheld) => `${withheld.length} signs`;
  page.moving = false;
  let shown = "";
  screen.elements.map = { querySelector: () => ({ remove: () => (shown = "") }), insertAdjacentHTML: (_, picture) => (shown = picture) };
  page.signs.drawPlates = () => {};
  const { civilisation } = game;
  page.signs.payday = { stage: "waits", part: 0, ...Signs.totalsOf([], [], 2, civilisation.withheldToday()), back: { isOut: false, withheld: civilisation.withheldToday(), paid: [] } };
  const show = () => { page.signs.showKept(); drawn.push(shown.match(/\d signs/)?.[0] ?? ""); };
  show(); // before the sunset is over
  page.signs.payday.back.isOut = true;
  show();
  civilisation.withheld = []; // the next tile
  show();
  page.signs.countIn(performance.now());
  drawn.push(shown);
  same(drawn, ["", "2 signs", "2 signs", ""]);
  page.signs.clear();
  delete screen.elements.map;
});
