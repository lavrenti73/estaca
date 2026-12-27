// A new age is announced first, and only then comes the monster that woke with it (step 54).
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage } from "./load.mjs";

const { Sounds, pageWith, read, screen } = loadPage();
const AGE_OF = { scylla: 2, medusa: 3, talos: 4 };

// Athena needs one more stone, and the monster of the next age has a land to come to. "drawn" is what every drawing of the page would show.
function beforeTheAge(name) {
  const game = read("Game").for(2, null, true);
  const { civilisation, board } = game;
  const names = Object.keys(AGE_OF);
  const land = name === "medusa" ? "M" : "L";
  for (const [column, edges] of [[1, `P${land}PP`], [2, `PPP${land}`]]) board.put(new (read("Card"))(edges), 0, column, 1);
  const cards = new Set(board.cards.slice(1));
  civilisation.sites = [{ land, cards, owners: new Set([1]), building: null, wonder: null }];
  civilisation.scourges.awaited = names.slice(names.indexOf(name));
  Object.assign(civilisation.ages, { age: AGE_OF[name] - 1, stones: [] });
  civilisation.ages.stones = Array(civilisation.ages.missing - 1).fill(1);
  const page = pageWith(game);
  page.opening = civilisation.ages.opening;
  page.statue.grow = () => {};
  page.statue.thank = () => {};
  page.welcome.open = () => {};
  page.draws = 0;
  page.draw = () => page.draws++;
  screen.elements.welcome = { open: false };
  const finishAthena = () => page.doDeed(() => game.finishDeed(() => civilisation.ages.addGift(1)));
  return { game, page, civilisation, scourges: civilisation.scourges, finishAthena };
}

for (const name of Object.keys(AGE_OF))
  test(`D799: ${name} wakes with the age, but nobody sees or hears anything of it before the welcome was read`, () => {
    const { game, page, civilisation, scourges, finishAthena } = beforeTheAge(name);
    const before = Sounds.snapshot(game);
    finishAthena();
    clearTimeout(page.welcome.timer);
    assert.equal(page.waitsForAge, true);
    assert.equal(civilisation.ages.age, AGE_OF[name]);
    assert.equal(scourges.out, null, "no monster on the map, no hungry sign");
    assert.equal(page.scourgeScene.picture(), "");
    assert.equal(page.scourgeScene.heelPicture(), "");
    assert.equal(page.painter.isGrey({ row: 0, column: 1 }), false, "no grey tiles");
    assert.equal(civilisation.shipsSail, true, "the ships still sail");
    assert.equal(scourges.story.woke, undefined, "no smoke and no popup");
    assert.ok(!Sounds.heardBetween(before, Sounds.snapshot(game)).some((one) => one.name === name), "no sound");
  });

for (const name of Object.keys(AGE_OF))
  test(`D800: ${name} comes when somebody enters the age, with smoke, sound and popup, and where the rules have put it`, () => {
    const alone = beforeTheAge(name);
    alone.game.finishDeed(() => alone.civilisation.ages.addGift(1)); // the rules without a page
    const { game, page, scourges, finishAthena } = beforeTheAge(name);
    finishAthena();
    clearTimeout(page.welcome.timer);
    const before = Sounds.snapshot(game);
    page.scene.listen(game);
    assert.equal(page.scene.playing, null, "the popup did not even begin to wait");
    page.welcome.enter();
    assert.equal(page.draws, 1);
    assert.equal(scourges.out, name);
    assert.deepEqual([scourges.place, scourges.heel].map((one) => JSON.stringify(one)), [alone.scourges.place, alone.scourges.heel].map((one) => JSON.stringify(one)));
    assert.equal(page.painter.isGrey({ row: 0, column: 1 }), name === "medusa");
    assert.equal(scourges.story.woke, name);
    assert.ok(Sounds.heardBetween(before, Sounds.snapshot(game)).some((one) => one.name === name));
    page.scene.listen(game);
    assert.equal(page.scene.playing.kind, name);
  });

test("D799: a monster that wakes without a new age comes at once, as before", () => {
  const { game, page, civilisation, scourges } = beforeTheAge("scylla");
  civilisation.ages.age = 2;
  civilisation.ages.stones = [];
  page.doDeed(() => game.finishDeed(() => game.wakeScourge()));
  assert.equal(scourges.out, "scylla");
  assert.equal(scourges.story.woke, "scylla");
});

test("D799: what else the same turn has told is shown before the welcome, and only once", () => {
  const { page, scourges } = beforeTheAge("medusa");
  Object.assign(scourges, { out: "medusa", place: { row: 0, column: 1 }, story: { turned: "scylla", woke: "medusa" } });
  scourges.waitOutside();
  assert.deepEqual(Object.keys(scourges.story), ["turned"]);
  scourges.comeIn();
  assert.deepEqual(Object.keys(scourges.story), ["woke"]);
  scourges.comeIn();
  assert.equal(scourges.out, "medusa", "entering twice changes nothing");
  assert.ok(page);
});
