// Step 62: the island sinks at the end of the game, and the new look of the emblems, the buildings and the popups.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules } from "./load.mjs";

const { Card, Game, Rival, Sinking } = loadRules();
const { Explainer, Painter, Welcome, pageWith, read } = loadPage();
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected) => assert.deepEqual(plain(actual), expected);
const WORTH = { ship: 5, theatre: 10, lighthouse: 20 };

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
const treasureOf = (sinking) => sinking.things.find(({ worth }) => worth === 5);

// ---------- The rules of the finale

test("D952: a treasure brings 5 points, a building 10 and a wonder 20, no matter who built it, and whoever has the fewest points begins", () => {
  const { sinking } = islandOf({ players: 4 });
  same(Object.keys(WORTH).map((kind) => sinking.things.find((one) => one.kind === kind).worth), Object.values(WORTH));
  same(sinking.order.map(({ player }) => player), [2, 3, 1, 4]);
  const theirs = sinking.things.find(({ kind }) => kind === "theatre");
  sinking.take(theirs);
  same([sinking.order[0].aboard.length, Sinking.worthOf(sinking.order[0]), sinking.now.player], [1, 10, 3]);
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
  assert.doesNotMatch(read("Finale").toString().replace(/static endOf[\s\S]*/, ""), /\.holds\b/, "the page tells it only when all is over");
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
  same([game.score.totals, sinking.now.player], [[30, 25], 1]);
  sinking.take(treasureOf(sinking));
  assert.equal(sinking.now.player, 1, "whoever is alone goes on");
  sinking.leave();
  same([game.score.totals, sinking.isOver, sinking.isBroken], [[40, 25], true, false]);
});

test("D955: the maelstrom takes what is aboard of all who are still here, and never the points of the game", () => {
  const { game, sinking } = islandOf({ luck: 0 });
  while (!sinking.isOver) sinking.take(sinking.things[0]);
  assert.equal(sinking.isBroken, true);
  same([game.score.totals, sinking.crew.map(({ state }) => state)], [[30, 20], ["lost", "lost"]]);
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
  assert.match(Finale.storyOf(sinking, 2), /saved 5/);
  assert.match(Finale.storyOf(sinking, 1), /lost 15/);
  assert.match(Finale.endOf(sinking), /maelstrom/);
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

test("D965: each welcome is a few short paragraphs, and each has its own picture", () => {
  for (const age of [2, 3, 4, "colossus"]) {
    const news = Welcome.newsOf(age);
    assert.ok(news.length >= 2 && news.length <= 5);
    for (const [box, picture, text] of news) {
      assert.equal(box.split(" ").length, 4);
      assert.ok(picture.length > 20);
      assert.ok(text.replace(/<[^>]*>/g, "").split(/\s+/).length <= 22, text);
    }
  }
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
  assert.match(says, /Theatre.*Cost.*stone = \d/);
});

test("D971: the same sunset stands for the evening in a popup, in the price list and on what pays, and the grey one where nothing comes", () => {
  const SUN = read("SETTING_SUN"), paySun = read("paySun"), { PriceList } = loadPage();
  assert.ok(Explainer.evening(1).includes(SUN) && paySun(true).includes(SUN));
  assert.ok(PriceList.pointsPicture("harbour", { age: 1, missing: 0 }).includes(SUN));
  assert.ok(!paySun(false).includes(SUN));
});

test("D960: the popup of Talos shows the ship without the word below it", () => {
  const [[word, ship]] = Explainer.creatureRows("talos");
  assert.equal(word, "Takes");
  assert.doesNotMatch(ship, /<small>/);
});

test("D972: in every plate the setting sun stands for the words of the row, and only a screen reader says them", () => {
  const row = Explainer.everyEvening(2);
  assert.equal(row[1].split(read("SETTING_SUN")).length - 1, 1, "one sun in the row");
  assert.match(Explainer.rows([row]), /<dt class="hidden">Every evening</);
});

test("D973: a plate says a price as a little sum, without a word that one sees, and without names below the symbols", () => {
  const row = Explainer.sum(Explainer.priceOf("theatre"), 6);
  const seen = Explainer.rows([row]).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<(span|dt) class="hidden">[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  assert.match(seen, /^:? ?\+ = 6$/);
  assert.match(Explainer.anyThree(), /any 3/);
});

test("D974: Talos's boat is grey, and the closed lake lies in a golden ring", () => {
  assert.match(Explainer.creatureRows("talos")[0][1], /class="sign gone"/);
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
