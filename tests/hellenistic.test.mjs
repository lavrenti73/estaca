// The Hellenistic Age: the Colossus, the Library, the altar of Pergamon, elephants, and Talos (step 46).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Ages, Board, Card, Civilisation, Coast, Game, Pile, Rival, Scourges, Score } = loadRules();
const { Explainer, Painter, PriceList, ScourgeScene, Statue, Welcome, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const placed = (edges, row, column, player = 1, holds = null) => ({ card: new Card(edges, holds), row, column, player });
const siteOn = (land, row, column, ...owners) => ({ land, cards: new Set([placed(`${land}PPP`, row, column)]), owners, building: null, wonder: null });
const LAST = 4;

// A game in the last age. Its map is a row of so many meadows, and the next cards are meadows too.
function lateGame({ long = 5, sites = [], goods = {}, ships = [], cards = 30, rival = null, age = LAST } = {}) {
  const pile = Object.assign(new Pile(), { cards: Array(cards).fill("PPPP") });
  const game = new Game(pile, new Card("PPPP"), 2, rival, true), { civilisation } = game;
  for (let column = 1; column < long; column++) game.board.put(new Card("PPPP"), 0, column, 1);
  civilisation.ages.age = age;
  civilisation.evenings = [];
  civilisation.sites.push(...sites);
  civilisation.newShips.push(...ships);
  Object.assign(civilisation.goods[0], goods);
  civilisation.scourges.awaited = [];
  return game;
}
// Talos stands on this card, and this free square is at his heel.
function gameWithTalos(place, heel, more) {
  const game = lateGame(more);
  Object.assign(game.scourges, { out: "talos", place, heel });
  return game;
}
function lay(game, row, column) {
  game.reveal();
  for (let i = 0; i < 2; i++) game.choose(row, column);
}
const ALL = { W: 1, O: 1, M: 1 };

// ---------- The age and its statue

test("D682: the Hellenistic Age follows the Classical Age like the ages before it", () => {
  const game = lateGame({ age: LAST - 1, goods: ALL });
  const { ages } = game.civilisation;
  game.coins = [0, 1];
  ages.raise(0, ages.missing - 3);
  game.give();
  same([ages.age, ages.isLast, ages.stones, game.coins], [LAST, true, [], [3, 3]]);
  assert.equal(game.score.totals[0], 3 + 4);
  assert.ok(game.pile.cards.some((edges) => edges !== "PPPP"), "its cards are in the pile");
});

test("D683: the stones of each statue fit the length of the game and the number of players", () => {
  const needs = (players, length) => {
    const ages = new Ages(players, read("LENGTHS")[length]);
    return [0, 1, 2, 3].map(() => { const { missing } = ages; ages.raise(0, missing); return missing; });
  };
  same(["normal", "long"].map((length) => needs(2, length)), [[9, 12, 10, 14], [14, 20, 18, 26]]);
  same([needs(3, "normal"), needs(4, "normal")], [[5, 8, 7, 10], [3, 5, 6, 8]]);
  same([needs(3, "long"), needs(4, "long")], [[9, 13, 11, 19], [6, 10, 10, 15]]);
});

test("D539: Athena never needs fewer stones for the third age than for the second", () => {
  const { statue } = new Ages(2);
  assert.ok(statue[1] >= statue[0]);
});

test("D558: she needs at most 12 stones, so that every age can come", () => {
  assert.ok(new Ages(2).statue.slice(0, 3).every((count) => count <= 12));
});

test("D684: the finished Colossus pays 4 points for each gift, the age stays, and later stones are lost", () => {
  const game = lateGame({ goods: ALL }), { ages } = game.civilisation;
  ages.raise(0, 8);
  ages.addGift(2);
  assert.equal(ages.isColossusFinished, false);
  game.give();
  same([ages.age, ages.isColossusFinished, ages.missing, ages.stones.length], [LAST, true, 0, 14]);
  same(game.score.totals, [3 + 4, 4]);
  same(ages.opening, { age: LAST, shares: [{ player: 1, points: 4 }, { player: 2, points: 4 }], first: null, isColossus: true });
  const { left } = game.pile, { opening } = ages;
  ages.addBuilding();
  same([ages.stones.length, ages.opening === opening, game.pile.left], [14, true, left]);
});

test("D685: once the Colossus is finished nobody can give any more, and nobody pays for it", () => {
  const game = lateGame({ goods: { W: 2, O: 2, L: 0, M: 2 } }), { ages } = game.civilisation;
  ages.raise(0, ages.missing - 1);
  assert.equal(game.canGive, true);
  ages.raise(0, 1);
  assert.equal(game.canGive, false);
  game.give();
  same([game.score.totals[0], game.civilisation.goods[0], ages.gifts], [0, { W: 2, O: 2, L: 0, M: 2, B: 0 }, [0, 0]]);
});

// ---------- Wonders, cards and points

test("D686: the Library and the altar come with the last age, and no wonder waits for the statue", () => {
  const kinds = (age, land) => {
    const site = siteOn(land, 5, 5, 1), game = lateGame({ age, sites: [site], goods: ALL });
    assert.ok(game.civilisation.ages.missing > 0);
    return game.civilisation.choicesFor(site, 1);
  };
  same(["L", "M", "O"].map((land) => kinds(3, land)), [["lighthouse"], ["oracle"], ["stadium"]]);
  same(kinds(4, "C"), ["library"]);
  assert.ok(!kinds(3, "C").includes("library") && !kinds(2, "L").includes("lighthouse"));
  const pointsFor = (land, kind) => {
    const site = siteOn(land, 5, 5, 1), game = lateGame({ sites: [site], goods: ALL });
    game.build(site, kind);
    return [game.score.totals[0], site.wonder.kind, game.civilisation.wondersLeft.includes(kind)];
  };
  same(pointsFor("C", "library"), [15, "library", false]);
  same(pointsFor("M", "altar"), [15, "altar", false]);
  same(pointsFor("L", "lighthouse"), [12, "lighthouse", false]);
});

test("D687: in mountains the oracle and the altar are possible side by side, and one place takes one of them", () => {
  const site = siteOn("M", 5, 5, 1), game = lateGame({ sites: [site], goods: { W: 2, O: 2, M: 2 } });
  same(game.civilisation.choicesFor(site, 1), ["oracle", "altar"]);
  game.build(site, "altar");
  same([site.wonder.kind, game.civilisation.choicesFor(site, 1)], ["altar", []]);
});

test("D688: the last age brings six cards with an elephant, and no temple", () => {
  const pile = Object.assign(new Pile(), { cards: Array(30).fill("PPPP") });
  pile.bringIn(LAST);
  same([...pile.cards].filter((edges) => edges !== "PPPP").sort(), ["PCPC", "PCPP", "PCPR", "PMPP", "PPLP", "RPRP"]);
  same(plain(pile.newCards).length, 6);
});

test("D689: an elephant brings two goods, one after the other the one its player has least of", () => {
  const { civilisation } = lateGame({ goods: { W: 3, O: 2, L: 0, M: 1 } });
  const card = placed("PCPP", 0, 5, 1, "elephant");
  civilisation.cardLaid([], card, 1);
  same(civilisation.brought.map(({ good, from }) => [good, from]), [["L", "elephant"], ["L", "elephant"]]);
  same(civilisation.goods[0], { W: 3, O: 2, L: 2, M: 1, B: 0 });
});

test("D701: a card knows its elephant", () => {
  same([new Card("PCPP", "elephant").hasElephant, new Card("PCPP").hasElephant, new Card("PCPP", "elephant").hasTreasury], [true, false, false]);
});

test("D705: points for gifts, wonders and pulls", () => {
  const score = new Score(2);
  score.addGift(1);
  score.addBuilding(1, "altar");
  score.addPull(2, false, { row: 0, column: 0 });
  score.addPull(2, true, { row: 0, column: 0 });
  same(score.totals, [18, 7]);
});

// ---------- Talos

test("D690: Talos wakes in the last age, on the coast, after the others and never beside one", () => {
  const game = lateGame(), { scourges, board } = game;
  const wake = (age, isOut, sites = []) => scourges.wake(age, sites, isOut, board);
  scourges.awaited = ["medusa", "talos"];
  wake(3, false);
  assert.equal(scourges.out, null);
  wake(LAST, true);
  assert.equal(scourges.out, null, "not while the Minotaur is out");
  wake(LAST, false, [siteOn("M", 0, 1, 1)]);
  assert.equal(scourges.out, "medusa");
  wake(LAST, false);
  assert.equal(scourges.out, "medusa", "one at a time");
  scourges.transform();
  wake(LAST, false);
  assert.equal(scourges.out, "talos");
  assert.ok(board.at(scourges.place.row, scourges.place.column) && !board.at(scourges.heel.row, scourges.heel.column));
});

test("D691: he goes two cards on along the coast, clockwise, and further if nothing fits at his heel", () => {
  const game = gameWithTalos({ row: 0, column: 0 }, { row: -1, column: 0 }), { scourges, board } = game;
  scourges.march(board, [], ["PPPP"]);
  same([scourges.place, scourges.heel], [{ row: 0, column: 2 }, { row: -1, column: 2 }]);
  scourges.march(board, [], ["PPPP"]);
  same([scourges.place, scourges.heel], [{ row: 0, column: 4 }, { row: -1, column: 4 }]);
  assert.equal(scourges.story.way.length, 3);
  const picky = gameWithTalos({ row: 0, column: 0 }, { row: -1, column: 0 });
  picky.board.put(new Card("LLLL"), 0, 5, 1);
  picky.scourges.march(picky.board, [], ["LLLL"]);
  same(picky.scourges.place, { row: 0, column: 5 });
});

test("D691: the coast goes around the whole map once, and not into a hole", () => {
  const board = new Board(new Card("PPPP"));
  const ring = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]];
  same(Coast.around(board).length, 4);
  for (const [row, column] of ring) board.put(new Card("PPPP"), row, column, 1);
  const way = Coast.around(board);
  assert.equal(way.length, 12);
  assert.ok(way.every(({ heel }) => board.at(heel.row, heel.column) === undefined || board.at(heel.row, heel.column) === null));
  assert.ok(!way.some(({ heel }) => heel.row === 1 && heel.column === 1), "the hole is no coast");
});

// Something that Talos can hit: a building or a wonder on its place, for the test of his rock.
const built = (kind, column, player = 1) => ({ ...siteOn(kind === "theatre" ? "C" : "L", 0, column, player), home: { row: 0, column }, [kind === "theatre" ? "building" : "wonder"]: { kind, player } });
const AT_HOME = [{ row: 0, column: 0 }, { row: -1, column: 0 }];

test("D1056: he lifts a rock after one tile and throws it after the next, at the nearest thing within 3 tiles, whoever it belongs to", () => {
  const near = { row: 0, column: 3, player: 1 }, next = { row: 0, column: 6, player: 2 }, far = { row: 0, column: 11, player: 1 };
  const { scourges, board } = gameWithTalos(...AT_HOME, { long: 12 });
  same([scourges.march(board, [far, next, near], ["PPPP"]), scourges.hasRock], [null, true]);
  same([scourges.march(board, [far, next, near], ["PPPP"]), scourges.hasRock, scourges.place.column], [near, false, 4]);
});

test("D1056: when nothing is near he keeps his rock, and throws it as soon as something is", () => {
  const far = { row: 0, column: 9, player: 1 };
  const { scourges, board } = gameWithTalos(...AT_HOME, { long: 12 });
  scourges.march(board, [far], ["PPPP"]);
  same([scourges.march(board, [far], ["PPPP"]), scourges.hasRock, scourges.thrown], [null, true, 0]);
  same([scourges.march(board, [far], ["PPPP"]), scourges.hasRock, scourges.thrown], [far, false, 1]);
});

test("D1057: he can hit every building, wonder and new ship, and nothing else", () => {
  const { civilisation } = gameWithTalos(...AT_HOME, { sites: [built("theatre", 1), built("lighthouse", 2, 2), siteOn("C", 0, 3, 1)] });
  civilisation.newShips = [{ row: 0, column: 4, player: 2 }];
  same(civilisation.targets.map(({ kind, player }) => [kind, player]), [["theatre", 1], ["lighthouse", 2], ["ship", 2]]);
});

test("D1058: one rock destroys one thing completely, and its owner can build there again", () => {
  const site = built("lighthouse", 2), other = built("theatre", 1);
  const { civilisation } = gameWithTalos(...AT_HOME, { sites: [other, site] });
  civilisation.destroy(civilisation.targets.find(({ kind }) => kind === "lighthouse"));
  same([site.building, site.wonder, other.building.kind, civilisation.sites.includes(site)], [null, null, "theatre", true]);
});

test("D1059: the points of a building go with it, and a ship takes none, but it is gone from its tile", () => {
  const game = gameWithTalos(...AT_HOME, { sites: [built("theatre", 1), built("lighthouse", 2, 2)] }), { civilisation, score } = game;
  score.totals = [20, 30];
  for (const kind of ["theatre", "lighthouse"]) game.smash(civilisation.targets.find((one) => one.kind === kind));
  same([score.totals, game.scourges.story.rock.points], [[20 - 6, 30 - 12], 12]);
  game.board.at(0, 4).card.holds = "ship";
  civilisation.newShips = [{ row: 0, column: 4, player: 1 }];
  game.smash(civilisation.targets[0]);
  same([score.totals, civilisation.newShips, game.board.at(0, 4).card.holds], [[14, 18], [], null]);
});

test("D1060: a player never falls below 0", () => {
  const score = new Score(2);
  score.totals = [4, 9];
  same([score.lose(1, 6), score.lose(2, 6), score.totals], [4, 6, [0, 3]]);
});

test("D1069: three pulls beat Talos, and then his rock is gone too", () => {
  assert.equal(read("PLUG").pulls, 3);
  const game = gameWithTalos(...AT_HOME), { scourges } = game;
  Object.assign(scourges, { hasRock: true, pulled: 2 });
  lay(game, -1, 0);
  same([scourges.out, scourges.hasRock], [null, false]);
});

test("D693: a card at his heel gives 2, 2 and 5 points, and any other card gives nothing", () => {
  const game = gameWithTalos({ row: 0, column: 0 }, { row: -1, column: 0 }), { scourges, score } = game;
  const { ages } = game.civilisation, gained = [];
  lay(game, 1, 0);
  same([scourges.pulled, score.totals], [0, [0, 0]]);
  for (let i = 0; i < 3; i++) {
    const { player } = game, before = score.totals[player - 1], { row, column } = scourges.heel;
    lay(game, row, column);
    gained.push(score.totals[player - 1] - before);
  }
  same(gained, [2, 2, 5]);
  same([scourges.out, ages.stones], [null, [0]]);
});

test("D704: after the last pull he sleeps where he is, and he never comes back", () => {
  const game = gameWithTalos({ row: 0, column: 0 }, { row: -1, column: 0 }), { scourges } = game;
  scourges.pulled = 2;
  lay(game, -1, 0);
  same([scourges.turned.talos, scourges.heel, scourges.story.turned], [{ row: 0, column: 0 }, null, "talos"]);
  lay(game, 1, 0);
  assert.equal(scourges.out, null);
});

test("D694: the Owl and the Fox take the last pull when nothing better is there", () => {
  for (const name of ["Owl", "Fox"]) {
    const game = gameWithTalos({ row: 0, column: 0 }, { row: -1, column: 0 }, { long: 2, rival: new Rival(name) });
    game.scourges.pulled = 2;
    game.player = 2;
    game.reveal();
    const { row, column } = game.rival.chooseMove(game.viewForRival);
    same([name, row, column], [name, -1, 0]);
  }
});

test("D694: they give what is too much, also when no wonder is left", () => {
  const game = lateGame({ rival: new Rival("Owl") }), { civilisation } = game;
  for (const kind of civilisation.wondersLeft) civilisation.sites.push({ ...siteOn("L", 9, 9, 1), wonder: { kind, player: 1 } });
  Object.assign(civilisation.goods[1], { W: 3, O: 3, L: 3, M: 3 });
  civilisation.ages.raise(0, civilisation.ages.missing - 1);
  const deed = game.rival.chooseDeed(civilisation, 2, 10);
  assert.ok(deed && !deed.site && !deed.isFish);
});

test("D700: the rules are the same with and without Mayhem, and a wonder falls with its own card", () => {
  const [calm, wild] = [false, true].map((withMayhem) => Game.for(2, null, true, read("LENGTHS").long, false, withMayhem));
  same([wild.days, wild.pile.left, wild.civilisation.ages.missing, wild.civilisation.upgradePays], [calm.days, calm.pile.left, calm.civilisation.ages.missing, calm.civilisation.upgradePays]);
  const site = siteOn("C", 0, 3, 1), game = lateGame({ sites: [site], goods: ALL, ships: [{ row: 0, column: 2, player: 1 }] });
  game.build(site, "library");
  const fallen = game.civilisation.forget([{ row: 0, column: 3 }, { row: 0, column: 2 }]);
  same([fallen.length, fallen[0].wonder.kind, fallen[0].cards instanceof Object, game.civilisation.newShips.length], [1, "library", true, 0]);
  same(game.civilisation.wondersLeft.includes("library"), true);
  same([...fallen[0].cards].length, 1, "the page can still show where it stood");
  const other = gameWithTalos({ row: 0, column: 4 }, { row: -1, column: 4 });
  other.board.squares.delete([...other.board.squares.keys()].at(-1)); // the gods took the card below his feet
  other.scourges.march(other.board, [], ["PPPP"]);
  assert.ok(other.board.at(other.scourges.place.row, other.scourges.place.column));
});

// ---------- The page

test("D695: the Colossus grows in rows, and finished he is of bronze, with a torch and a golden Athena beside him", () => {
  const growing = Statue.athena({ age: LAST, stones: [0, 1, 2], missing: 6 }, true);
  assert.equal([...growing.matchAll(/class="stone"/g)].length, 3);
  assert.ok(!growing.includes('class="torch"') && growing.includes("goldAthena"));
  const finished = Statue.athena({ age: LAST, stones: Array(9).fill(0), missing: 0 }, true);
  assert.ok(finished.includes('class="torch"') && finished.includes('class="bends"'));
  assert.match(PriceList.pointsPicture("gift", { age: LAST, missing: 0 }), /^<span class="brings"><b class="pill">\+3<\/b><\/span>$/);
});

test("D696: his march takes 1.7 seconds, the rock 0.9, and the sign at his heel counts the pulls", () => {
  same([read("TALOS_MARCHES"), read("ROCK_FLIES")], [1700, 0.9]);
  const game = gameWithTalos({ row: 0, column: 0 }, { row: -1, column: 0 });
  game.scourges.pulled = 2;
  const { scourgeScene } = pageWith(game);
  const sign = scourgeScene.heelPicture();
  assert.equal([...sign.matchAll(/r="6.500"/g)].length, 3);
  assert.equal([...sign.matchAll(new RegExp(`r="6.500" fill="${read("GOLD")}"`, "g"))].length, 2);
  game.scourges.transform();
  assert.equal(scourgeScene.heelPicture(), "");
  const above = ScourgeScene.standsAt({ row: 0, column: 0, heel: { row: -1, column: 0 } }), below = ScourgeScene.standsAt({ row: 0, column: 0, heel: null });
  assert.ok(above.y > below.y, "he does not hide the sign above him");
});

test("D702: the elephant stands on its card, and two wonders for one place are two plates", () => {
  const { painter } = pageWith(lateGame());
  assert.ok(painter.cardPicture(new Card("PCPP", "elephant")).includes(read("ELEPHANT")));
  assert.ok(!painter.cardPicture(new Card("PCPP")).includes(read("ELEPHANT")));
  const [left, right] = [-1, 1].map((side) => painter.wonderPicture(side < 0 ? "oracle" : "altar", side * 50));
  assert.match(left, /data-kind="oracle"[^>]*translate\(-50,0\)/);
  assert.match(right, /data-kind="altar"[^>]*translate\(50,0\)/);
  assert.match(right, /\+15/);
});

test("D699: the welcome, the feast for the Colossus and \"How to play\" explain the new things", () => {
  const box = { parts: {}, style: {}, querySelector: (name) => (box.parts[name] ??= {}), showModal() {} };
  screen.elements = { welcome: box, enter: {} };
  const game = lateGame({ goods: ALL }), page = pageWith(game), { ages } = game.civilisation;
  const open = () => { new Welcome(page).open(); return Object.values(box.parts).map(({ innerHTML = "" }) => innerHTML).join(" "); };
  page.sounds.play = () => {};
  ages.opening = { age: LAST, shares: [], first: null, isColossus: false };
  assert.match(open(), /the <b>Hellenistic Age[\s\S]*library[\s\S]*altar[\s\S]*Colossus/);
  ages.opening = { age: LAST, shares: [], first: null, isColossus: true };
  assert.match(open(), /The Colossus stands!/);
  screen.elements = {};
  const help = html.slice(html.indexOf("The four ages"));
  for (const words of ["The Hellenistic Age:", "the Library", "the altar", "elephant", "gold plug", "3 pulls"]) assert.ok(help.includes(words), words);
});
