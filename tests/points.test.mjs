// The points on the cards, and bars that keep their size.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPageClass, loadRules } from "./load.mjs";

const { Game, Score, Landscape } = loadRules();
const Page = loadPageClass();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

// A finished landscape in one row: one card for each owner.
const placed = (owners) => owners.map((player, column) => ({ row: 0, column, player }));
const land = (name, cards) => ({ land: name, cards: new Set(cards), owners: cards.map(({ player }) => player), size: cards.length });
const shown = (list) => list.map(({ column, player, points, extra }) => [column, player, points, extra]);

test("D174: each card shows its own points, and the last card the 2 extra", () => {
  const cards = placed([1, 2, 2]);
  same(shown(new Score(2).perCard([land("L", cards)], cards[2])), [[0, 1, 2, 0], [1, 2, 2, 0], [2, 2, 2, 2]]);
});

test("D174: what raises the finisher is in the extra number", () => {
  const cards = placed([1, 1, 1, 2]);
  same(shown(new Score(2).perCard([land("O", cards)], cards[3])).at(-1), [3, 2, 3, 8]);  // 9 for player 1, so 9 + 2 = 3 + 8
});

test("D174: a card in two finished landscapes gives one sum, and big ones count double", () => {
  const cards = placed([1, 2, 1, 2, 1, 2]);
  const list = new Score(2).perCard([land("R", cards.slice(0, 5)), land("C", cards.slice(4))], cards[4]);
  assert.equal(list.length, 6);
  same(shown(list)[4], [4, 1, 4, 4]);
});

test("D174: the starting card shows nothing", () => {
  const cards = placed([0, 1]);
  same(shown(new Score(3).perCard([land("C", cards)], cards[1])), [[1, 1, 2, 2]]);
});

test("D174: the last card shows the extra also when the ferryman finished something beside it", () => {
  const cards = placed([1, 2]);
  same(shown(new Score(2).perCard([land("L", cards.slice(0, 1))], cards[1])), [[0, 1, 2, 0], [1, 2, 0, 4]]);
});

test("D174: nothing finished, nothing shown", () => {
  same(new Score(2).perCard([], placed([1])[0]), []);
});

for (const players of [2, 3, 4]) {
  test(`D174: in games of ${players} the numbers on the cards are together what the scores went up by, also before the card is laid`, () => {
    let finishedSomething = 0;
    for (let round = 0; round < 5; round++) {
      const game = Game.for(players);
      while (!game.over) {
        game.reveal();
        if (game.canPay) game.takeCoin();
        let turns = 0;
        while (game.places.length + game.coinPlaces.length === 0 && turns++ < 4) game.turn();
        const { row, column } = game.coinPlaces[0] ?? game.places[0];
        const before = [...game.score.totals];
        game.choose(row, column);
        const promised = game.wouldGive;
        game.choose(row, column);
        const { newest, board, score } = game;
        const list = score.perCard(Landscape.finishedAt(board, newest.row, newest.column, newest.crossing), board.at(newest.row, newest.column));
        same(shown(promised), JSON.parse(JSON.stringify(shown(list))));
        same(before.map((_, i) => sum(list.filter(({ player }) => player === i + 1).map(({ points, extra }) => points + extra))), JSON.parse(JSON.stringify(score.totals.map((total, i) => total - before[i] - (score.lastReward?.player === i + 1 ? 5 : 0)))));
        finishedSomething += list.length > 0;
      }
    }
    assert.ok(finishedSomething > 20);
  });
}

test("D170: all bars around the table have one length, on every screen", () => {
  for (const [width, height] of [[1180, 690], [1024, 620], [744, 1040], [1366, 950]]) for (const players of [3, 4]) {
    const lengths = new Set(Page.seatsFor({ width, height }, players).map(({ long }) => long));
    assert.equal(lengths.size, 1);
    assert.ok([...lengths][0] <= 680);
  }
});

test("D277: the points on a card are small, and those of the finisher do not cover each other", () => {
  const page = Object.assign(Object.create(Page.prototype), { table: false, faceToFace: false });
  const both = page.pointsPicture({ row: 0, column: 0, player: 1, points: 4, extra: 8 }, false);
  const signs = [...both.matchAll(/translate\(0,(-?[\d.]+)\) scale\(([\d.]+)\)/g)].map(([, y, size]) => [Number(y), Number(size)]);
  assert.equal(signs.length, 2);
  for (const [, size] of signs) assert.ok(72 * size <= 50, `${72 * size} wide on a card of 100`);
  const [[above, size], [below]] = signs;
  assert.ok(below - above >= 40 * size + 2);
});
