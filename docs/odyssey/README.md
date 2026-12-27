# The Odyssey, first island: work that is paused

Paused on 27 Dec 2026, because the student wants upgrades for buildings first ("Before odyssey"). Nothing here is signed off, and neither `index.html` nor `docs/mockup.html` was changed.

## What was found (on version 55)

- "Free the Minotaur and bring Circe, once" is too easy: a player without a plan did it in 97 to 100 of 100 simulated games, for piles of 24 to 34 tiles.
- Saving **three princesses**, one Minotaur after the other, is hard enough. But without more, luck decides: looking ahead hardly helped.
- **One tile may wait on the ship** (swap it with the tile in the hand). Then a plan counts: keep a temple until he is out, and keep a labyrinth tile while he is out.

The pile that was tried last has 24 tiles: 6 HPPP, 3 PPRP and 15 simple ones. The first tile, HRPR, already holds a piece of labyrinth. All three saved:

| Player in the simulation | Games | Won |
|---|---|---|
| Closes labyrinths, never uses the ship | 1500 | 18% |
| Uses the ship with a simple plan | 1200 | 58% |
| Also tries out moves ahead | 33 | about 61%, too few games to say it is better than the simple plan |
| Knows the order of the pile | 22 | 91%, so at most about 1 game in 10 cannot be won |

At least one princess was saved in more than 99 of 100 of these games.

## Files

- `patch.py`: `python3 patch.py index.html game.html` adds the rules (ISLANDS, `Game.onIsland`, `useShip`) to version 55. All 1200 tests of version 55 pass with it. It has no tests of its own and no page yet. On a new version its marks in the text must be checked.
- `sim.mjs`: `node sim.mjs careless|sensible|planner|seer 500`. It needs `tests/load.mjs` beside it, reading the patched file.

## Ideas for the page, not built and not shown to the student

- A button "The Odyssey" under "Or play alone". No goods, ages, War, Mayhem or Persians on the island. Labyrinth, Minotaur, Circe, coins and points as everywhere; the ship is the one new rule.
- A plate with three princess faces, grey until saved, and how many labyrinth and temple tiles are still to come.
- One short sentence at a time that says what to do next, each only when it is needed first.
- At the end: how many were saved, and "Play again" with one tap.
