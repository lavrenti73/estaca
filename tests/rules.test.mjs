// Tests of the rules of Estaca. Each name starts with the behaviour of docs/design.md that it checks.
// Four letters are the edges of a card, clockwise from the top: C city, L lake, O olive grove, M mountain, P meadow, R road.
import test from "node:test";
import assert from "node:assert/strict";
import { loadRules } from "./load.mjs";

const { Card, Pile, Board, Landscape, Score, Game } = loadRules();

// The rules run in their own world, so lists are copied before they are compared.
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const squares = (places) => places.map(({ row, column }) => `${row},${column}`).sort();

// A map from a starting card and a list of [row, column, edges, player].
function mapOf(start, ...cards) {
  const board = new Board(new Card(start));
  for (const [row, column, edges, player] of cards) {
    assert.ok(board.place(new Card(edges), row, column, player), `${edges} should fit at ${row},${column}`);
  }
  return board;
}

// A pile that gives the cards in a known order.
const pileOf = (...cards) => Object.assign(new Pile(), { cards: cards.reverse() });  // a pile gives its last card first
const gameOf = (start, ...cards) => new Game(pileOf(...cards), new Card(start));
function play(game, row, column) {
  game.choose(row, column);
  game.choose(row, column);
}
const finishedAt = (board, row, column) => Landscape.finishedAt(board, row, column);

// A city of `size` cards in one row. The starting card is the left end, and nobody owns it.
function cityOf(size, lastPlayer) {
  const middle = Array.from({ length: size - 2 }, (_, i) => [0, i + 1, "MCMC", 1]);
  return mapOf("MCMM", ...middle, [0, size - 1, "MMMC", lastPlayer]);
}

test("D1: a new game has 96 cards in a random order", () => {
  const drawAll = () => { const pile = new Pile(); return Array.from({ length: 96 }, () => pile.next().edges); };
  const one = drawAll(), two = drawAll();
  assert.equal(new Pile().left, 96);
  assert.notDeepEqual(one, two);
  const count = {};
  for (const edges of one) count[edges] = (count[edges] ?? 0) + 1;
  assert.deepEqual(count, { // the table "The 96 cards" in docs/design.md
    XXXX: 8,
    PRPR: 2, PPRR: 2, RRRP: 3, PPRP: 4,
    CCPP: 1, LLPP: 1, OOPP: 1, MMPP: 1,
    CPPP: 3, LPPP: 6, OPPP: 10, MPPP: 10, HPPP: 8,
    CPCP: 2, LPLP: 3, OPOP: 4, MPMP: 6,
    CPRP: 4, CCCR: 2, RRCP: 1, RRPC: 1,
    CPLP: 1, OPLP: 2, CPOP: 2, LPMP: 4,
    CCCO: 1, LLLC: 1, LLLM: 1, OOOL: 1,
  });
});

test("D2: the pile gives one card at a time and knows how many are left", () => {
  const pile = new Pile();
  assert.equal(pile.next().edges.length, 4);
  assert.equal(pile.left, 95);
  for (let i = 0; i < 95; i++) pile.next();
  assert.equal(pile.left, 0);
});

test("D3: a quarter turn moves each edge clockwise, and four turns change nothing", () => {
  const card = new Card("CLOM");
  card.turn();
  assert.equal(card.edges, "MCLO");
  card.turn(); card.turn(); card.turn();
  assert.equal(card.edges, "CLOM");
});

test("D4: two cards fit side by side only if the edges that touch show the same land", () => {
  const card = new Card("MCMM"); // the city is on its right edge, side 1
  assert.equal(card.fitsBeside(new Card("MMMC"), 1), true);
  assert.equal(card.fitsBeside(new Card("CMMM"), 1), false);
});

test("D5: a card goes only on an empty square beside a card, where every edge fits", () => {
  const board = mapOf("OCMO");
  assert.equal(board.fits(new Card("MMMC"), 0, 1), true);
  assert.equal(board.fits(new Card("CMMM"), 0, 1), false, "another land");
  assert.equal(board.fits(new Card("OCMO"), 0, 0), false, "on another card");
  assert.equal(board.fits(new Card("MMMC"), 0, 2), false, "away from the map");
  assert.equal(board.place(new Card("CMMM"), 0, 1, 1), false);
  assert.equal(board.cards.length, 1);
});

test("D5: a card between two cards must fit both", () => {
  const board = mapOf("MCMM", [1, 0, "MLMM", 1], [0, 1, "MMMC", 1]);
  assert.equal(board.fits(new Card("MMML"), 1, 1), true);
  assert.equal(board.fits(new Card("OMML"), 1, 1), false);
});

test("D6: the board lists every square where the card fits as it is turned now", () => {
  const board = mapOf("OCMO");
  const card = new Card("MMMM");
  same(squares(board.places(card)), ["1,0"]);
  const olive = new Card("MOOM");
  same(squares(board.places(olive)), ["-1,0", "0,-1", "1,0"]);
  olive.turn();
  assert.equal(olive.edges, "MMOO");
  same(squares(board.places(olive)), ["-1,0", "1,0"]);
});

test("D6: the card left of a mountain fits there (found by the student in the mock-up)", () => {
  const board = mapOf("OCMO", [0, 1, "MCMC", 1], [1, 0, "MMLM", 2], [1, 1, "MLLM", 1]);
  same(squares(board.places(new Card("CMCM"))), ["1,-1"]);
});

test("D7: the map can grow far in all four directions", () => {
  for (const [down, right] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const board = mapOf("MMMM");
    for (let i = 1; i <= 40; i++) assert.ok(board.place(new Card("MMMM"), down * i, right * i, 1));
  }
});

test("D8: the board knows whether a card fits anywhere, in any turn", () => {
  const board = mapOf("OCMO");
  const card = new Card("CMMM");
  assert.equal(board.fitsSomewhere(card), true);
  assert.equal(card.edges, "CMMM", "asking does not turn the card");
  assert.equal(board.fitsSomewhere(new Card("LLLL")), false);
  assert.equal(mapOf("CMMM").fitsSomewhere(new Card("LLLC")), true, "it fits only after three turns");
});

test("D9: the board remembers who placed each card, and nobody owns the starting card", () => {
  const board = mapOf("OCMO", [0, 1, "MMMC", 2]);
  assert.equal(board.at(0, 0).player, 0);
  assert.equal(board.at(0, 1).player, 2);
});

test("D10: a landscape follows the same land from card to card", () => {
  const board = mapOf("MCMM", [0, 1, "MCMC", 1], [0, 2, "MMCC", 2]);
  const city = new Landscape(board, 0, 2, "C");
  assert.equal(city.size, 3);
  assert.equal(city.openEdges, 1);
  const mountain = new Landscape(board, 0, 1, "M");
  assert.equal(mountain.size, 1, "the mountains of the next card are behind the city");
});

test("D10: the same land on two sides of one card is one landscape", () => {
  const city = new Landscape(mapOf("CMCM"), 0, 0, "C");
  assert.equal(city.openEdges, 2);
});

test("D11: a landscape is finished when none of its edges is open", () => {
  const open = mapOf("MCMM", [0, 1, "MCMC", 1]);
  same(finishedAt(open, 0, 1).map((l) => l.land), []);
  const closed = mapOf("MCMM", [0, 1, "MMMC", 1]);
  same(finishedAt(closed, 0, 1).map((l) => l.land), ["C"]);
});

test("D11: a mountain range is finished when it is closed, like every other landscape", () => {
  const board = mapOf("OMOO", [0, 1, "OOOM", 1]);
  same(finishedAt(board, 0, 1).map((l) => [l.land, l.size]), [["M", 2]]);
});

test("D11: a lake around a corner is finished only when the ring is closed", () => {
  const three = [[0, 1, "MMLL", 1], [1, 0, "LLMM", 2]];
  const board = mapOf("MLLM", ...three);
  assert.equal(new Landscape(board, 0, 0, "L").openEdges, 2);
  assert.ok(board.place(new Card("LMML"), 1, 1, 1));
  const [lake] = finishedAt(board, 1, 1).filter((l) => l.land === "L");
  assert.equal(lake.size, 4);
});

test("D12: one card can finish two landscapes and counts once in each", () => {
  const board = mapOf("MCMM", [1, 0, "MMMM", 1], [2, 0, "MMMM", 1], [2, 1, "LMMM", 1]);
  assert.ok(board.place(new Card("MMLC"), 0, 1, 2) === true);
  // The lake edge below 0,1 is open, and 1,1 has mountain on its left, lake above and below.
  assert.ok(board.place(new Card("LMLM"), 1, 1, 1));
  same(finishedAt(board, 1, 1).filter((l) => l.land !== "M").map((l) => [l.land, l.size]), [["L", 3]]);

  const both = mapOf("MCMM", [1, 0, "MMMM", 1], [1, 1, "LMMM", 1], [0, 1, "MMLC", 2]);
  same(finishedAt(both, 0, 1).filter((l) => l.land !== "M").map((l) => [l.land, l.size]).sort(), [["C", 2], ["L", 2]]);
});

test("D13: each player gets points for their own cards: city 2, lake 2, olive grove 3, mountain 1", () => {
  const score = new Score();
  const land = (land, ...owners) => ({ land, owners, size: owners.length });
  // Player 1 has one card, player 2 two. Player 2 placed the last card and gets 2 extra.
  same(score.pointsFor(land("C", 1, 2, 2), 2), [2, 6]);
  same(score.pointsFor(land("L", 1, 2, 2), 2), [2, 6]);
  same(score.pointsFor(land("O", 1, 2, 2), 2), [3, 8]);
  same(score.pointsFor(land("M", 1, 2, 2), 2), [1, 4]);
  same(score.pointsFor(land("C", 0, 1), 1), [4, 0], "nobody owns the starting card");
});

test("D14: the player of the last card gets 2 extra for each landscape it finishes", () => {
  const score = new Score();
  const city = { land: "C", owners: [1, 1], size: 2 }, lake = { land: "L", owners: [1, 1], size: 2 };
  score.add([city, lake], 2);
  same(score.totals, [8, 12]);
});

test("D110: whoever finishes never gets less than the other player, and the 2 extra come on top", () => {
  const score = new Score();
  const grove = (...owners) => ({ land: "O", owners, size: owners.length });
  same(score.pointsFor(grove(1, 1, 2), 2), [6, 8]);
  same(score.pointsFor(grove(1, 1, 2), 1), [8, 3], "nobody is raised who has more already");
  same(score.pointsFor(grove(1, 1, 1, 1, 2), 2), [36, 38], "also in a big one");
  same(score.describe([grove(1, 1, 2)], 2).map(({ raised }) => raised), [true]);
});

test("D15: from four cards every card counts more, but the 2 extra points do not (D549)", () => {
  const score = new Score();
  same(score.pointsFor(finishedAt(cityOf(3, 2), 0, 2).find((l) => l.land === "C"), 2), [2, 4]);
  same(score.pointsFor(finishedAt(cityOf(5, 2), 0, 4).find((l) => l.land === "C"), 2), [18, 20]);
});

test("D549: from four cards every card counts three times, in every land", () => {
  const each = (land, size) => new Score(2).pointsFor({ land, owners: Array(size).fill(1), size }, 1)[0] - 2;
  for (const [land, points] of [["C", 2], ["L", 2], ["O", 3], ["M", 1], ["R", 1], ["H", 3]])
    same([3, 4, 8].map((size) => each(land, size) / size), [points, 3 * points, 3 * points], land);
});

test("D16: the points of all landscapes that one card finishes are added", () => {
  const game = gameOf("MCMM", "MMMM", "LMMM", "MMLC");
  game.reveal(); play(game, 1, 0);  // player 1
  game.reveal(); play(game, 1, 1);  // player 2: the lower half of a lake
  game.reveal(); play(game, 0, 1);  // player 1 finishes the city and the lake
  same(game.score.totals, [2 + 2 + 2 + 2, 2]);
});

test("D17: both players start at 0, and the score remembers what was finished last", () => {
  const score = new Score();
  same(score.totals, [0, 0]);
  score.add([{ land: "O", owners: [1, 2], size: 2 }], 1);
  same(score.totals, [5, 3]);
  same(score.lastFinished, [{ land: "O", size: 2, points: [5, 3], raised: false }]);
  score.add([], 2);
  same(score.lastFinished, []);
});

test("D18: the most points win, and equal points are a draw", () => {
  const score = new Score();
  same(score.winners, [1, 2]);
  score.add([{ land: "C", owners: [2, 2], size: 2 }], 2);
  same(score.winners, [2]);
  score.add([{ land: "O", owners: [1, 1], size: 2 }], 1);
  same(score.winners, [1]);
});

test("D18: a landscape that is still open gives nothing", () => {
  const game = gameOf("MCMM", "MCMC");
  game.reveal(); play(game, 0, 1);
  assert.equal(game.over, true);
  same(game.score.totals, [0, 0]);
});

test("D19: a card is revealed only when no card is in the hand", () => {
  const game = gameOf("MMMM", "MMMM", "OMMM");
  assert.equal(game.hand, null);
  game.reveal();
  game.reveal();
  assert.equal(game.hand.edges, "MMMM");
  assert.equal(game.pile.left, 1);
});

test("D20: after a card is placed it is the other player's turn", () => {
  const game = gameOf("MMMM", "MMMM", "MMMM");
  assert.equal(game.player, 1);
  game.reveal();
  assert.equal(game.player, 1);
  play(game, 0, 1);
  assert.equal(game.player, 2);
  game.reveal(); play(game, 0, 2);
  assert.equal(game.player, 1);
});

test("D21: a card that fits nowhere is passed over, and the player gets one that fits", () => {
  const game = gameOf("MMMM", "CCCC", "LLLL", "MMMM");
  game.reveal();
  assert.equal(game.hand.edges, "MMMM");
  assert.equal(game.player, 1);
});

test("D93: a card that was passed over stays in the pile and comes back as soon as it fits", () => {
  const game = gameOf("MMMM", "CCCC", "MMMC", "MMMM");
  game.reveal();
  assert.equal(game.hand.edges, "MMMC");
  assert.equal(game.pile.left, 2, "the pile drops by one");
  play(game, 1, 0);   // its city edge, on the left, is open now
  game.reveal();
  assert.equal(game.hand.edges, "CCCC", "it kept its place, before MMMM");
  assert.equal(game.pile.left, 1);
});

test("D93: in whole games every revealed card fits, and no card is lost", () => {
  for (let n = 0; n < 20; n++) {
    const game = new Game();
    while (!game.over) {
      const before = game.pile.left;
      game.reveal();
      assert.ok(game.board.fitsSomewhere(game.hand));
      assert.equal(game.pile.left, before - 1);
      while (!game.places.length) game.turn();
      play(game, game.places[0].row, game.places[0].column);
      assert.equal(game.board.cards.length + game.pile.left, 97);
    }
  }
});

test("D94: the game is over at once when none of the cards left fits anywhere", () => {
  const game = gameOf("MMMM", "MMMM", "CCCC", "LLLL");
  assert.equal(game.over, false);
  game.reveal();
  assert.equal(game.over, false, "the card in the hand can still be placed");
  play(game, 0, 1);
  assert.equal(game.over, true);
  assert.equal(game.pile.left, 2);
  game.reveal();
  assert.equal(game.hand, null, "nothing can be revealed any more");
});

test("D22: the game ends when the pile is empty and no card is in the hand", () => {
  const game = gameOf("MMMM", "MMMM");
  game.reveal();
  assert.equal(game.over, false, "the last card is still in the hand");
  play(game, 0, 1);
  assert.equal(game.over, true);
  assert.equal(game.pile.left, 0);
});

test("D23: only the second choice of the same square places the card", () => {
  const game = gameOf("MMMM", "MMMM", "MMMM");
  game.reveal();
  game.choose(0, 1);
  same(game.chosen, { row: 0, column: 1 });
  assert.equal(game.board.cards.length, 1);
  game.choose(1, 0);
  assert.equal(game.board.cards.length, 1, "another square only moves the choice");
  game.choose(5, 5);
  same(game.chosen, { row: 1, column: 0 }, "a square where it does not fit changes nothing");
  game.turn();
  assert.equal(game.chosen, null, "turning cancels the choice");
  game.choose(1, 0);
  game.choose(1, 0);
  assert.equal(game.board.cards.length, 2);
});

test("D36: a new game starts with only the starting card", () => {
  const game = new Game();
  assert.equal(game.board.cards.length, 1);
  assert.equal(game.board.at(0, 0).card.edges, "CRPR");
  assert.equal(game.pile.left, 96);
});

test("D37: a chosen square tells what the card would finish, and nothing counts yet", () => {
  const game = gameOf("MCMM", "MMMC", "MMMM");
  game.reveal();
  same(game.wouldFinish, []);
  game.choose(0, 1);
  same(game.wouldFinish, [{ land: "C", size: 2, points: [4, 0], raised: false }]);
  same(game.score.totals, [0, 0]);
  assert.equal(game.board.cards.length, 1);
});

test("D50: no card has only one land on all its edges (D553), except the strange ones", () => {
  for (const edges of new Pile().cards.filter((one) => one !== "XXXX")) assert.ok(new Set(edges).size > 1, edges);
});

test("D51: a meadow fits only beside a meadow, and a road only beside a road", () => {
  for (const one of "PR") for (const other of "CLOMPR") {
    const left = new Card(`P${one}PP`), right = new Card(`PPP${other}`);
    assert.equal(left.fitsBeside(right, 1), one === other, `${one} beside ${other}`);
  }
});

test("D52: a closed meadow is not finished and gives no points", () => {
  const board = mapOf("CPCC", [0, 1, "CCCP", 1]);
  same(finishedAt(board, 0, 1).map((l) => l.land), []);
  const game = gameOf("CPCC", "CCCP");
  game.reveal(); play(game, 0, 1);
  same(game.score.lastFinished, []);
  same(game.score.totals, [0, 0]);
});

test("D53: a road goes on through its road edges, and a card with one road edge ends it", () => {
  const open = mapOf("PRPP", [0, 1, "PRPR", 1]);
  same(finishedAt(open, 0, 1), []);
  assert.ok(open.place(new Card("CPPR"), 0, 2, 2));
  same(finishedAt(open, 0, 2).map((l) => [l.land, l.size]), [["R", 3]]);
});

test("D53: a road that comes back to its beginning is finished", () => {
  const board = mapOf("PRRP", [0, 1, "PPRR", 1], [1, 0, "RRPP", 2], [1, 1, "RPPR", 1]);
  same(finishedAt(board, 1, 1).map((l) => [l.land, l.size]), [["R", 4]]);
});

test("D55: a road gives 1 point a card, three from five cards, and 2 extra for the last card", () => {
  const score = new Score();
  same(score.pointsFor({ land: "R", owners: [0, 1, 2], size: 3 }, 2), [1, 3]);
  same(score.pointsFor({ land: "R", owners: [1, 1, 1, 2, 2], size: 5 }, 1), [11, 6]);
});

test("D54: in whole games, every finished landscape has at least two cards, except beside a strange land (D1075)", () => {
  let seen = 0;
  for (let n = 0; n < 30; n++) playAtRandom((game) => {
    for (const { land, size } of game.score.lastFinished) {
      assert.ok(size >= 2 || game.board.cards.some(({ card }) => card.isStrange), `${land} with ${size}`);
      assert.notEqual(land, "P");
      seen++;
    }
  });
  assert.ok(seen > 0, "nothing was finished");
});

// Plays one game with random choices, and calls "look" after every card.
function playAtRandom(look) {
  const game = new Game();
  while (!game.over) {
    game.reveal();
    if (!game.hand) continue;
    while (!game.places.length) game.turn();
    const { row, column } = game.places[Math.floor(Math.random() * game.places.length)];
    play(game, row, column);
    look(game);
  }
}

test("a whole game of random choices keeps every rule", () => {
  for (let n = 0; n < 20; n++) {
    const game = new Game();
    let placed = 1;
    while (!game.over) {
      game.reveal();
      if (!game.hand) continue;
      while (!game.places.length) game.turn();
      const { row, column } = game.places[Math.floor(Math.random() * game.places.length)];
      play(game, row, column);
      assert.equal(game.board.cards.length, ++placed);
    }
    for (const { card, row, column } of game.board.cards) {
      const right = game.board.at(row, column + 1), below = game.board.at(row + 1, column);
      const isWild = (other) => card.isStrange || other.card.isStrange;
      if (right && !isWild(right)) assert.equal(card.edges[1], right.card.edges[3]);
      if (below && !isWild(below)) assert.equal(card.edges[2], below.card.edges[0]);
    }
  }
});

// Whether a card of a new pile, turned in some way, shows these lands clockwise. A dot is a side that may be anything.
function hasCardFor(hole) {
  const matches = (edges) => [...hole].every((land, side) => land === "." || land === edges[side]);
  return new Pile().has((card) => [0, 1, 2, 3].some(() => { card.turn(); return matches(card.edges); }));
}
const allLands = [..."CLOMPR"];

test("D127: a card fits between every two lands, beside each other or opposite each other, but not between a road and a lake, a grove or mountains (D554), and mountains only with water (D1078)", () => {
  for (const one of allLands) for (const other of allLands) {
    const needsCoin = [one, other].includes("R") && /[LOM]/.test(one + other);
    const isApart = [one, other].includes("M") && /[CO]/.test(one + other); // here only a strange land helps
    if (needsCoin || isApart) continue;
    assert.ok(hasCardFor(`${one}${other}..`), `${one} beside ${other}`);
    assert.ok(hasCardFor(`${one}.${other}.`), `${one} opposite ${other}`);
  }
});

test("D128: a usual card fits at least 55 of the 216 holes with three sides, and a strange land all of them", () => {
  const holes = allLands.flatMap((a) => allLands.flatMap((b) => allLands.map((c) => `${a}${b}${c}.`)));
  const filled = holes.filter(hasCardFor).length;
  assert.equal(holes.length, 216);
  assert.ok(filled >= 55, `only ${filled}`);
  for (const [above, right, below] of holes) {
    const board = new Board(null);
    board.squares.clear();
    [[0, 1, `PP${above}P`], [1, 2, `PPP${right}`], [2, 1, `${below}PPP`]].forEach(([row, column, edges]) => board.put(new Card(edges), row, column, 1));
    assert.ok(board.fits(new Card("XXXX"), 1, 1));
  }
});
