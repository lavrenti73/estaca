// Step 54: a land lights up while one holds it, its words show the goods as pictures, and every text says "tile".
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts, readAloud } from "./load.mjs";

const { Card, Game, Landscape, Pile } = loadRules();
const { Explainer, Light, controlsOf, pageWith, read, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// Tiles as [edges, row, column, player], beside a meadow in the middle that belongs to nobody.
function pageOf(tiles, { site = null } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPPP") }), new Card("PPPP"), 2, null, true);
  for (const [edges, row, column, player = 1] of tiles) game.board.put(new Card(edges), row, column, player);
  if (site) game.civilisation.sites.push({ owners: [1], building: null, wonder: null, ...site, cards: new Set(site.cards.map(([row, column]) => game.board.at(row, column))) });
  const page = pageWith(game);
  page.view.cardSize = 100;
  page.view.cardAt = (x, y) => game.board.at(Math.floor(y / 100), Math.floor(x / 100));
  page.view.onScreen = (x, y) => ({ x, y });
  return page;
}
const landAt = ({ game }, row, column, land) => new Landscape(game.board, row, column, land);
const on = (...kinds) => ({ closest: (asked) => (asked.split(", ").some((one) => kinds.includes(one)) ? { dataset: { site: 0 } } : null) });
const nothing = on();
const words = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
const OPEN_CITY = [["PCPP", 0, 1, 1], ["PPCC", 0, 2, 2]]; // it goes on below the second tile

test("D788: the dark is cut out along this land only, and lies on a sheet above the other three", () => {
  const page = pageOf(OPEN_CITY), picture = page.light.picture(landAt(page, 0, 1, "C"));
  const [mask] = picture.match(/<mask id="litCards"[\s\S]*?<\/mask>/);
  assert.equal(mask.match(/fill="#000"/g).length, 2, "one hole for each tile of the city");
  assert.equal(mask.match(/<rect width="100" height="100"/g).length, 2, "and only its own tiles are a little less dark");
  assert.match(picture, /class="dark"[^>]*mask="url\(#litCards\)"/);
  const order = ["under", "land", "map", "light"].map((id) => html.indexOf(`<svg id="${id}"`));
  assert.ok(order.every((place, i) => place > (order[i - 1] ?? 0)), `${order}`);
  assert.doesNotMatch(Light.toString(), /byId\("(under|land|map)"\)/, "the sheets below are never written");
});

test("D788: a building of this land is lit as a whole", () => {
  const site = { land: "C", cards: [[0, 1], [0, 2]], building: { kind: "theatre", player: 1 } };
  const holes = (page) => page.light.builtOn(landAt(page, 0, 1, "C"));
  assert.match(holes(pageOf([["PCPP", 0, 1], ["PPPC", 0, 2]], { site })), /<ellipse/);
  assert.equal(holes(pageOf([["PCPP", 0, 1], ["PPPC", 0, 2]])), "");
});

test("D789: the rest gets 60% dark, the middle one of the three that were shown", () => {
  assert.match(html, /--dark-rest, \.6\)|--dark-rest: \.6/);
});

test("D791: every gap of an open land glows, with a line where the land goes in, and a closed one has none", () => {
  const page = pageOf(OPEN_CITY), glows = (picture) => (picture.match(/url\(#gapGlow\)/g) ?? []).length;
  const open = landAt(page, 0, 1, "C");
  assert.equal(open.holes.size, 1);
  const picture = page.light.picture(open);
  assert.equal(glows(picture), 1);
  assert.match(picture, /translate\(200,100\)[^>]*><rect[^>]*gapGlow[^>]*\/><[^>]*stroke="#fff"/, "it is the square below the second tile");
  const closed = pageOf([["PCPP", 0, 1], ["PPPC", 0, 2]]);
  assert.equal(glows(closed.light.picture(landAt(closed, 0, 1, "C"))), 0);
});

test("D792: each tile of the land shows the flag of its owner, turned to the player, and the first tile has none", () => {
  const page = pageOf(OPEN_CITY);
  page.view.turnOf = () => 180;
  const [first, second] = [...landAt(page, 0, 1, "C").cards].toSorted((a, b) => a.column - b.column).map((placed) => page.light.ownerPicture(placed));
  assert.notEqual(first.match(/stroke="([^"]+)" stroke-width="4"/)[1], second.match(/stroke="([^"]+)" stroke-width="4"/)[1]);
  assert.match(first, /rotate\(180\)/);
  assert.equal(page.light.ownerPicture({ row: 0, column: 0, player: 0 }), "");
});

test("D793: the words hide no tile, no gap and not the finger while there is room, and stay near", () => {
  const size = { width: 1180, height: 820 }, plate = { wide: 330, high: 250 };
  const boxes = [[400, 300, 1], [500, 300, 1], [600, 300, 2]].map(([x, y, weight]) => ({ x, y, size: 100, weight }));
  for (const turn of [0, 90, 180, 270]) {
    const finger = { x: 450, y: 350 }, place = Explainer.placeBeside(finger, plate, turn, size, boxes);
    const [wide, high] = turn % 180 === 0 ? [165, 125] : [125, 165];
    for (const box of boxes) assert.ok(box.x >= place.x + wide || box.x + 100 <= place.x - wide || box.y >= place.y + high || box.y + 100 <= place.y - high, `${turn}`);
    assert.ok(Math.hypot(place.x - finger.x, place.y - finger.y) < 400);
    assert.ok(place.x - wide >= 0 && place.x + wide <= 1180 && place.y - high >= 0 && place.y + high <= 820);
  }
  const everywhere = [{ x: 0, y: 0, size: 500, weight: 1 }, { x: 500, y: 0, size: 500, weight: 2 }];
  assert.ok(Explainer.placeBeside({ x: 60, y: 480 }, { wide: 300, high: 200 }, 0, { width: 1000, height: 500 }, everywhere).x < 500, "without room it hides a tile rather than a gap");
});

test("D794: the light goes when the finger goes, and with the words, and moving the finger keeps it", () => {
  const said = [], light = { land: {}, hide: () => said.push("dark goes") };
  const page = { light, explainer: { hide: () => said.push("words go"), hideTip() {}, open: () => true } };
  const controls = controlsOf(page);
  controls.pressed = { x: 0, y: 0 };
  controls.moveHold({ clientX: 90, clientY: 0 });
  same(said, []);
  controls.letGo();
  same(said, ["dark goes"]);
  assert.match(Explainer.prototype.hide.toString(), /light\.hide\(\)/);
});

test("D795: a building or a hammer lights up its land, and a meadow, a creature or a village only have words", () => {
  const site = { land: "C", cards: [[0, 1], [0, 2]], building: { kind: "theatre", player: 1 } };
  const page = pageOf([["PCPP", 0, 1], ["PPPC", 0, 2]], { site }), { explainer } = page;
  const held = (target, x, y, land) => explainer.landHeld(target, { x, y }, land)?.land ?? null;
  same([held(on(".site"), 5, 5), held(nothing, 190, 50, "C"), held(nothing, 50, 50), held(nothing, 900, 900)], ["C", "C", null, null]);
  same([held(on(".beast"), 190, 50, "C"), held(on(".siege"), 190, 50, "C")], [null, null]);
  page.game.civilisation.sites[0].land = "V";
  assert.equal(held(on(".site"), 5, 5), null);
});

test("D796: the first three taps on a land say that one can hold it, and never again after one hold", () => {
  const saved = {}, told = [];
  screen.storage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => { saved[key] = value; } };
  const begin = () => Object.assign(controlsOf({ explainer: { landHeld: () => ({ land: "C" }), showTip: (text) => told.push(text) } }), { tips: 0 });
  const controls = begin();
  for (let i = 0; i < 5; i++) controls.tellAboutHolding(nothing, 0, 0);
  same(told, Array(3).fill("Hold it longer, and the whole city lights up"));
  controls.rememberHold();
  begin().tellAboutHolding(nothing, 0, 0);
  assert.equal(told.length, 3, "also after the game was opened again");
  screen.storage = () => { throw new Error("blocked"); };
  const blocked = begin();
  blocked.tellAboutHolding(nothing, 0, 0);
  assert.equal(told.length, 4);
  blocked.rememberHold();
  blocked.tellAboutHolding(nothing, 0, 0);
  assert.equal(told.length, 4, "without saving it knows it until the game is closed");
  screen.storage = null;
});

test("D797: \"How to play\" explains holding in every game, outside the part for Civilisation", () => {
  const civ = html.match(/<div id="civRules"[\s\S]*?<\/div>/)?.[0] ?? "";
  assert.match(html, /<b>Hold your finger<\/b> on a land\. The <b>whole land lights up<\/b>/);
  assert.doesNotMatch(civ, /Hold your finger/);
});

test("D798: no text that a player can read or hear says \"card\"", () => {
  const body = html.slice(html.indexOf("<body"), html.indexOf("<script"));
  assert.doesNotMatch(body.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, " "), /\bcards?\b/i);
  for (const [label] of html.matchAll(/aria-label="[^"]*"/g)) assert.doesNotMatch(label.replace(/\$\{[^}]*\}/g, ""), /\bcards?\b/i, label);
  // In the code: a sentence is a text with a space on both sides of the word, or with the word at its end.
  const texts = scripts.at(-1).code.split("\n").filter((line) => !/^\s*\/\//.test(line)).flatMap((line) => line.replace(/ \/\/ .*$/, "").match(/"[^"]*"|(?<=>)[^<>`${}]+(?=[<`$])/g) ?? []);
  for (const text of texts) if (/[a-z]{2,} [a-z]/i.test(text) && !/[=;(){}]/.test(text)) assert.doesNotMatch(text, / cards?[ .,!?"]| cards?$/i, text);
});

test("D801: everybody begins with one wood and one stone, and with War with one wood and one bronze", () => {
  for (const players of [2, 3, 4]) {
    const goods = (war) => Game.for(players, null, true, undefined, war).civilisation.goods;
    same(goods(false), Array(players).fill({ W: 1, O: 0, L: 0, M: 1, B: 0 }));
    same(goods(true), Array(players).fill({ W: 1, O: 0, L: 0, M: 0, B: 1 }));
  }
  for (const war of [false, true]) {
    const game = Game.for(2, null, true, undefined, war);
    assert.equal(game.canGive, false, "it is no gift for Athena before anybody has laid a tile");
  }
  assert.match(readAloud(html), /Everybody begins with <b>1 wood and 1 stone<\/b>/);
});

test("D803: at most a quarter of the tiles have a city, in every length of the game", () => {
  for (const [length, count, city] of [["normal", 96, 24], ["long", 144, 35], ["mayhem", 192, 46]]) {
    const { cards } = Game.for(2, null, true, read("LENGTHS")[length]).pile;
    same([cards.length, cards.filter((edges) => edges.includes("C")).length], [count, city], length);
  }
});

test("D804: the words of a land show the goods as pictures, with their names only for a screen reader", () => {
  const page = pageOf([["PPOP", 0, 1]]), { explainer } = page;
  const says = explainer.land(page.game.board.at(0, 1), "O", [50, 90]);
  assert.match(says, /gets <b><span class="good">2<svg class="given"[\s\S]*?<\/svg><span class="hidden"> wood<\/span><\/span> <span class="good">1<svg class="given"/);
  assert.doesNotMatch(words(says.replace(/<span class="hidden">[^<]*<\/span>/g, "")), /\b(wood|oil)\b/);
  assert.match(words(says), /gets 2 wood 1 oil/);
  assert.match(says, /<b>taverna<\/b> \(<span class="good"><svg class="given"[\s\S]*?<\/svg><span class="hidden"> wood<\/span>\+<svg/);
});

test("D805: in every popup a price or a payment is a number and a symbol, and a screen reader hears the name", () => {
  const { inSymbols } = Explainer;
  assert.match(inSymbols("She needs <b>{5 fish}</b>."), /^She needs <b><span class="good">5<svg class="given"[\s\S]*?<\/svg><span class="hidden"> fish<\/span><\/span><\/b>\.$/);
  assert.match(inSymbols("{no stone}"), /^<span class="good">no <svg/);
  assert.match(inSymbols("{2 stones, named}"), /<span class="hidden"> stone<\/span><span aria-hidden="true"> stones<\/span>/, "the word stays beside its picture");
  assert.equal(inSymbols("no goods here"), "no goods here");
  assert.match(Explainer.plate("", "0 0 1 1", "Scylla", "{5 fish}"), /class="given"/);
  assert.match(read("AGES")[2].can, /for \{wood\} and \{oil\}[\s\S]*\{5 fish\}/);
  assert.match(scripts.at(-1).code, /querySelector\("\.can"\)\.innerHTML = Explainer\.inSymbols\(can\)/);
  assert.match(read("Scene").picture("scylla", 4), /She needs 5<\/text><g[\s\S]*>\. Each one brings points!<\/text>/);
});

test("D805: a price or a payment is a word nowhere, only where one learns the goods, and stone that nobody pays stays a word", () => {
  const texts = [html.match(/<div id="civRules"[\s\S]*?<!-- the end/)[0], html.match(/<div id="warRules"[\s\S]*?<\/div>/)[0], JSON.stringify(read("AGES"))];
  for (const text of texts) assert.doesNotMatch(text.replace(/\{[\w, ]+\}/g, ""), /(\d|no|\+|gives|with|never) (<b>)?(wood|oil|fish|stone|bronze)\b/i);
  for (const good of Object.values(read("GOODS"))) assert.equal([...texts[0].matchAll(new RegExp(`\\{\\d ${good}s?, named\\}`, "g"))].length, 1, good);
  assert.match(read("CREATURES").medusa.does, /is <b>stone<\/b>/);
});
