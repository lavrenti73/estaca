// Every tile pays its owner when a land is closed, and the KO icon of the daily fight (step 77).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, readAloud } from "./load.mjs";

const { Card, Civilisation, Game, Landscape, Pile, Rival } = loadRules();
const { Explainer, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected, message) => assert.deepEqual(plain(actual), expected, message);

// A straight land from the top down. owners[0] belongs to the tile at the top, which "finisher" lays last.
const edgesIn = (land, i, many) => (i === 0 ? `PP${land}P` : i === many - 1 ? `${land}PPP` : `${land}P${land}P`);
function gameWith(land, owners, from = 0) {
  const game = new Game(new Pile(), new Card("PPPP"), 3, null, true);
  game.board.squares.clear();
  owners.forEach((player, i) => { if (i >= from) game.board.put(new Card(edgesIn(land, i, owners.length)), i, 0, player); });
  game.civilisation.goods.forEach((own) => { for (const good in own) own[good] = 0; });
  return game;
}
const close = (game, finisher) => game.civilisation.cardLaid(Landscape.finishedAt(game.board, 0, 0), game.board.at(0, 0), finisher);
const chests = (land, owners) => {
  const game = gameWith(land, owners);
  close(game, owners[0]);
  return game.civilisation.goods.map((own) => Object.entries(own).flatMap(([good, count]) => Array(count).fill(good)).join(""));
};

test("D1142: every tile of a closed land pays its owner, whoever closes it", () => {
  same(chests("M", [2, 1, 1, 2]), ["MM", "MMB", ""], "the shared range of the student");
  same(chests("L", [3, 1, 2]), ["L", "L", "LL"]);
  same(chests("H", [1, 2]), ["BB", "B", ""]);
});

test("D1142: every third tile of a player pays oil or bronze, without an upper limit", () => {
  same(chests("O", [2, 1, 1, 1]), ["WWO", "WO", ""]);
  same(chests("M", [2, ...Array(7).fill(1)]), ["MMMMMBB", "MB", ""]);
  const many = [2, 3, 4, 6, 8, 10].map((size) => Civilisation.goodsOf("M", size).length + 1);
  same(many, [3, 4, 5, 7, 9, 11]);
});

test("D1142: a tile of nobody pays nobody, and cities and roads give no goods", () => {
  same(chests("L", [1, 0, 2]), ["LL", "L", ""]);
  same(chests("C", [1, 2]), ["", "", ""]);
  same(chests("R", [1, 2]), ["", "", ""]);
});

test("D1143: whoever closes the land gets one good more: fish, oil or bronze", () => {
  same(["L", "O", "M", "H", "C", "R"].map((land) => Civilisation.bonusOf(land)), ["L", "O", "B", "B", null, null]);
  same(chests("O", [1, 2]), ["WO", "W", ""]);
});

test("D1143: a strange land that closes a land brings its player only the bonus", () => {
  const game = gameWith("M", [0, 1], 1);
  game.board.put(new Card("XXXX"), 0, 0, 2);
  close(game, 2);
  same(game.civilisation.brought.map(({ good, player }) => good + player), ["M1", "B2"]);
});

test("D1144: when a broken land is closed again, only its new tiles pay, and the bonus comes again", () => {
  const game = gameWith("M", [2, 1, 1, 2]);
  close(game, 2);
  game.blow = { kind: "god", tiles: [game.board.at(0, 0)] };
  game.suffer();
  game.board.put(new Card("PPMP"), 0, 0, 3);
  close(game, 3);
  same(game.civilisation.brought.map(({ good, player }) => good + player), ["M3", "B3"]);
});

test("D1145: the Fox counts the goods of each player by their tiles, and the bonus", () => {
  const worth = { good: 1, bronze: 2, place: 0, trade: 0 };
  const land = (kind, owners) => ({ land: kind, owners });
  same(Rival.worthOf(land("O", [1, 1, 2]), 2, worth), [2, 2]);
  same(Rival.worthOf(land("M", [1, 1, 1, 2]), 2, worth), [4, 3]);
  same(Rival.worthOf(land("O", [2, 2]), 2, worth, 4), [0, 4], "of the missing tiles, whoever closes lays one");
  same(Rival.worthOf(land("C", [1, 2]), 2, worth), [0, 0]);
  same(Rival.worthOf({ land: "L", owners: [1, 1, 2], newOwners: [2] }, 2, worth), [0, 2], "tiles that have paid do not count");
});

test("D1146: each good rises from the tile that pays it, and the bonus from the last tile", () => {
  const game = gameWith("M", [2, 1, 1, 2]);
  close(game, 2);
  const from = game.civilisation.brought.map(({ good, player, row }) => `${good}${player} at ${row}`);
  same(from.toSorted(), ["B2 at 0", "M1 at 1", "M1 at 2", "M2 at 0", "M2 at 3"]);
  const { flights } = pageWith(game), flown = [];
  Object.defineProperty(flights, "view", { value: { onScreen: (x, y) => ({ x, y }) } });
  flights.game.civilisation.brought.forEach((one) => flown.push(Object.values(flights.riseOf(one, one.good === "B" ? 1 : 0)).join()));
  assert.equal(new Set(flown).size, 5, "no good hides another");
});

test("D827: the goods of all owners fly at the same time, each to the chest of its owner", () => {
  const game = gameWith("L", [2, 1]);
  close(game, 2);
  const { flights } = pageWith(game), flown = [];
  const chest = (player, good) => `${good} of ${player}`;
  Object.assign(flights.page.banner, { placeInChest: chest });
  Object.assign(flights, { riseOf: () => ({}), fly: (good, player, from, goal) => flown.push(goal) });
  read("document").getElementById = () => ({ querySelector: () => null });
  flights.flyGoods();
  same(flown, ["L of 1", "L of 2", "L of 2"].toSorted((one, other) => flown.indexOf(one) - flown.indexOf(other)));
});

test("D1147: the popup of an open land says what each player has in it and what closing it adds", () => {
  const words = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  const row = Explainer.goodsOfOwners({ land: "M", newOwners: [1, 1, 1, 2, 0] });
  assert.match(words(row), /2 stone\s*1 bronze.*1 stone/);
  assert.equal(row.match(/class="payee"/g).length, 2);
  assert.match(words(Explainer.whenClosed("M", true)), /^\+1 bronze$/);
  assert.match(words(Explainer.whenClosed("H", true)), /^\+1 bronze Minotaur$/);
  assert.equal(Explainer.whenClosed("M", false), "", "no goods without Civilisation");
  assert.equal(Explainer.whenClosed("C", true), "");
});

test("D1147: How to play says the new rule, and nothing speaks of double goods or of the most tiles", () => {
  const rules = readAloud(html.slice(html.indexOf('id="civRules"'), html.indexOf('id="warRules"'))).replace(/<[^>]*>/g, "");
  assert.match(rules, /every tile pays its owner 1 good/);
  assert.match(rules, /1 good more/);
  assert.doesNotMatch(rules, /most tiles|give double|or double/);
});

test("D1148: the KO icon stands in place of the words, and How to play names it", () => {
  const [word, symbols, isSilent] = Explainer.dailyFight("hydra");
  same([word, isSilent], ["Daily fight won", true]);
  assert.ok(symbols.startsWith('<span class="ko">') && symbols.includes(read("KO").picture));
  assert.match(html, /data-fight[\s\S]{0,900}<b>KO<\/b>/);
  assert.match(html, /\[data-fight\]"\)\.innerHTML = KO\.picture/);
});
