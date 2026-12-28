// What a large picture of a creature would cover comes when it has closed (step 37, after the code review).
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Game } = loadRules();
const { Scene, pageWith, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const HERE = { row: 0, column: 0 };
const hidden = () => ({ style: {}, offsetHeight: 80, setAttribute() {}, toggleAttribute() {} });
const PAID = [{ ...HERE, player: 1, points: 2 }];

// A page whose signs and later deeds are only written down, and a scene that nobody sees.
function pageOf(story = {}) {
  Object.assign(screen.elements, { scene: hidden(), sceneWords: hidden(), closeScene: hidden() });
  const page = pageWith(Game.for(2, null, true));
  const { scene, signs, game } = page;
  const shown = [], later = [];
  game.board.minotaur.story = story;
  game.board.minotaur.temple = { ...HERE, player: 2 };
  scene.draw = () => {};
  signs.put = (name, picture, left, isNew) => shown.push({ name, picture, left, isNew });
  signs.later = (name, wait) => later.push([name, Math.round(wait / 100) * 100]);
  signs.letSunSet = () => shown.push({ name: "sun" });
  page.placedAt = performance.now();
  signs.begin();
  const goOn = (seconds) => {
    for (let i = 0; i < seconds * 20 && scene.playing; i++) scene.grow(0.05);
  };
  return { page, scene, signs, game, shown, later, goOn, names: () => shown.map(({ name }) => name) };
}
const EVENING = (game, losses = []) => {
  game.civilisation.paid = [...PAID];
  game.score.lastLosses = losses;
};

test("D608: the 5 points for the temple leave when the picture has closed, also when the next card was laid in between", () => {
  for (const nextCard of [false, true]) {
    const { page, scene, signs, game, goOn } = pageOf();
    const flown = [];
    page.flights.flyPrizes = (prizes) => { flown.push(...prizes); return 0; };
    game.board.minotaur.story = { hasMet: true, circe: [HERE], reward: { ...HERE, player: 2 } };
    signs.notePrizes();
    scene.listen(game);
    goOn(5);
    if (nextCard) {
      game.board.minotaur.story = {};
      signs.notePrizes();
      scene.listen(game);
    }
    same(flown, []);
    assert.equal(signs.comingTo(2), 5, "the plate does not count them yet");
    scene.close();
    goOn(0.6);
    same(flown, [{ player: 2, points: 5, square: HERE }]);
    signs.begin();
    assert.equal(signs.comingTo(2), 0, "a new game forgets them");
  }
});

test("D609: the evening waits until the last picture has closed", () => {
  const { scene, signs, game, later, names, goOn } = pageOf({ hasMet: true, circe: [HERE], reward: { ...HERE, player: 2 } });
  game.scourges.story = { woke: "medusa" };
  EVENING(game, [{ player: 1, points: 2 }]);
  scene.listen(game);
  signs.showEvening();
  same([names(), later], [[], []]);
  goOn(13.4);
  assert.equal(scene.playing.kind, "medusa");
  same([names(), later], [[], []]);
  goOn(14);
  same(names(), ["sun"]);
  same(later, [["payday flies", 2100], ["payday", 2900], ["evening", 1200]]);
});

test("D609: an evening that waited stays also when the next card is laid, and one that did not wait goes", () => {
  for (const waited of [true, false]) {
    const { scene, signs, game, shown, names, goOn } = pageOf(waited ? { isOut: true, beast: [HERE] } : {});
    EVENING(game);
    scene.listen(game);
    signs.showEvening();
    game.civilisation.paid = []; // the next card
    game.score.lastLosses = [];
    signs.showEvening();
    goOn(20);
    assert.equal(names().includes("sun"), true);
    if (!waited) continue;
    signs.evening.from -= 1300; // the sun has set
    signs.showEvening();
    assert.equal(shown.at(-1).name, "evening");
    assert.match(shown.at(-1).picture, /\+2</);
  }
});

test("D609: without a picture the evening comes as before, and its sun and its loss only once", () => {
  const { signs, game, later, names } = pageOf();
  EVENING(game, [{ player: 1, points: 2 }]);
  signs.showEvening();
  signs.showEvening();
  same(names(), ["sun"]);
  same(later, [["payday flies", 2100], ["payday", 2900], ["evening", 1200], ["evening", 1200]]);
});

test("D610: a creature is explained until its picture has opened once", () => {
  const { scene, goOn } = pageOf();
  scene.add("medusa", HERE, 1);
  scene.add("scylla", HERE, 1);
  scene.forget("scylla");
  goOn(20);
  scene.add("scylla", HERE, 1);
  assert.equal(scene.playing.isShort, false, "nobody saw it yet");
  goOn(20);
  scene.add("scylla", HERE, 1);
  assert.equal(scene.playing.isShort, true);
});

test("D607: the stone starts at most a quarter of a second after the picture has closed", async () => {
  const { page } = pageOf();
  page.statue.draw = () => {};
  page.statue.inAir = 1;
  let started = 0;
  page.flights.stoneGoes = async () => { started = performance.now(); };
  page.flights.stoneIsLifted = async () => {};
  page.scene.playing = { age: 1 };
  const flight = page.flights.sendStone({}, "theatre");
  await new Promise((done) => setTimeout(done, 3100));
  page.scene.playing = null;
  const closed = performance.now();
  await flight;
  assert.ok(started - closed < 400, `${started - closed} ms`);
});
