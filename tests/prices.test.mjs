// The price list on the chest, the number at the feet of Athena, and the letters inside the page.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Board, Card, Civilisation, Game, Landscape, Pile, Rival } = loadRules();
const { Banner, Painter, PriceList, Statue, controlsOf, pageWith } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// A game with the extension, in which a finished land of players 1 and 2 lies, and player 1 owns these goods.
function gameWith(goods, { land = "C", rival = null, age = 1 } = {}) {
  const pile = Object.assign(new Pile(), { cards: Array(40).fill("PPPP") });
  const game = new Game(pile, new Card(`PP${land}P`), 2, rival, true), { civilisation } = game;
  game.board.put(new Card(`${land}PPP`), 1, 0, 2);
  game.board.at(0, 0).player = 1;
  civilisation.cardLaid(Landscape.finishedAt(game.board, 1, 0), game.board.at(1, 0), 2);
  for (const own of civilisation.goods) for (const good in own) own[good] = 0;
  Object.assign(civilisation.goods[0], goods);
  while (civilisation.ages.age < age) civilisation.ages.addBuilding();
  return game;
}
const listFor = (game, player = 1) => game.civilisation.pricesFor(player);
const named = (list, kind) => list.find((one) => one.kind === kind);

test("D375: it tells for every building which goods are there, whether there is a place, and whether both are", () => {
  const list = listFor(gameWith({ W: 1, L: 2 }));
  same(list.map(({ kind }) => kind), ["theatre", "agora", "harbour", "taverna", "temple", "gift"]);
  same(named(list, "theatre").goods, [{ good: "M", isThere: false }, { good: "W", isThere: true }]);
  same(["theatre", "agora", "harbour", "temple", "gift"].map((kind) => [named(list, kind).site !== null, named(list, kind).isReady]),
    [[true, false], [false, false], [false, false], [false, false], [false, false]]);
  const rich = listFor(gameWith({ W: 1, O: 1, L: 1, M: 1 }));
  same(rich.filter(({ isReady }) => isReady).map(({ kind }) => kind), ["theatre", "gift"]);
});

test("D375: a city that has a building is no place any more, and somebody else's never was one", () => {
  const game = gameWith({ W: 2, M: 2 }), { civilisation } = game, [site] = civilisation.sites;
  assert.equal(named(listFor(game), "theatre").site, site);
  civilisation.build(site, "theatre", 1);
  assert.equal(named(listFor(game), "theatre").site, null);
  const other = gameWith({ W: 1, M: 1 });
  other.civilisation.sites[0].owners = [2];
  same([named(listFor(other), "theatre").isReady, named(listFor(other, 2), "theatre").site !== null], [false, true]);
});

test("D375: a small temple is a place until it has grown", () => {
  const game = gameWith({ O: 5, M: 5 }), { civilisation } = game, places = [];
  civilisation.addSite("T", new Set([{ row: 0, column: 0, card: new Card("PPRP"), player: 1 }]), [1]);
  for (let i = 0; i < 3; i++) {
    const { site } = named(listFor(game), "temple");
    places.push(site !== null);
    if (site) civilisation.build(site, "temple", 1);
  }
  same(places, [true, false, false]);
});

test("D375: in the Classical Age the wonders that are left stand below the gift", () => {
  const game = gameWith({ W: 2, O: 2, M: 2 }, { land: "L", age: 3 }), list = listFor(game);
  same(list.map(({ kind }) => kind).slice(5), ["gift", "lighthouse", "oracle", "stadium"]);
  same([named(list, "lighthouse").isReady, named(list, "oracle").isReady], [true, false]);
  game.civilisation.build(named(list, "lighthouse").site, "lighthouse", 1);
  same(listFor(game).map(({ kind }) => kind).slice(5), ["gift", "oracle", "stadium"]);
});

test("D375: what is ready is just what the hammers and Athena offer, in whole games", () => {
  // The list is for new buildings. An upgrade has a line of its own below them (D856).
  for (let round = 0; round < 6; round++) {
    const game = Game.for(2, null, true);
    while (!game.over) {
      const { civilisation, player } = game, ready = listFor(game, player).filter(({ isReady }) => isReady).map(({ kind }) => kind);
      const offered = new Set(civilisation.sites.filter(Civilisation.isFree).flatMap((site) => [...civilisation.choicesFor(site, player)]));
      if (civilisation.canGive(player)) offered.add("gift");
      same([...ready].sort(), [...offered].sort());
      const [site] = game.sitesToBuild;
      if (site && round % 2 === 0) game.build(site, civilisation.choicesFor(site, player)[0]);
      else if (game.canGive) game.give();
      if (game.isLastRound) game.throwAll();
      if (game.isPileOut) continue;
      game.reveal();
      while (game.places.length === 0) game.turn();
      const { row, column } = game.places[Math.floor(Math.random() * game.places.length)];
      game.choose(row, column);
      game.choose(row, column);
    }
  }
});

test("D376: a line is gold only for whoever has the turn, before the card", () => {
  const game = gameWith({ W: 1, M: 1 }), list = pageWith(game).priceList, gold = (player) => list.picture(player).match(/class="price ready"/g)?.length ?? 0;
  same([gold(1), gold(2)], [1, 0]);
  Object.assign(game.civilisation.goods[1], { W: 1, M: 1 });
  assert.equal(gold(2), 0, "it is not their turn");
  game.reveal();
  assert.equal(gold(1), 0, "the card is there already");
  assert.ok(!/undefined|NaN|null/.test(list.picture(1)));
  assert.ok(!/undefined|NaN|null/.test(pageWith(gameWith({}, { age: 3 })).priceList.picture(1)));
});

// A stand-in for the page that writes down what happens.
const thing = (...selectors) => { const element = { dataset: {} }; element.closest = (asked) => (selectors.includes(asked) ? element : null); return element; };
function pageFor(game) {
  const said = [];
  const page = { game, changing: false, waitsForAge: false, openSite: null, statue: { isAsked: false }, banner: { inOther: 2 }, draw() {}, view: { bringIntoView: () => said.push("moves there") }, priceList: { open: (player) => said.push(`list ${player}`), close: () => said.push("closes") } };
  return { page, said, controls: Object.assign(controlsOf(page), { focusOn() {} }) };
}
const GOODS_TOKEN = `[data-token]:not([data-token="coin"])`;

test("D379: while a coin helps, a tap on the coin takes it, and a tap on the goods opens the list", () => {
  const { page, said, controls } = pageFor(gameWith({}));
  const { game } = page;
  controls.tapPurse(thing());
  same(said, ["list 1"], "no card yet, so the coin does not help");
  Object.defineProperty(game, "canPay", { value: true });
  game.takeCoin = () => said.push("coin");
  controls.tapPurse(thing(GOODS_TOKEN));
  controls.tapPurse(thing());
  same(said, ["list 1", "list 1", "coin"]);
});

test("D379: without the extension a tap on the coins only takes a coin", () => {
  const { page, said, controls } = pageFor(new Game());
  page.game.takeCoin = () => said.push("coin");
  controls.tapPurse(thing());
  same(said, ["coin"]);
});

test("D378: a tap on the chest of somebody who waits opens their list, also around the table", () => {
  const { said, controls } = pageFor(gameWith({}));
  controls.tapOther(thing(".purse"));
  controls.tapOther(thing());
  const bar = { dataset: { player: "3" } };
  controls.tapBars({ closest: (asked) => (asked === ".purse" || asked === ".bar" ? bar : null) });
  same(said, ["list 2", "list 3"]);
});

test("D378: a tap anywhere closes the list, and a tap on a gold line also opens the choice there", () => {
  const { page, said, controls } = pageFor(gameWith({ W: 1, O: 1, M: 1 }));
  controls.tapPrices(thing(".price"));
  same([said, page.openSite], [["closes"], null]);
  const gold = (kind) => { const line = thing(".price.ready"); line.dataset.kind = kind; return line; };
  controls.tapPrices(gold("theatre"));
  assert.equal(page.openSite, page.game.civilisation.sites[0]);
  controls.tapPrices(gold("gift"));
  same([page.openSite, page.statue.isAsked], [null, true]);
  same(page.game.score.totals, [0, 0]);
});

test("D380: the computer has no list, and without the extension nobody has one", () => {
  const opens = (game, player) => pageWith(game).priceList.isFor(player);
  same([opens(gameWith({}), 2), opens(gameWith({}, { rival: new Rival("Owl") }), 2), opens(gameWith({}, { rival: new Rival("Owl") }), 1), opens(new Game(), 1)], [true, false, true, false]);
});

test("D382: at the feet of Athena stands how many stones are missing, and nothing when she is finished", () => {
  const words = (missing) => Statue.missingPicture(missing, 180).replace(/<[^>]*>/g, "");
  same([words(6), words(12), words(0)], ["6", "12", ""]);
  assert.match(Statue.missingPicture(5, 180), /rotate\(180\)/);
});

test("D383: what is built is not wider than its card", () => {
  const widths = { theatre: 80, agora: 76, harbour: 72, taverna: 84, temple: 94, lighthouse: 60, oracle: 80, stadium: 80 };
  for (const kind in widths) assert.ok(widths[kind] * Painter.sizeOnMap(kind) <= 100, kind);
  assert.ok(76 * Painter.sizeOnMap("agora") <= 72);
});

test("D381: the letters stand in the page, and it asks no other server for anything", () => {
  const faces = html.match(/@font-face\s*\{[^}]*\}/g);
  same(faces.map((face) => face.match(/font-family: "([^"]+)"/)[1]), ["Commissioner", "GFS Didot"]);
  for (const face of faces) assert.match(face, /src: url\(data:font\/woff2;base64,d09GMg/);
  assert.doesNotMatch(html, /<link[^>]*href="https?:|@import|src="https?:|url\(["']?https?:|googleapis|gstatic/);
  const asked = [...html.matchAll(/\bfetch\(([^,)]*)/g)].map(([, address]) => address);
  assert.ok(asked.every((address) => address === "Update.address"), "it only asks for itself: see step 51");
});
