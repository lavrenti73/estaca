// Tests for Mayhem: the gods break tiles (step 45).
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const rules = loadRules();
const { Board, Card, Game, Landscape, Minotaur, Pile, Rival, Wrath } = rules;
const { controlsOf, pageWith, read, screen, Rage } = loadPage();
const length = (name = "long") => read("LENGTHS")[name];
const plain = (value) => JSON.parse(JSON.stringify(value));
const at = ({ row, column }) => `${row},${column}`;
// Numbers by chance that are the same in every run.
function chanceFrom(seed) {
  let state = ((seed + 1) * 7919 * 48271) % 2147483647; // far apart, also for small seeds
  return () => ((state = (state * 48271) % 2147483647) - 1) / 2147483646;
}
// A game of Mayhem in which nobody strikes by himself, on a map from [edges, row, column, player].
function gameOn(cards, { players = 2, withCivilisation = true, newest = { row: 99, column: 99 } } = {}) {
  const game = Game.for(players, null, withCivilisation, length(), false, true);
  game.board.squares.clear();
  for (const [edges, row, column, player = 1] of cards) game.board.put(new Card(edges), row, column, player);
  game.newest = newest;
  game.wrath = new Wrath(chanceFrom(3));
  game.wrath.wait = 999;
  return game;
}
const breaks = (game, ...squares) => {
  const tiles = squares.map(([row, column]) => game.board.at(row, column));
  game.blow = { kind: "bolt", from: tiles[0], tiles };
  return game.suffer();
};
// Two Owls lay so many cards.
function played(seed, laid, stops = () => false) {
  const owls = [new Rival("Owl", chanceFrom(seed)), new Rival("Owl", chanceFrom(seed + 50))];
  const game = Game.for(2, new Rival("Owl"), true, length(), false, true);
  game.wrath = new Wrath(chanceFrom(seed));
  while (!game.over && game.laid < laid && !stops(game)) {
    game.reveal();
    if (!game.hand) break;
    const move = owls[game.player - 1].chooseMove(game.viewForRival);
    game.prepare(move);
    game.choose(move.row, move.column);
    game.choose(move.row, move.column);
  }
  return game;
}

// The pile is shuffled by chance: a map on which every god finds something to break.
const hasAllLands = (game) => ["quake", "wave", "fire", "bolt"].every((kind) => new Wrath(chanceFrom(1)).strike(game, [kind]));
test("D659: the gods come after 23 to 33 cards and then after 7 to 17, never the same twice in a row", () => {
  const firsts = [], pauses = [];
  for (let seed = 0; seed < 30; seed++) {
    firsts.push(new Wrath(chanceFrom(seed * 77)).wait);
    pauses.push(new Wrath(chanceFrom(seed * 77)).pause());
  }
  assert.ok(Math.min(...firsts) >= 23 && Math.max(...firsts) <= 33 && new Set(firsts).size > 5);
  assert.ok(Math.min(...pauses) >= 7 && Math.max(...pauses) <= 17);
  const game = [4, 5, 6, 7, 8, 9].map((seed) => played(seed, 60)).find(hasAllLands);
  const kinds = [];
  for (let i = 0; i < 30; i++) kinds.push(game.wrath.strike(game)?.kind);
  assert.ok(kinds.every((kind, i) => kind !== kinds[i - 1]));
  assert.equal(new Set(kinds).size, 4, "all four come");
});

test("D659: nobody comes with an evening or with an empty pile", () => {
  const game = played(4, 60);
  game.wrath.wait = 1;
  Object.defineProperty(game.civilisation, "isEvening", { value: true, configurable: true });
  assert.equal(game.wrath.cardLaid(game), null);
  Object.defineProperty(game.civilisation, "isEvening", { value: false, configurable: true });
  assert.ok(game.wrath.cardLaid(game), "the next card brings him");
  game.wrath.wait = 1;
  game.pile.cards.length = 0;
  assert.equal(game.wrath.cardLaid(game), null);
});

test("D657: a switch below Civilisation begins Mayhem, for every number of players and both lengths, and it is off at first", () => {
  const box = html.match(/<label id="mayhemLabel">[\s\S]*?<\/label>/)[0];
  assert.match(box, /<input type="checkbox" id="mayhem">/);
  assert.match(box, /The gods break some tiles/);
  assert.ok(html.indexOf('id="civLabel"') < html.indexOf(box) && html.indexOf(box) < html.indexOf('id="length"'));
  const { document } = screen, { querySelector } = document;
  const begin = (isMayhem, value, ...choice) => {
    let started = null;
    document.querySelector = (selector) => (selector === "#length :checked" ? { value } : querySelector(selector));
    screen.elements = { players: { close() {} }, civ: { checked: true }, mayhem: { checked: isMayhem }, pile: { focus() {} } };
    controlsOf({ start: (game) => { started = game; }, sounds: { play() {} } }).newGame(...choice);
    screen.elements = {};
    document.querySelector = querySelector;
    return [started.pile.left, Boolean(started.wrath)];
  };
  assert.deepEqual([begin(true, "normal", 4), begin(true, "long", 4)], [[96, true], [144, true]]);
  assert.deepEqual([begin(true, "normal", 2, new Rival("Fox")), begin(true, "long", 2, new Rival("Fox"))], [[96, true], [144, true]]);
  assert.deepEqual([begin(false, "normal", 4), begin(false, "long", 2, new Rival("Fox"))], [[96, false], [144, false]]);
});

test("D658: the game has only two piles, of 96 and of 144 tiles, and Mayhem changes neither the pile nor the days", () => {
  assert.deepEqual(Object.keys(read("LENGTHS")), ["normal", "long"]);
  for (const [name, tiles, days] of [["normal", 96, 6], ["long", 144, 9]]) {
    const game = Game.for(2, null, true, length(name), false, true);
    assert.deepEqual([game.pile.left, game.days, game.civilisation.evenings.length, Boolean(game.wrath)], [tiles, days, days, true]);
  }
});

test("D939: no god ever breaks more than 2 tiles, in whole games of both lengths", () => {
  let strikes = 0;
  for (let seed = 1; seed < 4; seed++)
    for (const name of ["normal", "long"]) {
      const game = Game.for(2, null, true, length(name), false, true), chance = chanceFrom(seed);
      game.wrath = new Wrath(chanceFrom(seed + 20));
      while (!game.over) {
        game.reveal();
        if (!game.hand) break;
        while (game.places.length === 0) game.turn();
        const { row, column } = game.places[Math.floor(chance() * game.places.length)];
        game.choose(row, column); game.choose(row, column);
        if (!game.blow) continue;
        strikes++;
        assert.ok(game.blow.tiles.length <= 2, `${game.blow.kind} breaks ${game.blow.tiles.length}`);
        game.suffer();
      }
    }
  assert.ok(strikes > 20, `${strikes} catastrophes`);
});

test("D660: an earthquake breaks two tiles side by side out of the longest line", () => {
  const row = Array.from({ length: 7 }, (_, i) => ["PPPP", 0, i]);
  const game = gameOn([...row, ["PPPP", 1, 0], ["PPPP", 2, 0], ["PPPP", 3, 0]]);
  for (let i = 0; i < 12; i++) {
    const { tiles } = game.wrath.quake(game);
    assert.equal(tiles.length, 2);
    assert.ok(tiles.every((tile, n) => tile.row === 0 && tile.column === tiles[0].column + n));
  }
  assert.equal(gameOn(row.slice(0, 1)).wrath.quake(gameOn(row.slice(0, 1))), null, "no line is long enough");
});

test("D661: a tsunami takes up to two tiles around the largest open lake, and the lake stays", () => {
  const shore = [[-1, 0], [-1, 1], [1, 0], [1, 1], [0, -1], [-1, -1]].map(([row, column]) => ["PPPP", row, column]);
  const game = gameOn([["LLPP", 0, 0], ["PLPL", 0, 1], ...shore, ["PPPP", 0, 5], ["PLPP", 0, 6]]);
  for (let i = 0; i < 12; i++) {
    const { from, tiles } = game.wrath.wave(game);
    assert.equal(tiles.length, 2);
    assert.ok(["0,0", "0,1"].includes(at(from)));
    for (const { row, column } of tiles) assert.ok(shore.some(([, r, c]) => r === row && c === column), `${row},${column}`);
  }
  const calm = gameOn([["PLPP", 0, 0], ["PPPL", 0, 1], ["PPPP", 1, 0]]);
  assert.equal(calm.wrath.wave(calm), null, "a closed lake is calm");
});

test("D662: Hephaestus takes up to two tiles of the largest open grove, and a closed one is safe", () => {
  const game = gameOn([["POPP", 0, 0], ["POPO", 0, 1], ["POPO", 0, 2], ["POPO", 0, 3], ["OPPP", 5, 5]]);
  for (let i = 0; i < 12; i++) {
    const { tiles } = game.wrath.fire(game);
    assert.equal(tiles.length, 2);
    assert.ok(tiles.every(({ row }) => row === 0));
    const columns = tiles.map(({ column }) => column).sort();
    assert.ok(columns[1] - columns[0] <= 2);
  }
  const safe = gameOn([["POPP", 0, 0], ["PPPO", 0, 1]]);
  assert.equal(safe.wrath.fire(safe), null);
});

test("D663: Zeus strikes the largest land of whoever leads, never a road, and stays away if two lead", () => {
  const cards = [["PCPP", 0, 0, 1], ["PCPC", 0, 1, 1], ["PPPC", 0, 2, 2], ["POPP", 4, 0, 2], ["POPO", 4, 1, 2], ["POPO", 4, 2, 2], ["RPRP", 8, 0, 1], ["RPRP", 9, 0, 1], ["RPRP", 10, 0, 1], ["RPRP", 11, 0, 1]];
  const game = gameOn(cards);
  const lead = (first, second) => Object.defineProperty(game.score, "totals", { value: [first, second], configurable: true });
  lead(9, 4);
  for (let i = 0; i < 8; i++) assert.ok(game.wrath.bolt(game).tiles.every(({ row }) => row === 0), "the city of player 1, although it is closed");
  assert.equal(game.wrath.bolt(game).tiles.length, 2);
  lead(4, 9);
  assert.ok(game.wrath.bolt(game).tiles.every(({ row }) => row === 4));
  lead(9, 9);
  assert.equal(game.wrath.bolt(game), null);
});

test("D664: temples, creatures, who was turned back, and the newest tile are spared", () => {
  const spare = (change) => {
    const game = gameOn([["PPPP", 0, 0], ["PPPP", 0, 1]]);
    change(game);
    return plain(game.wrath.strike(game, ["quake"]).tiles.map(at));
  };
  const here = { row: 0, column: 0 };
  for (const change of [
    (game) => { game.newest = here; },
    (game) => { game.board.minotaur.place = here; },
    (game) => { game.board.minotaur.princesses.push(here); },
    (game) => { game.scourges.place = here; },
  ]) assert.deepEqual(spare(change), ["0,1"], String(change));
  const game = gameOn([["PPPP", 0, 0]]);
  const temple = Object.keys(read("CARDS_IN_PILE")).map((edges) => new Card(edges)).find((card) => card.hasTemple);
  assert.ok(Wrath.isSpared(game, { card: temple, row: 7, column: 7 }));
  for (let seed = 1; seed < 6; seed++) {
    const busy = played(seed, 90);
    for (let i = 0; i < 20; i++)
      for (const placed of busy.wrath.strike(busy)?.tiles ?? []) assert.ok(!Wrath.isSpared(busy, placed));
  }
});

test("D665: a broken tile is gone, and a card fits in its square as in any other", () => {
  const game = gameOn([["PPPP", 0, 0], ["PCPP", 0, 1], ["PPPC", 0, 2]]);
  breaks(game, [0, 1]);
  assert.equal(game.board.at(0, 1), undefined);
  assert.equal(game.board.cards.length, 2);
  assert.equal(game.board.fits(new Card("PCPP"), 0, 1), true);
  assert.equal(game.board.fits(new Card("PPPP"), 0, 1), false);
});

test("D665: next to a ferryman, a bridge or a balloon the broken road card can be laid again, and nothing else", () => {
  for (const crossed of ["PPPP", "HPHP", "RPRP"])
    for (const broken of [0, 2]) {
      const game = gameOn([["PRPR", 0, 0]]);
      game.board.layAcross(new Card(crossed), 0, 1, 1);
      game.board.put(new Card("PPPR"), 0, 2, 1);
      breaks(game, [0, broken]);
      assert.equal(game.board.fits(new Card(broken === 0 ? "PRPR" : "PPPR"), 0, broken), true, `${crossed}, ${broken}: a road`);
      assert.equal(game.board.fits(new Card("PPPP"), 0, broken), false, `${crossed}, ${broken}: a meadow would cut the road`);
    }
});

test("D666: over a broken way the Minotaur jumps to the nearest tile, and a princess alone on an island stays", () => {
  const game = gameOn([["PPPP", 0, 0], ["PPPP", 0, 3], ["PPPP", 0, 4], ["PPPP", 0, 5]]);
  const step = Minotaur.stepTowards ?? Minotaur.stepTo;
  if (step) assert.equal(at(step.call(Minotaur, game.board, { row: 0, column: 0 }, { row: 0, column: 5 })), "0,3");
  // Whole games: whoever walks is always on a tile, after every catastrophe and every card.
  for (let seed = 1; seed < 9; seed++)
    played(seed, 192, ({ board }) => {
      const { place, circe, princesses } = board.minotaur;
      for (const square of [place, circe, ...princesses]) if (square) assert.ok(board.at(square.row, square.column) || board.squares.size === 0, `seed ${seed}: ${at(square)}`);
      return false;
    });
});

test("D667: closed again, a land gives points only for the new tile, and 2 extra", () => {
  const game = gameOn([["PCPP", 0, 0, 1], ["PPPC", 0, 1, 2]]);
  const cityAt = (row, column) => Landscape.finishedAt(game.board, row, column).find(({ land }) => land === "C");
  assert.deepEqual([...game.score.pointsFor(cityAt(0, 1), 1)], [4, 2]);
  breaks(game, [0, 1]);
  assert.deepEqual(plain(Landscape.all(game.board).find(({ land }) => land === "C").newOwners), []);
  game.board.put(new Card("PPPC"), 0, 1, 2);
  assert.deepEqual(plain(cityAt(0, 1).newOwners), [2]);
  assert.deepEqual([...game.score.pointsFor(cityAt(0, 1), 2)], [0, 4], "2 for the new tile and 2 extra");
  assert.equal(cityAt(0, 1).size, 2, "it is as large as it looks");
});

test("D668: a big land that was hit still counts as big for the new tile", () => {
  const game = gameOn([["PCPP", 0, 0, 1], ...[1, 2, 3].map((column) => ["PCPC", 0, column, 1]), ["PPPC", 0, 4, 1]]);
  breaks(game, [0, 4]);
  game.board.put(new Card("PPPC"), 0, 4, 2);
  const city = Landscape.finishedAt(game.board, 0, 4).find(({ land }) => land === "C");
  assert.equal(game.score.pointsFor(city, 2)[1], 2 * 3 + 2);
});

test("D669: a land that was hit pays nothing and takes no building, until it is closed again", () => {
  const game = gameOn([["PCPP", 0, 0, 1], ["PPPC", 0, 1, 1]]);
  const { civilisation, board } = game;
  const cityAt = () => Landscape.finishedAt(board, 0, 0).find(({ land }) => land === "C");
  civilisation.addLand(cityAt());
  civilisation.goods[0] = { W: 9, O: 9, L: 9, M: 9 };
  const [site] = civilisation.sites;
  civilisation.build(site, "theatre", 1);
  const other = site.home.column === 0 ? 1 : 0;
  assert.equal(breaks(game, [0, other]).length, 0, "the theatre stays, its own tile is whole");
  assert.equal(site.isBroken, true);
  assert.equal(civilisation.hasBuilding(new Set(board.cards)), false);
  assert.equal(civilisation.placesFor(1).length, 0);
  board.put(new Card(other === 1 ? "PPPC" : "PCPP"), 0, other, 2);
  civilisation.addLand(cityAt());
  assert.equal(site.isBroken, false);
  assert.equal(civilisation.sites.length, 1);
  assert.deepEqual(plain([...site.owners].sort()), [1, 2], "now player 2 has a card in it too");
  assert.equal(breaks(game, [0, site.home.column]).length, 1, "the theatre falls with its own tile");
  assert.equal(civilisation.sites.length, 0);
});

test("D670: the tiles go before the next card at the latest, points stay, and the game goes on to its end", () => {
  const game = played(6, 192, ({ blow }) => blow);
  const [{ tiles }, before, totals] = [game.blow, game.board.cards.length, plain(game.score.totals)];
  game.reveal();
  assert.equal(game.board.cards.length, before - tiles.length);
  assert.deepEqual(plain(game.score.totals), totals);
  for (let seed = 20; seed < 28; seed++) {
    const whole = played(seed, 999);
    assert.deepEqual([whole.pile.left, whole.isPileOut], [0, true], `seed ${seed}`);
  }
});

// ---------- What one sees.

const SCENES = () => Object.entries(read("WRATHS")).map(([kind, { scene, lasts }]) => ({ kind, name: scene, lasts }));
// A page of 1000 by 700 that shows this game, and its Rage.
function rageOf(game, cardSize = 60) {
  const page = pageWith(game);
  const shaken = [];
  const sheet = { animate: (steps, { delay }) => shaken.push(delay), getAttribute: () => "0 0 1600 1100" };
  screen.elements = { ...Object.fromEntries(["underside", "under", "land", "walks", "flags", "beasts", "built", "map", "light"].map((id) => [id, sheet])), wrath: { style: {}, classList: { toggle() {} } } };
  Object.assign(page.view, { cardSize, middle: { x: 200, y: 0 }, freePart: () => ({ left: 0, top: 0, width: 1000, height: 700 }) });
  const rage = page.rage;
  rage.acts = [];
  return { page, rage, shaken };
}

test("D671: in every scene all pictures move in good order, and stop before the next card", () => {
  for (const { kind, name, lasts } of SCENES())
    for (const count of [1, 2, 3, 4, 5]) {
      if (count > { quake: 5, wave: 4, fire: 3, bolt: 2, shot: 1 }[kind]) continue;
      const tiles = Array.from({ length: count }, (_, column) => ({ row: 0, column, card: new Card("PPPP") }));
      const { rage, shaken } = rageOf({ board: { cards: tiles } });
      const site = { land: "C", cards: new Set([{ row: 3, column: 4, card: new Card("CPPP"), player: 1 }]), home: { row: 3, column: 4 } }; // of the catapult
      const picture = rage[name]({ kind, from: { row: 1, column: 0 }, tiles, site, by: 1 }, tiles.map(() => "<rect/>"));
      assert.ok(!/NaN|undefined/.test(picture), `${name}, ${count} tiles`);
      assert.ok(shaken.length > 0, `${name}: the map shakes`);
      for (const frames of rage.acts) {
        const times = frames.map((frame) => frame.at);
        assert.ok(times[0] >= 0 && times.every((time, i) => i === 0 || time >= times[i - 1]), `${name}, ${count} tiles: ${times}`);
        for (const frame of frames) for (const value of Object.values(frame)) assert.ok(typeof value === "string" || Number.isFinite(value), `${name}: ${JSON.stringify(frame)}`);
      }
      const clips = [...picture.matchAll(/<clipPath id="([^"]+)"/g)].map(([, id]) => id);
      assert.equal(new Set(clips).size, clips.length, `${name}: every clip has its own name`);
      assert.ok(lasts >= 4000 && lasts <= 5500);
    }
  screen.elements = {};
});

test("D671: a god is as large on a small map as on a large one", () => {
  const sizes = [20, 45, 90].map((cardSize) => (rageOf({}, cardSize).rage.sizeOf(100) * cardSize) / 100);
  assert.ok(Math.max(...sizes) - Math.min(...sizes) < 0.001 * Math.max(...sizes));
  assert.ok(sizes[0] * 100 >= 0.4 * 700);
  screen.elements = {};
});

test("D671: nobody lays a card while the tiles fall", () => {
  const { page } = rageOf(gameOn([["PPPP", 0, 0]]));
  assert.equal(page.mayPlay ?? controlsOf(page).mayPlay, true);
  page.rage.isOn = true;
  assert.equal(page.mayPlay ?? controlsOf(page).mayPlay, false);
  screen.elements = {};
});

test("D1015: when a god strikes one reads only the name, in the same form for all four, and it goes with the scene", () => {
  const { page, rage } = rageOf(gameOn([["PPPP", 0, 0]]));
  page.view.onScreen = () => ({ x: 0, y: 0 });
  const name = screen.elements.wrath;
  const said = ["quake", "wave", "fire", "bolt"].map((kind) => { rage.tell({ kind, tiles: [{ row: 0, column: 0 }] }); return name.textContent; });
  assert.deepEqual(said, ["Enceladus", "Poseidon", "Hephaestus", "Zeus"].map((god) => `The wrath of ${god}`));
  assert.equal(name.hidden, false);
  rage.hideName();
  assert.equal(name.hidden, true);
  const line = html.split("\n").find((one) => one.startsWith("  #wrath {"));
  assert.doesNotMatch(line, /background|border/, "no box");
  screen.elements = {};
});

test("D677: each of the four, and the shot, has a recording of its own, and the hammer lands when one hears it", () => {
  const { code } = scripts.find(({ attributes }) => /id="recordings"/.test(attributes));
  const tapes = Object.keys(read("WRATHS")).map((kind) => code.match(new RegExp(`^  ${kind}: "([^"]+)"`, "m"))?.[1]);
  assert.ok(tapes.every(Boolean));
  assert.equal(new Set(tapes).size, 5);
  for (const kind of Object.keys(read("WRATHS"))) assert.equal(read("SOUND")[kind].tape, kind);
  assert.deepEqual(plain(read("BLOWS")), [1000, 2050, 3100]);
});

test("D1018: one hears every blow of a god when it lands: two bolts thunder twice, each fist knocks, and the hammer has its three blows in its recording", () => {
  const Rage = read("Rage"), SOUND = read("SOUND"), BOLTS = read("BOLTS");
  const heard = (kind, count, canMove = true) => plain(Rage.soundsOf({ kind, tiles: Array(count).fill({}) }, canMove));
  assert.deepEqual([1, 2].map((count) => heard("bolt", count)), [[["bolt", 0]], [["bolts", 0]]]);
  const [first, second] = SOUND.bolts.parts;
  assert.equal(SOUND.bolts.tape, "bolt");
  assert.ok(Math.abs(second.at - first.at - (BOLTS[1] - BOLTS[0]) / 1000) < 0.001, "the second thunder comes with the second bolt");
  assert.ok(first.fades > BOLTS[0] / 1000 + 0.5 && first.fades < BOLTS[1] / 1000, "the first one makes way just before");
  assert.deepEqual(heard("quake", 2), [["quake", 0], ["fist", 0.56], ["fist", 0.94]]);
  assert.deepEqual([heard("wave", 2), heard("fire", 2)], [[["wave", 0]], [["fire", 0]]]);
  assert.deepEqual(heard("fire", 1, false), [["flames", 0]], "nobody waits for a hammer that does not move");
  assert.deepEqual([heard("bolt", 2, false), heard("quake", 2, false), heard("shot", 1, false)], [[["bolt", 0]], [["quake", 0]], [["hit", 0]]], "without motion there is one blow");
  assert.deepEqual(heard("shot", 1), [["shot", 0], ["hit", 2.65]]);
});

test("D678: \"How to play\" explains Mayhem and names the habit of each god", () => {
  const text = html.match(/<h2>Mayhem<\/h2>[\s\S]*?<\/div><!-- the end of Mayhem -->/)[0].replace(/<[^>]+>/g, "").replaceAll("&nbsp;", " ");
  for (const word of ["Enceladus", "longest", "Poseidon", "lake", "Hephaestus", "grove", "Zeus", "leads", "never more than 2"]) assert.ok(text.includes(word), word);
  for (const sentence of text.split(/[.!?:]/)) assert.ok(sentence.trim().split(/\s+/).length <= 20, sentence);
});

// ---------- One coin joins two roads that face each other.

// The hole of the student's photo: a road waits on the left and on the right, and below is what "below" shows.
const hole = (below = "HPPP", left = "PRPR", right = "PRPR") => gameOn([[left, 0, -1], [right, 0, 1], [below, 1, 0]]);

test("D679: a boat, a bridge or a balloon joins two roads that face each other, for one coin", () => {
  for (const [edges, kind] of [["HPHP", "hasBalloon"], ["LPLP", "hasBoat"], ["RPRP", "hasBridge"]]) {
    const { board } = hole(`${edges[2]}PPP`);
    const card = new Card(edges);
    assert.equal(board.fits(card, 0, 0), false);
    assert.equal(at(board.crossingAt(card, 0, 0)), "0,0", edges);
    assert.ok(board.coinPlaces(card).some((square) => at(square) === "0,0"));
    assert.equal(board.layAcross(card, 0, 0, 1), true);
    assert.equal(board.at(0, 0).card[kind], true);
    const road = Landscape.all(board).find((one) => one.land === "R" && one.has(board.at(0, -1), 1));
    assert.equal(road.size, 3, "one road from the left to the right");
    assert.ok(road.has(board.at(0, 1), 3));
  }
});

test("D679: it costs one coin, and the closed road pays as any other", () => {
  const game = hole("HPPP", "PRPP", "PPPR");
  game.hand = new Card("HPHP");
  game.takeCoin();
  game.choose(0, 0);
  game.choose(0, 0);
  assert.deepEqual(plain(game.coins), [2, 3]);
  assert.deepEqual(plain(game.score.totals), [3 + 2, 0]);
});

test("D679: it joins nothing where a side does not fit, no road waits, or the way is not meadow", () => {
  const refused = (edges, ...around) => assert.equal(hole(...around).board.crossingAt(new Card(edges), 0, 0), null, `${edges} between ${around}`);
  refused("HPHP", "LPPP"); // the lake below does not fit
  refused("HPHP", "HPPP", "PCPP"); // a city on the left
  refused("HCHP", "HPPP"); // a city in the way
  refused("CCHC", "HPPP", "PRPP", "PRPR");
  const bend = gameOn([["PRPR", 0, -1], ["RPPP", 1, 0]]);
  assert.equal(bend.board.crossingAt(new Card("PPPP"), 0, 0), null, "two roads round a corner do not face each other");
  const lakes = gameOn([["PLPP", 0, -1], ["PPPL", 0, 1]]);
  assert.equal(lakes.board.crossingAt(new Card("PPPP"), 0, 0), null, "a coin never joins a land that is no road");
});

test("D679: taken back, nothing stays of it", () => {
  const { board } = hole();
  const card = new Card("HPHP");
  board.tryOut(card, { row: 0, column: 0 }, 1, board.crossingAt(card, 0, 0), () => {});
  assert.equal(board.at(0, 0), undefined);
  assert.equal(card.ferry, undefined);
});

test("D680: the Owl and the Fox know the way with a coin, and only with one", () => {
  const { board } = hole();
  const here = (hasCoin) => Rival.movesFor(board, "HPHP", hasCoin).filter((move) => at(move) === "0,0");
  assert.equal(here(false).length, 0);
  assert.ok(here(true).length > 0 && here(true).every(({ crossing }) => at(crossing) === "0,0"));
});

test("D681: \"How to play\" says that one coin joins two roads", () => {
  assert.match(html, /Do <b>two roads<\/b> face each other across your tile\? Then <b>1 coin joins them<\/b>/);
});
