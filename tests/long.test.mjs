// Tests for the long game alone, and for an Owl and a Fox that care for the map (step 43).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Ages, Board, Card, Game, Pile, Rival } = loadRules();
const { controlsOf, pageWith, read, screen } = loadPage();
const lengths = () => read("LENGTHS");
const plain = (value) => JSON.parse(JSON.stringify(value));
const longGame = (withCivilisation = true) => Game.for(2, new Rival("Owl"), withCivilisation, lengths().long);
const things = (edges) => new Set(edges.replaceAll("P", "")).size;
// A map from [edges, row, column], without the starting card.
function mapOf(...cards) {
  const board = new Board(null);
  board.squares.clear();
  for (const [edges, row, column] of cards) board.put(new Card(edges), row, column, 1);
  return board;
}

test("D647: whoever plays chooses normal or long, and normal is chosen at first", () => {
  const choice = html.match(/<div id="length"[\s\S]*?<\/div>/)[0];
  assert.match(choice, /value="normal" checked><span><b>Normal<\/b><small>96 tiles/);
  assert.match(choice, /value="long"><span><b>Long<\/b><small>144 tiles/);
  assert.ok(html.indexOf('id="warLabel"') < html.indexOf(choice) && html.indexOf(choice) < html.indexOf("Or play alone"));
});

test("D648: the chosen length counts for every number of players, alone or together", () => {
  const { document } = screen, { querySelector } = document;
  const begin = (value, ...choice) => {
    let started = null;
    document.querySelector = (selector) => (selector === "#length :checked" ? { value } : querySelector(selector));
    screen.elements = { players: { close() {} }, civ: { checked: true }, pile: { focus() {} } };
    controlsOf({ start: (game) => { started = game; }, sounds: { play() {} } }).newGame(...choice);
    screen.elements = {};
    return [started.pile.left, started.days, started.civilisation.evenings.length];
  };
  assert.deepEqual(begin("normal", 3), [96, 6, 6]);
  assert.deepEqual(begin("normal", 2, new Rival("Fox")), [96, 6, 6]);
  assert.deepEqual(begin("long", 2, new Rival("Fox")), [144, 9, 9]);
  for (const players of [2, 3, 4]) assert.deepEqual(begin("long", players), [144, 9, 9]);
  document.querySelector = querySelector;
});

test("D649: the 48 extra cards are 11 roads, 24 with one land, 9 fillers and 4 strange lands, and no temple is among them", () => {
  const cards = Object.entries(lengths().long.more).flatMap(([edges, count]) => Array(count).fill(edges));
  const roads = cards.filter((edges) => edges.includes("R")), others = cards.filter((edges) => !edges.includes("R"));
  assert.deepEqual([roads.length, others.filter((edges) => things(edges) === 1 && edges !== "XXXX").length, others.filter((edges) => things(edges) === 2).length], [11, 24, 9]);
  assert.equal(cards.filter((edges) => edges === "XXXX").length, 4);
  assert.ok(roads.every((edges) => !/[LOMH]/.test(edges)), "a road shares a card only with a city");
  assert.ok(others.filter((edges) => things(edges) === 2).every((edges) => edges.includes("PP") || edges === "LPMP"), "the two lands of a filler touch");
  const temples = (pile) => pile.cards.filter((edges) => new Card(edges).hasTemple).length;
  assert.equal(temples(new Pile(lengths().long)), temples(new Pile()));
  assert.equal(temples(longGame().pile), 1, "with ages one temple is there from the beginning");
});

test("D650: a long game has nine evenings, each after 16 cards more, and the sky passes nine days", () => {
  const game = longGame();
  assert.deepEqual(plain(game.civilisation.evenings), [12, 28, 44, 60, 76, 92, 108, 124, 140]);
  const { sky } = pageWith({ days: 9, board: { cards: Array(145) }, pile: { left: 0 }, hand: null, over: true });
  assert.equal(sky.hourOfGame(), 9);
});

test("D651: in a long game Athena needs more stones than in a normal one", () => {
  const needs = (ages) => {
    const first = ages.missing;
    ages.raise(0, first);
    return [first, ages.missing];
  };
  assert.deepEqual(needs(new Ages(2, lengths().long)), [14, 20]);
  assert.deepEqual(needs(new Ages(2)), [9, 12]);
});

test("D652: closing a hole counts 2 points more, and making one that no hidden card fits 2 points less", () => {
  const beauty = (board, left, square, edges) => {
    board.put(new Card(edges), square.row, square.column, 2);
    return Rival.beautyOf({ board, left }, square);
  };
  const around = [["PPPP", -1, 0], ["PPPP", 0, -1], ["PPPP", 1, 0]];
  assert.equal(beauty(mapOf(...around), ["CPPP"], { row: 0, column: 0 }, "PPPP"), 2);
  assert.equal(beauty(mapOf(["PPPP", 0, 0]), ["CPPP"], { row: 0, column: 1 }, "PPPP"), 0);
  // The third card around the empty square in the middle. It asks for a lake at the top and a grove on the left.
  const open = () => mapOf(["PPLP", -1, 0], ["POPP", 0, -1]);
  assert.equal(beauty(open(), ["CPPP"], { row: 1, column: 0 }, "PPPP"), -2);
  assert.equal(beauty(open(), ["LPPO"], { row: 1, column: 0 }, "PPPP"), 0);
});

test("D652: a rival closes a hole for a point or two, even if it overlooks everything else, but not for more", () => {
  const board = () => mapOf(["PPPP", -1, 0], ["PPPP", 0, -1], ["PPPP", 1, 0], ["PPPP", -1, -1], ["PPPP", 1, -1]);
  const owl = new Rival("Owl", () => 0.99); // it notices nothing by itself
  const view = { board: board(), edges: "PPPP", player: 2, coins: [0, 0], kinds: { PPPP: 3 } };
  const { row, column } = owl.chooseMove(view);
  assert.deepEqual([row, column], [0, 0]);
  const rich = board();
  rich.put(new Card("PPCP"), 2, 0, 2); // a city of four own cards, closed by one card far from the hole
  rich.put(new Card("CPCP"), 3, 0, 2);
  rich.put(new Card("CPCP"), 4, 0, 2);
  const seesAll = new Rival("Owl", () => 0);
  const best = seesAll.chooseMove({ ...view, board: rich, edges: "CPPP" });
  assert.deepEqual([best.row, best.column], [5, 0]);
});

test("D653: in a long game the rivals give early for as large a part of the game", () => {
  const fox = new Rival("Fox"), wants = (length, cardsLeft) => fox.wantsToGive(new Ages(2, { ...length, statue: [20, 20] }), 2, cardsLeft);
  const { normal, long } = lengths();
  assert.deepEqual([wants(normal, 57), wants(normal, 56), wants(long, 85), wants(long, 84)], [true, false, true, false]);
});
