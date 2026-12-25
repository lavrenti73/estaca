// Tests for the icon on the home screen.
import test from "node:test";
import assert from "node:assert/strict";
import { html } from "./load.mjs";

test("D248: the page holds a picture of 180 by 180 for the home screen, its name, and asks for the full screen", () => {
  const [, data] = html.match(/<link rel="apple-touch-icon" href="data:image\/png;base64,([^"]+)">/);
  const picture = Buffer.from(data, "base64");
  assert.equal(picture.toString("latin1", 1, 4), "PNG");
  assert.deepEqual([picture.readUInt32BE(16), picture.readUInt32BE(20)], [180, 180]);
  assert.ok(!picture.includes("tRNS"), "no clear parts: an iPad would show them black");
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="Estaca">/);
  assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes">/);
});
