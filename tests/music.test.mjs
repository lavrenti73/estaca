// The music behind the cicadas: what the game makes up, when it plays, and the strings of the Persian fleet.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, scripts } from "./load.mjs";

const { Armada, Composer, Musician, Sounds, Speaker, controlsOf, screen } = loadPage();
const code = scripts.at(-1).code;
const same = (actual, expected, why) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected, why);
const MOODS = ["drops", "tune", "wind"];
const FIVE_TONES = [0, 2, 4, 7, 9]; // C, D, E, G and A
// Chance that is the same in every run.
function luck(seed) {
  let now = seed;
  return () => (now = (now * 16807) % 2147483647) / 2147483647;
}
const phrases = (mood, isNight, count = 600) => { const composer = new Composer(mood, luck(7)); return Array.from({ length: count }, () => composer.next(isNight)); };
const average = (list) => list.reduce((sum, one) => sum + one, 0) / list.length;

test("D903: every note is one of the five tones of the song, between a low D and a high E", () => {
  for (const mood of MOODS) for (const isNight of [false, true]) for (const { notes } of phrases(mood, isNight))
    for (const { at, pitch, loud } of notes) {
      assert.ok(Number.isInteger(pitch) && pitch >= 50 && pitch <= 76 && FIVE_TONES.includes(pitch % 12), `${mood}: ${pitch}`);
      assert.ok(at >= 0 && loud > 0.3 && loud <= 1);
    }
});

test("D904: no phrase comes twice in a row, and each mood knows many", () => {
  for (const mood of MOODS) for (const isNight of [false, true]) {
    const all = phrases(mood, isNight).map(({ notes }) => notes.map(({ pitch }) => pitch).join());
    all.forEach((one, i) => assert.notEqual(one, all[i + 1]));
    assert.ok(new Set(all).size > 100, `${mood}: ${new Set(all).size}`);
  }
});

test("D904: a small tune comes back three times, a little different, and always rests on D", () => {
  for (const { notes } of phrases("tune", false)) {
    const last = Math.max(...notes.map(({ at }) => at));
    assert.ok(notes.filter(({ at }) => last - at < 0.1).every(({ pitch }) => pitch % 12 === 2));
  }
});

test("D905: after a phrase there are only cicadas for 8 seconds or more", () => {
  for (const mood of MOODS) assert.ok(phrases(mood, false).every(({ pause }) => pause >= 8 && pause <= 20));
});

test("D906: at night the music is slower, lower and softer, with longer silences, and only then the low string sounds", () => {
  for (const mood of MOODS) {
    const [day, night] = [phrases(mood, false), phrases(mood, true)];
    const of = (list, what) => average(list.flatMap(({ notes }) => notes.map((note) => note[what])));
    assert.ok(of(night, "pitch") < of(day, "pitch"));
    assert.ok(of(night, "loud") < 0.8 * of(day, "loud"));
    assert.ok(average(night.map(({ lasts }) => lasts)) > 1.2 * average(day.map(({ lasts }) => lasts)));
    assert.ok(average(night.map(({ pause }) => pause)) > 1.4 * average(day.map(({ pause }) => pause)));
    assert.ok(Math.max(...night.flatMap(({ notes }) => notes.map(({ pitch }) => pitch))) <= 69, "nothing above A");
    same([day, night].map((list) => list.some(({ notes }) => notes.some(({ isBreath }) => isBreath))), [false, true]);
  }
});

// A musician whose clock the test moves. "log" is what he does.
function musicianWith({ isHeard = true } = {}) {
  const log = { waits: [], phrases: 0, silenced: [] };
  const speaker = { playNotes: async () => { if (isHeard) log.phrases++; return isHeard; }, silenceMusic: (seconds) => log.silenced.push(seconds) };
  const musician = new Musician(speaker, () => false, luck(11));
  let next = null;
  musician.later = (action, seconds) => { log.waits.push(seconds); next = action; return log.waits.length; };
  const tick = async () => { next(); await new Promise((done) => setImmediate(done)); };
  return { musician, log, tick };
}

test("D907: one mood stays for 2 to 3.5 minutes, then only cicadas for 40 seconds or more, and then another mood", async () => {
  const { musician, log, tick } = musicianWith();
  musician.begin();
  same(log.waits, [], "nothing before the first touch");
  musician.wake();
  same(log.waits, [20]);
  const moods = [];
  let time = 0;
  for (let i = 0; i < 1500; i++) {
    await tick();
    const { mood } = musician.composer, wait = log.waits.at(-1);
    if (moods.at(-1)?.mood !== mood) moods.push({ mood, from: time, rest: 0 });
    time += wait;
    if (musician.left <= 0) Object.assign(moods.at(-1), { long: time - moods.at(-1).from, rest: wait });
  }
  const over = moods.filter(({ long }) => long);
  assert.ok(over.length > 50);
  for (const { long, rest } of over) assert.ok(rest >= 48 && long > 160 && long < 360, `${long} ${rest}`);
  same([...new Set(moods.map(({ mood }) => mood))].sort(), MOODS);
});

test("D907: a phrase that nobody can hear is not lost, and he tries again", async () => {
  const { musician, log, tick } = musicianWith({ isHeard: false });
  musician.wake();
  await tick();
  assert.equal(log.waits.at(-1), 4);
});

test("D908: while a song of the game plays the lyre is silent, and it comes back after it", () => {
  const played = [], sounds = new Sounds({ play: () => played.push("song"), silenceMusic: () => played.push("silence"), wake() {}, close() {} });
  sounds.wake();
  const waits = [];
  sounds.musician.later = (_, seconds) => waits.push(seconds);
  sounds.play("age", 2);
  same([played, waits], [["silence", "song"], [16]]);
  sounds.play("lake");
  same(waits, [16], "other sounds do not disturb it");
  sounds.setOn(false);
  assert.equal(sounds.musician.timer, null);
});

test("D909: the box \"Music\" stops only the music, and the device remembers it", () => {
  const saved = {}, asked = [];
  screen.storage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => { saved[key] = String(value); } };
  const controls = controlsOf({ sounds: { musician: { setOn: (on) => asked.push(on) } } });
  assert.equal(controls.wantsSounds("estaca-music"), true);
  controls.switchMusic(false);
  same([asked, controls.wantsSounds("estaca-music"), controls.wantsSounds()], [[false], false, true]);
  screen.storage = () => { throw new Error("The operation is insecure."); };
  assert.doesNotThrow(() => controls.switchMusic(true));
  screen.storage = null;
  assert.match(html, /id="sounds"> Sounds<\/label>\s*<label><input type="checkbox" id="music"> Music<\/label>/);
  const { musician, log } = musicianWith();
  musician.wake();
  musician.setOn(false);
  same([musician.timer, log.silenced], [null, [0.4]]);
  musician.setOn(true);
  assert.equal(log.waits.at(-1), 1.5, "one hears soon that it is on");
});

test("D910: from the first sails until the battle is over no music plays, whatever happens", () => {
  const { musician, log } = musicianWith();
  musician.wake();
  musician.hush();
  const { length } = log.waits;
  musician.makeWay(0);
  musician.setOn(true);
  musician.sleep();
  musician.wake();
  same([log.waits.length, musician.timer], [length, null]);
  musician.comeBack();
  assert.equal(log.waits.at(-1), 20);
  musician.hush();
  musician.begin();
  assert.equal(musician.isHushed, false, "a new game begins with music");
});

test("D911: first the music falls silent, then the strings swell, and at their loudest one sees the sails", async () => {
  const seen = [];
  const armada = Object.assign(Object.create(Armada.prototype), {
    page: { moving: true, sounds: { isOn: true, musician: { hush: () => seen.push("hush") }, play: (name) => seen.push(name) } },
    whenCalm: async (wait) => { seen.push(wait); return seen.length < 4; }, // the last answer: a new game has begun
  });
  await armada.announce();
  same(seen, ["hush", 3100, "dread", 1300]);
});

test("D911: without sound nobody waits for the strings", async () => {
  const seen = [];
  const armada = Object.assign(Object.create(Armada.prototype), {
    page: { moving: true, sounds: { isOn: false, musician: { hush() {} }, play() {} } },
    whenCalm: async (wait) => { seen.push(wait); return seen.length < 2; },
  });
  await armada.announce();
  same(seen, [2200, 0]);
  assert.notEqual(armada.isSighted, true);
});

test("D912: the notes of a phrase are sent to the device at once, and when the music falls silent all of them fade", async () => {
  const started = [], glides = [];
  const node = (more) => ({ connect: (to) => to, disconnect() {}, ...more });
  const speaker = new Speaker(), tape = { sampleRate: 1000, getChannelData: () => [0.5] };
  speaker.strings = [Promise.resolve(tape), Promise.resolve(tape)];
  const notes = [{ at: 0, pitch: 67, loud: 1 }, { at: 1, pitch: 55, loud: 1 }];
  assert.equal(await speaker.playNotes(notes), false, "no sound before the first touch");
  speaker.context = {
    state: "running", currentTime: 5,
    createGain: () => node({ gain: { value: 0, setTargetAtTime: (goal) => glides.push(goal) } }),
    createBufferSource: () => { const source = node({ playbackRate: {} }); source.start = (at) => started.push([at, source.playbackRate.value]); return source; },
  };
  assert.equal(await speaker.playNotes(notes), true);
  same(started.map(([at]) => Math.round(at * 10)), [51, 61]);
  assert.ok(Math.abs(started[0][1] / started[1][1] - 2) < 0.001, "an octave lower is half as fast");
  speaker.silenceMusic(0.01);
  same([glides, speaker.music], [[0], null]);
});

test("D914: the two notes and the strings of the fleet are recordings of their own", () => {
  const { code: tapes } = scripts.find(({ attributes }) => /id="recordings"/.test(attributes));
  for (const name of ["pluck", "breath", "dread"]) assert.match(tapes, new RegExp(`^  ${name}: "`, "m"));
  assert.ok(tapes.length < 1_150_000);
});

test("D913: the music is much softer than the other sounds, and the strings of the fleet are not", () => {
  const level = (name) => Number(code.match(new RegExp(`${name}: \\{ tape: "${name}"[^}]*level: ([\\d.]+)`))[1]);
  assert.ok(level("pluck") <= 0.06 && level("breath") <= 0.08);
  assert.ok(level("dread") >= 0.5);
});
