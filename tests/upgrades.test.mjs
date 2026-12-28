// Bigger buildings, one gift in a turn, a harder Colossus, catapults that hit everything of the others, and things that answer a poke (step 56).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, readAloud } from "./load.mjs";

const { Ages, Card, Civilisation, Game, Landscape, Rival, Siege } = loadRules();
const { Explainer, Painter, PriceList, Rage, controlsOf, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const words = (text) => readAloud(text).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const NOTHING = { W: 0, O: 0, L: 0, M: 0, B: 0 };
const RICH = { W: 5, O: 5, L: 5, M: 5, B: 5 };
const LAST = 4;

// A game on a map from [edges, row, column, player]. Every land that is closed is a place to build. Player 1 has all goods.
function gameOn(cards, { age = 3, goods = RICH, length = "normal", hasWar = false, players = 2, rival = null } = {}) {
  const game = Game.for(players, rival, true, read("LENGTHS")[length], hasWar);
  const { board, civilisation } = game;
  board.squares.clear();
  for (const [edges, row, column, player] of cards) board.put(new Card(edges), row, column, player);
  for (const { finished, land, cards: own } of Landscape.all(board)) if (finished && "CLOM".includes(land)) civilisation.addSite(land, own, [...new Set([...own].map(({ player }) => player))]);
  civilisation.goods.forEach((own) => Object.assign(own, NOTHING));
  Object.assign(civilisation.goods[0], goods);
  Object.assign(civilisation.ages, { age, stones: [] });
  game.newest = { row: 99, column: 99 };
  return game;
}
const pair = (land, row, column, players = [1, 1]) => [[`PP${land}P`, row, column, players[0]], [`${land}PPP`, row + 1, column, players[1]]];
const siteAt = (game, row, column) => game.civilisation.sites.find(({ cards }) => [...cards].some((one) => one.row === row && one.column === column));
function gameWith(land, kind, more) {
  const game = gameOn(pair(land, 0, 0), { ...more, age: 1 }), [site] = game.civilisation.sites; // in the first age no wonder is in the way
  game.build(site, kind);
  Object.assign(game.civilisation.ages, { age: more?.age ?? 3, stones: [] });
  return { game, site, civilisation: game.civilisation };
}
const KINDS = [["C", "theatre"], ["O", "taverna"], ["L", "harbour"]];
const pageOf = (game) => {
  const page = pageWith(game);
  Object.assign(page.view, { turnOf: () => 0, onScreen: (x, y) => ({ x, y }) });
  return page;
};

// ---------- Upgrades

test("D834: a building grows once, from the third age on, for its own price, and only for its owner", () => {
  for (const [land, kind] of KINDS) {
    const { game, site, civilisation } = gameWith(land, kind), before = { ...civilisation.goods[0] };
    assert.equal(site.building?.kind, kind);
    assert.ok(game.sitesToBuild.includes(site), kind);
    same(civilisation.choicesFor(site, 2), []);
    game.build(site, kind);
    assert.equal(site.building.isUpgraded, true);
    for (const good of new Set(read("BUILDINGS")[kind].cost)) assert.equal(before[good] - civilisation.goods[0][good], [...read("BUILDINGS")[kind].cost].filter((one) => one === good).length, `${kind} ${good}`);
    same(civilisation.choicesFor(site, 1), [], "only once");
  }
  for (const age of [1, 2]) {
    const { site, civilisation } = gameWith("C", "theatre", { age });
    same(civilisation.choicesFor(site, 1), [], `not in age ${age}`);
  }
});

test("D834: it cannot grow without the goods, open, of stone, after the last evening, and a catapult never", () => {
  const cases = [
    ({ civilisation }) => Object.assign(civilisation.goods[0], NOTHING),
    ({ site }) => { site.isBroken = true; },
    ({ civilisation }) => { civilisation.evenings = []; },
    ({ game }) => { game.scourges.turnsToStone = () => true; },
  ];
  for (const change of cases) {
    const made = gameWith("C", "theatre");
    same(made.civilisation.choicesFor(made.site, 1), ["theatre"]);
    change(made);
    same(made.civilisation.choicesFor(made.site, 1), [], String(change));
  }
  const { site, civilisation } = gameWith("C", "catapult", { hasWar: true });
  same(civilisation.choicesFor(site, 1), []);
});

test("D835: the bigger building pays 3 more every evening, 2 in a long game and in Mayhem, and nothing while it is open", () => {
  for (const [length, pays] of [["normal", 3], ["long", 2], ["mayhem", 2]]) {
    const { game, site, civilisation } = gameWith("C", "theatre", { length });
    const today = () => civilisation.payingBuildings?.find((one) => one.site === site)?.points ?? civilisation.everyEvening(site.building);
    const before = today();
    game.build(site, "theatre");
    assert.equal(today() - before, pays, length);
  }
  const { game, site, civilisation } = gameWith("C", "theatre");
  game.build(site, "theatre");
  const paid = () => civilisation.payToday().filter(({ player }) => player === 1).reduce((sum, { points }) => sum + points, 0);
  assert.equal(paid(), 3);
  site.isBroken = true;
  assert.equal(paid(), 0);
});

test("D836: an upgrade is one stone for the statue", () => {
  const { game, site, civilisation } = gameWith("C", "theatre");
  game.build(site, "theatre");
  assert.equal(civilisation.ages.stones.length, 1);
});

test("D837: an upgrade gives no points at once", () => {
  const { game, site } = gameWith("C", "theatre"), before = [...game.score.totals];
  game.build(site, "theatre");
  same(game.score.totals, before);
});

test("D845: the Owl and the Fox upgrade before they give when it brings 9 points or more, and not for less than 4", () => {
  for (const name of ["Owl", "Fox"]) {
    const { game, site, civilisation } = gameWith("C", "theatre"), rival = new Rival(name);
    rival.wantsToGive = () => true;
    const deedWith = (evenings) => { civilisation.evenings = Array.from({ length: evenings }, (_, i) => 500 + i); return rival.chooseDeed(civilisation, 1, 40); };
    same([deedWith(3).site === site, deedWith(3).kind], [true, "theatre"]);
    assert.equal(deedWith(2).isGift, true, "6 points are less than a gift");
    rival.wantsToGive = () => false;
    assert.equal(deedWith(2).site, site);
    assert.notEqual(deedWith(1)?.site, site, "3 points are too few");
    assert.ok(game);
  }
});

// ---------- Gifts and the Colossus

test("D838: after one gift nobody can give again until the next tile lies", () => {
  const game = gameOn(pair("C", 0, 0)), { civilisation } = game;
  game.give();
  const { M } = civilisation.goods[0], [points] = game.score.totals;
  assert.equal(game.canGive, false);
  game.give();
  same([civilisation.goods[0].M, game.score.totals[0]], [M, points]);
});

test("D839: the next player can give again", () => {
  const game = gameOn(pair("C", 0, 0));
  Object.assign(game.civilisation.goods[1], RICH);
  game.give();
  game.reveal();
  const [{ row, column }] = game.places;
  for (let i = 0; i < 2; i++) game.choose(row, column);
  same([game.player, game.canGive], [2, true]);
});

test("D840: the stones of each statue, by players and by length", () => {
  const needs = (length, players) => plain(new Ages(players, read("LENGTHS")[length]).statue);
  same([2, 3, 4].map((players) => needs("normal", players)), [[7, 9, 8, 11], [4, 5, 5, 8], [3, 4, 4, 6]]);
  same([2, 3, 4].map((players) => needs("mayhem", players)), [[16, 20, 18, 32], [10, 13, 12, 22], [8, 10, 9, 17]]);
  same(needs("long", 2), [11, 14, 14, 20]);
});

test("D841: a gift brings 4 points when the statue is finished", () => {
  const { ages } = gameOn(pair("C", 0, 0)).civilisation;
  ages.addGift(1);
  ages.raise(0, ages.missing);
  same(ages.opening.shares, [{ player: 1, points: 4 }]);
});

test("D846: the fleet of the long game has 39 ships, and War brings no more", () => {
  const ships = (length, isWar) => Game.for(2, null, true, read("LENGTHS")[length], isWar).persians.ships;
  same([ships("long", false), ships("long", true), ships("normal", true) - ships("normal", false)], [39, 39, 0]);
});

test("D842: a finished Colossus counts no more gifts and no more stones", () => {
  const { ages } = gameOn(pair("C", 0, 0), { age: LAST }).civilisation;
  ages.raise(0, ages.missing);
  assert.equal(ages.isColossusFinished, true);
  const { length } = ages.stones;
  ages.addGift(1);
  ages.addBuilding();
  same([ages.stones.length, ages.gifts], [length, [0, 0]]);
});

test("D843: when he stands the price list has no gift any more", () => {
  const game = gameOn(pair("C", 0, 0), { age: LAST }), { ages } = game.civilisation;
  const hasGift = () => pageOf(game).priceList.picture(1).includes('data-kind="gift"');
  assert.equal(hasGift(), true);
  ages.raise(0, ages.missing);
  assert.equal(hasGift(), false);
});

test("D855: the statue shines until the one gift of this turn is given", () => {
  const game = gameOn(pair("C", 0, 0), { age: LAST }), { statue } = pageOf(game);
  assert.equal(statue.shines, true);
  game.give();
  assert.equal(statue.shines, false);
});

test("D854: the finished Colossus does not shine, and his welcome says what he is good for", () => {
  const finished = gameOn(pair("C", 0, 0), { age: LAST }), { ages } = finished.civilisation;
  ages.raise(0, ages.missing);
  assert.equal(pageOf(finished).statue.shines, false);
  assert.match(words(read("COLOSSUS_STANDS").can), /5 ships/);
  assert.match(words(read("COLOSSUS_STANDS").can), /no more gifts/);
});

test("D850: whoever holds the statue reads what is missing, the gift, that there is one in a turn, and what the finished one is good for", () => {
  const says = (age, isFinished) => {
    const game = gameOn(pair("C", 0, 0), { age }), { ages } = game.civilisation;
    if (isFinished) ages.raise(0, ages.missing);
    return words(pageOf(game).explainer.statue());
  };
  for (const one of [/Athena/, /7 stones to go/, /3 different goods/, /\+3 now and \+4/, /One gift in a turn/, /Archaic Age begins/]) assert.match(says(1), one);
  for (const one of [/The Colossus/, /11 stones to go/, /with bronze/, /5 ships/]) assert.match(says(LAST), one);
  assert.match(says(LAST, true), /no more gifts/);
  assert.match(says(LAST, true), /5 ships/);
});

// ---------- What one sees of an upgrade

test("D847: a gold arrow stands where one can upgrade, and the plate shows the price, +3 for every evening left, and the stone", () => {
  const { game, site } = gameWith("C", "theatre"), page = pageOf(game);
  page.view.cardSize = 100;
  assert.match(page.painter.hammersPicture(), /aria-label="Build a bigger theatre"/);
  page.openSite = site;
  const plate = page.painter.choicePicture("theatre", 0), left = game.civilisation.eveningsLeft;
  assert.match(plate, new RegExp(`Upgrade the theatre, for [^"]*It gives 3 points more every evening, ${left} evenings left`));
  assert.ok(plate.includes("choice upgrade") && plate.includes(read("UPGRADED_PICTURE").theatre));
  assert.ok(plate.includes("+1"));
});

test("D849: the words of a held building say what an upgrade costs and gives, and then what it gives", () => {
  const { game, site } = gameWith("C", "theatre"), { explainer } = pageOf(game), says = () => words(explainer.house(site, site.building));
  assert.match(says(), /Upgrade: pay .* again, and it gives 3 more every evening\. \d evenings left\./);
  assert.doesNotMatch(says(), /catapult/);
  game.build(site, "theatre");
  assert.match(says(), /The upgrade gives 3 more every evening\./);
  const war = gameWith("C", "theatre", { hasWar: true });
  assert.match(words(pageOf(war.game).explainer.house(war.site, war.site.building)), /A catapult can hit it/);
});

test("D856: the welcome, the price list and How to play say the new rules", () => {
  assert.match(words(read("AGES")[3].can), /upgrade|bigger/i);
  const game = gameOn(pair("C", 0, 0));
  assert.match(words(pageOf(game).priceList.picture(1)), /Upgrade: pay the same again for your building, and it gives \+3/);
  const rules = words(html.match(/<div id="civRules" hidden>[\s\S]*?<!-- the end of the extension -->/)[0]);
  for (const one of [/one gift in a turn/, /3 points now and 4 when he is finished/, /Upgrades: from the Classical Age on/, /once/]) assert.match(rules, one);
  assert.doesNotMatch(rules, /6 points more/);
});

// ---------- War: everything of the others

// Player 1 has a catapult in a city at 0,0 and 1,0; player 2 laid the lower tile.
function warOn(cards) {
  const game = gameOn([...pair("C", 0, 0, [1, 2]), ...cards], { hasWar: true }), site = siteAt(game, 0, 0);
  game.build(site, "catapult");
  return { game, site, civilisation: game.civilisation };
}
const targets = (game, site) => Siege.targetsOf(game, site).map(({ row, column }) => `${row},${column}`).sort();

test("D844: every tile of another player within 5 tiles is a target, whatever its land", () => {
  const { game, site } = warOn([["PPPP", 0, 3, 2], ["RPRP", 1, 3, 2], ["PPLP", 2, 3, 2], ["PPOP", 3, 3, 2], ["PPMP", 4, 3, 2], ["PPHP", 5, 3, 2], ["PPPP", 0, 4, 1], ["PPPP", 1, 4, 0], ["PPPP", 0, 6, 2]]);
  same(targets(game, site), ["0,3", "1,3", "2,3", "3,3", "4,3", "5,3"]);
});

test("D844: what stands on a tile decides whose it is", () => {
  for (const [tiles, builder, expected] of [[[1, 1], 2, ["3,3"]], [[2, 2], 1, ["4,3"]]]) {
    const { game, site, civilisation } = warOn(pair("L", 3, 3, tiles)), lake = siteAt(game, 3, 3);
    Object.assign(lake, { building: { kind: "harbour", player: builder }, home: { row: 3, column: 3 } });
    same(targets(game, site), expected);
    lake.building = null;
    lake.wonder = { kind: "lighthouse", player: builder };
    same(targets(game, site), expected);
    assert.ok(civilisation);
  }
});

test("D857: a hit gives the points of the tile, three times in a closed big land, and those of what falls with it", () => {
  const range = [["PMPP", 3, 0, 2], ["PMPM", 3, 1, 2], ["PMPM", 3, 2, 2], ["PPPM", 3, 3, 2]];
  const { game } = warOn([...range, ["PPPP", 0, 4, 2], ["OPPP", 5, 0, 2], ...pair("L", 4, 4, [2, 1])]);
  const loot = (row, column) => Siege.lootOf(game, { row, column }, 1);
  same([loot(3, 1), loot(0, 4), loot(5, 0), loot(4, 4)], [3, 0, 3, 2]);
  const lake = siteAt(game, 4, 4);
  Object.assign(lake, { wonder: { kind: "lighthouse", player: 2 }, home: { row: 4, column: 4 } });
  assert.equal(loot(4, 4), 2 + 12);
  lake.home = { row: 5, column: 4 };
  assert.equal(loot(5, 4), 12, "the own tile below it brings nothing");
});

test("D857: a shot at a bigger harbour ends its income, and its owner keeps the points", () => {
  const { game, site, civilisation } = warOn(pair("L", 3, 3, [2, 2])), lake = siteAt(game, 3, 3);
  Object.assign(lake, { building: { kind: "harbour", player: 2, isUpgraded: true }, home: { row: 3, column: 3 } });
  const before = [...game.score.totals];
  game.shoot(site, { row: 3, column: 3 });
  const { blow } = game, lost = game.suffer();
  same([blow.by, blow.of, blow.loot, lost.length], [1, 2, 2 + 4, 1]);
  same(game.score.totals, [before[0] + 6, before[1]]);
  same(civilisation.payToday().filter(({ player }) => player === 2), []);
  assert.equal(game.board.at(3, 3), undefined);
});

test("D858: a wonder that fell can be built again, by anybody, for 12 points", () => {
  const { game, site, civilisation } = warOn([...pair("L", 3, 3, [2, 2]), ...pair("L", 3, 5, [1, 1])]), lake = siteAt(game, 3, 3), other = siteAt(game, 3, 5);
  Object.assign(lake, { wonder: { kind: "lighthouse", player: 2 }, home: { row: 3, column: 3 } });
  assert.ok(!civilisation.choicesFor(other, 1).includes("lighthouse"));
  game.shoot(site, { row: 3, column: 3 });
  game.suffer();
  assert.ok(civilisation.choicesFor(other, 1).includes("lighthouse"));
  const [before] = game.score.totals;
  Object.assign(civilisation.goods[0], { ...NOTHING, W: 1, O: 1, L: 1 });
  game.build(other, "lighthouse");
  assert.equal(game.score.totals[0] - before, 12);
});

test("D859: the plate after a hit has the flag of whoever lost the thing, also when it stood on an own tile", () => {
  const box = { classList: { toggle() {} }, style: {} };
  screen.elements = { wrath: box };
  const said = Object.assign(Object.create(Rage.prototype), { placePlate() {}, hides: null });
  said.tell({ kind: "shot", tiles: [{ player: 1 }], by: 1, of: 2, loot: 4 }, [{ building: { kind: "harbour", player: 2 }, wonder: null }]);
  clearTimeout(said.hides);
  screen.elements = {};
  assert.match(box.innerHTML, /shoots at a tile of/);
  const flags = [...box.innerHTML.matchAll(/<svg class="[^"]*flag[\s\S]*?<\/svg>|aria-label="Player (\d)"/g)];
  assert.ok(box.innerHTML.split("shoots at a tile of")[1].includes(read("Banner").flag(2)), String(flags.length));
  assert.match(words(box.innerHTML), /Lost: harbour/);
});

// ---------- Pokes

// A page on which something moves, and what one hears and reads.
function pokes(game, { canMove = true } = {}) {
  const page = pageOf(game), heard = [], told = [], later = [], moved = [];
  Object.defineProperty(page, "canMove", { value: canMove });
  page.sounds = { once: (name) => heard.push(name), cry: (name) => heard.push(name), play: (name) => heard.push(name) };
  page.explainer.show = (text) => told.push(words(text));
  page.signs.later = (name, time, act) => later.push([name, time, act]);
  const body = { getAnimations: () => moved.filter(({ over }) => !over), animate: (steps, { duration }) => moved.push({ steps, duration }) };
  return { page, heard, told, later, moved, body };
}

test("D851: whoever is poked moves once with a sound, then the plate comes, and another tap waits", () => {
  const { game } = gameWith("C", "theatre"), { page, heard, told, later, moved, body } = pokes(game);
  assert.equal(page.poke.answer("theatre", body, () => told.push("plate")), true);
  same([heard, told, moved.length], [["city"], [], 1]);
  const [[name, time, act]] = later;
  assert.ok(name === "poke" && time > 0 && time <= moved[0].duration);
  act();
  same(told, ["plate"]);
  assert.equal(page.poke.answer("theatre", body, null), false, "it still moves");
  assert.equal(moved.length, 1);
});

test("D851: with less motion, or as stone, nothing moves, and the plate comes at once", () => {
  const { game } = gameWith("C", "theatre");
  for (const [canMove, hasBody] of [[false, true], [true, false]]) {
    const { page, heard, told, moved, body } = pokes(game, { canMove });
    page.poke.answer("theatre", hasBody ? body : null, () => told.push("plate"));
    same([heard, told, moved.length], [["city"], ["plate"], 0]);
  }
  game.scourges.turnsToStone = () => true;
  assert.equal(pokes(game).page.poke.bodyOf(game.civilisation.sites[0]), null);
});

test("D851: each creature moves for its own time, the Colossus for 2.9 seconds, and Talos shakes the map twice", () => {
  const POKED = read("POKED");
  same(["scylla", "medusa", "talos", "nymph", "girl", "sleeper"].map((name) => POKED[name].lasts), [1700, 1500, 1500, 1100, 1100, 1600]);
  same([read("STATUE_BENDS"), read("STAMP").at.length, read("STAMP").strength], [2900, 2, 3]);
});

test("D853: a tap on a building finds it, plays its sound and lets the land below answer too", () => {
  const { game, site } = gameWith("C", "theatre"), { page, heard, told } = pokes(game, { canMove: false });
  const { x, y } = Painter.middleOf(site, "theatre"), touched = [];
  page.view.onMap = (right, down) => ({ x: right, y: down });
  page.poke.bodyOf = () => null;
  assert.equal(page.poke.tap(x, y), true);
  same(heard, ["city"]);
  assert.match(told[0], /theatre/i);
  assert.equal(page.poke.tap(x + 900, y + 900), false, "nothing stands there");
  const controls = Object.assign(controlsOf({ game, poke: { tap: () => true }, maze: { tap: () => false }, explainer: { hide() {} }, life: { touch: () => touched.push("land") } }), { closePrice: () => false, closeFish: () => false });
  controls.tapMap({ target: { closest: () => null, dataset: {} }, clientX: 1, clientY: 1 });
  same(touched, ["land"]);
});

test("D860: ships, small temples, treasuries and elephants have a sound and a move, and a wonder tells its words after its own answer", () => {
  const POKED = read("POKED"), TELLS = read("WONDER_TELLS");
  same(["ship", "treasury", "elephant", "smallTemple"].map((name) => POKED[name].sound), ["bell", "coin", "elephant", "calmed"]);
  for (const name of ["ship", "treasury", "elephant", "smallTemple"]) assert.ok(POKED[name].lasts >= 800 && POKED[name].lasts <= 1500 && POKED[name].steps.length > 2, name);
  same(Object.keys(TELLS).sort(), Object.keys(read("WONDERS")).sort());
  same([TELLS.lighthouse, TELLS.stadium, TELLS.altar], [1800, 1800, 1800]);
  assert.equal(TELLS.oracle, read("SAYS") * 1000, "after the voice");
  const { page, told, later } = pokes(gameOn(pair("L", 0, 0)));
  page.poke.tellLater("lighthouse", true, () => told.push("plate"));
  same([told, later[0][1]], [[], 1800]);
  page.poke.tellLater("lighthouse", false, () => told.push("plate"));
  same(told, ["plate"], "of stone it says so at once");
});

// ---------- The last popup, and the note about an enlarged page

const { Persians } = loadRules();
const sumOf = (list) => list.reduce((sum, one) => sum + one, 0);

test("D861: the ships that everybody sank are together exactly the fleet, with those of the Colossus", () => {
  same([Persians.shareOut(41, [49, 16]), Persians.shareOut(41, [10, 20]), Persians.shareOut(10, [0, 9, 9, 9])], [[31, 10], [10, 20], [0, 4, 3, 3]]);
  for (let ships = 1; ships < 50; ships++) assert.equal(sumOf(Persians.shareOut(ships, [23, 31, 7])), ships);
  for (const [colossusStands, goods, expected] of [[true, [49, 16], [5, 31, 10]], [false, [49, 16], [0, 35, 11]], [true, [20, 10], [5, 20, 10]]]) {
    const game = gameOn(pair("C", 0, 0), { age: LAST }), { persians, civilisation } = game;
    if (colossusStands) civilisation.ages.raise(0, civilisation.ages.missing);
    persians.ships = 46;
    persians.thrown = goods;
    civilisation.goods[0] = { ...NOTHING };
    persians.fight(game);
    same([persians.end.ofColossus, ...persians.end.by.map(({ share }) => share)], expected);
    same(persians.end.saviours, [1]);
  }
});

test("D862: the last popup says who sank how many of the fleet, what the Colossus sank, and what the goods paid", () => {
  const game = gameOn(pair("C", 0, 0), { age: LAST }), page = pageOf(game);
  game.persians.ships = 46;
  game.persians.end = { holds: true, missing: 0, colossus: 5, ofColossus: 5, by: [{ player: 1, all: 49, share: 31, goods: 31 }, { player: 2, all: 16, share: 10, goods: 0 }], saviours: [1] };
  const inside = {};
  screen.elements = { crown: { querySelector: () => inside } };
  page.armada.openFor = () => {};
  page.armada.crown();
  screen.elements = {};
  const says = words(inside.innerHTML);
  for (const one of [/All 46 Persian ships/, /sank the most ships: 31\./, /The Colossus ?5/, /62 for the goods/, /shared out/]) assert.match(says, one);
  same([...inside.innerHTML.matchAll(/class="sank">(\d+) /g)].map(([, count]) => Number(count)), [31, 10, 5]);
  assert.equal(says.match(/for the goods/g).length, 1, "whoever threw nothing reads nothing");
});

test("D863: the note about an enlarged page goes as soon as one sees the whole page again", () => {
  const page = pageOf(gameOn(pair("C", 0, 0))), marks = new Set();
  screen.document.documentElement = { clientWidth: 1180, classList: { toggle: (name, isOn) => marks[isOn ? "add" : "delete"](name) } };
  screen.elements = { wayback: { style: {}, offsetWidth: 340, offsetHeight: 60 } };
  const look = (scale, width) => { page.view.showWayBack({ scale, width, offsetLeft: 0, offsetTop: 0 }); return [page.view.enlarged, marks.has("enlarged")]; };
  same([look(1.45, 814), look(1.45, 1180), look(1.45, 814), look(1, 1180)], [[true, true], [false, false], [true, true], [false, false]]);
  screen.elements = {};
});

test("D864: while the page counts as enlarged, it looks every half second whether it still is", () => {
  assert.equal(read("LOOKS_AGAIN"), 500);
  assert.match(html, /setInterval\(\(\) => \{ if \(this\.page\.view\.enlarged\) look\(\); \}, LOOKS_AGAIN\)/);
});
