// The three ages: the statue of Athena that everybody builds, gifts, new cards, ships, temples that grow and wonders.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Ages, Board, Card, Civilisation, Game, Landscape, Pile, Rival, Score } = loadRules();
const { Painter, controlsOf, pageWith, screen, Welcome } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const pileOf = (...cards) => Object.assign(new Pile(), { cards });
// Ages with round numbers that a test can count with: 5, 11, 4 and then 9 stones, for every number of players. The numbers of the real game are tested in hellenistic.test.mjs.
const COUNTED = [5, 11, 4, 9];
const agesWith = (players = 2) => new Ages(players, { statue: [COUNTED, COUNTED, COUNTED], early: 56 });
const times = (count, make) => Array.from({ length: count }, (_, i) => make(i));

function chanceFrom(seed) {
  let now = seed;
  return () => { now = (now * 16807) % 2147483647; return now / 2147483647; };
}
// The edges of a card from its first letter in the alphabet on, so that one sees whether two cards are the same one, turned.
const shapeOf = (edges) => times(4, (i) => edges.slice(i) + edges.slice(0, i)).sort()[0];
function agesAt(age, players = 2) {
  const ages = agesWith(players);
  while (ages.age < age) ages.addBuilding();
  return ages;
}
const ALL = { W: 1, O: 1, M: 1 }; // what Athena and a wonder cost
// A game in which a finished land of player 1 and player 2 lies, in this age.
function gameWithLand(land, goods, { age = 1, cards = times(30, () => "PPPP"), ...more } = {}) {
  const game = Object.assign(new Game(pileOf(...cards), new Card(`PP${land}P`), 2, null, true), more);
  game.board.put(new Card(`${land}PPP`), 1, 0, 2);
  game.board.at(0, 0).player = 1;
  game.civilisation.cardLaid(Landscape.finishedAt(game.board, 1, 0), game.board.at(1, 0), 2);
  for (const own of game.civilisation.goods) for (const good in own) own[good] = 0;
  game.civilisation.ages = agesAt(age);
  give(game, 1, goods);
  return game;
}
const give = (game, player, goods) => Object.assign(game.civilisation.goods[player - 1], goods);
const goodsOf = (game, player) => Object.values(game.civilisation.goods[player - 1]);
const placed = (edges, player, holds, column = 0) => ({ card: new Card(edges, holds), row: 0, column, player });

// ---------- Ages

test("D310: the ages follow each other, for everybody, and never go back", () => {
  const ages = agesWith(3), seen = [ages.age];
  for (let i = 0; i < 40; i++) { ages.addBuilding(); if (ages.age !== seen.at(-1)) seen.push(ages.age); }
  same(seen, [1, 2, 3, 4]);
});

test("D311: a stone that is too many does not count for the next age", () => {
  const ages = agesWith(2);
  for (let i = 0; i < 4; i++) ages.addBuilding();
  ages.addGift(1);
  same([ages.age, ages.stones, ages.missing], [2, [], 11]);
});

test("D449: with 5 and 11 stones, two gifts and a building open the second age, and four gifts the third", () => {
  const ages = agesWith(2), given = [];
  ages.addBuilding();
  for (let count = 1; ages.age < 3; count++) { const { age } = ages; ages.addGift(1); if (ages.age > age) given.push([count, ages.opening.shares[0].points]); }
  same(given, [[2, 8], [6, 16]]);
});

test("D312: a building adds a white stone, and a gift three in the colour of the giver", () => {
  const ages = agesWith(2);
  ages.addBuilding();
  ages.addGift(2);
  same(ages.stones, [0, 2, 2, 2]);
});

test("D312: a wonder adds no stone", () => {
  const game = gameWithLand("L", ALL, { age: 3 });
  game.build(game.sitesToBuild[0], "lighthouse");
  same([game.civilisation.sites[0].wonder.kind, game.civilisation.ages.stones, game.civilisation.ages.age], ["lighthouse", [], 3]);
});

test("D313: when the age begins, each gift for it brings 4 points", () => {
  const ages = agesWith(3);
  ages.addBuilding();
  ages.addGift(1);
  assert.equal(ages.opening, null);
  ages.addGift(3);
  same(ages.opening.shares, [{ player: 1, points: 4 }, { player: 3, points: 4 }]);
  for (const giver of [1, 1, 2, 2]) ages.addGift(giver);
  for (let i = 0; i < 3; i++) ages.addBuilding();
  same(ages.opening.shares, [{ player: 1, points: 8 }, { player: 2, points: 8 }]);
});

test("D314: it names whoever gave most, and nobody when two gave the same or nobody gave", () => {
  const openingAfter = (...givers) => { const ages = agesWith(3); for (const giver of givers) if (giver) ages.addGift(giver); else ages.addBuilding(); return ages.opening; };
  same(openingAfter(0, 2, 0, 0, 0).first, 2);
  same(openingAfter(0, 1, 2).first, null);
  same(openingAfter(0, 0, 0, 0, 0, 0, 0).first, null);
});

test("D314: for the next age the gifts are counted again from 0", () => {
  const ages = agesWith(2);
  ages.addBuilding();
  for (const giver of [1, 1]) ages.addGift(giver);
  same(ages.gifts, [0, 0]);
  for (const giver of [2, 1, 2, 2]) ages.addGift(giver);
  same(ages.opening, { age: 3, shares: [{ player: 1, points: 4 }, { player: 2, points: 12 }], first: 2, isColossus: false });
});

// ---------- Civilisation

test("D317: ages exist only with the extension, and hear of every building and every gift", () => {
  assert.equal(new Game().civilisation, null);
  const game = gameWithLand("C", { W: 2, O: 1, M: 2 });
  const { civilisation } = game;
  assert.equal(civilisation.ages.age, 1);
  civilisation.build(civilisation.sites[0], "theatre", 1);
  civilisation.give(1);
  same(civilisation.ages.stones, [0, 1, 1, 1]);
});

test("D318: a gift takes three different goods from whoever has the turn, also without a place to build", () => {
  const game = new Game(pileOf("PPPP", "PPPP"), new Card("PPPP"), 2, null, true);
  give(game, 1, { W: 2, O: 0, L: 1, M: 1 });
  give(game, 2, ALL);
  assert.equal(game.canGive, true);
  game.give();
  same([goodsOf(game, 1), goodsOf(game, 2)], [[1, 0, 0, 0, 0], [1, 1, 0, 1, 0]]);
});

test("D318, D685: without the goods a gift changes nothing, and in every age it brings 3 points", () => {
  const poor = gameWithLand("C", { W: 3, O: 3 });
  poor.give();
  const late = gameWithLand("C", ALL, { age: 3 });
  late.give();
  same([poor.canGive, goodsOf(poor, 1), poor.score.totals], [false, [3, 3, 0, 0, 0], [0, 0]]);
  same([late.canGive, goodsOf(late, 1), late.score.totals], [false, [0, 0, 0, 0, 0], [3, 0]]);
});

test("D319: the ship of a harbour and one on a new card pay their owners 1 point each in the evening", () => {
  const { civilisation } = gameWithLand("L", { W: 1, L: 1 }, { age: 2 });
  civilisation.build(civilisation.sites[0], "harbour", 1);
  same(civilisation.payToday().map(({ player, points }) => [player, points]), [[1, 1]]);
  civilisation.cardLaid([], placed("PLPL", 2, "ship", 5), 2);
  same(civilisation.payToday().map(({ player, points, column }) => [player, points, column]), [[1, 1, 0], [2, 1, 5]]);
});

test("D319: in the Bronze Age ships pay nothing", () => {
  const { civilisation } = gameWithLand("C", {});
  for (const column of [5, 6]) civilisation.cardLaid([], placed("PLPL", 2, "ship", column), 2);
  same(civilisation.payToday(), []);
  civilisation.ages = agesAt(2);
  assert.equal(civilisation.payToday().length, 2);
});

test("D320: each wonder has its own land, and takes three different goods", () => {
  for (const [land, wonders] of [["L", ["lighthouse"]], ["M", ["oracle"]], ["O", ["stadium"]], ["C", []], ["H", []]]) {
    const game = gameWithLand(land, { W: 2, O: 2, M: 2 }, { age: 3 }), { civilisation } = game;
    same(civilisation.sites.flatMap((site) => civilisation.choicesFor(site, 1)).filter((kind) => !["theatre", "harbour", "taverna"].includes(kind)), wonders, land);
    if (wonders.length === 0) continue;
    civilisation.build(civilisation.sites[0], wonders[0], 1);
    same([civilisation.sites[0].wonder, goodsOf(game, 1)], [{ kind: wonders[0], player: 1, more: 0 }, [1, 1, 0, 1, 0]]);
  }
});

test("D320: a wonder needs a place without a building, and comes once in a game", () => {
  const { civilisation } = gameWithLand("L", { W: 5, O: 5, L: 5, M: 5 }, { age: 3 });
  const [site] = civilisation.sites, other = { ...site };
  civilisation.sites.push(other);
  civilisation.build(site, "harbour", 1);
  same([civilisation.choicesFor(site, 1), civilisation.choicesFor(other, 1)], [["harbour"], ["lighthouse"]]);
  civilisation.build(other, "lighthouse", 1);
  civilisation.sites.push({ ...site, building: null });
  same([civilisation.wondersLeft, civilisation.choicesFor(other, 1), civilisation.choicesFor(civilisation.sites.at(-1), 1)], [["oracle", "stadium"], [], ["harbour"]]);
});

test("D320: no wonder before the Classical Age, without the three goods, or without an own card", () => {
  const wonders = (goods, more, player = 1) => {
    const { civilisation } = gameWithLand("M", goods, more);
    civilisation.sites[0].owners = [1];
    civilisation.goods[1] = { ...ALL, L: 0 };
    return civilisation.choicesFor(civilisation.sites[0], player).length;
  };
  same([wonders(ALL, { age: 2 }), wonders({ W: 5, O: 5 }, { age: 3 }), wonders(ALL, { age: 3 }, 2), wonders(ALL, { age: 3 })], [0, 0, 0, 1]);
});

test("D321: a treasury gives the good one has least of: wood before oil before fish before stone", () => {
  const goodFrom = (...counts) => {
    const civilisation = new Civilisation(2, 96), before = Object.fromEntries(["W", "O", "L", "M"].map((good, i) => [good, counts[i]]));
    civilisation.goods[1] = { ...before };
    civilisation.cardLaid([], placed("PCPR", 2, "treasury"), 2);
    same(civilisation.brought.map(({ player }) => player), [2]);
    return Object.keys(before).filter((good) => civilisation.goods[1][good] > before[good]).join();
  };
  same([goodFrom(0, 0, 0, 0), goodFrom(2, 1, 1, 1), goodFrom(2, 2, 1, 1), goodFrom(2, 2, 2, 1)], ["W", "O", "L", "M"]);
});

test("D349: every evening an agora gives its owner 2 points, in every age", () => {
  for (const age of [1, 2, 3]) {
    const { civilisation } = gameWithVillage({ L: 1, M: 1 }, { age });
    same(civilisation.payToday(), []);
    civilisation.build(civilisation.sites.at(-1), "agora", 1);
    same(civilisation.payToday().map(({ player, points }) => [player, points]), [[1, 2]]);
  }
});

// A game in which player 1 has a card with a small temple.
function gameWithVillage(goods, more) {
  const game = gameWithLand("C", goods, more);
  game.civilisation.cardLaid([], placed("RRRP", 1, null, 9), 1);
  return game;
}
function gameWithTemple(goods, more) {
  const game = gameWithLand("C", goods, more);
  game.civilisation.cardLaid([], placed("PPRP", 1, null, 7), 1);
  return game;
}

test("D350: a small temple grows once, for stone and oil, and only for whoever laid its card", () => {
  const game = gameWithTemple({ O: 3, M: 3 }), { civilisation } = game;
  const temple = civilisation.sites.at(-1);
  same([civilisation.choicesFor(temple, 1), civilisation.choicesFor(temple, 2)], [["temple"], []]);
  civilisation.build(temple, "temple", 1);
  same([temple.building, civilisation.choicesFor(temple, 1), goodsOf(game, 1)], [{ kind: "temple", player: 1 }, [], [0, 2, 0, 2, 0]]);
});

test("D350: only a road that ends in the meadow has a temple that can grow", () => {
  const lands = (edges) => { const civilisation = new Civilisation(2, 96); civilisation.cardLaid([], placed(edges, 1), 1); return civilisation.sites.length; };
  same(["PPRP", "RPPP", "CCCC", "CRPR", "MPRP", "PPPP"].map(lands), [1, 1, 0, 0, 0, 0]);
});

test("D351: theatre, agora, harbour and a temple that grows each add a white stone", () => {
  for (const [land, kind] of [["C", "theatre"], ["C", "agora"], ["L", "harbour"], ["C", "temple"]]) {
    const { civilisation } = gameWithTemple({ W: 1, O: 1, L: 1, M: 1 }), city = gameWithLand(land, { W: 1, O: 1, L: 1, M: 1 }).civilisation;
    const here = kind === "temple" ? civilisation : city;
    here.build(here.sites.at(-1), kind, 1);
    same(here.ages.stones, [0], kind);
  }
});

test("D357: a growing temple is a deed, and does not end the turn", () => {
  const game = gameWithTemple({ W: 3, O: 3, L: 3, M: 3 }), temple = game.civilisation.sites.at(-1);
  game.build(temple, "temple");
  same([temple.building.kind, game.canGive, game.player], ["temple", true, 1]);
});

test("D352: a temple that grows gives 6 points", () => {
  const game = gameWithTemple({ O: 2, M: 2 }), temple = game.civilisation.sites.at(-1);
  game.build(temple, "temple");
  same(game.score.totals, [6, 0]);
});

test("D353: with a great temple on the map Circe goes three cards a turn", () => {
  const stepsWith = (grows) => {
    const game = gameWithTemple({ W: 0, O: 2, M: 2 }), { board } = game, { minotaur } = board;
    for (let column = 1; column < 9; column++) board.put(new Card("PPPP"), 0, column, 2);
    const temple = game.civilisation.sites.at(-1);
    if (grows) game.build(temple, "temple"); // before he comes: beside him nobody builds
    minotaur.place = { row: 0, column: 8 };
    minotaur.circe = { row: 0, column: 0 };
    minotaur.follow(board);
    return minotaur.circe.column;
  };
  same([false, true].map(stepsWith), [2, 3]);
});

test("D354: around a great temple the Minotaur stops nobody", () => {
  const refusedWith = (grows) => {
    const game = gameWithLand("C", { O: 2, M: 2 }), { board } = game;
    for (let column = 1; column < 5; column++) board.put(new Card(column === 3 ? "PPRP" : "PPPP"), 0, column, 1);
    game.civilisation.cardLaid([], board.at(0, 3), 1);
    const temple = game.civilisation.sites.at(-1);
    if (grows) game.build(temple, "temple"); // before he comes: beside him nobody builds
    board.minotaur.place = { row: 0, column: 4 };
    return [[-1, 4], [0, 5]].map(([row, column]) => board.minotaur.refuses({ row, column }));
  };
  same([false, true].map(refusedWith), [[true, true], [false, true]]);
});

// ---------- Game, Pile, Card and Score

test("D323: after a deed the turn goes on, and once the card is revealed nobody gives", () => {
  const deeds = [["C", 1, (game) => game.build(game.sitesToBuild[0], "theatre")], ["C", 1, (game) => game.give()], ["M", 3, (game) => game.build(game.sitesToBuild[0], "oracle")]];
  for (const [land, age, act] of deeds) {
    const game = gameWithLand(land, { W: 4, O: 4, L: 4, M: 4 }, { age });
    act(game);
    const totals = plain(game.score.totals);
    assert.ok(totals[0] > 0);
    assert.equal(game.player, 1);
    game.reveal();
    assert.ok(game.hand);
    game.give();
    same([game.canGive, game.sitesToBuild, game.player, game.score.totals], [false, [], 1, totals]);
  }
});

test("D323: with a card in the hand nobody gives", () => {
  const game = gameWithLand("C", ALL);
  game.reveal();
  game.give();
  same([game.canGive, goodsOf(game, 1), game.score.totals], [false, [1, 1, 0, 1, 0], [0, 0]]);
});

// Player 1 gives the last stones. Before that, "givers" gave.
function gameThatOpens(givers, more) {
  const game = gameWithLand("C", ALL, more), { ages } = game.civilisation;
  for (const giver of givers) ages.addGift(giver);
  while (ages.missing > 3) ages.addBuilding();
  game.give();
  return game;
}
const isNew = (edges) => new Card(edges).edges !== "PPPP";

test("D324: a new age brings its 6 new cards and 2 temples into the pile, and only once", () => {
  const game = gameThatOpens([]);
  same([game.civilisation.ages.age, game.pile.left, game.pile.cards.filter(isNew).length], [2, 30, 8]);
  game.reveal();
  assert.equal(game.pile.cards.filter(isNew).length + Number(isNew(game.hand.edges)), 8);
});

test("D324: whoever gave most reveals a new card on their next turn, also if that is this one", () => {
  for (let i = 0; i < 20; i++) {
    const now = gameThatOpens([]);
    now.reveal();
    assert.equal(now.hand.hasShip, true);
    const later = gameThatOpens([2, 2], { age: 2 });
    later.reveal();
    while (later.hand && later.places.length === 0) later.turn();
    const [{ row, column }] = later.places;
    later.choose(row, column); later.choose(row, column);
    assert.equal(later.player, 2);
    if (later.pile.cards.filter(isNew).length < 1) continue;
    later.reveal();
    assert.equal(later.hand.hasTreasury, true);
  }
});

test("D324: with a tie nobody has this right, and it is there only once", () => {
  const tie = gameThatOpens([2]);
  assert.equal(tie.firstNewCard, null);
  const game = gameThatOpens([]);
  assert.equal(game.firstNewCard, 1);
  game.reveal();
  assert.equal(game.firstNewCard, null);
});

test("D325: the evening comes after the same cards as before", () => {
  const game = new Game(undefined, undefined, 2, null, true), before = plain(game.civilisation.evenings);
  game.civilisation.ages = agesAt(1);
  for (let i = 0; i < 4; i++) game.civilisation.ages.addBuilding();
  give(game, 1, ALL);
  game.give();
  same([game.civilisation.ages.age, game.pile.left, game.civilisation.evenings], [2, 96, before]);
});

test("D326: half of the next cards are new ones or temples, by chance, and the pile stays as high as it was", () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const pile = pileOf(...times(40, () => "PPPP"));
    pile.bringIn(2);
    const at = pile.cards.flatMap((edges, n) => (isNew(edges) ? [n] : []));
    same([pile.left, at.length, at.every((n) => n >= 24)], [40, 8, true]);
    at.forEach((n) => seen.add(n));
  }
  assert.equal(seen.size, 16);
});

test("D326: with fewer than 12 cards left, half of them are new", () => {
  for (const [left, brought] of [[11, 5], [6, 3], [1, 0], [0, 0]]) {
    const pile = pileOf(...times(left, () => "PPPP"));
    pile.bringIn(3);
    same([pile.left, pile.cards.filter(isNew).length], [left, brought]);
  }
});

test("D327: the pile can give the next new card that fits, before the others", () => {
  const pile = pileOf(...times(20, () => "PPPP"));
  pile.bringIn(2);
  const hasLake = (card) => card.edges.includes("L");
  assert.equal(pile.next(() => true, true).hasShip, true);
  assert.equal(pile.next((card) => !hasLake(card), true).hasShip, false);
  assert.equal(pile.next(hasLake, true).hasShip, true);
});

const newCards = (age) => { const pile = pileOf(...times(16, () => "PPPP")); pile.bringIn(age); return times(16, () => pile.next()).filter(({ edges }) => !["PPPP", "PPRP"].includes(edges)); };

test("D328: a new card fits like any other card, by its edges", () => {
  const board = new Board(new Card("PPPP"));
  for (const card of [...newCards(2), ...newCards(3)]) {
    const places = board.places(card), others = board.places(new Card(card.edges));
    same(places, plain(others));
  }
});

test("D328: no card that was in the pile from the start looks like a new one", () => {
  const old = new Set(Object.keys(new Pile().kinds));
  for (const { edges } of [...newCards(2), ...newCards(3)]) assert.equal(old.has(edges), false, edges);
});

test("D448: three of the 6 cards of the Archaic Age have an olive grove, and How to play says so", () => {
  const inOrder = html.match(/2: \{ holds: "ship", cards: (\[.*?\])/)[1];
  same(JSON.parse(inOrder).map((edges) => edges.includes("O")), [true, true, true, false, false, false]);
  same(newCards(2).filter(({ edges }) => edges.includes("O")).length, 3);
  assert.match(html.replace(/<[^>]*>/g, ""), /each has a ship\. Three of them have an olive grove/);
});

test("D329: the 6 cards of the Archaic Age have a lake and a ship, also when they are turned", () => {
  const cards = newCards(2);
  same(cards.map(({ edges }) => shapeOf(edges)).sort(), ["LPOP", "OPPL", "OOLO", "PLPP", "PLPL", "PLLL"].map(shapeOf).sort());
  for (const card of cards) {
    card.turn();
    same([card.hasShip, card.hasTreasury, card.copy().hasShip, card.edges.includes("L")], [true, false, true, true]);
  }
  assert.equal(new Card("LPLP").hasShip, false);
});

test("D330: the 6 cards of the Classical Age have a meadow and a treasury, also when they are turned", () => {
  const cards = newCards(3);
  same(cards.map(({ edges }) => shapeOf(edges)).sort(), ["RPCP", "PRCR", "PPOP", "POPO", "PPMP", "PMPM"].map(shapeOf).sort());
  for (const card of cards) {
    card.turn();
    same([card.hasTreasury, card.hasShip, card.edges.includes("P")], [true, false, true]);
  }
});

test("D555: a new card with a road shows a city too, never a lake, a grove or mountains", () => {
  const withRoad = [...newCards(2), ...newCards(3)].filter(({ edges }) => edges.includes("R"));
  same(withRoad.map(({ edges }) => edges).sort(), ["PRCR", "RPCP"]);
});

test("D331: a gift brings 3 points at once, and 4 more before anybody reveals the next card", () => {
  const game = gameWithLand("C", ALL);
  game.give();
  same(game.score.totals, [3, 0]);
  same(gameThatOpens([2]).score.totals, [7, 4]);
});

test("D332: ships and agoras are paid in the evening, together with the trade roads", () => {
  const game = gameWithVillage({ L: 1, M: 1 }, { age: 2, cards: ["PPPP", "PPPP"] });
  for (const column of [5, 6]) game.civilisation.cardLaid([], placed("PLPL", 2, "ship", column), 2);
  game.civilisation.build(game.civilisation.sites.at(-1), "agora", 1);
  game.civilisation.evenings = [game.civilisation.laid + 1];
  game.reveal();
  const [{ row, column }] = game.places;
  game.choose(row, column); game.choose(row, column);
  same([game.score.totals, game.score.lastExtras.length], [[2, 2], 3]);
});

test("D333: a wonder gives 12 points", () => {
  const game = gameWithLand("O", ALL, { age: 3 });
  game.build(game.sitesToBuild[0], "stadium");
  same(game.score.totals, [12, 0]);
});

// ---------- The Owl and the Fox

const SOME = { W: 1, O: 1, L: 0, M: 1 };
// What this rival does as player 2, when both have given so often.
function deedOf(name, { land = "C", gifts = [0, 0], goods = SOME, age = 1, stones = 0, left = 80 } = {}) {
  const { civilisation } = gameWithLand(land, {}, { age });
  Object.assign(civilisation.goods[1], goods);
  gifts.forEach((count, i) => { civilisation.ages.gifts[i] = count; });
  for (let i = 0; i < stones; i++) civilisation.ages.addBuilding();
  const deed = new Rival(name).chooseDeed(civilisation, 2, left);
  return deed && (deed.site ? deed.kind : "gives");
}

test("D334: the Owl gives as long as it has not given more than the other player, and otherwise builds", () => {
  same([[0, 0], [1, 0], [1, 1], [0, 1], [2, 3]].map((gifts) => deedOf("Owl", { gifts })), ["gives", "gives", "gives", "theatre", "theatre"]);
});

test("D335: the Fox gives early while the other keeps up, and later only when Athena is nearly finished", () => {
  const archaic = (more) => deedOf("Fox", { age: 2, ...more });
  same([archaic({ gifts: [1, 1] }), archaic({ gifts: [0, 1] })], ["gives", "theatre"]);
  same([archaic({ left: 40 }), archaic({ left: 40, stones: 6 })], ["theatre", "gives"]);
  same(archaic({ left: 6, stones: 6 }), "theatre");
});

test("D336: in the Classical Age both keep three different goods for a wonder", () => {
  for (const name of ["Owl", "Fox"]) {
    const late = (goods, left = 40, land = "C") => deedOf(name, { age: 3, goods, left, land });
    assert.equal(late(SOME, 40, "O"), "stadium");
    same([late({ W: 1, M: 1 }), late({ W: 1, M: 1 }, 7), late({ W: 2, O: 1, M: 2 })], [null, "theatre", "gives"]);
    same(late({ W: 1, L: 1 }, 7, "L"), "harbour");
  }
});

test("D348: both choose what still gives them most: early the agora, late the theatre", () => {
  for (const name of ["Owl", "Fox"]) {
    const { civilisation } = gameWithLand("C", {}, { age: 2 });
    civilisation.sites[0].owners = [2]; // nobody else can take it
    civilisation.cardLaid([], placed("RRRP", 2, null, 9), 2);
    civilisation.goods[1] = { W: 1, O: 0, L: 1, M: 1 };
    civilisation.ages.gifts[1] = 1; // this rival has just given
    const kindNow = () => new Rival(name).chooseDeed(civilisation, 2, 80).kind;
    const early = kindNow();
    civilisation.evenings = [];
    same([early, kindNow()], ["agora", "theatre"]);
    civilisation.goods[1] = { W: 0, O: 1, L: 0, M: 1 };
    civilisation.cardLaid([], placed("PPRP", 2, null, 7), 2);
    assert.equal(kindNow(), "temple");
  }
});

test("D334, D335: the rival gives in a real game, by the same rules", () => {
  for (const name of ["Owl", "Fox"]) {
    const game = gameWithLand("C", {}, { rival: new Rival(name, chanceFrom(3)), player: 2 });
    give(game, 2, ALL);
    game.playRival();
    same([game.civilisation.ages.gifts, goodsOf(game, 2), game.score.totals[1], game.player], [[0, 1], [0, 0, 0, 0, 0], 3, 1]);
  }
});

test("D315, D316: whole games with the ages end, and the statue counts every deed", () => {
  for (const players of [2, 3, 4]) {
    const chance = chanceFrom(players + 4), game = Game.for(players, null, true);
    while (!game.over) {
      const { canGive, sitesToBuild, player } = game;
      if (canGive && chance() < 0.6) game.give();
      else if (sitesToBuild.length > 0) game.build(sitesToBuild[0], game.civilisation.choicesFor(sitesToBuild[0], player)[0]);
      if (game.isPileOut) continue;
      game.reveal();
      while (game.places.length === 0) game.turn();
      const { row, column } = game.places[Math.floor(chance() * game.places.length)];
      game.choose(row, column); game.choose(row, column);
    }
    const { goods, ages } = game.civilisation;
    assert.ok(goods.every((own) => Object.values(own).every((count) => count >= 0)));
    assert.ok(ages.stones.length <= Math.max(...ages.statue) && [1, 2, 3, 4].includes(ages.age));
    assert.equal(game.board.cards.length - 1 + game.pile.left, 96);
  }
});

// ---------- The page

const thing = (...selectors) => { const element = { dataset: {} }; element.closest = (asked) => (selectors.includes(asked) ? element : null); return element; };
// A stand-in for the page that writes down what happens.
function pageFor(game) {
  const said = [];
  const page = { game, changing: false, waitsForAge: false, openSite: null, statue: { isAsked: false, poke: () => said.push("poke") }, draw() {}, give() { said.push("give"); page.statue.isAsked = false; game.give(); }, life: { touch() {} } };
  return { page, said, controls: Object.assign(controlsOf(page), { focusOn() {}, closeMenu() {} }) };
}

test("D341: while the welcome is coming or open the game waits, also the Owl and the Fox", async () => {
  const { page, controls } = pageFor(gameWithLand("C", ALL));
  page.waitsForAge = true;
  controls.reveal();
  assert.equal(page.game.hand, null);
  const game = gameWithLand("C", {}, { rival: new Rival("Owl"), player: 2 }), other = pageFor(game);
  other.page.waitsForAge = true;
  other.controls.letRivalAct = () => assert.fail("it played on");
  other.controls.playRival();
  await new Promise((done) => setTimeout(done, 1500));
  assert.equal(game.hand, null);
  other.page.game = null; // a new game ends the waiting
  other.page.waitsForAge = false;
});

test("D345: \"How to play\" explains Athena, gifts, ships and wonders with the numbers of the rules", () => {
  const part = html.match(/<div id="civRules" hidden>[\s\S]*?<!-- the end of the extension -->/)[0].replace(/<[^>]*>/g, "");
  const game = gameThatOpens([]);
  const [now, later] = [3, 4];
  same(game.score.totals, [now + later, 0]);
  for (const text of ["any 3 different goods", "she gets 3 stones", `You get ${now} points`, `gives you ${later} points more`, "gives her 1 white stone", "its owner 1 point every evening", "A wonder gives 12 points", "a lake for a lighthouse", "mountains for an oracle", "a grove for a stadium"]) assert.ok(part.includes(text), text);
});

test("D346: a tap on Athena when she shines shows the price, and a tap on the price gives", () => {
  const { page, said, controls } = pageFor(gameWithLand("C", ALL));
  controls.tapStatue({ target: thing(".offer") });
  same([page.statue.isAsked, said], [true, []]);
  controls.tapStatue({ target: thing(".gift") });
  same([page.statue.isAsked, said, page.game.civilisation.ages.gifts], [false, ["give"], [1, 0]]);
});

test("D346: a tap anywhere else, on her again, on the pile or Escape closes the price and gives nothing", () => {
  const { page, said, controls } = pageFor(gameWithLand("C", ALL));
  const open = () => controls.tapStatue({ target: thing(".offer") });
  const ways = [open, () => controls.tapMap({ target: thing(".card") }), () => controls.pressKey({ preventDefault() {} }, "Escape", thing(".gift"), {}), () => controls.reveal()];
  for (const close of ways) {
    open();
    assert.equal(page.statue.isAsked, true);
    close();
    same([page.statue.isAsked, said], [false, []]);
  }
});

test("D346: Enter does the same as a tap", () => {
  const { page, said, controls } = pageFor(gameWithLand("C", ALL));
  const press = (target) => controls.pressKey({ preventDefault() {} }, "Enter", target, {});
  press(thing(".offer"));
  assert.equal(page.statue.isAsked, true);
  press(thing(".gift"));
  same(said, ["give"]);
  controls.tapStatue({ target: thing(".promise") });
  same(said, ["give", "give"], "the pills below the circle give too");
});

test("D359: when Athena does not shine a tap is only a joke, and changes nothing in the game", () => {
  const { page, said, controls } = pageFor(gameWithLand("C", {}));
  const before = JSON.stringify([page.game.score.totals, page.game.civilisation, page.game.player]);
  controls.tapStatue({ target: thing(".poke") });
  same(said, ["poke"]);
  assert.equal(JSON.stringify([page.game.score.totals, page.game.civilisation, page.game.player]), before);
});

test("D347: the round arrow turns the welcome to the next player, and \"Enter the age\" closes it", () => {
  const box = { style: {}, open: true, close() { box.open = false; } };
  screen.elements = { welcome: box };
  for (const [players, turns] of [[2, ["180deg", "360deg"]], [3, ["90deg", "180deg"]], [4, ["90deg", "180deg"]]]) {
    const welcome = new Welcome({ game: { players } });
    same(turns.map(() => { welcome.turnOn(); return box.style.rotate; }), turns);
  }
  const thanked = [], page = { game: gameThatOpens([]), statue: { thank: (shares) => thanked.push(...shares) }, draw() {} };
  const welcome = Object.assign(new Welcome(page), { isComing: true });
  welcome.enter();
  same([box.open, welcome.isComing, thanked], [false, false, []], "the points for the gifts have flown before (D889)");
  screen.elements = {};
});

test("D356: no wonder or harbour covers a small temple, if its land has another card", () => {
  const cards = ["LRPP", "LLPP", "LPPR"].map((edges, column) => ({ card: new Card(edges), row: 0, column, player: 1 }));
  const columnOf = (...columns) => Painter.homeOf({ land: "L", cards: new Set(columns.map((i) => cards[i])), building: null }).column;
  same([columnOf(0, 1, 2), columnOf(0), columnOf(2, 0)], [1, 0, 2]);
});

test("D540: everybody has 3 coins at the start, and again 3 when an age begins", () => {
  const game = Game.for(3, null, true);
  same(game.coins, [3, 3, 3]);
  game.coins = [0, 1, 3];
  game.finishDeed(() => { while (game.civilisation.ages.age < 2) game.civilisation.ages.addBuilding(); });
  same(game.coins, [3, 3, 3]);
});

test("D576: a game with ages begins with one temple, and the pile is as high as without them", () => {
  const temples = (withAges) => { const { cards } = Game.for(2, null, withAges).pile; return [cards.length, cards.filter((edges) => new Card(edges).hasTemple).length]; };
  same([temples(true), temples(false)], [[95, 1], [95, 4]]); // and the gate of Hades
});

test("D577: an age brings its temples with its new cards, two and then one, and the pile stays as high", () => {
  for (const [age, temples, among] of [[2, 2, 16], [3, 1, 14]]) {
    const pile = pileOf(...times(40, () => "PPPP"));
    pile.bringIn(age);
    const next = times(among, () => pile.next().edges);
    same([pile.left, next.filter((edges) => edges === "PPRP").length, next.filter((edges) => edges !== "PPPP").length], [40 - among, temples, 6 + temples]);
    assert.ok(pile.cards.every((edges) => edges === "PPPP"), "all of them come soon");
  }
});
