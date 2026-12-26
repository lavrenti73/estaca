// Step 36: Circe's temple, and the scenes that show and explain the Minotaur, Circe, Scylla and Medusa.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game } = loadRules();
const { Painter, Scene, pageWith, screen } = loadPage();
const KINDS = ["out", "comes", "meets", "scylla", "nymph", "medusa", "girl"];
const HERE = { row: 0, column: 0 };
const FIRST = 6.5; // seconds
const LATER = 2;

// A game with these stories, and a scene that nobody sees. "goOn" lets so many seconds pass.
function withStories(minotaur = {}, scourges = {}) {
  const element = { style: {}, hidden: true, setAttribute() { this.hidden = true; }, toggleAttribute(_, isOn) { this.hidden = isOn; } };
  screen.elements.scene = element;
  const game = { player: 1, board: { minotaur: { story: minotaur, temple: { ...HERE, player: 2 } } }, scourges: { story: scourges, turned: { scylla: HERE, medusa: HERE }, place: HERE } };
  const page = { game, waitsForAge: false };
  const scene = new Scene(page);
  scene.draw = () => {};
  scene.begin();
  const goOn = (seconds) => {
    for (let i = 0; i < seconds * 20 && scene.playing; i++) scene.grow(0.05);
  };
  const kinds = () => [scene.playing, ...scene.waiting].filter(Boolean).map(({ kind }) => kind);
  return { game, page, scene, goOn, kinds, element };
}

test("D560: each of the seven scenes has a picture at every moment, and all of them are different", () => {
  for (const time of [0, 1, 2.3, 4, 6.4]) {
    const pictures = KINDS.map((kind) => Scene.picture(kind, time));
    for (const picture of pictures) assert.doesNotMatch(picture, /NaN|undefined|null/);
    assert.equal(new Set(pictures).size, KINDS.length);
  }
});

test("D560: the story of the last turn chooses the scene", () => {
  const turn = (minotaur, scourges) => {
    const { scene, game, kinds } = withStories(minotaur, scourges);
    scene.listen(game);
    return kinds();
  };
  assert.deepEqual(turn({ isOut: true, beast: [HERE] }), ["out"]);
  assert.deepEqual(turn({ isMagic: true, circe: [HERE] }), ["comes"]);
  assert.deepEqual(turn({ hasMet: true, circe: [HERE], reward: { ...HERE, player: 2 } }), ["meets"]);
  assert.deepEqual(turn({}, { woke: "scylla" }), ["scylla"]);
  assert.deepEqual(turn({}, { turned: "scylla" }), ["nymph"]);
  assert.deepEqual(turn({}, { woke: "medusa" }), ["medusa"]);
  assert.deepEqual(turn({}, { turned: "medusa" }), ["girl"]);
  assert.deepEqual(turn({ beast: [HERE, HERE], circe: [HERE, HERE] }), [], "they only walk on");
});

test("D561: the whole scene comes only the first time in a game, and then a short one", () => {
  const { scene, goOn } = withStories();
  const long = () => {
    scene.stop();
    scene.add("out", HERE, 1);
    let seconds = 0;
    for (; scene.playing; seconds += 0.05) goOn(0.05);
    return seconds - 2.7; // without the wait
  };
  assert.ok(Math.abs(long() - FIRST) < 0.2);
  assert.ok(Math.abs(long() - LATER) < 0.2);
  scene.begin();
  assert.ok(Math.abs(long() - FIRST) < 0.2, "a new game explains again");
});

test("D561: two scenes of one turn follow each other", () => {
  const { scene, game, goOn, kinds } = withStories({ hasMet: true, circe: [HERE], reward: { ...HERE, player: 2 } }, { woke: "medusa" });
  scene.listen(game);
  assert.deepEqual(kinds(), ["meets", "medusa"]);
  goOn(8);
  assert.deepEqual(kinds(), ["medusa"]);
  goOn(8);
  assert.deepEqual(kinds(), []);
});

test("D561: a scene waits until everybody has read the welcome to a new age", () => {
  const { scene, page, game, goOn, kinds } = withStories({}, { woke: "scylla" });
  page.waitsForAge = true;
  scene.listen(game);
  goOn(20);
  assert.deepEqual(kinds(), ["scylla"]);
  assert.ok(scene.playing.age < 0);
  page.waitsForAge = false;
  goOn(20);
  assert.deepEqual(kinds(), []);
});

test("D561: the points for the temple come when the scene has closed", () => {
  const { scene } = withStories();
  scene.add("meets", HERE, 2);
  assert.ok(Math.abs(scene.rewardFrom - 7.7) < 0.01);
  scene.stop();
  scene.add("meets", HERE, 2);
  assert.ok(Math.abs(scene.rewardFrom - 3.2) < 0.01);
});

test("D562: a scene is told once, the next card ends it, and a gift does not", () => {
  const { scene, game, kinds } = withStories({ isOut: true, beast: [HERE] });
  scene.listen(game);
  scene.listen(game);
  assert.deepEqual(kinds(), ["out"]);
  game.scourges.story = {};
  scene.listen(game);
  assert.deepEqual(kinds(), ["out"], "after a gift");
  game.board.minotaur.story = { beast: [HERE, HERE] };
  scene.listen(game);
  assert.deepEqual(kinds(), [], "after the next card");
});

test("D562: on every screen the picture lies inside the map, turned to whoever laid the temple", () => {
  const { page, scene, element } = withStories({ isMagic: true, circe: [HERE] });
  delete scene.draw;
  screen.elements.map = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  for (const [width, height] of [[390, 700], [1180, 820], [1280, 800], [700, 390], [2000, 1400]]) {
    page.view = { freePart: () => ({ left: 0, top: 0, width, height }), turnOf: (player) => (player === 2 ? 180 : 0), onScreen: () => ({ x: 10, y: 10 }) };
    page.canMove = true;
    scene.draw({ kind: "comes", square: HERE, player: 2, age: 3, isShort: false });
    const wide = Number(element.style.cssText.match(/width:([\d.]+)px/)[1]);
    assert.ok(wide <= 460 && wide <= width);
    assert.ok((wide * 276) / 220 <= height, `${width} x ${height}`);
    assert.match(element.style.cssText, /rotate\(180deg\) scale\(1\)/);
  }
});

test("D562: without moving things the picture stands still", () => {
  const { page, scene, element } = withStories();
  delete scene.draw;
  screen.elements.map = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  page.view = { freePart: () => ({ left: 0, top: 0, width: 900, height: 700 }), turnOf: () => 0, onScreen: () => ({ x: 10, y: 10 }) };
  page.canMove = false;
  const pictures = [0.1, 2, 6.4].map((age) => {
    scene.draw({ kind: "medusa", square: HERE, player: 1, age, isShort: false });
    return element.style.cssText + element.innerHTML;
  });
  assert.equal(new Set(pictures).size, 1);
});

test("D565: the first scene says what the creature does and what helps, the short one only who it is", () => {
  const texts = (picture) => [...picture.matchAll(/<text[^>]*>([^<]*)</g)].map(([, text]) => text);
  for (const kind of KINDS) {
    assert.equal(texts(Scene.picture(kind, 4)).length, 3);
    assert.equal(texts(Scene.picture(kind, 4, true)).length, 1);
  }
  assert.match(texts(Scene.picture("scylla", 4)).join(" "), /lose 2 points! She wants 5 fish, one each turn/);
  assert.match(texts(Scene.picture("medusa", 4)).join(" "), /Close a lake/);
  assert.match(texts(Scene.picture("out", 4)).join(" "), /Lay a temple card to call Circe/);
});

// The Minotaur stands on the first card, and Circe perhaps on the second one, where her temple is.
function withMinotaur(hasCirce) {
  const game = new Game(undefined, new Card("PPPP"), 2, null, true);
  game.board.put(new Card("RPPP"), 0, 1, 1);
  const { minotaur } = game.board;
  minotaur.place = { row: 0, column: 0 };
  if (hasCirce) Object.assign(minotaur, { circe: { row: 0, column: 1 }, temple: { row: 0, column: 1, player: 1 } });
  minotaur.story = { beast: [minotaur.place], ...(hasCirce ? { circe: [minotaur.circe] } : {}) };
  const page = pageWith(game);
  page.view.cardSize = 100;
  return { game, page };
}

test("D563: a card with a temple calls Circe while the Minotaur is out and she is not there", () => {
  const { game, page } = withMinotaur(false);
  assert.equal(page.painter.callsCirce, false, "without a card");
  game.hand = new Card("PPRP");
  assert.equal(page.painter.callsCirce, true);
  game.hand = new Card("PRPR");
  assert.equal(page.painter.callsCirce, false, "a card without a temple");
  const other = withMinotaur(true);
  other.game.hand = new Card("PPRP");
  assert.equal(other.page.painter.callsCirce, false, "she is there already");
});

test("D564: a violet light stands above the temple that called her, and only as long as she looks for him", () => {
  const lights = (hasCirce) => {
    const { page } = withMinotaur(hasCirce);
    page.life.startCast();
    return page.life.castPicture().match(/class="ray"/g)?.length ?? 0;
  };
  assert.equal(lights(true), 1);
  assert.equal(lights(false), 0);
});

test("D569: the scene of the Minotaur says that a waiting temple will help, and a number above it counts the turns", () => {
  const { game, page } = withMinotaur(false);
  const { minotaur } = game.board;
  const picture = () => {
    page.life.startCast();
    return page.life.castPicture();
  };
  assert.doesNotMatch(picture(), /class="countdown"/);
  Object.assign(minotaur, { helper: { row: 0, column: 1 }, turnsOut: 1 });
  assert.match(picture(), /class="countdown".*>2</);
  const told = withStories({ isOut: true, beast: [HERE] });
  told.game.board.minotaur.helper = { row: 0, column: 1 };
  told.scene.listen(told.game);
  assert.match(told.scene.playing.helps, /in 3 turns/);
  assert.match(Scene.picture("out", 4, false, told.scene.playing.helps), /in 3 turns/);
});

test("D569: a temple that has called her has no fires any more", () => {
  const { game, page } = withMinotaur(false);
  const resting = () => page.painter.cardsOnMap().match(/class="card rests"/g)?.length ?? 0;
  assert.equal(resting(), 0);
  game.board.minotaur.called = ["0,1"];
  assert.equal(resting(), 1);
});

test("D570: the sign for building has a gold ring for every player, and a wonder has a star", () => {
  assert.match(html, /\.glow \{ fill: none; stroke: #ffc93c;/);
  const { game, page } = withMinotaur(false);
  const signs = [1, 2].map((player) => {
    const site = { land: "C", cards: new Set([game.board.at(0, 1)]), owners: [1, 2], building: null, wonder: null };
    game.civilisation.sites = [site];
    game.civilisation.goods[player - 1] = { W: 4, O: 4, L: 4, M: 4 };
    game.board.minotaur.place = null;
    game.player = player;
    return page.painter.hammersPicture();
  });
  assert.match(signs[0], /class="glow" r="30"/);
  assert.doesNotMatch(signs[0], /polygon/);
  assert.equal(signs[0], signs[1]);
  assert.match(Painter.wonderSign("oracle"), /polygon/);
});
