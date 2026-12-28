// The clean-up of the design: one form for each message, one meaning for each sign.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, readAloud } from "./load.mjs";

const { Card, Game } = loadRules();
const page63 = loadPage();
const { Banner, Crown, Explainer, Painter, PriceList, Statue, View, pageWith, read, screen } = page63;
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const rule = (selector) => css.split("\n").find((line) => line.trim().startsWith(`${selector} {`)) ?? "";
const words = (markup) => readAloud(markup).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const [pointsPill, eveningPill, statuePill, pillRow] = ["pointsPill", "eveningPill", "statuePill", "pillRow"].map((name) => read(name));

// A game with goods, in the middle of an age, and its page.
function pageOf({ players = 2, age = 1, goods = { W: 3, O: 3, L: 3, M: 3, B: 3 } } = {}) {
  const game = Game.for(players, null, true);
  Object.assign(game.civilisation.ages, { age });
  game.civilisation.goods.forEach((own) => Object.assign(own, goods));
  return { game, page: pageWith(game) };
}

test("D988: one pill for every number on the map: cream now, the sunset for every evening, the head of the statue for later", () => {
  const row = Painter.offerCard(80, 80, [pointsPill(6), eveningPill(1)], "");
  assert.match(row, new RegExp(`class="pill now"[^>]*><rect [^>]*height="32" rx="16" fill="#fff8e2"[\\s\\S]*\\+6<`));
  assert.match(row, /class="pill evening"[^>]*><rect [^>]*height="32" rx="16" fill="#ffb75e"[\s\S]*\+1</);
  assert.ok(row.includes(read("SETTING_SUN")));
  assert.ok(pillRow([statuePill(4, 1)]).includes(Statue.headAt(1)));
  const places = [...pillRow([pointsPill(6), eveningPill(1)]).matchAll(/class="pill \w+" transform="translate\((-?[\d.]+),0\)"><rect x="-([\d.]+)"/g)].map(([, x, half]) => [x - half, Number(x) + Number(half)]);
  assert.equal(places[1][0] - places[0][1], 8);
  assert.equal(places[0][0], -places[1][1], "the row stands in the middle");
});

test("D989: the same pill in every popup and in the price list, and a loss is red", () => {
  assert.equal(Explainer.points(6), `<b class="pill">+6</b>`);
  assert.match(Explainer.evening(2), /^<b class="pill sun"><svg[\s\S]*<\/svg>\+2/);
  assert.match(Explainer.evening(-2), /class="pill sun loss"/);
  assert.match(rule(".pill"), /height: 34px;.*border-radius: 17px/);
  assert.match(rule(".pill.sun"), /var\(--sunset\)/);
  const { page } = pageOf();
  assert.match(PriceList.pointsPicture("theatre", page.game.civilisation.ages), /class="pill">\+6<[\s\S]*class="pill sun"/);
});

test("D990: a building, an upgrade and a wonder are the same card, without a name", () => {
  const { page } = pageOf({ age: 3 });
  page.openSite = { building: null, cards: new Set() };
  const [house, wonder] = [page.painter.choicePicture("theatre", 0), page.painter.wonderPicture("oracle", 0)];
  const upgrade = page.painter.upgradePicture("theatre", 0);
  for (const card of [house, wonder, upgrade]) {
    assert.match(card, /<rect class="plate"[^>]*rx="20" fill="#fff8e2"/);
    assert.match(card, /class="pill evening"/);
    assert.doesNotMatch(card, /<text[^>]*>[A-Za-z]/, "no word");
    assert.doesNotMatch(card, /<circle r="\d+" fill="#fff"/, "no ring round a good");
  }
  assert.match(house, /class="pill now"/);
  assert.match(css, /\.choosing #statue\.small \{ visibility: hidden; \}/);
  assert.match(house, /aria-label="Build: theatre, for [^"]*6 points now, and 1 every evening/);
});

test("D991: over every place to build stands the same sign, and that of a wonder is golden", () => {
  const [house, wonder] = [Painter.buildSign(["theatre"]), Painter.buildSign(["oracle"])];
  const shape = (sign) => sign.match(/<rect class="glow" [^>]*>/)[0];
  assert.equal(shape(house), shape(wonder));
  assert.ok(house.includes(read("HAMMER")) && wonder.includes(read("HAMMER")));
  assert.match(wonder, /fill="#ffd36b"/);
  assert.ok(Painter.buildSign(["theatre"], true).includes(read("BIGGER")));
});

test("D992: a target shows its points in a pill, and nothing when it brings nothing", () => {
  assert.equal(Painter.lootSign(0), "");
  assert.match(Painter.lootSign(3), /class="pill now"[\s\S]*\+3</);
  const both = Painter.lootSign(6, [{ kind: "theatre" }]);
  assert.equal(both.split('class="pill').length - 1, 1, "one pill holds both");
  assert.ok(both.includes(read("BUILDING_PICTURE").theatre));
});

test("D993: the gift is the same card, with its points now and later", () => {
  const { page } = pageOf({ goods: { W: 1, O: 1, L: 1, M: 0, B: 0 } });
  const gift = page.statue.pricePicture(1);
  assert.match(gift, /<rect class="plate"[^>]*rx="20"[\s\S]*class="pill now"[\s\S]*\+3<[\s\S]*class="pill finished"[\s\S]*\+4</);
});

test("D994: the popup of the statue has her head, her name and one line", () => {
  const { page } = pageOf(), popup = page.explainer.statue();
  assert.equal(popup.split("<dt").length - 1, 1);
  assert.equal(words(popup), "Athena A gift : 3 of wood oil fish stone bronze = +3 +4 when the statue is finished");
  assert.equal(popup.split('class="pill').length - 1, 2);
  assert.doesNotMatch(words(popup), /missing|building|Scylla/);
  const said = [];
  page.explainer.show = (one) => said.push(one);
  page.moving = false;
  screen.elements.statue = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 200 }) };
  page.statue.poke();
  assert.deepEqual(said, [popup], "a poke opens the same one");
});

test("D996: a coin for a road across, and the plug of Talos has no plus", () => {
  for (const name of ["guard", "balloon"]) assert.ok(Explainer.creatureRows(name)[0][1].includes(read("CROSSING")), name);
  assert.ok(pageOf().page.explainer.meadow().includes(read("CROSSING")));
  assert.doesNotMatch(read("PLUG_PICTURE"), /H2\.\d+M0/);
});

test("D997: a place where one can build two things shows the goods and both pills of each", () => {
  const { page, game } = pageOf();
  game.civilisation.choicesFor = () => ["theatre", "catapult"];
  const popup = page.explainer.placeToBuild({ building: null });
  assert.equal(words(popup), "Build here Theatre : stone wood +6 +1 in the evening Catapult : bronze wood +3 +1 in the evening");
});

test("D998: the price list has no sentence and no ticks, and says bronze and upgrades once", () => {
  for (const [age, says] of [[1, "bronze in a gift or a wonder = +5"], [3, /= \+5 ?pay the same again for an upgrade = \+3 in the evening$/]]) {
    const { page } = pageOf({ age }), list = page.priceList.picture(1);
    if (typeof says === "string") assert.ok(words(list).endsWith(says), words(list).slice(-120));
    else assert.match(words(list), says);
    assert.doesNotMatch(words(list), /Build before/);
  }
  assert.doesNotMatch(css, /#prices[^{]*::after/);
});

test("D999: during a game a bar shows only its own points, and a screen reader still reads the others", () => {
  assert.match(rule("body:not(.over) .others"), /width: 1px; height: 1px; overflow: hidden; clip-path: inset\(50%\)/);
  const { page } = pageOf({ players: 4 });
  const chips = page.banner.chips(1, 1);
  assert.equal(chips.split('class="others"')[0].split('class="player ').length - 1, 1);
  assert.equal(chips.split('class="player ').length - 1, 4);
});

test("D1000: the column for the points is as wide as the tile, the pile and the menu together", () => {
  const columns = (selector) => rule(selector).match(/\/ (\d+)px 1fr ([\dpx ]+)/);
  for (const selector of [".low:not(.over) #panel", ".table:not(.over) #panel", ".table:not(.over) .bar"]) {
    const [, left, right] = columns(selector), parts = right.trim().split(" ").map(parseFloat);
    assert.equal(Number(left), parts.reduce((sum, one) => sum + one, 0) + 16 * (parts.length - 1), selector);
  }
});

test("D1001: \"All\" is there only when a tile lies outside the screen", () => {
  const { page, game } = pageOf(), looks = {};
  game.board.put(new Card("PPPP"), 0, 1, 1);
  screen.elements.all = { classList: { toggle: (name, isOn) => { looks[name] = isOn; } } };
  screen.elements.message = { children: [{}, {}] };
  const outside = (answer) => { page.view.isOutside = answer; page.banner.message = () => ({ toDo: "", small: "" }); page.banner.writeMessage(); return looks.useful; };
  assert.equal(outside(() => false), false);
  assert.equal(outside(({ column }) => column === 1), true);
  assert.match(css, /#zoom #all:not\(\.useful, \.needed\) \{ visibility: hidden; \}/);
});

test("D1002: gold means \"tap here\", for every player", () => {
  assert.match(rule(".square > rect"), /stroke: var\(--gold\)/);
  assert.match(rule("#statue .offer .halo"), /stroke: var\(--gold\)/);
  assert.match(rule("#hand:not(:disabled)::after"), /background: var\(--gold\)/);
  assert.match(rule(".glow"), /stroke: #ffc93c/);
});

test("D1003: the sky is blue by night and by day, and gold and rose at sunset", () => {
  const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const { Sky } = page63;
  for (const hour of [0, 0.5]) { const [r, , b] = rgb(Sky.skyAt(hour).top); assert.ok(b > 2 * r, `blue at ${hour}`); }
  const [r, g, b] = rgb(Sky.skyAt(0.75).bottom);
  assert.ok(r > g && g > b, "gold");
});

test("D1004: every window is the same paper, and one button has the colours of the sunset", () => {
  for (const selector of ["dialog", "#menu", "#sceneWords", "#plate", "#wrath"]) {
    const line = css.split("\n").find((one) => one.trim().startsWith(`${selector} {`) && one.includes("background"));
    for (const part of ["border: 3px solid var(--aegean)", "border-radius: var(--round)", "background: var(--paper)"]) assert.ok(line.includes(part), `${selector}: ${part}`);
  }
  assert.match(css, /dialog :is\(#enter, #playAgain, #end, #close, #update\) \{[^}]*background: var\(--sunset\)/);
  assert.doesNotMatch(css, /#1f5f73|#10243b|#356a94/);
});

test("D1005: the last window names the winner once, and its list has only the others", () => {
  const { page, game } = pageOf({ players: 3 });
  game.score.totals = [40, 71, 66];
  Object.defineProperty(game.score, "winners", { value: [2] });
  const shown = new Crown(page).words().replace(/<h2 class="hidden">[\s\S]*?<\/h2>/, "");
  assert.equal(shown.match(/Player 2/g).length, 1);
  assert.deepEqual([...shown.matchAll(/<b>(\d+)<\/b> points/g)].map(([, points]) => points), ["66", "40"]);
  assert.doesNotMatch(html, /Here are the new tiles/);
});
