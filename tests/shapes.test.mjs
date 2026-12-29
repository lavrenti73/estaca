// The cards of step 17: three roads that end at a market, lands on three sides or from side to side, and the balloon.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Game, Landscape, Pile, Score } = loadRules();
const { Life, Painter, controlsOf, pageWith, screen } = loadPage();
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

// Everybody on this map, on a page without a screen.
const lifeOn = (board) => pageWith({ board }).life;

test("D205: people turn back at the square, and every road has its own people", () => {
  for (const [n, edges] of turns("PRRR").entries()) {
    const board = mapOf(edges), life = lifeOn(board);
    for (const road of roadsAt(board, 0, 0)) {
      const side = road.parts[0].sides[0], { route, ends } = life.routeOf(road);
      same(ends.map((end) => end.side), [side]);
      for (const { x, y } of route) {
        const deep = [y, 100 - x, 100 - y, x][side];
        assert.ok(deep > -0.01 && deep < 38.01, `turn ${n}, side ${side}: ${deep}`);
      }
    }
  }
  const board = mapOf("PRRR", LEFT, RIGHT, BELOW), life = lifeOn(board);
  const people = roadsAt(board, 0, 0).flatMap((road) => life.walkersOn(road));
  assert.equal(people.length, 3);
  life.living = people.map((one) => ({ ...one, element: {} }));
  const again = roadsAt(board, 0, 0).map((road) => life.walkersOn(road));
  same(again.map((some) => some.length), [1, 1, 1], "nobody is on two roads when the map is drawn again");
});

test("D205: the three roads of a T are three different lines that turn with the card", () => {
  const card = new Card("PRRR"), before = JSON.parse(JSON.stringify(Painter.roadLines(card, 7)));
  assert.equal(before.length, 3);
  card.turn();
  const quarter = ([x, y]) => [100 - y, x], after = JSON.parse(JSON.stringify(Painter.roadLines(card, 7)));
  const text = (lines) => lines.map((line) => line.map((point) => point.map((n) => (Math.round(n * 1000) / 1000 + 0).toFixed(3)).join()).join(" ")).toSorted();
  same(text(after), text(before.map((line) => line.map(quarter))));
});

test("D206: a land on three sides lies beside another land, a city also beside a road or a meadow", () => {
  same(["CCCM", "CCCO", "CCCR", "CCCP"].map(count), [0, 1, 2, 0]);
  for (const edges of ["LLLC", "LLLM", "OOOL"]) assert.equal(count(edges), 1, edges);
});

test("D208: each land has a card from side to side, with meadow on the other two, two to six of each (D553, D1078)", () => {
  assert.deepEqual([..."CLOM"].map((land) => count(land + "P" + land + "P")), [2, 3, 4, 6]);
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

test("D502: between cities and mountains it is the balloon, over a road the bridge, and each crossing has only one of the three (D550)", () => {
  const kind = (edges, ferry) => {
    const { hasBalloon, hasBoat, hasBridge } = Object.assign(new Card(edges), { ferry });
    same([hasBalloon, hasBoat, hasBridge].filter(Boolean).length, 1);
    return hasBalloon ? "balloon" : hasBoat ? "boat" : "bridge";
  };
  assert.equal(kind("MPMP", 1), "balloon");
  assert.equal(kind("MPMP", 3), "balloon");
  assert.equal(kind("CMPP", 0), "boat", "mountains on one side only");
  for (const land of "LO") assert.equal(kind(land + "P" + land + "P", 1), "boat");
  assert.equal(kind("MPRP", 1), "bridge");
  for (const edges of ["CPCP", "CPMP", "MPCP", "HPHP", "HPMP"]) for (const ferry of [1, 3]) assert.equal(kind(edges, ferry), "balloon", edges);
  for (const edges of ["CPPP", "CPLP", "OPMP", "HPPP", "LPPP", "PPPP"]) for (const ferry of [1, 3]) assert.equal(kind(edges, ferry), "boat", edges);
  assert.equal(kind("LPOP", 1), "boat");
  assert.equal(kind("CPRP", 1), "bridge");
  for (const ferry of [1, 3]) assert.equal(kind("PPRP", ferry), "balloon", "a small temple (D713)");
  const card = new Card("MPMP");
  same([card.hasBalloon, card.hasBoat, card.hasFerry], [false, false, false], "nobody paid");
});

test("D550: where one side has no city, mountains or labyrinth, the ferryman takes the road across", () => {
  const isBoat = (edges, ferry) => Object.assign(new Card(edges), { ferry }).hasBoat;
  for (const one of "CMHLOP") for (const other of "CMHLOP") for (const ferry of [1, 3])
    assert.equal(isBoat(`${one}P${other}P`, ferry), !("CMH".includes(one) && "CMH".includes(other)), one + other);
});

// The points of the outline of his water, as the road sees them: how far across and how far along.
const waterOf = (edges, ferry, seed) => {
  const card = Object.assign(new Card(edges), { ferry });
  const path = Painter.channel(card, seed).water.match(/<path d="([^"]+)"/)[1];
  return [...path.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(([, x, y]) => Painter.wayAcross(card, [Number(x), Number(y)]));
};

const quarterTurns = ([x, y], turns) => (turns === 0 ? [x, y] : quarterTurns([100 - y, x], turns - 1));

test("D551: over open meadow a river runs to both sides, keeps the place of the flag free, ends in reeds and never leaves the card", () => {
  for (let seed = 1; seed < 30; seed++) for (const ferry of [0, 1, 2, 3]) {
    const points = waterOf("PPPP", ferry, seed * 7.3), across = points.map((one) => one.across);
    assert.ok(Math.min(...across) < 12 && Math.max(...across) > 88, `${across}`);
    for (const { across, along } of points) {
      const [x, y] = quarterTurns([across, along], ferry);
      assert.ok(x > 24 || y > 20, `in the place of the flag: ${x}, ${y}`);
    }
    for (const { across, along } of points) assert.ok(across > 1 && across < 99 && along > 1 && along < 99, `${across}, ${along}`);
  }
  const reeds = (edges, ferry) => Painter.channel(Object.assign(new Card(edges), { ferry }), 7.3).water.split('class="reeds"').length - 1;
  same([reeds("PPPP", 0), reeds("HPPP", 1), reeds("CPLP", 1), reeds("LPLP", 1)], [2, 1, 0, 0]);
});

test("D551: the river never runs towards a land, so a city, mountains and a labyrinth stay whole", () => {
  for (const land of "CMHLO") for (let seed = 1; seed < 30; seed++) {
    const across = waterOf(land + "PPP", 1, seed * 7.3).map((one) => one.across); // the land is on the far side
    const byLand = waterOf(land + "PPP", 3, seed * 7.3).map((one) => one.across); // and here on the near one
    assert.ok(Math.max(...across) < 69 || Math.min(...across) > 31, land);
    assert.ok(Math.max(...byLand) < 69 || Math.min(...byLand) > 31, land);
  }
});

test("D212: people wait for the balloon and ride with it", () => {
  const board = mapOf("PRPR", [0, -1, "PRPP"]);
  board.layAcross(new Card("MPMP"), 0, 1, 1);
  board.put(new Card("PRPR"), 0, 2, 1);
  board.put(new Card("PPPR"), 0, 3, 1);
  const life = lifeOn(board), placed = board.at(0, 1), people = life.walkersOn(new Landscape(board, 0, 0, "R"));
  life.living = people;
  let rides = 0;
  for (let i = 0; i < 30 * 200; i++) {
    life.time += 1 / 30;
    for (const one of people) {
      life.stepWalker(one, 1 / 30);
      const along = Life.placeOn(one.route, one.far).x - 100;
      if (along <= 24 || along >= 76) continue;
      rides++;
      assert.ok(Math.abs(along - Life.boatAt(placed, life.time).at) < 2.5);
    }
  }
  assert.ok(rides > 200, `${rides}`);
});

test("D214: the pile has 96 cards, and two, three or four players share them", () => {
  assert.equal(new Pile().left, 96);
  for (const players of [2, 3, 4]) assert.equal(96 % players, 0);
  same([count("PPRP"), count("RRRP")], [4, 3]);
  const edges = cards().join("");
  same([..."CLOM"].map((land) => edges.split(land).length - 1), [28, 28, 28, 29]);
});

test("D215: at least 60 of the 216 holes with three sides have a card (D553)", () => {
  const filled = new Set(cards().filter((edges) => edges !== "XXXX").flatMap(turns).map((edges) => edges.slice(0, 3)));
  assert.ok(filled.size >= 60, `${filled.size}`);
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
  const life = lifeOn(board);
  Object.assign(life.view, { middle: { x: 0, y: 0 }, cardSize: 100, room: () => ({ height: 700 }) });
  const element = {}, placed = board.at(0, 1);
  life.boats = [{ placed, element }];
  return { board, life, element, placed };
}

test("D217: a tapped balloon flies into space and comes back to the same place", () => {
  const { life, element, placed } = balloonMap(), before = JSON.stringify(life.boatNow(placed));
  assert.equal(life.intoSpace(placed), "", "nobody tapped it");
  life.sendToSpace(element);
  let farthest = 0;
  for (let i = 0; i < 30 * 9.9; i++) {
    life.time += 1 / 30;
    life.stepFlights(1 / 30);
    farthest = Math.max(farthest, Life.partOfFlight(life.flightOf(placed).age));
  }
  assert.equal(farthest, 1);
  for (let i = 0; i < 6; i++) { life.time += 1 / 30; life.stepFlights(1 / 30); }
  assert.equal(life.intoSpace(placed), "");
  assert.ok(Math.abs(JSON.parse(before).at - life.boatNow(placed).at) < 1.5);
});

test("D217: a second tap in space does nothing, and none without motion", () => {
  const { life, element, placed } = balloonMap();
  life.sendToSpace(element);
  life.stepFlights(2);
  life.sendToSpace(element);
  assert.ok(life.flightOf(placed).age > 2);
  for (const [moving, lessMotion] of [[false, false], [true, true]]) {
    const other = balloonMap();
    other.life.page.moving = moving;
    screen.lessMotion = lessMotion;
    other.life.sendToSpace(other.element);
    screen.lessMotion = false;
    assert.equal(other.life.flights.size, 0);
  }
});

test("D1027: the burner sounds once, when a balloon takes off, and a twinkle once, when it becomes a star", () => {
  const { life, element } = balloonMap(), heard = [];
  life.page.sounds = { play: (name) => heard.push([name, time]), twinkle: () => heard.push(["twinkle", time]) };
  let time = 0;
  life.sendToSpace(element);
  for (; time < 12; time += 1 / 30) {
    if (time > 1 && time < 5) life.sendToSpace(element); // more taps on the way
    life.stepFlights(1 / 30);
  }
  same(heard.map(([name]) => name), ["burner", "twinkle"]);
  assert.equal(heard[0][1], 0);
  assert.ok(Math.abs(heard[1][1] - 3.4) < 0.1, `${heard[1][1]}`);
});

test("D218: who rides flies along, nobody gets on or off in space, and the map stays the same", () => {
  const { board, life, element, placed } = balloonMap(), people = life.walkersOn(new Landscape(board, 0, 0, "R"));
  life.living = people;
  const map = JSON.stringify(board.cards), riders = () => people.filter(({ route, far }) => life.balloonOf(route, far));
  let flights = 0, withRiders = 0;
  for (let i = 0; i < 30 * 600; i++) {
    life.time += 1 / 30;
    if (life.flightOf(placed).age > 12 && riders().length > 0) { life.sendToSpace(element); flights++; }
    life.stepFlights(1 / 30);
    const inSpace = Life.partOfFlight(life.flightOf(placed).age) > 0, before = riders().map(({ far }) => far);
    for (const one of people) life.stepWalker(one, 1 / 30);
    if (!inSpace) continue;
    if (before.length > 0) withRiders++;
    assert.equal(riders().map(({ far }) => far.toFixed(1)).join(), before.map((far) => far.toFixed(1)).join());
  }
  assert.ok(flights > 3 && withRiders > 500, `${flights} ${withRiders}`);
  assert.equal(JSON.stringify(board.cards), map);
});

test("D219: a tap on a balloon goes to it, but a marked square in front gets the tap first", () => {
  // Controls runs here with a small stand-in for the page.
  const calls = [];
  const controls = Object.assign(controlsOf({ life: { sendToSpace: () => calls.push("balloon"), touch: () => calls.push("card") } }), { chooseSquare: () => calls.push("square") });
  const thing = (...selectors) => ({ closest: (asked) => selectors.includes(asked) ? {} : null });
  for (const target of [thing(".balloon"), thing(".square", ".balloon"), thing(".card")]) controls.tapMap({ target, clientX: 0, clientY: 0 });
  assert.deepEqual(calls, ["balloon", "square", "card"]);
});

test("D532: the road bends on 4 of the 96 cards, two of them beside a city, to the left and to the right", () => {
  const bends = (edges) => edges.split("R").length === 3 && turns(edges).some((one) => one.startsWith("RR"));
  assert.equal(cards().filter(bends).length, 4);
  assert.equal(count("PPRR"), 2);
  same(["RRCP", "RRPC"].map(count), [1, 1]);
  for (const land of "LOM") same([count(`RR${land}P`), count(`RRP${land}`)], [0, 0], land);
  assert.equal(count("HRHR"), 0);
});
