// Tests for "Face to face": which side the banner is on, and when the map may move.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage } from "./load.mjs";

const { Banner, Page, View, screen } = loadPage();
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

// A view of the map: the point in the middle, and the size of a card in pixels.
const view = { middle: { x: 50, y: 50 }, cardSize: 100 };
const room = { width: 500, height: 500 };
// The part that must stay visible: its middle, and its size in cards.
const need = (x, y, columns, rows) => ({ x, y, columns, rows });

test("D48: the banner is on the side of the player whose turn it is", () => {
  assert.equal(View.bannerSide({ player: 1, over: false }, true), 1);
  assert.equal(View.bannerSide({ player: 2, over: false }, true), 2);
});

test("D48: the banner is on the side of player 1 when the game is over, or when face to face is off", () => {
  assert.equal(View.bannerSide({ player: 2, over: true }, true), 1);
  assert.equal(View.bannerSide({ player: 2, over: false }, false), 1);
});

test("D46: the map does not move while there is room around the cards", () => {
  same(View.calmView(view, need(50, 50, 3, 3), room), view);
  same(View.calmView(view, need(100, 50, 4, 3), room), view);
});

test("D46: the map moves only in the direction that needs room, and the cards keep their size", () => {
  const next = View.calmView(view, need(250, 50, 3, 3), room);
  assert.equal(next.cardSize, 100);
  assert.equal(next.middle.y, 50);
  assert.ok(next.middle.x > 50 && next.middle.x < 250, `x is ${next.middle.x}`);
  // The needed part, 100 to 400, is on the screen.
  assert.ok(next.middle.x + 250 >= 400);
});

test("D46: the cards become smaller only when the needed part is larger than the room", () => {
  const next = View.calmView(view, need(50, 50, 8, 3), room);
  assert.equal(next.cardSize, 500 / 8);
  same(next.middle, view.middle);
});

test("D46: the cards never become smaller than a finger needs", () => {
  assert.equal(View.calmView(view, need(50, 50, 20, 20), room).cardSize, 56);
});

test("D46: after \"All\" made the cards tiny, the next card brings them back to a size for a finger", () => {
  assert.equal(View.calmView({ middle: { x: 50, y: 50 }, cardSize: 18 }, need(50, 50, 3, 3), room).cardSize, 56);
});

test("D92: face to face on a sideways tablet, the panels are low, along the long sides", () => {
  assert.equal(View.layoutFor({ width: 1180, height: 690 }, true), "low");
  assert.equal(View.layoutFor({ width: 760, height: 500 }, true), "low");
});

test("D92: every other screen keeps the layout it had", () => {
  assert.equal(View.layoutFor({ width: 1180, height: 690 }, false), "beside");
  assert.equal(View.layoutFor({ width: 844, height: 340 }, true), "beside", "a phone held sideways");
  for (const faceToFace of [true, false]) {
    assert.equal(View.layoutFor({ width: 820, height: 1040 }, faceToFace), "below");
    assert.equal(View.layoutFor({ width: 390, height: 700 }, faceToFace), "below");
  }
});

test("D98: the big number is the sum of all points that a player gained with one card", () => {
  same(Banner.gainOf([{ land: "R", size: 2, points: [1, 3] }, { land: "C", size: 3, points: [0, 8] }]), [1, 11]);
  same(Banner.gainOf([]), [0, 0]);
});

test("D101: the small print says the points a card, and the 2 extra", () => {
  assert.equal(Banner.smallPrint([{ land: "R", size: 2 }]), "Road: 1 point for each card. Last card: 2 extra.");
  assert.equal(Banner.smallPrint([{ land: "O", size: 3 }]), "Olive grove: 3 points for each card. Last card: 2 extra.");
  assert.equal(Banner.smallPrint([{ land: "R", size: 3, raised: true }]), "Road: 1 point for each card. Last card: never less than the others, and 2 extra.");
  assert.equal(Banner.smallPrint([]), "");
});

test("D101: the small print says when a landscape is big, with the points times three (D549)", () => {
  assert.equal(Banner.smallPrint([{ land: "C", size: 5 }]), "Big city: 6 points for each card. Last card: 2 extra.");
  assert.equal(Banner.smallPrint([{ land: "R", size: 4 }, { land: "M", size: 6 }]),
    "Road: 1 point for each card. Big mountains: 3 points for each card. Last card: 2 extra for each.");
});

// Two players in front of a screen of this size, before anybody switched anything by hand.
const viewFor = ({ rival = null, isTouch = true, two = null } = {}) =>
  Object.assign(Object.create(View.prototype), { page: { game: { players: 2, rival } }, wishes: { two, many: isTouch }, isTouch });
const IPADS = [{ width: 1180, height: 730 }, { width: 744, height: 1040 }, { width: 1133, height: 650 }];

test("D451: with two players face to face is on by itself on a tablet that one touches, upright and sideways", () => {
  for (const size of IPADS) assert.equal(viewFor().wishOn(size), true, JSON.stringify(size));
});

test("D451: it is off on a phone, and with a mouse in a window as large as a tablet", () => {
  assert.equal(viewFor().wishOn({ width: 390, height: 700 }), false);
  assert.equal(viewFor().wishOn({ width: 932, height: 430 }), false, "a phone held sideways");
  for (const size of IPADS) assert.equal(viewFor({ isTouch: false }).wishOn(size), false);
});

test("D451: it is off for one person alone against the Owl or the Fox, whatever was chosen", () => {
  for (const two of [null, true]) assert.equal(viewFor({ rival: {}, two }).wishOn(IPADS[0]), false);
});

test("D452: what somebody chose by hand stays, on every screen", () => {
  assert.equal(viewFor({ two: false }).wishOn(IPADS[0]), false);
  assert.equal(viewFor({ two: true, isTouch: false }).wishOn({ width: 1400, height: 900 }), true);
  const page = { game: { players: 2, rival: null }, view: viewFor(), settle() {} };
  Page.prototype.setFaceToFace.call(page, false);
  for (const size of IPADS) assert.equal(page.view.wishOn(size), false);
});
