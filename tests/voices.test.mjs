// Step 48: the sounds of the moon, of Icarus and of a tapped monster, the name of an age on its own line, and what a treasury gave.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Civilisation, Game, Pile } = loadRules();
const { Maze, Sky, Sounds, Speaker, Welcome, controlsOf, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected, why) => assert.deepEqual(plain(actual), expected, why);
const soon = (time = 0) => new Promise((done) => setTimeout(done, time));

// A page without a screen that writes down which sounds it plays. "cries" are those of tapped monsters.
function listening(game) {
  const page = pageWith(game), heard = [], cries = [];
  Object.assign(page.sounds, { play: (name) => heard.push(name), cry: (monster) => cries.push(monster) });
  return { page, heard, cries };
}
function skyWith(shown) {
  const { page, heard } = listening({ board: { cards: [] } });
  return { sky: Object.assign(page.sky, { drawMoon() {}, drawSun() {} }, shown), heard };
}
// When each sound begins, to a fiftieth of a second.
function moments(sky, step, heard, seconds) {
  const all = [];
  for (let i = 1; i <= seconds * 50; i++) {
    sky[step](0.02);
    for (const name of heard.splice(0)) all.push([name, i / 50]);
  }
  return all;
}
const isClose = (all, expected) => {
  same(all.map(([name]) => name), expected.map(([name]) => name));
  all.forEach(([name, time], i) => assert.ok(Math.abs(time - expected[i][1]) < 0.03, `${name} at ${time}`));
};

test("D716: the cannon begins when the shell starts, and the splat when it hits, each once", () => {
  const { sky, heard } = skyWith({ shot: { age: 0 } }), { starts, hits } = read("SHELL");
  isClose(moments(sky, "stepShot", heard, 9), [["cannon", starts], ["splat", hits]]);
});

test("D717: Icarus has his wings, his whistle and his splash when he starts, falls and hits the sea", () => {
  const { sky, heard } = skyWith({ icarus: { age: 0 } }), { starts, falls, hits } = read("ICARUS");
  isClose(moments(sky, "stepIcarus", heard, 13), [["wings", starts], ["falling", falls], ["sea", hits]]);
});

test("D718: a slow device leaves no sound out, and a new game silences what has not begun", () => {
  const slow = skyWith({ shot: { age: 0 } });
  for (let i = 0; i < 9; i++) slow.sky.stepShot(1);
  same(slow.heard, ["cannon", "splat"]);
  const taken = skyWith({ shot: { age: 0 } });
  taken.sky.stepShot(1);
  taken.sky.clearShot();
  for (let i = 0; i < 9; i++) taken.sky.stepShot(1);
  same(taken.heard, ["cannon"]);
});

const actor = (who) => ({ dataset: { who } });
test("D719, D720: a tap on the Minotaur makes him roar, and one on a princess or Circe is silent", () => {
  const { page, cries } = listening({ board: {} });
  page.life.cast = {};
  for (const who of ["princess0", "circe", "beast"]) page.life.greet(actor(who));
  same(cries, ["minotaur"]);
  same(page.life.cast.tapped, { who: "beast", age: 0 }, "and he hops as before");
  page.moving = false;
  page.life.greet(actor("beast"));
  same(cries, ["minotaur", "minotaur"], "also when nothing moves");
});

test("D720: he roars when a tap makes him look out of the labyrinth, once while he looks out", () => {
  const { page, cries } = listening({ board: { cards: [] } });
  const room = { row: 0, column: 0, ways: [] }, maze = page.maze;
  Object.assign(maze, { mood: "walks", peek: null, fright: 99, room, next: null, rooms: { list: [room] } });
  Object.defineProperty(maze, "isStone", { value: false });
  Object.assign(maze, { hide: null });
  maze.poke({ row: 0, column: 0 });
  same(cries, [], "nobody hides there");
  Object.assign(maze, { hide: { row: 1, column: 1, ways: [] }, fright: 99 });
  maze.poke({ row: 0, column: 0 });
  maze.poke({ row: 0, column: 0 });
  same(cries, ["minotaur"]);
});

const scourgePage = (out, turned = {}) => {
  const { page, cries } = listening({ scourges: { out, turned, place: { row: 0, column: 0 } }, mirrorPlaces: [], rivalsTurn: false, player: 1 });
  Object.assign(page.scourgeScene, { explain() {}, showHint() {}, spotOfScourge: () => ({ x: 0, y: 0 }) });
  page.moving = false;
  return { page, cries };
};
test("D719, D720: Scylla, Medusa and Talos answer a tap with their noise, and whoever was turned back is silent", () => {
  for (const out of ["scylla", "medusa", "talos"]) {
    const { page, cries } = scourgePage(out);
    page.scourgeScene.snap({ classList: { contains: () => false }, querySelectorAll: () => [] });
    same(cries, [out]);
  }
  const { page, cries } = scourgePage("medusa", { scylla: { row: 0, column: 1 } });
  page.scourgeScene.snap({ classList: { contains: (name) => name === "nymph" }, querySelectorAll: () => [] });
  same(cries, []);
});

test("D719: with a fish, the first tap on Scylla has her noise and the second only throws the fish", () => {
  const { page, cries } = scourgePage("scylla"), calls = [];
  page.game.canFeed = true;
  Object.assign(page, { draw() {}, feed: () => calls.push("fish") });
  const controls = Object.assign(controlsOf(page), { focusOn() {} });
  Object.defineProperty(controls, "mayPlay", { value: true });
  controls.tapScylla({});
  same([cries, calls], [["scylla"], []]);
  controls.tapScylla({});
  same([cries, calls], [["scylla"], ["fish"]]);
});

test("D721: each monster has a voice, and only Talos another one than when he comes", () => {
  const voices = plain(read("VOICE")), sounds = plain(read("SOUND"));
  same(Object.keys(voices).sort(), ["medusa", "minotaur", "scylla", "talos"]);
  same(Object.keys(voices).filter((who) => voices[who] !== who), ["talos"]);
  for (const name of [...Object.values(voices), "cannon", "splat", "wings", "falling", "sea"]) assert.ok(sounds[name].tape in read("RECORDING"), name);
});

// A stand-in for the sound of the browser, with recordings of 2 seconds.
async function studio() {
  const started = [], tape = { duration: 2, sampleRate: 10, getChannelData: () => [0.5] };
  class Context {
    constructor() { Object.assign(this, { state: "suspended", currentTime: 0, destination: {} }); }
    node(more) { return { connect: (next) => next, disconnect() {}, ...more }; }
    createGain() { return this.node({ gain: {} }); }
    createConvolver() { return this.node(); }
    createBuffer(_, length) { return { getChannelData: () => new Float32Array(length) }; }
    createDynamicsCompressor() { return this.node({ threshold: {}, ratio: {}, attack: {}, release: {} }); }
    createBiquadFilter() { return this.node({ frequency: {}, gain: {} }); }
    createBufferSource() { return this.node({ playbackRate: {}, start: () => started.push(1), stop() {} }); }
    async decodeAudioData() { return tape; }
    async startRendering() { return tape; }
    async resume() { this.state = "running"; }
    async close() {}
  }
  Object.assign(screen, { AudioContext: Context, OfflineAudioContext: Context });
  const sounds = new Sounds(new Speaker());
  sounds.wake();
  await soon(5);
  started.length = 0; // the tiles were calculated before
  return { sounds, started: () => started.splice(0).length };
}
test("D722: ten quick taps are one roar, two monsters are two noises, and after its end he roars again", async () => {
  const { sounds, started } = await studio();
  const real = performance.now;
  try {
    for (let i = 0; i < 10; i++) sounds.cry("minotaur");
    await soon(5);
    for (let i = 0; i < 10; i++) sounds.cry("minotaur");
    sounds.cry("medusa");
    await soon(5);
    assert.equal(started(), 2);
    const later = real.call(performance) + 2100;
    performance.now = () => later;
    sounds.cry("minotaur");
    await soon(5);
    assert.equal(started(), 1);
  } finally {
    performance.now = real;
  }
});

test("D722: a tap does not disturb the roar when he comes out, and switching the sounds off and on forgets all of it", async () => {
  const { sounds, started } = await studio();
  sounds.play("minotaur", 1.5);
  await soon(5);
  sounds.cry("minotaur");
  await soon(5);
  assert.equal(started(), 1);
  sounds.setOn(false);
  sounds.cry("minotaur");
  sounds.setOn(true);
  await soon(5);
  sounds.cry("minotaur");
  await soon(5);
  assert.equal(started(), 1);
});

test("D723: the name of every age stands whole on a line of its own", () => {
  const box = { parts: {}, style: {}, querySelector: (name) => (box.parts[name] ??= {}), showModal() {} };
  screen.elements = { welcome: box, enter: {} };
  const game = Game.for(2, null, true), { page } = listening(game);
  const titleOf = (opening) => {
    game.civilisation.ages.opening = { shares: [], first: null, isColossus: false, ...opening };
    new Welcome(page).open();
    return box.parts.h2.innerHTML.replace(/<small>.*/, "");
  };
  same([2, 3, 4].map((age) => titleOf({ age })), ["Archaic Age", "Classical Age", "Hellenistic Age"].map((name) => `Welcome to the <b>${name}</b>`));
  same(titleOf({ age: 4, isColossus: true }), "The Colossus stands!");
  screen.elements = {};
  assert.match(html, /#welcome h2 b \{ display: block;[^}]*white-space: nowrap/);
});

const giftCard = (edges, holds, column) => ({ card: new Card(edges, holds), row: 0, column });
test("D724: the extension remembers what each treasury and each elephant gave", () => {
  const civilisation = new Civilisation(2, 96);
  Object.assign(civilisation.goods[0], { W: 1, O: 0, L: 2, M: 2 });
  Object.assign(civilisation.goods[1], { W: 3, O: 3, L: 1, M: 0 });
  civilisation.cardLaid([], giftCard("PPOP", "treasury", 1), 1);
  civilisation.cardLaid([], giftCard("PCPP", "elephant", 2), 2);
  civilisation.cardLaid([], giftCard("PPPP", null, 3), 1);
  same([...civilisation.gifts.values()], ["O", "ML"], "the plain card gave nothing");
});

test("D725: the plate names the player, the goods with their pictures, and why these", () => {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPPP") }), new Card("PPPP"), 2, null, true);
  const page = pageWith(game);
  const plateOf = (edges, holds, column, player, spot) => {
    game.board.put(new Card(edges, holds), 0, column, player);
    game.civilisation.cardLaid([], game.board.at(0, column), player);
    return page.explainer.special(game.board.at(0, column), spot);
  };
  const words = (plate) => plate.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  Object.assign(game.civilisation.goods[1], { W: 2, O: 0, L: 1, M: 2 });
  const treasury = plateOf("PPOP", "treasury", 1, 2, [50, 26]);
  assert.match(words(treasury), /got 1 oil .*had least of/);
  assert.ok(treasury.includes(read("GOOD_PICTURE").O));
  Object.assign(game.civilisation.goods[0], { W: 2, O: 2, L: 0, M: 0 });
  const elephant = plateOf("PCPP", "elephant", 2, 1, [50, 30]);
  assert.match(words(elephant), /got 1 fish 1 stone .*had least of/);
  assert.equal(elephant.match(/class="given"/g).length, 3, "two goods, and bronze, which does not count");
  Object.assign(game.civilisation.goods[0], { W: 5, O: 5, L: 0, M: 5 });
  assert.match(words(plateOf("PCPP", "elephant", 3, 1, [50, 30])), /got 2 fish /);
});
