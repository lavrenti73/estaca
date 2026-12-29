// A tap on Medusa or Scylla says how to turn her back, and shows the squares that help.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Welcome, controlsOf, pageWith, read, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// One card in the middle, a scourge on it, and these cards in the pile.
function gameWith(out, { cards = ["PPLP"], start = "PPPP", eaten = 0, fish = 0 } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards }), new Card(start), 2, null, true);
  const { ages, goods, scourges } = game.civilisation;
  while (ages.age < (out === "medusa" ? 3 : 2)) ages.addBuilding();
  goods[0].L = fish;
  Object.assign(scourges, { out, awaited: [], place: { row: 0, column: 0 }, eaten });
  if (out === "medusa") game.board.put(new Card("PLPP"), 0, 1, 2); // an open lake, that a card on (0, 2) can close
  return game;
}
const squares = (game) => game.mirrorPlaces.map(({ row, column }) => `${row},${column}`).sort();

test("D464: a card in the pile that closes a lake helps where it closes it, and nowhere else", () => {
  same(squares(gameWith("medusa")), ["0,2"]);
  same(squares(gameWith("medusa", { cards: ["PPPP", "CPPP"] })), [], "no lake is left");
  same(squares(gameWith("medusa", { cards: ["LLLL", "LPLP"] })), [], "they fit there, but the lake stays open");
  same(squares(gameWith("scylla")), []);
});

test("D464: it may lie far away from her, and the hand counts too", () => {
  const game = gameWith("medusa", { cards: ["PPPP"] });
  for (const row of [1, 2, 3]) game.board.put(new Card("PPPP"), row, 0, 1);
  game.board.put(new Card("PLPP"), 3, 1, 1);
  same(squares(game), []);
  game.hand = new Card("PLPP");
  same(squares(game), ["0,2", "3,2"]);
});

test("D464: laying the card on such a square does turn her back", () => {
  for (const { row, column } of gameWith("medusa").mirrorPlaces) {
    const game = gameWith("medusa", { cards: ["PPLP", "PPPP", "PPPP"] });
    game.pile.cards.reverse();
    game.reveal();
    for (let i = 0; i < 4 && !game.places.some((one) => one.row === row && one.column === column); i++) game.turn();
    game.choose(row, column);
    game.choose(row, column);
    assert.equal(game.civilisation.scourges.out, null);
  }
});

// The map only counts what is put on it.
function tapped(game, moving = true) {
  const parts = [];
  screen.elements.map = {
    insertAdjacentHTML: (_, markup) => { const one = { markup, remove() { parts.splice(parts.indexOf(one), 1); } }; parts.push(one); },
    get lastElementChild() { return parts.at(-1); },
  };
  const page = Object.assign(pageWith(game), { moving });
  page.view.cardSize = 100;
  page.view.inside = (spot) => spot;
  page.view.onScreen = (x, y) => ({ x, y });
  page.explainer.show = (words) => { page.explainer.shown = words; };
  let snaps = 0;
  page.scourgeScene.snap({ classList: { contains: () => false }, querySelectorAll: () => [{ animate: () => { snaps++; } }] });
  return { page, parts, snaps };
}
const texts = ({ markup }) => [...markup.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(([, text]) => text);

test("D465: a tap on Medusa lights the squares that help, and the plate with words opens", (t) => {
  const { page, parts, snaps } = tapped(gameWith("medusa"));
  t.after(() => clearTimeout(page.signs.timers.hint));
  same(texts(parts[0]), []);
  assert.equal(parts[0].markup.match(/class="mirror"/g).length, 1);
  assert.match(page.explainer.shown, /Medusa/);
  assert.equal(snaps, 1);
  page.scourgeScene.snap({ classList: { contains: () => false }, querySelectorAll: () => [] });
  assert.equal(parts.length, 1, "a second tap adds nothing");
});

test("D465, D587: Scylla: how many fish are missing, what brings them, and what an evening without a fish costs", (t) => {
  for (const [eaten, expected] of [[0, ["5", "=", "=", "+2", "−2"]], [4, ["1", "=", "=", "+5", "−2"]]]) {
    const { page, parts } = tapped(gameWith("scylla", { eaten }));
    t.after(() => clearTimeout(page.signs.timers.hint));
    same(texts(parts[0]), expected);
  }
});

test("D465: it stays when the map is drawn again, and goes after 5 seconds or when she is turned back", (t) => {
  const { page, parts } = tapped(gameWith("medusa"), false), { scourgeScene } = page;
  t.after(() => clearTimeout(page.signs.timers.hint));
  const left = scourgeScene.hint.until - performance.now();
  assert.ok(left > 4900 && left <= 5000);
  parts.length = 0; // the map was drawn again
  scourgeScene.showHint();
  assert.equal(parts.length, 1);
  parts.length = 0;
  page.game.turnBack();
  scourgeScene.showHint();
  same([parts.length, scourgeScene.hint], [0, null]);
});

test("D467: who has a fish and may act throws it, and otherwise a tap on Scylla shows the hint", () => {
  const scylla = { closest: (selector) => (selector === ".scylla" ? scylla : null) };
  for (const [fish, asks, hints] of [[1, true, 0], [0, false, 1]]) {
    const page = pageWith(gameWith("scylla", { fish, cards: Array(9).fill("PPPP") }));
    let shown = 0;
    page.draw = () => {};
    page.scourgeScene.snap = () => { shown++; };
    Object.assign(controlsOf(page), { focusOn() {} }).tapScylla(scylla);
    same([page.scourgeScene.isAsked, shown], [asks, hints]);
  }
});

test("D468: a wonder has a large card with its points and all goods like a chain on its lower edge", () => {
  for (const [goods, inRow] of [[[1, 1, 1, 0], 0], [[1, 1, 1, 1], 4], [[1, 1, 1, 1, 1], 5]]) {
    const game = gameWith("medusa");
    game.civilisation.goods[0] = Object.fromEntries(Object.keys(game.civilisation.goods[0]).map((good, i) => [good, goods[i] ?? 0]));
    const picture = pageWith(game).painter.wonderPicture("lighthouse");
    same(texts({ markup: picture }), [inRow === 5 ? "+17" : "+12", "+2"]); // bronze among the three brings 5 more
    assert.match(picture, /class="choice wonder" data-kind="lighthouse"/);
    const spots = [...picture.matchAll(/data-good=.*?translate\((-?[\d.]+),([\d.]+)\)/g)].map(([, ...spot]) => spot.map(Number));
    assert.equal(spots.length, inRow);
    for (const [i, [x, y]] of spots.entries()) {
      assert.ok(Math.abs(Math.hypot(x, y) - (Number(picture.match(/class="plate" r="(\d+)"/)[1]) - 12)) < 1, "on the edge");
      if (i > 0) assert.ok(Math.hypot(x - spots[i - 1][0], y - spots[i - 1][1]) > 40, "clear of each other");
    }
  }
});

test("D469: a gold star stands where a wonder can be built, and a hammer everywhere else", () => {
  const game = gameWith("medusa");
  const page = pageWith(game);
  const signs = [["lighthouse", true], ["harbour", false]].map(([kind, isWonder]) => {
    Object.defineProperty(game, "sitesToBuild", { value: [{ land: "L", cards: [{ row: 0, column: 0, card: new Card("LLPP") }], owners: [1], building: null }], configurable: true });
    game.civilisation.choicesFor = () => [kind];
    return [page.painter.hammersPicture().includes('class="site wonder"'), isWonder];
  });
  for (const [found, expected] of signs) assert.equal(found, expected);
});

test("D574: no sentence has more than 20 words, and nobody reads an old word for a thing", () => {
  const rules = [...html.matchAll(/<dialog id="rulebook">[\s\S]*?<\/dialog>/g)].map(([part]) => part);
  const lines = rules[0].split("\n").filter((line) => !line.includes("<td>"));
  const all = [...lines, ...[2, 3, 4, "colossus"].flatMap((age) => Welcome.newsOf(age).map(([, , name]) => name))];
  for (const text of all.map((one) => one.replace(/<[^>]*>/g, " "))) {
    for (const sentence of text.split(/[.!?:]/)) assert.ok(sentence.trim().split(/\s+/).length <= 20, sentence);
    assert.doesNotMatch(text, /\b(cards?|reveal|whoever|snatch\w*)\b/i);
  }
});
