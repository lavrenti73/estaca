// The Minotaur, Circe and the princess.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Minotaur, Pile, Rival, Score } = loadRules();
const { Life, controlsOf } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const pileOf = (...cards) => Object.assign(new Pile(), { cards });
const square = ({ row, column }) => [row, column];

// Numbers between 0 and 1 that are always the same for the same seed.
function chanceFrom(seed) {
  let now = seed;
  return () => { now = (now * 16807) % 2147483647; return now / 2147483647; };
}
// Cards as [row, column, edges, player]. "beast" is where he stands, if he is out.
function mapOf(cards, beast, more = {}) {
  const [[, , first], ...others] = cards, board = new Board(new Card(first));
  for (const [row, column, edges, player = 1] of others) board.put(new Card(edges), row, column, player);
  if (beast) Object.assign(board.minotaur, { place: { row: beast[0], column: beast[1] }, ...more });
  return board;
}
// One more card, and the turn is over.
function lay(board, [row, column, edges, player = 1], left = ["CCCC"]) {
  board.put(new Card(edges), row, column, player);
  board.minotaur.turnIsOver(board, board.at(row, column), Landscape.finishedAt(board, row, column), left);
  return board.minotaur;
}
const row = (...cards) => cards.map((edges, column) => [0, column, edges]);
const meadows = (count) => row(...Array(count).fill("PPPP"));

test("D255: he gets out when a labyrinth is finished, on the card that finished it", () => {
  const board = mapOf([[0, 0, "PPHP"], [0, 1, "PPPP"]]);
  assert.equal(lay(board, [0, 2, "PPHP"]).place, null);
  const beast = lay(board, [1, 0, "HPPP"]);
  same([square(beast.place), beast.story.isOut], [[1, 0], true]);
});

test("D255: while he is out another labyrinth lets nobody out", () => {
  const board = mapOf([[0, 0, "PPHP"], [0, 1, "PPPP"], [0, 2, "PPPP"], [0, 3, "PPHP"]], [0, 0]);
  const { place, story } = lay(board, [1, 3, "HPPP"]);
  same([square(place), story.isOut], [[0, 1], null]);
});

test("D384: once he is a princess the next finished labyrinth lets a new one out, and Circe can come again", () => {
  const board = mapOf([[0, 0, "PPHP"], [0, 1, "PPPP"], [0, 2, "PPHP"]]), { minotaur } = board;
  Object.assign(minotaur, { princesses: [{ row: 0, column: 0 }], trail: [{ row: 0, column: 1 }], goal: { row: 0, column: 0 }, temple: { row: 0, column: 0, player: 1 } });
  lay(board, [1, 2, "HPPP"]);
  same([square(minotaur.place), minotaur.story.isOut, minotaur.princesses.length, minotaur.trail, minotaur.goal], [[1, 2], true, 1, [], null]);
  lay(board, [0, 3, "PPRP", 2]);
  same([minotaur.temple.player, minotaur.princesses.length], [2, 1]);
  for (let i = 0; i < 6 && minotaur.place; i++) lay(board, [-1 - i, 0, "PPPP"]);
  same([minotaur.place, minotaur.princesses.length, minotaur.story.princesses.length, minotaur.story.reward.player], [null, 2, 2, 2]);
});

test("D386: on the map every princess has her own picture, and only the new one comes out of the smoke", () => {
  const way = [{ row: 0, column: 0 }], actors = Life.actorsIn({ princesses: [way, way], beast: way, circe: way, hasMet: true });
  same(actors.map(({ id, isNew = false }) => [id, isNew]), [["princess0", false], ["princess1", true], ["beast", false], ["circe", false]]);
  same(Life.actorsIn({}), []);
});

test("D256: the game counts the points first, and he walks from the next turn on", () => {
  const game = new Game(pileOf("CCCC", "PPPP", "PPPP", "HPPP"), new Card("PPHP"));
  game.reveal();
  for (let i = 0; i < 2; i++) game.choose(1, 0);
  same([game.score.totals, square(game.board.minotaur.place)], [[5, 0], [1, 0]]);
  game.reveal();
  assert.equal(game.board.fits(game.hand, 1, 1), false);
  for (let i = 0; i < 2; i++) game.choose(-1, 0);
  same(square(game.board.minotaur.place), [0, 0]);
});

test("D257: he goes to the nearest nearly finished land, then on to the next one", () => {
  // A city with one free square two cards to the left of him, and a lake three cards to the right.
  const cards = [[0, 0, "PPPP"], [0, -1, "PPPP"], [0, -2, "CPPP"], [0, 1, "PPPP"], [0, 2, "PPPP"], [0, 3, "LPPP"]];
  const walk = () => {
    const board = mapOf(cards, [0, 0]);
    return Array.from({ length: 12 }, (_, i) => lay(board, [0, 4 + i, "PPPP"]).place.column);
  };
  assert.deepEqual(walk(), [-1, -2, -1, 0, 1, 2, 3, 2, 1, 0, -1, -2]);
  assert.deepEqual(walk(), walk());
});

test("D257: he takes another goal when that land is no longer nearly finished", () => {
  const board = mapOf([[0, 0, "PPPP"], [0, -1, "PPPP"], [0, -2, "PPPP"], [0, -3, "CPPP"], [0, 1, "PPPP"], [0, 2, "PPPP"], [0, 3, "PPPP"], [0, 4, "LPPP"]], [0, 0]);
  assert.equal(lay(board, [1, 4, "PPPP"]).place.column, -1);
  assert.equal(lay(board, [-1, -3, "PPCP"]).place.column, 0);
  assert.equal(lay(board, [1, 3, "PPPP"]).place.column, 1);
});

test("D257: without a goal he goes to the newest card", () => {
  const board = mapOf(meadows(4), [0, 1]);
  assert.equal(lay(board, [0, 4, "PPPP"]).place.column, 2);
  assert.equal(lay(board, [0, -1, "PPPP"]).place.column, 1);
});

test("D258: nobody builds on the eight squares around him", () => {
  const board = mapOf(meadows(4), [0, 0]), card = new Card("PPPP");
  board.minotaur.lookAround(board, ["PPPP"]);
  same(board.places(card).map(square).sort(), [[-1, 2], [-1, 3], [0, 4], [1, 2], [1, 3]]);
  same(board.refusedPlaces(card).map(square).sort(), [[-1, 0], [-1, 1], [0, -1], [1, 0], [1, 1]]);
  assert.equal(board.place(card, 0, -1, 1), false);
});

test("D436: the land he stands in can be finished on any square that is not beside him", () => {
  const board = mapOf(row("PCPP", "PCPC", "PCPC"), [0, 0]), card = new Card("PPPC");
  board.minotaur.lookAround(board, ["PPPP"]);
  assert.equal(board.refusedPlaces(card).some(({ column }) => column === 3), false);
  assert.equal(board.fits(card, 0, 3), true);
  board.minotaur.place = { row: 0, column: 2 };
  assert.equal(board.fits(card, 0, 3), false);
});

test("D259: a coin does not help beside him", () => {
  const board = mapOf([[0, 0, "PRPP"]]), card = new Card("PPPP");
  assert.notEqual(board.crossingAt(card, 0, 1), null);
  board.minotaur.place = { row: 0, column: 0 };
  assert.equal(board.crossingAt(card, 0, 1), null);
  same(board.coinPlaces(card), []);
  same(board.refusedPlaces(card, true).map(square), [[-1, 0], [0, 1], [1, 0], [0, -1]]);
});

test("D261: he lets them build when no card fits anywhere else", () => {
  const board = mapOf([[0, 0, "PPPP"]], [0, 0]);
  board.minotaur.lookAround(board, ["CCCC", "PRPR"]);
  assert.equal(board.fits(new Card("PRPR"), 0, 1), false);
  assert.equal(board.fitsSomewhere(new Card("PRPR")), true);
  board.put(new Card("PRPR"), 0, 1, 1);
  board.minotaur.lookAround(board, ["CCCC"]);
  assert.equal(board.minotaur.isMild, true);
});

test("D262: only the card, its points and its coin change, and the game goes on beside him if it must", () => {
  const game = new Game(pileOf("PPPP", "PPPP"), new Card("PPPP"));
  game.board.minotaur.place = { row: 0, column: 0 };
  game.board.minotaur.lookAround(game.board, game.pile.cards);
  assert.equal(game.over, false);
  const before = plain(game.board.cards);
  game.reveal();
  const { row, column } = game.places[0];
  for (let i = 0; i < 2; i++) game.choose(row, column);
  same(game.board.cards.slice(0, -1), before);
  same([game.score.totals, game.coins], [[0, 0], [3, 3]]);
});

test("D263: 4 of the 96 cards have a temple, and one of them brings Circe while he is out", () => {
  assert.equal(new Pile().cards.filter((edges) => new Card(edges).hasTemple).length, 4);
  const board = mapOf(meadows(5), [0, 0]);
  assert.equal(lay(board, [0, 5, "PPPP"]).circe, null);
  const { circe, temple, story } = lay(board, [1, 4, "PPRP", 2]);
  same([square(circe), temple.player, story.isMagic], [[1, 4], 2, true]);
  assert.equal(lay(mapOf(meadows(2)), [0, 2, "CCCC"]).circe, null);  // he is not out yet
});

// So many more meadows, far to the right of him.
const waitTurns = (board, from, count, left) => {
  for (let i = 0; i < count; i++) lay(board, [0, from + i, "PPPP"], left);
  return board.minotaur;
};

test("D566: a temple that was there before him calls Circe three turns after he got out", () => {
  const board = mapOf([[0, 0, "PPHP"], [0, 1, "PPPP"], [0, 2, "PPPP"], [0, 3, "PPPP"], [1, 3, "PPRP", 2]]);
  const beast = lay(board, [1, 0, "HPPP"], ["PPRP"]);
  same([beast.circe, square(beast.helper), beast.turnsToCirce], [null, [1, 3], 3]);
  waitTurns(board, 4, 2, ["PPRP"]);
  same([beast.circe, beast.turnsToCirce], [null, 1]);
  waitTurns(board, 6, 1, ["PPRP"]);
  same([square(beast.circe), beast.temple.player, beast.story.isMagic, beast.helper], [[1, 3], 2, true, null]);
});

test("D566: the newest temple goes first, and a temple that is laid now calls her at once", () => {
  const board = mapOf([...meadows(5), [1, 4, "PPRP", 1], [1, 3, "PPRP", 2]], [0, 0], { helper: null });
  assert.deepEqual(square(waitTurns(board, 5, 1, ["PPRP"]).helper), [1, 3]);
  const { circe, temple } = lay(board, [1, 5, "PPRP", 1], ["PPRP"]);
  same([square(circe), temple.player], [[1, 5], 1]);
});

test("D567: each temple calls her only once, but when no other is left on the map or in the pile, the last one helps again", () => {
  const cards = [...meadows(5), [1, 4, "PPRP", 1], [1, 3, "PPRP", 2]];
  const board = mapOf(cards, [0, 0], { called: ["1,3"] });
  same(square(waitTurns(board, 5, 3, ["PPRP"]).circe), [1, 4]);
  const used = mapOf(cards, [0, 0], { called: ["1,3", "1,4"] });
  same([waitTurns(used, 5, 4, ["PPRP"]).circe, used.minotaur.helper], [null, null]);
  same(square(waitTurns(used, 9, 1, ["PPPP"]).circe), [1, 3]);
});

test("D571: he forbids to build in a land of which one card is near him, but not while he is mild", () => {
  const board = mapOf(meadows(5), [0, 0]), { minotaur } = board;
  const land = (...columns) => ({ cards: new Set(columns.map((column) => board.at(0, column))) });
  same([[0], [1], [2], [1, 2, 3], [2, 3]].map((columns) => minotaur.forbids(land(...columns))), [true, true, false, true, false]);
  minotaur.isMild = true;
  assert.equal(minotaur.forbids(land(0)), false);
});

test("D568: nobody builds in a land with a card where he stands or beside him, and the price list knows it", () => {
  const game = new Game(pileOf("PPPP"), new Card("CPPP"), 2, null, true);
  game.board.put(new Card("PPCP"), -1, 0, 1);
  const { civilisation, board } = game;
  const site = { land: "C", cards: new Set([board.at(0, 0), board.at(-1, 0)]), owners: [1], building: null, wonder: null };
  civilisation.sites.push(site);
  civilisation.goods[0] = Object.fromEntries(Object.keys(civilisation.goods[0]).map((good) => [good, 3]));
  const canBuild = () => [civilisation.buildingsFor(site, 1).length > 0, civilisation.placesFor(1).length > 0, civilisation.pricesFor(1).some(({ isReady, land }) => land === "C" && isReady)];
  same(canBuild(), [true, true, true]);
  for (const [row, column, free] of [[0, 0, false], [1, 1, false], [2, 0, true], [-2, 1, false], [0, 2, true]]) {
    board.minotaur.place = { row, column };
    same(canBuild(), [free, free, free]);
  }
  board.minotaur.place = { row: 1, column: 1 };
  board.minotaur.temples = [{ row: 0, column: 1 }];
  same(canBuild(), [true, true, true]); // a great temple protects its neighbours
  board.minotaur.temples = [];
  civilisation.ages.age = 3;
  assert.equal(civilisation.wondersFor(site, 1).length, 0);
  board.minotaur.place = null;
  assert.equal(civilisation.choicesFor(site, 1).length > 0, true);
});

test("D264: he goes one card, then she goes up to two, and stops on his card", () => {
  const board = mapOf(row("PPPP", "CPPP", "PPPP", "PPPP", "PPPP", "PPPP"), [0, 0], { circe: { row: 0, column: 5 }, temple: { row: 0, column: 5, player: 1 } });
  const beast = lay(board, [0, 6, "PPPP"]);
  same([square(beast.place), square(beast.circe)], [[0, 1], [0, 3]]);
  same(beast.story.circe.map(square), [[0, 5], [0, 4], [0, 3]]);
  same(beast.story.beast.map(square), [[0, 0], [0, 1]]);
});

test("D265: on the same card he becomes a princess, Circe goes home, and nothing is refused any more", () => {
  const board = mapOf(row("PPPP", "CPPP", "PPPP"), [0, 0], { circe: { row: 0, column: 2 }, temple: { row: 0, column: 2, player: 2 } });
  board.minotaur.chance = chanceFrom(4);
  const beast = lay(board, [0, 3, "PPPP"]);
  same([beast.place, beast.circe, beast.princesses.map(square), beast.story.reward.player], [null, null, [[0, 1]], 2]);
  same(board.refusedPlaces(new Card("PPPP")), []);
  for (let i = 4; i < 9; i++) {
    const [before] = beast.princesses;
    lay(board, [0, i, "PPPP"]);
    assert.equal(Math.abs(beast.princesses[0].column - before.column), 1);
    assert.equal(beast.story.reward, undefined);
  }
});

test("D268: a reward goes to one player", () => {
  const score = new Score(3);
  score.reward(3);
  same(score.totals, [0, 0, 5]);
});

test("D267: whoever laid her temple gets 5 points when she reaches him", () => {
  const game = new Game(pileOf("PPPP", "PPPP"), new Card("PPPP"));
  game.board.put(new Card("PPPP"), 0, 1, 1);
  game.board.put(new Card("PPRP"), 0, 2, 2);
  Object.assign(game.board.minotaur, { place: { row: 0, column: 0 }, circe: { row: 0, column: 2 }, temple: { row: 0, column: 2, player: 2 } });
  game.reveal();
  for (let i = 0; i < 2; i++) game.choose(0, 3);
  same([game.score.totals, game.score.lastReward], [[0, 5], { player: 2, points: 5 }]);
  game.reveal();
  for (let i = 0; i < 2; i++) game.choose(0, 4);
  same([game.score.totals, game.score.lastReward], [[0, 5], null]);
});

test("D272: a marked square gets the tap first, then he, Circe or the princess", () => {
  const calls = [];
  const controls = Object.assign(controlsOf({ life: { greet: () => calls.push("actor"), touch: () => calls.push("card") } }), { chooseSquare: () => calls.push("square") });
  const thing = (...selectors) => ({ closest: (asked) => selectors.includes(asked) ? {} : null });
  for (const target of [thing(".square", ".actor"), thing(".actor", ".card"), thing(".card")]) controls.tapMap({ target });
  assert.deepEqual(calls, ["square", "actor", "card"]);
});

test("D273: a rival lays no refused card, and on its own map the Minotaur goes on", () => {
  const board = mapOf(row("PPPP", "CPPP", "PPPP", "PPPP"), [0, 0]);
  board.minotaur.lookAround(board, ["PPPP"]);
  const before = plain(board.minotaur), moves = Rival.movesFor(board, "PPPP", true);
  assert.ok(moves.length > 0 && moves.every(({ row, column }) => Math.max(Math.abs(row), Math.abs(column)) > 1));
  const table = { board: board.copy(), coins: [3, 3], player: 2, me: 2, left: ["PPPP"] };
  Rival.play(table, moves[0]);
  same(square(table.board.minotaur.place), [0, 1]);
  Rival.undo(table, moves[0]);
  same(table.board.minotaur, before);
  same(board.minotaur, before);
});

test("D274: the Fox counts the 5 points of a temple that brings Circe while he is out", () => {
  const points = (beast, countsCirce) => {
    const board = mapOf(meadows(4), beast);
    return plain(Rival.lay({ board, coins: [3, 3], player: 2, me: 2, countsCirce }, { edges: "PPRP", row: 0, column: 4, crossing: null }));
  };
  assert.deepEqual([points([0, 0], true), points(null, true), points([0, 0], false)], [[0, 5], [0, 0], [0, 0]]);
});

test("D262, D273: whole games with him end, and nobody ever lays a refused card", () => {
  let met = 0, out = 0;
  for (const seed of [3, 14, 159]) {
    const chance = chanceFrom(seed), game = Game.for(2, new Rival("Owl", chance));
    game.board.minotaur.chance = chance;
    while (!game.over) {
      if (game.rivalsTurn) game.playRival();
      else {
        game.reveal();
        while (game.places.length === 0) game.turn();
        const { row, column } = game.places[Math.floor(chance() * game.places.length)];
        for (let i = 0; i < 2; i++) game.choose(row, column);
      }
      assert.equal(game.hand, null, "the card was refused");
      if (game.score.lastReward) met++;
      if (game.board.minotaur.story.isOut) out++;
    }
    assert.equal(game.board.minotaur.princesses.length, met);
    assert.ok(out - met <= 1, "never two at once");
    [met, out] = [0, 0];
  }
});

test("D437: the help says that he stops only what is next to him", () => {
  const [, line] = html.match(/<p id="beast">([\s\S]*?)<\/p>/);
  assert.match(line, /Nobody can lay a card or build next to him/);
  assert.doesNotMatch(line, /cannot be finished/);
});
