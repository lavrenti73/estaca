// The lighthouse shines when somebody touches it, and where a wonder is possible the cheaper building is not offered.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Painter, pageWith } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const placed = (edges, column) => ({ card: new Card(edges), row: 0, column, player: 1 });

// Player 1 has a finished lake and a finished grove, and these goods.
function gameIn(age, [W, O, L, M]) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), new Card("PPPP"), 2, null, true);
  const { civilisation } = game;
  while (civilisation.ages.age < age) civilisation.ages.addBuilding();
  civilisation.goods[0] = { W, O, L, M };
  for (const [i, land] of ["L", "O"].entries())
    civilisation.sites.push({ land, cards: new Set([placed(`P${land}PP`, 2 * i + 1)]), owners: [1], building: null, wonder: null });
  return game;
}
const choices = ({ civilisation }) => civilisation.sites.map((site) => civilisation.choicesFor(site, 1));
const priceOf = ({ civilisation }, kind) => civilisation.pricesFor(1).find((one) => one.kind === kind);

test("D461: in the Classical Age a place offers only the wonder, if the player can build it now", () => {
  const game = gameIn(3, [2, 2, 2, 2]);
  same(choices(game), [["lighthouse"], ["stadium"]]);
  same([priceOf(game, "harbour").isReady, priceOf(game, "lighthouse").isReady], [false, true]);
  game.build(game.civilisation.sites[0], "harbour");
  assert.equal(game.civilisation.sites[0].building, null, "the cheaper one is refused too");
});

test("D461: without three different goods, or before that age, the building is offered as before", () => {
  same(choices(gameIn(3, [1, 0, 1, 0])), [["harbour"], []]);
  assert.ok(priceOf(gameIn(3, [1, 0, 1, 0]), "harbour").isReady);
  same(choices(gameIn(2, [2, 2, 2, 2])), [["harbour"], ["taverna"]]);
});

test("D461: once the lighthouse stands, the next lake offers a harbour again", () => {
  const game = gameIn(3, [5, 5, 5, 5]), { civilisation } = game;
  civilisation.sites.push({ ...civilisation.sites[0], cards: new Set([placed("PLPP", 7)]) });
  civilisation.build(civilisation.sites[0], "lighthouse", 1);
  same(choices(game), [[], ["stadium"], ["harbour"]]);
  assert.ok(priceOf(game, "harbour").isReady);
});

function withLighthouse() {
  const game = gameIn(3, [5, 5, 5, 5]), [site] = game.civilisation.sites;
  game.civilisation.build(site, "lighthouse", 1);
  const page = pageWith(game), { x, y } = Painter.middleOf(site, "lighthouse");
  return { game, page, life: page.life, x, y };
}

test("D460: a touch on the tower or its lamp lights it, for 4.5 seconds", () => {
  const { life, x, y } = withLighthouse();
  for (const high of [0, 25, 46]) assert.ok(life.lightUp(x, y - high));
  assert.equal(life.effects.length, 1, "a new touch starts the light again");
  const [{ draw, spots, lasts }] = life.effects;
  assert.equal(lasts, 4.5);
  same(spots, [[x, y - 46]]);
  assert.equal(draw(...spots[0], 2).match(/<path/g).length, 2);
});

test("D460: a touch beside it, or on a lighthouse of stone, gives no light, and the light changes nothing in the game", () => {
  const { game, life, x, y } = withLighthouse(), before = JSON.stringify([game.score.totals, game.player]);
  assert.equal(life.lightUp(x + 40, y), false);
  assert.ok(life.lightUp(x, y));
  assert.equal(JSON.stringify([game.score.totals, game.player]), before);
  game.scourges.turnsToStone = () => true;
  assert.equal(life.lightUp(x, y), false);
  assert.equal(withLighthouse().life.effects.length, 0);
});

test("D460: where nothing moves, no light comes", () => {
  const { page, life, x, y } = withLighthouse();
  page.moving = false;
  life.lightUp = () => assert.fail("it shone");
  life.touch({ closest: () => null }, x, y);
});
