// The creatures of the strange lands walk over the whole map, and two of them meet now and then (step 70).
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { loadPage, loadRules } from "./load.mjs";

const rules = loadRules();
const { Board, Card, Game, Pile } = rules;
const { Meetings, Strangers, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const squareOf = ({ row, column }) => `${row},${column}`;

// A field of meadows, 7 by 7, with these strange lands on it: "3,3" is the middle. "more" lays other tiles.
function fieldWith(lands, more = {}) {
  const board = new Board(null);
  board.squares.clear();
  for (let row = 0; row < 7; row++) for (let column = 0; column < 7; column++) {
    const here = `${row},${column}`;
    board.put(lands[here] ? new Card("XXXX", lands[here]) : new Card(more[here] ?? "PPPP"), row, column, 1);
  }
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), undefined, 2, null, true);
  return Object.assign(game, { board, newest: { row: 99, column: 99 } });
}
function creaturesOn(game) {
  const played = [], page = pageWith(game);
  Object.assign(page, { moving: true, sounds: { play: (name) => played.push(name), once: (name) => played.push(name) } });
  page.strangers = new Strangers(page);
  page.strangers.draw = () => {}; // there is no map to draw on
  page.strangers.look();
  const { strangers } = page;
  return { game, page, played, strangers, meetings: strangers.meetings, one: (kind) => [...strangers.all.values()].find((creature) => creature.kind === kind) };
}
const run = (strangers, seconds, watch = () => {}) => { for (let i = 0; i < seconds * 10; i++) { strangers.step(0.1); watch(); } };
// Plays until a scene of this kind has begun.
function untilScene({ strangers, meetings }, kind) {
  for (let i = 0; i < 40000; i++) { strangers.step(0.1); if (meetings.scene?.kind === kind) return meetings.scene; }
  throw new Error(`no ${kind}`);
}
const HACKERS = { "2,2": "hydra", "2,4": "teeth" };
const THIEVES = { "2,2": "harpies", "2,4": "teeth" };

test("D1100: they walk over the whole map, tile by tile, and rest, and the dragon stays at home", () => {
  const { strangers, one } = creaturesOn(fieldWith({ "3,3": "hydra", "0,0": "fleece" }));
  const seen = new Set(), hydra = one("hydra");
  let before = hydra.at;
  run(strangers, 3600, () => {
    const { row, column } = hydra.at;
    assert.ok(Math.abs(row - before.row) + Math.abs(column - before.column) <= 1, "one tile at a time");
    before = hydra.at;
    seen.add(squareOf(hydra.at));
  });
  assert.ok(seen.size > 35, `${seen.size} of 49 tiles`);
  same([one("fleece").at, one("fleece").to], [{ row: 0, column: 0 }, null]);
});

test("D1100: nobody chooses a tile with a building, a monster, another creature or another strange land to rest on", () => {
  const { game, strangers, one } = creaturesOn(fieldWith({ "3,3": "teeth", "3,4": "hydra", "0,0": "fleece" }));
  const band = one("teeth"), has = (row, column) => strangers.isFull(band, { row, column });
  same([has(2, 2), has(3, 4), has(0, 0), has(3, 3)], [false, true, true, false]);
  game.board.minotaur.place = { row: 2, column: 2 };
  game.civilisation.sites.push({ home: { row: 5, column: 5 }, building: "farm" });
  same([has(2, 2), has(5, 5), has(5, 4)], [true, true, false]);
  const goals = new Set();
  for (let i = 0; i < 500; i++) { strangers.wander(band); goals.add(squareOf(band.path.at(-1))); }
  assert.ok(goals.size > 15 && !["2,2", "3,4", "0,0", "5,5"].some((square) => goals.has(square)), [...goals].join(" "));
});

test("D1101: the skeletons keep to the land, the Hydra swims and the Harpies fly", () => {
  // A row of lakes cuts the field into two parts.
  const lakes = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((column) => [`3,${column}`, "LLLL"]));
  const { strangers, one } = creaturesOn(fieldWith({ "1,1": "teeth", "1,3": "hydra", "1,5": "harpies" }, lakes));
  same(["teeth", "hydra", "harpies"].map((kind) => strangers.waysFrom(one(kind)).size), [21, 49, 49]);
  const hydra = one("hydra");
  Object.assign(hydra, { at: { row: 3, column: 3 }, to: null });
  assert.equal(strangers.swims(hydra), true);
  hydra.at = { row: 5, column: 3 };
  assert.equal(strangers.swims(hydra), false);
});

test("D1102: when a god breaks the tile below a creature, or its way, it is not lost", () => {
  const made = creaturesOn(fieldWith({ "3,3": "hydra" })), { game, strangers } = made, hydra = made.one("hydra");
  Object.assign(hydra, { at: { row: 5, column: 5 }, to: null });
  game.board.remove(5, 5);
  strangers.look();
  same([hydra.at, hydra.to], [{ row: 3, column: 3 }, null]);
  strangers.send(hydra, strangers.waysFrom(hydra).get("3,6"));
  strangers.step(0.1);
  game.board.remove(3, 5);
  strangers.look();
  run(strangers, 600, () => assert.ok(game.board.at(hydra.at.row, hydra.at.column) && (!hydra.to || game.board.at(hydra.to.row, hydra.to.column))));
});

test("D1103: two scenes never play at once, there is a pause between them, and both kinds come", () => {
  const { strangers, meetings } = creaturesOn(fieldWith({ "2,2": "hydra", "2,4": "teeth", "4,2": "harpies", "4,4": "teeth", "5,5": "hydra" }));
  const scenes = [], pauses = [];
  let last = null, ended = 0;
  run(strangers, 1800, () => {
    const { scene } = meetings;
    if (scene && scene !== last) { scenes.push(scene.kind); if (ended) pauses.push(strangers.time - ended); }
    if (last && !scene) ended = strangers.time;
    last = scene;
  });
  assert.ok(scenes.length >= 10 && scenes.length <= 32, `${scenes.length} scenes in half an hour`);
  assert.ok(Math.min(...pauses) >= read("ROAMS").pause[0] - 1, `${Math.min(...pauses)}`);
  assert.ok(scenes.includes("hack") && scenes.includes("theft"));
  assert.ok(scenes.every((kind, i) => kind !== scenes[i - 1]), "not the same twice, if both are possible");
});

test("D1103: with one kind of guest the same scene comes again, and without skeletons nobody meets", () => {
  const count = (lands) => {
    const { strangers, meetings } = creaturesOn(fieldWith(lands));
    const scenes = new Set();
    run(strangers, 900, () => meetings.scene && scenes.add(meetings.scene));
    return scenes.size;
  };
  assert.ok(count(HACKERS) >= 4);
  assert.equal(count({ "2,2": "hydra", "2,4": "harpies" }), 0);
});

test("D1104: after the scene the Hydra has one head more for a while, and the skeletons stand on the tile to which they ran", () => {
  const made = creaturesOn(fieldWith(HACKERS)), scene = untilScene(made, "hack"), hydra = made.one("hydra"), band = made.one("teeth");
  assert.equal(Math.abs(hydra.at.column - band.at.column), 1);
  assert.equal(hydra.at.row, band.at.row);
  same([hydra.extra, squareOf(scene.flee) === squareOf(hydra.at)], [0, false]);
  run(made.strangers, read("HACK").lasts + 0.3);
  assert.equal(made.meetings.scene, null);
  same([hydra.extra, squareOf(band.at)], [1, squareOf(scene.flee)]);
  assert.ok(made.strangers.pokedFor(hydra) < read("HEADS_STAY"));
});

test("D1105: when the scene of the skull ends, the Harpies fly where their own round has them, and everybody has his head", () => {
  const { THEFT, theftPicture, thiefAt, SKULL } = Object.fromEntries(["THEFT", "theftPicture", "thiefAt", "SKULL"].map((name) => [name, read(name)]));
  const made = creaturesOn(fieldWith(THIEVES)), scene = untilScene(made, "theft"), { from, to } = scene.about;
  for (const [time, { x, y }] of [[0, from[0]], [THEFT.lasts, to[0]]]) { const spot = thiefAt(time, from[0], to[0]); assert.ok(Math.hypot(spot.x - x, spot.y - y) < 0.001); }
  const heads = (time) => theftPicture(time, Math.floor(time * 10), scene.about).split(SKULL).length - 1;
  same([heads(0), heads(THEFT.lasts)], [scene.about.count, scene.about.count]);
  for (let i = 0; i <= 122; i++) assert.doesNotMatch(theftPicture(i / 10, i, scene.about), /NaN|undefined/);
});

test("D1104: every picture of the Hydra's scene can be drawn, on both sides and with up to nine heads", () => {
  const picture = read("hackPicture");
  for (const side of [1, -1]) for (const heads of [5, 8, 9]) for (let i = 0; i <= 118; i++) assert.doesNotMatch(picture(i / 10, i, { side, count: 8, heads, inWater: heads === 8, flee: { x: 200, y: 0 } }), /NaN|undefined/);
});

test("D1106: a scene changes no points and no goods, opens nothing, and is in nobody's way", () => {
  const made = creaturesOn(fieldWith(HACKERS)), { game, page, strangers, meetings } = made;
  const state = () => JSON.stringify([game.score.totals, game.civilisation.goods, game.board.cards]);
  page.explainer = { showOnMap: () => assert.fail("a popup"), special: () => "" };
  const before = state();
  untilScene(made, "hack");
  const hydra = made.one("hydra");
  assert.ok(game.board.fits(new Card("PPPP"), 7, 3), "somebody can lay a tile");
  page.view.onMap = () => { const { x, y } = strangers.spotOf(hydra); return { x, y: y - 12 }; };
  made.played.length = 0;
  assert.equal(strangers.tap(0, 0), true);
  same([made.played, hydra.extra], [["hydra"], 0]);
  assert.ok(meetings.scene);
  run(strangers, 13);
  assert.equal(state(), before);
});

test("D1106: the scene uses the sounds of its creatures, and only when one can see it", () => {
  const heard = (isNear) => {
    const made = creaturesOn(fieldWith(HACKERS));
    untilScene(made, "hack");
    made.page.view.isNearScreen = () => isNear;
    made.played.length = 0;
    run(made.strangers, 12);
    return made.played;
  };
  same([heard(true), heard(false)], [["teeth", "hydra", "hydra", "teeth"], []]);
});

test("D1107: a scene ends at once when a god breaks one of its tiles, and a new game knows nothing of it", () => {
  for (const kind of ["hack", "theft"]) {
    const made = creaturesOn(fieldWith(kind === "hack" ? HACKERS : THIEVES)), scene = untilScene(made, kind), band = made.one("teeth");
    const { row, column } = band.at;
    made.game.board.remove(row, column);
    made.strangers.look();
    same([made.meetings.scene, made.meetings.date, band.at, band.goal], [null, null, { row: 2, column: 4 }, null]);
    run(made.strangers, 120);
    assert.ok(scene);
  }
  const made = creaturesOn(fieldWith(HACKERS));
  untilScene(made, "hack");
  made.strangers.begin();
  same([made.meetings.scene, made.meetings.date, made.strangers.all.size], [null, null, 0]);
});

test("D1107: two who are on their way do not meet where a building or a monster has come", () => {
  const made = creaturesOn(fieldWith(HACKERS)), { game, strangers, meetings } = made;
  while (!meetings.date) strangers.step(0.1);
  const { places: [, { square }] } = meetings.date;
  game.board.minotaur.place = square;
  strangers.look();
  assert.equal(meetings.date, null);
  same(made.one("teeth").goal, null);
});

test("D1103: with less motion nobody meets", () => {
  const { page, strangers, meetings } = creaturesOn(fieldWith(HACKERS));
  Object.defineProperty(page, "canMove", { value: false });
  run(strangers, 300, () => assert.equal(meetings.scene ?? meetings.date, null));
});
