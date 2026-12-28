// Step 40: in the evening a plate shows what Medusa or Scylla took from the pay of the day.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Card, Game, Pile } = loadRules();
const { Signs, pageWith } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const wordsOf = (picture) => picture.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const FAR = { row: 9, column: 9 };

// Player 1 has a theatre in a city at the end of a trade road, player 2 a ship, and both have a card in the road.
function eveningGame({ out = null, place = null } = {}) {
  const game = new Game(Object.assign(new Pile(), { cards: Array(30).fill("PPPP") }), new Card("PRPC"), 2, null, true);
  game.board.put(new Card("PRPR"), 0, 1, 1);
  game.board.put(new Card("PRPR"), 0, 2, 2);
  game.board.put(new Card("PCPR"), 0, 3, 2);
  game.board.put(new Card("PLPL", "ship"), 5, 5, 2);
  const { civilisation } = game, { ages, scourges } = civilisation;
  while (ages.age < 3) ages.addBuilding();
  Object.assign(scourges, { awaited: [], out, place });
  const cards = game.board.cards.filter(({ row }) => row === 0);
  civilisation.roads = [{ cards: new Set(cards), owners: [1, 2] }];
  civilisation.addSite("C", new Set([cards.at(-1)]), [1]);
  civilisation.sites[0].building = { kind: "theatre", player: 1 };
  civilisation.newShips = [{ player: 2, row: 5, column: 5 }];
  return game;
}
const sumFor = (list) => [1, 2].map((player) => list.filter((one) => one.player === player).reduce((sum, { points }) => sum + points, 0));

test("D632: without a scourge nothing is withheld", () => {
  const { civilisation } = eveningGame();
  same([sumFor(civilisation.payToday()), civilisation.withheldToday()], [[2, 3], []]);
});

test("D632: Medusa keeps the pay of what is stone, also the second point of a road whose theatre is stone", () => {
  const atCity = eveningGame({ out: "medusa", place: { row: 0, column: 4 } }).civilisation;
  atCity.roads[0].cards = new Set([...atCity.roads[0].cards].slice(0, 3)); // the road itself stays free
  atCity.sites[0].cards.add([...atCity.roads[0].cards].at(-1)); // and it touches the city
  atCity.scourges.isGrey = ({ column }) => column === 3;
  same([sumFor(atCity.payToday()), sumFor(atCity.withheldToday())], [[1, 2], [1, 1]]);
  const atRoad = eveningGame({ out: "medusa", place: { row: 0, column: 1 } }).civilisation;
  same([sumFor(atRoad.payToday()), sumFor(atRoad.withheldToday())], [[0, 1], [2, 2]]);
  assert.ok(atRoad.withheldToday().every(({ by }) => by === "medusa"));
});

test("D632: Scylla keeps the pay of the ships, and paid and withheld together are always the whole day", () => {
  const { civilisation } = eveningGame({ out: "scylla", place: FAR });
  same([sumFor(civilisation.payToday()), civilisation.withheldToday()], [[2, 2], [{ player: 2, row: 5, column: 5, points: 1, isShip: true, by: "scylla" }]]);
});

test("D632: the evening keeps the list, and the next card forgets it", () => {
  const { civilisation } = eveningGame({ out: "scylla", place: FAR }), land = () => civilisation.cardLaid([], { ...FAR, card: new Card("PPPP") }, 1);
  civilisation.evenings = [civilisation.laid + 1];
  land();
  civilisation.endTurn();
  same(sumFor(civilisation.withheld), [0, 1]);
  land();
  civilisation.endTurn();
  same(civilisation.withheld, []);
});

// The plates while the numbers of the evening stand there.
function platesWith({ paid = [], losses = [], withheld = [] }) {
  const game = eveningGame(), page = pageWith(game);
  page.signs.payday = { stage: "shown", part: 0, ...Signs.totalsOf(paid, losses, 2, withheld) };
  page.signs.losing = losses;
  return page.banner;
}
const PAID = [{ player: 1, points: 6 }, { player: 2, points: 3 }];

test("D633: the plate shows the whole day, and with the head of Medusa what she took", () => {
  const banner = platesWith({ paid: PAID, withheld: [{ player: 1, points: 3, by: "medusa" }, { player: 1, points: 1, by: "medusa" }] });
  same([1, 2].map((player) => wordsOf(banner.payPicture(player))), ["+10 −4", "+3"]);
  assert.match(banner.payPicture(1), /aria-label="Medusa took 4"><svg/);
  assert.doesNotMatch(banner.payPicture(2), /took/);
});

test("D633: who lost the whole pay sees that too", () => {
  const banner = platesWith({ withheld: [{ player: 1, points: 4, by: "medusa" }] });
  same([1, 2].map((player) => wordsOf(banner.payPicture(player))), ["+4 −4", ""]);
});

test("D634: the 2 points for no fish count into the number of Scylla, and the sign at the corner goes", () => {
  const losses = [{ player: 1, points: 2 }, { player: 2, points: 2 }];
  const banner = platesWith({ paid: PAID, losses, withheld: [{ player: 1, points: 4, by: "scylla" }] });
  same([1, 2].map((player) => wordsOf(banner.payPicture(player))), ["+10 −6", "+3 −2"]);
  assert.match(banner.payPicture(2), /aria-label="Scylla took 2"/);
  same([1, 2].map((player) => banner.tribute(player)), ["", ""]);
});

test("D634: who gets no pay at all sees only the sign at the corner", () => {
  const banner = platesWith({ losses: [{ player: 1, points: 2 }] });
  assert.equal(banner.payPicture(1), "");
  assert.match(banner.tribute(1), /Scylla took 2 points/);
});

test("D634: the two numbers together are what the total gains", () => {
  const withheld = [{ player: 1, points: 4, by: "scylla" }], losses = [{ player: 1, points: 2 }];
  const banner = platesWith({ paid: PAID, losses, withheld }), before = banner.totalOf(1);
  const [whole, taken] = wordsOf(banner.payPicture(1)).split(" ").map((one) => Math.abs(Number(one.replace("−", "-"))));
  banner.page.signs.payday = null;
  assert.equal(banner.totalOf(1) - before, whole - taken);
});
