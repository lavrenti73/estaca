// The ferryman: where a coin helps, who pays, what he closes and opens, and the people who ride with him.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPageClass, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile, Score } = loadRules();
const Page = loadPageClass();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// A pile that gives these cards, one after the other.
function pileOf(...edges) {
  const pile = new Pile();
  pile.cards = edges.toReversed();
  return pile;
}
const gameWith = (start, cards, players = 2) => new Game(pileOf(...cards), new Card(start), players);
// The road of the first card leaves to the right. The second card has a lake there, and a meadow behind it.
const roadThenLake = (players) => gameWith("PRPP", ["PPPL", "PRPR", "PRPR", "PPPR"], players);
function lay(game, row, column) {
  game.choose(row, column);
  game.choose(row, column);
}
function payAt(game, row, column) {
  game.reveal();
  game.takeCoin();
  lay(game, row, column);
}

test("D148: everybody has 3 coins, and only a gold square costs one", () => {
  for (const players of [2, 3, 4]) same(roadThenLake(players).coins, Array(players).fill(3));
  const game = roadThenLake(3);
  payAt(game, 0, 1);
  same(game.coins, [2, 3, 3]);
  game.reveal();
  game.takeCoin();
  lay(game, 0, 2);          // the road goes on, without a coin
  same(game.coins, [2, 3, 3]);
});

test("D148: without coins nobody can pay", () => {
  const game = roadThenLake();
  game.coins[0] = 0;
  game.reveal();
  assert.equal(game.canPay, false);
  game.takeCoin();
  lay(game, 0, 1);
  assert.equal(game.board.at(0, 1), undefined);
});

test("D149: he crosses only a card without a road, towards a meadow where no card lies", () => {
  const crossing = (edges, more = []) => {
    const board = new Board(new Card("PRPP"));
    for (const [row, column, other] of more) board.put(new Card(other), row, column, 1);
    return board.crossingAt(new Card(edges), 0, 1);
  };
  same(crossing("PPPL"), { row: 0, column: 1, side: 3 });
  for (const land of "CLOMP") assert.ok(crossing("CPC" + land), land);
  assert.equal(crossing("PCPL"), null, "a city lies opposite");
  assert.equal(crossing("RPPL"), null, "the card has a road");
  assert.equal(crossing("PPPR"), null, "a road needs no coin");
  assert.equal(crossing("PPPL", [[0, 2, "PPPP"]]), null, "a card lies on the other side");
});

test("D150: it works both ways round, and all other sides must fit", () => {
  const board = new Board(new Card("CPPL"));
  same(board.crossingAt(new Card("PRPP"), 0, -1), { row: 0, column: 0, side: 3 });
  assert.equal(board.crossingAt(new Card("RPPP"), 0, -1), null, "a meadow does not fit a lake");
  board.put(new Card("OPPP"), -1, -1, 1);
  assert.equal(board.crossingAt(new Card("LRPP"), 0, -1), null, "the lake does not fit the meadow above");
  assert.ok(board.crossingAt(new Card("PRPP"), 0, -1));
  same(board.coinPlaces(new Card("PRPP")).filter(({ row }) => row === 0), [{ row: 0, column: -1 }]);
});

test("D151: a card is crossed only once", () => {
  const board = new Board(new Card("LPPL"));
  board.layAcross(new Card("PRPP"), 0, -1, 1);
  assert.equal(board.at(0, 0).card.ferry, 3);
  assert.equal(board.crossingAt(new Card("PPRP"), -1, 0), null);
});

test("D152: on the far side only a road fits, and needs no coin", () => {
  const game = roadThenLake();
  payAt(game, 0, 1);
  assert.equal(game.board.fits(new Card("PRPR"), 0, 2), true);
  assert.equal(game.board.fits(new Card("PPPP"), 0, 2), false);
  assert.ok(game.board.crossingAt(new Card("PPPC"), 0, 2), "a second ferryman may go on from there");
});

test("D153: the road goes on across the card, which counts for its owner", () => {
  const game = roadThenLake();
  payAt(game, 0, 1);
  const road = new Landscape(game.board, 0, 0, "R");
  assert.equal(road.size, 2);
  assert.equal(road.finished, false);
  game.board.put(new Card("PPPR"), 0, 2, 2);
  const whole = new Landscape(game.board, 0, 2, "R");
  assert.equal(whole.finished, true);
  same(whole.owners.toSorted(), [0, 1, 2]);
  same(Landscape.finishedAt(game.board, 0, 2).map(({ land, size }) => [land, size]), [["R", 3]]);
});

test("D154: the landing stage closes the lake, also when the lake lay there first", () => {
  const board = new Board(new Card("PPPL"));
  board.put(new Card("LLPP"), 0, -1, 1);   // the lake goes on, and is open at its top
  assert.equal(new Landscape(board, 0, 0, "L").finished, false);
  const crossing = board.crossingAt(new Card("PPRP"), -1, -1);
  assert.equal(crossing.side, 0);
  board.layAcross(new Card("PPRP"), -1, -1, 2);
  same(Landscape.finishedAt(board, -1, -1, crossing).map(({ land, size }) => [land, size]), [["L", 2]]);
  assert.equal(new Landscape(board, -1, -1, "R").cards.size, 2);
});

test("D154: a landscape that both cards finish is counted once", () => {
  // The new road card has a lake below, and the lake goes around to the card that the ferryman crosses.
  const board = new Board(new Card("PPLL"));
  board.put(new Card("LPPL"), 1, 0, 0);
  board.put(new Card("LLPP"), 1, -1, 0);
  const crossing = board.crossingAt(new Card("PRLP"), 0, -1);
  same(crossing, { row: 0, column: 0, side: 3 });
  board.layAcross(new Card("PRLP"), 0, -1, 1);
  same(Landscape.finishedAt(board, 0, -1, crossing).map(({ land, size }) => [land, size]), [["L", 4]]);
});

test("D155: a coin can be taken when one of the four turns allows it, and put back", () => {
  const game = gameWith("PRPP", ["LPPP"]);
  game.reveal();
  assert.equal(game.coinPlaces.length, 0);
  assert.equal(game.canPay, true);
  game.takeCoin();
  assert.equal(game.coinTaken, true);
  while (game.coinPlaces.length === 0) game.turn();
  assert.equal(game.coinTaken, true, "it stays in the hand while the card turns");
  game.choose(0, 1);
  assert.ok(game.chosen);
  game.takeCoin();
  assert.equal(game.coinTaken, false);
  assert.equal(game.chosen, null);
  same(game.coins, [3, 3]);
});

test("D155: no coin lights up where it does not help, or before a card is revealed", () => {
  const game = gameWith("CRCC", ["CRCR"]);
  assert.equal(game.canPay, false);
  game.reveal();
  assert.equal(game.canPay, false);
});

test("D156: the first choice only shows the ferryman, the second one pays", () => {
  const game = roadThenLake();
  game.reveal();
  game.choose(0, 1);
  assert.equal(game.chosen, null, "without a coin the square is not marked");
  game.takeCoin();
  game.choose(0, 1);
  same(game.chosen, { row: 0, column: 1 });
  same(game.wouldFinish.map(({ land, size, points }) => [land, size, points]), [["L", 1, [4, 0]]]);
  assert.equal(game.board.at(0, 1), undefined, "nothing is laid yet");
  assert.equal(game.hand.ferry, undefined);
  same(game.coins, [3, 3]);
  game.choose(0, 1);
  assert.equal(game.board.at(0, 1).card.ferry, 3);
  same(game.coins, [2, 3]);
  same(game.score.totals, [4, 0]);
  assert.equal(game.coinTaken, false);
  assert.equal(game.player, 2);
});

test("D156: looking at a square leaves no trace on the card that lies there", () => {
  const game = gameWith("CPPL", ["PRPP"]);
  game.reveal();
  game.takeCoin();
  game.choose(0, -1);
  assert.equal(game.wouldFinish.length, 1);
  assert.equal(game.board.at(0, 0).card.ferry, undefined);
});

test("D157: a card that fits only with a coin is not revealed", () => {
  const game = gameWith("RRRR", ["LPPL", "PRPR"]);
  game.reveal();
  assert.equal(game.hand.edges, "PRPR");
  const last = gameWith("RRRR", ["LPPL"]);
  assert.equal(last.over, true);
});

// Plays a game by chance, and pays whenever it is possible.
function playWithCoins(players, look) {
  const game = Game.for(players), any = (list) => list[Math.floor(Math.random() * list.length)];
  while (!game.over) {
    game.reveal();
    if (game.canPay && !game.coinTaken) game.takeCoin();
    const squares = () => game.coinPlaces.length > 0 ? game.coinPlaces : game.coinTaken ? [] : game.places;
    for (let turns = 0; turns < 8 && squares().length === 0; turns++) game.turn();
    const { row, column } = any(squares());
    lay(game, row, column);
    look(game);
  }
  return game;
}
const crossed = (board) => board.cards.filter(({ card }) => card.ferry !== undefined);

test("D148: in whole games as many cards are crossed as coins are paid, and every road stays whole", () => {
  for (const players of [2, 3, 4]) for (let n = 0; n < 8; n++) {
    const game = playWithCoins(players, ({ board }) => {
      for (const { card, row, column } of crossed(board)) {
        if (card.edges.includes("R")) assert.equal(card.edges[card.ferry], "P", "a card with a road has a bridge, from meadow to meadow");
        assert.equal(card.edges[(card.ferry + 2) % 4], "P");
        const next = [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([down, right]) => board.at(row + down, column + right));
        assert.ok(next[card.ferry].card.sidesOf("R").includes((card.ferry + 2) % 4), "a road comes to the ferryman");
        const after = next[(card.ferry + 2) % 4];
        assert.ok(!after || after.card.sidesOf("R").includes(card.ferry), "a road goes on from there");
      }
    });
    assert.equal(crossed(game.board).length, players * 3 - game.coins.reduce((sum, left) => sum + left, 0));
    assert.ok(game.coins.every((left) => left >= 0));
  }
});

// A page without a screen: enough to let people walk.
function pageWith(board) {
  const page = Object.create(Page.prototype);
  return Object.assign(page, { game: { board }, seeds: new Map(), living: [], fallers: [], effects: [], hired: 0, moving: true, touched: null, time: 0 });
}
function longCrossing() {
  const board = new Board(new Card("PRPR"));
  board.layAcross(new Card("CPPL"), 0, 1, 1);
  board.put(new Card("PRPR"), 0, 2, 1);
  board.put(new Card("PPPR"), 0, 3, 1);
  board.put(new Card("PRPP"), 0, -1, 1);
  return board;
}

test("D161: no house, tree or peak stands in the water of the ferryman", () => {
  for (const edges of ["CLLP", "OLLP", "CMPP", "MOPP", "COPP", "LCPP", "CMOP", "LMPP", "CCCP", "LLLP", "OOOP", "CPCP", "LPLP", "OPOP", "LPPO", "CPLO"]) for (let turns = 0; turns < 4; turns++) {
    const card = new Card(edges);
    for (let i = 0; i < turns; i++) card.turn();
    for (let side = 0; side < 4; side++) {
      if (card.edges[(side + 2) % 4] !== "P") continue;
      card.ferry = side;
      if (card.hasBalloon) continue;  // it flies over the peaks
      for (let seed = 1; seed < 20; seed++) for (const land of card.lands) if (land !== "R")
        for (const [x, y] of Page.landShape(card, land, seed * 7.3).places.filter((place) => Page.isDry(card, place)))
          assert.ok(Math.abs((side % 2 === 0 ? x : y) - 50) >= 20, `${card.edges} from ${side}: ${land} at ${x}, ${y}`);
    }
  }
});

test("D164: nobody walks on the water: they wait, and ride with the boat", () => {
  const board = longCrossing(), page = pageWith(board), placed = board.at(0, 1);
  const people = page.walkersOn(new Landscape(board, 0, 0, "R"));
  page.living = people;
  let rides = 0, waits = 0;
  for (let i = 0; i < 30 * 200; i++) {
    page.time += 1 / 30;
    for (const one of people) {
      const before = one.far;
      page.stepWalker(one, 1 / 30);
      const { x } = Page.placeOn(one.route, one.far);
      const at = x - 100, now = Page.boatAt(placed, page.time).at;
      if (at > 24 && at < 76) {
        rides++;
        assert.ok(Math.abs(at - now) < 2.5, `at ${at}, and the boat at ${now}`);
      } else if (one.far === before) waits++;
    }
  }
  assert.ok(rides > 200, `${rides} rides`);
  assert.ok(waits > 0);
});

test("D164: the boat takes everybody who waits, again and again", () => {
  const board = longCrossing(), page = pageWith(board), people = page.walkersOn(new Landscape(board, 0, 0, "R"));
  page.living = people;
  const still = people.map(() => 0), way = people.map(() => 0);
  for (let i = 0; i < 30 * 900; i++) {
    page.time += 1 / 30;
    people.forEach((one, k) => {
      const before = one.far;
      page.stepWalker(one, 1 / 30);
      way[k] += Math.abs(Page.shortWay(before, one.far, one.route.at(-1).far));
      still[k] = one.far === before ? still[k] + 1 / 30 : 0;
      assert.ok(still[k] < 25, `somebody stands still for ${still[k]} seconds`);
    });
  }
  assert.ok(way.every((far) => far > 4 * 1000), `they went ${way}`);
});

test("D164: who is on the boat when something is finished or touched stays on it", () => {
  const board = longCrossing(), page = pageWith(board), placed = board.at(0, 1);
  const people = page.walkersOn(new Landscape(board, 0, 0, "R"));
  page.living = people;
  const along = (one) => Page.placeOn(one.route, one.far).x - 100, onBoat = (one) => along(one) >= 24 && along(one) <= 76;
  let seen = 0, disturbed = 0, calmUntil = 0;
  for (let i = 0; i < 30 * 900; i++) {
    page.time += 1 / 30;
    if (page.time > calmUntil && people.some(onBoat)) {
      calmUntil = page.time + 15;
      page.effects = [];
      if (disturbed++ % 2 === 0) page.effects = [{ land: "R", cards: people[0].cards, age: 0 }];
      else {
        page.touched = { age: 0, things: [] };
        for (const one of people) page.fleeFrom(one, 150, 50);
      }
    }
    for (const effect of page.effects) effect.age += 1 / 30;
    page.effects = page.effects.filter(({ age }) => age < 3.6);
    if (page.touched) page.touched.age += 1 / 30;
    for (const one of people) {
      page.stepWalker(one, 1 / 30);
      if (!onBoat(one)) continue;
      seen++;
      assert.ok(Math.abs(along(one) - Page.boatAt(placed, page.time).at) < 2.5);
    }
  }
  assert.ok(disturbed > 3, `${disturbed} times`);
  assert.ok(seen > 100);
});

test("D165: an open far side has stones and one worker, on dry land", () => {
  const board = new Board(new Card("PRPP"));
  board.layAcross(new Card("PPPL"), 0, 1, 1);
  board.put(new Card("PPPR"), 5, 5, 1);
  same(Page.openSides(board, "R").filter(({ row }) => row === 0).map(({ column, side }) => [column, side]), [[1, 1]]);
  const workers = pageWith(board).walkersOn(new Landscape(board, 0, 0, "R")).filter(({ post }) => post !== null);
  assert.equal(workers.length, 1);
  assert.ok(Page.placeOn(workers[0].route, workers[0].far).x > 185);
});
