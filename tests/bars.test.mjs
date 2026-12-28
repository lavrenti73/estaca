// The nameplate bars, the strong colours, the calmer map, and what the page shows of scourges and new places.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts, readAloud } from "./load.mjs";

const { Card, Civilisation, Game, Pile, Rival } = loadRules();
const { Banner, Life, Painter, PriceList, ScourgeScene, Signs, Statue, View, controlsOf, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const code = scripts.at(-1).code;
const constant = (name) => Number(code.match(new RegExp(`const ${name} = ([\\d.]+)`))[1]);
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const COLOURS = ["#d62f1f", "#1f5fd0", "#f7b500", "#00915a"];
const placed = (edges, row, column, player = 1) => ({ card: new Card(edges), row, column, player });
const siteOn = (land, ...cards) => ({ land, cards: new Set(cards), owners: [1, 2], building: null, wonder: null });
const GOODS = (W, O, L, M, B = 0) => ({ W, O, L, M, B });

function gameWith({ players = 2, goods = {}, age = 1, sites = [], rival = null, ...scourge } = {}) {
  const pile = Object.assign(new Pile(), { cards: Array(30).fill("PPPP") });
  const game = new Game(pile, new Card("PPPP"), players, rival, true), { civilisation } = game;
  civilisation.ages.statue = [5, 11, 4, 9];
  while (civilisation.ages.age < age) civilisation.ages.addBuilding();
  Object.assign(civilisation.goods[0], goods);
  civilisation.sites.push(...sites);
  Object.assign(civilisation.scourges, scourge);
  return game;
}

// ---------- The bars

test("D387: the own points stand on a plate in the own colour, the others smaller and without a box", () => {
  const chips = pageWith(gameWith({ players: 4 })).banner.chips(2, 2);
  const boxes = [...chips.matchAll(/<div class="player player(\d)([^"]*)"/g)].map(([, player, more]) => [Number(player), more.trim().split(" ")]);
  same(boxes, [[2, ["mine", "plate", "now"]], [1, [""]], [3, [""]], [4, [""]]]);
});

// How wide the groups of a bar are at most, with the sizes of the style sheet. A digit is at most .6 of its size wide.
test("D387: four players with points of three digits fit in the shortest bar around a table", () => {
  const size = (selector, property) => {
    const rule = css.split("\n").find((line) => line.trim().startsWith(selector + " {"));
    assert.ok(rule, selector);
    return Number(rule.match(new RegExp(`[ ;{]${property}: (?:0 )?([\\d.]+)px`))[1]);
  };
  const { long } = View.seatsFor({ width: 760, height: 600 }, 4)[0], digits = (font) => 3 * 0.6 * font;
  const own = size(".tight:not(.over) .player.mine > .flag", "width") + digits(size(".tight:not(.over) .player.mine b", "font-size")) + 25;
  const left = size(".tight:not(.over) .bar", "grid-template-columns");
  const chest = 6 * size(".tight .token", "width") + 5 * size(".tight .purse", "gap");
  assert.ok(own <= left, `${own} of ${left} pixels`);
  assert.ok(left + chest + 2 * 50 + 12 + 3 * 7 <= long, `of ${long} pixels`);
});

test("D389: the four colours are the same in the bars, on the flags, on Athena and on the points", () => {
  COLOURS.forEach((colour, i) => {
    assert.match(css, new RegExp(`--player${i + 1}: ${colour};`));
    assert.ok(Banner.flag(i + 1).includes(`fill="${colour}"`));
  });
  const ages = { age: 1, stones: [1, 2, 3, 4], missing: 2 };
  for (const colour of COLOURS) assert.ok(Statue.athena(ages).includes(`fill="${colour}"`));
  assert.doesNotMatch(html, /#231d2b;\s*--mark|--player4: #231d2b/);
});

test("D390: only the own bar of whoever has the turn shows the border, and the shared panel shows it around one plate", () => {
  const { banner } = pageWith(gameWith({ players: 4 })), marked = (chips) => [...chips.matchAll(/player(\d)[^"]* now/g)].map(([, player]) => Number(player));
  same([marked(banner.chips(3, 3)), marked(banner.chips(1, 3)), marked(banner.chips(0, 3)), marked(banner.chips(0, 0))], [[3], [], [3], []]);
  assert.match(css, /\.player\.now \{ box-shadow: 0 0 0 3\.5px var\(--now\); \}/);
  assert.match(css, /--now: #fffbe8;/);
});

test("D435: a new game takes away the bars of the last one before it gives out the seats", () => {
  const order = [], bars = { set innerHTML(text) { order.push(`bars "${text}"`); } };
  screen.elements = { bars, civRules: {} };
  const page = pageWith(gameWith({ players: 3 }));
  for (const [name, does] of [["painter", ["forget"]], ["life", ["begin"]], ["maze", ["begin"]], ["sky", ["beginNight", "raiseMoon"]], ["statue", ["begin"]], ["scene", ["begin"]], ["welcome", ["forget"]], ["banner", ["writeWhose"]]])
    page[name] = Object.fromEntries(does.map((one) => [one, () => {}]));
  page.settle = () => order.push("seats");
  try { page.start(gameWith({ players: 3 })); } catch (error) { if (!/classList/.test(error.message)) throw error; page.settle(); }
  same(order, [`bars ""`, "seats"]);
  screen.elements = {};
});

// ---------- The sky and the people

test("D392: a whole day takes at least 200 seconds, so that a game of six days has time for each", () => {
  assert.equal(constant("DAY_TIME"), 200);
  // Sun and moon cross a tablet, about 1100 pixels, in half a day.
  assert.ok(1100 / (constant("DAY_TIME") / 2) <= 12);
});

test("D396: at most two walkers on a road, a second worker from nine cards on, and two people in a city", () => {
  same([constant("WALKERS_AT_MOST"), code.match(/const TWO_WORKERS = (\d+)/)[1]], [2, "9"]);
  assert.match(code, /PEOPLE\.slice\(0, 2\)/);
  same([1, 4, 5, 8, 20].map((size) => Life.walkersFor(size)), [1, 1, 2, 2, 2]);
});

// ---------- Places and ships

test("D397: the theatre stands in the middle of the whole city, on a card with much city", () => {
  const row = siteOn("C", placed("PCPP", 0, 0), placed("PCPC", 0, 1), placed("PCCC", 0, 2), placed("PCPC", 0, 3), placed("PPPC", 0, 4));
  same(Painter.middleOf(row, "theatre"), { x: 250, y: 50 });
  const { x, y } = Painter.middleOf(siteOn("C", placed("PPCP", 0, 0), placed("CPPP", 1, 0)), "theatre");
  assert.ok(x === 50 && Math.abs(y - 100) <= 30, `${x}, ${y}`);
});

test("D394: a ship glides over its own lake only, 18 wide, 22 seconds each way, and nothing draws a line", () => {
  const lake = { ...siteOn("L", placed("PLPP", 0, 0), placed("PPPL", 0, 1)), building: { kind: "harbour", player: 1 } };
  const page = pageWith(gameWith({ age: 2, sites: [lake] })), picture = page.painter.shipsPicture();
  assert.equal(picture.match(/class="sailing"/g).length, 1);
  assert.doesNotMatch(picture, /stroke-dasharray/);
  const [x, y] = picture.match(/data-way="([^"]*)"/)[1].split(" ").map(Number);
  assert.ok(x > 0 && x < 200 && y > 0 && y < 100);
  const places = Array.from({ length: 45 }, (_, second) => Life.shipAt([x, y], second).x);
  assert.ok(Math.abs(Math.max(...places) - Math.min(...places) - 18) < 0.5);
  assert.ok(Math.abs(Life.shipAt([x, y], 0).x - Life.shipAt([x, y], 44).x) < 0.01);
});

test("D394: in the Bronze Age there are no ships yet", () => {
  const lake = { ...siteOn("L", placed("PPLP", 0, 0)), building: { kind: "harbour", player: 1 } };
  assert.equal(pageWith(gameWith({ sites: [lake] })).painter.shipsPicture(), "");
});

test("D401: the price list has one line for each building, with its place, and then the gift", () => {
  const picture = pageWith(gameWith()).priceList.picture(1);
  same([...picture.matchAll(/data-kind="(\w+)"/g)].map(([, kind]) => kind), ["theatre", "agora", "harbour", "taverna", "temple", "gift"]);
  assert.doesNotMatch(picture, /undefined|NaN|times/);
});

// ---------- Any three different goods

test("D443: in the evening a small sun sets first, after the points of the last card, and then come the points of the day", () => {
  const stage = (age) => { const { name, left } = Signs.eveningStage(age); return [name, left]; };
  same([-500, 0, 1199, 1200, 5199, 5200].map(stage), [["before", 500], ["sun", 1200], ["sun", 1], ["points", 4000], ["points", 1], ["over", 0]]);
});

test("D444: every number of the evening has a little setting sun, and the points of a card have none", () => {
  const { painter } = pageWith(gameWith()), [row, column] = [0, 0];
  painter.shipSpot = () => ({ x: 50, y: 50 }); // where a ship is on its lake does not matter here
  const suns = (picture) => picture.match(/class="day"/g)?.length ?? 0;
  const evening = painter.eveningPicture([{ row, column, player: 1, points: 1 }, { row, column, player: 2, points: 1, isShip: true }]);
  same([suns(evening), evening.match(/\+1</g).length], [2, 2]);
  assert.equal(suns(painter.pointsPicture({ row, column, player: 1, points: 3, extra: 2 })), 0);
});

test("D438: everything that one taps for a gift lies inside the box of the statue, however it is turned", () => {
  // Safari takes no tap outside the box of a picture, also when one can see something there.
  const [left, top, width, height] = html.match(/<svg id="statue" viewBox="([^"]+)"/)[1].split(" ").map(Number);
  for (const goods of [GOODS(1, 1, 1, 0), GOODS(1, 1, 1, 1)]) for (const turn of [0, 90, 180, 270]) {
    const page = pageWith(gameWith({ goods }));
    page.view.turnOf = () => turn;
    const picture = page.statue.pricePicture(1), [middleX, middleY] = picture.match(/translate\(([\d.]+),([\d.]+)\) rotate/).slice(1).map(Number);
    const spots = [...picture.matchAll(/class="offered[^>]*translate\((-?[\d.]+),(-?[\d.]+)\)"><circle r="([\d.]+)"/g)].map(([, ...numbers]) => numbers.map(Number));
    spots.push([0, 0, Number(picture.match(/class="reach" r="([\d.]+)"/)?.[1] ?? 54)]);
    for (const [x, y, r] of spots) {
      const [turnedX, turnedY] = { 0: [x, y], 90: [-y, x], 180: [-x, -y], 270: [y, -x] }[turn];
      const inside = middleX + turnedX - r >= left && middleX + turnedX + r <= left + width && middleY + turnedY - r >= top && middleY + turnedY + r <= top + height;
      assert.ok(inside, `turned by ${turn}: a circle at ${x},${y} is outside`);
    }
  }
});

test("D902: the goods of a gift touch neither each other nor the stones nor the pills, and one can tap them inside the box of the statue", () => {
  const [left, top, wide, high] = read("STATUE_BOX");
  for (const goods of [GOODS(1, 1, 1, 0), GOODS(1, 1, 1, 1), GOODS(1, 1, 0, 1, 1), GOODS(1, 1, 1, 1, 1)]) for (const turn of [0, 90, 180, 270]) {
    const page = pageWith(gameWith({ goods }));
    page.view.turnOf = () => turn;
    const picture = page.statue.pricePicture(1);
    const [, round] = picture.match(/class="plate" r="([\d.]+)"/).map(Number);
    const [, x, y, turned] = picture.match(/class="gift"[^>]*translate\(([\d.]+),([\d.]+)\) rotate\((\d+)\)/).map(Number);
    assert.equal(turned, turn);
    assert.ok(x - round >= left && x + round <= left + wide && y + round <= top + high, "Safari takes no tap outside the box");
    const spots = [...picture.matchAll(/translate\((-?[\d.]+),(-?[\d.]+)\)"><circle class="reach"/g)].map(([, ...numbers]) => numbers.map(Number));
    assert.ok(spots.length >= 3);
    for (const [i, [spotX, spotY]] of spots.entries()) {
      assert.ok(Math.hypot(spotX, spotY) + 19 <= round + 5, "at most a little over the edge");
      for (const [otherX, otherY] of spots.slice(0, i)) assert.ok(Math.hypot(spotX - otherX, spotY - otherY) >= 38, "two goods touch");
    }
    const [, pillsX, pillsY] = picture.match(/class="promise" transform="translate\(([\d.]+),([\d.]+)\)/).map(Number);
    assert.equal(pillsX, x);
    assert.ok(pillsY - (turn % 180 === 0 ? 16 : 60) >= y + round + 5, "the pills lie below the circle");
  }
});

test("D439: the offering takes a tap a little outside its circle too", () => {
  const picture = pageWith(gameWith({ goods: GOODS(1, 1, 1, 0) })).statue.pricePicture(1);
  const [, around] = picture.match(/class="around" r="([\d.]+)"/), [, circle] = picture.match(/class="plate" r="([\d.]+)"/);
  assert.ok(Number(around) > Number(circle));
});

test("D411: who has four kinds can change the choice with a tap, and who has three has nothing to choose", () => {
  const price = (goods) => pageWith(gameWith({ goods })).statue.pricePicture(1);
  const kept = (picture) => [...picture.matchAll(/class="offered( kept)?" data-good="(\w)"/g)].map(([, isKept, good]) => good + (isKept ? "-" : ""));
  same(kept(price(GOODS(2, 1, 3, 2))), ["W", "O-", "L", "M"]);
  same(kept(price(GOODS(0, 1, 3, 2))), []);
  assert.equal(price(GOODS(0, 1, 3, 2)).match(/class="offered/g)?.length ?? 0, 0);
});

test("D411: the price list says \"any 3\" and shows all four", () => {
  const picture = pageWith(gameWith()).priceList.picture(1), gift = picture.slice(picture.indexOf(`data-kind="gift"`));
  assert.match(gift, /any 3/);
  for (const good of ["wood", "oil", "fish", "stone"]) assert.ok(gift.includes(good), good);
});

const thing = (selector, dataset = {}, more = {}) => {
  const element = { dataset, ...more };
  element.closest = (asked) => (asked === selector || asked in more ? element : null);
  return element;
};
function pageFor(game) {
  const page = pageWith(game), said = [];
  Object.assign(page, { draw: () => said.push("draw"), changing: false, moving: false, opening: game.civilisation.ages.opening });
  return { page, said, controls: Object.assign(controlsOf(page), { focusOn() {}, closeMenu() {} }) };
}

test("D412: a tap on a bright good keeps it, and the next tap on the plate gives the others", () => {
  const { page, controls } = pageFor(gameWith({ goods: GOODS(1, 1, 1, 1) })), { game } = page;
  page.statue.isAsked = true;
  controls.tapStatue({ target: thing(".offered", { good: "W" }, { ".gift": true }) });
  same([page.kept, game.civilisation.goods[0]], ["W", GOODS(1, 1, 1, 1)]);
  controls.tapStatue({ target: thing(".gift") });
  same([game.civilisation.goods[0], page.kept], [GOODS(1, 0, 0, 0), null]);
});

test("D412: the same for a wonder", () => {
  const range = siteOn("M", placed("MPPP", 0, 5)), { page, controls } = pageFor(gameWith({ age: 3, sites: [range], goods: GOODS(1, 1, 1, 1), awaited: [] }));
  page.openSite = range;
  controls.tapMap({ target: thing(".offered", { good: "O" }, { ".choice": true }) });
  same([page.kept, range.wonder], ["O", null]);
  controls.tapMap({ target: thing(".choice", { kind: "oracle" }) });
  same([page.game.civilisation.goods[0], range.wonder.kind], [GOODS(0, 1, 0, 0), "oracle"]);
});

// ---------- The scourges

test("D425: the first tap on Scylla shows a fish and its points, the second one throws it", () => {
  const { page, controls } = pageFor(gameWith({ age: 2, goods: { L: 2 }, out: "scylla", place: { row: 0, column: 0 } })), { game, scourgeScene } = page;
  const scylla = thing(".scylla");
  controls.tapMap({ target: scylla });
  same([scourgeScene.isAsked, game.civilisation.goods[0].L], [true, 2]);
  assert.match(scourgeScene.picture(), /\+2/);
  controls.tapMap({ target: scylla });
  same([scourgeScene.isAsked, game.civilisation.goods[0].L, game.score.totals], [false, 1, [2, 0]]);
});

test("D425: a tap anywhere else closes that again, and who has no fish only gets a snap", () => {
  const { page, controls } = pageFor(gameWith({ age: 2, goods: { L: 1 }, out: "scylla", place: { row: 0, column: 0 } }));
  controls.tapMap({ target: thing(".scylla") });
  controls.tapMap({ target: thing(".card") });
  assert.equal(page.scourgeScene.isAsked, false);
  page.game.civilisation.goods[0].L = 0;
  let snaps = 0;
  page.scourgeScene.snap = () => { snaps++; };
  controls.tapMap({ target: thing(".scylla") });
  same([page.scourgeScene.isAsked, snaps, page.game.score.totals], [false, 1, [0, 0]]);
});

test("D424: five plates show how many fish she has had", () => {
  const plates = (eaten) => pageWith(gameWith({ age: 2, out: "scylla", place: { row: 0, column: 0 }, eaten })).scourgeScene.picture().match(/class="fed( full)?"/g).filter((one) => one.includes("full")).length;
  same([0, 1, 4].map(plates), [0, 1, 4]);
});

test("D428: what stands on Medusa's land is grey, and nothing else", () => {
  const theatre = (column) => ({ ...siteOn("C", placed("CPPP", 0, column)), building: { kind: "theatre", player: 1 } });
  const page = pageWith(gameWith({ age: 3, sites: [theatre(0), theatre(6)], out: "medusa", place: { row: 0, column: 0 } }));
  const looks = () => [...page.painter.buildingsPicture().matchAll(/class="building([^"]*)"/g)].map(([, more]) => more.trim());
  same(looks(), ["stone", ""]);
  page.game.scourges.transform();
  same(looks(), ["", ""]);
});

test("D432: the squares that would be her mirror carry a small mirror, while a card that closes a lake is in the hand", () => {
  const mirrors = (edges, square) => {
    const game = gameWith({ age: 3, out: "medusa", place: { row: 0, column: 0 } });
    game.board.put(new Card("PPLP"), 1, 0, 2);
    game.hand = new Card(edges);
    return pageWith(game).painter.squarePicture(square, null).includes("mirror");
  };
  same([mirrors("LPPP", { row: 2, column: 0 }), mirrors("LPLP", { row: 2, column: 0 }), mirrors("LPPP", { row: -1, column: 0 }), mirrors("CRPR", { row: -1, column: 0 })], [true, false, false, false]);
});

test("D433: the welcome names the new scourge, and \"How to play\" has lines for all that is new", () => {
  const { Welcome } = loadPage();
  for (const [age, name] of [[2, "Scylla"], [3, "Medusa"], [4, "Talos"]]) assert.ok(Welcome.newsOf(age).at(-1)[2].includes(name), name);
  const words = html.match(/<div id="civRules" hidden>[\s\S]*?<!-- the end of the extension -->/)[0].replace(/<[^>]*>/g, "");
  for (const word of ["Scylla", "Medusa", "village", "taverna", "3 different goods", "nymph", "mirror"]) assert.ok(words.includes(word), word);
});
