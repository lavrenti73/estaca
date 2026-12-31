// Step 62: the island sinks at the end of the game, and the new look of the emblems, the buildings and the popups.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Rival, Sinking } = loadRules();
const { Banner, Explainer, Painter, Welcome, pageWith, read, screen } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const WORTH = { ship: 2, theatre: 6, lighthouse: 12 }; // the theatre belongs to player 1, and the lighthouse to player 2

// A finished game: a row of tiles, each with a ship, and two buildings. "luck" is the only chance in the finale.
function islandOf({ players = 2, totals = [30, 20, 25, 40].slice(0, players), luck = 0.5, tiles = 40, rival = null } = {}) {
  const game = Game.for(players, rival, true);
  for (let i = 1; i < tiles; i++) game.board.put(new Card("PLPL", "ship"), Math.floor(i / 8), i % 8, 1 + (i % players));
  const home = (column) => ({ row: 0, column });
  game.civilisation.sites = [
    { land: "C", cards: new Set([game.board.at(0, 2)]), home: home(2), owners: [1], building: { kind: "theatre", player: 1 }, wonder: null },
    { land: "L", cards: new Set([game.board.at(0, 4)]), home: home(4), owners: [2], building: null, wonder: { kind: "lighthouse", player: 2 } },
  ];
  game.score.totals = [...totals];
  const sinking = new Sinking(game, () => luck);
  return { game, sinking };
}
const treasureOf = (sinking) => sinking.things.find(({ by }) => by === null);

// ---------- The rules of the finale

test("D952: a treasure is worth 2, a building and a wonder the points that they gave, and whoever has the fewest points begins", () => {
  const { sinking } = islandOf({ players: 4 });
  same(Object.keys(WORTH).map((kind) => sinking.things.find((one) => one.kind === kind).worth), Object.values(WORTH));
  same(sinking.order.map(({ player }) => player), [2, 1, 3, 4]);
  const theirs = sinking.things.find(({ kind }) => kind === "theatre");
  sinking.take(theirs);
  same([sinking.order[0].aboard.length, Sinking.worthOf(sinking.order[0]), sinking.now.player], [1, 3, 1]);
});

test("D1038: the points for one's buildings and wonders lie on the island, and come back only with the ship", () => {
  const { game, sinking } = islandOf({ totals: [30, 20] });
  same(sinking.crew.map(({ points, stake }) => [points, stake]), [[24, 6], [8, 12]]);
  same(game.score.totals, [30, 20], "the bars of the game wait until somebody is safe or lost");
  sinking.take(sinking.things.find(({ kind }) => kind === "lighthouse")); // player 2, the own one
  sinking.take(treasureOf(sinking));
  sinking.leave();
  sinking.leave();
  same(game.score.totals, [24 + 2, 8 + 24], "the theatre stayed behind");
});

test("D1039: an own building brings double, that of somebody else half, rounded up, and a treasure the same to all", () => {
  const theatre = { by: 1, worth: 6 }, agora = { by: 1, worth: 3 }, library = { by: 1, worth: 15 }, chest = { by: null, worth: 2 };
  same([theatre, agora, library, chest].map((thing) => [1, 2].map((player) => Sinking.valueFor(player, thing))), [[12, 3], [6, 2], [30, 8], [2, 2]]);
});

test("D1040: with buildings the island lasts longer than with chests only", () => {
  const { withBuildings, withChests } = read("SINKING");
  assert.ok(withBuildings.sure > withChests.sure && withBuildings.falls < withChests.falls);
  for (const players of [2, 3, 4]) assert.ok(withBuildings.most[players] > withChests.most[players]);
  same(islandOf().sinking.numbers, plain(withBuildings));
});

test("D1041: each building says whose it is, and each thing what it brings to whoever has the turn", () => {
  const finale = (player) => Object.assign(Object.create(read("Finale").prototype), { now: { player }, nameOf: () => "Blue" });
  const theatre = { by: 1 }, chest = { by: null };
  same([finale(1).whose(theatre), finale(2).whose(theatre), finale(1).whose(chest)], ["yours, ", "Blue’s, ", ""]);
  assert.match(read("Finale").prototype.drawThings.toString(), /PLAYER_COLOR\[thing\.by\][\s\S]*this\.now\.player[\s\S]*valueFor\(reader, thing\)/);
});

test("D1042: before the ships one reads at most two short lines, one line of pictures and the points at stake", () => {
  const { sinking } = islandOf(), Finale = read("Finale"), box = { onclick: null, focus() {} };
  const card = { innerHTML: "", querySelector: () => box };
  Object.assign(Object.create(Finale.prototype), { sinking, page: { game: sinking.game }, face() {}, box: { querySelector: () => card, focus() {} } }).explain();
  const seen = seenIn(card.innerHTML).join(" ");
  assert.equal(seen, "The island sinks! Save yours, or steal theirs! 6 12 ×2 ×½ +2 Take one thing , and tiles fall. Sail away before the maelstrom takes you! To the ships!");
});

test("D1043: How to play explains the sinking island with the numbers of the rules", () => {
  const rules = html.match(/<dialog id="rulebook">[\s\S]*?<\/dialog>/)[0].replace(/<[^>]*>/g, "");
  assert.match(rules, new RegExp(`brings double its points[\\s\\S]*brings you half[\\s\\S]*brings ${read("SINKING").withBuildings.treasure} points`));
  for (const one of [/take one thing/, /fewest points begins/, /In the first round nothing can break/, /What stays behind is gone/, /maelstrom takes every ship/, /ring runs out/]) assert.match(rules, one);
});

test("D1044: a computer that cannot decide takes what somebody else would miss", () => {
  const { sinking } = islandOf();
  const thing = (by, worth) => ({ by, worth, row: 0, column: 0, kind: "x" });
  sinking.tiles = [{ row: 0, column: 0, state: "firm" }];
  sinking.now.player === 2 || assert.fail("player 2 begins");
  sinking.riskOf = () => 0;
  sinking.things = [thing(null, 3), thing(1, 6), thing(null, 3)]; // each brings 3
  assert.equal(sinking.choiceOf("Fox").by, 1);
});

test("D952: without Civilisation a chest of gold stands in each closed land", () => {
  const game = Game.for(2, null, false);
  game.board.put(new Card("PLPP"), 3, 1, 1);
  game.board.put(new Card("PPPL"), 3, 2, 2);
  same(Sinking.thingsOn(game).map(({ kind, worth }) => [kind, worth]), [["treasury", 5]]);
  assert.equal(Sinking.canBegin(game), false, "one thing for two players is no finale");
});

test("D953: the first round never breaks the island, whatever everybody takes", () => {
  for (const players of [2, 3, 4]) {
    const { sinking } = islandOf({ players, luck: 0 });
    for (let i = 0; i < players; i++) {
      const best = Math.max(...sinking.things.map(({ worth }) => worth));
      sinking.take(sinking.things.find(({ worth }) => worth === best));
      assert.equal(sinking.isBroken, false, `${players} players, thing ${i + 1}`);
    }
  }
});

test("D953: when it breaks is a secret of the rules, somewhere between the sure part and the last moment", () => {
  const limits = [0, 0.5, 0.99].map((luck) => islandOf({ luck }).sinking);
  assert.ok(limits[0].holds === limits[0].sure && limits[1].holds > limits[0].holds && limits[2].holds < limits[2].most);
  assert.doesNotMatch(read("Finale").toString(), /\.holds\b/, "the page never tells it");
  assert.doesNotMatch(Sinking.prototype.choiceOf.toString() + Sinking.prototype.riskOf.toString(), /\.holds\b/, "the computers do not know it");
});

test("D954: only tiles with cracks fall, the more the bigger the thing was, and what stood on them is lost", () => {
  const fallen = ["ship", "lighthouse"].map((kind) => {
    const { sinking } = islandOf();
    const loose = sinking.tiles.filter(({ state }) => state === "loose");
    const falling = sinking.take(sinking.things.find((one) => one.kind === kind));
    assert.ok(falling.length > 0 && falling.every((tile) => loose.includes(tile)));
    assert.ok(sinking.things.every((thing) => sinking.tileOf(thing).state !== "fallen"));
    return falling.length;
  });
  assert.ok(fallen[1] > fallen[0], String(fallen));
});

test("D955: one takes something before one may leave, and leaving adds what is aboard to the points", () => {
  const { game, sinking } = islandOf();
  sinking.leave();
  same([sinking.now.state, sinking.mayLeave], ["here", false]);
  sinking.take(treasureOf(sinking)); // player 2
  sinking.take(treasureOf(sinking)); // player 1
  same([sinking.now.player, sinking.mayLeave], [2, true]);
  sinking.leave();
  same([game.score.totals, sinking.now.player], [[30, 20 - 12 + 2], 1]);
  sinking.take(treasureOf(sinking));
  assert.equal(sinking.now.player, 1, "whoever is alone goes on");
  sinking.leave();
  same([game.score.totals, sinking.isOver, sinking.isBroken], [[30 - 6 + 4, 10], true, false]);
});

test("D955: the maelstrom takes what is aboard of all who are still here, and the points of their buildings, and nothing else", () => {
  const { game, sinking } = islandOf({ luck: 0 });
  while (!sinking.isOver) sinking.take(sinking.things[0]);
  assert.equal(sinking.isBroken, true);
  same([game.score.totals, sinking.crew.map(({ state }) => state)], [[24, 8], ["lost", "lost"]]);
});

test("D956: the Owl sails away earlier than the Fox, and both take something first", () => {
  const roundsOf = (rival) => {
    const { sinking } = islandOf({ luck: 0.99, rival });
    let rounds = 0;
    for (; !sinking.isOver; rounds++) {
      const thing = sinking.choiceOf(rival);
      if (rounds < 2) assert.ok(thing, "something first");
      if (thing) sinking.take(thing); else sinking.leave();
    }
    return rounds;
  };
  assert.ok(roundsOf("Owl") < roundsOf("Fox"), `${roundsOf("Owl")} and ${roundsOf("Fox")}`);
});

test("D957: the crown waits for the finale, and tells afterwards what each one saved or lost", () => {
  assert.match(read("Crown").prototype.show.toString(), /await[^;]*finale\.play\(\)/);
  const { sinking } = islandOf(), Finale = read("Finale");
  sinking.take(treasureOf(sinking));
  sinking.take(treasureOf(sinking));
  sinking.leave();
  sinking.take(treasureOf(sinking));
  sinking.taken = sinking.most;
  sinking.take(treasureOf(sinking));
  const aloud = (player) => Finale.storyOf(sinking, player).replace(/<[^>]*>/g, "");
  assert.equal(aloud(2), "saved +2");
  assert.equal(aloud(1), "lost 6", "the points of the own building");
});

test("D1135: no sentence at the end tells how much the island would still have held", () => {
  assert.doesNotMatch(read("Crown").prototype.words.toString(), /<p>|\.holds\b|endOf/);
  assert.doesNotMatch(read("Finale").toString(), /would have (held|gone down)/);
});

test("D969: until the finale is over nobody has won yet, and a map with too few things has none", () => {
  const { game } = islandOf();
  Object.defineProperty(game, "over", { value: true });
  game.sinking = null;
  assert.equal(game.isDecided, true);
  game.sinking = new Sinking(game, () => 0.5);
  assert.equal(game.isDecided, false);
});

// ---------- The new look

test("D959: no violet on buildings, Circe's temple, the labyrinth or clothes", () => {
  const isViolet = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return b > g * 1.35 && r > g * 1.15 && b > r * 0.75 && Math.max(r, g, b) - Math.min(r, g, b) > 45;
  };
  assert.ok(isViolet("#8a5fb0") && !isViolet("#b3261e") && !isViolet("#1f5fd0"));
  const pictures = [...Object.values(read("BUILDING_PICTURE")), ...Object.values(read("UPGRADED_PICTURE")), read("GREAT_TEMPLE"), read("CIRCES_HOME"), ...Object.values(read("SCOURGE_PICTURE")), read("PRINCESS"), read("CIRCE")];
  const page = pageWith(Game.for(2, null, true));
  for (const picture of [...pictures, page.painter.cardPicture(new Card("HHPP")), page.painter.cardPicture(new Card("RPPP"))])
    same((picture.match(/#[0-9a-f]{6}\b/g) ?? []).filter(isViolet), []);
});

test("D960: a plate is a name and rows, and a row without anything is not there", () => {
  const plate = Explainer.plate({ picture: "", box: "0 0 1 1", name: "Harbour" }, [["Cost", "x"], ["Now", ""], null, false, ["Every evening", "y"]]);
  assert.match(plate, /Harbour/);
  assert.match(plate, /Cost[\s\S]*Every evening/);
  assert.doesNotMatch(plate, /Now/);
});

test("D964: a hit has no popup: its points fly from the tile to the bar of whoever shot, with a picture of what fell", () => {
  const { game } = islandOf(), page = pageWith(game), [site] = game.civilisation.sites;
  const [prize] = page.signs.promiseLoot({ tiles: [{ row: 0, column: 2 }], by: 1, loot: 8 }, [site]);
  same([prize.player, prize.points, prize.square, prize.falls.length], [1, 8, { row: 0, column: 2 }, 1]);
  assert.equal(page.signs.comingTo(1), 8, "the bar counts them when they land");
  assert.doesNotMatch(html, /Hit!|shoots at a tile of/);
});

// Everything that a player reads in the welcome, without what only a screen reader says.
const seenIn = (markup) => markup.replace(/<span class="hidden">[^<]*<\/span>/g, "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean);

test("D1035: the welcome to an age says no rule, only its name, three tiles and one line of pictures", () => {
  for (const [age, count] of [[2, 2], [3, 5], [4, 4], ["colossus", 0]]) {
    const news = Welcome.newsOf(age);
    assert.equal(news.length, count);
    for (const [box, picture, name, more = ""] of news) {
      assert.equal(box.split(" ").length, 4);
      assert.ok(picture.length > 20 && name.length > 3);
      assert.ok(seenIn(more).every((word) => /^\+?\d$/.test(word)), more);
    }
  }
});

test("D1036: the first new tile carries the emblem of whoever gets it, and the points for gifts stand in the welcome only when they did not fly", () => {
  const parts = {}, box = { style: {}, querySelector: (name) => (parts[name] ??= {}), showModal() {} };
  screen.elements = { welcome: box, enter: {} };
  const { game } = islandOf(), page = pageWith(game);
  page.sounds.play = () => {};
  game.civilisation.ages.opening = { age: 2, shares: [{ player: 1, points: 4 }, { player: 2, points: 8 }], first: 2, isColossus: false };
  const open = (canMove) => { Object.defineProperty(page, "canMove", { value: canMove, configurable: true }); new Welcome(page).open(); };
  open(true);
  const tiles = parts[".newCards"].innerHTML.split('<span class="tile">').slice(1);
  same(tiles.map((tile) => tile.includes("gets the first new tile")), [true, false, false]);
  assert.ok(tiles[0].includes(Banner.flag(2)));
  assert.equal(parts[".gifts"].innerHTML, "");
  open(false);
  same(seenIn(parts[".gifts"].innerHTML), ["+4", "+8"]);
  screen.elements = {};
});

test("D1037: How to play explains everything that left the welcome", () => {
  const rules = html.match(/<dialog id="rulebook">[\s\S]*?<\/dialog>/)[0].replace(/<[^>]*>/g, "");
  for (const one of [/you have 3 again in every new age/, /most gifts gets the first new tile/, /Each ship brings its owner 1 point every evening/, /Every harbour has a ship too/, /Scylla wakes up/, /build a wonder for any 3 different goods/, /Upgrades: from the Classical Age on/,
    /each has a treasure[\s\S]*gives you 1 good/, /Medusa wakes up[\s\S]*close a lake/, /we all build the Colossus/, /Is there \{bronze\} in your gift/, /the Library in a closed city and the altar/, /each has an elephant\. It brings you 2 goods/, /square at his heel/, /each of your gifts gives you 4 points more/]) assert.match(rules, one);
});

test("D966: Circe's small temple is smaller than the great one, and that one smaller than the upgraded one", () => {
  const small = read("TEMPLE_SIZE"), great = Painter.sizeOnMap("temple"), upgraded = Painter.sizeOnMap("temple", true);
  assert.ok(small < 0.8 * great && great < upgraded, `${small}, ${great}, ${upgraded}`);
  for (const kind of ["theatre", "agora", "harbour", "taverna"]) assert.ok((Painter.sizeOnMap(kind) ?? 1) <= (Painter.sizeOnMap(kind, true) ?? 1), kind);
});

test("D949: no word of Eris is left", () => {
  assert.doesNotMatch(html.replace(/<script id="recordings">[\s\S]*?<\/script>/, "").replace(/base64,[\w+/=]+/g, ""), /\bEris\b|golden apple/i);
});

test("D948: Who plays? has three switches: Civilisation, Mayhem and War", () => {
  const dialog = html.slice(html.indexOf('<label id="civLabel">') - 3000, html.indexOf('<label id="warLabel">') + 300);
  same([...dialog.matchAll(/<input type="checkbox" id="(civ|mayhem|war|eris)"/g)].map(([, id]) => id), ["civ", "mayhem", "war"]);
});

test("D951: a computer counts its own points, also as the third or the fourth player", () => {
  for (const players of [3, 4]) {
    const game = Game.for(players, new Rival("Owl", () => 0));
    game.board.put(new Card("LPPP"), 5, 5, players);
    game.player = players;
    game.hand = new Card("PPLP");
    game.rival.sharpness = () => 1;
    const { row, column } = game.rival.chooseMove(game.viewForRival);
    same([row, column], [4, 5]);
  }
});

test("D565: below the picture of a creature stand its name and the rows of its plate", () => {
  const { Scene } = loadPage(), says = Scene.words({ kind: "medusa", isShort: false }, {});
  assert.match(says, /Medusa/);
  assert.ok(Explainer.creatureRows("medusa").every(([word]) => says.includes(`>${word}<`)));
});

test("D968: before the shot a plate names what falls, its cost and the points", () => {
  const { game } = islandOf(), page = pageWith(game), [{ home }] = game.civilisation.sites;
  game.board.put(new Card("CPPP"), home.row, home.column, 1);
  const says = page.explainer.target(home).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  assert.match(says, /Theatre.*Cost.*stone = \+\d/);
});

test("D971: the same sunset stands for the evening in a popup, in the price list and on what pays, and the grey one where nothing comes", () => {
  const SUN = read("SETTING_SUN"), paySun = read("paySun"), { PriceList } = loadPage();
  assert.ok(Explainer.evening(1).includes(SUN) && paySun(true).includes(SUN));
  assert.ok(PriceList.pointsPicture("harbour", { age: 1, missing: 0 }).includes(SUN));
  assert.ok(!paySun(false).includes(SUN));
});

test("D1063: the popup of Talos shows what he destroys: a building, a wonder and a ship, without a word below", () => {
  const [[word, things]] = Explainer.creatureRows("talos");
  assert.equal(word, "Destroys");
  assert.equal(things.match(/<svg/g).length, 3);
  assert.doesNotMatch(things, /<small>/);
  assert.match(html, /What it hits is <b>destroyed<\/b>, and its owner loses its points/);
});

test("D972: in every plate the setting sun stands for the words of the row, and only a screen reader says them", () => {
  const row = Explainer.everyEvening(2);
  assert.equal(row[1].split(read("SETTING_SUN")).length - 1, 1, "one sun in the row");
  assert.match(Explainer.rows([row]), /<dt class="hidden">Every evening</);
});

test("D973: a plate says a price as a little sum, without a word that one sees, and without names below the symbols", () => {
  const { explainer } = pageWith(Game.for(2, null, true));
  const row = Explainer.sum(explainer.priceOf("theatre"), 6);
  const seen = Explainer.rows([row]).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<(span|dt) class="hidden">[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  assert.match(seen, /^:? ?\+ = \+6$/);
  assert.match(explainer.anyThree(), /any 3/);
});

test("D974: the closed lake lies in a golden ring", () => {
  assert.ok(Explainer.creatureRows("medusa")[1][1].includes(read("CLOSED_LAKE")) && read("CLOSED_LAKE").includes("#ffc93c"));
});

test("D975: a tap on a taverna plays the bouzouki once, and the lyre makes way", () => {
  assert.equal(read("POKED").taverna.sound, "bouzouki");
  const { bouzouki } = read("SOUND");
  assert.ok(bouzouki.isSong && bouzouki.tape in read("RECORDING"));
  const { Sounds } = loadPage(), heard = [], ways = [];
  const sounds = new Sounds({ play: (sound) => heard.push(sound.tape), isPlaying: () => heard.length > 0 });
  sounds.musician.makeWay = (wait) => ways.push(wait);
  sounds.once("bouzouki");
  sounds.once("bouzouki");
  sounds.once("boar");
  same([heard, ways], [["bouzouki"], [0]], "and the boar beside it is quiet");
});

test("D977: who was a monster has a second line: the monster, what turned it back, and who it is now", () => {
  const page = pageWith(Game.for(2, null, true));
  for (const [who, monster] of [["princess", "The Minotaur"], ["nymph", "Scylla"], ["girl", "Medusa"], ["sleeper", "Talos"]]) {
    const plate = page.explainer.creature(who);
    assert.match(plate, /<dt class="hidden">Was/, who);
    assert.ok(plate.includes(`<span class="hidden"> ${monster}</span>`), who);
    assert.match(plate, />\+<[\s\S]*>=</, who);
  }
});

test("D978: every wall of a labyrinth is upright or level and lies on the walls of its rooms, however the tile lies", () => {
  for (const edges of ["HPPP", "HPHP", "HHPP", "HHHP", "HHHH"]) for (let turns = 0; turns < 4; turns++) for (const filled of [true, false]) {
    const card = Object.assign(new Card(edges), { turns });
    const { area, borders } = Painter.landShape(card, "H", 7, Array(4).fill(filled));
    assert.equal(borders.length, edges === "HHHH" && filled ? 0 : edges === "HPHP" ? 2 : borders.length);
    for (const line of [...borders, [...area, area[0]]]) line.slice(1).forEach(([x, y], i) => {
      const [fromX, fromY] = line[i];
      assert.ok((x === fromX) !== (y === fromY), `${edges} ${turns}`);
      assert.ok([x, y].every((number) => number % 12.5 === 0), `${edges} ${turns}`);
    });
  }
});

test("D978: two end tiles make a square labyrinth, and its ways meet", () => {
  const { area } = Painter.landShape(new Card("HPPP"), "H", 7);
  const [across, down] = [0, 1].map((axis) => area.map((corner) => corner[axis])).map((all) => Math.max(...all) - Math.min(...all));
  assert.equal(across, 2 * down);
});

test("D979: a race plays the crowd once, and its loudest cheer comes with the first runner", () => {
  assert.equal(read("SOUND").stadium.tape, "stadium");
  assert.ok("stadium" in read("RECORDING"));
  const page = pageWith(Game.for(2, null, true)), heard = [];
  page.sounds.play = (...what) => heard.push(what);
  page.wonders.startRace();
  page.wonders.startRace();
  same(heard, [["stadium"]]);
  assert.equal(read("RACE").runs, 2.6, "the recording is cut for this length");
});

test("D981: first the lyre falls silent, then the strings swell, and the quake comes when they are loudest", async () => {
  const seen = [], Finale = read("Finale");
  const finale = Object.assign(Object.create(Finale.prototype), {
    page: { moving: true, sounds: { isOn: true, play: (name) => seen.push(name) } },
    move: async (lasts, draw) => { draw(1); seen.push(lasts); },
  });
  Object.defineProperty(finale, "isCalm", { value: false });
  await finale.dread();
  same([seen, finale.rumble], [["dread", 1.3], 0.5]);
  finale.page.sounds.isOn = false;
  await finale.dread();
  same(seen, ["dread", 1.3, "dread"], "without sound nobody waits");
  assert.match(Finale.prototype.play.toString(), /scare\([\s\S]*dread\(\)[\s\S]*hear\("quake"\)/);
  assert.match(Finale.prototype.stop.toString(), /comeBack\(\)/);
});

test("D982: the scary music beats without a pause, faster and louder with the danger, and high strings come later", () => {
  const Composer = read("Composer");
  const [quiet, wild] = [0, 1].map((danger) => Composer.dread(danger, () => 0));
  same([quiet.lasts, wild.lasts].map((one) => Number(one.toFixed(2))), [7.6, 3.6]);
  const loudest = ({ notes }) => Math.max(...notes.map(({ loud }) => loud));
  assert.ok(loudest(wild) > loudest(quiet));
  assert.ok(quiet.notes.every(({ pitch }) => pitch < 55) && wild.notes.some(({ pitch }) => pitch > 60));
  for (const { notes, lasts } of [quiet, wild]) assert.ok(notes.every(({ at }) => at >= 0 && at < lasts));
});

test("D982: it takes the place of the lyre while the island sinks, and the lyre comes back", async () => {
  const Musician = read("Musician"), waits = [], played = [];
  const musician = new Musician({ playNotes: async (notes) => { played.push(notes); return true; }, silenceMusic() {} }, () => false);
  musician.later = (_, seconds) => waits.push(seconds);
  musician.wake();
  musician.scare(() => 0);
  await musician.play();
  same([waits.at(-2), Number(waits.at(-1).toFixed(2))], [4, 7.6]);
  assert.ok(played[0].every(({ pitch }) => pitch < 55));
  musician.comeBack();
  same([waits.at(-1), musician.danger], [8, null]);
});

test("D983: a tap on one's own ship asks, a second one sails away, and an empty ship cannot leave", () => {
  const Finale = read("Finale"), { sinking } = islandOf();
  const said = [], decided = [];
  const finale = Object.assign(Object.create(Finale.prototype), { sinking, page: { banner: {} }, chosen: null, say: (...words) => said.push(words.join(" ").replace(/<[^>]*>/g, "")), decide: (what) => decided.push(what),
    box: { querySelector: () => null, contains: () => true } });
  const tapOn = () => finale.chooseShip();
  finale.nameOf = () => "Red";
  tapOn();
  tapOn();
  assert.match(said.at(-1), /Take one thing first/);
  same(decided, []);
  sinking.take(treasureOf(sinking));
  sinking.take(treasureOf(sinking));
  finale.wantsToGo = false;
  tapOn();
  assert.match(said.at(-1), /Leave the island now\?[\s\S]*Sail away with 2/);
  tapOn();
  same(decided, [null]);
});

test("D984: whoever passes gets nothing, tiles fall all the same, and the island can break", () => {
  const { sinking } = islandOf(), first = sinking.now;
  const falling = sinking.pass();
  assert.ok(falling.length > 0 && falling.every(({ state }) => state === "fallen"));
  same([first.aboard, sinking.taken], [[], 2]);
  assert.notEqual(sinking.now, first);
  for (let i = 0; i < 1000 && !sinking.isOver; i++) sinking.pass();
  assert.ok(sinking.isOver, "nobody can wait for ever");
  same(sinking.pass(), []);
});

// The finale without its pictures: "seconds" is its clock.
function clockOf({ isCalm = false } = {}) {
  const Finale = read("Finale"), { sinking } = islandOf(), decided = [];
  const finale = Object.assign(Object.create(Finale.prototype), { sinking, now: sinking.now, clock: 0, clockEnds: null, turnsOf: new Map(), chosen: null, wantsToGo: false,
    box: {}, decide: (what) => decided.push(what) });
  Object.defineProperty(finale, "isCalm", { value: isCalm });
  const waitFor = (seconds) => { finale.clock += seconds; finale.checkClock(); };
  return { finale, sinking, decided, waitFor };
}

test("D985: the time gets shorter from turn to turn: 6, 4, 3 and then always 2 seconds", () => {
  const { finale } = clockOf();
  same([1, 2, 3, 4, 5].map(() => { finale.startClock(); return finale.clockEnds; }), [6, 4, 3, 2, 2]);
});

test("D985: when the time is over, the tapped thing counts, or the tapped ship, and otherwise the turn passes", () => {
  const { finale, sinking, decided, waitFor } = clockOf();
  finale.startClock();
  waitFor(3);
  same([finale.timeLeft, decided], [0.5, []]);
  waitFor(3);
  same(decided, ["passes"]);
  finale.chosen = sinking.things[0];
  finale.checkClock();
  assert.equal(decided[1], sinking.things[0]);
  finale.chosen = null;
  finale.wantsToGo = true;
  finale.checkClock();
  assert.equal(decided[2], "passes", "an empty ship cannot leave");
  sinking.now.aboard.push(sinking.things[0]);
  finale.checkClock();
  assert.equal(decided[3], null, "it sails");
});

test("D986: the ring runs with the pictures and only for somebody who can choose, and without motion there is none", () => {
  const { finale, decided, waitFor } = clockOf();
  waitFor(100);
  same([decided, finale.timeLeft], [[], null]);
  assert.match(read("Finale").prototype.frame.toString(), /Math\.min\(0\.1[\s\S]*checkClock/, "a page out of sight gets no pictures, and then at most 0.1 seconds at once");
  assert.doesNotMatch(read("Finale").prototype.rivalChooses.toString(), /startClock/);
  const calm = clockOf({ isCalm: true });
  calm.finale.startClock();
  assert.equal(calm.finale.timeLeft, null);
});

test("D1067: on the sinking island one sees no message, only the buttons, and a screen reader still hears the words", () => {
  const ask = { innerHTML: "" }, Finale = read("Finale");
  const finale = Object.assign(Object.create(Finale.prototype), { box: { querySelector: () => ask } });
  finale.say("<p>Red takes the theatre.</p>");
  assert.equal(ask.innerHTML, '<div class="hidden"><p>Red takes the theatre.</p></div>');
  finale.say("<p>Red</p>", "<button>Sail away</button>");
  assert.match(ask.innerHTML, /<\/div><div class="row"><button>Sail away<\/button><\/div>$/);
  const { sinking } = islandOf(), said = [];
  Object.assign(finale, { sinking, now: sinking.now, page: { banner: {} }, chosen: sinking.things.find(({ by }) => by === 1), say: (...words) => said.push(words), nameOf: () => "Red",
    box: { querySelector: () => null, contains: () => true } }).ask();
  assert.equal(sinking.now.player, 2);
  assert.match(said[0][1], />Steal it</);
  finale.chosen = sinking.things.find(({ by }) => by === 2);
  finale.ask();
  assert.match(said[1][1], />Take it</);
});

test("D1068: the golden ring runs for the Owl and the Fox too, and is whole when nobody chooses", () => {
  const { finale, waitFor } = clockOf();
  finale.runRing(read("RIVAL_RING"));
  waitFor(2.4);
  assert.ok(finale.timeLeft > 0.2 && finale.timeLeft < 0.4, "it decides before the ring is empty");
  const { rivalChooses, drawClock, drawThings } = read("Finale").prototype;
  assert.match(rivalChooses.toString(), /runRing\(RIVAL_RING\)[\s\S]*clockEnds = null/);
  assert.match(drawClock.toString(), /timeLeft \?\? 1/);
  assert.match(drawThings.toString(), /this\.isTurn \? this\.now\.player : null/, "their buildings have it, whoever they are");
});

test("D981: a song that still plays fades when the island begins to sink, and only once", () => {
  const Speaker = read("Speaker"), Musician = read("Musician"), log = [];
  const speaker = new Speaker(), context = { currentTime: 10 };
  Object.assign(speaker, { context, tune: { context, stop: (at) => log.push(["stop", at]) }, tuneOut: { gain: { setTargetAtTime: (...how) => log.push(how) } } });
  const musician = new Musician(speaker, () => false);
  musician.scare(() => 0);
  musician.scare(() => 0);
  same(log, [[0, 10, 0.15], ["stop", 10.6]]);
});

test("D1064: the popup of the sinking island shows the rule: a ship, own buildings, those of all others, and a treasure", () => {
  const Finale = read("Finale");
  const popup = (players) => { const { sinking } = islandOf({ players }); return Object.assign(Object.create(Finale.prototype), { sinking }).whatIsAtStake(); };
  for (const players of [2, 4]) {
    assert.match(popup(players), /Save yours, or steal theirs![\s\S]*class="ship"[\s\S]*×2[\s\S]*×½[\s\S]*\+2/);
    const theirs = popup(players).split('class="news"')[2];
    assert.equal(theirs.split('translate(-10,-10)').length - 1, players - 1, "the emblems of all others");
  }
});

test("D1066: a building of somebody else is stolen, an own one and a treasure are taken", () => {
  const { isSteal } = read("Finale").prototype;
  same([{ by: 2 }, { by: 1 }, { by: null }].map((thing) => isSteal({ player: 1 }, thing)), [true, false, false]);
  assert.match(html, /You can also <b>steal<\/b> a building of <b>somebody else<\/b>/);
});
