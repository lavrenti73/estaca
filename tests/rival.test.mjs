// Tests for playing alone against the Owl or the Fox.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Game, Pile, Card, Board, Landscape, Rival } = loadRules();
const { Banner, controlsOf, pageWith, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));

// Numbers between 0 and 1 that are always the same for the same seed.
function chanceFrom(seed) {
  let now = seed;
  return () => { now = (now * 16807) % 2147483647; return now / 2147483647; };
}
// A pile with these cards. The last one comes first.
const pileOf = (...cards) => Object.assign(new Pile(), { cards });
// A situation for a rival: these cards lie on the map as [edges, row, column, player].
function viewOf(placed, edges, { kinds = {}, coins = [3, 3] } = {}) {
  const [[first, , , owner = 0], ...others] = placed, board = new Board(new Card(first));
  board.at(0, 0).player = owner;
  for (const [land, row, column, player] of others) board.put(new Card(land), row, column, player);
  return { board, edges, player: 2, coins, kinds };
}
// Plays until the game is over. "byChance" is a person who lays each card anywhere.
function playAll(game, chance) {
  while (!game.over) {
    if (game.rivalsTurn) { game.playRival(); continue; }
    game.reveal();
    const turns = Math.floor(chance() * 4);
    for (let i = 0; i < turns; i++) game.turn();
    while (game.places.length === 0) game.turn();
    const { row, column } = game.places[Math.floor(chance() * game.places.length)];
    game.choose(row, column);
    game.choose(row, column);
  }
}

for (const name of ["Owl", "Fox"]) {
  test(`D236, D237: the ${name} plays by the rules until the game ends`, () => {
    const game = Game.for(2, new Rival(name, chanceFrom(5))), chance = chanceFrom(8);
    game.pile.cards = game.pile.cards.slice(0, name === "Fox" ? 24 : 96);
    const before = { cards: game.board.cards.length, left: game.pile.left };
    playAll(game, chance);
    assert.equal(game.board.cards.length - before.cards, before.left - game.pile.left);
    assert.ok(game.coins.every((left) => left >= 0 && left <= 3));
    for (const { card, row, column } of game.board.cards) for (const side of [0, 1, 2, 3]) {
      const next = game.board.beside({ row, column }, side);
      if (!next) continue;
      const crossed = card.ferry === side || next.card.ferry === (side + 2) % 4;
      assert.ok(card.fitsBeside(next.card, side) || crossed, `row ${row}, column ${column}, side ${side}`);
    }
  });
}

test("D236: the rival is player 2, and only then it is its turn", () => {
  const game = Game.for(2, new Rival("Owl"));
  assert.equal(game.rivalsTurn, false);
  game.reveal();
  while (game.places.length === 0) game.turn();
  const { row, column } = game.places[0];
  game.choose(row, column);
  game.choose(row, column);
  assert.equal(game.rivalsTurn, true);
  game.playRival();
  assert.equal(game.rivalsTurn, false);
  assert.equal(game.board.at(game.newest.row, game.newest.column).player, 2);
  assert.equal(Game.for(2).rivalsTurn, false);
});

test("D237: every move it knows is allowed, and it knows a move with a coin only while it has one", () => {
  const view = viewOf([["PRPP", 0, 0, 1]], "PPPC"), rival = new Rival("Owl");
  const free = Rival.movesFor(view.board, view.edges, false), all = Rival.movesFor(view.board, view.edges, true);
  assert.ok(free.length > 0 && free.every(({ crossing }) => crossing === null));
  assert.ok(all.length > free.length);
  for (const { edges, turns, row, column, crossing } of all) {
    const card = new Card(view.edges);
    for (let i = 0; i < turns; i++) card.turn();
    assert.equal(card.edges, edges);
    assert.ok(crossing ? view.board.crossingAt(card, row, column) : view.board.fits(card, row, column));
  }
  const withoutCoin = JSON.stringify(rival.chooseMove({ ...view, coins: [3, 0] }));
  assert.ok(free.some((move) => JSON.stringify(move) === withoutCoin));
});

// Chance that is always 0: such a rival notices every square, and nothing is added to a move.
const seesAll = () => 0;

test("D238: the Owl finishes what gives it many points, when it notices it", () => {
  // Three sides of a grove with four of its own cards are closed.
  const placed = [["OOOP", 0, 0, 2], ["PPOP", -1, 0, 2], ["PPPO", 0, 1, 2]];
  const move = new Rival("Owl", seesAll).chooseMove(viewOf(placed, "PPPO"));
  assert.deepEqual([move.row, move.column, move.edges], [1, 0, "OPPP"]);
});

const squares = Array.from({ length: 1000 }, (_, row) => ({ row, column: 0 }));
// Which part of the squares a rival notices in each of 200 turns.
const partsNoticed = (name) => { const rival = new Rival(name, chanceFrom(5));
  return Array.from({ length: 200 }, () => rival.notice(squares, rival.sharpness()).length / 1000);
};
const mean = (list) => list.reduce((sum, one) => sum + one, 0) / list.length;

test("D238, D239: both overlook squares, the Fox more, but it has bright moments. At least one square is left", () => {
  const fox = partsNoticed("Fox");
  assert.ok(Math.abs(mean(partsNoticed("Owl")) - 0.4) < 0.02);
  assert.ok(Math.abs(mean(fox.filter((one) => one < 1)) - 0.2) < 0.02);
  assert.equal(new Rival("Owl", () => 0.99).notice(squares, 0.4).length > 0, true);
});

test("D630: in one turn of three the Fox notices all squares", () => {
  const bright = partsNoticed("Fox").filter((one) => one === 1);
  assert.ok(Math.abs(bright.length / 200 - 0.33) < 0.05, `${bright.length} of 200`);
});

test("D628: the Fox builds its own grove, although the same card could ruin the city of the player", () => {
  // The city of the player is open at the top. A card at its corner would leave a hole there that no card fits.
  const placed = [["CPCP", 0, 0, 1], ["PPRR", 0, -1, 2], ["CPPP", 1, 0, 1], ["PPOP", 1, 1, 2]];
  const kinds = { CPPP: 3, OPPP: 3, OPOP: 2, CPCP: 2, PRPR: 3, LPPP: 3, MPPP: 3 };
  const squares = [seesAll, chanceFrom(2), chanceFrom(3)].map((chance) => {
    const fox = Object.assign(new Rival("Fox", chance), { sharpness: () => 1 });
    const move = fox.chooseMove(viewOf(placed, "OPOP", { kinds, coins: [0, 0] }));
    assert.equal(move.edges, "OPOP");
    return `${move.row},${move.column}`;
  });
  assert.ok(!squares.includes("-1,1") && !squares.includes("-1,-1"), "never at the corner of the city");
  assert.ok(squares.filter((square) => square === "2,1").length >= 2, `it goes on with its grove: ${squares.join(" and ")}`);
});

test("D628: a point of the player counts a quarter for the Fox, but the player that it imagines plays with full weight", () => {
  assert.equal(Rival.lead([8, 4], 2), 4 - 8 / 4);
  assert.equal(Rival.lead([8, 4], 1), 8 - 4);
});

test("D629: the Fox reckons with four cards for one that fits", () => {
  const board = new Board(new Card("LPPP")), hidden = ["LPPP", "PPPP", "PPPP", "PPPP"];
  board.at(0, 0).player = 2;
  const outlook = Rival.outlookFor({ board, coins: [3, 3], me: 2, worth: null }, hidden)();
  const certain = Rival.promise(new Landscape(board, 0, 0, "L"), 2, Rival.fittingIn(board, hidden), Infinity);
  assert.ok(Math.abs(outlook / certain - (1 - 0.75 ** 4)) < 0.001, `${outlook / certain}`);
});

test("D239: the Fox does not leave a big landscape for the player to finish, when it notices it", () => {
  // The grove of the player has one hole. The Fox can close it now and take the points, or leave it.
  const placed = [["OOOP", 0, 0, 1], ["PPOP", -1, 0, 1], ["PPPO", 0, 1, 1]];
  const move = new Rival("Fox", seesAll).chooseMove(viewOf(placed, "PPPO", { kinds: { OPPP: 3, CCCC: 1, PPPP: 4 } }));
  assert.deepEqual([move.row, move.column, move.edges], [1, 0, "OPPP"]);
});

test("D240: the Fox looks at the same map again, and leaves it as it was", () => {
  const view = viewOf([["CRPR", 0, 0, 0], ["PRPR", 0, 1, 1]], "CRPR", { kinds: { CRPR: 2, LRPR: 3, PRPR: 1 } });
  const before = JSON.stringify([view.board.cards, view.coins]);
  const thinking = new Rival("Fox", chanceFrom(2)).think(view);
  let pieces = 0;
  while (!thinking.next().done) pieces++;
  assert.ok(pieces > 10, `${pieces} pieces`);
  assert.equal(JSON.stringify([view.board.cards, view.coins]), before);
});

test("D242: the pile tells how many of each kind are left, but not their order", () => {
  const kinds = pileOf("OPPP", "CCCC", "OPPP", "LLLL").kinds;
  assert.equal(JSON.stringify(kinds), JSON.stringify({ CCCC: 1, LLLL: 1, OPPP: 2 }));
  assert.equal(JSON.stringify(pileOf("LLLL", "OPPP", "OPPP", "CCCC").kinds), JSON.stringify(kinds));
});

test("D243: the rival gets the kinds that are left, and not the pile", () => {
  const seen = [], game = Game.for(2, { chooseMove(view) { seen.push(view); return Rival.movesFor(view.board, view.edges, false)[0]; } });
  game.player = 2;
  game.playRival();
  assert.deepEqual(Object.keys(seen[0]).sort(), ["board", "civilisation", "coins", "edges", "holds", "kinds", "player"]);
  assert.equal(Object.values(seen[0].kinds).reduce((sum, count) => sum + count, 0), 94); // and the gate of Hades, which it does not know of
});

test("D244: the order of the hidden cards does not change what it does", () => {
  for (const name of ["Owl", "Fox"]) {
    const cards = ["LRPR", "OOPP", "CCCC", "CRPR", "PRPR", "MRPR", "LLPP", "OPRP"];
    const moves = [cards, cards.toReversed()].map((order) => {
      const game = new Game(pileOf(...order, "CRPR"), new Card("CRPR"), 2, new Rival(name, chanceFrom(11)));
      game.player = 2;
      game.playRival();
      return plain(game.newest);
    });
    assert.deepEqual(moves[0], moves[1], name);
  }
});

test("D240: when its time is up, the Fox has an allowed move ready from the first moment on", () => {
  const game = Game.for(2, new Rival("Fox", chanceFrom(3)));
  game.player = 2;
  game.reveal();
  const allowed = Rival.movesFor(game.board, game.hand.edges, true).map((move) => JSON.stringify(move));
  const thinking = game.rival.think(game.viewForRival);
  for (let step = thinking.next(), i = 0; i < 20 && !step.done; i++, step = thinking.next()) assert.ok(allowed.includes(JSON.stringify(step.value)));
});

test("D235: while the computer has the turn, card, pile, coins and squares take no tap", async () => {
  const calls = [], game = { rivalsTurn: true, hand: {}, over: false };
  for (const name of ["reveal", "turn", "takeCoin", "choose"]) game[name] = () => calls.push(name);
  const controls = controlsOf({ game, changing: false, draw() {}, afterCard() {} });
  const tapAll = async () => { controls.reveal(); controls.turn(); controls.takeCoin(); controls.chooseSquare({ closest: () => ({ dataset: { row: 0, column: 1 } }) }); };
  await tapAll();
  assert.deepEqual(calls, []);
  game.rivalsTurn = false;
  await tapAll();
  assert.deepEqual(calls, ["reveal", "turn", "takeCoin", "choose"]);
});

test("D247: alone, the bar has the head of the rival, and names it instead of Player 2", () => {
  const banner = (rival) => pageWith(Game.for(2, rival)).banner;
  const alone = banner(new Rival("Fox")), chips = alone.chips(0, 1);
  assert.match(chips, /class="head"/);
  assert.match(chips, />You</);
  assert.ok(!chips.includes("Player"));
  assert.ok(!banner(null).chips(0, 1).includes('class="head"') && banner(null).chips(0, 1).includes("Player 2"));
  const words = (text) => text.replace(/<[^>]*>/g, "");
  assert.equal(words(Banner.withFlags("Player 1 +3, Player 2 +4.", "The Fox")), "You +3, The Fox +4.");
  Object.assign(alone.game.score, { totals: [90, 80] });
  assert.equal(alone.result(), "Player 1 win, 90 to 80.");
  Object.assign(alone.game.score, { totals: [80, 90] });
  assert.equal(alone.result(), "Player 2 wins, 90 to 80.");
});

test("D278: when the thinking fails, the rival plays the best move that it has found so far", async () => {
  function* thinking() {
    yield "first move";
    yield "better move";
    throw new Error("a fault in the thinking");
  }
  const said = [];
  screen.console.error = (...words) => said.push(words);
  assert.equal(await controlsOf({}).letThink(thinking()), "better move");
  assert.equal(said.length, 1, "the fault is told, not hidden");
});

test("D374: in whole games the Owl and the Fox still pay coins, and always from meadow to meadow", () => {
  for (const [name, games] of [["Owl", 12], ["Fox", 3]]) {
    let paid = 0;
    for (let seed = 1; seed <= games; seed++) {
      const chance = chanceFrom(seed * 11), game = Game.for(2, new Rival(name, chance));
      game.board.minotaur.chance = chance;
      playAll(game, chance);
      paid += 3 - game.coins[1];
      for (const { card } of game.board.cards.filter(({ card }) => card.ferry !== undefined))
        assert.equal(card.edges[card.ferry] + card.edges[(card.ferry + 2) % 4], "PP");
    }
    assert.ok(paid >= games / 4, `${name} paid ${paid} coins in ${games} games`);
  }
});
