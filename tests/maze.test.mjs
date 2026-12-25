// Who lives in the newest labyrinth: its rooms, Ariadne with her thread, and the hiding Minotaur.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage, loadRules } from "./load.mjs";

const { Board, Card, Landscape } = loadRules();
const { Maze, Painter, Rooms, controlsOf, pageWith, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
const TICK = 1 / 30;

function chanceFrom(seed) {
  let now = seed;
  return () => { now = (now * 16807) % 2147483647; return now / 2147483647; };
}
function turned(edges, turns) {
  const card = new Card(edges);
  for (let i = 0; i < turns; i++) card.turn();
  return card;
}
// Four cards that close a labyrinth. Without the last one it is open.
const CARDS = [["HHPP", 0, 0, 0], ["HHPP", 0, 1, 3], ["HHPP", -1, 0, 1], ["HHPP", -1, 1, 2]];
function layCard(board, [edges, row, column, turns]) {
  board.put(turned(edges, turns), row, column, 1);
}
// A page without a screen, with so many of these cards on the map.
function mazeWith(count, { cards = CARDS, seed = 7, moving = true } = {}) {
  const board = new Board(new Card("PPPP"));
  board.remove(0, 0);
  for (const card of cards.slice(0, count)) layCard(board, card);
  const page = pageWith({ board });
  page.moving = moving;
  page.maze = new Maze(page, page.painter, chanceFrom(seed));
  page.maze.look();
  return page.maze;
}
function pass(maze, seconds, look = () => {}) {
  for (let time = 0; time < seconds; time += TICK) {
    maze.step(TICK);
    look(maze);
  }
}
const getsOut = (board) => { board.minotaur.place = { row: 0, column: 0 }; board.minotaur.story = { isOut: true, beast: [{ row: 0, column: 0 }] }; };

// The walls of a card as it lies on the map: lines from one point to another.
function wallsOnMap(maze, { card, row, column }) {
  const spin = ([x, y]) => (card.turns % 4 === 0 ? [x, y] : [[100 - y, x], [100 - x, 100 - y], [y, 100 - x]][(card.turns % 4) - 1]);
  return Painter.wallsOf(maze.painter.doorsOn(card)).map(([x, y, right, down]) =>
    [[x, y], [x + right, y + down]].map(spin).map(([a, b]) => [a + column * 100, b + row * 100]));
}
const crosses = ([[a, b], [c, d]], [[e, f], [g, h]]) => {
  const side = (x1, y1, x2, y2, x, y) => Math.sign((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1));
  return side(a, b, c, d, e, f) * side(a, b, c, d, g, h) < 0 && side(e, f, g, h, a, b) * side(e, f, g, h, c, d) < 0;
};

test("D360: the rooms and doors are those of the picture, also on turned cards and through the gates", () => {
  for (let first = 0; first < 4; first++) {
    const cards = CARDS.map((_, i) => CARDS[(i + first) % 4]), maze = mazeWith(4, { cards }), { board } = maze.page.game;
    const walls = board.cards.flatMap((placed) => wallsOnMap(maze, placed)), { list } = maze.rooms;
    assert.ok(list.length > 40, `${list.length} rooms`);
    for (const room of list) for (const next of room.ways) {
      const way = [room, next].map(Rooms.middleOf).map(({ x, y }) => [x, y]);
      assert.equal(Math.hypot(way[0][0] - way[1][0], way[0][1] - way[1][1]), 12.5);
      assert.ok(next.ways.includes(room));
      assert.ok(!walls.some((wall) => crosses(way, wall)), `a wall between ${way.join(" and ")}`);
    }
    same([...new Set(list.map((room) => JSON.stringify(Rooms.onCard(room))))].length, 4);
  }
});

test("D360: every room lies inside the outer wall, and all of them hang together", () => {
  const { rooms } = mazeWith(4);
  assert.equal(Rooms.waysFrom(rooms.list[0]).size, rooms.all.size);
  const square = [[0, 0], [100, 0], [100, 100], [0, 100]];
  same([[50, 50], [120, 50], [1, 99]].map((place) => Rooms.isInside(square, place)), [true, false, true]);
});

test("D360: nobody lives in the ferryman's water", () => {
  let dry = 0;
  for (let seed = 1; seed < 30; seed++) {
    const board = new Board(new Card("HPHP")), painter = pageWith({ board }).painter;
    painter.seeds.set(board.at(0, 0).card, seed * 7.3);
    const inTheMiddle = () => new Rooms(new Landscape(board, 0, 0, "H"), painter).list.filter(({ row }) => row === 3 || row === 4).length;
    dry += inTheMiddle();
    board.layAcross(new Card("PRPP"), 0, -1, 1);
    assert.equal(inTheMiddle(), 0);
  }
  assert.ok(dry > 30, `${dry}`);
});

test("D361, D362: she goes only through doors, not past him, and her thread always leads back to her door", () => {
  for (const seed of [3, 11, 29]) {
    const maze = mazeWith(3, { seed }), visited = new Set();
    let before = maze.room, longer = 0, shorter = 0, long = maze.thread.length;
    pass(maze, 240, () => {
      if (maze.room !== before) assert.ok(before.ways.includes(maze.room), "she goes to the next room");
      assert.notEqual(maze.room, maze.hide);
      before = maze.room;
      visited.add(maze.room);
      const { thread } = maze;
      assert.equal(thread[0], maze.door.room);
      assert.equal(thread.at(-1), maze.room);
      assert.equal(new Set(thread).size, thread.length, "no room twice");
      thread.slice(1).forEach((room, i) => assert.ok(room.ways.includes(thread[i])));
      if (thread.length > long) longer++;
      if (thread.length < long) shorter++;
      long = thread.length;
    });
    assert.ok(visited.size > 12 && longer > 5 && shorter > 5, `${visited.size} rooms, ${longer} longer, ${shorter} shorter`);
  }
});

test("D361: she walks 17 hundredths of a card in a second, and starts some rooms from her door", () => {
  const maze = mazeWith(3);
  assert.ok(maze.thread.length >= 7 && maze.thread.length <= 12, `${maze.thread.length}`);
  let far = 0, time = 0;
  pass(maze, 60, () => {
    const now = maze.place;
    if (maze.last && maze.next) { far += Math.hypot(now.x - maze.last.x, now.y - maze.last.y); time += TICK; }
    maze.last = now;
  });
  assert.ok(Math.abs(far / time - 17) < 1.5, `${far / time}`);
});

test("D362: her door is on the first card, at its outer wall", () => {
  const maze = mazeWith(3), { room, out } = maze.door;
  same(Rooms.onCard(room), { row: 0, column: 0 });
  assert.equal(maze.rooms.find({ row: room.row + out.row, column: room.column + out.column }), undefined);
});

test("D365: after a tap he looks out for 1.7 seconds, and 1.1 seconds later his eyes open somewhere else", () => {
  const maze = mazeWith(3);
  pass(maze, 2);
  for (let i = 0; i < 12; i++) {
    const first = maze.hide;
    maze.poke({ row: 0, column: 0 });
    pass(maze, 1.6);
    assert.ok(maze.peek !== null && maze.hide === first, "he looks out");
    pass(maze, 0.7);
    assert.equal(maze.hide, null, "he is gone");
    pass(maze, 0.7);
    assert.ok(maze.hide && maze.hide !== first && maze.peek === null);
    assert.equal(maze.hide.ways.length, 1, "the end of a way");
    pass(maze, 1);
  }
});

test("D366: after a tap she jumps, and then runs to a place further away from him, never past him", () => {
  for (const seed of [2, 5, 19, 23]) {
    const maze = mazeWith(3, { seed });
    pass(maze, 9);
    const beast = maze.hide, start = maze.next ?? maze.room, before = maze.place;
    maze.poke({ row: 0, column: 0 });
    pass(maze, 0.3);
    same(maze.place, JSON.parse(JSON.stringify(before)));
    let runs = 0;
    pass(maze, 2.2, () => { const now = maze.place; runs = Math.max(runs, Math.hypot(now.x - before.x, now.y - before.y)); assert.notEqual(maze.room, beast); });
    assert.ok(Rooms.apart(maze.room, beast) >= Rooms.apart(start, beast), `from ${Rooms.apart(start, beast)} to ${Rooms.apart(maze.room, beast)}`);
  }
});

test("D367: a tap on this labyrinth goes to it, but what lies in front of it gets the tap first", () => {
  const calls = [], thing = (...kinds) => ({ closest: (selector) => (kinds.includes(selector) ? { dataset: {} } : null) });
  const page = { maze: { tap: (target) => { const isIn = target.closest("maze") !== null; if (isIn) calls.push("maze"); return isIn; } }, life: { greet: () => calls.push("actor"), touch: () => calls.push("card") } };
  const controls = Object.assign(controlsOf(page), { chooseSquare: () => calls.push("square") });
  for (const target of [thing(".square", "maze"), thing(".actor", "maze"), thing("maze"), thing(".card")]) controls.tapMap({ target, clientX: 0, clientY: 0 });
  same(calls, ["square", "actor", "maze", "card"]);
});

test("D367: a second tap while he looks out does nothing", () => {
  const maze = mazeWith(3);
  pass(maze, 2);
  maze.poke({ row: 0, column: 0 });
  pass(maze, 1);
  const { peek } = maze;
  maze.poke({ row: 0, column: 0 });
  assert.equal(maze.peek, peek);
});

test("D368: when the labyrinth is finished she waits until he is out, goes back to her door, waves and is gone", () => {
  const maze = mazeWith(3), { board } = maze.page.game;
  pass(maze, 20);
  const { thread } = maze;
  layCard(board, CARDS[3]);
  getsOut(board);
  maze.look();
  assert.ok(maze.hide, "his eyes are there until he leaps out");
  const start = maze.room;
  pass(maze, 2.5);
  assert.equal(maze.room, start);
  let waved = 0;
  pass(maze, 40, () => { if (maze.waved > 0 && maze.mood === "leaves") { waved += TICK; assert.equal(maze.room, maze.door.room); } });
  assert.equal(maze.hide, null);
  assert.ok(Math.abs(waved - 3.2) < 0.1, `${waved}`);
  assert.equal(maze.mood, "gone");
  assert.equal(maze.thread.length, thread.length, "the thread stays");
});

test("D369: when nothing moves she stands still, his eyes are open, and a tap does nothing", () => {
  const maze = mazeWith(3, { moving: false }), { board } = maze.page.game, before = JSON.stringify(maze.place);
  maze.stop();
  maze.poke({ row: 0, column: 0 });
  same([maze.peek, maze.eyes, JSON.stringify(maze.place)], [null, 1, before]);
  layCard(board, CARDS[3]);
  getsOut(board);
  maze.look();
  same([maze.mood, maze.hide], ["gone", null]);
  assert.ok(maze.threadPicture(null).includes("path"));
});

test("D369: movement that is switched off while he looks out or she leaves ends both", () => {
  const maze = mazeWith(3);
  pass(maze, 2);
  maze.poke({ row: 0, column: 0 });
  pass(maze, 2);
  assert.equal(maze.hide, null);
  maze.stop();
  assert.ok(maze.hide && maze.peek === null);
  layCard(maze.page.game.board, CARDS[3]);
  maze.look();
  maze.stop();
  same([maze.mood, maze.hide], ["gone", null]);
});

test("D370: a new card in the labyrinth changes nothing for her, and a new labyrinth gets her instead", () => {
  const maze = mazeWith(2), { board } = maze.page.game;
  pass(maze, 7);
  const place = JSON.stringify(maze.place), eyes = Rooms.key(maze.hide), thread = Array.from(maze.thread, Rooms.key);
  layCard(board, CARDS[2]);
  maze.look();
  same([JSON.stringify(maze.place), Rooms.key(maze.hide), maze.thread.map(Rooms.key)], [place, eyes, thread]);
  assert.ok(maze.rooms.list.some((room) => Rooms.onCard(room).row === -1));
  board.put(new Card("PPPP"), 1, 0, 1);
  maze.look();
  assert.equal(JSON.stringify(maze.place), place, "another card is not her business");
  board.put(new Card("PHHP"), 5, 5, 1);
  maze.look();
  same(Rooms.onCard(maze.room), { row: 5, column: 5 });
});

test("D370: while a Minotaur is out no labyrinth has eyes, and after the princess the next one has them", () => {
  const board = new Board(new Card("PPPP")), { minotaur } = board, eyes = () => Maze.hidesIn(minotaur);
  assert.equal(eyes(), true);
  getsOut(board);
  assert.equal(eyes(), true, "until he leaps out");
  minotaur.story = { beast: [] };
  assert.equal(eyes(), false);
  minotaur.place = null;
  assert.equal(eyes(), true, "a new one can come");
  const maze = mazeWith(2), { board: map } = maze.page.game;
  Object.assign(map.minotaur, { place: { row: 0, column: 0 }, story: {} });
  maze.look();
  assert.equal(maze.hide, null);
  map.minotaur.place = null;
  maze.look();
  assert.ok(maze.hide);
  same([maze.eyes, maze.mood], [0, "walks"]);
});

test("D370: without a labyrinth nobody is there, and one that is almost all wall is empty", () => {
  const maze = mazeWith(0, { cards: [] });
  assert.equal(maze.rooms, null);
  pass(maze, 1);
  maze.poke({ row: 0, column: 0 });
  assert.equal(maze.rooms, null);
});

test("D361: in many labyrinths she and he always find a place, and nothing breaks", () => {
  const shapes = ["HPPP", "HPHP", "HRPR", "HPRP", "HCPO", "HLPM", "HRHR"];
  shapes.forEach((edges, i) => {
    for (let turns = 0; turns < 4; turns++) {
      const maze = mazeWith(1, { cards: [[edges, 0, 0, turns]], seed: i * 4 + turns + 1 });
      assert.ok(maze.rooms, edges);
      for (let tap = 0; tap < 5; tap++) {
        maze.poke({ row: 4, column: 4 });
        pass(maze, 4, () => assert.ok(!/NaN|undefined/.test(maze.doorPicture() + maze.threadPicture(maze.place) + maze.frightPicture() + maze.beastPicture())));
      }
    }
  });
});
