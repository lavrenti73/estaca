// The cards of step 17: three roads that end at a market, lands on three sides or from side to side, and the balloon.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { html, loadPageClass, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile, Score } = loadRules();
const Page = loadPageClass();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const cards = () => new Pile().cards;
const turns = (edges) => [0, 1, 2, 3].map((n) => edges.slice(n) + edges.slice(0, n));
const count = (edges) => cards().filter((one) => turns(edges).includes(one)).length;
function mapOf(start, ...more) {
  const board = new Board(new Card(start));
  for (const [row, column, edges, player = 1] of more) board.put(new Card(edges), row, column, player);
  return board;
}
// A T with a road that ends at the left, at the right, or below.
const LEFT = [0, -1, "PRPP"], RIGHT = [0, 1, "PPPR"], BELOW = [1, 0, "RPPP"];
const roadsAt = (board, row, column) => board.at(row, column).card.partsOf("R").map((part) => new Landscape(board, row, column, "R", part));

test("D201: a card with three road sides has three roads, each with one side", () => {
  for (const land of "PCLOM") for (const edges of turns(land + "RRR")) {
    const parts = new Card(edges).partsOf("R");
    same(parts.map(({ sides }) => sides), [0, 1, 2, 3].filter((side) => edges[side] === "R").map((side) => [side]));
  }
  same(new Card("RPRP").partsOf("R").map(({ sides }) => sides), [[0, 2]]);
});

test("D202: each road of a T is finished by itself", () => {
  const board = mapOf("PRRR", LEFT);
  same(Landscape.finishedAt(board, 0, -1).map(({ land, size }) => [land, size]), [["R", 2]]);
  same(roadsAt(board, 0, 0).map(({ finished }) => finished), [false, false, true]);
  board.put(new Card("PRPR"), 0, 1, 1);
  same(Landscape.finishedAt(board, 0, 1), []);
  same(roadsAt(board, 0, 0).map(({ size }) => size), [2, 1, 2]);
});

test("D202: a road that comes back to the same T is closed, and the card counts once in it", () => {
  // From the right side of the T down, to the left, and up into its lower side.
  const board = mapOf("PRRR", [0, 1, "PPRR"], [1, 1, "RPPR"], [1, 0, "RRPP"]);
  same(Landscape.finishedAt(board, 1, 0).map(({ land, size, finished }) => [land, size, finished]), [["R", 4, true]]);
});

test("D203: one T can finish three roads, and gives a point in each", () => {
  const board = mapOf("PRPP", [0, 2, "PPPR", 2], [1, 1, "RPPP", 2], [0, 1, "PRRR", 1]);
  const finished = Landscape.finishedAt(board, 0, 1);
  same(finished.map(({ size }) => size), [2, 2, 2]);
  const score = new Score(2);
  score.add(finished, 1);
  same(score.totals, [9, 2]);  // three times 1 point for the own card and 2 extra
  const shown = score.perCard(finished, board.at(0, 1));
  same(shown.map(({ player, points, extra }) => [player, points, extra]).toSorted(), [[1, 3, 6], [2, 1, 0], [2, 1, 0]]);
});

// A page without a screen: enough to let people walk.
const pageWith = (board) => Object.assign(Object.create(Page.prototype),
  { game: { board }, seeds: new Map(), living: [], fallers: [], effects: [], guards: new Map(), hired: 0, moving: true, touched: null, time: 0 });

test("D205: people turn back at the square, and every road has its own people", () => {
  for (const [n, edges] of turns("PRRR").entries()) {
    const board = mapOf(edges), page = pageWith(board);
    for (const road of roadsAt(board, 0, 0)) {
      const side = road.parts[0].sides[0], { route, ends } = page.routeOf(road);
      same(ends.map((end) => end.side), [side]);
      for (const { x, y } of route) {
        const deep = [y, 100 - x, 100 - y, x][side];
        assert.ok(deep > -0.01 && deep < 38.01, `turn ${n}, side ${side}: ${deep}`);
      }
    }
  }
  const board = mapOf("PRRR", LEFT, RIGHT, BELOW), page = pageWith(board);
  const people = roadsAt(board, 0, 0).flatMap((road) => page.walkersOn(road));
  assert.equal(people.length, 3);
  page.living = people.map((one) => ({ ...one, element: {} }));
  const again = roadsAt(board, 0, 0).map((road) => page.walkersOn(road));
  same(again.map((some) => some.length), [1, 1, 1], "nobody is on two roads when the map is drawn again");
});

test("D205: the three roads of a T are three different lines that turn with the card", () => {
  const card = new Card("PRRR"), before = JSON.parse(JSON.stringify(Page.roadLines(card, 7)));
  assert.equal(before.length, 3);
  card.turn();
  const quarter = ([x, y]) => [100 - y, x], after = JSON.parse(JSON.stringify(Page.roadLines(card, 7)));
  const text = (lines) => lines.map((line) => line.map((point) => point.map((n) => (Math.round(n * 1000) / 1000 + 0).toFixed(3)).join()).join(" ")).toSorted();
  same(text(after), text(before.map((line) => line.map(quarter))));
});

test("D206: each land has one card with that land on three sides and a meadow on the fourth", () => {
  for (const land of "CLOM") assert.equal(count(land.repeat(3) + "P"), 1, land);
});

test("D208: each land has one card from side to side, with meadow on the other two", () => {
  for (const land of "CLOM") assert.equal(count(land + "P" + land + "P"), 1, land);
});

test("D209: a land from side to side is one landscape, also when a road crosses it", () => {
  for (const land of "CLOM") {
    const board = mapOf(land + "P" + land + "P", [-1, 0, "PP" + land + "P"], [1, 0, land + "PPP"]);
    for (const crossed of [false, true]) {
      if (crossed) board.layAcross(new Card("PRPP"), 0, -1, 1);
      const whole = new Landscape(board, -1, 0, land);
      same([whole.size, whole.finished], [3, true], land);
    }
  }
});

test("D211: a coin lets a road cross from meadow to meadow, if no card lies on the far side", () => {
  for (const land of "CLOM") {
    const edges = land + "P" + land + "P";
    same(mapOf("PRPP").crossingAt(new Card(edges), 0, 1), { row: 0, column: 1, side: 3 }, land);
    same(mapOf(edges).crossingAt(new Card("PRPP"), 0, -1), { row: 0, column: 0, side: 3 }, land);
    assert.equal(mapOf("PRPP", [0, 2, "PPPP"]).crossingAt(new Card(edges), 0, 1), null);
    const board = mapOf(edges);
    board.layAcross(new Card("PRPP"), 0, -1, 1);
    assert.equal(board.fits(new Card("PRPR"), 0, 1), true);
  }
});

test("D212: over mountains there is a balloon, elsewhere the boat, and over a road the bridge", () => {
  const kind = (edges, ferry) => {
    const { hasBalloon, hasBoat, hasBridge } = Object.assign(new Card(edges), { ferry });
    same([hasBalloon, hasBoat, hasBridge].filter(Boolean).length, 1);
    return hasBalloon ? "balloon" : hasBoat ? "boat" : "bridge";
  };
  assert.equal(kind("MPMP", 1), "balloon");
  assert.equal(kind("MPMP", 3), "balloon");
  assert.equal(kind("MMPM", 0), "balloon", "it starts at mountains");
  assert.equal(kind("CMPP", 0), "boat", "mountains on one side only");
  for (const land of "CLO") assert.equal(kind(land + "P" + land + "P", 1), "boat");
  assert.equal(kind("MPRP", 1), "bridge");
  const card = new Card("MPMP");
  same([card.hasBalloon, card.hasBoat, card.hasFerry], [false, false, false], "nobody paid");
});

test("D212: people wait for the balloon and ride with it", () => {
  const board = mapOf("PRPR", [0, -1, "PRPP"]);
  board.layAcross(new Card("MPMP"), 0, 1, 1);
  board.put(new Card("PRPR"), 0, 2, 1);
  board.put(new Card("PPPR"), 0, 3, 1);
  const page = pageWith(board), placed = board.at(0, 1), people = page.walkersOn(new Landscape(board, 0, 0, "R"));
  page.living = people;
  let rides = 0;
  for (let i = 0; i < 30 * 200; i++) {
    page.time += 1 / 30;
    for (const one of people) {
      page.stepWalker(one, 1 / 30);
      const along = Page.placeOn(one.route, one.far).x - 100;
      if (along <= 24 || along >= 76) continue;
      rides++;
      assert.ok(Math.abs(along - Page.boatAt(placed, page.time).at) < 2.5);
    }
  }
  assert.ok(rides > 200, `${rides}`);
});

test("D214: the pile has 84 cards, no kind is lost, and two, three or four players share them", () => {
  assert.equal(new Pile().left, 84);
  for (const players of [2, 3, 4]) assert.equal(84 % players, 0);
  for (const edges of ["CPRP", "LPRP", "OPRP", "MPRP"]) assert.equal(count(edges), 3, edges);
  same([count("PPRP"), count("LLRR"), count("RRRP")], [2, 1, 2]);
  const edges = cards().join("");
  same([..."CLOM"].map((land) => edges.split(land).length - 1), [39, 38, 39, 39]);
});

test("D215: at least 140 of the 216 holes with three sides have a card, also both of the pictures", () => {
  const filled = new Set(cards().flatMap(turns).map((edges) => edges.slice(0, 3)));
  assert.ok(filled.size >= 140, `${filled.size}`);
  assert.ok(turns("CPPM").some((edges) => cards().includes(edges)), "city above, mountains left, meadow below");
  assert.ok(filled.has("MMR"), "mountains right and below, road left");
});

test("D214: whole games with coins never break, and every T keeps its three roads", () => {
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  for (const players of [2, 3, 4]) for (let n = 0; n < 4; n++) {
    const game = Game.for(players);
    while (!game.over) {
      game.reveal();
      if (game.canPay && !game.coinTaken) game.takeCoin();
      const squares = () => game.coinPlaces.length > 0 ? game.coinPlaces : game.coinTaken ? [] : game.places;
      for (let i = 0; i < 8 && squares().length === 0; i++) game.turn();
      const { row, column } = any(squares());
      game.choose(row, column);
      game.choose(row, column);
    }
    for (const placed of game.board.cards) if (placed.card.hasMarket) assert.equal(placed.card.ferry, undefined);
    assert.ok(game.board.cards.length > 75);
  }
});

function balloonMap() {
  const board = mapOf("PRPR", [0, -1, "PRPP"]);
  board.layAcross(new Card("MPMP"), 0, 1, 1);
  board.put(new Card("PRPR"), 0, 2, 1);
  board.put(new Card("PPPR"), 0, 3, 1);
  const page = Object.assign(pageWith(board), { flights: new Map(), middle: { x: 0, y: 0 }, cardSize: 100, room: () => ({ height: 700 }), lessMotion: () => false });
  const element = {}, placed = board.at(0, 1);
  page.boats = [{ placed, element }];
  return { board, page, element, placed };
}

test("D217: a tapped balloon flies into space and comes back to the same place", () => {
  const { page, element, placed } = balloonMap(), before = JSON.stringify(page.boatNow(placed));
  assert.equal(page.intoSpace(placed), "", "nobody tapped it");
  page.sendToSpace(element);
  let farthest = 0;
  for (let i = 0; i < 30 * 9.9; i++) {
    page.time += 1 / 30;
    page.stepFlights(1 / 30);
    farthest = Math.max(farthest, Page.partOfFlight(page.flightOf(placed).age));
  }
  assert.equal(farthest, 1);
  for (let i = 0; i < 6; i++) { page.time += 1 / 30; page.stepFlights(1 / 30); }
  assert.equal(page.intoSpace(placed), "");
  assert.ok(Math.abs(JSON.parse(before).at - page.boatNow(placed).at) < 1.5);
});

test("D217: a second tap in space does nothing, and none without motion", () => {
  const { page, element, placed } = balloonMap();
  page.sendToSpace(element);
  page.stepFlights(2);
  page.sendToSpace(element);
  assert.ok(page.flightOf(placed).age > 2);
  for (const off of [{ moving: false }, { lessMotion: () => true }]) {
    const other = balloonMap();
    Object.assign(other.page, off).sendToSpace(other.element);
    assert.equal(other.page.flights.size, 0);
  }
});

test("D218: who rides flies along, nobody gets on or off in space, and the map stays the same", () => {
  const { board, page, element, placed } = balloonMap(), people = page.walkersOn(new Landscape(board, 0, 0, "R"));
  page.living = people;
  const map = JSON.stringify(board.cards), riders = () => people.filter(({ route, far }) => page.balloonOf(route, far));
  let flights = 0, withRiders = 0;
  for (let i = 0; i < 30 * 600; i++) {
    page.time += 1 / 30;
    if (page.flightOf(placed).age > 12 && riders().length > 0) { page.sendToSpace(element); flights++; }
    page.stepFlights(1 / 30);
    const inSpace = Page.partOfFlight(page.flightOf(placed).age) > 0, before = riders().map(({ far }) => far);
    for (const one of people) page.stepWalker(one, 1 / 30);
    if (!inSpace) continue;
    if (before.length > 0) withRiders++;
    assert.equal(riders().map(({ far }) => far.toFixed(1)).join(), before.map((far) => far.toFixed(1)).join());
  }
  assert.ok(flights > 3 && withRiders > 500, `${flights} ${withRiders}`);
  assert.equal(JSON.stringify(board.cards), map);
});

test("D219: a tap on a balloon goes to it, but a marked square in front gets the tap first", () => {
  // Controls runs here with a small stand-in for the page.
  const code = html.match(/\n  tapMap\(([\s\S]*?)\n  }/)[0], calls = [];
  const controls = vm.runInContext(`({${code}})`, vm.createContext({ byId: () => ({}) }));
  Object.assign(controls, { dragged: false, chooseSquare: () => calls.push("square"), page: { sendToSpace: () => calls.push("balloon"), touch: () => calls.push("card") } });
  const thing = (...selectors) => ({ closest: (asked) => selectors.includes(asked) ? {} : null });
  for (const target of [thing(".balloon"), thing(".square", ".balloon"), thing(".card")]) controls.tapMap({ target, clientX: 0, clientY: 0 });
  assert.deepEqual(calls, ["balloon", "square", "card"]);
});
