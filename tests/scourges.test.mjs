// Scylla and Medusa: when they come, what they do, and what turns them back.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadRules, readAloud } from "./load.mjs";

const { Card, Civilisation, Game, Pile, Rival, Scourges } = loadRules();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const placed = (edges, row, column, player = 1) => ({ card: new Card(edges), row, column, player });
const siteOn = (land, ...cards) => ({ land, cards: new Set(cards), owners: [1, 2], building: null, wonder: null });
const lake = (row = 0, column = 0) => siteOn("L", placed("LPPP", row, column));
const range = (row = 0, column = 0) => siteOn("M", placed("MPPP", row, column));

// A game with a row of meadow cards, whose next cards are these. It is in this age.
function gameWith({ age = 2, cards = ["PPPP"], long = 12, sites = [], ...more } = {}) {
  const pile = Object.assign(new Pile(), { cards: [...Array(20).fill("PPPP"), ...cards.toReversed()] });
  const game = new Game(pile, new Card("PPPP"), 2, null, true), { civilisation } = game;
  for (let column = 1; column < long; column++) game.board.put(new Card("PPPP"), 0, column, 1);
  civilisation.evenings = [];
  civilisation.ages.statue = [5, 11, 4, 9];
  while (civilisation.ages.age < age) civilisation.ages.addBuilding();
  civilisation.sites.push(...sites);
  Object.assign(civilisation.scourges, more);
  return game;
}
const scourgesOf = (game) => game.civilisation.scourges;
// Lays the next card on this square, turned until it fits.
function lay(game, row, column) {
  game.reveal();
  while (!game.board.fits(game.hand, row, column)) game.turn();
  for (let i = 0; i < 2; i++) game.choose(row, column);
}
const fish = (game, player, count) => { game.civilisation.goods[player - 1].L = count; };

test("D414: after a card the scourges get their turn", () => {
  const game = gameWith({ sites: [lake()] });
  assert.equal(scourgesOf(game).out, null);
  lay(game, 1, 0);
  assert.equal(scourgesOf(game).out, "scylla");
});

test("D414: they also get it when an age begins, before any card", () => {
  const game = gameWith({ age: 1, sites: [lake()] });
  Object.assign(game.civilisation.goods[0], { W: 2, O: 2, L: 2, M: 2 });
  for (let i = 0; i < 4; i++) game.civilisation.ages.addBuilding();
  game.give();
  same([game.civilisation.ages.age, scourgesOf(game).out], [2, "scylla"]);
});

test("D414: in the Bronze Age there is only the Minotaur, and without the extension too", () => {
  const game = gameWith({ age: 1, sites: [lake(), range()] });
  lay(game, 1, 0);
  assert.equal(scourgesOf(game).out, null);
  assert.equal(new Game().scourges, null);
});

test("D415: the Minotaur gets out only if no other scourge is out", () => {
  for (const [out, isOut] of [["scylla", false], ["medusa", false], [null, true]]) {
    const game = gameWith({ age: 1, out, place: { row: 0, column: 9 }, cards: ["HPPP"] });
    game.board.put(new Card("PPHP"), -1, 3, 1);
    game.board.remove(0, 3);
    game.board.put(new Card("PPPP"), 0, 2, 1);
    lay(game, 0, 3);
    same([game.board.minotaur.place !== null, scourgesOf(game).out], [isOut, out]);
  }
});

test("D416: while the Minotaur is out nobody else comes", () => {
  const game = gameWith({ age: 3, sites: [lake(), range()] });
  game.board.minotaur.place = { row: 0, column: 5 };
  lay(game, 1, 0);
  assert.equal(scourgesOf(game).out, null);
});

test("D416: Scylla comes from the Archaic Age on, Medusa from the Classical Age on, Scylla first, and each once", () => {
  const wakes = (age, sites, minotaurIsOut = false) => { const all = new Scourges(); all.wake(age, sites, minotaurIsOut); return all.out; };
  same([wakes(1, [lake(), range()]), wakes(2, [range()]), wakes(2, [lake()]), wakes(3, [range(), lake()]), wakes(3, [range()]), wakes(3, [])], [null, null, "scylla", "scylla", "medusa", null]);
  const all = new Scourges(), seen = [];
  for (let i = 0; i < 4; i++) { all.wake(3, [lake(), range()], false); seen.push(all.out); if (all.out) all.transform(); }
  same(seen, ["scylla", "medusa", null, null]);
});

test("D417: she sits in the lake that was finished last", () => {
  const all = new Scourges();
  all.wake(2, [lake(0, 0), lake(4, 4), range(7, 7)], false);
  same(all.place, { row: 4, column: 4 });
});

test("D417: she takes nothing from a lake that is finished while she is out", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 9 }, eaten: 3, awaited: [], cards: ["LPPP"] });
  game.board.remove(0, 3);
  game.board.put(new Card("PPLP"), -1, 3, 1);
  lay(game, 0, 3);
  same([game.civilisation.goods[0].L, scourgesOf(game).eaten, scourgesOf(game).out], [3, 3, "scylla"], "two tiles and the bonus");
});

test("D440: two lakes finished with one card give their player all four fish while she is hungry", () => {
  const { civilisation } = gameWith({ out: "scylla", place: { row: 0, column: 9 }, eaten: 2 });
  const two = [0, 1].map((column) => ({ land: "L", cards: new Set([placed("LPPP", 0, column)]), owners: [1] }));
  civilisation.cardLaid(two, placed("LPLP", 0, 0), 1);
  assert.equal(civilisation.goods[0].L, 4);
});

test("D441: she needs four fish, one less after each, and none when she is not out", () => {
  const all = Object.assign(new Scourges(), { out: "scylla" }), needs = [all.hunger];
  for (let i = 0; i < 4; i++) { all.eat(1); needs.push(all.hunger); }
  same(needs, [4, 3, 2, 1, 0]);
  same([new Scourges().hunger, Object.assign(new Scourges(), { out: "medusa" }).hunger], [0, 0]);
});

test("D442: \"How to play\" says how to get fish for her", () => {
  assert.match(readAloud(html).replace(/<[^>]*>/g, ""), /Scylla wakes up.*Tap her to feed her.*Close a lake to get more fish/);
});

test("D418: while she is out no ship pays and no harbour can be built", () => {
  const harbour = { ...lake(), building: { kind: "harbour", player: 1 } }, free = lake(3, 3);
  const { civilisation } = gameWith({ sites: [harbour, free] });
  Object.assign(civilisation.goods[0], { W: 1, L: 1 });
  same([civilisation.payToday().length, civilisation.choicesFor(free, 1)], [1, ["harbour"]]);
  Object.assign(civilisation.scourges, { out: "scylla", place: { row: 0, column: 0 } });
  same([civilisation.payToday().length, civilisation.choicesFor(free, 1), civilisation.placesFor(1)], [0, [], []]);
});

test("D420: with the fourth fish she becomes a nymph, who stays on her lake", () => {
  const all = new Scourges(), place = { row: 2, column: 2 };
  Object.assign(all, { out: "scylla", place });
  same([all.eat(2), all.eat(1)], [false, false]);
  assert.equal(all.eat(1), true);
  all.transform();
  same([all.out, all.place, all.turned.scylla], [null, null, place]);
});

test("D421: throwing a fish is a deed, and other deeds can follow", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 0 } });
  assert.equal(game.canFeed, false, "no fish");
  fish(game, 1, 2);
  Object.assign(game.civilisation.goods[0], { W: 1, O: 1, M: 1 });
  same([game.canFeed, game.canGive], [true, true]);
  game.act({ isFish: true });
  same([game.canFeed, game.canGive, game.civilisation.goods[0].L, game.player], [true, true, 1, 1]);
});

test("D572: one or two fish in a turn: a third one stays in the chest, and the next player can throw two again", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 9 }, awaited: [], cards: ["PPPP"] });
  fish(game, 1, 3);
  fish(game, 2, 2);
  game.feed(3);
  same([game.civilisation.goods[0].L, scourgesOf(game).eaten], [3, 0], "three at once are too many");
  game.feed(2);
  game.feed();
  same([game.civilisation.goods[0].L, scourgesOf(game).eaten, game.score.totals, game.canFeed], [1, 2, [4, 0], false]);
  const { row, column } = (game.reveal(), game.places[0]);
  lay(game, row, column);
  same([game.player, game.civilisation.fishFor(2)], [2, 2]);
});

test("D1048: two fish at once bring 2 and 5 when she needs no more, and nobody can give more than she needs", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 0 }, eaten: 2, awaited: [] });
  fish(game, 1, 3);
  game.feed(2);
  same([game.score.totals[0], scourgesOf(game).out, game.civilisation.goods[0].L], [7, null, 1]);
  const last = gameWith({ out: "scylla", place: { row: 0, column: 0 }, eaten: 3, awaited: [] });
  fish(last, 1, 3);
  same(last.civilisation.fishFor(1), 1);
});

test("D1048: the Owl and the Fox throw two when they have enough, and then take their card", () => {
  for (const name of ["Owl", "Fox"]) {
    const game = gameWith({ out: "scylla", place: { row: 0, column: 9 }, awaited: [] });
    Object.assign(game, { rival: new Rival(name, () => 0), player: 2 });
    game.civilisation.fillChests(2, "");
    fish(game, 2, 4);
    game.act(game.rivalsDeed);
    game.act(game.rivalsDeed);
    same([game.civilisation.goods[1].L, scourgesOf(game).eaten, game.rivalsDeed?.isFish ?? false], [2, 2, false]);
  }
});

test("D421: with a card in the hand, or when she is not there, nobody throws", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 0 } });
  fish(game, 1, 1);
  game.reveal();
  game.feed();
  const without = gameWith();
  fish(without, 1, 1);
  without.feed();
  same([game.civilisation.goods[0].L, without.civilisation.goods[0].L], [1, 1]);
});

test("D422: 2 points for a fish, and 5 for the last one", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 0 }, awaited: [] }), points = [];
  fish(game, 1, 5);
  for (let i = 0; i < 4; i++) { scourgesOf(game).givenNow = 0; game.feed(); points.push(game.score.totals[0]); }
  same(points, [2, 4, 6, 11]);
});

test("D423: a scourge that is transformed adds a white stone, and an age that begins with it counts", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 0 }, eaten: 3, awaited: [] }), { ages } = game.civilisation;
  fish(game, 1, 2);
  game.feed();
  same(ages.stones, [0]);
  const late = gameWith({ out: "scylla", place: { row: 0, column: 0 }, eaten: 3, awaited: ["medusa"], sites: [range(0, 4)] });
  fish(late, 1, 1);
  for (let i = 0; i < 10; i++) late.civilisation.ages.addBuilding();
  late.feed();
  same([late.civilisation.ages.age, late.coins, scourgesOf(late).out], [3, [3, 3], "medusa"]);
});

test("D426: Medusa starts in the mountains that were finished last", () => {
  const all = new Scourges();
  all.wake(3, [range(0, 0), range(5, 5), lake(1, 1)].filter(({ land }) => land === "M"), false);
  same([all.out, all.place], ["medusa", { row: 5, column: 5 }]);
});

test("D426: she walks one card a turn to the nearest land with a building or with room for one, and never stays", () => {
  const { board } = gameWith(), all = Object.assign(new Scourges(), { out: "medusa", place: { row: 0, column: 5 } });
  const theatre = { ...siteOn("C", placed("CPPP", 0, 8)), building: { kind: "theatre", player: 1 } }, ways = [];
  const far = siteOn("C", placed("CPPP", 0, 0)), empty = range(0, 4);
  for (let i = 0; i < 11; i++) { all.walk(board, [far, theatre, empty]); ways.push(all.place.column); }
  same(ways, [6, 7, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
});

test("D534: she goes to a place where she has not been yet, not to and fro between two near ones, and then begins anew", () => {
  const { board } = gameWith(), all = Object.assign(new Scourges(), { out: "medusa", place: { row: 0, column: 4 } });
  const cities = [2, 4, 8].map((column) => siteOn("C", placed("CPPP", 0, column))), ways = [];
  for (let i = 0; i < 14; i++) { all.walk(board, cities); ways.push(all.place.column); }
  same(ways.slice(0, 8), [3, 2, 3, 4, 5, 6, 7, 8]);
  for (const goal of [4, 2]) assert.ok(ways.slice(8).includes(goal), `${ways}`);
  assert.ok(ways.every((column, i) => Math.abs(column - [4, ...ways][i]) === 1), "one step after every card");
});

test("D427: buildings on her land pay nothing, and a trade road past it pays 1", () => {
  const card = placed("CPPP", 0, 0), other = placed("CPPP", 0, 1);
  const city = { ...siteOn("C", card, other), building: { kind: "theatre", player: 1 } };
  const village = { ...siteOn("V", placed("RRRP", 3, 3)), building: { kind: "agora", player: 1 } };
  const { civilisation } = gameWith({ age: 3, sites: [city, village] });
  civilisation.roads.push({ cards: new Set([card]), owners: [1] });
  const paidWithHerAt = (row, column) => { Object.assign(civilisation.scourges, { out: "medusa", place: { row, column } }); return civilisation.payToday().map(({ points }) => points); };
  same([paidWithHerAt(9, 9), paidWithHerAt(0, 2), paidWithHerAt(3, 3)], [[2, 1, 2], [1, 2], [2, 1]]); // road, theatre, agora
});

test("D427: nobody builds on her land or on the eight squares around her", () => {
  const far = siteOn("C", placed("CPPP", 5, 5)), near = siteOn("C", placed("CPPP", 1, 1)), hers = siteOn("O", placed("OPPP", 0, 0), placed("OPPP", 7, 0));
  const { civilisation } = gameWith({ age: 3, sites: [far, near, hers], out: "medusa", place: { row: 0, column: 0 } });
  Object.assign(civilisation.goods[0], { W: 5, O: 5, L: 5, M: 5 });
  same(civilisation.sites.map((site) => civilisation.choicesFor(site, 1)), [["theatre"], [], []]);
  civilisation.scourges.transform();
  same(civilisation.sites.map((site) => civilisation.choicesFor(site, 1)), [["theatre"], ["theatre"], ["stadium"]]);
});

// An open lake lies below the row of meadow. A card with a lake at its top closes it on the square (2, column).
function openLake(game, column = 5) {
  game.board.put(new Card("PPLP"), 1, column, 2);
  return game;
}

test("D429: only a lake that is closed turns her back, and only her", () => {
  const all = Object.assign(new Scourges(), { out: "medusa", place: { row: 2, column: 2 } });
  same([[{ land: "L" }], [{ land: "M" }, { land: "L" }], [{ land: "M" }], []].map((finished) => all.seesHerself(finished)), [true, true, false, false]);
  all.out = "scylla";
  assert.equal(all.seesHerself([{ land: "L" }]), false);
});

test("D430: a mirror transforms her at once, and after any other card she walks", () => {
  const theatre = { ...siteOn("C", placed("CPPP", 0, 9)), building: { kind: "theatre", player: 1 } };
  const start = { age: 3, out: "medusa", place: { row: 0, column: 5 }, awaited: [], sites: [theatre] };
  const walks = gameWith(start);
  lay(walks, 1, 0);
  same([scourgesOf(walks).out, scourgesOf(walks).place], ["medusa", { row: 0, column: 6 }]);
  const mirror = openLake(gameWith({ ...start, cards: ["LPPP"] }));
  lay(mirror, 2, 5);
  same([scourgesOf(mirror).out, scourgesOf(mirror).turned.medusa, scourgesOf(mirror).story.turned], [null, { row: 0, column: 5 }, "medusa"]);
});

test("D431: the mirror brings 5 points, and what was stone pays the same evening", () => {
  const agora = { ...siteOn("V", placed("RRRP", 0, 5, 2)), building: { kind: "agora", player: 2 } };
  const game = openLake(gameWith({ age: 3, out: "medusa", place: { row: 0, column: 5 }, awaited: [], sites: [agora], cards: ["LPPP"] }));
  game.civilisation.evenings = [1];
  lay(game, 2, 5);
  const [forLake] = game.score.lastFinished.map(({ points }) => points);
  same(game.score.totals.map((all, i) => all - forLake[i]), [5, 2]);
});

test("D434: the Owl and the Fox throw the last fish, and close a lake for Medusa", () => {
  for (const name of ["Owl", "Fox"]) {
    const rival = new Rival(name, () => 0), { civilisation } = gameWith({ out: "scylla", place: { row: 0, column: 0 }, eaten: 3 });
    civilisation.goods[1].L = 1;
    same(rival.chooseDeed(civilisation, 2, 30), { isFish: true });
    const game = openLake(gameWith({ age: 3, out: "medusa", place: { row: 0, column: 5 }, awaited: [], cards: ["LPPP"] }));
    game.rival = rival;
    game.player = 2;
    game.playRival();
    assert.equal(scourgesOf(game).out, null, name);
    assert.ok(game.score.totals[1] >= 5);
  }
});

test("D434: they give the goods they have most of, and build in the new places", () => {
  const owl = new Rival("Owl", () => 0), { civilisation } = gameWith({ sites: [siteOn("O", placed("OPPP", 0, 2))] });
  Object.assign(civilisation.goods[1], { W: 1, O: 1, M: 0 });
  assert.equal(owl.chooseDeed(civilisation, 2, 30).kind, "taverna");
  Object.assign(civilisation.goods[1], { W: 1, O: 5, L: 1, M: 1 });
  assert.equal(owl.chooseDeed(civilisation, 2, 30).isGift, true);
});

test("D434: whole games with every scourge and every rival end, and never two scourges are out", () => {
  const seen = new Set();
  for (const name of ["Owl", "Owl", "Owl", "Owl", "Owl", "Owl"]) {
    const game = Game.for(2, new Rival(name), true), helper = new Rival("Owl");
    game.rival.chooseMove = game.rival.chooseMove.bind(game.rival);
    while (!game.over) {
      if (game.rivalsTurn) game.playRival();
      else {
        const deed = game.mayAct ? helper.chooseDeed(game.civilisation, 1, game.pile.left) : null;
        if (deed) game.act(deed);
        game.reveal();
        if (!game.hand) break;
        const move = helper.chooseMove(game.viewForRival);
        game.prepare(move);
        for (let i = 0; i < 2; i++) game.choose(move.row, move.column);
      }
      const { out } = scourgesOf(game);
      assert.ok(!(out && game.board.minotaur.place));
      if (out) seen.add(out);
      assert.ok(Object.values(game.civilisation.goods).every((own) => Object.values(own).every((count) => count >= 0)));
    }
  }
  assert.ok(seen.has("scylla"));
});

test("D1053: she is full after four fish, which bring 11 points", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 0 }, awaited: [] });
  fish(game, 1, 4);
  game.feed(2);
  assert.equal(scourgesOf(game).out, "scylla");
  scourgesOf(game).givenNow = 0;
  game.feed(2);
  same([scourgesOf(game).out, game.score.totals[0], game.civilisation.goods[0].L], [null, 11, 0]);
});

test("D575: it knows that she needs four fish, and how many somebody has thrown in this turn", () => {
  const game = gameWith({ out: "scylla", place: { row: 0, column: 9 } });
  fish(game, 1, 1);
  const before = [scourgesOf(game).hunger, scourgesOf(game).givenNow];
  game.feed();
  same([before, [scourgesOf(game).hunger, scourgesOf(game).givenNow]], [[4, 0], [3, 1]]);
});
