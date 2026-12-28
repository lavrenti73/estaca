// War: catapults that break what belongs to other players (steps 50 and 56).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts, readAloud } from "./load.mjs";

const rules = loadRules();
const { Card, Civilisation, Game, Landscape, Pile, Rival, Siege } = rules;
const { Explainer, Painter, controlsOf, pageWith, read, screen, Rage } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const at = ({ row, column }) => `${row},${column}`;
const words = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ");

// A game of War on a map from [edges, row, column, player]. Player 1 has a closed city at 0,0 and 1,0; player 2 laid its lower card.
const CITY = [["PPCP", 0, 0, 1], ["CPPP", 1, 0, 2]];
function warOn(cards = [], { players = 2, rival = null, isBuilt = true, goods = { M: 2 }, newest = { row: 99, column: 99 } } = {}) {
  const game = Game.for(players, rival, true, read("LENGTHS").normal, true);
  const { board, civilisation } = game;
  board.squares.clear();
  for (const [edges, row, column, player] of [...CITY, ...cards]) board.put(new Card(edges), row, column, player);
  civilisation.cardLaid(Landscape.finishedAt(board, 1, 0), board.at(1, 0), 2);
  game.newest = newest;
  civilisation.goods.forEach((own) => Object.assign(own, { W: 0, O: 0, L: 0, M: 0, B: 0 }));
  Object.assign(civilisation.goods[0], { W: 1, B: 1 });
  const site = civilisation.sites.find(({ land }) => land === "C");
  if (isBuilt) game.build(site, "catapult");
  Object.assign(civilisation.goods[0], goods);
  return { game, site, civilisation };
}
const targets = (game, site) => Siege.targetsOf(game, site).map(at).sort();
const theirs = (row, column, player = 2) => ["PPCP", row, column, player];

test("D742: War is a third switch, off at first. It brings Civilisation with it, and goes with it", () => {
  const box = html.match(/<label id="warLabel">[\s\S]*?<\/label>/)[0];
  assert.match(box, /<input type="checkbox" id="war">/);
  assert.match(box, /Catapults that break tiles/);
  assert.ok(html.indexOf('id="mayhemLabel"') < html.indexOf(box) && html.indexOf(box) < html.indexOf("Or play alone"));
  const code = scripts.at(-1).code;
  const handlers = code.match(/byId\("civ"\)\.onchange = [\s\S]*?byId\("war"\)\.onchange = [\s\S]*?\n    };/)[0];
  const boxes = { civ: { checked: false }, war: { checked: true } }, kept = [];
  new Function("byId", handlers).call({ remember: (isOn) => kept.push(isOn) }, (id) => boxes[id]);
  boxes.war.onchange();
  assert.equal(boxes.civ.checked, true);
  boxes.civ.checked = false;
  boxes.civ.onchange();
  assert.equal(boxes.war.checked, false);
  same(kept, [false]);
});

test("D758: the next game begins with War or without it, for every number of players", () => {
  const begin = (isWar, ...choice) => {
    let started = null;
    screen.elements = { players: { close() {} }, civ: { checked: true }, mayhem: { checked: false }, war: { checked: isWar }, pile: { focus() {} } };
    controlsOf({ start: (game) => { started = game; }, sounds: { play() {} } }).newGame(...choice);
    screen.elements = {};
    return [started.players, Boolean(started.siege)];
  };
  same(begin(true, 4), [4, true]);
  same(begin(true, 2, new Rival("Fox"), read("LENGTHS").long), [2, true]);
  same(begin(false, 3), [3, false]);
});

test("D743: with War everybody has 1 bronze at the start, and nobody without it", () => {
  const bronze = (players, withCivilisation, withWar) => {
    const game = Game.for(players, null, withCivilisation, read("LENGTHS").normal, withWar);
    return [Boolean(game.siege), game.civilisation?.goods.map(({ B }) => B) ?? null];
  };
  same(bronze(4, true, true), [true, [1, 1, 1, 1]]);
  same(bronze(2, true, false), [false, [0, 0]]);
  same(bronze(2, false, true), [false, null]);
});

test("D744: a closed city offers a catapult beside the theatre, only with War, for 1 bronze and 1 wood", () => {
  const { game, site, civilisation } = warOn([], { isBuilt: false, goods: { W: 1, M: 1, B: 1 } });
  same([...civilisation.buildingsFor(site, 1)].sort(), ["catapult", "theatre"]);
  same(civilisation.buildingsFor(site, 2), [], "player 2 has nothing to pay with");
  civilisation.hasWar = false;
  same(civilisation.buildingsFor(site, 1), ["theatre"]);
  civilisation.hasWar = true;
  game.build(site, "catapult");
  same(civilisation.goods[0], { W: 0, O: 0, L: 0, M: 1, B: 0 });
  Object.assign(civilisation.goods[0], { W: 1, M: 1, B: 1 });
  same(civilisation.buildingsFor(site, 1), [], "one building in a city");
});

test("D744: only who has a card in the city can build there, and the catapult stands on an own card", () => {
  const { game, site, civilisation } = warOn([], { players: 3, isBuilt: false, goods: { W: 1, B: 1 } });
  Object.assign(civilisation.goods[2], { W: 1, B: 1 });
  same([1, 3].map((player) => civilisation.choicesFor(site, player)), [["catapult"], []]);
  game.build(site, "catapult");
  same(site.home, { row: 0, column: 0 });
});

test("D744: a catapult is no theatre for a trade road", () => {
  const { civilisation, site } = warOn();
  assert.equal(civilisation.hasBuilding(site.cards), false);
  site.building.kind = "theatre";
  assert.equal(civilisation.hasBuilding(site.cards), true);
});

test("D745: a catapult brings 3 points, bronze brings no 5 more there, and the points of a shot are for the shooter (D819)", () => {
  const { game, site } = warOn([theirs(3, 0)], { isBuilt: false, goods: { W: 1, B: 1, M: 1 } });
  const before = [...game.score.totals];
  game.build(site, "catapult");
  same(game.score.totals, [before[0] + 3, before[1]]);
  game.shoot(site, { row: 3, column: 0 });
  game.suffer();
  same(game.score.totals, [before[0] + 3 + 2, before[1]]);
});

test("D746: a catapult reaches 5 cards from the nearest card of its city, also aslant, and no further", () => {
  const { game, site } = warOn([theirs(6, 0), theirs(7, 0), theirs(-5, 0), theirs(-6, 0), theirs(6, 5), theirs(0, 5), theirs(0, 6), theirs(6, -5), theirs(6, -6)]);
  same(targets(game, site), ["-5,0", "0,5", "6,-5", "6,0", "6,5"]);
});

test("D747, D844: tiles of others are targets on every land, also in a shared city, and own tiles and those of nobody are not", () => {
  const shared = [["PCPP", 3, 0, 1], ["PPPC", 3, 1, 2]];
  const { game, site } = warOn([...shared, ["PPLP", 4, 4, 2], theirs(2, 3, 1), theirs(2, 4, 0), theirs(1, 3)]);
  same(targets(game, site), ["1,3", "3,1", "4,4"]);
});

test("D747: the city that one shoots from is never a target, no matter who laid its cards", () => {
  const { game, site } = warOn([theirs(3, 3)]);
  assert.equal(game.board.at(1, 0).player, 2);
  same(targets(game, site), ["3,3"]);
  game.shoot(site, { row: 1, column: 0 });
  assert.equal(game.blow, null);
  assert.equal(game.civilisation.goods[0].M, 2, "no stone is lost");
});

test("D747: the newest card, temples and creatures are safe", () => {
  const { game, site } = warOn([theirs(3, 0), theirs(3, 2), theirs(3, 4)], { newest: { row: 3, column: 0 } });
  game.board.minotaur.place = { row: 3, column: 2 };
  same(targets(game, site), ["3,4"]);
});

test("D748: a catapult is ready only in its owner's turn, before the card, once, with a stone and a target", () => {
  const ready = (cards, change = () => {}, goods) => {
    const { game, site, civilisation } = warOn(cards, { goods });
    change(game, site, civilisation);
    return game.readyCatapults.length;
  };
  const near = [theirs(3, 0)];
  assert.equal(ready(near), 1);
  assert.equal(ready([]), 0, "no target");
  assert.equal(ready(near, () => {}, { M: 0 }), 0, "no stone");
  assert.equal(ready(near, (game) => { game.player = 2; }), 0, "not the owner's turn");
  assert.equal(ready(near, (game) => game.reveal()), 0, "a card in the hand");
  assert.equal(ready([...near, theirs(3, 2)], (game, site) => { game.shoot(site, { row: 3, column: 0 }); game.suffer(); }), 0, "one shot in a turn");
  assert.equal(ready(near, (game, site) => { site.isBroken = true; }), 0, "the city is open");
});

test("D748: after the next card one can shoot again", () => {
  const { game, site } = warOn([theirs(3, 0), theirs(3, 2)]);
  game.shoot(site, { row: 3, column: 0 });
  game.suffer();
  assert.equal(game.siege.hasShot, true);
  game.reveal();
  const move = new Rival("Owl").chooseMove(game.viewForRival);
  game.prepare(move);
  game.choose(move.row, move.column);
  game.choose(move.row, move.column);
  assert.equal(game.siege.hasShot, false);
});

test("D749: a shot takes 1 stone of the shooter, breaks the card, opens the city, and the turn goes on", () => {
  const { game, site, civilisation } = warOn([["PPCP", 3, 0, 2], ["CPPP", 4, 0, 2]]);
  civilisation.cardLaid(Landscape.finishedAt(game.board, 4, 0), game.board.at(4, 0), 2);
  const hit = civilisation.sites.find((one) => one !== site && one.land === "C");
  Object.assign(civilisation.goods[1], { W: 1, M: 2 });
  hit.building = { kind: "theatre", player: 2 };
  hit.home = game.board.at(4, 0);
  game.shoot(site, { row: 3, column: 0 });
  same(game.blow.tiles.map(at), ["3,0"]);
  assert.equal(game.blow.kind, "shot");
  same(game.suffer(), [], "the theatre stands on the other card");
  assert.equal(game.board.at(3, 0), undefined);
  assert.equal(hit.isBroken, true);
  same([civilisation.goods[0].M, civilisation.goods[1].M], [1, 2]);
  same([game.player, game.hand], [1, null]);
  game.reveal();
  assert.ok(game.hand);
});

test("D759: the stone of a shot comes from the chest of the shooter, and from nobody else", () => {
  const { game, site, civilisation } = warOn([theirs(3, 0)], { players: 3, goods: { M: 1 } });
  for (const own of civilisation.goods.slice(1)) own.M = 4;
  game.shoot(site, { row: 3, column: 0 });
  same(civilisation.goods.map(({ M }) => M), [0, 4, 4]);
});

test("D749: a building falls with its own card, also a catapult", () => {
  const { game, site, civilisation } = warOn([["PPCP", 3, 0, 2], ["CPPP", 4, 0, 1]]);
  civilisation.cardLaid(Landscape.finishedAt(game.board, 4, 0), game.board.at(4, 0), 1);
  const hit = civilisation.sites.find((one) => one !== site && one.land === "C");
  Object.assign(civilisation.goods[1], { W: 1, B: 1 });
  game.player = 2;
  game.build(hit, "catapult");
  assert.equal(at(hit.home), "3,0");
  game.player = 1;
  game.shoot(site, { row: 3, column: 0 });
  assert.equal(game.suffer().length, 1);
  assert.ok(!civilisation.sites.some((one) => one.building?.kind === "catapult" && one.building.player === 2));
});

test("D750: anybody can fill the hole of a shot at once", () => {
  const { game, site } = warOn([["PPCP", 3, 0, 2], ["CPPP", 4, 0, 2]]);
  game.shoot(site, { row: 3, column: 0 });
  game.suffer();
  assert.ok(game.board.fits(new Card("PPCP"), 3, 0));
});

// A page around this game: a map of cards with 100 pixels.
function pageOf(game) {
  const page = pageWith(game);
  Object.assign(page, { changing: false, moving: false, opening: null, draws: 0, draw() { this.draws++; } });
  page.view.cardSize = 100;
  page.view.showAll = () => {};
  const controls = Object.assign(controlsOf(page), { focusOn() {}, closeMenu() {}, forgetChoices() {} });
  return { page, controls };
}

test("D751: a red sign stands above a catapult that is ready, at least 46 pixels wide, and only there", () => {
  const { game } = warOn([theirs(3, 0)]);
  const { page } = pageOf(game);
  for (const cardSize of [30, 60, 100, 200]) {
    page.view.cardSize = cardSize;
    const [, scale] = page.painter.siegePicture().match(/class="siege"[^>]*scale\(([\d.]+)\)/);
    assert.ok((2 * 33.5 * Number(scale) * cardSize) / 100 >= 46, `${cardSize}: ${scale}`);
  }
  game.civilisation.goods[0].M = 0;
  assert.equal(page.painter.siegePicture(), "");
});

test("D752: while one aims, exactly the targets can be tapped, and the chosen one shows the price", () => {
  const { game, site } = warOn([theirs(3, 0), theirs(3, 2), theirs(3, 4, 1)]);
  const { page } = pageOf(game);
  page.aim = { site, target: null };
  const drawn = page.painter.siegePicture();
  same([...drawn.matchAll(/class="target" data-row="(-?\d+)" data-column="(-?\d+)"/g)].map(([, row, column]) => `${row},${column}`).sort(), plain(targets(game, site)));
  page.aim.target = { row: 3, column: 0 };
  assert.match(page.painter.siegePicture(), /class="target chosen" data-row="3" data-column="0"[^>]*aria-label="Shoot at this tile\. It costs 1 stone"/);
});

test("D753: the first tap aims, the second one shoots; another tap stops it and costs nothing", async () => {
  const { game, site, civilisation } = warOn([theirs(3, 0), theirs(3, 2)]);
  const { page, controls } = pageOf(game);
  Object.defineProperty(controls, "mayPlay", { value: true });
  let plays = 0;
  page.explainer.show = () => {};
  page.view.onScreen = () => ({ x: 0, y: 0 });
  page.rage = { isOn: false, play: async () => { plays++; game.suffer(); return true; } };
  const card = (row, column) => ({ dataset: { row, column } });
  controls.openAim({ dataset: { site: civilisation.sites.indexOf(site) } });
  same(page.aim.target, null);
  controls.aimAt(card(3, 0));
  controls.aimAt(card(3, 2));
  same([at(page.aim.target), plays, civilisation.goods[0].M], ["3,2", 0, 2]);
  assert.equal(controls.closeAim(), true);
  same([page.aim, civilisation.goods[0].M, game.blow], [null, 2, null]);
  controls.openAim({ dataset: { site: civilisation.sites.indexOf(site) } });
  controls.aimAt(card(3, 0));
  await controls.aimAt(card(3, 0));
  same([page.aim, plays, civilisation.goods[0].M], [null, 1, 1]);
  assert.equal(game.board.at(3, 0), undefined);
});

test("D753: Escape stops the aiming", () => {
  const { game, site } = warOn([theirs(3, 0)]);
  const { page, controls } = pageOf(game);
  Object.defineProperty(controls, "mayPlay", { value: true });
  Object.assign(controls, { closeFan() {}, closePrice() {}, closeFish() {} });
  page.aim = { site, target: null };
  controls.pressKey({}, "Escape", {}, {});
  assert.equal(page.aim, null);
});

test("D754, D964: the stone lands after it left, and the points fly after that", () => {
  const { leaves, lands, points, lasts } = read("SHOT");
  assert.ok(leaves < lands && lands < points && points < lasts);
  assert.equal(read("WRATHS").shot.lasts, lasts);
});

test("D755: the shot and the hit have recordings of their own", () => {
  const { code } = scripts.find(({ attributes }) => /id="recordings"/.test(attributes));
  for (const name of ["shot", "hit"]) {
    assert.equal(read("SOUND")[name].tape, name);
    assert.match(code, new RegExp(`^  ${name}: "[A-Za-z0-9+/=]{10000,}"`, "m"));
  }
});

test("D776: the plate of a catapult shows its points every evening, what a shot costs, and in one sentence why it cannot shoot now, but a missing stone is only pale", () => {
  const { game, site, civilisation } = warOn([theirs(3, 0)]);
  const { page } = pageOf(game);
  const says = () => words(page.explainer.house(site, site.building));
  for (const part of [/Every evening.*\+1/, /A shot.*stone ?= ?a hit/]) assert.match(says(), part);
  civilisation.goods[0].M = 0;
  assert.match(says(), /A shot.*stone, missing ?= ?a hit ?$/, "no sentence below");
  assert.match(page.explainer.house(site, site.building), /class="sign pale"/);
  civilisation.goods[0].M = 1;
  assert.doesNotMatch(page.explainer.house(site, site.building), /class="sign pale"/);
  game.siege.hasShot = true;
  assert.match(says(), /One shot a turn\./);
  game.player = 2;
  assert.match(says(), /Wait for the turn of its owner\./);
  site.isBroken = true;
  assert.match(says(), /Close its city again\./);
});

test("D777: without a stone, nothing below speaks of a missing target either", () => {
  const { game, site } = warOn([], { goods: { M: 0 } });
  assert.doesNotMatch(pageOf(game).page.explainer.house(site, site.building), /class="now"/);
});

test("D1025: the stone in the popup of a catapult is pale exactly when its owner has none", () => {
  const { game, site, civilisation } = warOn([theirs(3, 0)], { goods: { M: 0 } });
  const plate = () => pageOf(game).page.explainer.house(site, site.building);
  assert.match(plate(), /class="sign pale"/);
  assert.match(words(plate()), /stone, missing/);
  civilisation.goods[0].M = 1;
  assert.doesNotMatch(plate(), /class="sign pale"|missing/);
});

test("D756: How to play has a part about War, which one sees only in a game with War", () => {
  const part = words(readAloud(html).match(/<div id="warRules" hidden>[\s\S]*?<\/div>/)[0]);
  for (const one of [/begins with 1 wood and 1 bronze, and no stone/, /bronze \+ wood/, /3 points/, /1 stone/, /once in a turn/, /5 tiles/, /never a tile of the city that you shoot from/, /every tile that they laid/, /every building and wonder/, /can be built again, by anybody/, /keeps all points/, /peaceful/]) assert.match(part, one);
  assert.match(scripts.at(-1).code, /byId\("warRules"\)\.hidden = !game\.siege/);
});

test("D757: the Owl and the Fox never choose a catapult, also when they can pay it", () => {
  for (const name of ["Owl", "Fox"]) {
    const rival = new Rival(name);
    const { game, site, civilisation } = warOn([theirs(3, 0)], { isBuilt: false, rival, goods: { W: 1, B: 1, M: 0 } });
    assert.ok(civilisation.buildingsFor(site, 1).includes("catapult"), "a person could");
    for (let i = 0; i < 20; i++) assert.notEqual(rival.chooseDeed(civilisation, 1, 60)?.kind, "catapult");
  }
});
