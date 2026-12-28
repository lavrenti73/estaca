// Playing alone, the size of the map belongs to the player: a card never changes it, and the map only glides.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage } from "./load.mjs";

const { screen, pageWith, controlsOf, read } = loadPage();
const [Game, Rival, Card] = ["Game", "Rival", "Card"].map(read);
const SIZES = [18, 60, 100, 220];
screen.lessMotion = true; // a glide is at its end at once

// A page of 1000 by 800 on which a card has just been laid. "newest" is where it lies.
function pageAfterCard({ rival = new Rival("Owl"), cardSize = 100, newest = { row: 0, column: 0 }, alone = true } = {}) {
  const game = new Game(undefined, new Card("PPPP"), 2, rival);
  Object.defineProperty(game, "newest", { value: newest });
  const page = pageWith(game), calls = [];
  page.welcomeNewAge = () => {};
  Object.assign(page.view, {
    alone, keepsClear: false, faceToFace: false, middle: { x: 50, y: 50 }, cardSize,
    look: () => calls.push("look"),
    makeRoom: () => calls.push("makes room"),
    showWholeMap: () => calls.push("whole map"),
    freePart() { const top = this.keepsClear ? 64 : 0; return { left: 0, top, width: 1000, height: 800 - top }; },
  });
  return { page, view: page.view, calls };
}
// The edges of a square on the screen, with so many squares around it.
function edgesOf(view, { row, column }, around = 0) {
  const { left, top, width, height } = view.freePart(), size = view.cardSize;
  const x = left + width / 2 + ((column * 100 - view.middle.x) * size) / 100;
  const y = top + height / 2 + ((row * 100 - view.middle.y) * size) / 100;
  return { left: x - around * size, right: x + (1 + around) * size, top: y - around * size, bottom: y + (1 + around) * size };
}

test("D654: alone, no card changes the size, also far away, after \"All\", and at the end of the game", () => {
  for (const cardSize of SIZES)
    for (const newest of [{ row: 0, column: 0 }, { row: 9, column: -12 }])
      for (const over of [false, true]) {
        const { page, view, calls } = pageAfterCard({ cardSize, newest });
        Object.defineProperty(page.game, "over", { value: over });
        page.afterCard();
        assert.equal(view.cardSize, cardSize);
        assert.ok(!calls.includes("whole map") && !calls.includes("makes room"));
      }
});

test("D654: a game of several people makes room as before", () => {
  const { page, view, calls } = pageAfterCard({ rival: null, alone: false });
  page.afterCard();
  assert.deepEqual(calls, ["whole map"]);
  view.faceToFace = true;
  page.afterCard();
  assert.deepEqual(calls, ["whole map", "makes room"]);
});

test("D655: the map stands still while the new card and the squares around it can be seen", () => {
  const { page, view } = pageAfterCard({ newest: { row: 1, column: 2 } });
  const before = edgesOf(view, { row: 0, column: 0 });
  page.afterCard();
  assert.deepEqual(edgesOf(view, { row: 0, column: 0 }), before);
});

test("D655: otherwise it glides, only in the direction that needs it, until all of them can be seen", () => {
  const newest = { row: 0, column: 7 };
  const { page, view } = pageAfterCard({ newest });
  const { top } = edgesOf(view, newest);
  page.afterCard();
  const now = edgesOf(view, newest, 1);
  assert.ok(now.left >= 0 && now.right <= 1000, `from ${now.left} to ${now.right}`);
  assert.equal(edgesOf(view, newest).top, top);
  assert.ok(view.middle.x < 750, "not further than needed");
});

test("D655: the new card and the squares around it are not at the height of the computer's plate", () => {
  const newest = { row: -5, column: 3 };
  const { page, view } = pageAfterCard({ newest });
  page.afterCard();
  assert.ok(edgesOf(view, newest, 1).top >= 64);
});

test("D655: on a phone the glide also leaves the room of the button \"All\" free", () => {
  const newest = { row: 6, column: 0 };
  const { page, view } = pageAfterCard({ newest, alone: false });
  page.afterCard();
  assert.ok(edgesOf(view, newest, 1).bottom <= 740);
});

test("D655: the map glides to the square of the rival before it lays its card", async () => {
  const said = [], move = { row: 2, column: 3 };
  const game = { isAlone: true, rival: { name: "Owl", think: () => null }, reveal: () => said.push("reveals"), hand: {}, prepare() {}, choose() {} };
  const page = { game, draw() {}, view: { showAround: (square) => said.push(square), bringIntoView: () => said.push("jumps") } };
  const controls = controlsOf(page);
  controls.letThink = async () => move;
  controls.choose = async () => said.push("lays");
  await controls.layRivalsCard(game, async () => true);
  assert.deepEqual(said, ["reveals", move, "lays"]);
});

test("D656: alone, a new game begins with cards of at most 110 pixels and two more free squares", () => {
  const firstSize = (rival, width, height) => {
    const { view } = pageAfterCard({ rival });
    view.room = () => ({ width, height });
    view.fitWholeMap(56);
    return view.cardSize;
  };
  assert.equal(firstSize(new Rival("Fox"), 1000, 800), 110);
  assert.equal(firstSize(new Rival("Fox"), 390, 700), 78);
  assert.equal(firstSize(null, 1000, 800), 150);
  assert.equal(firstSize(null, 390, 700), 130);
});
