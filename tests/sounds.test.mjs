// What one hears and when, the cicadas and the owl, the switch, and the goats on finished mountains.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile } = loadRules();
const { Painter, Rooms, Scene, Sounds, Speaker, Statue, controlsOf, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected, why) => assert.deepEqual(plain(actual), expected, why);
const names = (heard) => plain(heard).map(({ name }) => name);
const soon = (time = 0) => new Promise((done) => setTimeout(done, time));

// ---------- What one hears after each step of the game.

const gameWith = (cards, first = "PPPP", withCivilisation = false) =>
  new Game(Object.assign(new Pile(), { cards: [...cards].reverse() }), new Card(first), 2, null, withCivilisation);
// What one hears because of this step.
function heard(game, step) {
  const before = Sounds.snapshot(game);
  step();
  return Sounds.heardBetween(before, Sounds.snapshot(game));
}
const lay = (game, row, column) => { game.choose(row, column); game.choose(row, column); };
// A card that is on the map now, with what it finished.
const laid = (more) => {
  const game = gameWith(Array(9).fill("PPPP")), before = Sounds.snapshot(game);
  return Sounds.heardBetween(before, { ...before, newest: { row: 0, column: 1 }, hand: null, finished: [], ...more });
};

test("D490: one hears a card that is taken, turned and laid, and nothing when a square is only chosen", () => {
  const game = gameWith(["PPPP", "PPPP", "PPPP"]);
  same(names(heard(game, () => game.reveal())), ["take"]);
  same(names(heard(game, () => game.turn())), ["turn"], "also when the card looks the same afterwards");
  same(names(heard(game, () => game.choose(0, 1))), []);
  same(names(heard(game, () => game.choose(0, 1))), ["lay"]);
  same(names(heard(game, () => {})), [], "drawing the map again is silent");
});

test("D490: a new game says nothing about the last one", () => {
  const sounds = new Sounds({ play: () => assert.fail("nothing to hear") });
  const game = gameWith(["PPPP", "PPPP"]);
  sounds.begin(game);
  sounds.listen(game);
  const other = gameWith(["PPPP", "PPPP"]);
  other.reveal();
  sounds.begin(other);
  sounds.listen(other);
});

test("D490: each land has its own sound, and a big city another one than a small one", () => {
  const sound = (land, size) => names(laid({ finished: [{ land, size }] })).slice(1);
  same(["L", "M", "O", "C", "R", "H"].map((land) => sound(land, 2)[0]), ["lake", "mountains", "grove", "city", "road", "labyrinth"]);
  same([sound("C", 3), sound("C", 4), sound("L", 9)], [["city"], ["bigcity"], ["lake"]]);
});

test("D490: in a real game a lake of two cards is heard when it is finished", () => {
  const game = gameWith(["PLPP", "PPPP", "PPPP"], "PPPL");
  game.reveal();
  same(names(heard(game, () => lay(game, 0, -1))), ["lay", "lake"]);
});

test("D499: several lands sound one after another, 0.5 seconds apart, and each land once", () => {
  const all = plain(laid({ finished: [{ land: "R", size: 2 }, { land: "L", size: 2 }, { land: "R", size: 4 }, { land: "C", size: 2 }, { land: "C", size: 6 }] }));
  same(all.map(({ name }) => name), ["lay", "road", "lake", "bigcity"]);
  same(all.map(({ wait }) => wait), [0, 0.5, 1, 1.5]);
});

test("D490: the coin and the end of the game", () => {
  same(names(laid({ newest: { row: 0, column: 1, crossing: {} } })), ["lay", "coin"]);
  same(names(laid({ over: true })), ["lay", "end"]);
  const waits = plain(laid({ over: true, finished: [{ land: "L", size: 2 }, { land: "R", size: 2 }] }));
  assert.ok(waits.at(-1).name === "end" && waits.at(-1).wait > 1.5, "the song comes after the lands");
});

// Plays one round picture from the time before it opens, and gives what one hears and how many seconds after it opened.
function heardIn(kind, { isKnown = false, waitsFor = 0, closesAt = Infinity } = {}) {
  const game = gameWith(["PPPP"], "PPPP", true), scene = new Scene(null), all = [];
  let age = 0;
  scene.page = Object.assign(pageWith(game), { signs: { prizesFrom: () => [], showAfterScene() {} }, flights: { flyPrizes: () => 0 }, sounds: { play: (name) => all.push([name, Math.round(age * 10) / 10]) } });
  Object.defineProperty(scene.page, "waitsForAge", { get: () => waitsFor > 0 });
  Object.assign(scene, { draw() {}, stop() { scene.playing = null; } });
  if (isKnown) scene.known.add(kind);
  scene.add(kind, { row: 0, column: 0 }, 1);
  for (let i = 0; i < 400 && scene.playing; i++) {
    waitsFor -= 0.05;
    scene.grow(0.05);
    age = scene.playing?.age ?? 0;
    if (age >= closesAt) scene.close();
  }
  return all;
}
const near = (heard, expected) => {
  same(heard.map(([name]) => name), expected.map(([name]) => name));
  heard.forEach(([name, time], i) => assert.ok(Math.abs(time - expected[i][1]) < 0.2, `${name} at ${time}`));
};

test("D1033: every creature is heard while its picture is open, and Talos stamps, and his rock falls into the sea", () => {
  near(heardIn("talos"), [["stomps", 0.1], ["rock", 3.2]]);
  for (const [kind, name] of [["out", "minotaur"], ["scylla", "scylla"], ["medusa", "medusa"], ["comes", "circe"]]) same(heardIn(kind).map(([one]) => one), [name]);
  for (const kind of ["meets", "nymph", "girl"]) assert.equal(heardIn(kind).at(-1)[0], "calmed", kind);
  near(heardIn("sleeper"), [["pull", 1.5], ["colossus", 2.3]]);
});

test("D1033: the noise waits when the welcome to a new age holds the picture back", () => {
  near(heardIn("talos", { waitsFor: 9 }), [["stomps", 0.1], ["rock", 3.2]]);
});

test("D1033: a picture that somebody closes says nothing more, and a short one is heard too", () => {
  near(heardIn("talos", { closesAt: 1 }), [["stomps", 0.1]]);
  near(heardIn("out", { isKnown: true }), [["minotaur", 0.6]]);
});

test("D1045: Circe has a recording of her own, which begins when her wand sparkles, and the oracle keeps its sound", () => {
  near(heardIn("comes"), [["circe", 1.9]]);
  assert.match(read("Scene").comes.toString(), /burst\([^)]*age - 1\.9/);
  const { circe, oracle } = read("SOUND");
  same([circe.tape, oracle.tape], ["circe", "gift"]);
  assert.match(scripts.find(({ attributes }) => /id="recordings"/.test(attributes)).code, /^  circe: "[A-Za-z0-9+/=]{10000,25000}"/m);
});

test("D1046: one hears each hammer blow of Hephaestus when it lands, although the silence before a recording is left out", async () => {
  const { fire } = read("SOUND"), blows = plain(read("BLOWS")), log = studio(), speaker = await ready();
  assert.equal(fire.tape, "fire");
  // His recording has blows at 1.01, 2.05 and 3.12 seconds. It begins with the first one, and the second one is heard again over the fire.
  same(fire.parts.map(({ at }) => at * 1000), blows.slice(0, 2));
  assert.ok(Math.abs(2.05 - 1.01 - (blows[1] - blows[0]) / 1000) < 0.03 && Math.abs(3.12 - 1.01 - (blows[2] - blows[0]) / 1000) < 0.03);
  await speaker.play(fire);
  same(log.started.map(({ at }) => at), [1, 2.05]);
  same(log.stopped, [2.05 + fire.parts[1].lasts], "only the blow, not the whole recording again");
});

test("D1047: the feet of Talos are heard when they come down", async () => {
  const { stomps } = read("SOUND"), log = studio(), speaker = await ready();
  await speaker.play(stomps);
  same(log.started.map(({ at }) => at * 1000), [read("STAMP").at[0]]);
});

test("D1034: the map itself is silent about who comes and who is turned back, so that nothing is heard twice", () => {
  const before = Sounds.snapshot(gameWith(["PPPP"], "PPPP", true));
  same(names(Sounds.heardBetween(before, { ...before, out: "talos", beast: true, turned: 1, princesses: 1 })), []);
});

// ---------- The cicadas and the owl.

test("D493: the cicadas begin after sunrise, are loudest at noon, fade towards sunset and are silent at night", () => {
  for (const hour of [0, 0.1, 0.22, 0.8, 0.9, 1]) assert.equal(Sounds.strengthAt(hour, "cicadas"), 0, `hour ${hour}`);
  const day = Array.from({ length: 57 }, (_, i) => Sounds.strengthAt(0.23 + i / 100, "cicadas"));
  const top = day.indexOf(Math.max(...day));
  assert.ok(Math.abs(0.23 + top / 100 - 0.51) < 0.02 && Math.max(...day) > 0.99);
  assert.ok(day.every((one, i) => i === 0 || (i <= top ? one > day[i - 1] : one < day[i - 1])), "up, and then only down");
  assert.ok(day.every((one, i) => i === 0 || Math.abs(one - day[i - 1]) < 0.06), "never a jump");
  assert.equal(Sounds.strengthAt(3.5, "cicadas"), Sounds.strengthAt(0.5, "cicadas"), "every day is the same");
});

test("D543: the crickets begin at dusk, sing over midnight, end after dawn and are silent by day", () => {
  const at = (hour) => Sounds.strengthAt(hour, "crickets");
  same([0.22, 0.3, 0.5, 0.7, 0.8].map(at), [0, 0, 0, 0, 0]);
  same([0.95, 1, 1.05, 2].map(at), [1, 1, 1, 1], "loudest around midnight");
  const night = Array.from({ length: 43 }, (_, i) => at(0.8 + i / 100));
  assert.ok(night.every((one, i) => i === 0 || Math.abs(one - night[i - 1]) < 0.12), "never a jump, also not at midnight");
  assert.ok(night.slice(1, -1).every((one) => one > 0));
});

test("D493: the sky tells the cicadas how late it is, and the owl calls only at night", async () => {
  const told = [];
  const page = pageWith(new Game());
  page.sounds = { follow: (hour) => told.push(hour), listen() {} };
  Object.assign(screen.elements, { sun: { style: { setProperty() {} } }, moon: { style: { setProperty() {} } } });
  page.view.freePart = () => ({ left: 0, top: 0, width: 900, height: 700 });
  page.sky.paintSky = () => {};
  page.sky.hour = 1.5;
  page.sky.showSky();
  same(told, [1.5]);
  same([0, 0.05, 0.11, 0.13, 0.5, 0.87, 0.89, 1.99, 2.5].map((hour) => Sounds.isNight(hour)), [true, true, true, false, false, false, true, true, false]);
});

test("D493: the owl waits 10 to 25 seconds, calls again and again, and stops at dawn", () => {
  const played = [], waits = [];
  const sounds = new Sounds({ play: ({ tape }) => played.push(tape), sing() {} });
  sounds.later = (action, time) => { waits.push(time); sounds.next = action; return 1; };
  sounds.follow(0.95);
  assert.equal(waits.length, 0, "nobody has touched the game yet");
  sounds.isAwake = true;
  sounds.follow(0.95);
  sounds.follow(0.97);
  assert.equal(waits.length, 1, "one owl");
  for (let i = 0; i < 40; i++) sounds.next();
  assert.ok(played.length === 40 && played.every((tape) => tape === "owl"));
  assert.ok(waits.every((time) => time >= 10 && time <= 25));
  sounds.follow(1.3);
  sounds.next();
  assert.equal(played.length, 40, "a call that was already on its way at dawn");
});

// ---------- How it is played. A stand-in for the sound of the browser: it only writes down what happens.

function studio({ fails = false, state = "suspended" } = {}) {
  const log = { contexts: [], started: [], stopped: [], gliding: [], offline: 0, decoded: 0, freed: 0 };
  const value = (name) => ({
    value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {},
    setTargetAtTime: (goal, _, calm) => log.gliding.push({ name, goal, calm }),
  });
  class Context {
    constructor() {
      if (fails) throw new Error("no sound here");
      Object.assign(this, { state, currentTime: 0, sampleRate: 24000, destination: {} });
      log.contexts.push(this);
    }
    node(more = {}) { return { connect: (next) => next, disconnect() { log.freed++; }, ...more }; }
    createGain() { return this.node({ gain: value("gain") }); }
    createBiquadFilter() { return this.node({ frequency: value(), gain: value(), Q: value() }); }
    createDynamicsCompressor() { return this.node({ threshold: value(), ratio: value(), attack: value(), release: value(), knee: value() }); }
    createConvolver() { return this.node(); }
    createBuffer(_, length) { return { getChannelData: () => new Float32Array(length) }; }
    createBufferSource() {
      const source = this.node({ playbackRate: value("speed"), stop: (at) => log.stopped.push(at) });
      source.start = (at, from) => { if (this === log.contexts.at(-1)) log.started.push({ at, from, source, context: this }); };
      return source;
    }
    async decodeAudioData(bytes) { return { bytes: bytes.byteLength, duration: 1 }; }
    async resume() { this.state = "running"; }
    async suspend() { this.state = "suspended"; }
    async close() { this.state = "closed"; }
  }
  // What needs no touch: it reads the recordings and calculates.
  class Offline extends Context {
    constructor(channels, length, sampleRate) { super(); log.contexts.pop(); log.offline++; Object.assign(this, { length, sampleRate }); }
    async decodeAudioData(bytes) { log.decoded++; return { bytes: bytes.byteLength, duration: 1, sampleRate: 1000, getChannelData: () => [...Array(50).fill(0.001), 0.5, 0] }; }
    async startRendering() { return { made: true, sampleRate: 1000, getChannelData: () => [0.5], length: this.length, duration: this.length / this.sampleRate }; }
  }
  Object.assign(screen, { AudioContext: Context, OfflineAudioContext: Offline });
  return log;
}
// The clock of the page, set by the test.
function clock(now) {
  const real = performance.now;
  performance.now = now;
  return () => { performance.now = real; };
}
const ready = async () => { const speaker = new Speaker(); speaker.wake(); await soon(5); return speaker; };

test("D497: before the first touch nothing plays, then every touch wakes the sound if the device has stopped it", async () => {
  const log = studio();
  const sounds = new Sounds(new Speaker());
  sounds.play("lay");
  await soon(5);
  same([log.contexts.length, log.started.length], [0, 0]);
  sounds.wake();
  await soon(5);
  sounds.play("lay");
  await soon(5);
  const [context] = log.contexts;
  assert.ok(context.state === "running" && log.started.length > 0);
  context.state = "interrupted"; // so an iPad calls it after its screen was locked
  sounds.wake();
  assert.equal(context.state, "running");
  assert.equal(log.contexts.length, 1);
});

test("D497: a sound that runs at once, as in Chrome after a touch, plays too", async () => {
  const log = studio({ state: "running" }), sounds = new Sounds(new Speaker());
  const said = [];
  screen.console.error = (...words) => said.push(words);
  for (const _ of [1, 2]) {
    sounds.wake();
    sounds.wake();
    const before = log.started.length;
    sounds.play("lay");
    await soon(5);
    assert.ok(log.started.some(({ source }, i) => i >= before && !source.loop));
    sounds.setOn(false);
    sounds.setOn(true);
  }
  assert.equal(said.length, 0);
});

test("D497, D541: out of sight the game is silent, and in sight it begins with a new sound", async () => {
  const log = studio(), sounds = new Sounds(new Speaker());
  sounds.wake();
  sounds.follow(0.5);
  await soon(5);
  sounds.setSeen(false);
  assert.equal(log.contexts[0].state, "closed");
  const before = log.started.length;
  sounds.play("lay");
  await soon(5);
  assert.equal(log.started.length, before, "nothing waits to be heard later");
  sounds.setSeen(true);
  await soon(5);
  same(log.contexts.map(({ state }) => state), ["closed", "running"]);
  assert.ok(log.started.at(-1).source.loop && log.started.length === before + 1, "the cicadas sing again");
  sounds.play("lay");
  await soon(5);
  assert.equal(log.started.length, before + 2);
});

test("D541: a sound that says it runs but stands still is started anew by a touch, and a good one is left alone", async () => {
  const log = studio(), speaker = new Speaker();
  let now = 1000;
  const restore = clock(() => now);
  const touch = (later, moves) => { now += later; log.contexts.at(-1).currentTime += moves; speaker.wake(); };
  speaker.wake();
  await soon(5);
  touch(100, 0.1);
  touch(2000, 2);
  touch(100, 0);
  touch(2000, 2);
  assert.equal(log.contexts.length, 1, "two events of one touch are no fault");
  touch(2000, 0);
  same(log.contexts.map(({ state }) => state), ["closed", "running"]);
  restore();
});

test("D541: the game asks to be played like a film, and gives that back when it is silent", async () => {
  studio();
  screen.navigator = { audioSession: { type: "auto" } };
  const sounds = new Sounds(new Speaker());
  assert.equal(sounds.speaker.state, "waits for a touch");
  sounds.wake();
  await soon(5);
  same([screen.navigator.audioSession.type, sounds.speaker.state], ["playback", "plays, also in silent mode"]);
  sounds.setOn(false);
  assert.equal(screen.navigator.audioSession.type, "auto");
  screen.navigator = { audioSession: { set type(_) { throw new Error("not allowed"); } } };
  screen.console.error = () => {};
  sounds.setOn(true);
  await soon(5);
  assert.match(sounds.speaker.state, /^plays/, "a browser that refuses still plays");
  screen.navigator = undefined;
});

test("D541: a sound that failed once is tried again at the next touch", async () => {
  screen.console.error = () => {};
  studio({ fails: true });
  const speaker = new Speaker();
  speaker.wake();
  assert.equal(speaker.state, "this browser has none");
  studio();
  speaker.wake();
  await soon(5);
  assert.match(speaker.state, /^plays/);
});

test("D496: switched off, everything is silent at once, also what has begun, and a touch does not bring it back", async () => {
  const log = studio(), sounds = new Sounds(new Speaker());
  sounds.wake();
  await soon(5);
  sounds.play("lake");
  await soon(5);
  sounds.setOn(false);
  assert.equal(log.contexts[0].state, "closed");
  const before = log.started.length;
  sounds.wake();
  sounds.play("lay");
  sounds.follow(0.5);
  await soon(5);
  same([log.contexts.length, log.started.length], [1, before]);
  sounds.setOn(true);
  await soon(5);
  sounds.play("lay");
  await soon(5);
  assert.ok(log.contexts.length === 2 && log.started.length > before);
});

test("D498: a browser without sound, and one whose sound fails, play the game in silence and say why", async () => {
  Object.assign(screen, { AudioContext: undefined, OfflineAudioContext: undefined });
  const silent = new Sounds(new Speaker());
  assert.doesNotThrow(() => { silent.wake(); silent.play("lay"); silent.follow(0.5); silent.setOn(false); silent.setOn(true); });
  const said = [];
  screen.console.error = (...words) => said.push(words);
  studio({ fails: true });
  const broken = new Sounds(new Speaker());
  assert.doesNotThrow(() => { broken.wake(); broken.play("lay"); broken.follow(0.5); });
  await soon(5);
  assert.ok(said.length > 0);
  const log = studio();
  const half = await ready();
  log.contexts[0].createBufferSource = () => { throw new Error("a fault"); };
  const before = said.length;
  half.play({ tape: "tile", level: 1 });
  await soon(5);
  assert.equal(said.length, before + 1);
});

test("D498: the game goes on when listening fails", () => {
  const said = [];
  screen.console.error = (...words) => said.push(words);
  const sounds = new Sounds(new Speaker());
  assert.doesNotThrow(() => sounds.listen({ get board() { throw new Error("a fault"); } }));
  assert.equal(said.length, 1);
});

test("D490, D546: every sound can be played, and each comes from a recording", async () => {
  const log = studio(), speaker = await ready();
  const sounds = new Sounds(speaker);
  const all = ["take", "turn", "lay", "coin", "lake", "mountains", "grove", "city", "bigcity", "road", "labyrinth", "bell", "owl", "build", "gift", "oracle", "age", "minotaur", "scylla", "medusa", "calmed", "start", "end", "cannon", "splat", "wings", "falling", "sea", "cling", "glory", "boar", "avalanche", "elephant", "colossus", "stomps"];
  for (const name of all) {
    const before = log.started.length;
    sounds.play(name);
    await soon();
    assert.ok(log.started.length > before, name);
  }
});

test("D493: a recording is each time up to 4% higher or lower", async () => {
  const log = studio(), speaker = await ready();
  for (let i = 0; i < 60; i++) speaker.play({ tape: "tile", level: 1 });
  await soon(5);
  const speeds = log.started.filter(({ source }) => !source.loop).map(({ source }) => source.playbackRate.value);
  assert.ok(speeds.length === 60 && speeds.every((speed) => speed >= 0.96 && speed <= 1.04) && new Set(speeds).size > 10);
});

test("D493: the loudness of the cicadas glides to the hour, and is not said again while it stays the same", async () => {
  const log = studio(), sounds = new Sounds(new Speaker());
  sounds.wake();
  await soon(5);
  assert.equal(log.started.length, 0, "before the first hour nothing plays");
  sounds.follow(0.5);
  await soon(5);
  sounds.follow(0.5);
  sounds.follow(0.5001);
  const now = log.gliding;
  assert.equal(now.length, 1);
  assert.ok(now[0].goal > 0 && now[0].calm >= 1);
  sounds.follow(0.95);
  assert.equal(log.gliding.at(-1).goal, 0);
  sounds.follow(1.5);
  sounds.begin(new Game());
  clearTimeout(sounds.owl);
});

test("D493: the song of the cicadas goes round inside its recording", async () => {
  const log = studio();
  const speaker = await ready();
  speaker.sing("cicadas", 1);
  await soon(5);
  const { source, from } = log.started.find(({ source: one }) => one.loop);
  assert.ok(Math.abs(source.loopEnd - source.loopStart - 8.86) < 0.001);
  assert.ok(source.loopStart > 0.1 && from === source.loopStart, "the silence that MP3 adds is never heard");
});

test("D528: the sounds are read and calculated before anybody touches the game, once", async () => {
  const log = studio(), sounds = new Sounds(new Speaker());
  sounds.prepare();
  await soon(5);
  same([log.contexts.length, log.decoded], [0, 54]);
  const { offline } = log;
  sounds.wake();
  await soon(5);
  sounds.play("lay");
  sounds.play("age");
  await soon(5);
  sounds.play("coin");
  await soon(5);
  assert.ok(Math.abs(log.started.pop().from - 0.047) < 0.001, "the silence before it is left out");
  same([log.decoded, log.offline, log.contexts.length], [54, offline, 1], "nothing is calculated any more while one plays");
  same(log.started.map(({ source }) => Boolean(source.buffer.made)), [true, false], "a fuller tile, and the song as it was recorded");
  const off = new Sounds(new Speaker());
  off.isOn = false;
  off.prepare();
  assert.equal(log.decoded, 54, "who has switched them off needs none");
});

test("D528: a sound waits only for its own recording", async () => {
  const log = studio(), speaker = new Speaker();
  speaker.prepare();
  speaker.tapes.lake = new Promise(() => {}); // it never comes
  speaker.wake();
  await soon(5);
  speaker.play({ tape: "coin", level: 1 });
  speaker.play({ tape: "lake", level: 1 });
  await soon(5);
  assert.equal(log.started.length, 1);
});

test("D529: when a sound is over nothing of it stays, and the cicadas stop at night", async () => {
  const log = studio(), speaker = await ready();
  speaker.play({ tape: "coin", level: 1 });
  await soon(5);
  const before = log.freed;
  log.started[0].source.onended();
  assert.equal(log.freed, before + 1);
  speaker.sing("cicadas", 1);
  await soon(5);
  let stopped = 0;
  speaker.songs.cicadas.source.stop = () => { stopped++; };
  speaker.sing("cicadas", 0);
  same([stopped, speaker.songs], [1, {}]);
});

test("D529: the cicadas and the crickets each get at most 80 orders in a day, and one when the game begins", () => {
  const orders = { cicadas: 0, crickets: 0 };
  const sounds = new Sounds({ play() {}, sing: (name) => { orders[name]++; } });
  for (let i = 0; i <= 4000; i++) sounds.follow(i / 4000);
  for (const [name, count] of Object.entries(orders)) assert.ok(count > 40 && count <= 81, `${name} ${count}`);
});

test("D980: the stadium is one of 54 recordings, which have at most 1450 KB together", () => {
  const { code } = scripts.find(({ attributes }) => /id="recordings"/.test(attributes));
  assert.match(code, /^  stadium: "/m);
  assert.equal(code.match(/^\s+\w+: "[A-Za-z0-9+/=]+",$/gm).length, 54);
  assert.ok(code.length < 1_450_000);
});

test("D494: the recordings stand in a script of their own, and are not more than 1450 KB", () => {
  const { code } = scripts.find(({ attributes }) => /id="recordings"/.test(attributes));
  const tapes = [...code.matchAll(/^\s+(\w+): "([A-Za-z0-9+/=]+)",$/gm)];
  assert.equal(tapes.length, 54);
  assert.ok(code.length < 1_450_000, `${code.length} signs`);
  for (const [, name, text] of tapes) {
    const bytes = Buffer.from(text, "base64");
    assert.ok(bytes.subarray(0, 3).toString() === "ID3" || bytes[0] === 0xff, `${name} is an MP3`);
    assert.ok(bytes.length > 1000);
  }
  assert.equal(scripts.at(-1).code.match(/[A-Za-z0-9+/]{2000}/), null, "none is in the script of the page");
});

test("D1028: the burner is a recording of its own, and the twinkle four soft notes of the lyre that rise, silent when the sounds are off", () => {
  const { code } = scripts.find(({ attributes }) => /id="recordings"/.test(attributes));
  assert.match(code, /^  burner: "[A-Za-z0-9+/=]{10000,20000}"/m);
  const phrases = [], speaker = { playNotes: async (notes) => { phrases.push(notes); } };
  const sounds = new Sounds(speaker);
  sounds.twinkle();
  sounds.isOn = false;
  sounds.twinkle();
  assert.equal(phrases.length, 1);
  assert.equal(phrases[0].length, 4);
  phrases[0].forEach(({ pitch, loud, at }, i) => {
    assert.ok([2, 4, 7, 9, 0].includes(pitch % 12), "a note of the song");
    assert.ok(loud < 2);
    if (i > 0) assert.ok(loud < phrases[0][i - 1].loud && pitch > phrases[0][i - 1].pitch && at > phrases[0][i - 1].at);
  });
});

// ---------- The switch in the menu.

test("D495: the box is on until somebody switches it off, and the device remembers it", () => {
  const saved = {};
  screen.storage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => { saved[key] = String(value); } };
  const asked = [];
  const controls = controlsOf({ sounds: { setOn: (on) => asked.push(on), play() {}, speaker: {} } });
  assert.equal(controls.wantsSounds(), true);
  controls.switchSounds(false);
  assert.equal(controls.wantsSounds(), false);
  controls.switchSounds(true);
  assert.equal(controls.wantsSounds(), true);
  same(asked, [false, true]);
  screen.storage = () => { throw new Error("The operation is insecure."); };
  assert.equal(controls.wantsSounds(), true);
  assert.doesNotThrow(() => controls.switchSounds(false));
  screen.storage = null;
  assert.match(html, /id="animals"> Animals move<\/label>\s*<label><input type="checkbox" id="sounds"> Sounds<\/label>/);
});

test("D542: a game begins with the song, and it may come late because the device is busy then", async () => {
  const played = [], started = [];
  screen.elements = { civ: { checked: false }, players: { close() {} }, pile: { focus() {} } };
  const controls = controlsOf({ start: () => started.push(played.length), sounds: { play: (name) => played.push(name) } });
  controls.newGame(2);
  same([played, started], [["start"], [0]], "after the new game has begun");
  screen.elements = {};
  const log = studio(), speaker = new Speaker(), sounds = new Sounds(speaker);
  sounds.wake();
  let now = 0;
  const restore = clock(() => now);
  sounds.play("start");
  sounds.play("lay");
  now = 2500;
  await soon(5);
  restore();
  assert.equal(log.started.length, 1, "the tile would come too late, the song not");
});

test("D545: only one song plays at a time", async () => {
  const log = studio(), speaker = await ready(), sounds = new Sounds(speaker);
  sounds.play("start");
  await soon(5);
  let stopped = 0;
  Object.assign(log.started[0].source, { context: log.contexts[0], stop: () => { stopped++; } });
  sounds.play("end");
  await soon(5);
  same([stopped, log.started.length], [1, 2]);
  sounds.play("coin");
  await soon(5);
  same([stopped, log.started.length], [1, 3], "another sound does not stop it");
});

test("D546: beginning, new age and end are three pieces of one song, never higher or lower", async () => {
  const log = studio(), speaker = await ready(), sounds = new Sounds(speaker);
  const pieces = new Set();
  for (const name of ["start", "age", "end"]) {
    sounds.play(name);
    await soon(5);
    const { source } = log.started.at(-1);
    pieces.add(source.buffer);
    assert.equal(source.playbackRate.value, 1, name);
    source.stop = () => {};
  }
  assert.equal(pieces.size, 3);
});

test("D547: a gift for Athena is only a hammer and a chisel, shorter than a second, the oracle keeps the lyre, and the song of a new age comes after it", async () => {
  const log = studio(), sounds = new Sounds(await ready());
  for (const name of ["gift", "oracle"]) {
    sounds.play(name);
    await soon(5);
  }
  assert.notEqual(log.started[0].source.buffer, log.started[1].source.buffer);
  const page = scripts.at(-1).code;
  const bytes = Buffer.from(html.match(/\n  offering: "([^"]+)"/)[1], "base64").length;
  assert.ok((bytes * 8) / 40000 < 1.1, "at 40 kbit a second, with its silent first frames");
  assert.match(page.match(/class Wonders[\s\S]*?\n}\n/)[0], /sounds\.play\("oracle"\)/);
  assert.match(page.match(/class Welcome[\s\S]*?\n}\n/)[0], /sounds\.play\("age"\)/);
});

// ---------- The goats.

const mapOf = (first, ...cards) => {
  const board = new Board(new Card(first));
  for (const [row, column, edges, player = 1] of cards) board.put(new Card(edges), row, column, player);
  return board;
};
const goatsOn = (board) => {
  const game = new Game();
  game.board = board;
  const page = pageWith(game);
  return { page, goats: page.life.whoLives().animals.filter(({ kind }) => kind === "goat") };
};

test("D506: two goats graze on finished mountains, three on big ones, and none on open ones", () => {
  same(goatsOn(mapOf("PMPP")).goats.length, 0);
  same(goatsOn(mapOf("PMPP", [0, 1, "PPPM"])).goats.length, 2);
  same(goatsOn(mapOf("PMPP", [0, 1, "PMPM"], [0, 2, "PPPM"])).goats.length, 2);
  same(goatsOn(mapOf("PMPP", [0, 1, "PMPM"], [0, 2, "PMPM"], [0, 3, "PMPM"], [0, 4, "PPPM"])).goats.length, 3);
  same(goatsOn(mapOf("PLPP", [0, 1, "PPPL"])).goats.length, 0, "not in a lake");
});

test("D506: each goat stands on another card, inside the mountains, always at the same place, and not all look the same", () => {
  const board = mapOf("PMPP", [0, 1, "PMMM"], [0, 2, "PPMM"], [1, 1, "MMPP"], [1, 2, "MPPM"]);
  const { page, goats } = goatsOn(board);
  assert.equal(goats.length, 3);
  const squares = goats.map(({ left, top }) => [Math.floor(left / 100), Math.floor(top / 100)].join());
  assert.equal(new Set(squares).size, 3);
  for (const { left, top } of goats) {
    const { card, row, column } = board.at(Math.floor(top / 100), Math.floor(left / 100));
    const { area } = Painter.landShape(card, "M", page.painter.seedOf(card));
    assert.ok(Rooms.isInside(area, [left - column * 100, top - row * 100]), `${left},${top}`);
  }
  same(page.life.whoLives().animals.filter(({ kind }) => kind === "goat").map(({ left, top }) => [left, top]), plain(goats.map(({ left, top }) => [left, top])));
  assert.ok(new Set(goats.map(({ picture }) => picture.replace(/translate\([^)]*\)/, ""))).size > 1);
});

test("D506: the points and the rules do not know the goats", () => {
  const board = mapOf("PMPP", [0, 1, "PPPM"]), before = plain(board.cards);
  goatsOn(board);
  same(board.cards, before);
  assert.equal(Landscape.finishedAt(board, 0, 0).length, 1);
});

// A finger on finished mountains.
function touched() {
  const { page } = goatsOn(mapOf("PMPP", [0, 1, "PPPM"]));
  const played = [], heard = []; // "heard" is what any mountains say, also open ones
  page.sounds = { play: (name) => played.push(name), once: (name) => heard.push(name) };
  page.view.onMap = () => ({ x: 70, y: 50 });
  const ground = { dataset: { land: "M" }, querySelectorAll: () => [] };
  const target = { closest: (selector) => (selector === ".card" ? {} : selector === "[data-land]" ? ground : null) };
  page.life.living = page.life.whoLives().animals;
  return { page, played, heard, tap: () => page.life.touch(target, 0, 0) };
}

test("D1016: a touched city crows, and all its houses hop once, one tile after the other from the finger on, but none of stone", () => {
  const { page } = goatsOn(mapOf("PCPP", [0, 1, "PCPC"], [0, 2, "PPPC"], [0, 4, "PCPP"])), heard = [];
  page.sounds = { play() {}, once: (name) => heard.push(name) };
  page.view.onMap = () => ({ x: 90, y: 50 });
  const { cards } = page.game.board;
  const houses = cards.map(() => ({ highest: 0, getAttribute: () => null, setAttribute(name, value) { const high = -Number(value.match(/,(-?[\d.e-]+)\)/)[1]); if (high > 1 && !this.from) this.from = page.life.touched.age; this.highest = Math.max(this.highest, high); }, removeAttribute() { this.isStill = true; } }));
  page.life.housesOn = (placed) => [houses[cards.indexOf(placed)]];
  const isGrey = page.painter.isGrey;
  const tap = () => page.life.touch({ closest: (selector) => (selector === ".card" ? {} : { dataset: { land: "C" }, querySelectorAll: () => [] }) }, 0, 0);
  const play = () => { for (let i = 0; i < 40; i++) { page.life.touched.age += 0.05; page.life.shakeThings(); } page.life.calmDown(); };
  tap();
  same(heard, ["roosters"]);
  play();
  assert.ok(houses.slice(0, 3).every(({ highest, isStill }) => highest > 5 && isStill));
  assert.ok(houses[0].from < houses[1].from && houses[1].from < houses[2].from);
  assert.equal(houses[3].highest, 0, "another city stays still");
  for (const house of houses) house.highest = 0;
  page.painter.isGrey = (placed) => placed === cards[1];
  tap();
  play();
  same(houses.map(({ highest }) => highest > 0), [true, false, true, false]);
  page.painter.isGrey = isGrey;
  heard.length = 0;
  page.life.touch({ closest: (selector) => (selector === ".card" ? {} : { dataset: { land: "C" } }) }, 0, 0, true);
  same(heard, [], "its theatre has answered already");
});

test("D1017: one rooster crows, and others answer, higher and lower: three in a small city and five in a big one", async () => {
  const SOUND = read("SOUND");
  assert.equal(SOUND.roosters.tape, "rooster");
  same([SOUND.roosters, SOUND.manyroosters].map(({ parts }) => parts.length), [3, 5]);
  const log = studio(), speaker = await ready(), before = log.started.length;
  await speaker.play(SOUND.roosters);
  await soon(5);
  const crows = log.started.slice(before);
  assert.equal(crows.length, 3);
  assert.ok(crows.every(({ at }, i) => i === 0 || at > crows[i - 1].at), "one after the other");
  assert.equal(new Set(crows.map(({ source }) => source.playbackRate.value.toFixed(1))).size > 1, true, "not the same bird");
  assert.ok(speaker.isPlaying(SOUND.roosters), "another poke waits for the last one");
  const heard = [];
  for (const count of [2, 4]) {
    const { page } = goatsOn(mapOf("PCPP", ...Array.from({ length: count - 1 }, (_, i) => [0, i + 1, i === count - 2 ? "PPPC" : "PCPC"])));
    page.sounds = { play() {}, once: (name) => heard.push(name) };
    page.view.onMap = () => ({ x: 90, y: 50 });
    page.life.housesOn = () => [];
    page.life.touch({ closest: (selector) => (selector === ".card" ? {} : { dataset: { land: "C" } }) }, 0, 0);
  }
  same(heard, ["roosters", "manyroosters"]);
});

test("D507: a touch rings the bells once, and again only after 3 seconds", () => {
  const { page, played, tap } = touched();
  tap();
  tap();
  same(played, ["mountains"]);
  for (let i = 0; i < 40; i++) page.life.step(0.1);
  tap();
  same(played, ["mountains", "mountains"]);
});

test("D507: open mountains have no bells, and a touch on a lake is silent", () => {
  const { page, played, tap } = touched();
  page.life.living = page.life.living.filter(({ kind }) => kind !== "goat");
  tap();
  same(played, []);
});

test("D507: a touched goat looks up, hops and rings, and then grazes again", () => {
  const { page } = touched();
  const goat = page.life.living.find(({ kind }) => kind === "goat");
  const placeOf = (time, touch) => {
    const places = {};
    const part = (name) => ({ getAttribute: () => null, setAttribute: (_, value) => { places[name] = value; } });
    page.life.poseOf(goat)({ querySelector: (selector) => part(selector) }, time, touch, 1, { age: 0, glad: 0 });
    return places;
  };
  const turnOf = ({ ".head": head }) => Number(head.match(/rotate\((-?[\d.]+)/)[1]);
  const grazes = Array.from({ length: 80 }, (_, i) => turnOf(placeOf(i / 10, null)));
  assert.ok(Math.max(...grazes) > 50 && Math.min(...grazes) < 5, "down to the grass, and up again");
  const rings = Array.from({ length: 20 }, (_, i) => placeOf(5, { age: 0.3 + i / 10 }));
  assert.ok(rings.every((places) => Math.abs(turnOf(places)) < 20), "it looks up");
  assert.ok(new Set(rings.map((places) => places[".body"])).size > 5, "it hops");
});

// ---------- The small wishes.

test("D504: the line of a building place is not drawn around the plate of a player", () => {
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const rules = [...css.matchAll(/^\s*([^{}@\n]*\.plate)\s*\{[^}]*stroke/gm)].map(([, selector]) => selector.trim());
  assert.ok(rules.length > 0);
  for (const selector of rules) assert.match(selector, /svg|choice/, selector);
});

test("D646: when a grove is finished the cicadas swell softly: a third of what it was until step 42", () => {
  const { read, Speaker } = loadPage(), { grove } = read("SOUND"), heard = [];
  assert.equal(grove.swells, true);
  const source = { stop() {} }, out = { gain: { setValueAtTime() {}, linearRampToValueAtTime: (level) => heard.push(level) } };
  Speaker.goRound = () => source;
  Speaker.swell({}, {}, out, 0, grove.level);
  assert.ok(Math.abs(Math.max(...heard) - 0.28) < 0.001, `${Math.max(...heard)}`);
  assert.ok(Math.max(...heard) > 2 * read("INSECTS").cicadas.loud, "one still hears them over the cicadas of the day");
});

test("D1070: when the rock of Talos hits a building, one hears the recording of the crash, and at a ship the splash", () => {
  const now = { hand: null, turns: 0, newest: null, finished: [], eaten: 0, pulled: 0, thrown: 0, over: false };
  const heard = (rock) => Sounds.heardBetween(now, { ...now, thrown: 1, rock });
  const lands = (read("TALOS_MARCHES") / 1000) + read("ROCK_FLIES");
  same([heard({ site: {} }), heard({ kind: "ship" })], [[{ name: "crash", wait: lands }], [{ name: "rock", wait: lands }]]);
});

test("D1071: Talos marches with one metal step for each tile, softer than in his picture, and silent when the sounds are off", () => {
  const played = [], sounds = new Sounds({ play: (sound) => played.push(sound) });
  sounds.march([0.85, 1.7]);
  const [{ tape, level, parts }] = played;
  same([tape, parts.map(({ at }) => at)], ["stomps", [0.85, 1.7]]);
  assert.ok(level < read("SOUND").stomps.level / 2);
  sounds.isOn = false;
  sounds.march([1]);
  assert.equal(played.length, 1);
});

test("D1072: a tap on a lake or on the ferryman's river splashes at once, but not when a building or a ship there has answered", () => {
  const { Life } = loadPage(), heard = [];
  const placed = { row: 0, column: 0 };
  const touch = (land, hasAnswered = false) => {
    const life = Object.assign(Object.create(Life.prototype), {
      page: { game: {}, moving: true, wonders: { tap: () => false }, sounds: { once: (name) => heard.push(name) } },
      view: { onMap: () => ({ x: 50, y: 50 }), cardAt: () => placed }, painter: { isGrey: () => false },
      living: [], effects: [], lightUp: () => false, calmDown() {}, fleeFrom() {}, hopsFrom: () => [], cityAt: () => ({ size: 2 }) });
    const ground = { dataset: { land }, querySelectorAll: () => [] };
    life.touch({ closest: (what) => (what === ".card" ? {} : ground) }, 0, 0, hasAnswered);
    return heard.splice(0);
  };
  same([touch("L"), touch("L", true), touch("M"), touch("C"), touch("P")], [["splash"], [], ["avalanche"], ["roosters"], []]);
  const { splash, fish } = read("SOUND");
  assert.equal(splash.tape, fish.tape, "a recording that the game has already");
  assert.equal(splash.parts, undefined, "it begins with the tap, like the drops");
  assert.match(read("Painter").channel({ ferry: 0, edges: "PPPP" }, 1).water, /^<g data-land="L">/, "his river is water like a lake");
});
