// Step 47: a balloon, not a bridge, takes a road over a card with a small temple. And no god breaks more than 3 tiles.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Landscape } = loadRules();
const { Painter, pageWith, read } = loadPage();
const TEMPLE = "PPRP";

// A road from the left over the card with the temple to the right. Below, the own road of the temple goes on.
function crossedTemple() {
  const game = new Game(undefined, new Card("PRPP"), 2);
  const { board } = game;
  const crossing = board.crossingAt(new Card(TEMPLE), 0, 1);
  board.lay(new Card(TEMPLE), { row: 0, column: 1 }, 1, crossing);
  board.put(new Card("PPPR"), 0, 2, 1);
  board.put(new Card("RPPP"), 1, 1, 2);
  return { game, board, temple: board.at(0, 1) };
}

test("D713: over a small temple the coin brings a balloon, however the card is turned", () => {
  for (const card of Card.inEachTurn(TEMPLE)) {
    const way = (card.edges.indexOf("R") + 1) % 4;
    for (const ferry of [way, (way + 2) % 4]) {
      const crossed = Object.assign(card.copy(), { ferry });
      assert.deepEqual([crossed.hasBalloon, crossed.hasBridge, crossed.hasBoat], [true, false, false], card.edges);
    }
    assert.equal(card.hasBalloon, false, "nobody paid");
  }
  for (const edges of ["CPRP", "RPRP", "MPRP"]) assert.equal(Object.assign(new Card(edges), { ferry: 1 }).hasBridge, true, edges);
});

test("D713: the two roads stay two roads, as with a bridge", () => {
  const { board, temple } = crossedTemple();
  const roads = Landscape.all(board).filter(({ land }) => land === "R");
  assert.equal(roads.length, 2);
  assert.deepEqual([...roads].map(({ size, finished }) => `${size} ${finished}`).sort(), ["2 true", "3 true"]);
  assert.equal(temple.card.partsOf("R").length, 2);
  assert.equal(temple.card.canGrowTemple, true, "the temple is still there and can grow");
});

test("D714: the picture has landing stages, the temple and a balloon, but no bridge and no guard", () => {
  const { game, temple } = crossedTemple();
  const { painter } = pageWith(game);
  const picture = painter.cardPicture(temple.card);
  assert.ok(picture.includes(Painter.landings(temple.card)));
  assert.ok(picture.includes('class="thing"'));
  assert.ok(!picture.includes(Painter.bridgePicture(temple.card)));
  const guard = read("GUARD");
  assert.ok(painter.pictureAcross(new Card("RPRP"), 3).includes(guard), "a bridge shows its guard");
  assert.ok(!painter.pictureAcross(new Card(TEMPLE), 3).includes(guard));
});

test("D714: who crosses waits for the balloon, and who walks to the temple does not", () => {
  const { game, temple } = crossedTemple();
  const page = pageWith(game);
  page.life.flights = new Map();
  const line = (onBridge, side) => page.life.lineTo({ placed: temple, onBridge }, side);
  const from = (points) => points.reduce((all, point, i) => [...all, { ...point, far: i ? all[i - 1].far + Math.hypot(point.x - points[i - 1].x, point.y - points[i - 1].y) : 0 }], []);
  const across = from(line(true, 1));
  const own = from(line(false, 2));
  const places = (route) => Array.from({ length: Math.floor(route.at(-1).far) }, (_, i) => i + 0.5);
  assert.ok(places(across).some((far) => page.life.onWater(across, far)), "the way across goes through the air");
  assert.ok(places(own).every((far) => !page.life.onWater(own, far)), "the way to the temple stays on the ground");
  assert.ok(own.some(({ y }) => y > 90) && own.every(({ x }) => Math.abs(x - 150) < 12), "it goes from the edge below to the temple");
  assert.ok(places(across).every((far) => page.life.mustWait(across, far, 1) === false), "no guard");
  assert.ok(places(own).every((far) => !page.life.isBelow(own, far)));
});

test("D714: over a great temple the balloon and who rides in it are drawn after the building", () => {
  const order = ["buildingsPicture()", 'id="aloft"', '"boat balloon"'].map((part) => html.lastIndexOf(part));
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], String(order));
  assert.match(html, /balloon \? "aloft" : "above"/);
});

test("D660: whatever happens, no god breaks more than 3 tiles", () => {
  const { Wrath } = loadRules();
  let seen = 0;
  for (let i = 0; i < 40; i++) {
    const game = new Game(undefined, new Card("LLPP"), 2);
    for (let row = -3; row <= 3; row++) for (let column = -3; column <= 3; column++)
      if (!game.board.at(row, column)) game.board.put(new Card(["LLPP", "OOPP", "PPPP", "CCPP"][(row * 3 + column + 21 + i) % 4]), row, column, 1 + (column & 1));
    game.wrath = new Wrath();
    game.newest = { row: 9, column: 9 };
    const blow = game.wrath.strike(game);
    if (blow) seen++;
    assert.ok((blow?.tiles.length ?? 0) <= 3, blow?.kind);
  }
  assert.ok(seen > 20);
});
