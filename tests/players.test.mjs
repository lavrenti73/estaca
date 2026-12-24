// Three and four players: turns, points, who wins, the bars at the edges, and the two new flags.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPageClass, loadRules } from "./load.mjs";

const { Game, Score, Pile } = loadRules();
const Page = loadPageClass();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const land = (name, ...owners) => ({ land: name, owners, size: owners.length });

// Plays a whole game: each card goes to the first square where it fits.
function playAll(game, afterEach = () => {}) {
  while (!game.over) {
    const player = game.player;
    game.reveal();
    while (game.places.length === 0) game.turn();
    const { row, column } = game.places[0];
    game.choose(row, column);
    game.choose(row, column);
    afterEach(player);
  }
}

for (const players of [2, 3, 4]) {
  test(`D133: with ${players} players the turn goes round, and each card belongs to who laid it`, () => {
    const game = Game.for(players);
    let expected = 1;
    playAll(game, (player) => {
      assert.equal(player, expected);
      assert.equal(game.board.at(game.newest.row, game.newest.column).player, expected);
      expected = expected === players ? 1 : expected + 1;
      assert.equal(game.player, expected);
    });
    assert.equal(game.score.totals.length, players);
    assert.ok(game.score.totals.every((points) => Number.isInteger(points)));
  });

  test(`D136: ${players} players can share the cards equally`, () => {
    assert.equal(new Pile().left % players, 0);
  });
}

test("D133: a game without a number is for two", () => {
  assert.equal(new Game().players, 2);
});

test("D134: each of four players gets points for their own cards", () => {
  same(new Score(4).pointsFor(land("C", 1, 2, 2, 4), 2), [2, 6, 0, 2]);
});

test("D134: who finishes is raised to the best of all the others, and then gets 2 extra", () => {
  same(new Score(4).pointsFor(land("O", 1, 1, 3, 4), 4), [6, 0, 3, 8]);
  same(new Score(3).pointsFor(land("R", 1, 2, 2), 3), [1, 2, 4]);
});

test("D134: the points of all players are added up", () => {
  const score = new Score(3);
  score.add([land("L", 1, 2, 3), land("M", 1, 1)], 3);
  same(score.totals, [4, 2, 8]);
});

test("D135: everybody with the most points wins", () => {
  const score = new Score(4);
  score.totals = [10, 30, 20, 30];
  same(score.winners, [2, 4]);
  score.totals = [10, 30, 40, 30];
  same(score.winners, [3]);
});

const SCREENS = { "sideways tablet": { width: 1180, height: 690 }, "small sideways tablet": { width: 1024, height: 620 }, "upright tablet": { width: 744, height: 1040 } };
// The rectangle that something takes on the screen, after it was turned.
const box = ({ x, y }, long, deep, turn) => {
  const [wide, high] = turn % 180 === 0 ? [long, deep] : [deep, long];
  return { left: x - wide / 2, right: x + wide / 2, top: y - high / 2, bottom: y + high / 2 };
};
const apart = (a, b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;

for (const [name, screen] of Object.entries(SCREENS)) for (const players of [3, 4]) {
  test(`D138: ${players} bars with their buttons fit on a ${name}, and none covers another or the map`, () => {
    const seats = Page.seatsFor(screen, players);
    assert.equal(seats.length, players);
    const boxes = seats.flatMap((seat) => [box(seat, seat.long, 76, seat.turn), box(seat.corner, 92, 76, seat.turn)]);
    const { left, top, width, height } = Page.tableMiddle(screen, players);
    boxes.push({ left, top, right: left + width, bottom: top + height });
    boxes.forEach((one, i) => {
      assert.ok(one.left >= 0 && one.top >= 0 && one.right <= screen.width && one.bottom <= screen.height, `box ${i} leaves the screen`);
      boxes.slice(i + 1).forEach((other, j) => assert.ok(apart(one, other), `boxes ${i} and ${i + 1 + j} overlap`));
    });
  });
}

test("D138: the players sit clockwise, each bar turned to its edge", () => {
  same(Page.seatsFor(SCREENS["sideways tablet"], 4).map(({ turn }) => turn), [0, 90, 180, -90]);
  const [one, two, three, four] = Page.seatsFor(SCREENS["sideways tablet"], 4);
  assert.ok(one.y > 600 && two.x < 100 && three.y < 100 && four.x > 1000);
});

test("D138: with four players the map is as high as with two face to face", () => {
  assert.equal(Page.tableMiddle({ width: 1180, height: 690 }, 4).height, 690 - 2 * 88);
});

test("D141: a waiting bar says who plays, and when it is one's own turn", () => {
  assert.equal(Page.waitingFor(2, { player: 1, players: 4 }), "Player 1 plays. You are next!");
  assert.equal(Page.waitingFor(4, { player: 1, players: 4 }), "Player 1 plays. You come after Player 3.");
  assert.equal(Page.waitingFor(1, { player: 3, players: 3 }), "Player 3 plays. You are next!");
  assert.equal(Page.waitingFor(1, { player: 2, players: 3 }), "Player 2 plays. You come after Player 3.");
});

test("D142: four flags with four shapes and four colours", () => {
  const flags = [1, 2, 3, 4].map((player) => Page.flag(player));
  const cloths = flags.map((flag) => flag.match(/<path d="([^"]+)" fill="([^"]+)"/));
  assert.equal(new Set(cloths.map(([, shape]) => shape)).size, 4);
  same(cloths.map(([, , color]) => color), ["#b8371f", "#1c4f9e", "#f2b21b", "#231d2b"]);
  assert.match(Page.withFlags("Player 4, reveal a card."), /#231d2b/);
});

test("D144: each player reads how they did", () => {
  same([1, 2, 3, 4].map((player) => Page.standing([20, 40, 30, 10], player)), ["You are third.", "You win!", "You are second.", "You are fourth."]);
  same([1, 2, 3].map((player) => Page.standing([40, 40, 30], player)), ["You win together!", "You win together!", "You are third."]);
});

test("D145: bars at every edge only on a screen with enough room, and only when the players want them", () => {
  assert.equal(Page.layoutFor({ width: 1180, height: 690 }, true, 4), "table");
  assert.equal(Page.layoutFor({ width: 744, height: 1040 }, true, 3), "table");
  assert.equal(Page.layoutFor({ width: 1180, height: 690 }, false, 4), "beside");
  assert.equal(Page.layoutFor({ width: 390, height: 700 }, true, 4), "below");
  assert.equal(Page.layoutFor({ width: 844, height: 340 }, true, 4), "beside");
  assert.equal(Page.layoutFor({ width: 1180, height: 690 }, true, 2), "low", "two players sit as before");
});
