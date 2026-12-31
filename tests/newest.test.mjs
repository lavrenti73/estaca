// Step 51: the game offers its newest version, the hammer says what one can build, and the catapult says what a shot needs.
import test from "node:test";
import assert from "node:assert/strict";
import { html, loadPage, loadRules, scripts } from "./load.mjs";

const code = scripts.at(-1).code;
const { Card } = loadRules();
const { Update, Painter, View, Wonders, Controls, controlsOf, pageWith, read, screen } = loadPage();
const OWN = read("VERSION").number;
const HOME = "https://games.example/estaca/";
const fileOf = (number, more = "") => `<!doctype html><meta charset="utf-8">\n<meta name="version" content="${number}">${more}`;
const answer = (text, ok = true) => new Response(text, { status: ok ? 200 : 404 });

// A page in the browser: its address, what the website answers, and what was asked, saved and opened.
function browser({ href = HOME, website = () => answer(fileOf(OWN + 1)), isAsking = true } = {}) {
  const log = { asked: [], opened: [] }, kept = {};
  const element = () => ({ hidden: true, innerHTML: "", textContent: "", disabled: false });
  screen.elements = { versionNow: element(), update: element(), newer: element(), players: { open: isAsking } };
  screen.location = { href, protocol: new URL(href).protocol, reload: () => log.opened.push("again"), replace: (address) => log.opened.push(address) };
  screen.fetch = async (address, { cache, signal }) => {
    log.asked.push([address, cache]);
    return website(signal);
  };
  screen.sessionStorage = { getItem: (key) => kept[key] ?? null, setItem: (key, value) => (kept[key] = String(value)) };
  return Object.assign(log, screen.elements);
}

test("D764: the first lines of the file hold the number of the version, the same as in the menu", () => {
  assert.equal(Update.numberIn(html.slice(0, read("UPDATE").letters)), OWN);
  assert.equal(Update.numberIn("<html>Not found</html>"), null);
});

test("D764: it asks past every saved copy, and reads no more than the first lines", async () => {
  let pieces = 0;
  const endless = () => new Response(new ReadableStream({ pull: (stream) => stream.enqueue(new TextEncoder().encode(pieces++ === 0 ? fileOf(OWN + 1) : "x".repeat(1000))) }));
  const { asked } = browser({ href: `${HOME}?v=${OWN}#top`, website: endless });
  const update = new Update();
  await update.ask();
  assert.equal(update.newer, OWN + 1);
  assert.deepEqual(asked, [[HOME, "no-store"]]);
  assert.ok(pieces < 5, `${pieces} pieces`);
  pieces = 1; // the number is nowhere
  assert.equal(await Update.numberOnWebsite(), null);
  assert.ok(pieces < 12, `${pieces} pieces`);
});

test("D765: it asks when the players are asked who plays and when somebody comes back, at most once a minute", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1e12 });
  const { asked } = browser();
  const update = new Update();
  // The clock of the page is its own, so the time of the last question is moved instead.
  await update.ask();
  await update.ask();
  assert.equal(asked.length, 1);
  update.askedAt -= read("UPDATE").every;
  await update.ask();
  assert.equal(asked.length, 2);
  assert.equal(read("UPDATE").every, 60000);
  const said = [];
  screen.elements.players.showModal = () => said.push("who plays?");
  controlsOf({ update: { ask: () => said.push("ask") } }).askWhoPlays();
  assert.deepEqual(said, ["who plays?", "ask"]);
  const listeners = {};
  screen.document.addEventListener = (name, listener) => (listeners[name] = listener);
  Controls.prototype.readUpdate.call({ page: { update: { show() {}, ask: () => said.push("back") } } });
  screen.document.hidden = true;
  listeners.visibilitychange();
  screen.document.hidden = false;
  listeners.visibilitychange();
  assert.deepEqual(said, ["who plays?", "ask", "back"]);
});

test("D766: only a higher number is offered, by its number, above the players", async () => {
  for (const [number, isOffered] of [[OWN - 1, false], [OWN, false], [OWN + 1, true], [OWN + 60, true]]) {
    const { update: button } = browser({ website: () => answer(fileOf(number)) });
    await new Update().ask();
    assert.equal(!button.hidden, isOffered, number);
    if (isOffered) assert.match(button.innerHTML, new RegExp(`New version ${number}<.*Tap to load it`));
  }
  assert.match(html, /<h2>Who plays\?<\/h2>\s*<button id="update"[^>]* hidden><\/button>\s*<button class="count"[^>]* autofocus>/);
});

test("D767: one tap loads, and a second one meanwhile does nothing", async () => {
  const { asked, opened, update: button } = browser();
  const update = new Update();
  await update.ask();
  const first = update.load();
  assert.equal(button.disabled, true);
  assert.match(button.innerHTML, new RegExp(`Loading version ${OWN + 1}`));
  await update.load();
  await first;
  assert.equal(asked.filter(([, cache]) => cache === "reload").length, 1);
  assert.deepEqual(opened, ["again"]);
  assert.match(code, /byId\("update"\)\.onclick = \(\) => update\.load\(\);/);
});

test("D768: the whole file is there before the game opens again. If the old version comes back, the address gets the number", async () => {
  const log = browser();
  for (let i = 0; i < 2; i++) {
    const update = new Update(); // the old version has opened again
    await update.ask();
    await update.load();
  }
  assert.deepEqual(log.opened, ["again", `${HOME}?v=${OWN + 1}`]);
  const other = browser({ href: `${HOME}?a=1` });
  screen.sessionStorage = { getItem: () => String(OWN + 1), setItem() {} };
  Update.open(OWN + 1);
  assert.deepEqual(other.opened, [`${HOME}?a=1&v=${OWN + 1}`]);
  screen.sessionStorage = undefined; // saving is blocked
  Update.open(OWN + 1);
  assert.equal(other.opened.at(-1), "again");
});

test("D769: a game that has begun is never lost, also when the file arrives later. Only the menu speaks", async () => {
  const log = browser();
  const update = new Update();
  await update.ask();
  log.players.open = false; // somebody has started a game while it loads
  await update.load();
  assert.deepEqual(log.opened, []);
  assert.equal(log.newer.hidden, false);
  assert.match(log.newer.innerHTML, new RegExp(`Version ${OWN + 1} is ready[\\s\\S]*before your next game`));
  assert.match(html, /<p id="newer" hidden><\/p>\s*<p id="version">/);
});

test("D770: without an answer the game is silent, and a loading that fails says so", async (t) => {
  const failures = {
    offline: () => Promise.reject(new TypeError("Load failed")),
    missing: () => answer(fileOf(OWN + 1), false),
    other: () => answer("<html>Please sign in to this network</html>"),
  };
  for (const [name, website] of Object.entries(failures)) {
    const log = browser({ website });
    const update = new Update();
    await update.ask();
    assert.equal(log.update.hidden, true, name);
    update.newer = OWN + 1; // offered before the internet went away
    await update.load();
    assert.match(log.update.innerHTML, /It did not come. Play, or tap again/, name);
    assert.equal(log.update.disabled, false, name);
    assert.deepEqual(log.opened, [], name);
  }
  const file = browser({ href: "file:///games/estaca.html" });
  await new Update().ask();
  assert.deepEqual(file.asked, [], "a file on the device has no website");
  assert.equal(read("UPDATE").answers, 5000);
  assert.match(code, /setTimeout\(\(\) => stop\.abort\(\), UPDATE\.answers\)/);
  assert.match(code, /showModal\(\);\s*this\.page\.update\.ask\(\);/, "nobody waits for the answer");
});

test("D771: the version stands in the corner of Who plays", () => {
  const { versionNow } = browser();
  new Update().show();
  assert.equal(versionNow.textContent, `Version ${OWN}`);
  assert.match(html, /<dialog id="players">\s*<span id="versionNow"><\/span>/);
});

test("D1141: the button for a new version is as quiet as the buttons for the players, with an orange edge and no heavy letters", async () => {
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const line = css.split("\n").find((one) => one.trim().startsWith("#players #update {"));
  for (const part of ["background: var(--sand)", "color: var(--dark)", "border: 2px solid var(--sunset)"]) assert.ok(line?.includes(part), part);
  const log = browser();
  await new Update().ask();
  assert.match(log.update.innerHTML, new RegExp(`New version ${OWN + 1}<small>Tap to load it</small>`));
  assert.doesNotMatch(log.update.innerHTML, /<b>/, "bold inside a button that is half bold already becomes the heaviest letter of the font");
});

test("D772: the sign for building shows a hammer and each building that one can pay for there", () => {
  const { BUILDING_PICTURE, BUILD_SIGN } = Object.fromEntries(["BUILDING_PICTURE", "BUILD_SIGN"].map((name) => [name, read(name)]));
  for (const kinds of [["agora"], ["harbour"], ["taverna"], ["temple"], ["theatre"], ["catapult"], ["theatre", "catapult"]]) {
    const sign = Painter.buildSign(kinds);
    assert.ok(sign.includes(read("HAMMER")));
    for (const kind in BUILD_SIGN.sizes) assert.equal(sign.includes(BUILDING_PICTURE[kind]), kinds.includes(kind), `${kinds}: ${kind}`);
  }
  assert.ok(Painter.widthOfSign(["theatre", "catapult"]) > Painter.widthOfSign(["theatre"]));
});

test("D773: the sign is at least 36 pixels high, but never more than 1.6 times its size", () => {
  const sizeOf = (cardSize) => Object.getOwnPropertyDescriptor(View.prototype, "signSize").get.call({ cardSize });
  assert.equal(sizeOf(150), 1);
  assert.ok(Math.abs(sizeOf(45) * 0.45 * 50 - 36) < 0.01);
  assert.equal(sizeOf(20), 1.6);
});

test("D774: signs that would lie on each other go apart", () => {
  const sign = (x, y) => ({ x, y, wide: 52, high: 29 });
  const signs = [sign(0, 0), sign(10, 5), sign(500, 0)];
  Painter.moveApart(signs);
  const [one, other, far] = signs;
  assert.ok(Math.abs(one.x - other.x) >= 103 || Math.abs(one.y - other.y) >= 57);
  assert.deepEqual([far.x, far.y], [500, 0]);
  const same = [sign(0, 0), sign(0, 0)];
  Painter.moveApart(same);
  assert.ok(Math.abs(same[0].y - same[1].y) >= 57);
});

test("D775: the catapult is smaller than a theatre, and as easy to tap as before", () => {
  assert.equal(Painter.sizeOnMap("catapult"), 0.65);
  assert.equal(Painter.sizeOnMap("theatre"), 1);
  const site = { land: "C", cards: new Set([{ row: 0, column: 0, card: new Card("PPCP") }]) };
  const { x, y } = Painter.middleOf(site, "catapult");
  for (const [right, down] of [[-41, 0], [41, 0], [0, -51], [0, 31]]) assert.ok(Wonders.isUnder(site, "catapult", x + right, y + down));
});

test("D778: whoever chooses a catapult with a screen reader hears that each shot costs a stone", () => {
  const page = pageWith({ civilisation: { ages: { missing: 0 } } });
  page.openSite = { building: null };
  const plate = page.painter.choicePicture("catapult", 0);
  assert.match(plate, /Each shot costs stone/);
  assert.doesNotMatch(page.painter.choicePicture("theatre", 0), /Each shot/);
});

test("D779: while one place is open, no other sign for building lies in the way", () => {
  const site = { land: "C", building: null, cards: new Set([{ row: 0, column: 0, card: new Card("PPCP") }]) };
  const page = pageWith({ player: 1, rivalsTurn: false, sitesToBuild: [site], civilisation: { sites: [site], choicesFor: () => ["theatre"] } });
  Object.assign(page.view, { cardSize: 100, turnOf: () => 0 });
  assert.match(page.painter.hammersPicture(), /aria-label="Build here: theatre"/);
  page.openSite = site;
  assert.equal(page.painter.hammersPicture(), "");
});
