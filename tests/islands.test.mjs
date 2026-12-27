// Step 48: in Mayhem the gods can cut the map into pieces. Nobody who walks may be caught on an island.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Coast, Minotaur, Scourges } = loadRules();
const { ScourgeScene } = loadPage();
const same = (actual, expected, why) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected, why);

// Plain cards on these squares.
function boardWith(...squares) {
  const board = new Board(new Card("PPPP"));
  board.remove(0, 0);
  for (const [row, column] of squares) board.put(new Card("PPPP"), row, column, 1);
  return board;
}
const LAND = [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4]];
const ISLAND = [[0, 0], [0, 1]]; // above the land, so his way would begin here
function talosOn(square, heel) {
  const scourges = new Scourges();
  Object.assign(scourges, { out: "talos", place: square, heel });
  return scourges;
}

test("D726: the way of Talos goes around the largest piece, also when an island lies above it", () => {
  same(Coast.around(boardWith(...ISLAND, ...LAND)).every(({ row }) => row === 4), true);
  same(Coast.around(boardWith(...LAND)).length, 12, "a map in one piece has the same way as before");
  same(Coast.largestPiece(boardWith([0, 0], [1, 1], [2, 2], [9, 9], [9, 10])).length, 3, "cards that touch at a corner hold together");
});

test("D726: from an island he wades to the nearest coast of the largest piece, and marches on there", () => {
  const board = boardWith(...ISLAND, ...LAND), scourges = talosOn({ row: 0, column: 0 }, { row: -1, column: 0 });
  scourges.march(board, [], ["PPPP"]);
  same(scourges.place.row, 4);
  const { way } = scourges.story;
  same(way[0], { row: 0, column: 0, heel: { row: -1, column: 0 } }, "one sees where he comes from");
  assert.ok(way.slice(1).every(({ row }) => row === 4));
  for (let i = 0; i < 20; i++) {
    scourges.march(board, [], ["PPPP"]);
    same([scourges.place.row, scourges.story.way[0].row], [4, 4], "he never goes back");
  }
});

test("D726: he also leaves when the gods have broken the card below his feet, and stays on his way when nothing is broken", () => {
  const broken = talosOn({ row: 3, column: 0 }, { row: 2, column: 0 });
  broken.march(boardWith(...LAND), [], ["PPPP"]);
  same([broken.place.row, broken.story.way[0].row], [4, 3]);
  const usual = talosOn({ row: 4, column: 0 }, { row: 3, column: 0 });
  usual.march(boardWith(...LAND), [], ["PPPP"]);
  same(usual.story.way[0], { row: 4, column: 0, side: 0, heel: { row: 3, column: 0 } });
});

test("D727: the picture of his march begins on the island", () => {
  const board = boardWith(...ISLAND, ...LAND), scourges = talosOn({ row: 0, column: 0 }, { row: -1, column: 0 });
  scourges.march(board, [], ["PPPP"]);
  const { x, y } = ScourgeScene.standsAt(scourges.story.way[0]);
  assert.ok(x > 0 && x < 100 && y > 0 && y < 100, `${x}, ${y}`);
});

test("D728: the Minotaur, Medusa and Circe leap from an island to the nearest card on the other side", () => {
  const board = boardWith(...ISLAND, ...LAND);
  same(Minotaur.nextStep(board, { row: 0, column: 1 }, { row: 4, column: 4 }), { row: 4, column: 1 });
});
