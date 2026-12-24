# Evidence

## Verification: are we building the product right?

One row at the end of each phase. The result is compared with the phase just before it.

| Step | Phase | Compared with | What is covered | Gaps found, and what we did |
|---|---|---|---|---|
| 1 | Architecture | Requirements | All 19 requirements of step 1 (R1 to R14, and R17 to R21) have a component, and every component answers for at least one | The check found no gap. The student's question about Score showed a missing arrow, "who placed the last card", which we added. R15 and R16 belong to later steps |
| 1 | Design | Architecture | All 8 components are worked out in 39 behaviours, for each requirement they answer for. 25 get a test, 14 are checked by eye | No gap after two additions: Board remembers who placed each card (R18), and a card is shown before it counts (R19). The student saw that the mock-up started at 14 to 17: no document said how a game starts, so we added it (R13, R20) |
| 1 | Implementation | Design | All 8 components are classes. 25 behaviours have a test that passes, and 14 were checked by eye in Chromium: full games at 1280, 390 and 360 pixels wide, keys, drag, wheel and pinch | On a small phone the map moved between the two taps, because the text and the tray changed height. Their height is now fixed. The zoom buttons covered marked squares in the whole view, and no longer do |
| 4 | Architecture | Requirements | R22 to R25 are covered by Page, and R22 also by Controls. No new box and no new arrow: Game already tells Page whose turn it is | No gap found by the check |
| 4 | Design | Architecture | Page and Controls are worked out in D40 to D47, all checked by eye | No gap found by the check. "Could be calmer" showed that no requirement said the map must stay still, so we added R25 |
| 4 | Implementation | Design | D46 and D48 have 7 tests that failed first and now pass. The other 8 of D40 to D49 were checked by eye in Chromium: full games of 36 cards at 390x844, 360x640, 844x390, 820x1180, 1180x820 and 1280x800, also with keys, a drag, and less motion | After "All" the cards stayed tiny on a phone; now they grow back with the next card. The map never jumped. It glided after 8 to 15 of the 36 cards on a tablet and a computer, and after about 25 on a phone, where the map does not fit. D48 and D49 were added while building |
| 5 | Architecture | Requirements | R26 to R37 are covered by Controls, Page, Pile, Card, Landscape and Score. No new box and no new arrow | No gap found by the check. Page grows most, because animals are only pictures |
| 5 | Design | Architecture | The six components are worked out in D50 to D70: 8 get a test, 13 are checked by eye | No gap found by the check. A closed lake on one card showed that no requirement forbade it, so we added R35 |
| 5 | Implementation | Design | Pile, Card, Landscape, Score, Page and Controls do D50 to D70. 8 have tests: 11 tests failed first, and all 67 pass now. The other 13 were checked by eye in Chromium: full games of 40 cards at 1280x800, 1180x820, 820x1180, 844x390, 390x844 and 360x640, and face to face at the last four. Also a touch on each land, each celebration, keys, a drag, and less motion | On a phone the map moved a little between two taps, because the text under the pile changed the height of the banner. The width of the pile is now fixed, and the map stayed still in full games. The banner of a phone held sideways was too high face to face, and fits now. The drawings are those of the signed mock-up; the code around them is new |
| 6 | Architecture | Requirements | R38 to R44 are covered by Page, and R38, R41, R43 and R44 also by Controls. No new box and no new arrow | No gap found by the check |
| 6 | Design | Architecture | Page and Controls are worked out in D71 to D86: 6 get a test, 10 are checked by eye. D24, D27, D28, D40, D42, D43, D45, D46, D49 and D68 changed for the small panel | No gap found by the check. The mock-up showed that the panel must be nearly solid, because a large map lies below it |
| 6 | Implementation | Design | Page and Controls do D71 to D86. 13 tests, which failed first, and all 82 tests pass. By eye and by script in Chromium: a full game at a computer width, part of a game at a phone width, on a phone held sideways, on a tablet upright and face to face, with taps, keys and less motion | Drawing the map again while somebody fell or looked down put them back on the road, because on the edge itself lies no card. Two tests that failed first, then the repair. On a low panel the message now says first what to do |
| 7 | Architecture | Requirements | R45, R46 and R49 are covered by Controls, R46 to R49 by Page, R7 by Pile, Board and Game, and R48 also by Game. No new box and no new arrow | No gap found by the check |
| 7 | Design | Architecture | Controls, Page, Pile and Game are worked out in D87 to D97: 3 get a test, 8 are checked by eye. D42 changed for the sideways tablet, and D21 and D22 for cards that fit nowhere | No gap found by the check. The first real use on an iPad showed two things no requirement said: what two fingers do outside the map, and where the players of a sideways tablet sit |
| 7 | Implementation | Design | Page, Controls, Game and Pile do D87 to D97, and D21 changed. 6 tests failed first, and all 93 pass now. By script and by eye in Chromium with real touch points: full games of 40 cards at 1180x690, 820x1040, 390x700, 360x640, 844x340 and 1280x800; a pinch on the panel and on the map; an enlarged page and the way back; quick double taps; keys and taps while the world falls | In Safari the width of the window changes when the page is enlarged, so the layout now uses the size of the page itself. **Not checked:** Safari on a real iPad |
| 7 | Implementation, after going back | Design | Points beside each bar, joy, rules for a child, soft line and workers (D63, D98 to D109). The tests of D101, D106 and D107 failed first; that of D103 was written after its code. All 99 pass now. Full games of 40 cards again at the seven sizes; the map never moved between two taps | No gap found by the check. A zoom button or a panel can cover a marked square, seen in a game on a sideways phone and on an upright tablet; moving the map frees it |
| 7 | Implementation, after Validation | Design | The new points, 60 cards and the workers (D1, D14, D50, D101, D110 to D114). The tests of D1, D50, D101, D110, D111 and D112 failed first; those of D113 and D114 were written together with the code. All 105 pass. Full games of 60 cards at the seven sizes ended; the map never moved between two taps. In one full game 69 people were on the roads, and drawing one moment took 1.4 ms | No gap found by the check. On phones and on an upright tablet a zoom button or a panel sometimes covers a marked square |
| 8 | Architecture | Requirements | R60 to R65 are covered by Page. No new box and no new arrow: Page already sees how many cards are laid and left | No gap found by the check |
| 8 | Design | Architecture | Page is worked out in D115 to D121: 5 get a test, 2 are checked by eye. D76 changed | No gap found by the check. The first mock-up had too much in the sky; "the background is just cozy" became the need N11 |
| 8 | Implementation | Design | Page does D115 to D121. 8 new tests failed first, and all 116 pass now. By script in Chromium: full games of 60 cards at 1180x690, 1280x800, 820x1040, 390x700, 360x640 and 844x340, and one with less motion; the map never moved between two taps. By eye: every colour behind the map, the marked squares and the panels, and a new game in the middle of dusk. One step of the sky takes about 0.1 ms, twice a second, with more than 120 people and animals on the map | D119 with "Animals move" off was checked by script in the browser, because a test without a page cannot switch it. **Not checked:** Safari, and a real iPad |
| 9 | Architecture | Requirements | R66 to R68 are covered by Page. No new box and no new arrow | No gap found by the check |
| 9 | Design | Architecture | Page is worked out in D122 to D126: 2 get a test, 3 are checked by eye | No gap found by the check |
| 9 | Implementation | Design | Page does D122 to D126. 3 of the 4 new tests failed first, and all 121 pass now. By script in Chromium: full games of 60 cards at 1180x690, 1280x800, 820x1040, 390x700, 360x640 and 844x340, the last also face to face; at every step both flags were in every bar, the right colour and in the right order, and no message was cut off. By eye: the start, the end and the big points | The flags made the message too long for the panel beside the map, so that panel is a little higher, and on a phone held sideways its rows are closer. **Not checked:** Safari, and a real iPad |
| 10 | Architecture | Requirements | R69 and R70 are covered by Pile, R71 by Controls. No new box and no new arrow | No gap found by the check |
| 10 | Design | Architecture | Pile and Controls are worked out in D1 and D127 to D129: 3 get a test, 1 is checked by eye | No gap found by the check. A rebuilt copy of the map in the student's picture: the two new cards fit, and both lakes get finished (6 cards and 4 cards) |
| 10 | Implementation | Design | Pile does D1, D127 and D128, Controls D129. 8 tests failed first, and all 131 pass now. By script in Chromium: a full game of 72 cards at 1280x800, 390x700, 360x640 and 844x340, and face to face at 1180x690 and 820x1040; all 72 cards were laid, without an error. A double click on a button, the panel and the pile selected nothing, and no part of the page allows a selection | D129 is a style and has no class of its own to test. Not checked: a long press in Safari on a real iPhone, and how smooth 72 cards are on a real iPad. When Claude took one new card (CMPP) out on purpose, the tests of D1 and D128 and five others that count the cards failed, and they passed again after the repair |
| 11 | Architecture | Requirements | R72 is covered by Page. No new box and no new arrow | No gap found by the check |
| 11 | Design | Architecture | Page is worked out in D130 to D132, each with a test | No gap found by the check. Making the temple smaller in the middle was not enough: two lands leave too little room there |
| 11 | Implementation | Design | Page does D130 to D132. Tests of D130 and D132 failed first, and all 135 pass now. By script in Chromium: the pictures of all cards in four turns with 20 shorelines, 4 random games for the animals and people, and the start of a game seen at 1280x800 and 390x844 | Nobody stands in another land. Some people of a small city still walk a little outside their wall, on the meadow, as before. Not repaired |
| 13 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R82 to R90 and D148 to D167. In Chromium the mock-up let a coin be taken on seven screens, and be paid on three of them. In 7 minutes of mock-up time nobody crossed the water without the boat | The components need no new box. A coin also closes the land on the near side (R86), which nobody had asked about |
| 13 | Implementation | Design | Board, Card, Landscape, Game, Page and Controls do D148 to D167. The tests of the rules ran first and failed; all 189 tests pass now. A program played whole games in Chromium with 2, 3 and 4 players on seven screens, and paid whenever it could: every card could be laid, and no script error appeared | A test found that people waited at the water forever after some minutes. Repaired, and a test now watches it for 15 minutes of game time |
| 14 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R91 to R96 and D168 to D180. The mock-up was looked at in Chromium on five screens with 2, 3 and 4 players | No new box. Four scores with names did not fit beside the coins, so the names in the bars around the table went too |

**Broken on purpose:** the student chose D5 in step 1. Without the check of the edges, both D5 tests failed, and six other tests too. Repaired, and all tests passed again.

In step 6 Claude broke D78 (every third person falls): its test failed, and passed again after the repair. In step 8 Claude did the same with D116 (a whole day takes at least 1000 seconds).

In step 9 Claude swapped the two flags (D122): the tests of D122 and D125 failed, and passed again after the repair.

In step 7 Claude also broke D110 (the player who finishes is not raised): the tests of D110 and others failed, and passed again after the repair.

In step 7 Claude broke D21 (the pile gave its card without asking whether it fits): the tests of D21 and D93 failed, and passed again after the repair.

In step 11 the new tests ran first on the old code: D130 (the temple) and D132 (the road above the lands) failed, and pass after the repair. D131 (houses, trees and peaks) already passed: only the temple was wrong. All kinds of cards were checked in four turns with 40 shorelines each.

In step 12 a program played a whole game in Chromium with 2, 3 and 4 players on eight screens: tablet sideways and upright, phone upright and sideways, and computer. Every card could be placed, no message was cut off, and no script error appeared. After 19 cards, a game of two looks the same to the pixel as before the step, on five layouts, also with the open menu. On a phone a panel or button covered a marked square once in each whole game, as before; moving the map frees it. Claude broke D133 (the turn went back to player 1 after player 2): its tests for 3 and 4 players failed, and passed again after the repair. Not checked: Safari, a real iPad, and four real people.

In step 13 Claude broke D149 (the ferryman could land on any land, not only on meadow): its test and two others failed, and passed again after the repair. Not checked: Safari, a real iPad, and how clear the coins are for children. No code review by someone else.

**Code review:** a separate Claude read the code and found five problems: a held Enter key placed the card and could wipe out the result; the map covered the buttons on a phone held sideways; "smaller" could make the map bigger; the keyboard could place a card outside the screen; the tests of D1 and D8 were too weak. All five are repaired and checked again.

**Not checked:** a real phone, Safari and Firefox, a screen reader, and a game between two people.

## Validation: did we build the right product?

Phase 5. The finished app compared with phase 1. Only you can fill this in, by using the app.

| Step | Requirement or need | Did you see its "Fails if" or "Not met if"? | Your verdict |
|---|---|---|---|
| 1 | N1: taking risks is rewarded | No. Asked "did a risk ever pay off when you played?", the student said "yes :)" | "Accept" |
| 1 | N2, N3 and all requirements of step 1 | Not reported | "Accept" |
| 4 | N4: nobody gets motion sickness | Not reported. The student played it with their children: "kids love it" | "yes.. it is excellent" |
| 4 | R22 to R25 | Not reported | "yes.. it is excellent". A wish: "I would just do a checkbox.. no-one likes buttons" |
| 5 | N5: new tiles, roads and animals | Not reported. The student gave no "Not met if" for this need | "I accept :)" |
| 5 | R26 to R37 | Not reported | "I accept :)" |
| 6 | N6: a quiet panel, a map that stands out, a flat earth | Not reported. The student gave no "Not met if" for this need | "Accept" |
| 6 | R38 to R44 | Not reported | "Accept" |
| 7 | N7: never stuck in an enlarged page, and R45, R46 | No, played on a real iPad in Safari: "Yes all fine with the zoom" | "Accept" |
| 7 | The other requirements | "Everything else is great", but the points and the deck were not balanced (N10) | "Change" |
| 7 | N8 to N10, and R56 to R59 | Not reported | "Accept" |
| 8 | N11: the focus is the game, the background is just cozy | Not reported. Accepted about two minutes after the sign-off of the build, so a whole slow day (17 minutes or more) may not have been seen yet | "Accept" |
| 8 | R60 to R65 | Not reported | "Accept" |
| 9 | N12: everyone knows whose flag is whose, and R66 to R68 | Not reported | "Accept" |
| 10 | N13: holes can be filled, and R69 to R71 | Not reported. Accepted less than a minute after the sign-off of the build, so a long press on a real iPhone and a whole game of 72 cards may not have been seen yet | "Accept" |
| 11 | R72, for N5 and N3: what stands on the land stays there | Not reported. The student pressed the card about seven minutes after the delivery | "Accept" |
| 12 | N14: up to 4 players, one at each edge, and R73 to R81 | Not reported. The student pressed the card about 25 minutes after the delivery | "Accept" |
| 13 | N15: 3 coins each for the ferryman, and R82 to R90 | Not reported. The student pressed the card about 10 minutes after the delivery | "Accept" |
