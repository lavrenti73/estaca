// The labyrinth: its cards, its maze and its points.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile, Score } = loadRules();
const { Painter } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

test("D249: 10 of the 96 cards have a labyrinth", () => {
  const { cards } = new Pile(), count = {};
  assert.equal(cards.length, 96);
  for (const edges of cards.filter((edges) => edges.includes("H"))) count[edges] = (count[edges] ?? 0) + 1;
  assert.deepEqual(count, { HPPP: 8, HPHP: 2 });
});

test("D385: a labyrinth touches one side of a card, or two opposite sides, so it stays small", () => {
  const cards = new Pile().cards.filter((edges) => edges.includes("H"));
  assert.equal(cards.length, 10);
  for (const edges of cards) {
    const sides = [0, 1, 2, 3].filter((i) => edges[i] === "H");
    assert.ok(sides.length === 1 || (sides.length === 2 && sides[1] - sides[0] === 2), edges);
  }
});

test("D250: a labyrinth fits only beside a labyrinth", () => {
  for (const land of "HCLOMPR") assert.equal(new Card("HPPP").fitsBeside(new Card(`PP${land}P`), 0), land === "H", land);
});

test("D251: one can walk from every room of a maze to every other, and through the gates to the next card", () => {
  for (const seed of [5, 12.3, 77, 304.1]) {
    const doors = Painter.doorsOf(seed), reached = new Set(["0,0"]), toVisit = [[0, 0]];
    while (toVisit.length > 0) {
      const [row, column] = toVisit.pop();
      for (const [down, right] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const next = [row + down, column + right];
        if (reached.has(next.join()) || !doors.has([2 * row + down, 2 * column + right].join())) continue;
        reached.add(next.join());
        toVisit.push(next);
      }
    }
    assert.equal(reached.size, 64);
    const outside = Painter.wallsOf(doors).filter(([x, y, right, down]) => (right > 0 && y % 100 === 0) || (down > 0 && x % 100 === 0));
    assert.equal(outside.length, 4 * 6);
    for (const [x, y, right] of outside) assert.ok(![25, 62.5].includes(right > 0 ? x : y), "a gate is closed");
  }
  assert.notDeepEqual([...Painter.doorsOf(5)], [...Painter.doorsOf(12.3)]);
});

test("D253: a labyrinth goes on from card to card", () => {
  const board = new Board(new Card("PPHP"));
  board.put(new Card("HPHP"), 1, 0, 1);
  const open = new Landscape(board, 0, 0, "H");
  same([open.size, open.finished, open.holes.size], [2, false, 1]);
  board.put(new Card("HRPR"), 2, 0, 2);
  same(Landscape.finishedAt(board, 2, 0).map(({ land, size }) => [land, size]), [["H", 3]]);
});

test("D254: it gives 3 points a card, 9 from 5 cards on, and 2 extra for the last card", () => {
  const score = new Score(2), labyrinth = (...owners) => ({ land: "H", owners, size: owners.length });
  same(score.pointsFor(labyrinth(1, 2, 2), 1), [8, 6]);
  same(score.pointsFor(labyrinth(1, 1, 2, 2, 2), 2), [18, 29]);
});

test("D275: How to play has a line for the labyrinth, the Minotaur and Circe, with pictures", () => {
  assert.match(html, /<td>Labyrinth<\/td><td>3 points for each tile<\/td>/);
  for (const [id, words] of [["beast", /Minotaur/], ["circe", /Circe[\s\S]*5 points/]]) {
    assert.match(html.match(new RegExp(`<p id="${id}">[\\s\\S]*?</p>`))[0], words);
    assert.match(html, new RegExp(`querySelector\\("#${id} svg"\\)\\.innerHTML = \\w+`));
  }
});

test("D552: no text of the game says double any more, and all say how often a card counts in a big landscape", () => {
  const text = html.match(/<dialog id="rulebook">[\s\S]*?<\/dialog>/)[0].replace(/<[^>]*>/g, "");
  assert.match(text, /each tile counts three times!/);
  assert.equal(Score.eachCard("R", 5) / Score.eachCard("R", 1), 3);
  assert.match(html, /tiles or more, each tile counts three times\./);
  assert.doesNotMatch(html, /counts? (<b>)?double/);
});

test("D279: the numbers in \"How to play\" are those of the rules", () => {
  const text = html.match(/<dialog id="rulebook">[\s\S]*?<\/dialog>/)[0].replace(/<[^>]*>/g, "");
  const names = { R: "Road", M: "Mountains", C: "City", L: "Lake", O: "Olive grove", H: "Labyrinth" };
  for (const [land, name] of Object.entries(names)) assert.ok(text.includes(`${name}${Score.eachCard(land, 1)} point`), name);
  const big = Number(text.match(/means (\d+) tiles or more/)[1]);
  assert.ok(Score.isBig(big) && !Score.isBig(big - 1));
  assert.equal(Score.finisherGets([3, 3]) - 3, Number(text.match(/You get (\d+) extra/)[1]));
  assert.equal(Game.for(2).coins[0], Number(text.match(/have (\d+) coins/)[1]));
  const score = new Score(2);
  score.reward(1);
  assert.equal(score.totals[0], Number(text.match(/laid the temple gets (\d+) points/)[1]));
});
