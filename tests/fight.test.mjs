// Once a day two monsters of different players fight, and chance decides (step 73). Also: calm Harpies, and fewer buzzards.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Game, Pile } = loadRules();
const { Life, Meetings, Painter, Strangers, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const squareOf = ({ row, column }) => `${row},${column}`;
const PAIRS = ["hydraTeeth", "harpiesTeeth", "harpiesHydra", "teethDragon", "hydraDragon", "harpiesDragon"];
const LANDS = { hydra: "hydra", teeth: "teeth", harpies: "harpies", fleece: "fleece" };

// A field of meadows, 7 by 7. "lands" says where a strange land lies, and "owners" whose it is: 1 if nothing is said.
function fieldWith(lands, owners = {}, more = {}) {
  const board = new Board(null);
  board.squares.clear();
  for (let row = 0; row < 7; row++) for (let column = 0; column < 7; column++) {
    const here = `${row},${column}`;
    board.put(lands[here] ? new Card("XXXX", lands[here]) : new Card(more[here] ?? "PPPP"), row, column, owners[here] ?? 1);
  }
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), undefined, 2, null, true);
  return Object.assign(game, { board, newest: { row: 99, column: 99 } });
}
function creaturesOn(game) {
  const flown = [], page = pageWith(game);
  Object.assign(page, { moving: true, sounds: { play() {}, once() {} }, flights: { flyPrizes: (prizes) => flown.push(...prizes) } });
  page.strangers = new Strangers(page);
  page.strangers.draw = () => {};
  page.strangers.look();
  const { strangers } = page;
  return { game, page, flown, strangers, meetings: strangers.meetings, one: (kind) => [...strangers.all.values()].find((creature) => creature.kind === kind) };
}
const callDay = (game) => Object.assign(game, { hour: 0.5, fight: { day: 0, from: 0.3, isOver: false } });
// Plays until the fight begins, and gives its scene.
function untilFight({ strangers, meetings }) {
  for (let i = 0; i < 6000; i++) { strangers.step(0.1); if (meetings.scene?.fight) return meetings.scene; }
  throw new Error("no fight");
}
const rivalsFor = (kind) => { const [guest, other] = read("FIGHTS")[kind].who; return creaturesOn(callDay(fieldWith({ "3,2": LANDS[guest], "3,5": LANDS[other] }, { "3,2": 1, "3,5": 2 }))); };

test("D1117: every day has one surprise moment, and it depends on the tiles, not on the clock", () => {
  const game = fieldWith({}), starts = new Set();
  Object.assign(game, { laid: 0, pile: Object.assign(new Pile(), { cards: Array(96).fill("PPPP") }) });
  let last = -1, fights = 0;
  for (let i = 1; i <= 96; i++) {
    game.laid = i;
    game.pile.cards.length = 96 - i;
    game.passTime(() => ((i * 7) % 10) / 10);
    if (!game.isFightDue) continue;
    const day = Math.floor(game.hour);
    assert.ok(day > last, "never two on one day");
    assert.ok(game.hour % 1 > 0.25 && game.hour % 1 < 0.75, "during the day");
    game.decideFight([1, 2]);
    assert.equal(game.isFightDue, false);
    [last, fights] = [day, fights + 1];
    starts.add((game.hour % 1).toFixed(2));
  }
  assert.equal(fights, game.days);
  assert.ok(starts.size > 2, "not always at the same hour");
});

test("D1117: no fight in a game that is over, nor while the players are in the underworld", () => {
  const game = callDay(fieldWith({}));
  assert.equal(game.isFightDue, true);
  assert.equal(Object.assign(callDay(fieldWith({})), { hour: 0.9 }).isFightDue, false);
  Object.defineProperty(game, "isUnderworld", { value: true });
  assert.equal(game.isFightDue, false);
});

test("D1118: chance decides, half and half, and the winner's player gets 5 points", () => {
  const wins = [0, 0], game = fieldWith({});
  for (let i = 0; i < 4000; i++) wins[game.decideFight([1, 2])]++;
  assert.ok(Math.abs(wins[0] - 2000) < 200, `${wins}`);
  const other = fieldWith({}), points = () => [...other.score.totals];
  const [one, two] = points();
  assert.equal(other.decideFight([2, 1], () => 0.2), 0);
  same(points(), [one, two + 5]);
  assert.equal(other.decideFight([2, 1], () => 0.7), 1);
  same(points(), [one + 5, two + 5]);
});

test("D1119: each of the six pairs can meet and fight", () => {
  same(Object.keys(read("FIGHTS")).sort(), [...PAIRS].sort());
  for (const kind of PAIRS) {
    const scene = untilFight(rivalsFor(kind));
    assert.equal(scene.fight.kind, kind);
    same(scene.about.players, [1, 2]);
  }
});

test("D1119: monsters of the same player never fight, and one alone finds nobody", () => {
  for (const owners of [{}, { "3,2": 2, "3,5": 2 }]) {
    const { strangers, meetings, game } = creaturesOn(callDay(fieldWith({ "3,2": "hydra", "3,5": "teeth" }, owners)));
    for (let i = 0; i < 3000; i++) { strangers.step(0.1); assert.ok(!meetings.scene?.fight); }
    assert.equal(game.fight.isOver, false);
  }
});

test("D1120: both endings look the same until the fight splits, and every picture can be drawn", () => {
  const { FIGHTS, ROUT, PULL, WAKE, KNOT, SNEAK, HISS } = Object.fromEntries(["FIGHTS", "ROUT", "PULL", "WAKE", "KNOT", "SNEAK", "HISS"].map((name) => [name, read(name)]));
  const splits = { hydraTeeth: ROUT, harpiesTeeth: PULL, harpiesHydra: KNOT, teethDragon: SNEAK, hydraDragon: HISS, harpiesDragon: WAKE };
  for (const kind of PAIRS) {
    const { about } = untilFight(rivalsFor(kind)), [one, other] = FIGHTS[kind].wins;
    assert.ok(splits[kind].splits > 6, "one cannot know early");
    for (let i = 0; i <= Math.max(one.lasts, other.lasts) * 10; i++) {
      const time = i / 10, pictures = [one, other].map((film, wins) => film.picture(Math.min(time, film.lasts), i, { ...about, wins }));
      for (const picture of pictures) assert.doesNotMatch(picture, /NaN|undefined|null|Infinity/, `${kind} at ${time}`);
      if (time < splits[kind].splits) assert.equal(pictures[0], pictures[1], `${kind} at ${time}`);
    }
    assert.notEqual(one.picture(one.decides, 90, { ...about, wins: 0 }), other.picture(other.decides, 90, { ...about, wins: 1 }));
  }
});

test("D1121: two emblems hang over a fight that counts, and none over a scene without points", () => {
  const field = rivalsFor("hydraTeeth"), scene = untilFight(field), { strangers, meetings } = field;
  const emblems = () => meetings.picture.split('<circle r="12.500"').length - 1;
  strangers.time = scene.start + 3;
  assert.equal(emblems(), 2);
  const { fight } = scene;
  scene.fight = undefined;
  assert.equal(emblems(), 0);
  scene.fight = fight;
});

test("D1121: the points of the winner fly once, after everybody has seen who won", () => {
  const field = rivalsFor("harpiesDragon"), scene = untilFight(field), { strangers, meetings, flown, page } = field;
  const { decides } = read("FIGHTS").harpiesDragon.wins[scene.fight.wins];
  while (strangers.time < scene.start + decides + 0.7) strangers.step(0.1);
  assert.equal(flown.length, 0);
  assert.equal(page.signs.coming.length, 1); // until then the bar does not show them
  while (meetings.scene) strangers.step(0.1);
  same(flown.map(({ player, points }) => [player, points]), [[scene.about.players[scene.fight.wins], 5]]);
});

test("D1122: after a fight both go home, the loser is hurt, and in the morning both are well", () => {
  for (const kind of PAIRS) {
    const field = rivalsFor(kind), scene = untilFight(field), { strangers, meetings, game } = field, { cast, fight } = scene;
    while (meetings.scene) strangers.step(0.1);
    assert.ok(cast[1 - fight.wins].hurt, kind);
    assert.equal(cast[fight.wins].hurt, null);
    for (let i = 0; i < 900; i++) strangers.step(0.1);
    for (const one of cast) assert.equal(squareOf(one.at), squareOf(one.home), `${kind}: ${one.kind} is at home`);
    for (let i = 0; i < 1200; i++) { strangers.step(0.1); for (const one of cast) assert.equal(one.to, null); }
    game.hour = 1.1; strangers.look();
    assert.ok(cast.every(({ tired }) => tired), "still night");
    game.hour = 1.3; strangers.look();
    same(cast.map(({ tired, hurt }) => [tired, hurt]), [[0, null], [0, null]]);
  }
});

test("D1122: a hurt monster looks different, and each wound has its own look", () => {
  const { FIGHTS } = { FIGHTS: read("FIGHTS") }, looks = {};
  for (const kind of PAIRS) FIGHTS[kind].wins.forEach(({ hurts }, wins) => { (looks[FIGHTS[kind].who[1 - wins]] ??= new Set()).add(hurts); });
  for (const [kind, wounds] of Object.entries(looks)) {
    const { strangers, one } = creaturesOn(fieldWith({ "3,3": kind }));
    const creature = one(kind);
    strangers.time = 60;
    const pictures = [null, ...wounds].map((hurt) => strangers.pictureOf(Object.assign(creature, { hurt })));
    assert.equal(new Set(pictures).size, wounds.size + 1, kind);
  }
});

test("D1123: at rest away from home the Harpies get as many pictures as on their way, and the others fewer", () => {
  const count = (kind) => {
    const { strangers, one } = creaturesOn(fieldWith({ "3,3": kind })), creature = Object.assign(one(kind), { at: { row: 1, column: 1 }, rose: -99 });
    const seen = new Set();
    for (let i = 0; i < 60; i++) { strangers.time = 100 + i / 10 + 0.05; seen.add(strangers.pictureOf(creature)); }
    return seen.size;
  };
  assert.equal(count("harpies"), 60);
  assert.ok(count("hydra") <= 21);
});

test("D1123: every creature shows each of its pictures once, whatever its turn", () => {
  const { strangers, one } = creaturesOn(fieldWith({ "3,3": "harpies" })), creature = one("harpies");
  for (const turn of [0, 1, 2]) {
    creature.turn = turn;
    let before = null, last = 0;
    for (let i = 0; i < 900; i++) {
      strangers.time = 200 + i / 30 + 0.0004 * Math.sin(i);
      const due = Strangers.numberAt(creature, strangers.time);
      if (due === last) continue;
      const picture = strangers.pictureOf(creature);
      assert.notEqual(picture, before, `turn ${turn}, picture ${i}`);
      [before, last] = [picture, due];
    }
  }
});

test("D1124: nobody chooses a tile to which another one is on the way", () => {
  const { strangers, one } = creaturesOn(fieldWith({ "3,1": "harpies", "3,5": "teeth" }));
  Object.assign(one("harpies"), { path: [{ row: 2, column: 1 }, { row: 1, column: 1 }] });
  assert.equal(strangers.isTaken(one("teeth"), { row: 1, column: 1 }), true);
  assert.equal(strangers.isInTheWay(one("teeth"), { row: 1, column: 1 }), false); // but one may pass there
});

test("D1125: when something is built where a creature rests, it goes away at once", () => {
  const { game, strangers, one } = creaturesOn(fieldWith({ "3,3": "harpies" })), harpies = one("harpies");
  Object.assign(harpies, { at: { row: 1, column: 1 }, since: 0, rest: 12 });
  strangers.look();
  assert.equal(harpies.rest, 12);
  game.board.minotaur.place = { row: 1, column: 1 };
  strangers.look();
  assert.equal(harpies.rest, 1);
});

test("D1126: whoever is on the way to a place of its own is not called to a scene", () => {
  const { strangers, meetings, one } = creaturesOn(fieldWith({ "2,2": "hydra", "2,4": "teeth" }));
  strangers.time = 60;
  assert.ok(meetings.placeFor("hack"));
  one("hydra").path = [{ row: 1, column: 2 }];
  assert.equal(meetings.placeFor("hack"), null);
});

test("D1128: a buzzard circles only over mountains of 3 tiles or more, finished or not", () => {
  const life = Object.create(Life.prototype);
  Object.assign(life, { painter: { seedOf: () => 1 }, animal: (land) => ({ land }), homeOn: () => [50, 50] });
  const mountains = (size, land = "M") => ({ land, cards: new Set(Array.from({ length: size }, (_, column) => ({ card: new Card(`P${land}P${land}`), row: 0, column }))) });
  same([1, 2, 3, 4].map((size) => life.animalsIn(mountains(size)).length), [0, 0, 1, 1]);
  assert.equal(life.animalsIn(mountains(1, "O")).length, 1); // the boar stays
});
