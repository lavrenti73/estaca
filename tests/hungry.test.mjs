// The evening while Scylla is hungry: who loses points, and how one sees it before.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile, Rival, Scourges } = loadRules();
const { Flights, controlsOf, pageWith, read } = loadPage();

const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);

// Scylla sits on the first card of a row of meadow. The evening comes after this many cards, and everybody has these fish and points.
function gameWith({ players = 2, evening = 2, fish = 0, points = 10, met = [1, 2, 3, 4], out = "scylla", rival = null, ...more } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(20).fill("PPPP") }), new Card("PPPP"), players, rival, true), { civilisation } = game;
  while (civilisation.ages.age < 2) civilisation.ages.addBuilding();
  for (let column = 1; column < 6; column++) game.board.put(new Card("PPPP"), 0, column, 1);
  civilisation.evenings = [civilisation.laid + evening];
  Object.assign(civilisation.scourges, { out, awaited: [], place: { row: 0, column: 0 }, met: new Set(met.slice(0, players)), ...more });
  civilisation.goods.forEach((goods) => { goods.L = fish; });
  game.score.totals = Array(players).fill(points);
  return game;
}
const scourgesOf = (game) => game.civilisation.scourges;
function layOne(game) {
  game.reveal();
  const { row, column } = game.places[0];
  for (let i = 0; i < 2; i++) game.choose(row, column);
}
const signs = (game) => {
  const { banner } = pageWith(game);
  return Array.from({ length: game.players }, (_, i) => banner.tribute(i + 1));
};
const whoHasOne = (game) => signs(game).flatMap((sign, i) => (sign === "" ? [] : [i + 1]));
const wordsOf = (picture) => picture.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// ---------- The rule

test("D578: in the evening she names who had a turn and gave nothing, and then a new day begins", () => {
  const scourges = Object.assign(new Scourges(), { out: "scylla" });
  scourges.turnIsOver(1, "scylla");
  scourges.turnIsOver(2, "scylla");
  scourges.thank(2);
  same(scourges.endDay(), [1]);
  same(scourges.endDay(), [1, 2], "the fish of yesterday does not count");
});

test("D578: who had no turn since she woke is not named", () => {
  const scourges = Object.assign(new Scourges(), { out: "scylla" });
  scourges.turnIsOver(1, null); // she woke with this card
  scourges.turnIsOver(2, "scylla");
  same(scourges.endDay(), [2]);
});

test("D579: everybody owes her a fish until they gave one, and nobody when she is not there", () => {
  const scourges = Object.assign(new Scourges(), { out: "scylla" });
  scourges.thank(1);
  same([1, 2].map((player) => scourges.owes(player)), [false, true]);
  for (const out of [null, "medusa"]) assert.equal(Object.assign(new Scourges(), { out }).owes(1), false);
});

test("D580: it counts the cards until the evening, and keeps who gave nothing only after that card", () => {
  const { civilisation } = gameWith({ evening: 2 });
  const game = gameWith({ evening: 2 });
  assert.equal(civilisation.cardsToEvening, 2);
  layOne(game);
  same([game.civilisation.cardsToEvening, game.civilisation.unfed], [1, []]);
  layOne(game);
  same(game.civilisation.unfed, [1, 2]);
  game.civilisation.evenings.push(game.civilisation.laid + 5);
  layOne(game);
  same(game.civilisation.unfed, []);
});

test("D581: each of them loses 2 points, and nobody gets below 0", () => {
  const { score } = gameWith({ players: 4 });
  score.totals = [10, 1, 0, 7];
  score.loseToScylla([1, 2, 3]);
  same([score.totals, score.lastLosses], [[8, 0, 0, 7], [{ player: 1, points: 2 }, { player: 2, points: 1 }]]);
});

test("D582: a whole evening: who fed her keeps the points, and who did not loses 2, also without a fish", () => {
  const game = gameWith({ evening: 2 });
  game.civilisation.goods[0].L = 1;
  game.feed();
  layOne(game);
  layOne(game);
  same(game.score.totals, [12, 8]);
});

test("D582: when she is full, or was not there, the evening costs nothing", () => {
  const full = gameWith({ evening: 2, fish: 1, eaten: 4 });
  full.feed();
  for (let i = 0; i < 2; i++) layOne(full);
  assert.equal(scourgesOf(full).out === "scylla", false);
  assert.equal(full.score.totals[1], 10);
  const without = gameWith({ evening: 2, out: null });
  for (let i = 0; i < 2; i++) layOne(without);
  same(without.score.totals, [10, 10]);
});

test("D582: a loss is gone from the list after the next card, and is taken only once", () => {
  const game = gameWith({ evening: 1 });
  layOne(game);
  same([game.score.totals, game.score.lastLosses.length], [[8, 8], 2]);
  layOne(game);
  same([game.score.totals, game.score.lastLosses], [[8, 8], []]);
});

test("D583: the first fish of a day goes to her, also when an agora could need it", () => {
  const village = { land: "V", cards: new Set([{ card: new Card("RRRP"), row: 3, column: 3, player: 2 }]), owners: [2], building: null, wonder: null };
  const { civilisation } = gameWith({ fish: 1 });
  civilisation.sites.push(village);
  assert.equal(Rival.canSpareFish(civilisation, 2), true);
  civilisation.scourges.thank(2);
  assert.equal(Rival.canSpareFish(civilisation, 2), false, "today she had one, so the next one is for the agora");
  for (const name of ["Owl", "Fox"]) {
    const game = Object.assign(gameWith({ fish: 1, rival: new Rival(name, () => 0) }), { player: 2 });
    game.act(game.rivalsDeed);
    assert.equal(game.civilisation.goods[1].L, 0, name);
  }
});

// ---------- What one sees

test("D588: a player loses points if they had a turn, or still have one before the evening", () => {
  const game = gameWith({ players: 4, evening: 2, met: [] });
  same([1, 2, 3, 4].map((player) => game.willLose(player)), [true, true, false, false]);
  scourgesOf(game).met.add(4);
  scourgesOf(game).thank(1);
  same([1, 2, 3, 4].map((player) => game.willLose(player)), [false, true, false, true]);
});

test("D584: her head stands at everybody as long as she is there, and −2 only at who will lose", () => {
  const game = gameWith({ players: 4, evening: 6, fish: 1 });
  same(whoHasOne(game), [1, 2, 3, 4]);
  for (const sign of signs(game)) {
    assert.match(sign, /<svg/);
    assert.equal(wordsOf(sign), "−2");
  }
  game.feed();
  same(whoHasOne(game), [1, 2, 3, 4]);
  same(signs(game).map(wordsOf), ["", "−2", "−2", "−2"]);
});

test("D584: no sign without Scylla, without the extension, or after the game, and no −2 after the last evening", () => {
  same(whoHasOne(gameWith({ out: null })), []);
  same(whoHasOne(gameWith({ out: "medusa" })), []);
  same(signs(gameWith({ evening: 0 })).map(wordsOf), ["", ""]);
  same(whoHasOne(new Game()), []);
  const over = gameWith();
  Object.defineProperty(over, "over", { value: true });
  same(whoHasOne(over), []);
});

test("D585: in the evening the sign shows what a player lost, and it goes after 4 seconds", () => {
  const page = pageWith(gameWith({ evening: 0 })), later = [], sounds = [];
  let drawn = 0;
  page.sounds.play = (name) => sounds.push(name);
  page.banner.draw = () => { drawn++; };
  page.signs.later = (name, wait, act) => later.push({ wait, act });
  page.signs.showLosses([{ player: 2, points: 1 }]);
  same([1, 2].map((player) => wordsOf(page.banner.tribute(player))), ["", "−1"]);
  same([sounds, later[0].wait, drawn], [["scylla"], 4000, 1]);
  later[0].act();
  same([wordsOf(page.banner.tribute(2)), drawn], ["", 2]);
});

test("D962: a tap on the sign opens her five fish, and a button or one short reason why not", () => {
  const words = (game, player) => wordsOf(pageWith(game).explainer.tribute(player));
  const game = gameWith({ fish: 1 });
  assert.match(words(game, 1), /^Scylla Every evening : −2 in the evening Wants : fish 2 fish 2 fish 2 fish 2 fish 5 Give 1 fish: \+2$/);
  assert.match(words(game, 2), /Wait for your turn\.$/);
  game.civilisation.goods[0].L = 3;
  assert.match(words(game, 1), /Give 1 fish: \+2 Give 2 fish: \+4$/);
  scourgesOf(game).eaten = 3;
  assert.match(words(game, 1), /Give 1 fish: \+2 Give 2 fish: \+7$/, "the last one brings 5");
  scourgesOf(game).eaten = 4;
  assert.match(words(game, 1), /fish 5 Give 1 fish: \+5$/, "never more than she needs");
  scourgesOf(game).eaten = 0;
  game.feed();
  assert.match(words(game, 1), /Give 1 fish: \+2$/);
  game.feed();
  assert.match(words(game, 1), /Two fish a turn\.$/);
  const other = gameWith({ fish: 1 });
  other.reveal();
  assert.match(words(other, 1), /First lay your tile\.$/);
  assert.doesNotMatch(pageWith(other).explainer.tribute(1), /<button/, "the card is taken");
});

test("D1050: one button for one fish and one for two, with what they bring", () => {
  const buttons = pageWith(gameWith({ fish: 2 })).explainer.tribute(1).match(/<button.*?<\/button>/g);
  same(buttons.map((one) => [one.match(/data-feeds="(\d)"/)[1], one.match(/<svg/g).length, one.match(/\+\d/)[0]]), [["1", 1, "+2"], ["2", 2, "+4"]]);
});

test("D1026: without a fish her button is pale and cannot be tapped, and no sentence says why", () => {
  const plate = pageWith(gameWith()).explainer.tribute(1);
  assert.match(plate, /<button disabled>Give.*missing.*<\/button>/);
  assert.doesNotMatch(plate, /data-feeds|You have no fish/);
});

test("D962: at the Fox there is no button", () => {
  const text = pageWith(gameWith({ fish: 1, rival: new Rival("Fox") })).explainer.tribute(2);
  assert.match(wordsOf(text), /The Fox plays by itself\.$/);
  assert.doesNotMatch(text, /<button/);
});

// A page whose plate with words is only noted, and a tap on a thing that these selectors find.
function pageToTap(game) {
  const page = pageWith(game), shown = [];
  Object.assign(page, { draw() {}, changing: false, moving: false, opening: game.civilisation.ages.opening });
  page.explainer.show = (words, x, y, { reader }) => shown.push({ words: wordsOf(words), x, y, reader });
  page.explainer.hide = () => shown.push("hidden");
  return { page, shown, controls: controlsOf(page) };
}

test("D963: a tap on the plate opens the words above it, turned to that player, also when the bar was drawn again below the finger", (t) => {
  const { page, shown, controls } = pageToTap(gameWith({ fish: 1 }));
  const plate = { dataset: { player: "2" }, getBoundingClientRect: () => ({ left: 100, top: 20, width: 80, height: 40 }) };
  page.flights.plateOf = (player) => (player === 2 ? plate : null);
  const document = read("document");
  t.after(() => delete document.elementFromPoint);
  const isPlate = (selector) => (selector === ".player:has(> .tribute)" ? plate : null);
  document.elementFromPoint = (x) => (x < 200 ? { closest: isPlate } : { closest: () => null });
  const press = (from, to) => {
    Object.assign(controls, { pressed: { x: from, y: 40 }, pressedPlate: from < 200 ? 2 : null });
    controls.releasePlate({ clientX: to, clientY: 40 });
  };
  press(140, 140); // the finger goes, whatever lies there now
  same([shown.length, shown[0].x, shown[0].y, shown[0].reader], [1, 140, 40, 2]);
  press(400, 400);
  press(140, 400);
  assert.equal(shown.length, 1, "elsewhere it opens nothing");
  controls.tapTribute({ detail: 0, target: { closest: isPlate } });
  assert.equal(shown.length, 2, "the keyboard");
  controls.tapTribute({ detail: 1, target: { closest: isPlate } });
  assert.equal(shown.length, 2, "the click after a finger opens it only once");
});

test("D589: the button gives her one or two fish and closes the medallion", () => {
  for (const [count, points] of [["1", 12], ["2", 14]]) {
    const { page, shown, controls } = pageToTap(gameWith({ fish: 3 }));
    const button = { dataset: { feeds: count } };
    controls.tapPlate({ closest: (selector) => (selector === "[data-feeds]" ? button : null) });
    same([page.game.civilisation.goods[0].L, page.game.score.totals, shown], [3 - Number(count), [points, 10], ["hidden"]]);
  }
});

test("D1051: a tap anywhere on a medallion closes it and does nothing else, and the touch does not close it before", () => {
  const { page, shown, controls } = pageToTap(gameWith({ fish: 2 }));
  const medallion = { closest: (selector) => (selector === "#plate" ? {} : null) };
  controls.startHold({ target: medallion, clientX: 5, clientY: 5, button: 0, isPrimary: true });
  same(shown, [], "else the click would reach the map below");
  controls.tapPlate(medallion);
  same([shown, page.game.civilisation.goods[0].L], [["hidden"], 2]);
  assert.doesNotMatch(html.match(/#plate \{[^}]*\}/)[0], /pointer-events: none/);
});

test("D590: after the fish a puff stands where the sign was seen, and without motion there is none", (t) => {
  const document = read("document"), puffs = [], { puff } = Flights;
  const box = (left, width) => ({ getBoundingClientRect: () => ({ left, top: 50, width, height: 16 }) });
  document.querySelectorAll = () => [box(0, 0), box(100, 40)]; // the first one is in a bar that is not on the screen
  Flights.puff = (...spot) => puffs.push(spot);
  t.after(() => { Flights.puff = puff; delete document.querySelectorAll; });
  for (const moving of [false, true]) {
    const { page } = pageToTap(gameWith({ fish: 1 }));
    Object.assign(page, { moving });
    page.banner.placeInChest = () => null;
    const later = [];
    page.signs.drawPlates = () => {};
    page.signs.later = (name, wait, deed) => later.push([wait, deed]);
    page.feed();
    same(puffs, []);
    for (const [wait, deed] of later) if (wait === 1360) deed(); // the splash, when the fish has arrived (D624)
    same(puffs, moving ? [[120, 58]] : []);
  }
});

test("D587: the rules say what the evening costs", () => {
  assert.match(html, /Did you give her none\? Then you <b>lose 2 points<\/b>\./);
});
