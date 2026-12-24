// The bridge: where a coin gets one, the two roads on its card, and the guard whom nobody passes without waiting.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPageClass, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile, Score } = loadRules();
const Page = loadPageClass();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// A map of these cards, each with its row, column and player. The first one lies at 0, 0.
function mapOf(start, ...more) {
  const board = new Board(new Card(start));
  for (const [row, column, edges, player = 1] of more) board.put(new Card(edges), row, column, player);
  return board;
}
// The square of the photo: an open road above it, and olive trees on its left.
const photo = () => mapOf("LLRR", [1, -1, "COPP"]);

test("D181: the card of the photo fits with a bridge, from the road above to the meadow below", () => {
  const board = photo(), card = new Card("PRPO");
  assert.equal(board.fits(card, 1, 0), false);
  same(board.crossingAt(card, 1, 0), { row: 1, column: 0, side: 0 });
});

test("D181: a bridge goes only from meadow to meadow, and only where no card lies behind", () => {
  const crossing = (edges, ...more) => mapOf("PRPP", ...more).crossingAt(new Card(edges), 0, 1);
  for (const edges of ["RPCP", "RPLP", "RPOP", "RPMP", "RPPP", "RPRP"]) same(crossing(edges), { row: 0, column: 1, side: 3 });
  for (const land of "CLOM") {
    assert.equal(crossing("RPP" + land), null, `it would start in ${land}`);
    assert.equal(crossing("R" + land + "PP"), null, `it would end in ${land}`);
  }
  assert.equal(crossing("RRPP"), null, "the far side is a road");
  assert.equal(crossing("RPPP", [0, 2, "PPPP"]), null, "a card lies behind");
  const board = mapOf("PRPP");
  board.layAcross(new Card("RPRP"), 0, 1, 1);
  assert.equal(board.canCross(board.at(0, 1), 3), false, "it has a bridge already");
});

test("D181: 15 of the 84 cards can get a bridge", () => {
  const can = new Pile().cards.filter((edges) => edges.includes("R") && [0, 1].some((side) => edges[side] === "P" && edges[side + 2] === "P"));
  assert.equal(can.length, 15);
});

test("D182: it works both ways round, and the far side becomes a road side", () => {
  const laid = mapOf("PRPP"), before = mapOf("RPRP");
  laid.layAcross(new Card("RPRP"), 0, 1, 1);
  same(before.crossingAt(new Card("PRPP"), 0, -1), { row: 0, column: 0, side: 3 });
  before.layAcross(new Card("PRPP"), 0, -1, 1);
  for (const [board, column] of [[laid, 2], [before, 1]]) {
    assert.equal(board.fits(new Card("PRPR"), 0, column), true);
    assert.equal(board.fits(new Card("PPPP"), 0, column), false);
  }
  same(laid.coinPlaces(new Card("PRPP")).length > 0, true);
});

test("D183: a bridge costs one coin", () => {
  const pile = new Pile();
  pile.cards = ["RPRP"];
  const game = new Game(pile, new Card("PRPP"));
  game.reveal();
  assert.equal(game.canPay, true);
  game.takeCoin();
  game.choose(0, 1);
  same(game.coins, [3, 3]);
  game.choose(0, 1);
  same(game.coins, [2, 3]);
  assert.equal(game.board.at(0, 1).card.hasBridge, true);
});

// A road from left to right over a road from top to bottom. The upper one belongs to player 1 and is closed.
function crossroads() {
  const board = mapOf("PRPP");
  board.layAcross(new Card("RPRP"), 0, 1, 1);
  board.put(new Card("PPPR"), 0, 2, 1);
  return board;
}
const roadsAt = (board, row, column) => board.at(row, column).card.partsOf("R").map((part) => new Landscape(board, row, column, "R", part));

test("D184: the road on the bridge and the road below it are two roads", () => {
  const board = crossroads(), [below, above] = roadsAt(board, 0, 1);
  same([below.size, below.openEdges, below.finished], [1, 2, false]);
  same([above.size, above.openEdges, above.finished], [3, 0, true]);
  assert.equal(new Landscape(board, 0, 0, "R").size, 3);
});

test("D184: only the road that is closed counts as finished", () => {
  const board = crossroads();
  same(Landscape.finishedAt(board, 0, 2).map(({ size }) => size), [3]);
  board.put(new Card("PPRP"), -1, 1, 2);
  same(Landscape.finishedAt(board, -1, 1).length, 0);
  board.put(new Card("RPPP"), 1, 1, 2);
  same(Landscape.finishedAt(board, 1, 1).map(({ size }) => size), [3]);
});

test("D184: a road that crosses itself counts the card once", () => {
  // Right over the bridge, then round below it: down, left, and up under the bridge.
  const board = mapOf("PRPP");
  board.layAcross(new Card("RPRP"), 0, 1, 1);
  for (const [row, column, edges] of [[0, 2, "PPRR"], [1, 2, "RPPR"], [1, 1, "RRPP"], [-1, 1, "PPRP"]]) board.put(new Card(edges), row, column, 1);
  const [below, above] = roadsAt(board, 0, 1);
  for (const road of [below, above]) same([road.size, road.finished], [6, true]);
  assert.equal(Landscape.finishedAt(board, -1, 1).length, 1);
  assert.equal(Landscape.finishedAt(board, 0, 1).length, 1, "it is one road");
});

test("D185: the card gives its owner a point in each road, each finished by its own last card", () => {
  const board = crossroads(), score = new Score();
  board.put(new Card("PPRP"), -1, 1, 2);
  score.add(Landscape.finishedAt(board, 0, 2), 1);
  same(score.totals, [4, 0]);       // two own cards and 2 extra
  board.put(new Card("RPPP"), 1, 1, 2);
  const finished = Landscape.finishedAt(board, 1, 1);
  same(score.perCard(finished, board.at(1, 1)).map(({ row, column, player, points }) => [row, column, player, points]).sort(),
    [[-1, 1, 2, 1], [0, 1, 1, 1], [1, 1, 2, 1]]);
  score.add(finished, 2);
  same(score.totals, [5, 4]);
});

test("D185: a card in two roads that are finished together shows both points", () => {
  const board = crossroads(), last = board.at(0, 1);
  const list = new Score().perCard(roadsAt(board, 0, 1), last);
  assert.equal(list.find(({ row, column }) => row === 0 && column === 1).points, 2);
});

// A page without a screen: enough to let people walk.
function pageWith(board) {
  const page = Object.create(Page.prototype);
  return Object.assign(page, { game: { board }, seeds: new Map(), guards: new WeakMap(), living: [], fallers: [], effects: [], hired: 0, moving: true, touched: null, time: 0 });
}
function longBridge() {
  const board = mapOf("PRPR", [0, -1, "PRPP"]);
  board.layAcross(new Card("RPRP"), 0, 1, 1);
  for (const [row, column, edges] of [[0, 2, "PRPR"], [0, 3, "PPPR"], [-1, 1, "PPRP"], [1, 1, "RPPP"]]) board.put(new Card(edges), row, column, 1);
  return board;
}
function walk(page, people, seconds, look) {
  page.living = people;
  for (let i = 0; i < 30 * seconds; i++) {
    page.time += 1 / 30;
    page.stepGuards(1 / 30);
    people.forEach((one, k) => {
      const before = one.far;
      page.stepWalker(one, 1 / 30);
      look(one, k, before);
    });
  }
}

test("D187: who walks over the bridge never comes to the road below, and the other way round", () => {
  const board = longBridge(), page = pageWith(board), [below, above] = roadsAt(board, 0, 1);
  same(page.landscapes().filter(({ land }) => land === "R").length, 2);
  const people = [...page.walkersOn(below), ...page.walkersOn(above)];
  let under = 0, over = 0;
  walk(page, people, 120, (one) => {
    const { x, y } = Page.placeOn(one.route, one.far), goesUnder = page.isBelow(one.route, one.far);
    if (one.route === people[0].route) assert.ok(Math.abs(x - 150) < 12, `${x}`);
    else assert.ok(Math.abs(y - 50) < 12, `${y}`);
    if (x < 105 || x > 195 || y < 5 || y > 95) return;  // on the card with the bridge
    assert.equal(goesUnder, one.route === people[0].route);
    goesUnder ? under++ : over++;
  });
  assert.ok(under > 30 && over > 30, `${under} and ${over}`);
});

test("D187: when the map is drawn again, everybody stays on their own road", () => {
  const board = longBridge(), page = pageWith(board), [below, above] = roadsAt(board, 0, 1);
  const count = () => [below, above].map((road) => page.walkersOn(road).length);
  page.living = [...page.walkersOn(below), ...page.walkersOn(above)];
  const first = count();
  for (let i = 0; i < 40; i++) {
    walk(page, page.living, 3, () => {});
    page.living = [...page.walkersOn(below), ...page.walkersOn(above)];
    same(count(), first);
  }
});

test("D187: only the road that was finished rejoices", () => {
  const board = longBridge(), page = pageWith(board), [below, above] = roadsAt(board, 0, 1);
  page.effects = [{ land: "R", cards: above.cards, age: 1 }];
  assert.ok(page.joyOf(page.walkersOn(above)[0]).glad > 0);
  assert.equal(page.joyOf(page.walkersOn(below)[0]).glad, 0);
});

test("D189: nobody passes before the guard steps aside, and he lets everybody through in the end", () => {
  const board = longBridge(), page = pageWith(board), [, above] = roadsAt(board, 0, 1), placed = board.at(0, 1);
  const people = page.walkersOn(above), still = people.map(() => 0), along = people.map(() => null);
  let passed = 0, longest = 0, barred = 0;
  walk(page, people, 400, (one, k, before) => {
    const now = Page.placeOn(one.route, one.far).x - 100, guard = page.guardOf(placed);
    if (along[k] !== null && (along[k] < 13) !== (now < 13) && Math.abs(now - along[k]) < 5) {
      passed++;
      assert.ok(guard.aside >= 0.9, `the guard was only ${guard.aside} aside`);
    }
    along[k] = now;
    still[k] = one.far === before ? still[k] + 1 / 30 : 0;
    longest = Math.max(longest, still[k]);
    if (guard.aside === 0) barred++;
  });
  assert.ok(passed > 10, `${passed} passed`);
  assert.ok(longest > 1.5 && longest < 4, `the longest wait was ${longest}`);
  assert.ok(barred > 1000, "he stands in the way again when nobody is near");
});

test("D189: people who run after a touch do not wait for him", () => {
  const board = longBridge(), page = pageWith(board), [, above] = roadsAt(board, 0, 1), [one] = page.walkersOn(above);
  one.post = null;
  one.far = Array.from({ length: 1000 }, (_, i) => i).find((far) => { const { x, toTheRight } = Page.placeOn(one.route, far); return toTheRight && x > 98 && x < 100; });
  one.flees = 1;
  page.touched = { age: 0, things: [], fallen: new Set() };
  walk(page, [one], 0.5, () => {});
  assert.ok(Page.placeOn(one.route, one.far).x > 120);
});

test("D183: whole games with bridges end, and every coin made one crossing", () => {
  let bridges = 0;
  for (const players of [2, 4]) for (let n = 0; n < 6; n++) {
    const game = Game.for(players);
    while (!game.over) {
      game.reveal();
      if (game.canPay) game.takeCoin();
      let place;
      for (let turns = 0; turns < 4 && !place; turns++) {
        [place] = game.coinTaken ? game.coinPlaces : game.places;
        if (!place) {
          const taken = game.coinTaken;
          game.turn();
          game.coinTaken = taken;
        }
      }
      game.choose(place.row, place.column);
      game.choose(place.row, place.column);
    }
    const crossed = game.board.cards.filter(({ card }) => card.ferry !== undefined);
    bridges += crossed.filter(({ card }) => card.hasBridge).length;
    assert.equal(crossed.length, players * 3 - game.coins.reduce((sum, left) => sum + left, 0));
  }
  assert.ok(bridges > 0);
});
