// Step 36: Circe's temple, and the scenes that show and explain the Minotaur, Circe, Scylla and Medusa.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game } = loadRules();
const { Explainer, Page, Painter, Scene, controlsOf, pageWith, read, screen } = loadPage();
const KINDS = ["out", "comes", "meets", "scylla", "nymph", "medusa", "girl"];
const HERE = { row: 0, column: 0 };
const FIRST = 12; // seconds
const LATER = 4;

// A game with these stories, and a scene that nobody sees. "goOn" lets so many seconds pass.
function withStories(minotaur = {}, scourges = {}) {
  const element = { style: {}, hidden: true, classList: { toggle() {} }, setAttribute() { this.hidden = true; }, toggleAttribute(_, isOn) { this.hidden = isOn; } };
  screen.elements.scene = element;
  screen.elements.sceneWords = { ...element, offsetHeight: 180, innerHTML: "", style: {} };
  screen.elements.closeScene = { style: {}, hidden: true, setAttribute() { this.hidden = true; }, toggleAttribute(_, isOn) { this.hidden = isOn; } };
  const game = { player: 1, board: { minotaur: { story: minotaur, temple: { ...HERE, player: 2 } } }, scourges: { story: scourges, eaten: 0, pulled: 0, turned: { scylla: HERE, medusa: HERE }, place: HERE } };
  const closed = [], flown = []; // when the last scene has closed, and whose points fly
  const page = { game, waitsForAge: false, signs: { showAfterScene: () => closed.push("closed"), prizesFrom: ({ kind }) => [kind] }, flights: { flyPrizes: ([kind]) => { flown.push(kind); return 0; } } };
  page.sounds ??= { play() {} };
  const scene = new Scene(page);
  scene.draw = () => {};
  scene.begin();
  const goOn = (seconds) => {
    for (let i = 0; i < seconds * 20 && scene.playing; i++) scene.grow(0.05);
  };
  const kinds = () => [scene.playing, ...scene.waiting].filter(Boolean).map(({ kind }) => kind);
  return { game, page, scene, goOn, kinds, element, closed, flown };
}

test("D560: each of the seven scenes has a picture at every moment, and all of them are different", () => {
  for (const time of [0, 1, 2.3, 4, 6.4, 11.9]) {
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

test("D597: the whole scene comes only the first time in a game, and then a short one", () => {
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

test("D595: two scenes of one turn follow each other", () => {
  const { scene, game, goOn, kinds } = withStories({ hasMet: true, circe: [HERE], reward: { ...HERE, player: 2 } }, { woke: "medusa" });
  scene.listen(game);
  assert.deepEqual(kinds(), ["meets", "medusa"]);
  goOn(13.5);
  assert.deepEqual(kinds(), ["medusa"]);
  goOn(13.5);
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

test("D598: the points for the temple come when the scene has closed", () => {
  const { scene, game, goOn, flown, closed } = withStories({ hasMet: true, circe: [HERE], reward: { ...HERE, player: 2 } });
  scene.listen(game);
  goOn(5);
  assert.deepEqual(flown, [], "not while one sees it");
  scene.close();
  goOn(0.6);
  assert.deepEqual([flown, closed], [["meets"], ["closed"]], "at once after the (x)");
});

test("D562: a scene is told once, and a gift does not end it", () => {
  const { scene, game, kinds } = withStories({ isOut: true, beast: [HERE] });
  scene.listen(game);
  scene.listen(game);
  assert.deepEqual(kinds(), ["out"]);
  game.scourges.story = {};
  scene.listen(game);
  assert.deepEqual(kinds(), ["out"], "after a gift");
});

test("D594: a card that is laid quickly ends no scene, and none that still waits is lost", () => {
  const { scene, game, goOn, kinds } = withStories({ isOut: true, beast: [HERE] }, { woke: "scylla" });
  scene.listen(game);
  goOn(4);
  for (let card = 0; card < 5; card++) {
    game.board.minotaur.story = { beast: [HERE, HERE] };
    scene.listen(game);
    assert.deepEqual(kinds(), ["out", "scylla"]);
  }
  goOn(11);
  assert.deepEqual(kinds(), ["scylla"], "after its time");
  goOn(1.3);
  assert.ok(scene.playing.age > 0);
});

test("D595: a scene that waits is dropped when it is not true any more", () => {
  const { scene, game, kinds } = withStories({ isOut: true, beast: [HERE] }, { woke: "scylla" });
  scene.listen(game);
  game.board.minotaur.story = { isMagic: true, circe: [HERE] };
  scene.listen(game);
  assert.deepEqual(kinds(), ["out", "scylla", "comes"]);
  game.board.minotaur.story = { hasMet: true, circe: [HERE, HERE], reward: { ...HERE, player: 2 } };
  game.scourges.story = { turned: "scylla" };
  scene.listen(game);
  assert.deepEqual(kinds(), ["out", "meets", "nymph"], "the one that plays goes on");
});

test("D594: the Owl and the Fox wait until the scene is over", async () => {
  const page = { game: { rival: { name: "Fox" }, rivalsDeed: {} }, showsScene: true, flights: { ownChest: null }, view: {} };
  const controls = controlsOf(page);
  let begins = 0;
  const begun = new Promise((done) => {
    controls.letRivalAct = async () => { begins = performance.now(); done(); return false; };
  });
  controls.playRival();
  await new Promise((done) => setTimeout(done, 1500)); // it waits 1.1 seconds without a scene
  assert.equal(begins, 0);
  page.showsScene = false;
  await begun;
  const { scene } = withStories();
  const showsScene = () => Object.getOwnPropertyDescriptor(Page.prototype, "showsScene").get.call({ scene, turn: { isOn: false } });
  assert.equal(showsScene(), false);
  scene.add("out", HERE, 1);
  assert.equal(showsScene(), true, "also before the picture opens");
});

test("D599: no text about Scylla sounds as if she needed a fish in every turn", () => {
  assert.doesNotMatch(html, /fish(<\/b>)?,? (one )?each turn/);
  assert.match(html, /She needs <b>\{4 fish\}<\/b>, and everybody can help/);
  assert.match(html, /You can give her <b>1 or \{2 fish\} in a turn<\/b>/);
});

test("D596: the (x) closes the picture in half a second, and then the next one comes", () => {
  const { scene, game, goOn, kinds } = withStories({ isOut: true, beast: [HERE] }, { woke: "scylla" });
  scene.listen(game);
  goOn(4);
  screen.elements.closeScene.onclick();
  goOn(0.6);
  assert.deepEqual(kinds(), ["scylla"]);
  scene.stop();
  scene.close(); // nothing plays: nothing happens
  assert.deepEqual(kinds(), []);
  assert.match(html, /#closeScene \{[^}]*width: 48px; height: 48px/);
  assert.match(html, /<button id="closeScene" aria-label="Close the picture" hidden>/);
});

test("D596: the (x) stands at the upper right corner of the picture, turned with it", () => {
  const { page, scene } = withStories();
  delete scene.draw;
  screen.elements.map = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  page.canMove = true;
  for (const turn of [0, 180]) {
    page.view = { freePart: () => ({ left: 0, top: 0, width: 900, height: 700 }), turnOf: () => turn, onScreen: () => ({ x: 10, y: 10 }) };
    scene.draw({ kind: "out", square: HERE, player: 1, age: 3, isShort: false });
    const { style, hidden } = screen.elements.closeScene;
    assert.equal(hidden, false);
    const [, right, up] = style.cssText.match(/rotate\(\d+deg\) scale\(1\) translate\(([-\d.]+)px,([-\d.]+)px\)/).map(Number);
    assert.ok(right > 120 && up < -200, `${right} ${up}`);
    assert.match(style.cssText, new RegExp(`rotate\\(${turn}deg\\)`));
  }
  scene.draw({ kind: "out", square: HERE, player: 1, age: -1, isShort: false });
  assert.equal(screen.elements.closeScene.hidden, true);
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
    const { transform } = screen.elements.sceneWords.style;
    const top = Number(transform.match(/translate\(0px,([-\d.]+)px\)/)[1]);
    assert.ok(top + 180 <= height / 2, `the plate below it too: ${width} x ${height}`);
    assert.match(element.style.cssText, /rotate\(180deg\) scale\(1\)/);
  }
});

test("D562: without moving things the picture stands still", () => {
  const { page, scene, element } = withStories();
  delete scene.draw;
  screen.elements.map = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  page.view = { freePart: () => ({ left: 0, top: 0, width: 900, height: 700 }), turnOf: () => 0, onScreen: () => ({ x: 10, y: 10 }) };
  page.canMove = false;
  const pictures = [0.1, 2, 11.4].map((age) => {
    scene.draw({ kind: "medusa", square: HERE, player: 1, age, isShort: false });
    return element.style.cssText + element.innerHTML;
  });
  assert.equal(new Set(pictures).size, 1);
});

test("D961: the first scene has the rows of the creature below its name, and the short one only the name", () => {
  const rows = (kind, isShort = false) => [...Scene.words({ kind, isShort }, {}).matchAll(/<dt[^>]*>([^<]*)/g)].map(([, word]) => word);
  assert.deepEqual(rows("scylla"), ["Every evening", "Wants"]);
  assert.deepEqual(rows("medusa"), ["Takes", "Wants"]);
  assert.deepEqual(rows("out"), ["Takes", "Wants"]);
  assert.deepEqual(rows("comes"), ["Looks for"]);
  for (const kind of KINDS) {
    assert.deepEqual(rows(kind, true), []);
    assert.doesNotMatch(Scene.picture(kind, 4), /<text[^>]*>[^<]*[a-z]{3}/, "no words run into the picture");
  }
  for (const kind of ["meets", "nymph", "girl"]) assert.deepEqual(rows(kind), [], "the points stand in the picture");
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

test("D564: a golden light stands above the temple that called her, and only as long as she looks for him", () => {
  const lights = (hasCirce) => {
    const { page } = withMinotaur(hasCirce);
    page.life.startCast();
    return page.life.castPicture().match(/class="ray"/g)?.length ?? 0;
  };
  assert.equal(lights(true), 1);
  assert.equal(lights(false), 0);
});

test("D569: a number above a waiting temple counts the turns, and the scene of the Minotaur does not repeat it", () => {
  const { game, page } = withMinotaur(false);
  const { minotaur } = game.board;
  const picture = () => {
    page.life.startCast();
    return page.life.castPicture();
  };
  assert.doesNotMatch(picture(), /class="countdown"/);
  Object.assign(minotaur, { helper: { row: 0, column: 1 }, turnsOut: 1 });
  assert.match(picture(), /class="countdown".*>2</);
  assert.doesNotMatch(Scene.words({ kind: "out", isShort: false }, {}), /Circe comes/);
});

test("D569: a temple that has called her has no fires any more", () => {
  const { game, page } = withMinotaur(false);
  const resting = () => page.painter.cardsOnMap().join("").match(/class="card rests"/g)?.length ?? 0;
  assert.equal(resting(), 0);
  game.board.minotaur.called = ["0,1"];
  assert.equal(resting(), 1);
});

test("D570: the sign for building has a gold ring for every player, and a wonder has the same sign in gold", () => {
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
  assert.match(signs[0], /class="toBuild"><rect class="glow"/);
  assert.doesNotMatch(signs[0], /polygon/);
  assert.equal(signs[0], signs[1]);
  assert.match(Painter.buildSign(["oracle"]), /class="toBuild"><rect class="glow"[^>]*><rect [^>]*fill="#ffd36b"/);
});

test("D1029: the pictures of the Minotaur and Circe keep their wall, dust, temple, rays and night sky", () => {
  const { beast, circe, princess } = read("CREATURES");
  const has = (kind, age, ...drawings) => drawings.every((one) => Scene.picture(kind, age).includes(one));
  for (const kind of KINDS) assert.match(Scene.picture(kind, 1.5), /url\(#dusk\)/);
  assert.ok(has("out", 1.5, beast.picture));
  assert.ok(has("comes", 3, circe.picture, read("CIRCES_HOME"), 'class="ray"'));
  assert.ok(has("meets", 1.5, circe.picture, beast.picture) && has("meets", 4, circe.picture, princess.picture));
  assert.notEqual(Scene.picture("comes", 2), Scene.picture("comes", 2.5), "they move");
});

test("D1030: below each picture stand only the name, and for who comes one capsule: what it does, a divider, what helps", () => {
  const NAMES = { out: ["The Minotaur", 2], comes: ["Circe", 1], scylla: ["Scylla", 2], medusa: ["Medusa", 2], talos: ["Talos", 2], meets: ["The princess", 0], nymph: ["The nymph", 0], girl: ["Princess Medusa", 0], sleeper: ["Sleeping Talos", 0] };
  assert.deepEqual(Object.keys(read("SCENES")).sort(), Object.keys(NAMES).sort());
  for (const [kind, [name, parts]] of Object.entries(NAMES)) {
    const words = Scene.words({ kind, isShort: false }, {});
    assert.ok(words.startsWith(`<h3>${name}</h3>`), words);
    assert.equal(words.match(/<dl class="rows line"><div>/g)?.length ?? 0, parts > 0 ? 1 : 0);
    assert.equal(words.match(/<dd>/g)?.length ?? 0, parts);
  }
  assert.match(html, /\.line > div \{ min-width: 210px; min-height: 72px;/, "one size for all; only the four fish need more");
});

test("D1030: the popup after a tap has the same capsule", () => {
  const { page } = withMinotaur(false);
  for (const name of ["beast", "circe", "scylla", "medusa", "talos"]) assert.equal(page.explainer.creature(name).match(/<dl class="rows line"><div>/g)?.length, 1, name);
});
