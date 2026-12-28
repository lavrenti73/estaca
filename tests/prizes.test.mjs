// Step 57: points that fly to their players, pokes that one hears, room beside the points, and a second corner for each land.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Explainer, Flights, Scene, Signs, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const HERE = { row: 0, column: 0 };
const code = scripts.at(-1).code;
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];

// ---------- Points

test("D886: points that still fly are not in the total, nor in the small number beside it", () => {
  const page = pageWith(Game.for(2, null, true)), { game, signs, banner } = page;
  game.score.totals = [30, 20];
  game.score.lastExtras = [{ ...HERE, player: 1, points: 5 }];
  signs.coming.push({ player: 1, points: 5, square: HERE });
  same([banner.totalOf(1), banner.totalOf(2), banner.gains[0]], [25, 20, 0]);
  const heard = [];
  page.sounds.play = (name) => heard.push(name);
  banner.countUp = (player) => heard.push(player);
  signs.landPrize(signs.coming[0]);
  same([banner.totalOf(1), banner.gains[0], heard], [30, 5, ["cling", 1]]);
});

test("D886: each monster that is defeated is noted once, with its points and its player", () => {
  const page = pageWith(Game.for(2, null, true)), { game, signs } = page;
  for (const [monster, points] of [["scylla", 5], ["medusa", 5], ["talos", 5]]) {
    signs.begin();
    game.scourges.turned[monster] = HERE;
    game.scourges.story = { turned: monster };
    signs.notePrizes();
    signs.notePrizes(); // the map is drawn again
    same(signs.coming, [{ player: game.mover, points, square: HERE }]);
  }
});

test("D886: a point that lands after a new game has begun changes nothing", () => {
  const page = pageWith(Game.for(2, null, true));
  const old = { player: 1, points: 5, square: HERE };
  page.banner.countUp = () => assert.fail("not in this game");
  page.signs.landPrize(old);
});

test("D887: every gift flies alone, the players take turns, and all of them together are the points of the rules", () => {
  const shares = [{ player: 1, points: 12 }, { player: 2, points: 4 }, { player: 3, points: 8 }];
  const gifts = Signs.giftsOf(shares);
  same(gifts.map(({ player }) => player), [1, 2, 3, 1, 3, 1]);
  for (const { player, points } of shares) assert.equal(gifts.filter((one) => one.player === player).reduce((sum, one) => sum + one.points, 0), points);
  same(Signs.giftsOf([]), []);
});

test("D887: the way begins at the statue, ends in the plate and never leaves the screen above", () => {
  for (const [from, to] of [[{ x: 60, y: 90 }, { x: 600, y: 780 }], [{ x: 60, y: 90 }, { x: 900, y: 40 }], [{ x: 500, y: 400 }, { x: 500, y: 20 }]]) {
    const way = Flights.arc(from, to);
    same([way[0], way.at(-1)].map(({ x, y }) => [Math.round(x), Math.round(y)]), [[from.x, from.y], [to.x, to.y]]);
    for (const { y } of way) assert.ok(y >= Math.min(from.y, to.y, 36) - 0.01, `${y}`);
  }
});

test("D888: a finished statue stands there finished until somebody enters the age, Athena and the Colossus", () => {
  for (const [age, isColossus, seen] of [[2, false, 1], [4, false, 3], [4, true, 4]]) {
    const page = pageWith(Game.for(2, null, true)), { ages } = page.game.civilisation;
    Object.assign(ages, { age, opening: { age, isColossus, shares: [] } });
    page.opening = null;
    page.welcome.isComing = true;
    same(page.statue.shown, { age: seen, stones: [], missing: 0 });
  }
});

test("D888: the welcome opens only when the points have landed", async () => {
  const page = pageWith(Game.for(2, null, true)), said = [];
  page.statue.draw = () => said.push("draw");
  let landed;
  page.statue.thankAll = () => { said.push("fly"); return new Promise((done) => { landed = done; }); };
  page.welcome.open = () => said.push("welcome");
  page.welcome.comeSoon();
  await new Promise((done) => setTimeout(done, 5));
  same(said, ["draw", "fly"]);
  landed();
  await new Promise((done) => setTimeout(done, 5));
  same(said, ["draw", "fly", "welcome"]);
});

// ---------- How much a monster brings

test("D890: the picture of a defeat has the points of the rules, in the colour of whoever gets them, also the short one", () => {
  const POINTS = { meets: read("REWARD"), nymph: read("HUNGER").last, girl: read("MIRROR_POINTS"), sleeper: read("PLUG").last };
  same(POINTS, { meets: 5, nymph: 5, girl: 5, sleeper: 5 });
  for (const kind of Object.keys(read("SCENES"))) for (const isShort of [false, true]) {
    const picture = Scene.picture(kind, 4, isShort, undefined, 2);
    assert.equal(picture.includes('class="prize"'), kind in POINTS, kind);
    if (kind in POINTS) assert.match(picture.split('class="prize"')[1], new RegExp(`\\+${POINTS[kind]}<`));
  }
});

test("D891: the picture of a monster that comes shows what one gets for it", () => {
  const last = (name) => Explainer.creatureRows(name).at(-1)[0];
  same(["beast", "medusa", "scylla", "talos"].map(last), ["Reward", "Reward", "Last", "Last"]);
});

test("D892: a creature that pays once has the row Reward, and one that pays more than once the rows Each and Last", () => {
  const paid = (name, state) => Explainer.creatureRows(name, state).filter(([word]) => /Reward|Each|Last/.test(word)).map(([word, value]) => [word, Number(value.match(/\+(\d)/)[1])]);
  for (const name of ["beast", "circe", "medusa"]) same(paid(name), [["Reward", 5]]);
  for (const name of ["scylla", "talos"]) same(paid(name), [["Each", 2], ["Last", 5]]);
  same(paid("nymph"), []);
  const each = (state) => Explainer.creatureRows("scylla", state).find(([word]) => word === "Each")[1];
  assert.doesNotMatch(each({ eaten: 3 }), /done/);
  assert.match(each({ eaten: 4 }), /done/, "only the last one is left");
});

// ---------- Pokes

test("D895: a boar and any mountains answer a poke, and nothing else on the map does it for them", () => {
  assert.match(code, /if \(land === GROVE && concerned\.length > 0\) this\.page\.sounds\.once\("boar"\);\s+if \(land === MOUNTAINS\) this\.page\.sounds\.once\("avalanche"\);/);
  assert.equal(code.split('"boar")').length - 1, 1, "never by itself");
  assert.equal(code.split('sounds.once("avalanche")').length - 1, 1);
  assert.equal(read("POKED").elephant.sound, "elephant");
});

test("D896: a poke at Athena is never the sound of building, and at the Colossus neither", () => {
  const SOUND = read("SOUND");
  for (const [age, missing, name] of [[1, 5, "owl"], [2, 0, "owl"], [4, 5, "colossus"], [4, 0, "colossus"]]) {
    const heard = [];
    const page = pageWith(Game.for(2, null, true));
    page.moving = false;
    page.sounds.play = (one) => heard.push(one);
    page.statue.showHow = () => {};
    const { ages } = page.game.civilisation;
    ages.age = age;
    Object.defineProperty(ages, "missing", { value: missing });
    Object.defineProperty(page, "canMove", { value: true });
    screen.elements.statue = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 9, height: 9 }) };
    Object.assign(page.statue, { flyOwl: async () => {}, flareUp: async () => {}, wobble: async () => {} });
    page.statue.poke();
    clearTimeout(page.signs.timers?.poke);
    same(heard, [name]);
    for (const building of ["build", "gift"]) assert.notEqual(SOUND[name].tape, SOUND[building].tape);
  }
});

test("D896: a small Athena looks out beside her statue, and not beside the Colossus", () => {
  assert.match(code, /if \(!this\.page\.game\.civilisation\.ages\.isLast\) this\.peep\(\);/);
  assert.match(read("SMALL_ATHENA"), /class="waves"/);
  assert.doesNotMatch(read("SMALL_ATHENA"), /NaN|undefined/);
});

test("D897: the feet of Talos and his sound come at the same moments", () => {
  same(read("VOICE").talos, "stomps");
  const { lasts, steps } = read("POKED").talos;
  const down = plain(steps).filter(({ offset, transform }) => transform === "none" && [0.32, 0.8].includes(offset)).map(({ offset }) => offset * lasts);
  same(down, plain(read("STAMP").at));
});

test("D901: the five new recordings are there, the voice that a program made is gone, and all fit into 1150 KB", () => {
  const recordings = scripts.find(({ attributes }) => /id="recordings"/.test(attributes)).code;
  for (const name of ["boar", "avalanche", "trumpet", "colossus", "stomps"]) assert.match(recordings, new RegExp(`^  ${name}: "`, "m"));
  assert.doesNotMatch(recordings, /^  bronze:/m);
  assert.ok(recordings.length < 1_150_000);
});

// ---------- A second corner

const CORNERS = ["CCPP", "LLPP", "OOPP", "MMPP"];
const isRound = (edges) => [0, 1, 2, 3].some((n) => /^([CLOMH])\1PP$/.test(edges.slice(n) + edges.slice(0, n)));

test("D898: a long game has two corners of each land, a normal game one, and all keep their number of tiles", () => {
  const LENGTHS = read("LENGTHS");
  for (const [name, all, each] of [["normal", 96, 1], ["long", 144, 2]]) {
    const { cards } = new Pile(LENGTHS[name]);
    assert.equal(cards.length, all, name);
    for (const corner of CORNERS) assert.equal(cards.filter((edges) => edges === corner).length, each, `${name} ${corner}`);
  }
});

test("D898: at most 6 of 100 tiles are such corners, because with 19 the map looked diagonal and with 6 it did not (step 18)", () => {
  for (const length of Object.values(read("LENGTHS"))) {
    const { cards } = new Pile(length);
    assert.ok(cards.filter(isRound).length / cards.length <= 0.06);
  }
});

// ---------- Room beside the points

const rule = (selector) => css.split("\n").find((line) => line.trim().startsWith(selector + " {")) ?? assert.fail(selector);
const DIGIT = 0.55; // how wide a digit is, measured in Chromium, as a part of the size of the letters
const size = (selector, property, part = 0) => rule(selector).match(new RegExp(`[ ;{]${property}: ([^;}]+)`))[1].split(" ").map(parseFloat)[part];

test("D899: in the bars along the edge there are 12 pixels between points of four digits and the coin", () => {
  const own = ":is(.table, .low):not(.over) .player.mine";
  const plate = size(own, "padding", 1) + size(own, "padding", 3) + size(own, "gap") + size(`${own} > .flag`, "width") + 4 * DIGIT * size(`${own} b`, "font-size");
  const gap = 16, edge = 2 * 13;
  const chest = 6 * size(".token", "width") + 5 * size(".civ .purse", "gap");
  const free = (long, others) => long - edge - 4 * gap - 62 - 62 - 44 - chest - plate - others;
  assert.ok(free(size(".ownbar:not(.over) #panel", "width"), 0) + gap >= 12, "alone");
  const chip = 14 + 27 + 5 + 4 * DIGIT * 19; // the points of the other player beside the own plate
  assert.ok(free(size(".low:not(.over) :is(#panel, #other)", "width"), chip) + gap >= 12, "two at a sideways tablet");
});

test("D900: with four players the points of the others stand below their flags, so that they do not reach the coin", () => {
  const bar = ".four.table:not(.over, .tight)", others = ".four.table:not(.over) .player:not(.mine)";
  assert.match(rule(others), /flex-direction: column/);
  const chip = Math.max(size(others, "min-width"), 4 * DIGIT * size(`${bar} .player b`, "font-size"));
  const own = `${bar} .player.mine`;
  const plate = size(own, "padding", 1) + size(own, "padding", 3) + size(own, "gap") + size(`${own} > .flag`, "width") + 4 * DIGIT * size(`${own} b`, "font-size");
  const chest = 6 * size(".token", "width") + 5 * size(`${bar} .purse`, "gap");
  const free = 680 - 20 - 3 * 10 - 62 - 62 - chest - plate - 3 * (chip + 8);
  assert.ok(free + 10 >= 12, `${free + 10}`);
});

test("D934: with three around the table the points of the others stand below their flags, and four digits stay clear of the coin", () => {
  const bar = ".many.table:not(.over, .four, .tight)", others = ".many.table:not(.over, .four) .player:not(.mine)";
  assert.match(rule(others), /display: grid/);
  const digits = 4 * DIGIT * size("body:not(.over) .player b", "font-size");
  const own = ":is(.table, .low):not(.over) .player.mine";
  const plate = size(own, "padding", 1) + size(own, "padding", 3) + size(own, "gap") + size(`${own} > .flag`, "width") + 4 * DIGIT * size(`${own} b`, "font-size");
  const chips = 2 * Math.max(size(others, "min-width"), digits + 10);
  const edge = size(`${bar} :is(#panel, .bar)`, "padding-inline"), gap = size(`${bar} :is(#panel, .bar)`, "column-gap");
  const chest = 6 * size(".token", "width") + 5 * size(".civ .purse", "gap");
  const free = 680 - 2 * edge - 4 * gap - 62 - 62 - chest - plate - chips - 2 * size(`${bar} :is(.who, .others)`, "gap");
  assert.ok(free + gap >= 12, `${free + gap}`);
});

test("D935: in a short bar the points of three others stand below their flags too", () => {
  assert.match(rule(".four.table:not(.over) .player:not(.mine)"), /flex-direction: column/);
});

test("D970: what a creature wants is pale at first and gets bright with each fish and each pull, for Scylla and for Talos", () => {
  const page = pageWith(Game.for(2, null, true)), { scourges } = page.game;
  const bright = (words) => { const wants = words.match(/<dt>Wants[\s\S]*?<\/dd>/)[0]; return [wants.match(/class="sign[^"]*"/g).length, wants.match(/class="sign"/g)?.length ?? 0]; };
  for (const [name, count, all] of [["scylla", "eaten", 5], ["talos", "pulled", 3]])
    for (let done = 0; done < all; done++) {
      scourges[count] = done;
      same(bright(page.explainer.creature(name)), [all, done]);
      same(bright(Scene.words({ kind: name, isShort: false }, { [count]: done })), [all, done]);
    }
});
