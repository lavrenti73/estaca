# The Odyssey, first island: how the mock-up is made

Step 57. The proposal is in docs/requirements.md (R443 to R454), docs/architecture.md and docs/design.md (D865 to D885, and "Step 57"). `index.html` is unchanged until the student says yes.

- Build: `python3 patch.py index.html game.html`, then `python3 mockup.py game.html docs/mockup.html`. `patch.py` holds the rules and runs `page.py`, which puts in `voyage.js` and `island.css`. It fits version 56.
- `demo.js`: only in the mock-up, the small panel with five moments.
- `sim.mjs`: `node sim.mjs careless|sensible|planner|seer 500`. It needs `tests/load.mjs` beside it, reading the patched file.
- `play.cjs` plays whole games by taps, `keys.cjs` checks the keyboard, `shot.cjs` takes pictures. Their paths point to a temporary folder.

Tests: with the rules alone all 1238 tests of version 56 pass. With the page 1231 pass and 7 fail (D451, D472 twice, D561, D595, D597, D598), because their stand-ins for the game or the page do not know the new parts. They are changed in Implementation, where the island also gets tests of its own.
