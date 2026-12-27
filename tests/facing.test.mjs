// Step 47: what a card or a deed sets off faces the player who did it, and the signs on the map face who can tap them.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Card, Game } = loadRules();
const { Scene, Signs, Welcome, Rage, pageWith, screen } = loadPage();
const HERE = { row: 0, column: 0 };
const TURNS = [0, 90, 180, -90]; // of players 1 to 4 around a table

// A game in which player "mover" has just laid a card, so that the next one has the turn.
function afterCardOf(mover, players = 4) {
  const game = new Game(undefined, new Card("PPPP"), players, null, true);
  game.player = mover;
  game.hand = new Card("PPPP");
  game.place(0, 1);
  return game;
}
// The page of this game. Two players sit face to face, more sit around the table.
function pageOf(game) {
  const page = pageWith(game);
  if (game.players === 2) page.view.faceToFace = true;
  else Object.assign(page.view, { table: true, seats: TURNS.map((turn) => ({ turn })) });
  page.view.cardSize = 100;
  return page;
}
function facesOf(game, minotaur, scourges) {
  game.board.minotaur.story = minotaur;
  game.scourges.story = scourges;
  Object.assign(game.scourges, { place: HERE, turned: { scylla: HERE, medusa: HERE, talos: HERE } });
  const scene = new Scene({ game });
  scene.playNext = () => {};
  scene.listen(game);
  return [...scene.waiting].map(({ player }) => player); // a list of this file, not of the page
}

test("D706: the game knows who laid the last card, also when the turn has passed on", () => {
  for (const players of [2, 3, 4])
    for (let mover = 1; mover <= players; mover++) {
      const game = afterCardOf(mover, players);
      assert.equal(game.mover, mover);
      assert.equal(game.player, (mover % players) + 1);
    }
});

test("D706: a deed counts too: then whoever builds, gives or feeds is the last one", () => {
  const game = afterCardOf(1, 2);
  game.finishDeed(() => {});
  assert.equal(game.mover, 2);
  assert.equal(game.player, 2, "the turn goes on");
});

test("D707: the picture of each creature faces the player who set it off", () => {
  for (const mover of [1, 2, 3, 4]) {
    assert.deepEqual(facesOf(afterCardOf(mover), { isOut: true, beast: [HERE] }, {}), [mover], "the Minotaur");
    for (const name of ["scylla", "medusa", "talos"]) {
      assert.deepEqual(facesOf(afterCardOf(mover), {}, { woke: name }), [mover], `${name} wakes`);
      assert.deepEqual(facesOf(afterCardOf(mover), {}, { turned: name }), [mover], `${name} is turned back`);
    }
  }
});

test("D707: Circe faces the player who laid her temple", () => {
  const game = afterCardOf(1);
  game.board.minotaur.temple = { ...HERE, player: 3 };
  assert.deepEqual(facesOf(game, { isMagic: true, circe: [HERE] }, {}), [3]);
  assert.deepEqual(facesOf(game, { hasMet: true, circe: [HERE], reward: { ...HERE, player: 3 } }, {}), [3]);
});

test("D708: the welcome to a new age faces whoever brought the last stone", () => {
  const parts = {};
  const box = { style: {}, querySelector: (name) => (parts[name] ??= {}), showModal() {} };
  screen.elements = { welcome: box, enter: {} };
  for (const mover of [1, 2, 3, 4]) {
    const game = afterCardOf(mover);
    game.civilisation.ages.opening = { age: 2, shares: [], first: 1 };
    const page = pageOf(game);
    page.sounds = { play() {} };
    new Welcome(page).open();
    assert.equal(box.style.rotate, `${TURNS[mover - 1]}deg`);
  }
  screen.elements = {};
});

// A god breaks these tiles. The map is 1000 by 800, and the middle of a tile lies where its square says.
function plateFor(mover, column, row) {
  const on = new Set();
  const plate = { style: {}, classList: { toggle: (name, isOn) => (isOn ? on.add(name) : on.delete(name)) } };
  screen.elements = { wrath: plate };
  const page = pageOf(afterCardOf(mover));
  Object.assign(page.view, { freePart: () => ({ left: 0, top: 0, width: 1000, height: 800 }), onScreen: (x, y) => ({ x, y }) });
  const rage = new Rage(page);
  rage.tell({ kind: "fire", tiles: [{ row, column }] }, []);
  clearTimeout(rage.hides);
  screen.elements = {};
  return [plate.style.rotate, ...on];
}
test("D709: the plate of a god faces whoever laid the last card, and never hides the tiles that fall", () => {
  assert.deepEqual(plateFor(1, 5, 1), ["0deg", "low"]);
  assert.deepEqual(plateFor(1, 5, 6), ["0deg"]);
  assert.deepEqual(plateFor(3, 5, 1), ["180deg", "low"]);
  assert.deepEqual(plateFor(2, 1, 4), ["90deg", "aside", "right"]);
  assert.deepEqual(plateFor(4, 8, 4), ["-90deg", "aside"]);
});

test("D710: a hammer and a gold star face the player who can build", () => {
  for (const player of [1, 2, 3, 4]) {
    const game = new Game(undefined, new Card("PPPP"), 4, null, true);
    game.board.put(new Card("CPPP"), 0, 1, 1);
    const site = { land: "C", cards: new Set([game.board.at(0, 1)]), owners: [1, 2, 3, 4], building: null, wonder: null };
    game.civilisation.sites = [site];
    game.civilisation.goods[player - 1] = { W: 4, O: 4, L: 4, M: 4 };
    game.player = player;
    const { painter } = pageOf(game);
    const turn = `rotate(${TURNS[player - 1]})">`;
    assert.ok(painter.hammersPicture().includes(turn), `hammer for player ${player}`);
    game.civilisation.choicesFor = () => ["stadium"];
    const star = painter.hammersPicture();
    assert.ok(star.includes('class="site wonder"') && star.includes(turn), `star for player ${player}`);
  }
});

test("D711: the coin, the mirror and the head of the bull on a square face whoever has the turn", () => {
  const game = afterCardOf(2);
  const { painter } = pageOf(game);
  const turn = "rotate(180 50 50)"; // player 3 has the turn
  assert.ok(painter.squarePicture({ row: 5, column: 5 }, null, true).includes(turn));
  assert.ok(painter.facing("<i/>").includes(`${turn}"><i/>`));
  Object.defineProperty(game, "refusedPlaces", { value: [HERE] });
  assert.ok(painter.refusedPictures().includes(turn));
});

test("D712: the setting sun faces whoever laid the last card of the day, also when it had to wait for a scene", () => {
  let put = "";
  const page = pageOf(afterCardOf(2));
  page.sounds = { play() {} };
  page.moving = false;
  page.view.freePart = () => ({ left: 0, top: 0, width: 10, height: 10 });
  screen.elements = { map: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } };
  screen.document.body = { insertAdjacentHTML: (_, html) => { put = html; }, lastElementChild: { remove() {} } };
  const { game } = page;
  game.civilisation.paid = [{ player: 1, points: 1 }];
  page.scene.playing = {}; // a scene is in front of the evening
  page.placedAt = 0;
  const signs = new Signs(page, page.view);
  signs.beginPayday = () => {};
  signs.showEvening();
  game.mover = 3; // meanwhile the next card is laid
  signs.showAfterScene(null);
  signs.clear();
  assert.match(put, /rotate:90deg/);
  delete screen.document.body;
  screen.elements = {};
});
