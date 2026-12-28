// Step 33: Medusa's grey stone, who turns her back, and what one sees of it. Also the glitter of Circe.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const { Card, Game, Pile, Rival } = loadRules();
const { Life, Painter, ScourgeScene, pageWith } = loadPage(), { inGrey } = Painter;
const code = scripts.at(-1).code;
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const placed = (edges, row, column, player = 1) => ({ card: new Card(edges), row, column, player });
const siteOn = (land, card, building = null) => ({ land, cards: new Set([card]), owners: [1], building, wonder: null });

// A map of meadow, seven cards wide and five high, with Medusa on this square, or without her.
function gameWith(place = { row: 2, column: 2 }, cards = []) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPPP") }), new Card("PPPP"), 2, null, true);
  for (let row = 0; row < 5; row++) for (let column = 0; column < 7; column++) game.board.put(new Card("PPPP"), row, column, 1);
  for (const [edges, row, column, player = 1] of cards) game.board.put(new Card(edges), row, column, player);
  while (game.civilisation.ages.age < 3) game.civilisation.ages.addBuilding();
  game.civilisation.evenings = [];
  Object.assign(game.civilisation.scourges, { awaited: [], ...(place && { out: "medusa", place }) });
  return game;
}

test("D508: her card and the eight around it are grey, and only while she is out", () => {
  const { board, scourges } = gameWith();
  const grey = () => board.cards.filter((one) => scourges.isGrey(one)).map(({ row, column }) => `${row}${column}`);
  same(grey(), ["11", "12", "13", "21", "22", "23", "31", "32", "33"]);
  scourges.transform();
  same(grey(), []);
  Object.assign(scourges, { out: "scylla", place: { row: 2, column: 2 } });
  same(grey(), []);
});

test("D508: a land with one grey card is stone, and nobody builds there", () => {
  const { civilisation, scourges } = gameWith();
  const [near, far] = [siteOn("C", placed("CPPP", 1, 3)), siteOn("C", placed("CPPP", 0, 3))];
  civilisation.sites.push(near, far);
  Object.assign(civilisation.goods[0], { W: 1, M: 1 });
  same([near, far].map((site) => scourges.turnsToStone(site)), [true, false]);
  same([near, far].map((site) => civilisation.choicesFor(site, 1)), [[], ["theatre"]]);
});

test("D509: in the evening nothing on grey cards pays: no agora, no trade road and no ship", () => {
  const paid = (place) => {
    const { civilisation } = gameWith(place);
    const harbour = placed("LPPP", 2, 3), agora = placed("RRRP", 1, 1), road = placed("RPRP", 3, 3);
    civilisation.sites.push(siteOn("V", agora, { kind: "agora", player: 1 }), siteOn("L", harbour, { kind: "harbour", player: 1 }));
    civilisation.roads.push({ cards: new Set([road]), owners: [1] });
    civilisation.newShips.push({ player: 1, row: 1, column: 2 });
    return civilisation.payToday().length;
  };
  same([paid(null), paid({ row: 2, column: 2 }), paid({ row: 0, column: 6 }), paid({ row: 4, column: 4 })], [4, 0, 4, 3]);
});

test("D510: a closed lake turns her back however far away it is, and a lake that stays open does not", () => {
  const lay = (edges) => {
    const game = gameWith({ row: 4, column: 0 }, [["PLPP", 0, 6]]);
    game.hand = new Card(edges);
    for (let i = 0; i < 2; i++) game.choose(0, 7);
    return game;
  };
  const [closed, open] = [lay("PPPL"), lay("PLPL")];
  same([closed.scourges.out, open.scourges.out], [null, "medusa"]);
  same(closed.score.lastExtras.map(({ player, points }) => [player, points]), [[1, 5]]);
});

test("D511: the Owl and the Fox count 5 points for a card that closes a lake", () => {
  const worth = (out, edges) => {
    const { board, scourges } = gameWith(undefined, [["PLPP", 0, 6]]);
    scourges.out = out;
    return Rival.lay({ board, scourges, coins: [0, 0], player: 2 }, { edges, row: 0, column: 7 })[1];
  };
  assert.equal(worth("medusa", "PPPL") - worth(null, "PPPL"), 5);
  assert.equal(worth("medusa", "PLPL") - worth(null, "PLPL"), 0);
});

const colorsOf = (picture) => [...picture.matchAll(/#[0-9a-f]{3,8}\b(?!\))/gi)].map(([color]) => color);
test("D512: grey cards and buildings are drawn with grey colours and with cracks, and only the flag keeps its own", () => {
  const theatre = placed("CPPP", 2, 1);
  const game = gameWith(undefined, [["CPPP", 2, 1], ["LRMO", 1, 2], ["LRMO", 0, 5]]);
  game.civilisation.sites.push(siteOn("C", theatre, { kind: "theatre", player: 1 }));
  const { painter } = pageWith(game), pictures = painter.cardsOnMap().split('<g class="card').slice(1);
  const isGrey = (one) => game.scourges.isGrey(one);
  game.board.cards.forEach((one, i) => {
    assert.equal(colorsOf(pictures[i]).length === 0, isGrey(one), `${one.row},${one.column}`);
    assert.equal(pictures[i].includes("cracks"), isGrey(one));
  });
  const [building, flag] = painter.buildingsPicture().split('<g class="flag">');
  same(colorsOf(building), []);
  assert.ok(colorsOf(flag).length > 0);
});

test("D512: every way to write a colour becomes grey, and the name of a clip stays", () => {
  same(inGrey('<path fill="#fff" stroke="#14233f99" clip-path="url(#clip12)"/>'), '<path fill="rgb(221,221,226)" stroke="rgba(71,71,76,0.6)" clip-path="url(#clip12)"/>');
  assert.doesNotMatch(html, /\.stone[^}]*filter/);
});

test("D513: people and animals on a grey card are grey and stand still, and the others go on", () => {
  const roads = [["PRPR", 2, 2], ["PRPR", 0, 5], ["OOOO", 1, 1], ["OOOO", 0, 0]];
  const game = gameWith(undefined, roads), page = pageWith(game);
  page.view.cardAt = (x, y) => game.board.at(Math.floor(y / 100), Math.floor(x / 100));
  const { walkers, animals } = page.life.whoLives(), all = [...walkers, ...animals];
  const on = (row, column) => all.filter(({ cards }) => [...cards].some((one) => one.row === row && one.column === column));
  for (const [row, column, isStone] of [[2, 2, true], [0, 5, false], [1, 1, true], [0, 0, false]]) {
    const here = on(row, column);
    assert.ok(here.length > 0);
    for (const one of here) {
      assert.equal(one.isStone, isStone);
      assert.equal(colorsOf(one.picture).length === 0, isStone);
      if (one.land !== "R") continue;
      const { far } = one;
      page.life.living = [one];
      for (let i = 0; i < 20; i++) page.life.step(0.1);
      assert.equal(one.far === far, isStone);
    }
  }
});

test("D513: a boat on a grey card waits, and goes on from there", () => {
  const game = gameWith(undefined, [["PPPP", 2, 2]]), { life } = pageWith(game), boat = game.board.at(2, 2);
  boat.card.ferry = 1;
  const at = () => life.boatNow(boat).at;
  life.time = 7;
  const before = at();
  for (let i = 0; i < 80; i++) life.step(0.1);
  assert.ok(Math.abs(at() - before) < 1e-6);
  game.scourges.transform();
  const places = new Set(Array.from({ length: 200 }, () => { life.step(0.1); return Math.round(at()); }));
  assert.ok(places.size > 5);
});

test("D515: Medusa is larger", () => {
  assert.match(pageWith(gameWith()).scourgeScene.picture(), /class="scourge medusa"><g transform="scale\(1.9\)"/);
});

test("D516: the welcome and the rules say that a lake must be closed, and the rules that grey is stone", () => {
  const welcome = loadPage().Welcome.newsOf(3).map(([, , text]) => text).join(" "), rules = html.match(/data-picture="medusa".*/)[0];
  assert.match(rules, /grey/);
  for (const text of [welcome, rules]) {
    assert.match(text, /close.{0,12}lake/i);
    assert.doesNotMatch(text, /in her row/);
  }
});

const starsOf = (picture) => [...picture.matchAll(/class="star" transform="translate\((-?[\d.]+),(-?[\d.]+)\) scale\(([\d.]+)\)"/g)].map(([, ...numbers]) => numbers.map(Number));
test("D525: Circe leaves glitter where she walked, larger near her, and nothing before she has walked", () => {
  const way = [{ row: 0, column: 0 }, { row: 0, column: 1 }, { row: 1, column: 1 }];
  const all = starsOf(Life.glitter(way, 99, 0));
  assert.equal(all.length, 24);
  for (const [x, y] of all) assert.ok(Math.min(Math.abs(y - 50), Math.abs(x - 150)) <= 10, `${x},${y}`);
  const size = (part) => part.reduce((sum, [, , one]) => sum + one, 0);
  assert.ok(size(all.slice(12)) > size(all.slice(0, 12)));
  assert.equal(Life.glitter(way, 0, 0), "");
  const half = starsOf(Life.glitter(way, 1.5, 0)).length;
  assert.ok(half > 0 && half < 24);
  assert.equal(Life.glitter([way[0]], 99, 0), "");
  assert.doesNotMatch(Life.glitter(way, 99, 0), /<line|marker|stroke-dasharray/);
});

test("D514: no line flies from the lake to Medusa, but glitter", () => {
  const picture = ScourgeScene.magic(300, 100, 0.7, { x: 0, y: 0 });
  assert.ok(starsOf(picture).length > 5);
  assert.doesNotMatch(picture, /class="beam"/);
});
