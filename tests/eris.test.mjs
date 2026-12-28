// Eris, the enemy within: her moves, her golden apple, what she steals, and who wins.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Game, Card, Pile, Eris, Rival } = loadRules();
const { Banner, View, Explainer, PriceList, Armada, pageWith, controlsOf, screen, read } = loadPage();
// The page has rules of its own in the test, so its games come from there.
const [PageGame, PageEris] = [read("Game"), read("Eris")];
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const words = (text) => text.replace(/<[^>]*>/g, "");
const chanceFrom = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const gameWithEris = ({ people = 2, civ = false, seed = 5, cards = null } = {}) => {
  const game = Game.for(people + 1, new Eris(chanceFrom(seed)), civ);
  if (cards) game.pile.cards = [...cards];
  return game;
};
// Two people lead or not, a row of tiles lies there, and the apple can be thrown.
function onTheTable({ totals = [10, 20, 5], civ = false, ...more } = {}) {
  const game = gameWithEris({ civ, ...more });
  game.board.put(new Card("PPPP"), 0, 1, 1);
  game.board.put(new Card("PPPP"), 0, 2, 2);
  game.score.totals = totals;
  return game;
}
const layHere = (game, edges, { row, column }) => {
  game.hand = new Card(edges);
  game.choose(row, column);
  game.choose(row, column);
};
// The next tile brings the evening.
const letEveningCome = (game) => { game.laid = game.eris.evenings[1] - 1; };
const FAR = { row: 0, column: 3 };

function playAll(game, afterEach = () => {}) {
  let turns = 0;
  while (!game.over && turns++ < 400) {
    const player = game.player;
    if (game.rivalsTurn) game.playRival();
    else if (game.isLastRound) game.throwAll();
    else {
      game.reveal();
      if (!game.hand) break;
      while (game.places.length === 0) game.turn();
      const { row, column } = game.places[0];
      game.choose(row, column);
      game.choose(row, column);
    }
    afterEach(player);
  }
}

test("D919: she never lays a tile on her apple or at the heel of Talos when it fits elsewhere", () => {
  for (let seed = 1; seed < 40; seed++) {
    const game = onTheTable({ seed });
    game.eris.apple = { row: 1, column: 1 };
    game.hand = new Card("PPPP");
    game.player = 3;
    const { row, column } = game.eris.chooseMove(game.viewForRival);
    assert.notDeepEqual([row, column], [1, 1]);
  }
  const only = onTheTable();
  const move = { row: 1, column: 1 };
  only.eris.apple = move;
  same(only.eris.allowed([move], null), [move]);
  same(only.eris.allowed([move, FAR], { isHeel: ({ column }) => column === 3 }), [move, FAR]);
});

test("D919: she counts her own points, as the third or the fourth player", () => {
  for (const people of [2, 3]) {
    const game = gameWithEris({ people });
    const me = people + 1;
    game.board.put(new Card("LPPP"), 5, 5, me);
    game.player = me;
    game.hand = new Card("PPLP");
    Object.assign(game.eris, { sharpness: () => 1, chance: () => 0 });
    same((({ row, column }) => [row, column])(game.eris.chooseMove(game.viewForRival)), [4, 5]);
  }
});

test("D920: she builds, and never gives, feeds or builds a catapult", () => {
  const game = gameWithEris({ civ: true }), { civilisation } = game;
  game.player = 3;
  civilisation.goods[2] = { W: 5, O: 5, L: 5, M: 5, B: 5 };
  assert.equal(game.canGive, true);
  assert.equal(game.rivalsDeed, null);
  civilisation.hasWar = true;
  civilisation.sites.push({ land: "C", cards: new Set([{ row: 9, column: 9 }]), owners: [3], building: null, wonder: null, home: { row: 9, column: 9 } });
  assert.equal(game.rivalsDeed.kind, "theatre");
});

test("D920: whole games with her end, she builds in them, and she gives nothing", () => {
  let built = 0;
  for (const people of [2, 3]) {
    const game = gameWithEris({ people, civ: true, seed: 11 * people });
    playAll(game);
    assert.equal(game.over, true);
    assert.equal(game.score.totals.length, people + 1);
    assert.ok(game.score.totals.every(Number.isInteger));
    assert.equal(game.civilisation.ages.gifts[people], 0);
    built += game.civilisation.sites.filter(({ building }) => building?.player === people + 1).length;
  }
  assert.ok(built > 0);
});

test("D921: the first evening brings an apple beside a tile of whoever leads, where few tiles fit", () => {
  const game = onTheTable({ cards: [...Array(15).fill("PPPP"), "LPPP", ...Array(4).fill("PPPP")] });
  game.board.put(new Card("PPPP"), 0, 3, 2);
  game.board.put(new Card("LLLL"), 1, 4, 1); // beside 0,4 a lake: only the tile with a lake fits there
  game.board.put(new Card("PPPP"), 1, 3, 1);
  game.laid = game.eris.evenings[0] - 1;
  layHere(game, "PPPP", { row: -1, column: 1 });
  same(game.eris.apple, { row: 0, column: 4 });
  same(game.eris.story.threw, { row: 0, column: 4 });
});

test("D921: no apple before the first evening, one for each evening but the last", () => {
  const game = gameWithEris();
  let thrown = 0, isEarly = false;
  playAll(game, () => {
    if (game.laid < game.eris.evenings[0] && game.eris.apple) isEarly = true;
    if (game.eris.story.threw && !game.eris.story.again) thrown++;
  });
  assert.equal(isEarly, false);
  assert.equal(game.eris.evenings.length, 6);
  assert.equal(thrown, 5);
  assert.equal(game.eris.apple, null);
});

test("D922: when no hidden tile fits at the apple any more, it lies somewhere else", () => {
  const game = onTheTable({ cards: Array(20).fill("PPPP") });
  game.eris.apple = { row: 1, column: 2 };
  game.board.put(new Card("LLLL"), 2, 2, 1);
  layHere(game, "PPPP", FAR);
  assert.notDeepEqual({ ...game.eris.apple }, { row: 1, column: 2 });
  assert.equal(game.board.matches(new Card("PPPP"), game.eris.apple.row, game.eris.apple.column), true);
});

test("D923: a tile on the apple brings 3 points, but not to Eris", () => {
  const game = onTheTable();
  game.eris.apple = FAR;
  layHere(game, "PPPP", FAR);
  same([game.score.totals, game.eris.apple, game.eris.story.taken], [[13, 20, 5], null, { player: 1, points: 3, square: FAR }]);
  const hers = onTheTable();
  hers.eris.apple = FAR;
  hers.player = 3;
  layHere(hers, "PPPP", FAR);
  same([hers.score.totals, hers.eris.apple], [[10, 20, 5], null]);
});

test("D924: in the evening she takes 5 points from whoever leads, or 10 with Civilisation", () => {
  for (const [civ, expected] of [[false, [10, 15, 10]], [true, [10, 10, 15]]]) {
    const game = onTheTable({ civ });
    game.eris.apple = { row: 1, column: 1 };
    letEveningCome(game);
    layHere(game, "PPPP", FAR);
    same(game.score.totals, expected);
    same(game.eris.story.stole, { from: 2, points: civ ? 10 : 5, square: { row: 1, column: 1 } });
  }
});

test("D924: the tile of the evening can still take the apple", () => {
  const game = onTheTable();
  game.eris.apple = FAR;
  letEveningCome(game);
  layHere(game, "PPPP", FAR);
  same(game.score.totals, [13, 20, 5]);
});

test("D924: nobody gets below 0, and when two lead it is the one beside the apple", () => {
  const poor = onTheTable({ totals: [1, 3, 0] });
  poor.eris.apple = { row: 1, column: 1 };
  letEveningCome(poor);
  layHere(poor, "PPPP", FAR);
  same(poor.score.totals, [1, 0, 3]);
  const two = onTheTable({ totals: [20, 20, 0] });
  two.eris.apple = { row: 1, column: 2 };
  letEveningCome(two);
  layHere(two, "PPPP", FAR);
  same(two.score.totals, [20, 15, 5]);
});

test("D925: if Eris alone is first, nobody wins, and a tie goes to the people", () => {
  const game = gameWithEris();
  const winnersOf = (totals) => { game.score.totals = totals; return [[...game.winners], game.isErisFirst]; };
  same(winnersOf([10, 20, 30]), [[], true]);
  same(winnersOf([10, 30, 30]), [[2], false]);
  same(winnersOf([40, 40, 30]), [[1, 2], false]);
  const usual = Game.for(2);
  usual.score.totals = [5, 9];
  same([usual.winners, usual.isErisFirst], [[2], false]);
});

test("D926: what she has sinks nothing, and she has no part in the battle", () => {
  const game = gameWithEris({ civ: true });
  game.civilisation.goods[2] = { W: 9, O: 9, L: 9, M: 9, B: 9 };
  same(game.persians.forcesOf(game, 3), { goods: 0, ships: 0, catapults: 0 });
  game.persians.areSeen = true;
  game.player = 3;
  game.board.put(new Card("LPPP"), 5, 5, 3);
  layHere(game, "PPLP", { row: 4, column: 5 });
  same(game.persians.fires, [0, 0, 0]);
  playAll(game);
  same(game.persians.end.by.map(({ player }) => player), [1, 2]);
});

test("D926: the fleet and the statue are other ones when she plays", () => {
  for (const people of [2, 3]) {
    const [hers, usual] = [new Eris(), null].map((rival) => Game.for(people + 1, rival, true));
    assert.notEqual(hers.persians.ships, usual.persians.ships);
    assert.ok(hers.civilisation.ages.missing > usual.civilisation.ages.missing);
    assert.ok(Number.isInteger(hers.persians.ships));
  }
});

test("D927: the switch is there, and with it four people cannot play", () => {
  assert.match(html, /<input type="checkbox" id="eris">/);
  const [four, eris] = [{}, { checked: true }];
  screen.elements = { eris };
  const { document } = screen, { querySelector } = document;
  document.querySelector = (selector) => (selector === `.count[data-players="4"]` ? four : querySelector(selector));
  controlsOf({}).letErisIn();
  document.querySelector = querySelector;
  assert.equal(four.disabled, true);
  const started = [];
  const controls = Object.assign(controlsOf({ start: (game) => started.push(game), sounds: { play() {} } }), {});
  const boxes = { players: { close() {} }, pile: { focus() {} }, civ: { checked: false }, mayhem: { checked: false }, war: { checked: false }, eris: { checked: true } };
  Object.assign(screen.elements, boxes);
  controls.newGame(2);
  controls.newGame(3);
  controls.newGame(2, new Rival("Owl"));
  screen.elements = {};
  same(started.map(({ players, eris }) => [players, Boolean(eris)]), [[3, true], [4, true], [2, false]]);
});

const pageGame = (people = 2, civ = false) => PageGame.for(people + 1, new PageEris(), civ);

test("D928: two people sit opposite each other, and Eris at a short side", () => {
  const size = { width: 1180, height: 820 };
  same(View.seatsFor(size, 3, true).map(({ turn }) => turn), [0, 180, 90]);
  same(View.seatsFor(size, 3).map(({ turn }) => turn), [0, 90, 180]);
  same(View.seatsFor(size, 4, true).map(({ turn }) => turn), [0, 90, 180, -90]);
});

test("D928: in her turn the panel is on the side of the next person, and nobody plays alone", () => {
  const game = pageGame();
  game.player = 3;
  assert.equal(View.bannerSide(game, true), 1);
  game.player = 2;
  assert.equal(View.bannerSide(game, true), 2);
  assert.equal(game.isAlone, false);
});

test("D928: her plate has her face and her name", () => {
  const { banner } = pageWith(pageGame());
  const chips = banner.chips(0, 1);
  assert.match(chips, /class="head"/);
  assert.equal(chips.match(/class="head"/g).length, 1);
  assert.equal(words(banner.named("Player 1 +3, Player 3 +4.")), "Player 1 +3, Eris +4.");
});

test("D929: her turn is short", () => {
  const hers = read("ERIS_TIME");
  assert.ok(hers.waits + hers.Eris + hers.square <= 2000);
  assert.ok(2 * hers.builds <= 1200);
});

test("D930: the apple lies on its square, and its plate says the rule and who leads", () => {
  const page = pageWith(pageGame());
  assert.equal(page.painter.applePicture(), "");
  page.game.eris.apple = FAR;
  page.game.score.totals = [3, 9, 50];
  assert.match(page.painter.applePicture(), /translate\(300,0\)/);
  const text = words(page.explainer.apple());
  assert.match(text, /3 points/);
  assert.match(text, /takes 5 points/);
  assert.match(text, /Player 2/);
  page.game = pageGame(2, true);
  assert.match(words(page.explainer.apple()), /takes 10 points/);
});

test("D931: the points of the apple fly, and the robbed player sees her head and the minus", () => {
  const page = pageWith(pageGame()), { game, signs, banner } = page;
  signs.begin();
  game.score.totals = [3, 9, 0];
  game.eris.story = { stole: { from: 2, points: 5, square: FAR } };
  game.score.steal(2, 3, 5, FAR);
  signs.notePrizes();
  same(signs.coming, [{ player: 3, points: 5, square: FAR }]);
  same([banner.totalOf(2), banner.totalOf(3)], [4, 0]);
  assert.match(banner.tribute(2), /Eris took 5 points/);
  assert.equal(banner.tribute(1), "");
  signs.clear();
});

test("D932: at the end one reads that all lose, or who won", () => {
  const { banner } = pageWith(pageGame());
  Object.defineProperty(banner.game, "over", { value: true });
  banner.game.persians.end = { holds: true };
  banner.game.score.totals = [10, 20, 30];
  assert.equal(banner.result(), "Player 3 wins with 30 points. You all lose.");
  same([1, 3].map((player) => banner.standing(player)), ["Eris wins. You all lose.", "Eris wins!"]);
  banner.game.score.totals = [10, 40, 30];
  assert.equal(banner.result(), "Player 2 wins with 40 points.");
  same([1, 2, 3].map((player) => banner.standing(player)), ["You are second.", "You win!", "Eris has lost."]);
});

test("D933: How to play has a part about her", () => {
  assert.match(html, /<div id="erisRules" hidden>/);
});

test("D928: the price list opens for people, and not for her", () => {
  const list = new PriceList({ game: pageGame(2, true) }, null, null);
  same([1, 2, 3].map((player) => list.isFor(player)), [true, true, false]);
});
