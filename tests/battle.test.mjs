// The Last Battle: everybody fights the Persian fleet together at the end of the game (step 55).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const { Card, Game, Landscape, Persians, Pile, Rival, Siege } = loadRules();
const page55 = loadPage();
const { Armada, Banner, controlsOf, pageWith, read, screen } = page55;
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const words = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
const { normal, long, mayhem } = read("LENGTHS");

// A game in which "left" meadows are still hidden, and the first one is not turned over yet.
function gameWith({ left = 20, players = 2, rival = null, withCivilisation = true } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(left).fill("PPPP") }), new Card("PPPP"), players, rival, withCivilisation);
  game.civilisation?.goods.forEach((own) => Object.assign(own, { W: 0, O: 0, L: 0, M: 0, B: 0 }));
  return game;
}
function layOne(game) {
  game.reveal();
  const [{ row, column }] = game.places;
  game.choose(row, column);
  game.choose(row, column);
}
const layAll = (game) => { while (!game.isPileOut) layOne(game); return game; };
const catapultOf = (player) => ({ land: "C", home: { row: 0, column: 0 }, building: { kind: "catapult", player }, wonder: null, owners: [player], cards: new Set(), isBroken: false });

test("D806: the size of the fleet follows from the players, the length, Mayhem, War and Civilisation", () => {
  const ships = (length, isWar = false, withCivilisation = true) => [2, 3, 4].map((players) => Game.for(players, null, withCivilisation, length, isWar).persians.ships);
  same(ships(normal), [28, 22, 20]);
  same(ships(mayhem), [48, 32, 29]);
  same(ships(normal, true), [28, 22, 20]);
  same(ships(normal, false, false), [8, 5, 4]);
  same(ships(mayhem, false, false), [10, 6, 5]);
  const alone = (withCivilisation) => Game.for(2, new Rival("Owl"), withCivilisation, long).persians.ships;
  same([alone(true), alone(false)], [39, 9]);
});

test("D807: one sees the fleet from the tile on after which 12 are hidden", () => {
  const game = gameWith({ left: 14 });
  layOne(game);
  assert.equal(game.persians.areSeen, false, "13 are hidden");
  layOne(game);
  assert.equal(game.persians.areSeen, true, "12 are hidden");
});

test("D808: a land that somebody closes under sail sinks one ship for each tile, but not one that came before", () => {
  const persians = new Persians(20, 3);
  persians.cardLaid([{ size: 6 }], 1, 12);
  same([persians.areSeen, persians.fires], [true, [0, 0, 0]], "this tile only brought the sails into sight");
  persians.cardLaid([{ size: 3 }, { size: 2 }], 2, 11);
  persians.cardLaid([], 3, 10);
  persians.cardLaid([{ size: 4 }], 2, 9);
  same(persians.fires, [0, 9, 0]);
});

test("D808: in a real game the land counts for whoever laid its last tile", () => {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPCP") }), new Card("PPCP"), 2, null, true);
  game.persians.areSeen = true;
  game.player = 2;
  game.reveal();
  game.turn();
  game.turn();
  game.choose(1, 0);
  game.choose(1, 0);
  same(game.persians.fires, [0, 2]);
});

test("D809: each good sinks 1, bronze 2, a ship that sails 1, a catapult that works 2, the finished Colossus 5", () => {
  const game = gameWith();
  const { civilisation, persians } = game;
  const strength = () => persians.countNow(game).strength;
  same(persians.countNow(game), { sunk: 0, ready: 0, missing: 28, strength: 0, colossus: 0 });
  Object.assign(civilisation.goods[0], { W: 2, L: 1 });
  Object.assign(civilisation.goods[1], { B: 2 });
  assert.equal(strength(), 3 + 4);
  civilisation.sites.push(catapultOf(2));
  assert.equal(strength(), 9);
  civilisation.sites[0].isBroken = true;
  assert.equal(strength(), 7, "a catapult in an open city does not work");
  Object.defineProperty(civilisation, "payingShips", { value: [{ ship: { player: 1 }, pays: true }, { ship: { player: 2 }, pays: false }] });
  assert.equal(strength(), 8, "a ship that rests sinks nothing");
  Object.defineProperty(civilisation.ages, "isColossusFinished", { value: true });
  assert.equal(strength(), 13);
  persians.fires = [6, 0];
  same(persians.countNow(game), { sunk: 6, ready: 13, missing: 9, strength: 19, colossus: 5 });
});

test("D809: more than enough is never shown as more than the fleet", () => {
  const game = gameWith();
  Object.assign(game.civilisation.goods[0], { W: 40 });
  game.persians.fires = [3, 0];
  const { sunk, ready, missing } = game.persians.countNow(game);
  same([sunk, ready, missing], [3, 25, 0]);
});

test("D810: after the last tile everybody has one more turn, beginning with the next player", () => {
  const game = layAll(gameWith({ left: 5, players: 3 }));
  assert.equal(game.isLastRound, true);
  assert.equal(game.over, false);
  assert.equal(game.player, (game.mover % 3) + 1);
  const turns = [];
  while (game.isLastRound) { turns.push(game.player); game.throwAll(); }
  assert.deepEqual([...turns].sort(), [1, 2, 3]);
  assert.equal(game.over, true);
  game.throwAll();
  assert.equal(game.persians.heard, 3, "nobody gets a second one");
});

test("D810: one can build in it, but not give, feed, shoot or reveal", () => {
  const game = layAll(gameWith({ left: 3 }));
  const { civilisation, player } = game;
  Object.assign(civilisation.goods[player - 1], { W: 5, O: 5, L: 5, M: 5, B: 5 });
  assert.equal(game.mayAct, true);
  assert.equal(civilisation.canGive(player), true, "the chest would be full enough");
  assert.equal(game.canGive, false);
  civilisation.canFeed = () => true;
  assert.equal(game.canFeed, false);
  game.siege = { readyFor: () => [1] };
  same(game.readyCatapults, []);
  game.reveal();
  assert.equal(game.hand, null);
});

test("D810: throwing empties the chest, gives 2 points for each ship, and ends the turn", () => {
  const game = layAll(gameWith({ left: 3 }));
  const { civilisation, persians, player, score } = game;
  Object.assign(civilisation.goods[player - 1], { W: 2, B: 1 });
  const before = score.totals[player - 1];
  game.throwAll();
  assert.equal(score.totals[player - 1] - before, 8);
  assert.equal(persians.thrown[player - 1], 4);
  assert.equal(persians.offered[player - 1], "WWB");
  same(civilisation.goods[player - 1], { W: 0, O: 0, L: 0, M: 0, B: 0 });
  assert.notEqual(game.player, player);
});

test("D811: the fleet is beaten when nothing is too many, and one ship is enough to lose", () => {
  const endWith = (goods) => {
    const game = layAll(gameWith({ left: 3 }));
    game.persians.ships = 10;
    Object.assign(game.civilisation.goods[0], { W: goods });
    game.throwAll();
    game.throwAll();
    return game.persians.end;
  };
  same([endWith(10).holds, endWith(10).missing], [true, 0]);
  same([endWith(9).holds, endWith(9).missing], [false, 1]);
});

test("D811: whoever sank most is the Saviour, together with others who sank as many, and nobody when nothing was sunk", () => {
  const savioursAfter = (fires) => {
    const game = layAll(gameWith({ left: 3, players: 3 }));
    game.persians.fires = fires;
    for (let i = 0; i < 3; i++) game.throwAll();
    return plain(game.persians.end.saviours);
  };
  same(savioursAfter([3, 7, 2]), [2]);
  same(savioursAfter([7, 2, 7]), [1, 3]);
  same(savioursAfter([0, 0, 0]), []);
});

test("D811: without Civilisation the last tile decides the battle at once", () => {
  const game = layAll(gameWith({ left: 3, withCivilisation: false }));
  assert.equal(game.isLastRound, false);
  assert.equal(game.over, true);
  assert.equal(game.persians.end.holds, false);
});

test("D812: under sail the rival spends only what the fleet does not need", () => {
  const game = gameWith({ rival: new Rival("Owl") });
  game.player = 2;
  const deed = { site: {}, kind: "temple" };
  game.rival.chooseDeed = () => deed;
  assert.equal(game.rivalsDeed, deed, "before the sails it plays as always");
  game.persians.areSeen = true;
  Object.assign(game.civilisation.goods[0], { W: 32 });
  assert.equal(game.rivalsDeed, null, "28 ships need more than 32 less what a deed can cost");
  Object.assign(game.civilisation.goods[0], { W: 33 });
  assert.equal(game.rivalsDeed, deed);
});

test("D812: in its last turn the rival builds what it can, and gives Athena nothing", () => {
  const game = layAll(gameWith({ left: 3, rival: new Rival("Fox") }));
  game.player = 2;
  game.persians.ships = 1;
  Object.assign(game.civilisation.goods[0], { W: 20 });
  const asked = [];
  game.rival.chooseDeed = () => { asked.push("deed"); return null; };
  game.rival.chooseWonder = () => { asked.push("wonder"); return null; };
  game.rival.chooseBuilding = () => { asked.push("building"); return null; };
  assert.equal(game.rivalsDeed, null);
  same(asked, ["wonder", "building"]);
  assert.equal(game.rivalsTurn, true);
});

test("D813: once the fleet is seen, nobody new wakes up", () => {
  const game = gameWith();
  const woken = [];
  game.scourges.wake = () => woken.push(1);
  game.wakeScourge();
  assert.equal(woken.length, 1);
  game.persians.areSeen = true;
  game.wakeScourge();
  assert.equal(woken.length, 1);
});

test("D814: once the fleet is seen, no catapult shoots at a player, and its plate says why", () => {
  const game = gameWith();
  game.siege = { readyFor: () => [1], hasShot: false };
  same(game.readyCatapults, [1]);
  game.persians.areSeen = true;
  same(game.readyCatapults, []);
  assert.match(words(pageWith(game).explainer.whyNoShot(catapultOf(1), 1)), /The Persians are coming\. This catapult waits for them: it sinks 2 ships\./);
});

// ---- The page
const element = (more = {}) => ({ hidden: true, innerHTML: "", style: {}, classList: { toggle() {} }, focus() {}, offsetWidth: 100, offsetHeight: 80, childElementCount: 0, children: [], ...more });
const box = () => { const inside = element(); return element({ open: false, querySelector: () => inside, inside, showModal() { this.open = true; }, close() { this.open = false; } }); };
function armadaOf(game) {
  const page = pageWith(game);
  screen.elements = { horizon: element({ getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) }), lastTurn: element({ querySelector: () => ({}) }), sails: box(), battle: element(), crown: box(), fleet: element() };
  page.view.freePart = () => ({ left: 0, top: 0, width: 1000, height: 800 });
  page.view.turnOf = (player) => (player === 1 ? 0 : 180);
  page.sounds.play = () => {};
  return { page, armada: page.armada, on: screen.elements };
}

test("D822: the plate says how many ships are left and how many are too many, and turns to who has the turn", () => {
  const game = gameWith();
  const { armada, on } = armadaOf(game);
  game.persians.areSeen = true;
  game.persians.fires = [5, 0];
  Object.assign(game.civilisation.goods[1], { W: 3 });
  game.player = 2;
  armada.showPlate();
  assert.match(words(on.horizon.innerHTML), /23\s*20 too many!/);
  const widths = [...on.horizon.innerHTML.matchAll(/class="(sunk|ready|missing)" style="width:([\d.]+)%/g)].map(([, name, width]) => [name, Math.round((width * 28) / 100)]);
  same(widths, [["sunk", 5], ["ready", 3], ["missing", 20]]);
  assert.equal(on.horizon.style.rotate, "180deg");
  Object.assign(game.civilisation.goods[1], { W: 23 });
  armada.showPlate();
  assert.match(words(on.horizon.innerHTML), /We can stop them!/);
});

test("D822: a tap on the plate says what sinks how many, and only what this game has", () => {
  const game = gameWith();
  const { armada } = armadaOf(game);
  assert.match(words(armada.whatSinks()), /1each tile of a land that you close now ?1each good ?2bronze ?1each ship of yours that sails ?5the finished Colossus/);
  const simple = armadaOf(gameWith({ withCivilisation: false }));
  assert.doesNotMatch(words(simple.armada.whatSinks()), /good|bronze|ship of yours|Colossus/);
});

test("D823: the popup comes once, faces whoever laid the tile, can be turned, and the game waits for it", async () => {
  const game = gameWith();
  const { page, armada, on } = armadaOf(game);
  page.moving = false;
  game.persians.areSeen = true;
  game.mover = 2;
  let shown = 0;
  armada.showSails = () => { shown++; };
  const isOver = armada.announce();
  assert.equal(armada.isBusy, true);
  const controls = controlsOf(page);
  assert.equal(controls.mayPlay, false);
  await isOver;
  same([on.sails.open, armada.isSighted, shown], [true, true, 1]);
  assert.equal(on.sails.style.rotate, "180deg");
  assert.match(words(on.sails.inside.innerHTML), /Sails on the horizon!.*28 ships.*last 20 tiles.*If one ship gets through, nobody wins.*one more turn/);
  armada.turnOn(on.sails);
  assert.equal(on.sails.style.rotate, "360deg");
});

test("D823: it waits until a scene, a new age or another popup is over", () => {
  assert.match(Armada.prototype.whenCalm.toString(), /dialogIsOpen\(\) \|\| \w*\.?\w*\.?waitsForAge \|\| .*showsScene/);
});

test("D824: in the last turn a plate says what the chest sinks and brings, and lies before that player", () => {
  const game = layAll(gameWith({ left: 3 }));
  const { armada, on } = armadaOf(game);
  Object.assign(game.civilisation.goods[game.player - 1], { W: 2, B: 1 });
  armada.askForLastTurn();
  assert.equal(on.lastTurn.hidden, false);
  const text = words(on.lastTurn.innerHTML);
  assert.match(text, new RegExp(`Player ${game.player}, last turn!`));
  assert.match(text, /24 ships too many, even with all our goods\./);
  assert.match(text, /Throw everything! ?sinks 4 ships, \+8 points/);
  assert.match(on.lastTurn.style.transform, new RegExp(`rotate\\(${game.player === 1 ? 0 : 180}deg\\)$`));
  Object.assign(game.civilisation.goods[game.player - 1], { W: 0, B: 0 });
  armada.askForLastTurn();
  assert.match(words(on.lastTurn.innerHTML), /Your chest is empty\..*Go on/);
});

test("D824: every good, catapult and ship has a field of its own: what it is, how many, and how many ships that sinks", () => {
  const fields = page55.Armada.force("You can throw", [[2, "wood", 2], [0, "fish", 0], [1, "bronze", 2]]);
  same([...fields.matchAll(/<span>(.*?)<b>(\d+)<\/b><small>(.*?)<\/small>/g)].map((found) => found.slice(1)), [["wood", "2", "sink 2"], ["bronze", "1", "sinks 2"]]);
  assert.equal(page55.Armada.force("You can throw", [[0, "fish", 0]]), "", "nothing to show, no empty row");
});
test("D824: the plate also counts the catapults and the ships of this player", () => {
  const game = layAll(gameWith({ left: 3 }));
  const { armada, on } = armadaOf(game);
  game.persians.forcesOf = () => ({ goods: 0, ships: 3, catapults: 2 });
  armada.askForLastTurn();
  assert.match(words(on.lastTurn.innerHTML), /They fight by themselves ?catapult ?1 ?sinks 2 ?ships ?3 ?sink 3/);
});

test("D825: the catapults and the ships of a player stand beside the tower, and a volley of a catapult moves its arm", () => {
  const stage = Object.assign(Object.create(page55.Stage.prototype), { width: 900, spots: [200, 600], by: [{ player: 1, ships: 3, catapults: 2 }, { player: 2, ships: 0, catapults: 0 }] });
  assert.equal(stage.machines(0).match(/class="arm"/g).length, 1);
  assert.equal(stage.moored(0).match(/class="moored"/g).length, 2);
  same([stage.machines(1), stage.moored(1)], ["", ""]);
  stage.width = 400;
  assert.equal(stage.moored(0).match(/class="moored"/g).length, 1, "where it is narrow, one of each");
});

test("D824: the button throws, and then the computer has its last turn", async () => {
  const game = layAll(gameWith({ left: 4, rival: new Rival("Owl") }));
  const { page } = armadaOf(game);
  page.draw = async () => {};
  if (game.player === 2) game.throwAll();
  if (!game.isLastRound || game.player !== 1) return assert.fail("the person must be asked");
  const controls = controlsOf(page), asked = [];
  controls.playRival = () => asked.push("rival");
  await controls.throwGoods();
  assert.equal(game.persians.heard > 0, true);
  same(asked, game.isLastRound ? ["rival"] : []);
  return undefined;
});

test("D826: the last popup crowns the winner, names the Saviour, and lists the ships of everybody", () => {
  const game = gameWith();
  const { armada, on } = armadaOf(game);
  game.score.addExtras([{ player: 1, points: 30 }, { player: 2, points: 20 }]);
  const by = [5, 23].map((all, i) => ({ player: i + 1, all, share: all, goods: 0 }));
  game.persians.end = { holds: true, missing: 0, colossus: 0, ofColossus: 0, by, saviours: [2] };
  armada.crown();
  assert.equal(on.crown.open, true);
  assert.equal(on.crown.style.rotate, "0deg", "it faces the winner");
  assert.match(words(on.crown.inside.innerHTML), /We won together! ?All 28 Persian ships are sunk\. And now: ?Player 1 wins! ?30 points ?Saviour of Greece ?Player 2 sank the most ships: 23\./);
});

test("D826: when a ship got through, the Persians have won and nobody is crowned", () => {
  const game = layAll(gameWith({ left: 3, withCivilisation: false }));
  const { page, armada, on } = armadaOf(game);
  armada.crown();
  const text = words(on.crown.inside.innerHTML);
  assert.match(text, /The Persians have won ?8 ships got through\. Nobody wins this time\./);
  assert.doesNotMatch(text, /Player \d wins/);
  assert.equal(page.banner.result(), "The Persians have won. Nobody wins this time.");
  assert.ok(page);
});

test("D826: a new game takes away the fleet, its plates and its popups", () => {
  const { armada, on } = armadaOf(gameWith());
  Object.assign(armada, { isBusy: true, isAnnounced: true, isFought: true });
  on.horizon.hidden = on.lastTurn.hidden = on.battle.hidden = false;
  on.sails.open = on.crown.open = true;
  armada.begin();
  same([armada.isBusy, armada.isAnnounced, armada.isFought], [false, false, false]);
  same([on.horizon.hidden, on.lastTurn.hidden, on.battle.hidden, on.sails.open, on.crown.open], [true, true, true, false, false]);
});

test('D830: "How to play" begins with the Last Battle, also without Civilisation', () => {
  const book = html.match(/<dialog id="rulebook"[\s\S]*?<\/dialog>/)[0];
  assert.ok(book.indexOf("The Last Battle") > 0 && book.indexOf("The Last Battle") < book.indexOf("How to win points"));
  assert.match(words(book), /12 tiles before the end, the Persian fleet comes\. We sink it together\./);
});

test("R414: the Persians never touch the page, and the page never counts what sinks", () => {
  assert.doesNotMatch(Persians.toString(), /byId|document/);
  assert.doesNotMatch(scripts.at(-1).code, /const SINKS\b/);
});

// ---- How it looks: packs, volleys and what happens to a ship
test("D821: the ships sail in packs of about six, and no two of a pack lie on the same place", () => {
  for (const ships of [2, 4, 8, 20, 28, 46]) {
    const packs = Armada.packsOf(ships);
    assert.equal(packs.flat().length, ships);
    assert.ok(packs.every((pack) => pack.length <= 8), `${ships}`);
    for (const pack of packs) for (const [i, one] of pack.entries()) for (const other of pack.slice(i + 1)) assert.ok(Math.hypot(one.x - other.x, one.y - other.y) > 18, `${ships}: two ships are too close`);
  }
  assert.ok(Armada.packsOf(28).length >= 4);
});

const cardAt = (row, column) => ({ row, column });
test("D821: with every tile a pack comes closer to the shore, also when a tile is laid in front of it, and it never turns back", () => {
  const game = gameWith({ left: 12 });
  const { armada, page } = armadaOf(game);
  page.view.cardSize = 60;
  const cards = [cardAt(0, 0), cardAt(0, 1), cardAt(1, 0)];
  page.view.middle = { x: 50, y: 50 };
  const packs = armada.packsAtSea(Armada.packsOf(28), cards);
  const farOf = (pack) => Armada.shoreFrom(pack, cards).far;
  const inFrontOf = (pack) => { const { x, y, far } = Armada.shoreFrom(pack, cards); return cardAt(Math.floor((y + (pack.y - y) / far) / 100), Math.floor((x + (pack.x - x) / far) / 100)); };
  const first = packs.map(farOf);
  for (let left = 12; left >= 0; left--) {
    const before = packs.map(farOf);
    if (left % 2) for (const pack of packs.slice(0, 2)) cards.push(inFrontOf(pack));
    const places = packs.map(({ x, y }) => ({ x, y }));
    packs.forEach((pack) => armada.rowCloser(pack, cards, 1 - left / 13));
    packs.forEach((pack, i) => {
      assert.ok(farOf(pack) <= before[i] + 1e-6, `pack ${i}, ${left} tiles left: ${before[i]} to ${farOf(pack)}`);
      if (Math.abs(pack.x - places[i].x) > 0.9 * Math.hypot(pack.x - places[i].x, pack.y - places[i].y) + 1e-9) assert.equal(pack.looksEast, pack.x > places[i].x, "it looks where it sails");
    });
  }
  packs.forEach((pack, i) => assert.ok(farOf(pack) < first[i] / 1.5, `${first[i]} to ${farOf(pack)}`));
});

test("D821: the fleet lies on the map: another zoom moves no pack on the map, and no ship grows", () => {
  const game = gameWith({ left: 12 });
  const { armada, page, on } = armadaOf(game);
  const written = {};
  on.fleet.style = { setProperty: (name, value) => { written[name] = value; } };
  page.view.screen = { left: -200, top: -100 };
  page.view.cardSize = 60;
  armada.packs = [{ x: 500, y: 300 }];
  armada.moveWithMap();
  assert.equal(written.transform, "translate(120.0px,60.0px) scale(0.6000)");
  page.view.cardSize = 120;
  armada.moveWithMap();
  assert.equal(Number(written["--same"]) * 1.2 > 0.999 && Number(written["--same"]) * 1.2 < 1.001, true);
  same(armada.packs, [{ x: 500, y: 300 }]);
});

const endOf = (more) => ({ holds: true, missing: 0, colossus: 0, by: [], saviours: [], ...more });
test("D825: equal things fly together, the players take turns: catapults first, then what they threw, then their ships", () => {
  const game = gameWith();
  game.persians.offered = ["WWWWWWWWB", "LM"];
  game.persians.end = endOf({ colossus: 5, by: [{ player: 1, ships: 2, catapults: 0 }, { player: 2, ships: 0, catapults: 4 }] });
  same(Armada.volleysOf(game).map(({ player, kind, count }) => [player, kind, count]), [[1, "W", 6], [2, "boulder", 2], [1, "W", 2], [2, "M", 1], [1, "B", 1], [2, "L", 1], [1, "ship", 2], [0, "sun", 5]].map(([player, kind, count]) => [player, kind === "B" ? "ram" : kind, count]));
});

test("D825: the volleys sink as many ships as the rules count", () => {
  const game = layAll(gameWith({ left: 3 }));
  Object.assign(game.civilisation.goods[0], { W: 7, O: 1, B: 4 });
  Object.assign(game.civilisation.goods[1], { L: 2, M: 3 });
  game.persians.fires = [3, 1];
  game.throwAll();
  game.throwAll();
  const { sunk, strength } = game.persians.countNow(game);
  assert.equal(sunk, 4, "what one throws hits in the battle, not before");
  assert.equal(Armada.volleysOf(game).reduce((sum, { count, sinks }) => sum + count * sinks, 0) + sunk, strength);
});

test("D825: every kind of thing has its picture and does something to a ship", () => {
  const missiles = read("MISSILES"), { Stage } = page55;
  for (const kind of ["W", "O", "L", "M", "ram", "ship", "boulder", "sun"]) {
    assert.ok(missiles[kind].picture.length > 40, kind);
    assert.equal(typeof Stage.prototype[missiles[kind].how], "function", kind);
  }
  same(["W", "M", "L", "ram"].map((kind) => missiles[kind].how), ["burns", "breaks", "isPulledDown", "tipsOver"]);
});

// ---- The story of the battle
const volley = (player, kind, count, sinks = 1) => ({ player, kind, count, sinks });
test("D831: the battle begins with single throws, and then the volleys come faster and closer together", () => {
  const { Stage } = page55;
  const { crowd } = Stage.story([volley(1, "W", 4), volley(2, "M", 4), volley(1, "O", 4), volley(2, "L", 4)], 16, true);
  const times = crowd.map((one) => Stage.lengthOf({ ...one, count: 1 }));
  times.slice(1).forEach((time, i) => assert.ok(time < times[i], `${times}`));
  assert.ok(Stage.betweenThrows(crowd[0]) > 2 * Stage.betweenThrows(crowd[1]));
});

test("D832: one throw waits for the last ship, and nothing flies when all ships are sunk", () => {
  const { Stage } = page55;
  const sunkBy = (list) => list.reduce((sum, { count, sinks }) => sum + count * sinks, 0);
  for (const ships of [1, 2, 5, 9]) {
    const { crowd, last } = Stage.story([volley(1, "boulder", 1, 2), volley(2, "W", 3), volley(1, "sun", 5)], ships, true);
    assert.ok(sunkBy(crowd) < ships, `${ships}: at least one ship is left for the last throw`);
    assert.ok(sunkBy([...crowd, last]) >= ships);
    assert.equal(last.count, 1);
  }
});

test("D832: after a defeat everything hits as the rules say, and only the last stone falls short", () => {
  const { Stage } = page55;
  const { crowd, last } = Stage.story([volley(1, "W", 3), volley(2, "M", 2)], 9, false);
  same(crowd.map(({ kind, count }) => [kind, count]), [["W", 3], ["M", 2]]);
  same([last.kind, last.sinks, last.player], ["boulder", 0, 2]);
  assert.equal(Stage.story([], 9, false).last.sinks, 0);
});
