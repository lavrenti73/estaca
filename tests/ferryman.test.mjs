// The ferryman: where a coin helps, who pays, what he closes and opens, and the people who ride with him.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile, Score } = loadRules();
const { Life, Painter, pageWith } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// A pile that gives these cards, one after the other.
function pileOf(...edges) {
  const pile = new Pile();
  pile.cards = edges.toReversed();
  return pile;
}
const gameWith = (start, cards, players = 2) => new Game(pileOf(...cards), new Card(start), players);
// The road of the first card leaves to the right. The second card has a meadow there and behind it, and a lake above.
const roadThenMeadow = (players) => gameWith("PRPP", ["LPPP", "PRPR", "PRPR", "PPPR"], players);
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
  for (const players of [2, 3, 4]) same(roadThenMeadow(players).coins, Array(players).fill(3));
  const game = roadThenMeadow(3);
  payAt(game, 0, 1);
  same(game.coins, [2, 3, 3]);
  game.reveal();
  game.takeCoin();
  lay(game, 0, 2);          // the road goes on, without a coin
  same(game.coins, [2, 3, 3]);
});

test("D148: without coins nobody can pay", () => {
  const game = roadThenMeadow();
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
  same(crossing("LPPP"), { row: 0, column: 1, side: 3 });
  assert.equal(crossing("LCPP"), null, "a city lies opposite");
  assert.equal(crossing("RPPL"), null, "the card has a road, and a lake where he would start");
  assert.equal(crossing("PPPR"), null, "a road needs no coin");
  assert.equal(crossing("LPPP", [[0, 2, "PPPP"]]), null, "a card lies on the other side");
});

test("D150: it works both ways round, and all other sides must fit", () => {
  const board = new Board(new Card("CPLP"));
  same(board.crossingAt(new Card("PRPP"), 0, -1), { row: 0, column: 0, side: 3 });
  assert.equal(board.crossingAt(new Card("RPPP"), 0, -1), null, "meadow beside meadow needs no coin");
  board.put(new Card("OPPP"), -1, -1, 1);
  assert.equal(board.crossingAt(new Card("LRPP"), 0, -1), null, "the lake does not fit the meadow above");
  assert.ok(board.crossingAt(new Card("PRPP"), 0, -1));
  same(board.coinPlaces(new Card("PRPP")).filter(({ row }) => row === 0), [{ row: 0, column: -1 }]);
});

test("D151: a card is crossed only once", () => {
  const board = new Board(new Card("PPPP"));
  assert.ok(board.crossingAt(new Card("PPRP"), -1, 0));
  board.layAcross(new Card("PRPP"), 0, -1, 1);
  assert.equal(board.at(0, 0).card.ferry, 3);
  assert.equal(board.crossingAt(new Card("PPRP"), -1, 0), null);
});

test("D152: on the far side only a road fits, and needs no coin", () => {
  const game = roadThenMeadow();
  payAt(game, 0, 1);
  assert.equal(game.board.fits(new Card("PRPR"), 0, 2), true);
  assert.equal(game.board.fits(new Card("PPPP"), 0, 2), false);
  assert.ok(game.board.crossingAt(new Card("CPPP"), 0, 2), "a second ferryman may go on from there");
});

test("D153: the road goes on across the card, which counts for its owner", () => {
  const game = roadThenMeadow();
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

test("D371: the way over a card leads from meadow to meadow, for the boat, the balloon and the bridge", () => {
  const above = { C: "CPCP", L: "LPLP", O: "OPOP", H: "HPHP", M: "MPMP", R: "RPRP" };
  for (const land of "CLOMHR") {
    const road = new Board(new Card("PRPP"));
    same(road.crossingAt(new Card(above[land]), 0, 1), { row: 0, column: 1, side: 3 }, land);
    same(new Board(new Card(above[land])).crossingAt(new Card("PRPP"), 0, -1), { row: 0, column: 0, side: 3 }, land);
    if (land === "R") continue; // a road needs no coin
    for (const edges of ["PPP" + land, "P" + land + "PP", "P" + land + "P" + land]) {
      assert.equal(road.crossingAt(new Card(edges), 0, 1), null, edges);
      assert.equal(new Board(new Card(edges)).crossingAt(new Card("PRPP"), 0, -1), null, edges + " lies there already");
    }
  }
});

test("D154: the ferryman closes nothing, because a land of one card always goes on", () => {
  const game = roadThenMeadow();
  payAt(game, 0, 1);
  same(game.score.lastFinished, []);
  assert.equal(new Landscape(game.board, 0, 1, "L").finished, false);
});

test("D372: a card that needs a coin can still finish another land by itself", () => {
  const board = new Board(new Card("PRPP"));
  board.put(new Card("PPLP"), -1, 1, 1);
  const crossing = board.crossingAt(new Card("LPPP"), 0, 1);
  same(crossing, { row: 0, column: 1, side: 3 });
  board.layAcross(new Card("LPPP"), 0, 1, 2);
  same(Landscape.finishedAt(board, 0, 1).map(({ land, size }) => [land, size]), [["L", 2]]);
});

test("D155: a coin can be taken when one of the four turns allows it, and put back", () => {
  const game = gameWith("PRPP", ["PLPP"]);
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
  const game = roadThenMeadow();
  game.reveal();
  game.choose(0, 1);
  assert.equal(game.chosen, null, "without a coin the square is not marked");
  game.takeCoin();
  game.choose(0, 1);
  same(game.chosen, { row: 0, column: 1 });
  same(game.wouldFinish, []);
  assert.equal(game.board.at(0, 1), undefined, "nothing is laid yet");
  assert.equal(game.hand.ferry, undefined);
  same(game.coins, [3, 3]);
  game.choose(0, 1);
  assert.equal(game.board.at(0, 1).card.ferry, 3);
  same(game.coins, [2, 3]);
  same(game.score.totals, [0, 0]);
  assert.equal(game.coinTaken, false);
  assert.equal(game.player, 2);
});

test("D156: looking at a square leaves no trace on the card that lies there", () => {
  const game = gameWith("CPLP", ["PRPP"]);
  game.reveal();
  game.takeCoin();
  game.choose(0, -1);
  assert.ok(game.chosen);
  same(game.wouldFinish, []);
  assert.equal(game.board.at(0, 0).card.ferry, undefined);
});

test("D157: a card that fits only with a coin is not revealed", () => {
  const game = gameWith("RRRR", ["LPLP", "PRPR"]);
  game.reveal();
  assert.equal(game.hand.edges, "PRPR");
  const last = gameWith("RRRR", ["LPLP"]);
  assert.equal(last.over, true);
});

test("D372: in whole games every finished land has at least two cards, except beside a strange land (D1075)", () => {
  for (const players of [2, 4]) for (let n = 0; n < 8; n++)
    playWithCoins(players, ({ score, board }) => {
      for (const { land, size } of score.lastFinished) assert.ok(size > 1 || board.cards.some(({ card }) => card.isStrange), land);
    });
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
        assert.equal(card.edges[card.ferry], "P", "D371: from meadow to meadow");
        assert.equal(card.edges[(card.ferry + 2) % 4], "P");
        const next = [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([down, right]) => board.at(row + down, column + right));
        assert.ok(next[card.ferry].card.sidesOf("R").includes((card.ferry + 2) % 4), "a road comes to the ferryman");
        const after = next[(card.ferry + 2) % 4];
        assert.ok(!after || after.card.isStrange || after.card.sidesOf("R").includes(card.ferry), "a road goes on from there");
      }
    });
    assert.equal(crossed(game.board).length, players * 3 - game.coins.reduce((sum, left) => sum + left, 0));
    assert.ok(game.coins.every((left) => left >= 0));
  }
});

// Everybody on this map, on a page without a screen.
const lifeOn = (board) => pageWith({ board }).life;
function longCrossing() {
  const board = new Board(new Card("PRPR"));
  board.layAcross(new Card("CPLP"), 0, 1, 1);
  board.put(new Card("PRPR"), 0, 2, 1);
  board.put(new Card("PPPR"), 0, 3, 1);
  board.put(new Card("PRPP"), 0, -1, 1);
  return board;
}

test("D161: no house, tree or peak stands in the water of the ferryman", () => {
  for (const edges of [...new Set(new Pile().cards)].filter((one) => !one.includes("R"))) for (let turns = 0; turns < 4; turns++) {
    const card = new Card(edges);
    for (let i = 0; i < turns; i++) card.turn();
    for (let side = 0; side < 4; side++) {
      if (card.edges[side] !== "P" || card.edges[(side + 2) % 4] !== "P") continue;
      card.ferry = side;
      if (card.hasBalloon) continue;  // it flies over the peaks
      for (let seed = 1; seed < 20; seed++) for (const land of card.lands) if (land !== "R")
        for (const [x, y] of Painter.landShape(card, land, seed * 7.3).places.filter((place) => Painter.isDry(card, place)))
          assert.ok(Math.abs((side % 2 === 0 ? x : y) - 50) >= 20, `${card.edges} from ${side}: ${land} at ${x}, ${y}`);
    }
  }
});

test("D164: nobody walks on the water: they wait, and ride with the boat", () => {
  const board = longCrossing(), life = lifeOn(board), placed = board.at(0, 1);
  const people = life.walkersOn(new Landscape(board, 0, 0, "R"));
  life.living = people;
  let rides = 0, waits = 0;
  for (let i = 0; i < 30 * 200; i++) {
    life.time += 1 / 30;
    for (const one of people) {
      const before = one.far;
      life.stepWalker(one, 1 / 30);
      const { x } = Life.placeOn(one.route, one.far);
      const at = x - 100, now = Life.boatAt(placed, life.time).at;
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
  const board = longCrossing(), life = lifeOn(board), people = life.walkersOn(new Landscape(board, 0, 0, "R"));
  life.living = people;
  const still = people.map(() => 0), way = people.map(() => 0);
  for (let i = 0; i < 30 * 900; i++) {
    life.time += 1 / 30;
    people.forEach((one, k) => {
      const before = one.far;
      life.stepWalker(one, 1 / 30);
      way[k] += Math.abs(Life.shortWay(before, one.far, one.route.at(-1).far));
      still[k] = one.far === before ? still[k] + 1 / 30 : 0;
      assert.ok(still[k] < 25, `somebody stands still for ${still[k]} seconds`);
    });
  }
  assert.ok(way.every((far) => far > 4 * 1000), `they went ${way}`);
});

test("D164: who is on the boat when something is finished or touched stays on it", () => {
  const board = longCrossing(), life = lifeOn(board), placed = board.at(0, 1);
  const people = life.walkersOn(new Landscape(board, 0, 0, "R"));
  life.living = people;
  const along = (one) => Life.placeOn(one.route, one.far).x - 100, onBoat = (one) => along(one) >= 24 && along(one) <= 76;
  let seen = 0, disturbed = 0, calmUntil = 0;
  for (let i = 0; i < 30 * 900; i++) {
    life.time += 1 / 30;
    if (life.time > calmUntil && people.some(onBoat)) {
      calmUntil = life.time + 15;
      life.effects = [];
      if (disturbed++ % 2 === 0) life.effects = [{ land: "R", cards: people[0].cards, age: 0 }];
      else {
        life.touched = { age: 0, things: [] };
        for (const one of people) life.fleeFrom(one, 150, 50);
      }
    }
    for (const effect of life.effects) effect.age += 1 / 30;
    life.effects = life.effects.filter(({ age }) => age < 3.6);
    if (life.touched) life.touched.age += 1 / 30;
    for (const one of people) {
      life.stepWalker(one, 1 / 30);
      if (!onBoat(one)) continue;
      seen++;
      assert.ok(Math.abs(along(one) - Life.boatAt(placed, life.time).at) < 2.5);
    }
  }
  assert.ok(disturbed > 3, `${disturbed} times`);
  assert.ok(seen > 100);
});

test("D165: an open far side has stones and one worker, on dry land", () => {
  const board = new Board(new Card("PRPP"));
  board.layAcross(new Card("LPPP"), 0, 1, 1);
  board.put(new Card("PPPR"), 5, 5, 1);
  same(Painter.openSides(board, "R").filter(({ row }) => row === 0).map(({ column, side }) => [column, side]), [[1, 1]]);
  const workers = lifeOn(board).walkersOn(new Landscape(board, 0, 0, "R")).filter(({ post }) => post !== null);
  assert.equal(workers.length, 1);
  assert.ok(Life.placeOn(workers[0].route, workers[0].far).x > 185);
});
