// Step 33: the wonders move by themselves, and do more after a tap.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Painter, Wonders, pageWith } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

function withWonder(kind, land) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(9).fill("PPPP") }), new Card("PPPP"), 2, null, true);
  game.board.put(new Card(land.repeat(4)), 0, 1, 1);
  const site = { land, cards: new Set([game.board.at(0, 1)]), owners: [1], building: null, wonder: { kind, player: 1 } };
  game.civilisation.sites.push(site);
  const page = pageWith(game), played = [];
  page.view.cardSize = 100;
  page.view.inside = (spot) => spot;
  page.sounds = { play: (name) => played.push(name) };
  const { x, y } = Painter.middleOf(site, kind);
  return { game, page, site, played, wonders: page.wonders, tap: () => page.wonders.tap(x, y), x, y };
}
const runnersIn = (picture) => picture.match(/class="runner/g)?.length ?? 0;
const at = (wonders, time) => wonders.pictureAt(time);

test("D521: one runner goes round the stadium in 7 seconds", () => {
  const { wonders } = withWonder("stadium", "O");
  assert.equal(runnersIn(at(wonders, 1)), 1);
  const place = (time) => at(wonders, time).match(/class="runner" transform="translate\(([^)]*)\)/)[1].split(",").map(Number);
  const [start, half, again] = [place(1), place(4.5), place(8)];
  assert.ok(Math.hypot(start[0] - half[0], start[1] - half[1]) > 15);
  assert.ok(Math.abs(start[0] - again[0]) < 0.5);
});

test("D521: after a tap three run, the crowd cheers once, and one of them wins with a wreath", () => {
  const { wonders, tap, played } = withWonder("stadium", "O");
  assert.ok(tap());
  assert.ok(tap(), "a second tap starts no second race");
  same(played, ["stadium"]);
  wonders.race.start = -2;
  assert.equal(runnersIn(wonders.pictureAt(0)), 3);
  assert.doesNotMatch(wonders.pictureAt(0), /wreath/);
  assert.equal(wonders.pictureAt(1.5).match(/class="wreath"/g).length, 1);
  assert.equal(runnersIn(wonders.pictureAt(7)), 1, "the race is over");
});

test("D521: each of the three can win, and who wins is in front at the end", () => {
  const winners = [0, 0.4, 0.9].map((chance) => new Wonders({}, () => chance).drawWinner());
  same(winners, [0, 1, 2]);
  for (const winner of winners) {
    const places = [0, 1, 2].map((one) => Wonders.farInRace(1, one, winner));
    assert.equal(places.indexOf(Math.max(...places)), winner);
  }
});

test("D522: six puffs rise from the oracle, and after a tap 16 and one of her sentences for 6.5 seconds, never the same twice", () => {
  const { wonders, tap, played } = withWonder("oracle", "M");
  const puffs = (time) => wonders.pictureAt(time).match(/<ellipse/g).length;
  assert.equal(puffs(0), 6);
  assert.equal(wonders.speechAt(0), "");
  const heard = [];
  for (let i = 0; i < 12; i++) {
    assert.ok(tap());
    heard.push(wonders.saying.text);
    wonders.saying.start = -3;
    if (i === 0) {
      assert.ok(wonders.pictureAt(0).includes("pythia") && puffs(0) >= 16);
      assert.ok(wonders.speechAt(0).includes("<text"));
      assert.equal(wonders.speechAt(4), "");
    }
    wonders.saying.start = -9;
  }
  heard.slice(1).forEach((one, i) => assert.notEqual(one, heard[i]));
  assert.equal(played.length, 12);
});

test("D522: no sentence of the oracle depends on the game", () => {
  const { game, wonders, tap } = withWonder("oracle", "M");
  const before = JSON.stringify([game.pile.cards, game.score.totals, game.player]);
  tap();
  assert.equal(JSON.stringify([game.pile.cards, game.score.totals, game.player]), before);
  assert.equal(typeof wonders.saying.text, "string");
});

test("D523: the lighthouse has a flame, and a tap on it is left to its light", () => {
  const { wonders, tap } = withWonder("lighthouse", "L");
  assert.notEqual(wonders.pictureAt(0), wonders.pictureAt(0.2));
  assert.equal(tap(), false);
});

test("D524: a wonder of stone, or with nothing moving, stands still", () => {
  for (const [kind, land] of [["stadium", "O"], ["oracle", "M"], ["lighthouse", "L"]]) {
    const { game, page, wonders, tap } = withWonder(kind, land);
    page.moving = false;
    same([wonders.pictureAt(1), tap()], ["", false]);
    page.moving = true;
    Object.assign(game.scourges, { out: "medusa", place: { row: 0, column: 0 } });
    same([wonders.pictureAt(1), tap()], ["", false]);
  }
  assert.match(html, /\.still #wonders/);
});

test("D524: what moves by itself is not drawn twice, and stands there when nothing moves", () => {
  const { page } = withWonder("stadium", "O");
  assert.match(page.painter.buildingsPicture(), /class="building alive"[\s\S]*class="byItself"/);
  assert.match(html, /body:not\(\.still\) \.building\.alive \.byItself \{ display: none; \}/);
});
