// Step 72: a crowd of creatures stays smooth and has room, a skeleton falls into the water, the island sinks in time, and the lyre is louder.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { html, loadPage, loadRules } from "./load.mjs";

const rules = loadRules(), { Board, Card, Game, Landscape, Pile, Sinking } = rules;
const { Meetings, Musician, Speaker, Strangers, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);

// A field of meadows, 7 by 7, with these strange lands on it. "more" lays other tiles, and null leaves a hole.
function made(lands, more = {}) {
  const board = new Board(null);
  board.squares.clear();
  for (let row = 0; row < 7; row++) for (let column = 0; column < 7; column++) {
    const here = `${row},${column}`;
    if (more[here] === null) continue;
    board.put(lands[here] ? new Card("XXXX", lands[here]) : Object.assign(new Card("PPPP"), typeof more[here] === "string" ? { edges: more[here] } : more[here]), row, column, 1);
  }
  const game = Object.assign(new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), undefined, 2, null, true), { board, newest: { row: 99, column: 99 } });
  const played = [], paid = [], page = pageWith(game);
  Object.assign(page, { sounds: { play: (name) => played.push(name), once: (name) => played.push(name) }, flights: { flyPrizes: (prizes) => paid.push(...prizes) } });
  const strangers = page.strangers = new Strangers(page);
  strangers.draw = () => {};
  strangers.look();
  // Lays a tile as the game does, and lets the page look.
  const lay = (edges, row, column, player = 2) => { board.put(new Card(edges), row, column, player); game.newest = { row, column }; game.laid++; strangers.look(); };
  const put = (one, row, column) => Object.assign(one, { at: { row, column }, to: null, path: [], since: strangers.time, rest: 1e9 });
  return { game, page, strangers, meetings: strangers.meetings, played, paid, lay, put, one: (kind) => [...strangers.all.values()].find((creature) => creature.kind === kind) };
}
const run = (strangers, seconds, watch = () => {}) => { for (let i = 0; i < seconds * 10; i++) { strangers.step(0.1); watch(); } };
const HOLE = { "3,4": null };

test("D1109: each creature is a small sheet of its own, and nothing of the map lies on it", () => {
  assert.match(html, /<svg id="built"[^>]*><\/svg>\s*<div id="strange"[^>]*><\/div>\s*(<\w+ class="sheet [^>]* away"[^>]*><\/\w+>\s*)*<svg id="map"/);
  assert.match(html, /\.sheet-strange > svg \{[^}]*will-change: transform/);
  assert.doesNotMatch(html, /<g id="strange"/);
  assert.equal(read("STOP_MOTION"), 10);
  assert.ok(read("PICTURE_EVERY") <= 34, "the map keeps its 30 pictures a second");
});

test("D1109: a small sheet lies where its creature stands, also on a map that was moved or made larger", () => {
  const { page, strangers, one } = made({ "2,2": "hydra" }), hydra = one("hydra");
  const element = { style: new Map(), attributes: {}, getAttribute(name) { return this.attributes[name] ?? null; }, setAttribute(name, value) { this.attributes[name] = value; } };
  element.style.setProperty = (name, value) => element.style.set(name, value);
  hydra.element = element;
  const [left, top, wide] = read("CREATURE_SHEET"), spot = strangers.spotOf(hydra);
  for (const [size, screen] of [[100, { left: 0, top: 0 }], [230, { left: 40, top: -30 }]]) {
    Object.assign(page.view, { cardSize: size, screen });
    strangers.putInPlace(hydra);
    const [x, y] = element.style.get("transform").match(/-?[\d.]+/g).map(Number);
    assert.ok(Math.abs(x - ((spot.x + left - screen.left) * size) / 100) < 0.1 && Math.abs(y - ((spot.y + top - screen.top) * size) / 100) < 0.1);
    assert.equal(parseFloat(element.style.get("width")), (wide * size) / 100);
  }
});

test("D1110: a creature rests only on calm tiles: no city, no labyrinth, half meadow, and nothing that stands there already", () => {
  const { game, strangers, one } = made({ "0,0": "harpies" }, { "1,3": "PCPP", "1,4": "PPHP", "1,5": "RRRP", "2,3": "MMMP", "2,4": "PMPP", "2,5": { holds: "ship" }, "3,3": "RPPP" });
  const harpies = one("harpies"), calm = (row, column) => strangers.isCalm(harpies, { row, column });
  same([[1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 3]].map(([row, column]) => calm(row, column)), Array(6).fill(false));
  same([calm(2, 4), calm(5, 5)], [true, true]);
  game.board.minotaur.princesses = [{ row: 5, column: 5 }];
  game.scourges.turned = { scylla: { row: 5, column: 4 } };
  same([calm(5, 5), calm(5, 4), calm(5, 3)], [false, false, true]);
});

test("D1110: nobody rests beside the Hydra, and never two on one tile", () => {
  const { strangers, one, put } = made({ "0,0": "hydra", "6,6": "harpies", "0,6": "teeth" });
  put(one("hydra"), 3, 3);
  same([[2, 2], [3, 4], [4, 3], [3, 5]].map(([row, column]) => strangers.isCalm(one("harpies"), { row, column })), [false, false, false, true]);
  one("hydra").rest = 9;
  let shared = 0, rests = 0;
  strangers.meetings.next = Infinity;
  run(strangers, 1800, () => {
    const all = [...strangers.all.values()].filter(({ to, at, home }) => !to && !(at.row === home.row && at.column === home.column));
    rests += all.length;
    if (new Set(all.map(({ at }) => `${at.row},${at.column}`)).size < all.length) shared++;
  });
  assert.ok(rests > 1000 && shared < 0.01 * rests, `${shared} of ${rests}`);
});

test("D1111: when there is no calm tile, a creature goes home and stays there for a while", () => {
  const cities = Object.fromEntries(Array.from({ length: 49 }, (_, i) => [`${Math.floor(i / 7)},${i % 7}`, "CCPP"]));
  const { strangers, one, put } = made({ "3,3": "harpies" }, cities), harpies = one("harpies");
  put(harpies, 3, 6);
  harpies.rest = 1;
  run(strangers, 30);
  same([harpies.at, harpies.to], [{ row: 3, column: 3 }, null]);
  run(strangers, 120, () => same(harpies.at, { row: 3, column: 3 }));
});

test("D1112: water beside skeletons that are out brings its player the points, once for each band", () => {
  const { game, lay, one, put, meetings, strangers } = made({ "0,0": "teeth" }, { "3,4": null, "3,2": null });
  put(one("teeth"), 3, 3);
  const before = [...game.score.totals];
  lay("LPPP", 3, 4);
  same(game.score.totals, [before[0], before[1] + 4]);
  assert.equal(meetings.scene?.kind, "dunk");
  run(strangers, 15);
  assert.equal(meetings.scene, null);
  put(one("teeth"), 3, 3);
  lay("LPPP", 3, 2, 1);
  same([game.score.totals, meetings.scene], [[before[0], before[1] + 4], null]);
});

test("D1112: no water, not beside them, at home, or when nothing moves: nothing happens", () => {
  const nothing = (edges, place, change = () => {}) => {
    const all = made({ "0,0": "teeth" }, HOLE);
    all.put(all.one("teeth"), ...place);
    change(all);
    const before = [...all.game.score.totals];
    all.lay(edges, 3, 4);
    same([all.game.score.totals, all.meetings.scene], [before, null]);
  };
  nothing("RPPP", [3, 3]);
  nothing("LPPP", [2, 3]);
  nothing("LPPP", [3, 3], ({ one }) => Object.assign(one("teeth"), { home: { row: 3, column: 3 } }));
  nothing("LPPP", [3, 3], ({ page }) => Object.defineProperty(page, "canMove", { value: false }));
});

test("D1113: the scene: a splash, the points fly then, and whoever fell climbs out at home and can be poked", () => {
  const all = made({ "0,0": "teeth" }, HOLE), { strangers, meetings, played, paid, one, put, lay } = all, band = one("teeth");
  const { count } = band;
  put(band, 3, 3);
  lay("LPPP", 3, 4);
  same([paid.length, all.page.signs.coming.length], [0, 1]);
  run(strangers, 4.2);
  assert.ok(played.includes("splash"));
  same(paid.map(({ player, points }) => [player, points]), [[2, read("SPLASH")]]);
  run(strangers, 8);
  assert.equal(meetings.scene, null);
  const wet = [...strangers.all.values()].find(({ isWet }) => isWet);
  same([band.count, wet.at, paid.length], [count - 1, { row: 0, column: 0 }, 1]);
  run(strangers, 60);
  same([wet.at, wet.to], [{ row: 0, column: 0 }, null]);
  strangers.poke(wet);
  assert.equal(strangers.pokedFor(wet), 0);
  strangers.look();
  assert.ok([...strangers.all.values()].includes(wet));
  assert.notEqual(strangers.pictureOf(wet), "");
});

test("D1113: the last skeleton of a band goes home too, and a band without skeletons plays in no scene", () => {
  const { strangers, meetings, one, put, lay } = made({ "0,0": "teeth", "6,6": "harpies" }, HOLE), band = one("teeth");
  put(band, 3, 3);
  band.count = 1;
  lay("LPPP", 3, 4);
  run(strangers, 11);
  same([band.count, band.at], [0, { row: 0, column: 0 }]);
  run(strangers, 200, () => assert.equal(meetings.scene ?? meetings.date, null));
});

test("D1113: another scene comes to its end first, and the points come also when the tile breaks", () => {
  const all = made({ "0,0": "teeth", "6,0": "hydra", "6,6": "teeth" }, HOLE), { game, strangers, meetings, paid, put, lay } = all;
  const [first, second] = [...strangers.all.values()].filter(({ kind }) => kind === "teeth"), hydra = all.one("hydra");
  put(hydra, 5, 1); put(second, 5, 2);
  meetings.date = { kind: "hack", cast: [hydra, second], side: 1, places: [{ one: hydra, square: hydra.at }, { one: second, square: second.at }, { one: second, square: { row: 5, column: 3 } }] };
  meetings.open();
  put(first, 3, 3);
  lay("LPPP", 3, 4);
  assert.equal(meetings.scene.kind, "hack");
  run(strangers, 13);
  assert.equal(meetings.scene.kind, "dunk");
  game.board.remove(3, 4);
  strangers.look();
  same([meetings.scene, paid.length], [null, 1]);
});

// An island with as many treasures as one wants.
function island(players, things, chance) {
  const game = { players, civilisation: null, score: { totals: Array(players).fill(0), give(player, points) { this.totals[player - 1] += points; } }, board: { cards: Array.from({ length: 200 }, (_, i) => ({ row: Math.floor(i / 15), column: i % 15 })) } };
  const { thingsOn } = Sinking;
  Sinking.thingsOn = () => Array.from({ length: things }, (_, i) => ({ kind: "treasury", worth: 0.01, row: Math.floor(i / 15), column: i % 15, by: null }));
  try { return new Sinking(game, chance); } finally { Sinking.thingsOn = thingsOn; }
}
const SINKING = vm.runInContext("SINKING", rules);

test("D1114: the island never sinks for more rounds than allowed, whatever the players take, and everybody has had as many turns", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const sinking = island(1 + (i % 4), 190, Math.random);
    let turns = 0;
    while (!sinking.isOver) { turns++; if (turns % 3) sinking.pass(); else sinking.take(sinking.things[0]); }
    const rounds = sinking.crew.map((one) => one.turns);
    if (sinking.taken <= sinking.holds) { assert.equal(Math.min(...rounds), Math.max(...rounds)); seen.add(rounds[0]); }
    assert.ok(Math.max(...rounds) <= 10);
  }
  assert.ok(SINKING.rounds[1] <= 10 && SINKING.rounds[0] < SINKING.rounds[1]);
});

test("D1114: how long it lasts is another secret in each game", () => {
  const drawn = new Set(Array.from({ length: 300 }, () => island(2, 50, Math.random).lastRound));
  assert.equal(drawn.size, SINKING.rounds[1] - SINKING.rounds[0] + 1);
});

test("D1115: the Owl and the Fox grow afraid of a late hour, but they do not know when", () => {
  const sinking = island(2, 50, () => 0.5), { now } = sinking;
  same([sinking.riskOfTime], [0]);
  now.turns = SINKING.rounds[1] - 1;
  assert.equal(sinking.riskOfTime, 1);
  now.turns = SINKING.rounds[0] - 1;
  const before = sinking.riskOfTime;
  sinking.lastRound = SINKING.rounds[0];
  assert.equal(sinking.riskOfTime, before);
  assert.ok(new Set(Array.from({ length: 20 }, () => island(2, 9, Math.random).crew[0].nerve)).size > 10);
});

test("D1116: the tunes of the lyre are one and a half times as loud, the drum of the sinking island is as before", async () => {
  const heard = [], speaker = { playNotes: async (notes, louder = 1) => { heard.push(louder); return false; } };
  const musician = new Musician(speaker, () => false, () => 0.5);
  await musician.play();
  musician.danger = () => 0.5;
  await musician.play();
  clearTimeout(musician.timer);
  same(heard, [1.5, 1]);
});

test("D1116: louder means a larger number at the loudspeaker", async () => {
  const levels = [], { gain, sourceOf, silenceBefore } = Speaker;
  Object.assign(Speaker, { gain: (context, level) => { levels.push(level); return {}; }, sourceOf: () => ({ playbackRate: {}, start() {} }), silenceBefore: () => 0 });
  try {
    const speaker = Object.assign(Object.create(Speaker.prototype), { context: { state: "running", currentTime: 0 }, strings: [{}, {}], music: {} });
    for (const louder of [undefined, 1.5]) await speaker.playNotes([{ at: 0, pitch: 67, loud: 1 }], louder);
  } finally { Object.assign(Speaker, { gain, sourceOf, silenceBefore }); }
  assert.ok(Math.abs(levels[1] / levels[0] - 1.5) < 1e-9);
});
