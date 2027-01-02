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
| 14 | Implementation | Design | Score, Game, Page and Controls do D168 to D180. The tests of D170 and D174 ran first and failed; all tests pass now. A program played ten whole games of 72 cards in Chromium with 2, 3 and 4 players on eight screens: no two things in a bar overlapped, no bar changed its size, no sentence was visible before the end, and every finished landscape showed its points | A coin can finish a land that the last card is not a part of. Then the last card shows only the star with the extra points. Not checked: Safari and a real iPad |
| 15 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R97 to R102 and D181 to D192. The mock-up was played in Chromium at 1180 by 820 with 2 and 4 players and at phone width: bridge upright and lying, the guard stopping people and stepping aside, the helmet, no error | No new box. The first run found two missing links, R97 to Page and R98 to Landscape, now added. Not checked: Safari and a real iPad |
| 15 | Implementation | Design | `verify.mjs`: no gap. Card, Board, Landscape, Game, Page and Controls do D181 to D192. Of the 16 tests in `bridge.test.mjs` 15 failed first, and all 222 tests pass now. On purpose, a bridge was allowed to start at any land: the test of D181 failed, and it was repaired. A program played six whole games in Chromium with 2, 3 and 4 players on six screens, with 33 bridges: no error. The square of the photo was laid by taps, with the coin, the guard and the helmet looked at | Two older tests assumed that no coin helps on a card with a road, and were changed to the new rule. The end of the road stuck out over the edge of the earth, repaired. Not checked: Safari and a real iPad |
| 16 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R103 to R107 and D193 to D200. The mock-up was tapped in Chromium at tablet and phone size: one shell at a time, all over again after 9 seconds, nothing with "Animals move" off | No new box |
| 16 | Implementation | Design | `verify.mjs`: no gap. Page and Controls do D193 to D200. The 9 tests in `moon.test.mjs` failed first, and all 235 tests pass now. On purpose, a second shell was allowed while one flies: the test of D196 failed, and it was repaired. A program laid whole games of 72 cards in Chromium with 2, 3 and 4 players on five screens and tapped the moon in between: no error, a shell flew only at night, and what lay in front of the moon got the tap. Flight and face were looked at on a tablet and a phone | In 5 of about 190 taps the map was still gliding, so the tap met something else than the program had expected. It was handled as what lay there. Not checked: Safari and a real iPad |
| 17 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R108 to R117 and D201 to D219. The new cards, the market and the balloon were played in the mock-up. About 1000 simulated games: 45 finished landscapes instead of 38, about as many big ones (3.0 instead of 2.9), about 4.5 holes that no card fits instead of 4.7 | No new box. The flight into space (R117) was wished after the sign-off, and is in the game but not in the mock-up |
| 17 | Implementation | Design | `verify.mjs`: no gap. Card, Pile, Landscape, Board, Page and Controls do D201 to D219. The new tests in `shapes.test.mjs` failed first, and all 258 tests pass now. On purpose, the three roads of a market became one road again: the tests of D201, D202, D203 and D205 failed, and it was repaired. A program played whole games of 84 cards in Chromium with 2, 3 and 4 players on a computer, a tablet in both directions and a phone, and sent about 45 balloons into space: no script error. Market, balloon, flight and rules were looked at on a tablet | Two faults were found and repaired: people moved a little while their balloon was in space, and a balloon at rest wore the star of the flight. A bar covered 6 of 84 squares on the tablet until the map is moved, as before this step. The program did not move the map on the phone, so most squares there were placed by script. Not checked: Safari, a real iPad, and how clear the balloon is for children. No code review by someone else |
| 18 | Architecture | Requirements | R118 and R119 are covered by Pile, R120 by Page. No new box and no new arrow | No gap found by the check |
| 18 | Design | Architecture | Pile and Page are worked out in D220 to D223: 3 get a test, 1 is checked by eye | No gap found by the check. Two cards that the student asked for in step 10, CLLP and OLLP, had to stay |
| 18 | Implementation | Design | Pile does D220 and D221, Page D222 and D223. 5 tests failed first, and all pass now. By script in Chromium: whole games of 84 cards at 1280x800, 390x844 and 1180x820 without an error, and the 12 new cards by eye | A lake covered a corner of a house on CLCO: D223. With 200 shorelines instead of 40, some older cards for holes show the same very rarely. Not checked: Safari, a real iPad |
| 19 | Architecture | Requirements | R121 to R125 are covered by Page and Controls. R16 and R126 to R130 need a new box, Rival, with two new arrows from and to Game | No gap found by the check. The diagram has ten boxes with the actor, one more than our rule: the student decides |
| 19 | Design | Architecture | Page, Controls, Game, Pile and Rival are worked out in D224 to D247, and D115 to D117 are changed | No gap found by the check. The look of the sun, Icarus and the animals is in the mock-up. The Owl and the Fox played in a simulation outside the mock-up, not yet in the game |
| 19 | Implementation | Design | `verify.mjs`: no gap. Rival is a new class; Pile, Board, Landscape, Game, Page and Controls do the rest of D224 to D248. 27 of the new and changed tests failed first, and all 294 tests pass now. On purpose, the player was allowed to tap during the turn of the computer: the test of D235 failed, and it was repaired. A program played five whole games in Chromium against the Owl and the Fox, on a computer, a tablet in both directions and a phone in both directions: no error. The real Fox won 50 of 56 games against the real Owl, with 1 draw. While the Fox thinks, the longest wait between two pictures was 0.08 seconds here. Icarus was called by a tap at noon: the whole flight without an error, and points and coins stayed the same | "Who plays?" was cut off on a phone sideways, now repaired. Not checked: Safari, a real iPad or iPhone, the icon on a real home screen, how fast the Fox thinks on an iPad, and whether its moves surprise a person. No code review |
| 20 | Architecture | Requirements | R132 to R144 each have a component. A new box, Minotaur, answers for six of them | The diagram has eleven boxes, two more than our rule. The student decides |
| 20 | Design | Architecture | D249 to D275: every component of the step is worked out for each of its requirements | In a first version he stood still for most of the time, or was hardly ever in the way. Found in simulated games, and changed before anybody saw it |
| 20 | Implementation | Design | `verify.mjs`: no gap. Minotaur is a new class; Card, Pile, Board, Score, Rival, Game, Page and Controls do the rest of D249 to D275. 31 of the new and changed tests failed first, and all 326 tests pass now. On purpose, he let everybody build beside him: four tests failed, and it was repaired. By eye in Chromium, with false players: his way out, a refused square, Circe, the smoke, the princess and the 5 points, on a computer, a tablet, a phone and for four players, also with "Animals move" off. No error. The page started a game against the Fox itself and played through his whole story. The Fox won 8 of 10 games against the Owl, and its slowest move took 0.9 seconds here | The ferryman can close a labyrinth of one card, so a coin can let him out early: it follows from the old rules and nobody designed it. In 10 games he met Circe in 8. Not checked: Safari, a real iPad, and whether he is fun or a nuisance. No code review |
| 21 | Architecture | Requirements | R145 to R148 are covered by Page and Controls. No new box and no new arrow: Page is six classes inside its box | No gap found by the check |
| 21 | Design | Architecture | D276 to D281 belong to Page and Controls. D121 and D175 are changed | No gap found by the check |
| 21 | Implementation | Design | `verify.mjs`: no gap. All 334 tests pass. Before and after the clean-up a program played the same games. 93 games of the rules alone: the same map and points after each of 9,019 cards. 12 games in Chromium, on phones, tablets and a computer, with two to four players, the Owl, the Fox, coins and "Animals move" off: about 17,300 pictures of the page, and every one the same. D276 broken on purpose (moon and sun wait for the colours): its test failed, and it was repaired. Looked at a computer width and a phone width: no error | D187 to D233: six tests had to follow the new classes, and what they check is the same. The review is in `docs/reviews/2026-12-25-code-5863fd1.md`. Claude reviewed its own code, which finds less. Not checked: Safari, Firefox, a real iPad |
| 22 | Architecture | Requirements | R149 to R159 are covered. One new box, Civilisation, answers for goods, building places and trade roads. That makes 12 boxes, three more than the rule says | No gap found by the check |
| 22 | Design | Architecture | D282 to D309: every component of the step is worked out for each of its requirements | Roads that end in a city and another land are rare (1.3 a game), so a trade road is one that passes both (7 a game). Found in simulated games before anybody saw it |
| 22 | Implementation | Design | `verify.mjs`: no gap. Civilisation is a new class; Game, Score, Rival, Page and Controls do the rest. The 28 new tests failed first (one was split in two later), and all 368 tests pass now. On purpose, a player could build twice in one turn: the test of D291 failed, and it was repaired. Without the extension 24 simulated games gave the same squares and points as before after each of 2,304 cards. D289: the winner after half the cards won 73% of 60 games of two Owls with the extension; buildings gave 26 points and trade 32 to each player, of 219. The Fox won 92 of 102 games against the Owl. By eye in Chromium: six whole games played on the page, for two and four players, against the Owl and the Fox, on a computer, a phone and a low screen, one with keys only and one without the extension. No error, and no bar changed its size. Ten layouts looked at | Not checked: Safari, Firefox, a real iPad. On a screen as low as a phone held sideways one must scroll in "Who plays?" to see all of the Owl and the Fox |
| 23 | Architecture | Requirements | R160 to R173 are covered: the temple, the gifts and the balance by the new box Ages, harbours and wonders by Civilisation, the new cards by Pile and Card, the rest by Page, Controls, Game, Score and Rival | No gap found by the check. The diagram has thirteen boxes now |
| 23 | Design | Architecture | The ten components of this step are worked out in D310 to D347: 28 get a test, 10 are checked by eye or by simulation | No gap found by the check. The simulation showed that a gift of 2 points alone would let the selfish player win 71 of 100, so 5 points follow when the age begins |
| 23 | Architecture, again | Requirements | R174 to R178 are new. Growing temples: Civilisation and Score; their help against the Minotaur: Minotaur, with a new arrow from Civilisation; real buildings: Page; easier rivals: Rival | No new box. No gap found by the check |
| 23 | Design, again | Architecture | D348 to D357 are new, 34 behaviours changed with the prices, Athena and the rivals | The simulation showed that a grove must give wood and oil. With a choice between them, always building beat always giving 70 to 30 |
| 23 | Implementation | Design | `verify.mjs`: no gap. Two new classes draw the new things: Statue and Welcome. All tests pass. On purpose, a gift brought nothing when the age begins: the test of the gift failed, and it was repaired. By eye in Chromium: four whole games played with the real buttons, for two and four players and against the Owl and the Fox, on a computer, a tablet, a phone and a phone held sideways. Each came to its end without an error, and the welcome came and closed in each. Flaws found by looking and repaired: a far too large card and too small points in the welcome and under Athena, wings of the owl below its body, a chest that covered the pile on a phone, points that covered a name | Simulated games of two, 200 for each pair of styles: 47 to 60 of 100 (one pair 61 in 80 games where players notice every square). Three players, 60 each: 20 to 40, a fair share is 33. The Classical Age comes in 12 of 100 games if nobody gives, in 88 if all give. The Fox won 78 of 100 against the Owl (72 games). A middling player won 68 of 100 against the Owl (160 games) and 50 against the Fox (72 games). The Owl won 99 of 100 against moves by chance. **R171 is just missed:** the extension gives 38 to 44 of 100 points, about 41 on average, instead of at most 40. The student then allowed 45 at Validation. The leader in the middle wins about 70 of 100, as before, but 81 in one series where all give. Not checked: Safari, Firefox, a real iPad; four players only with the first version of the rules |
| 24 | Architecture | Requirements | R180 to R191 are covered by Page, and some also by Controls, Board, Landscape, Rival and Civilisation. No new box and no new arrow. Inside Page two new classes, Maze and PriceList | No gap found by the check |
| 24 | Design | Architecture | The six components are worked out in D360 to D381: 16 get a test, 6 are checked by eye. D54, D149, D154 and D167 changed, and D162 is gone | The check found one gap, a tap on a gold line (D378) that Controls did not answer for, and we added it. The student found an error in a rule of step 13 while playing: a coin could close somebody's land. It is changed in Requirements. Simulated with the new rule: the Owl pays 0.9 coins a game instead of 2.7, and none in 25 of 60 games. The Fox pays 1.2 instead of 2.8, and none in 1 of 12 |
| 24 | Requirements to Design, again | The phase before | R192 to R195 came during the building. D382 to D386 are new, and D212, D220, D249, D255, D265, D344, D360, D367 and D370 changed | No gap found by the check. Simulated, 250 games of each kind: about 1.7 Minotaurs a game, 22 turns with one on the map instead of 16, the first at about card 43. The largest labyrinth of a game has 2.3 cards. The table is in docs/design.md |
| 24 | Implementation | Design | `verify.mjs`: no gap. All 467 tests pass. On purpose, a new Minotaur came although one was still out: the test of D255 failed, and it was repaired. By eye in Chromium: five whole games with the extension, for two, three and four players and against the Owl, on a computer, a tablet, a phone and a phone held sideways. No error, and the page asked no other server for anything. The cards were laid by a program; the tap on the labyrinth and on the chest were real taps | One flaw seen that was there before: with four players and points of two digits, the chest covers the points of one player in the bar. The bars are the next step. Not checked: Safari, Firefox, a real iPad, whole games with the Fox on the screen |
| 25 | Architecture | Requirements | R196 to R218 are covered. One new box, Scourges, for Scylla and Medusa. That makes fourteen boxes with the actor | No gap found by the check |
| 25 | Design | Architecture | The ten components of this step are worked out in D387 to D435 | No gap found by the check. Simulated games changed three things before anybody saw them: a mirror for goods was never bought, so a lake is the mirror; harbours were hardly built, so a lake gives two fish; and more stones for Athena made the last age too rare, so she keeps 6 and 12. While drawing, an error of the finished game was found: after a game of four around the table, a game of three does not start (R218) |
| 25 | Implementation | Design | `verify.mjs`: no gap. All 535 tests pass. On purpose, a place took a second building: the tests of D399, D406 and six others failed, and it was repaired. By eye in Chromium: seven games to the end and one until ten cards before it, with real taps, for two, three and four players and against the Owl and the Fox, on a tablet both ways, a phone and a phone held sideways, and no error. The bars were measured with points of three digits on nine sizes: nothing overlaps. After a game of four a game of three starts. Simulated, 300 games of each pair: every way to play wins 40 to 60 of 100 against every other. A middling player wins 75 of 100 against the Owl and 60 against the Fox (120 games each). That is inside the limits of R177, but the Fox was at about 50 before | Seen and repaired: four plates of three digits did not fit beside the chest, the panel of a phone held sideways fell apart, and the hill of the small temple stood over the edge of its card. When one has all four goods, the picture of the one to keep is small on a map that is far away. Not checked: Safari, Firefox, a real iPad |
| 26 | Architecture | Requirements | R219 is covered by Minotaur and Page. No new box and no new arrow | No gap found by the check |
| 26 | Design | Architecture | Minotaur and Page are worked out in D436 and D437. D258 and D354 changed | No gap found by the check |
| 26 | Implementation | Design `verify.mjs`: no gap. All 541 tests pass. The tests of D436 and D437 failed on the code of step 25 first. The kind of square in the photo was rebuilt in Chromium: closed before, free now, and the squares beside him are still closed. Two whole games in Chromium, 23 turns with him on the map, and no script error. | Simulated, 60 games on the old code: in 7 of them he closed a square further away, 14 squares against 407 beside him. Not checked: Safari, a real iPad |
| 27 | Architecture | Requirements | R220 to R222 are covered by Controls, Page, Civilisation and Scourges. No new box and no new arrow | No gap found by the check |
| 27 | Design | Architecture | The four components are worked out in D438 to D445. D417 changed | No gap found by the check |
| 27 | Implementation | Design | `verify.mjs`: no gap. All 553 tests pass. The tests of D438 to D440, D443 and D444 failed on the code of step 26 first. In WebKit, the engine of Safari, on Linux: before, a tap on the offering was lost over its whole plate with bars around the table, and over 97 of 100 face to face. Now every spot gives, on two sizes, for 2 to 4 players and 3 or 4 goods. Real clicks: 0 of 6 gave before, 6 of 6 now. Three whole games in Chromium without a script error: the sun and its numbers came in each of 17 evenings, and Scylla never took more than she needed | Not checked: a real iPad, a tap with a finger |
| 28 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R223 to R226 and D446 to D453. No new box. Whole games were simulated with the rules of index.html, changed from outside: 200 games for each main number, 70 to 105 for the Owl and the Fox. The new cards are drawn in the mock-up | The six new cards of the second age had no grove at all, although the age needs wood and oil. With 2 wood and new groves alone, the third age came in 94 of 100 games even if nobody gave, so Athena needs more stones. The mock-up shows the new cards and texts, not "Face to face" on an iPad |
| 28 | Implementation | Design | `verify.mjs`: no gap. 13 tests failed first, and all 562 tests pass now. On purpose, a grove gave one wood: the tests of D283, D446 and D453 failed. On purpose, the touch screen was forgotten: the test of D451 failed. Both were repaired. In a browser with the sizes of an iPad (both ways), a phone (both ways) and a laptop: face to face was on only on the iPad, and stayed off after a tap on the checkbox, a turn of the screen and a new game. The welcome to the second age fits on an iPad and an upright phone | The balance is at its limit: always giving beat always building in 63 of 100 of the last 150 simulated games, and in about 61 of all 510. R169 allows 60. With 5 points instead of 6 for a gift it was 52, in 160 games. Against the mixed ways it won 56 and 57. Of two who mix, 84 to 92 of 100 games reached the last age, and 54 to 63 if nobody gave. Not tried in Safari or on a real iPad. On a phone held sideways one must scroll in the welcome to reach the button |
| 29 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R227 to R232 and D454 to D463. No new box | Lavrenti found four of the six points while playing. Medusa never brings a stone, because Athena is finished before she comes: so she is not on the plate |
| 29 | Implementation | Design | `verify.mjs`: no gap, and all 590 tests pass. The tests of D454, D456, the wait of D455, D457, D458 and D459 failed first. Those of D460, D461 and D463 were written together with the code. On purpose, the goods that still fly were counted: the test of D454 failed, and it was repaired. In a browser: 11 turns against the Fox, own numbers after 2.5 seconds, the bar changed after 3.3; points of 188 and 888 on 13 screen sizes for two to four players; the plate, the light and the chests by eye | The 100 points of the Fox ran out of the plate also in Chromium: seen first, then repaired. The good of a treasury could rise from a grove on the same card: repaired. Not checked: Safari, a real iPad, whole games |
| 29 | Implementation, second part | Design | `verify.mjs`: no gap for R233 to R236 and D464 to D472. All 603 tests pass; those of this part were written together with the code. Six tests of the old rule "one deed a turn" were changed with the rule. In a browser: both hints, the star, the plate of each wonder at two sizes, "New game" at three sizes, and the Fox with four deeds in one turn. Simulated, before the rule was changed: 100 games of two and 40 of four for each way to play, with the old and the new rule | More than one deed comes in about 6 of 96 turns. The third age comes as often as before (87 of 100 games, was 88; two who only build: 69, was 60). A middling player beats the Fox in 48 of 100, as before, and the Owl in 78 (was 71; 40 games, so this can be chance). Not tested: Safari, a real iPad |
| 30 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R237 to R242 and D473 to D481. No new box. The mock-up was looked at in Chromium at 1180x820, 820x1180, 844x390 and 390x844, with one real turn against the Fox and the end of a game at 1180x820. Not in Safari | With the plate of the Fox at the top the cards were first 56 pixels wide, not 63 as with the old box. So the plate takes height from the map only when a card would lie below it (D477): now 61. On a phone held sideways a bar would make the cards smaller, so phones keep their panel (D473) |
| 30 | Implementation | Design | `verify.mjs`: no gap. 12 tests for D473 to D481 failed first and pass now, with all others. Two of the new tests were wrong and were corrected: one expected a free square where the plate covers it, one looked for the wrong place in the picture of Athena. D478 was checked by eye. In Chromium the end of a real game was played for about 13 cards against the Fox on six screens (1180x820, 820x1180, 1024x700, 1440x900, 844x390, 390x844): no error, and the bar and the plate never changed their size. The rule of D477 was broken on purpose, and its test failed | Two buildings in one turn lost the points of the first one, because the page remembered only one: now each keeps its own scaffold and points. When a map is so large that it does not fit at 56 pixels a card, a square can lie below the plate until one taps "All", as with every bar. Not tested in Safari or on a real iPad. No code review of this step: the review of the whole game comes next |
| 31 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R243 to R247 and D482 to D489 | No new box on the diagram. Inside Page there are two new classes, Signs and Flights |
| 31 | Implementation | Design | `verify.mjs`: no gap. 635 tests pass, 11 of them in the new file `repairs.test.mjs` | The tests of D483 to D486 failed on the old page code first. D482 failed first only after the stand-in for blocked saving was corrected. D487 to D489 were written after the rules had been cleaned, so they were not seen to fail. Same game as before: 100 whole games in the rules (9,600 turns), and 8 recorded games on the real page in Chromium, are the same before and after, apart from inner numbers of the pictures. The five faults of the review were made to happen again in Chromium: none does. Five turns against the Owl at 1180x820 and on a phone of 390 wide: no error. Broken on purpose: without the line that forgets the kept good, the test of D483 failed; repaired. Not checked: Safari, Firefox, a real iPad. Left as it is: 22 long or branching methods, most of them pictures, and a payment for a card is not undone if a fault comes later in the same turn |
| 32 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R248 to R257 and D490 to D507. The 21 sounds of the mock-up were computed in Chromium and measured: loudness, length and pitch. The plate, the balloon and the heads were drawn with the code of the game, changed from outside | No new box: the class Sounds belongs to Page. Claude cannot hear, so only the student can judge the sounds. Not tried in Safari. The pink heads were a mistake in the style, not in the drawing |
| 32 | Implementation | Design | `verify.mjs`: no gap. 670 tests pass, 34 of them in the new file `sounds.test.mjs` | The new tests failed on the old page first. Played on the real page in Chromium with its own sound at 1180x820, 820x1180 and 390x844, with whole games to the end: no error, each step had its sounds, the cicadas reach their loudness at noon and are silent at night. Chromium showed a fault that the tests had missed: where the sound runs at once after a touch, nothing was heard at all. It got a test that failed, and is repaired. The goats first stood on the border of small mountains; now they stand inside. Broken on purpose: with goats on open mountains the test of D506 fails, and without the coin that of D490; repaired. The file grew by 337 KB to 872 KB (limit R252: 350 KB). An old test of the ages had a wrong bound and failed now and then by chance; corrected. Not checked: how anything sounds in the game, Safari, Firefox, a real iPad |
| 33 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R258 to R266 and D508 to D525. No new box; inside Page a new class, Explainer. The mock-up was tried in Chromium at 1100x800, 1080x810 and 390x800 without an error: a lake laid, four things held, the stadium and the oracle tapped | The stone of Medusa was grey through a CSS filter, and Safari shows none inside a drawing (caniuse.com). So on the iPad her stone probably never looked like stone. Not seen on a real iPad by us |
| 33 | Implementation | Design | `verify.mjs`: no gap. All 709 tests pass, 38 of them new, in `stone.test.mjs`, `explainer.test.mjs` and `wonders.test.mjs`. On purpose, every card was allowed to free everybody: five tests failed, those of D429, D430, D510 and D511 among them, and it was repaired. A program played six whole games in Chromium with 2, 3 and 4 players at 1180x820, 820x1180, 390x844, 844x390 and 1440x900: no error, and no plate left the screen. In WebKit, the engine of Safari: the stone is grey, a finger that stays opens the plate and does not turn the card, and the colours come back. 400 simulated games: Medusa stays 9.9 turns with 2 players and 7.8 with 4, and 79 and 55 of 100 are turned back (R261) | D414 to D434 and D464, D465 have new tests where the rule changed. Before this step no line or arrow was drawn for Circe; one saw only her walk. The dashed line from the lake to Medusa is glitter now, too. Not checked: a real iPad with fingers, and how the sounds go with the race |
| 33 | Requirements to Implementation, repairs after the first game on the iPad | Findings of the student: the plate of Medusa for the nymph, no plate for a treasury, bad sounds late in the game and late sounds at its beginning | R267, R268, D526 to D531; `verify.mjs`: no gap, all 718 tests pass. Sound measured in WebKit on a computer, not on an iPad: a tile was heard 90 ms after the call and is now heard after 6 to 30 ms, because WebKit keeps the silence before an MP3. All 21 sounds play in WebKit and Chromium. The mix of ten sounds at noon reaches 1.05 of the loudest possible for one single number out of 336,000, so clipping is not the cause. The drawing of the map keeps this computer at its limit in version 32 and 33 alike; that it disturbs the sound on the iPad is the likely cause, and not proven. |
| 33 | Requirements to Implementation, new cards and a Medusa that walks on | N85 to N89 | R269 to R274, D532 to D536; `verify.mjs`: no gap, all 720 tests pass. Simulated before it was built, see "Step 33" in `docs/design.md`. On purpose, Medusa forgot where she had been: D426 and D534 failed, and it was repaired. Six whole games in Chromium at five sizes and one map in WebKit with mouse and touch without an error. By eye: the map does not look more diagonal than before. The summary page (D536) was made from version 23:37 by a script: all 22 sounds played on it in Chromium, 96 cards of 74 kinds, looked at with 390 and 1200 pixels. Not tried on an iPad. |
| 34 | Architecture, Design | Requirements, Architecture | `verify.mjs`: no gap for R275 to R277 and D537 to D540. No new box. About 8,400 games were simulated with the rules of index.html. The mock-up, the whole game with the new pile, starts in Chromium at 1180x820 and 390x844 without an error | The swap alone made the third age come in 52 instead of 76 of 100 games, so Athena needs fewer stones (R276). Nothing was tried in Safari |
| 34 | Implementation | Design | `verify.mjs`: no gap. All 722 tests pass; the changed ones failed first. Broken on purpose: with MMRR back in the pile, D537, D538 and D221 failed. Whole games ran in Chromium at 1180x820 and 390x844 without an error. 1,050 games with the finished pile: third age in 77% (two players) and 47% (four), 26 lands finished, 10 holes. A middling player against the Fox wins 51% (56 games; 48% before), against the Owl 74% (220 games; 73% before) | A test showed that no card fitted a corner with mountains and then a lake: LRMR became LRRM. Not tried: Safari, a real iPad |
| 34 | Requirements to Implementation, sounds | N91 | R278 to R280, D541 to D545; `verify.mjs`: no gap. All 732 tests pass; the new ones failed first. Broken on purpose: without the check for a sound that stands still, D541 failed. In Chromium and in WebKitGTK (the engine of Safari on Linux) all 19 recordings are read, the song plays when a game begins, and in Chromium the crickets sing after it, about a ninth as loud as a coin | The cause of the silent iPad is not proved: WebKitGTK does not know silent mode or the lock screen. Only the student's iPad can show it. The seam of the crickets was measured, not heard |
| 35 | The song and the gift: Requirements to Implementation | N93 | R281, R282, D492, D494, D528, D542, D545 to D547; `verify.mjs`: no gap. 6 tests of `sounds.test.mjs` failed first, and all pass now. On purpose, a new piece did not stop the one before it: D545 failed, and it was repaired. In Chromium at 1180x820 and 390x844 the three pieces are read and played without an error, and with -24.4, -23.4 and -24.5 dB they are about as loud as the crowd of a city. Not checked: how it sounds, because Claude cannot hear, and Safari on an iPad |
| 35 | The gift without the harp | N93 | R282, D547: its test failed first, and passes now. The taps are about as loud as a coin (measured, not heard) |
| 35 | The cards, the points and the river: Requirements to Implementation | N92, N94 | R283 to R285, D548 to D552; `verify.mjs`: no gap. The changed tests failed first, and all 743 pass now. On purpose, one city was enough for a balloon: D550 failed, and it was repaired. 600 games of two with the finished file and 600 with the one of step 34, played by programs: 1.13 big moments instead of 0.86, a real choice in 44% of the turns instead of 42%, 6.8 holes instead of 5.2, the third age in 95% instead of 92%. The Minotaur is out for 14 turns instead of 21, because more cards have a temple. 40 whole games in Chromium with boats and balloons gave no error. Not checked: Safari, a real iPad, and whether people feel the difference |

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
| 14 | N16 to N18: silent bars, points on the cards, no + and −, and R91 to R96 | Not reported. The student pressed the card about three minutes after the delivery | "Accept" |
| 15 | N19: a bridge for a coin with a guard, and R97 to R102 | Not reported. The student pressed the card less than a minute after the delivery, so a whole game with bridges may not have been seen yet | "Accept" |
| 16 | N20: a shell in the eye of the moon, and R103 to R107 | Not reported. The student pressed the card less than a minute after the delivery | "Accept" |
| 17 | N21 to N24: three roads end at a market, one land on three sides or from side to side, a balloon over the mountains and into space, and R108 to R117 | Not reported. The student pressed the card the next morning, about nine hours after the delivery | "Accept" |
| 18 | N25: a less diagonal map, and R118 to R120 | Not reported. The student pressed the card about 13 minutes after the delivery | "Accept" |
| 19 | N26 to N29: the sun and Icarus, three days, playing alone against the Owl or the Fox, an icon for the home screen, and R16, R121 to R131 | Not reported. The student pressed the card about two minutes after the delivery, so a whole game against the Fox, and the icon on a real iPad, may not have been seen yet | "Accept" |
| 20 | N30 to N32: the labyrinth, the Minotaur, Circe and the princess, and R132 to R144 | Not reported. The student pressed the card about 17 minutes after the delivery | "Accept" |
| 21 | N33 to N35: clean code, a moon that glides, smaller points, and R145 to R148 | Not reported. The student pressed the card about four minutes after the delivery, so a whole game on the new code may not have been seen yet | "Accept" |
| 22 | N36 and N37: an extension with goods, buildings and trade, and R149 to R159 | Not reported. The student pressed the card about a minute after the delivery, so a whole game with the extension may not have been seen yet | "Accept" |
| 23 | N38 to N43: the three ages, the balance of giving and building, Athena, and R160 to R179 | Not reported. The student pressed the card about six minutes after the delivery, so a whole game with all three ages may not have been seen yet | "Accept" |
| 24 | N44 to N50: Ariadne and the hiding Minotaur, the price list, coins only over meadow, small labyrinths, one Minotaur after the other, and R180 to R195 | Not reported. The student pressed the card about 35 minutes after the delivery | "Accept" |
| 25 | N51 to N56: calm bars in strong colours, a scourge in each age, a calmer map, real places for the theatre and the temple, one upgrade for each place, six short days, and R196 to R218 | Not reported. The student pressed the card about 17 minutes after the delivery | "Accept" |
| 26 | N57: only the squares around the Minotaur, and R219 | Not reported. The student pressed the card about 4 minutes after the delivery | "Accept" |
| 27 | N58 and N59: sure gifts to Athena, the last fish of Scylla, the evening that pays, and R220 to R222 | Not reported. The student pressed the card about 5 minutes after the delivery | "Accept" |
| 28 | N60 and N61: enough wood and oil in the second age, face to face by itself on an iPad, and R223 to R226 | Not reported. The student pressed the card about 19 minutes after the delivery | "Accept" |
| 29 | N62 to N71: the own chest first, points that fit, how to finish Athena, the light, only wonders where one is possible, the treasury, how to calm Medusa and Scylla, clearer wonders, several deeds in a turn, the world falls first, and R227 to R236 | Not reported. The student pressed the card about 9 minutes after the delivery | "Accept" |
| 30 | N72 to N75: the bar for playing alone, blocks of stone, scaffolds with workers, the version in the menu, and R237 to R242 | Not reported. The student pressed the card about 6 minutes after the delivery | "Accept" |
| 31 | N76: the same game on cleaner code, and R243 to R247 | Not reported. The student pressed the card less than a minute after the delivery, so a whole game may not have been played yet | "Accept" |
| 32 | N77 to N80: sounds of Greece, cicadas and an owl, goats, a tidier plate, a balloon over cities, clearer heads, and R248 to R257 | Not reported. The student pressed the card about 10 minutes after the delivery | "Accept" |
| 33 | N81 to N89: Medusa clear to everybody, tiles that explain themselves, moving wonders, bending roads, a Medusa that walks on, a summary page, and R258 to R274 | Not reported. The student played the version before the last changes and named what to repair; the sound in the third age on the iPad was not mentioned again | "Accept" |
| 34 | N90, N91: calmer cards, more use for coins, sound on the iPad, a song at the start, crickets at night, and R275 to R280 | Not reported. The student pressed the card about a minute after the delivery and did not say whether the iPad sounds now | "Accept" |
| 35 | N92 to N94: more big moments, the song, the hammer and chisel for Athena, the river, and R281 to R285 | Not reported. The student pressed the card about 5 minutes after the delivery | "Accept" |
| 36 | Architecture | Requirements | R286 to R288 are covered by Pile, R289 by Civilisation and Page, R290 by Ages. No new box and no new arrow | No gap found by the check |
| 36 | Design | Architecture | Pile, Civilisation, Ages and Page are worked out in D553 to D558: 5 get a test, 1 is checked by eye | No gap found by the check. Simulated, 600 games for two against the cards of step 35: 4.5 finished lands instead of 0.1 share no card with anything else, 25.1 instead of 34.3 lands and 12.4 instead of 19.2 roads stay open, and 26.8 instead of 29.3 lands get finished. 7.0 instead of 6.7 holes have no card. The price: a turn has two good squares in 32 instead of 44 of 100, so the limit on real choice (N92) is not kept, and there are 0.95 instead of 1.17 big moments. The players are programs |
| 36 | Implementation | Design | Pile, Civilisation, Page and Ages do D553 to D558. The changed tests failed first (28 of 748), and all 754 pass now. On purpose, two cities were not enough for a trade road: D556 failed, and it was repaired. By script in Chromium, without an error: a whole game each at 1280x800, 1180x820 and 390x844, and the first cards of a game laid by taps | The new cards of the Archaic Age changed once more: three have a grove (OOLO instead of PPLP), so that wood stays as frequent as in step 28. Not checked: Safari, a real iPad, and the strength of the Fox with more than 24 games |
| 36 | Architecture and Design, after going back | Requirements | R291 to R294 are covered by Page. No new box and no new arrow. Page is worked out in D559 to D565: 6 get a test, 1 is checked by eye | No gap found by the check. In the mock-up, by script in Chromium: a real game in which the temple is laid, Circe comes, and later she finds him. Then three whole games: the scenes opened by themselves at every coming and turning back, without an error |
| 36 | Implementation, after going back | Design | Page does D559 to D565, with one new class, Scene. The 12 new tests failed first, and all 766 pass now. On purpose, the whole scene came every time: two tests of D561 failed, and it was repaired. By script in Chromium, without an error: a temple laid by two clicks at the size of a computer, a tablet and a phone, the scene seen, and the pile answered while it played; then a whole game each. D559 was seen by eye, with the road from all four sides | Not tested: Safari and a real iPad. Claude checked its own code, which finds less |
| 36 | Architecture and Design, after playing version 36 | Requirements | R295 to R301 are covered by Minotaur, Civilisation, Pile, Scourges, Game and Page. One new arrow: the Minotaur tells the Civilisation where nobody builds. D566 to D577 | No gap found by the check. Simulated, about 450 games with two players: the Minotaur stays 8 turns a visit instead of 18.6; Scylla stays 22 turns instead of 5.5, and in 5 of 100 games she is never full; Medusa comes in 80 instead of 89 of 100. The players are programs |
| 36 | Implementation, after playing version 36 | Design | D566 to D577 are built. All tests pass. On purpose, a player could give Scylla two fish in a turn: 4 tests failed, and it was repaired. By script in Chromium, without an error: whole games at the size of a computer, a tablet, a phone, and with four players. By eye: the scenes with their new texts, the plates, the rules, the count above a waiting temple, five fish below Scylla, and the hammer beside a wonder | Not tested: Safari and a real iPad. Whether children understand every sentence, only playing shows. Claude checked its own code, which finds less |
| 37 | Architecture and Design | Requirements | R302 to R306 are covered by Scourges, Civilisation, Score, Game, Rival and Page. No new box and no new arrow. D578 to D590: all but D586 get a test. No new class | No gap found by the check. Simulated: see "A hungry evening" in the numbers. The players are programs. In the mock-up, by script in Chromium, without an error: the evening at the size of a computer, a tablet with two and four players, and a phone upright and sideways |
| 37 | Implementation | Design | Scourges, Civilisation, Score, Game, Rival and Page do D578 to D590. 19 new tests and two changed ones: all but the ones that say what stays as it was failed first, and all 800 pass now. On purpose, a fish did not count for the day: 6 tests failed, and it was repaired. By script in Chromium, without an error: whole games with 2, 3 and 4 players and against the Fox, with taps on the sign and the button; the sign, the words, the puff and the evening at 13 sizes, from a phone to a computer. D586 was seen by eye | Not tested: Safari and a real iPad. No code review |
| 37 | Implementation, the pictures of the creatures | Design | Shown first in the game against the Owl and the Fox, by script in Chromium: the picture of the Minotaur was cut off when the rival laid its card, once after 0.1 seconds. Now it stays 12 seconds, or until the (x), and the rival begins after that. Seven new or changed tests. On purpose, a card ended the picture again: the tests of D594 and D595 failed, and it was repaired. All 806 tests pass | The words and the place of the (x) were seen on a tablet and a phone in Chromium. Not tested: Safari and a real iPad |
| 37 | Implementation, the bar and the pile | Design | D591 to D593 and D600 to D603 are in the game. Seven new tests failed first and pass now, one changed. On purpose, a card turned over every time: the test of D603 failed, and it was repaired. All 813 tests pass. By script in Chromium, without an error: whole games with 2, 3 and 4 players and against the Fox, 13 sizes from a phone to a computer, and points of three digits for everybody. D593 was seen by eye | Not tested: Safari and a real iPad. No code review |
| 37 | Implementation, a stone for Athena | Design | D604 to D607 are in the game. Nine new tests; eight failed first, and all pass now. On purpose, the stone never landed: the test of D607 failed, and it was repaired. All 822 tests pass. By script in Chromium, without an error: a whole game against the Fox and one against the Owl with 26 stones that all landed, and the flight on an iPad size and on a phone, upright and sideways. Not checked: Safari and a real iPad. | |
| 37 | Code review, and its repairs | Design | Claude reviewed its own change: five findings, 1 to 4 repaired (D607 to D610). Six new tests failed first and pass now. On purpose, the evening did not wait: two tests of D609 failed, and it was repaired. All 828 tests pass. By script in Chromium, without an error: on an iPad size and a phone, the 5 points, the sun and the points of the day come after the picture has closed, also when the next card was laid during it; whole games against the Fox and the Owl. Not checked: Safari and a real iPad. |
| 38 | Architecture, Design | Requirements | R314 to R321 are covered by Pile, Page, Controls and Civilisation. No new box and no new arrow. D611 to D627: all get a test | No gap found by the check. Tried in the mock-up by script in Chromium, without an error: two and four players on an iPad, a small tablet and a phone, upright and sideways, and against the Fox. The totals were right after every evening. Not checked: Safari, a real iPad, and how the sounds sound, because Claude cannot hear |
| 38 | Implementation | Design | `verify.mjs`: no gap. All 857 tests pass, 24 of them new in `payday.test.mjs`; 23 of these failed on version 37 first. On purpose, a total did not wait for the number of the evening: the test of D619 failed, and it was repaired. A program played six whole games in Chromium, with 2, 3 and 4 players, against the Fox and the Owl, on a computer, three sizes of tablet, and a phone upright and sideways: no error, every number stood inside its plate and was right, and the totals were right after each evening it checked. A finger closed the picture of Medusa on a tablet and a phone | Simulated, 240 games of two: who always gives to Athena wins 61 of 100 against who always builds, because the points stay the same and are only shown better. Not checked: Safari, a real iPad, and how the sounds sound |
| 39 | Architecture, Design | Requirements | R322 and R323 are covered by Rival. No new box and no new arrow. D628 to D630: all get a test | No gap found by the check |
| 39 | Implementation | Design | `verify.mjs`: no gap. All 865 tests pass, 4 of them new in `rival.test.mjs`; these failed on version 38 first. On purpose, the Fox counted the points of the player fully again: the two tests of D628 failed, and it was repaired. The finished Fox plays the same simulated games, card for card, as the one that was measured in Design. A program played the first turns against it in Chromium, at the size of a tablet, a phone and a computer, without an error | A middling player wins 37 of 100 against it with Civilisation and 32 without. That is as many as against version 38 (35 and 35), but fewer than the 40 of R177, and without Civilisation a little under the 35 of R323, within the error. Not checked: Safari, a real iPad, and whether people find it more fun |
| 40 | Architecture, Design | Requirements | R324 is covered by Page, R325 by Civilisation and Page. No new box and no new arrow. D631 to D634 get a test, D635 is checked by eye | No gap found by the check |
| 40 | Implementation | Design | `verify.mjs`: no gap. All 881 tests pass, 12 of them new; those for the bug and for the minus failed first. On purpose, a road forgot that its theatre is stone: the test of D632 failed, and it was repaired. In Chromium, evenings with Medusa and with Scylla on nine screens, for the Fox, two and four players: no number leaves its plate, and no error | Not checked: Safari and a real iPad. The test of D618 was changed, because the 2 points of Scylla now stand in the number |
| 41 | Architecture, Design | Requirements | R326 is covered by Page. No new box and no new arrow. D636 and D637 get a test | No gap found by the check |
| 41 | Implementation | Design | `verify.mjs`: no gap. The cause: the landing of the stone asked for a sound called "tile", which is only the name of a recording, so nothing was heard since step 37. Two new tests failed on that first, and all 886 pass now. In Chromium a building was played twice: the taps begin when the stone lands, 4.3 seconds after the building, and with the last stone the song of the new age begins 1.3 seconds later | Not checked: Safari, a real iPad, and how it sounds to a person |
| 42 | Architecture, Design | Requirements | R327 and R328 are covered by Page. No new box and no new arrow. D640 to D645 get a test | No gap found by the check. In the mock-up, by script in Chromium at the size of a tablet and a phone: the number is explained as 3, 2 and 1, she comes after the third card, and two stones are built in one after the other |
| 42 | Implementation | Design | Page does D640 to D645. All 896 tests pass. The code was written for the mock-up before its tests, so the new tests were not seen to fail first. On purpose, a finger on the number was not noticed: D643 failed, and it was repaired. By script in Chromium, without an error: a real building sends its stone, the stone that finishes Athena opens the new age after it has landed, and a new game forgets the stones | Not checked: Safari and a real iPad |
| 42 | Implementation, the sound of the grove | Design | D646 is in the game. Its test failed first and passes now. All 897 tests pass | Nobody but the student has heard it. Not checked: Safari and a real iPad |
| 43 | Architecture, Design | Requirements | R330 to R334 are covered by Controls, Game, Pile, Civilisation, Ages and Rival. No new box and no new arrow. D647 to D653 get a test | No gap found by the check. The mock-up holds a trial of the code. index.html is not changed. |
| 43 | Implementation | Design | Controls, Game, Pile, Civilisation, Ages and Rival do D647 to D653. The 8 new tests failed first and pass now; all 910 tests pass. On purpose, the rivals stopped minding the holes that nobody can fill: the test of D652 failed, and it was repaired. In Chromium with touch: the choice fits at five sizes, a long game starts, the Fox answers, no error | Six older tests of the sky used a made-up game without a length, and now name six days. With 139 cards the picture moves 48 times a second here, with 91 cards 60 times. On the smallest sideways phone "Who plays?" scrolls by 20 pixels. Not checked: Safari, a real iPad, and a whole long game played by a person |
| 44 | Architecture, Design | Requirements | R335 and R336 are covered by Page. No new box and no new arrow. D654 to D656 get a test | No gap found by the check. In the mock-up, by script in Chromium at four sizes from a phone to a computer: five to eight rounds against the Owl, and the cards kept their size after every card. 3000 random places on each of six sizes: the new card was always whole and never below the plate. index.html is not changed. Not checked: Safari and a real iPad |
| 44 | Implementation | Design | `verify.mjs`: no gap. Page does D654 to D656. 8 new tests in `zoom.test.mjs`: 6 failed first, the other 2 say what stays as it was; all 922 tests pass. On purpose, a card of a game alone did not move the map: 4 tests failed, and it was repaired. In Chromium, six rounds by taps and clicks against the Owl at the size of a tablet, a phone upright and sideways, and a computer: the size stayed as set after every card, every card of the Owl could be seen, no error | Not checked: Safari and a real iPad. The end of a whole game was checked by test only |
| 45 | Architecture, Design | Requirements | R337 to R345 are covered by Controls, Page, Game, Pile, Board, Landscape, Score, Civilisation, Minotaur and the new box Wrath. D657 to D677: four are checked by eye, the others get a test | No gap found by the check. The mock-up holds a trial of the code. A script checked the rules on small maps, and 25 whole games ended with an empty pile. In Chromium: each of the four gods, and real turns with a catastrophe against the Fox, with two and with three players, without an error. Not checked: Safari, a real iPad, a whole game in the browser, and how the sounds sound |
| 45 | Implementation | Design | `verify.mjs`: no gap. Wrath is a new class in the rules. All 21 new tests in `mayhem.test.mjs` failed first, against version 44; all 946 tests pass now. On purpose, a land that was closed again paid all its cards: the tests of D667 and D668 failed, and it was repaired. In Chromium, by script: one whole game of Mayhem with Civilisation and less motion (192 cards, 12 catastrophes, 156 cards on the map at the end), and turns with the scenes against the Fox on a tablet and for two on a phone; no error, and nobody could lay a card while the tiles fell. The switch, the plate and the rules were looked at in both sizes | The recordings are 768 KB as text, so the limit in R252 went from 650 to 800. The file is 1.5 MB. Not checked: Safari and a real iPad, how the sounds sound, a whole game against the Owl or the Fox, and how long a game takes with people. The Owl and the Fox do not know the habits of the gods |
| 45 | Implementation, a repair | D665, R341 | Found while looking into a photo of the student: where a god broke the road card that led to a ferryman, a bridge or a balloon, the game asked for a meadow, not for a road. So the road could not be repaired, and a meadow closed it. A new test failed first. `landOn` now gives a road on both sides of a crossing, and all 947 tests pass | The student had not reported this fault |
| 45 | Requirements to Implementation, one coin joins two roads | N15, N19, N134 | R346, D679 to D681; `verify.mjs`: no gap. No new box. Of 6 new tests 4 failed first; the other 2 say what a coin still does not do. All 953 tests pass. On purpose, the two roads did not have to face each other: D679 failed, and it was repaired. In Chromium the hole of the photo was closed by taps, on a tablet and a phone. 150 simulated games of two Owls for each kind: the chance comes in 2.4 turns of a normal game and 20.5 of Mayhem, and the points per player change by -0.4% and +0.6% | The Owls used it less than once in a game, so people may use it more. Not checked: Safari, a real iPad, the Fox, and three or four players |
| 46 | Architecture, Design | Requirements | R347 to R358 are covered by Civilisation, Ages, Scourges, Pile, Card, Score, Game, Rival and Page. D682 to D699 and D701 to D705: two are checked by eye, the others get a test | `verify.mjs`: no gap. No new box. The mock-up holds a trial of the code. In Chromium each new scene was looked at on a tablet (both ways) and a phone (both ways), and three whole games of Mayhem of up to 184 of 192 cards ran by script without an error on the page. One error came up in an earlier run: when the gods broke every tile of a land, the page still asked for one of its cards. That was in version 45 too, and the trial has a repair. The old tests ran against the new rules only in Implementation. Not tested in Safari or on a real iPad, and the sounds were not heard |
| 46 | Implementation | Design | `verify.mjs`: no gap. Of 26 new tests in `hellenistic.test.mjs` 25 failed first, against version 45; all 981 tests pass now. Older tests that name the number of ages, stones or wonders were changed with the rules. On purpose, the last pull did not put Talos to sleep: the tests of D693 and D704 failed, and it was repaired. In Chromium with the finished file, by script: whole normal games of two on a tablet and three on an upright tablet, and 186 of 192 cards of Mayhem, all in the fourth age and without an error. A card was laid at the heel of Talos by taps on a touch page, and it gave the 2 points. Simulated with two Owls: 96 of 100 normal games reach the fourth age, when about 80% of the cards are laid; with three players 73, with four 56 | Talos was stopped in 39 of 100 of these games and the Colossus was finished in 51. The Owl always sees his heel, but it lays a card there only when no other move brings more points. If people do no better, he is too strong. Not checked: Safari, a real iPad, the sounds by ear, games with the Fox in the last age, how long a game takes with people |
| 47 | Architecture, Design | Requirements | R359 to R361 are covered by Page and Game. No new box and no new arrow. D706 to D712 get a test | `verify.mjs`: no gap. The mock-up holds a trial of the code. In Chromium, for two and four players on a tablet and two on a phone: the pictures, the welcome, the sun, the plate of a god and the building signs had the angle of the right seat. Not checked: Safari, a real iPad, three players in a browser |
| 47 | Implementation, with R362, R363 | Design | D706 to D715, D660, D661 | `verify.mjs` for all three phases: no gap. 1000 tests pass. On purpose, the bridge came back over a temple: D713 and D714 failed. An earthquake of 5 cards: D660 failed. Both repaired. In Chromium: people wait for the balloon and ride over a small and a great temple, and an earthquake and a tsunami of 3 cards show their picture and plate. 24 games of Mayhem with two Owls, before and after: 14 catastrophes each, 38 broken cards became 32, lost buildings 4.8 became 3.5. The code was not reviewed. Not checked: Safari, a real iPad, three players in a browser |
| 47 | Validation | Requirements and needs | N139 to N141, R359 to R363 | Accepted by card, about a minute after delivery. The student said nothing about single requirements or needs |
| 48 | Architecture, Design | Requirements | R364 to R368 are covered by Page, Controls and Civilisation. No new box and no new arrow. D716 to D725 get a test | `verify.mjs`: no gap. The mock-up holds a trial of the code. In Chromium the sounds began with their pictures: cannon 0.34, splat 1.91, wings 0.38, whistle 6.13 and splash 7.51 seconds after the tap. Six quick taps on each monster: one noise after the other. The name of each age stands on one line at 1180 and at 360 pixels. The sounds were measured, not heard: Claude cannot hear. Not checked: Safari, a real iPad |
| 48 | Implementation, with R369 | Design | D716 to D728 | `verify.mjs` for all three phases: no gap. 1023 tests pass; the new ones failed first. On purpose, a tap did not wait for the end of the noise: two tests of D722 failed, and it was repaired. In Chromium: every button of the mock-up with its sounds, whole games with two, three and four players and one of Mayhem without an error, and Talos who wades from an island. 120 games of Mayhem with two Owls, before and after: Talos was caught on a small piece for up to 52 cards, now for 1. The Minotaur (up to 23 cards), Medusa (up to 18) and Circe (up to 5) always came back by themselves; a princess can stay on an island. The recordings are 885 KB, not 800. An older test, D694 of the Owl, fails by chance about once in 40 runs, also in version 47; not repaired. The code was not reviewed. Not checked: how it sounds, Safari, a real iPad |
| 48 | Validation | Requirements and needs | N142 to N146, R364 to R369 | Accepted by card, shortly after delivery. The student said nothing about single requirements or needs, nor about how the sounds are |
| 49 | Architecture, Design | Requirements | R370 to R375, R385 and R386 are covered by Civilisation, Ages, Score, Pile, Rival, Controls and Page. No new box and no new arrow. D729 to D741 and D760 to D763: D739 is checked by eye, the others get a test | `verify.mjs`: no gap. The mock-up holds a trial of the code, in Chromium on five screens |
| 49 | Implementation | Design | D729 to D741, D760 to D763 | `verify.mjs` for all three phases: no gap. 1047 tests pass; the new ones failed first, and 24 older tests that name numbers of cards or goods were changed with the rules. On purpose, bronze brought no points more: six tests failed, and it was repaired. In Chromium, by script: whole games for two, three and four players, a long one and Mayhem, without an error; the chest with six things in every bar on 15 screens. Not checked: Safari, a real iPad, the sounds by ear |
| 49 | Validation | Requirements and needs | N147, N152, R370 to R375, R385, R386 | Accepted by card, seconds after delivery, so a whole game was probably not played yet. The student said nothing about single requirements or needs |
| 36 | N95 to N104: structures that stand alone, the scenes, the waiting temple, Scylla, temples by age, easy texts, and R286 to R301 | Not reported one by one. The student pressed the card about 2 minutes after the last delivery | "Accept" |
| 37 | N105 to N112: hungry evenings, the sign at the plates, longer pictures, lighter bars, the pile, a stone for Athena, and R302 to R313 | Not reported one by one. The student pressed the card about 4 minutes after the last delivery | "Accept" |
| 38 | N113 to N120: holes, the gift to Athena, closing a picture, what pays in the evening, the sound of Scylla eating, the princess, the stars, and R314 to R321 | Not reported. The student pressed the card less than a minute after the delivery, so a whole game may not have been played yet | "Accept version 38", by card |
| 39 | N121: the Fox builds instead of blocking, and R322, R323 | Not reported one by one. The student pressed the card about 28 minutes after the delivery | "Accept version 39", by card |
| 40 | N122 and N123: the coin in the right bar, what a monster takes in the evening, and R324, R325 | Not reported one by one. The student pressed the card about 2 minutes after the delivery, so a whole game may not have been played yet | "Accept version 40", by card |
| 41 | N124: one hears the stone of a building land in Athena, and R326 | Not reported one by one. The student pressed the card the next morning | "Accept version 41", by card |
| 42 | N125, N126 and N127: the number explained, the stone lifted into Athena, the softer cicadas, and R327 to R329 | Not reported one by one. The student pressed the card about a minute after the delivery, so a whole game may not have been played yet | "Accept version 42", by card |
| 43 | N128 and N129: a long game alone, rivals that care for the map, and R330 to R334 | Not reported one by one. The student pressed the card about 2 minutes after the delivery, so a whole long game was not played yet | "Accept version 43", by card |
| 44 | N130: one is in control of the zoom, and R335, R336 | Not reported one by one. The student pressed the card about two hours after the delivery | "Accept version 44", by card |
| 45 | N131 to N134: Mayhem and its four gods, and R337 to R346 | Not reported one by one. The student played Mayhem (photo, 14:31) and pressed the card about two minutes after the last change | "Accept version 45", by card |
| 46 | N135 to N138: a fourth age in every game, and R347 to R358 | Not reported one by one. The student pressed the card about 70 minutes after the delivery, and had noticed one thing outside this step: the popup of the Minotaur does not face the player who laid the card | "Accept version 46", by card |
| 50 | N148 to N151: War and its catapults, and R376 to R384 | Not reported one by one. The student pressed the card about a minute after the delivery, so a whole game may not have been played yet | "Accept version 50", by card |
| 51 | N153 to N156: the newest version, the hammer, the catapult and its popup, and R387 to R394 | Not reported one by one. The student pressed the card about two minutes after the delivery. The button on a real iPad can only show itself with version 52 | "Accept version 51", by card |
| 53 | N157: an optimised game, as smooth as before, and R395 to R398 | Not reported one by one. The student pressed the card about six minutes after the delivery. Warmth and battery of the iPad are not reported yet | "Accept version 53", by card |
| 54 | N158 to N164: lit lands, "tiles", monsters after the welcome, goods at the start, fewer cities, symbols, and R399 to R413 | Not reported one by one. The student pressed the card less than two minutes after the delivery, so a whole game may not have been played yet. Not reported yet: whether a lit land stays smooth on the iPad | "Accept version 54", by card |

## Step 51, version 51

- `node tests/verify.mjs` finds no gap for step 51 in any phase. 1098 tests pass, 20 of them new.
- In Chromium, with a website that lets the browser keep its copy for a year (notes/step-51/website.cjs): the old copy opened and offered the new version, one tap loaded it, and a new start from the same address had it too. Coming back to the game offers it as well. A game that was started while the file loaded went on. Without internet the game played on.
- Hammers in 48 crowded maps on four screen sizes: no two signs lie on each other just after they are drawn. After a zoom they can touch until the next card.
- Not checked: Safari, the icon on a real iPad, and the second way of loading (D768) outside the tests. No code review.

## Step 53, version 53

- `node tests/verify.mjs` finds no gap in any phase. 11 new tests in `optimised.test.mjs`; 10 failed first on version 51. The eleventh guards the picture rate, which was right before and stays. Broken on purpose: with fewer pictures a second, D530, D786 and D787 failed.
- **Work, measured** in the same simulated game with nobody touching it. No graphics chip was there, so the processor painted everything. "Late" is a map of 86 cards, "near" the same map enlarged, "start" 4 cards.

| | Version 51 | Version 52 | Version 53 |
|---|---|---|---|
| Engine of Safari (WebKitGTK), late: work for one picture | 440 ms | 188 ms | 137 ms |
| The same, near | 343 ms | 205 ms | 105 ms |
| The same, start | 126 ms | 159 ms | 81 ms |
| The same, late: pictures a second that this slow computer managed | 6 | 14 | 18 |
| Chromium, late: work in one second | 2133 ms | 964 ms | 1178 ms |
| Chromium, near | 1339 ms | 658 ms | 779 ms |
| Chromium, start | 734 ms | 348 ms | 410 ms |

In Chromium, version 52 does a little less in a second because it shows half as many pictures. For each picture version 53 does less.

- **Where it went:** in version 51 the browser painted the cards again for every step of a person, and small things outside the map (the flame of the statue, the light around the pile) made it do so twice as often.
- **The same look:** the same late game, standing still, in 51 and 53: at most 58 of 967,600 pixels are clearly different, all at the edges of a bar. This comparison found a mistake during the work: the waterfalls stood still. It is repaired and has a test.
- **The same answers:** taps and long touches on all seven lands say the same in both versions. Long parts of three games in Chromium (alone against the Owl, alone against the Fox in Mayhem on a phone, two people in Mayhem on a tablet) ran without an error, with tiles that fell.
- A scene that was open while one looked at another app was gone in version 51. In 53 it goes on.
- Not checked: a real iPad, its battery and its warmth. No code review by somebody else.

## Step 54, version 54

- `node tests/verify.mjs` finds no gap in any phase. 24 new tests in `light.test.mjs` and `order.test.mjs`. Of the first 22, 21 failed on version 53; the other one guards what was right before. The two about symbols in all popups were written after the change.
- **The fault that the student saw** was shown in version 53 with a real browser: Scylla, Medusa and Talos stood on the map, with smoke and sound, before "Enter the age", in 9 of 9 cases (gift, building, last tile). In version 54 in none of 9. Broken on purpose: without the waiting, all six tests of D799 and D800 failed.
- **A fault found by a test:** a gift that opened an age was paid after the age had begun. It is paid first now (D487).
- **Goods at the start and fewer cities**, simulated with the Owl on all seats: games in which nobody builds anything in the first half fell from 24% to 12% with two players, from 63% to 23% with three, and from 80% to 41% with four. In War 5.5 buildings instead of 4.3, as many shots (5.0), 3.1 catapults instead of 3.8, 3.9 trade roads instead of 4.8.
- Three long pieces of games in Chromium (the Owl on an iPad sideways, two people in Mayhem on an iPad upright, the Fox in Mayhem on a phone) ran without an error. With the symbols in all popups, "How to play", two welcomes, Scylla's scene, and the plates of Scylla and a catapult were looked at on a phone size.
- In the engine of Safari without a graphics chip the map makes 13.4 to 14 pictures a second while a land is lit, and 15.6 to 15.8 without. This was measured on the mock-up.
- Not checked: a real iPad, and the final file in the engine of Safari. No code review.

## Step 55, the Last Battle: the proposal

| Phase | Checked with | Result |
|---|---|---|
| Requirements | `verify.mjs requirements 55` | 7 needs, 13 requirements, no gap |
| Architecture | `verify.mjs architecture 55` | One new box, Persians. No gap |
| Design | `verify.mjs design 55` | D806 to D830, no gap |
| Mock-up | Played by a script from the sails to the crown: alone on a tablet and a phone, two players on a tall tablet, four on a tablet, and the short game on a phone | It came to the crown each time, without an error on the page. Once the Persians won, by one ship |
| Version 54 | `node --test` | index.html is unchanged, all 1,141 tests pass |

Not checked: a real iPad, Safari, the sounds by ear (the battle uses sounds of the game that exist), and how it is for people. The rules in the mock-up are the real ones, but they have no tests yet. Some tests of version 54 do not pass with them, for example those that say "big from five".

## Step 55, version 55

- `node tests/verify.mjs` finds no gap in any phase, and all 1,199 tests pass. 42 of the first 43 new tests failed on version 54. The other one guards what was right before.
- **Two old tests ran without an end** (whole games in `ages.test.mjs` and `prices.test.mjs`): they did not know the last round. They play it now, and the price list agrees with the rules there too.
- **Broken on purpose:** packs were allowed to sail back. The first form of the test did not see it, because it laid its new tile on a tile. The test was repaired, saw the fault, and the code was put right again.
- **The fleet that sailed away:** measured ten times a second in four games to the end (tablet, tall tablet, phone, low phone). No pack went away from the shore, none grew, none was hidden below a tile.
- **Played by a script to the crown**, without an error on the page: alone and with four on a tablet, short on a phone, two in War on a low phone, two in Mayhem with War on a tablet, four in Mayhem on a tall tablet, three with less motion on a phone. In each the group won. Then "New game" opened "Who plays?".
- **The Fox against the Owl**, 240 games each with the same seeds: the Fox wins 59% (version 54: 60%), and by 10 points instead of 13.
- **Smoothness:** work for one second of a late game in Chromium, four games: 763 ms in the mean (version 54: 710). The games are not the same, because the rules changed, and single runs differ by as much. The oars were made cheaper on the way. During the battle this computer without a graphics chip showed 46 pictures a second, and 59 on the map with the fleet.
- **The plate of the last turn** was looked at in six sizes, with all five goods, with none, and turned round.
- Not checked: a real iPad, Safari, and the sounds by ear (the battle uses sounds of the game that exist). No code review.
- **Validation:** the student accepted version 55 by card, about an hour after it was delivered (27 Dec, 22:58), without naming a "Fails if" or "Not met if".

## Step 56, upgrades and balance: the proposal

| Phase | Checked with | Result |
|---|---|---|
| Requirements | `verify.mjs requirements 56` | 6 needs, 12 requirements, no gap |
| Architecture | `verify.mjs architecture 56` | No new box, no gap |
| Design | `verify.mjs design 56` | D834 to D856, no gap |
| Balance | simulated games | Tables in docs/design.md, step 56 |
| Mock-up | Its buttons in Chromium on a tablet and a phone | No error on the page. By script: an upgrade costs its goods and gives no points at once, the evening pays 3 more, a second gift in a turn is refused, a hit ends the building, the finished Colossus takes nothing, and the statue, three monsters and all five kinds of buildings answer a poke |
| "The Colossus stands!" in version 55 | Finished by a gift, a building, the Fox, and with less motion | The popup came each time. The student meant the missing plate |

This was the state of the proposal. The student did not look at it again, and asked to build it with all feedback.

## Step 56, version 56

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design, after going back | Phase before | `verify.mjs`: no gap for N172 to N179, R427 to R442, D834 to D864 |
| Implementation | Design | `verify.mjs`: no gap. 34 new tests in `upgrades.test.mjs`. The first 23 were run against version 55, and 22 failed. The one that passed says something that did not change. The 76 older tests that broke said old numbers or old rules, or used stand-ins for the page without the new parts. All 1,237 tests pass now |
| Broken on purpose | D844 | A tile belonged only to whoever laid it: the test "what stands on a tile decides whose it is" failed. Repaired |
| Last tiles of games by script in Chromium | R427 to R442 | 16 games to the last popup, by clicks where a player clicks: 1180x820, 820x1180, 844x390 and 390x844, two to four players, normal, long, Mayhem, War, less motion, against the Owl and the Fox. Upgrades, shots, gifts and pokes happened. No error on the page |
| Pokes | R436 | By script: every kind of thing was poked. Each had its sound and its plate, and moved unless it is a wonder, which has its own answer |
| Balance | R432, R433, R437, R439 | Tables in docs/design.md, step 56 |

Not checked: a real iPad, Safari, the sounds by ear, whether people play like the programs. No code review.

**Validation:** the student accepted version 56 by card, about eight hours after it was delivered (28 Dec, 08:22), without naming a "Fails if" or "Not met if". Not reported yet: the choices that Claude made in the night, whether a held land stays smooth on the iPad, and whether the icon offered version 56 by itself.

## Step 57, version 57

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N181 to N185, R455 to R462, D886 to D901 |
| Implementation | Design | `verify.mjs`: no gap. 19 new tests in `prizes.test.mjs`. The tests were written after the code this time, because the step began as a mock-up. Tests in 13 older files said old numbers, old words or an old order, or used stand-ins without the new parts, and were changed. All 1,261 tests pass |
| Broken on purpose | D886 | The plates counted the points at once: "points that still fly are not in the total" failed. Repaired |
| Moments by script in Chromium | R455, R457 | Athena and the Colossus finished by a gift, and the Minotaur, Scylla, Medusa and Talos defeated: each time the plate showed the old total until the points landed, then the new one, and the welcome opened after that. Two of them also with less motion |
| Last tiles of whole games by script | All | Four players, three in Mayhem with War, against the Fox on a phone in a long game, against the Owl with less motion: all four reached the last popup, with no error on the page |
| Pokes by script | R458 to R460 | Boar, mountains, elephant, Athena and the Colossus called for the right sound |
| Coin and points | R461 | Measured with 13 sizes of screen, one to four players, points of one to four digits. Table in docs/design.md, step 57 |
| Corners | R462 | 600 long games and 400 of Mayhem for each row. Table in docs/design.md, step 57 |

Not checked: the sounds by ear (only their loudness was measured), a real iPad, Safari. No code review.

**Validation:** the student accepted version 57 by card, about two minutes after it was delivered (28 Dec, 09:16), without naming a "Fails if" or "Not met if". Not reported yet: the choices that Claude made, how the recordings sound, whether a held land stays smooth on the iPad, and whether the icon offered version 57 by itself.

## Step 58, version 58

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N186 to N188, R463 to R468, D902 to D914 |
| Implementation | Design | `verify.mjs`: no gap. The test of the goods (D902) failed first. 14 new tests in `music.test.mjs`, written after the code, because the rules of the music came from the page to listen to. Older tests with the old number of recordings, the bell, or stand-ins without the new parts were changed. All tests pass |
| An old test that failed by chance | D470 | It failed about once in 20 runs, also in version 57: a tile of a new age sometimes fits only when it is turned. The test turns it now, and passed 60 times |
| Broken on purpose | D910, D907, D902 | Music that is not hushed, the same mood twice, and the small plate for four kinds: each time the right test failed. Repaired |
| Music in a real game, by script in Chromium | R463, R465, R467 | With shorter waits: music after the song, silent when out of sight and when switched off, back afterwards, no error on the page |
| The fleet, by script in Chromium | R466 | Music silent with the tile, strings 3.1 seconds later, sails, plate and popup about 1.4 seconds after them, and no music after that |
| Plate of a gift | R468 | Four and five kinds, Athena and the Colossus, one to four players, a phone upright and sideways: no overlap, and a tap reaches every good |
| Menu | R465 | It fits on 390x700, 844x390, 667x375 and 640x360. Before, it was cut off on a phone held sideways, also in version 57 |

The student heard the three moods, the loudness and the strings on the page to listen to: "all the sounds are perfect", "the fleet sound is great too". Not checked: how the music feels in a whole game, a real iPad with this version, Safari. No code review.

**Validation:** the student accepted version 58 by card, about six minutes after it was delivered (28 Dec, 09:43), without naming a "Fails if" or "Not met if". Not reported yet: whether the music is still pleasant after 20 minutes, and whether the game stays smooth on the iPad while it plays.

## Step 59, version 59

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N189, R469, D915 to D918. No new box and no new arrow |
| Implementation | Design | `verify.mjs`: no gap. 5 new tests in `kept-back.test.mjs`. Four failed before the code was there; the one for the missing 1 passed already, because that sum was right before. One test of step 40 was changed, because the evening now also gives the place. All 1290 tests pass |
| Broken on purpose | D915 | The missing points were counted wrongly: the tests of D915 and D632 failed. Repaired |
| In Chromium | R469 | Medusa on a tablet, a phone and with four players (10 numbers), and Scylla on a tablet: no number covers another, and for each player they add up to what was kept back. They stay when the next tile comes, also with less motion. No error on the page |

Not checked: a real iPad, Safari, and Talos on the screen, who uses the same sign. No code review.

**Validation:** the student accepted version 59 by card, about four minutes after it was delivered (28 Dec, 09:56), without naming a "Fails if" or "Not met if". Not reported: whether they saw an evening with a monster.

## Step 60, version 60

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N190, R470 to R479, D919 to D933. One new box: Eris |
| Implementation | Design | `verify.mjs`: no gap. 24 new tests in `eris.test.mjs`, which failed first. One stand-in of an older test was changed. All 1317 tests pass |
| Broken on purpose | D924 | Eris stole more points than the leader had: the test of D924 failed. Repaired |
| Simulated games, 60 to 80 of each kind, played by programs | N190 | When people take the apples that they can take, Eris is first in 18 to 30% of the games, and in 26 to 36% in Mayhem. When they take only half of them, in 32 to 51%. The fleet is stopped in 75 to 86% of the games |
| In Chromium | R470 to R479 | Two and three people with Eris on a tablet, a phone upright and sideways, with all switches, with less motion, a theft, the last turn, and both ends: no error on the page |
| Her turn, measured | R477 | 1.2 to 1.7 seconds, and 2.9 to 3.9 seconds when she builds |

Found on the way: a computer as third or fourth player counted its own points wrongly, which nobody could meet before. Points of 10 and more now fit on their sign for everybody. On very small phones one still scrolls in "Who plays?" to reach the Owl and the Fox. Not checked: a real iPad, Safari, and how strong Eris is against real people. No code review.

**Validation:** the student accepted version 60 by card, about two minutes after it was delivered (28 Dec, 12:15), without naming a "Fails if" or "Not met if". Not reported yet: a whole game against Eris, whether she is too strong or too weak for real people, and what would show the kids that she is no good.

## Step 61, version 61

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N191 to N195, R480 to R487, D934 to D947. One box less: Persians |
| Implementation | Design | `verify.mjs`: no gap. New tests in `income.test.mjs`, `mayhem.test.mjs` and `prizes.test.mjs`, most of them written after the code. The tests of the battle went with it; others were changed where a number changed |
| The bars, measured in Chromium | R480 | Before: with two people and Eris the first good lay 4 pixels on the points with two digits, 36 with three and 43 with four. Now 41, 27 and 14 pixels of room. 418 layouts in 19 sizes of screen, with 2, 3 and 4 digits: no overlap |
| Whole games to the crown, by script in Chromium | R481, R482, R483 | Six games with the last tiles played on the page: two, three and four people, alone against the Fox, with Eris, without "Civilisation", with War and with Mayhem, 96 and 144 tiles, tablet and phone. The crown came 0.7 to 1.5 seconds later, "New game" worked, no error on the page |
| Broken on purpose | D942, D939, D934 | The harbour paid twice, a fire of 3 tiles, and the old rooms of 16 pixels in the bars: each time the right test failed. Repaired |
| Aiming, by script in Chromium | R486, R487 | Tablet and phone: a tap on a theatre, a harbour, a taverna and an oracle chose the tile that carries each. A second tap shot, and the theatre fell |

Not checked: a real iPad, Safari, no code review, long games of three and four people in the simulation.

**Validation:** the student accepted version 61 by card, about half an hour after it was delivered (28 Dec, 15:32), without naming a "Fails if" or "Not met if". Not reported yet: the choices that Claude made on the income and on the length of the game, and how the aiming feels on the iPad.

## Step 62, version 62

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N196 to N201, R488 to R500, D948 to D969. One new box: Sinking |
| Implementation | Design | `verify.mjs`: no gap. New tests in `sinking.test.mjs`, written after the code. About 70 old tests spoke of flags on poles and of sentences in popups, and check the new form now. The tests of Eris went with her |
| Found by the new tests | R496 | A tap on a treasury or an elephant would have opened nothing: its plate had an error. Repaired |
| The finale to its end, by script in Chromium | R490 to R493 | Tablet, phone upright and sideways, two to four players, the Owl, the Fox, without "Civilisation" and with little motion. With keys alone the arrows did nothing after the first button: found and repaired |
| The finale, simulated, 1,500 games for each number of players | R491 | The first round never broke the island. In 36 to 52% of the games the maelstrom took somebody. 4 to 5 rounds. The players were programs, not people |
| Popups, looked at in Chromium | R496, R498 | 37 plates, all creatures and all welcomes on a tablet, a phone and a sideways phone: no text on a drawing, and no welcome needs scrolling |
| Feeding Scylla, by touch in Chromium | R499 | Each tap on the points answered, for both players, also while the bar was drawn anew under the finger |
| Broken on purpose | D953, D955, D966 | The secret below the sure part, the maelstrom takes points of the game too, and the small temple as large as before: each time the right test failed. Repaired |

Not checked: a real iPad, Safari, the sounds by ear, no code review, and whether people find the end exciting.

**After the first delivery** the student played and sent remarks, and all of them are built in version 63: sums in the popups, animal emblems, right-angled labyrinths, the bouzouki, the stadium, scary music, a tap on the own ship, the clock with go, take or pass, and the harbour. All 1,311 tests pass, and verify.mjs finds no gap. An early copy with the number 62 found version 63 on a test website and loaded it.

**Validation:** the student accepted by the word "accept" (28 Dec, 17:55), without naming a "Fails if" or "Not met if". Reported before: "yes.. i love it" on the sinking island. Not reported yet: whether 2 seconds are fair, how the joins in the recordings and the scary music sound, and a real iPad and Safari. No code review was made.

## Step 63, version 64

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N203 to N205, R508 to R517, D988 to D1006. No new box and no new arrow. 20 older behaviours changed, and 12 are replaced |
| Implementation | Design | `verify.mjs`: no gap. The tests in `design.test.mjs` were written after most of the code. They fail on version 63 and pass now. About 45 old tests checked the older form and were changed or removed with their behaviours. All 1318 pass |
| Looked at in Chromium | R508 to R517 | A tablet with 2, 3 and 4 players and alone, 800 by 620, phones of 390 and 360 pixels, one held sideways, all popups and windows, the start of the sinking. Found and repaired: on a phone the statue stood on the cards to choose from, and the popup of the statue broke into two lines |
| Real taps in Chromium | R509, R512 | A theatre, a wonder and a gift, the last two also with a good swapped, and a poke at the statue. Then 34 tiles against the Fox without an error |
| Broken on purpose | D992 | A pill at a target that brings nothing: D992 failed. Repaired |

Not checked: a real iPad, Safari, a game to its end, no code review, and whether a child finds the symbols clear.

**For the validation**, after a game: did you see one of these?

- R508: the same points have two forms, or the points of every evening look like points now.
- R509, R510: two choices of the same kind look different, or gold where a tap does nothing.
- R511, R512: a popup repeats something, or that of the statue is still messy.
- R513, R515: you missed the points of the others, or a picture or a number touches a border.
- R514, R516, R517: a colour that is not Greek, "All" missing when a tile is out of sight, or a window that says something twice.
- N203: "a child can't guess it or has forgotten it after one game". N204, N205: it is not warm, or still cramped.

## Step 63, version 65

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N206 to N210, R518 to R523, D1007 to D1016. No new box and no new arrow |
| Implementation | Design | `verify.mjs`: no gap. All 1328 tests pass. The tests of the popups were written together with the code; that of the poked city (D1016) failed first |
| Looked at in Chromium | R518 to R523 | All popups, the choices, the wonder and the gift on a tablet and a phone, some on a phone held sideways; the choices turned to the other three sides of the table; the name of a god's wrath on both. Found and repaired: a price list with "any 3" lay over the picture of the land, and the circles of two buildings stood too close |
| Real taps in Chromium | R520, R523 | A theatre and a wonder built, goods swapped at the wonder and at the gift, a gift given, a poke at Athena, a poke at a city. Then 31 tiles against the Fox without an error. Found and repaired: a tap on the pills below the gift did nothing |
| Broken on purpose | D1016 | The houses hopped all at once: D1016 failed. Repaired |

Not checked: a real iPad, Safari, a game to its end, a god's scene in a real game, no code review.

**For the validation**, after a game: did you see one of these?

- R518, R519: a popup that is not round, too large, or lies on the thing it explains. Near the top of the screen the pills of a wonder can still lie on a part of its lake.
- R520: you cannot see or choose which three goods you give.
- R521: a treasure with a house behind it.
- R522: a text that explains what a god does.
- R523: you tap a city, and it stays still or silent.
- N206: "too big… ugly". N207: you miss seeing what you could use.

## Step 63, version 66

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N211, N212, R524, R525, D1017, D1018. No new box and no new arrow |
| Implementation | Design | `verify.mjs`: no gap. The tests of D1017 and D1018 failed first, and all 1330 tests pass |
| Tried in Chromium | R524, R525 | A poked city plays three crows, and a second poke meanwhile adds none. All four gods, each with two tiles: Zeus is heard twice, 0.97 seconds apart, Enceladus knocks at 0.56 and 0.94 seconds, and each name comes and goes with its scene. No error |
| Broken on purpose | D1018 | Zeus thundered once for two bolts: D1018 failed. Repaired |

Not checked: how all this sounds. It was cut and placed by measuring, and nobody here can hear it. Also no real iPad, no Safari, no game to its end, no code review.

**For the validation:** R524: one rooster only, or the same crow again and again. R525: two bolts fall, and it thunders once.

**Verdict of the student, 28 Dec, 20:21:** "accept".

## Step 64, versions 67 to 71

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N213 to N215, R526 to R528, D1019 to D1024. No new box and no new arrow |
| Implementation | Design | `verify.mjs`: no gap. All 1340 tests pass. The six new tests were written after the first sketch in the code; each of them fails on the code from before its change |
| Every points pill, measured in Chromium | R527 | On the map, in the evening, kept back, at the statue, in the picture of a monster and in flight, with 5, 10 and 18 points, two and four players, tablet and phone both ways. Before: cut off in flight and in the picture of a monster, and "+10" lay on the emblem. Now whole, and no number touches anything. On a phone a pill can start to fly from a building that lies outside the screen, as before |
| Played in Chromium | R526, R528 | The sinking island to its end, three players on a tablet, against the Fox on a phone, against the Owl on a phone held sideways. "Look at the map" and "New game" work. A theatre, a wonder and gifts with real taps |

Not checked: a real iPad, Safari, a whole game from its first tile, no code review.

**For the validation**, after a game: did you see one of these?

- R526: a hole in the middle of a round popup, or a good that is covered.
- R527: a pill with a straight end, or a number on the emblem.
- R528: the result or "New game" twice, words that stick together, or an empty part at the end of the game.
- N213: it still looks empty. N214: a pill is cut off. N215: it could still be nicer.
- R529: "No stone." in words, or a stone that looks as if one had it. N216: the pale stone is not clear enough.

**Version 68:** the tests of D1025 and D1026 failed first, then passed. `verify.mjs`: no gap. All 1342 tests pass. Both popups were looked at in Chromium, on a tablet and on a phone, without a stone and without a fish. Not tried by tapping through a real game.

**Version 69:** R530: did the balloon fly away in silence, or does the burner sound cut off? The tests of D1027 and D1028 failed first, then passed. All 1344 tests pass, and `verify.mjs` finds no gap. In Chromium a real tap on a balloon started the burner at once and the twinkle 3.4 seconds later, once each, also with a second tap on the way. The sound was measured, not heard.

**Version 70:** R531: does more than one thing move, or stand more than one line below the name? R532: did "New game" flash before the sinking island? The tests of D1029 to D1032 fail on version 69. All 1348 tests pass, and `verify.mjs` finds no gap. In Chromium, on a tablet with two and three players and against the Fox, and on a phone: in version 69 the button was there for 1.5 seconds before the island sank, now never, and nothing old flashes between the sinking and the winner. Not checked: a real Minotaur in a whole game, a real iPad.

**Version 71:** Claude had read "too much going on" as the pictures; the student meant the information below. The code of the nine pictures is again exactly that of version 69 (compared). R531: do two capsules stand below a picture, or is one of the five different? All 1349 tests pass. `verify.mjs`: no gap. The capsules of all five were measured in Chromium on four screens, from 320 pixels wide: each fits, in the picture and in the popup. Not checked: a real iPad.

**Verdict of the student, 28 Dec, 22:21:** "accept and good night".

## Step 65, version 72: the creatures are heard in their pictures

R533: does a picture of a creature open in silence, or is Talos silent when he comes or when he is defeated? Cause: the noise began with the smoke on the map. The picture of Talos opens 2.8 seconds later, and his noise was a deep rumble that a small speaker hardly plays. The tests of D1033 and D1034 failed first, then passed. All tests pass. In Chromium all nine pictures play their sound at its moment. Not checked: a real iPad, Safari, and nobody has judged it by ear.

**Version 73:** R534: does one read a sentence in the welcome to an age, or is a rule from there missing in "How to play"? The tests of D1035 and D1036 fail on version 72; that of D1037 passed before too, because "How to play" had every rule already. Looked at in Chromium, all three ages and the Colossus, on four screens from 320 pixels wide: everything fits without scrolling. Not checked: a real iPad, Safari.

**Version 74, the new ending:** R535: did somebody keep points for a building that they left behind? R536: was somebody surprised by the points of a building? R537: could a player with many buildings not save them? R538: was there too much to read before the ships? `verify.mjs`: no gap. 12 of the changed and new tests failed on version 73, then all passed; that of D1044 passed before too. 450 sinkings with the class of the game, two to four computers on six finished maps: each one ended, and each total was the safe points plus what was saved. The maelstrom caught somebody in about 30 of 100. Played in Chromium to the crown: two, three and four players, the Owl and the Fox, on a tablet, a phone and a phone held sideways. Not checked: a whole game from its first tile, a real iPad, Safari, no code review.

**Version 75:** R539: did one hear anything else than her wand when Circe appeared, or did it stop suddenly? The changed tests failed first, then passed. The cut was measured, not heard: it is loud from the first moment, has no pause, fades to silence, and is about as loud as the sounds of Medusa and Scylla. In Chromium it began 1.9 seconds after her picture. The test of D938 waited only 0.03 seconds and failed twice on a busy computer; now it waits longer.

**Version 76:** R540: did a blow of the hammer come before or after the picture? R541: did a tap on a creature show no name? R542: could somebody not give two fish that she needed? R543: did a tap on a medallion leave it open, or answer on the map? The new tests failed first for the hammer and Talos; the others were written with the change. In Chromium the blows begin at 1.0 and 2.05 seconds and the steps of Talos at 0.48; the third blow is inside the recording, at 3.1. A tap closed the round pictures and the medallion with a finger and with the mouse (the mouse failed before), and gave no fish by accident, at 1180 and at 390 pixels.

**Two fish for Scylla, simulated (programs play, whole games):** 61 games of the Owl against the Fox: she stays 33 tiles instead of 37 (median). When both give every fish they have: 24.5 instead of 33.5 (58 games). Three Owls: 21.5 instead of 25.5 (42 games). So most of the time she waits for fish and not for turns: a lake gives two, and five fish need three lakes. With four fish and two in a turn: 14.5 tiles (64 games).

**Version 77:** R544: did she stay after four fish, or did anything still say five? The changed tests failed first, then passed. In Chromium two fish for the last two places brought 7 points and the nymph came. The same look showed a fault of version 76: the round frame cut off the points at the edge of the picture of a defeated creature. It is repaired and seen again for all four of them.

**Version 78:** a fault that the student saw in version 77, "oh noooooo": the +5 of a defeated creature was still cut off. The repair in 77 had been tried in Chromium only. In WebKitGTK, which shares its engine with Safari, the fault appeared at once for all four creatures, in the long and the short picture. After the new repair the points are whole in all eight pictures there, and a click closes each of them. Not a real iPad.

**The student's verdict on step 65:** "Accept", by card, 29 December, 12:20, on version 78. Which "Fails if" and "Not met if" the student looked at was not said.

**Requirements of the ships, simulated only:** 1,700 whole games, each kind of island sunk 2,400 times. "Saved means you get it back" makes building a mistake: a builder wins 42% against somebody who never builds, 88% before the sinking. With own buildings double and those of others half it is 65%. The maelstrom catches somebody in 21 to 41% of the games (today 51 to 63% on the same islands). Whoever led still wins 72 to 85% (today 75 to 87%). Not simulated: Mayhem, War, real people.

## Step 66, version 79: Talos destroys, and the quiet sinking island

`verify.mjs`: no gap in any phase. Twenty of the new and changed tests were run on version 78 and failed there, then all 1388 passed on version 79. They were written together with the code, not before it.

| Requirement | Did one see its "Fails if"? | How it was checked |
|---|---|---|
| R545, R546 | no | tests; played in Chromium and in WebKitGTK: a taverna took 3 points, a stadium 12 |
| R547, R552 | no | whole games played by programs: tables in docs/design.md and D1069. Programs do not play like people |
| R548 | no | pictures of the flight, the ruin and the minus in both engines |
| R549 to R551 | no | played with two, three and four players, the Owl and the Fox; in Chromium on a tablet, a phone upright and on its side, in WebKitGTK on a tablet |
| R553, R554 | no | in Chromium the blow begins 2.6 seconds after the tile, when the rock lands, and each step when he comes to a tile. Measured, not heard |

Not checked: a real iPad, Safari itself, and nobody has judged the sounds by ear. No code review.

**The student's verdict on step 66:** "Accept version 79", by card, 29 December, 15:05. Which "Fails if" and "Not met if" the student looked at was not said.

## Step 67, version 80: a splash on lakes and rivers

R555: did somebody tap water and hear nothing, or late? `verify.mjs`: no gap. The test of D1072 failed first, then all 1393 passed. Real taps in Chromium at 1180 pixels with the mouse and at 390 with a finger: lakes and the ferryman's river splash each time, mountains, groves and cities sound as before, roads stay silent as before. A nymph, a ship or a harbour on a lake answers with its own answer. In WebKitGTK, Safari's engine, river, lake, mountains and city sound too. Not checked: a real iPad, and nobody has judged the loudness by ear.

**The student's verdict on step 67:** "Accept version 80", by card, 29 December, 15:14. Which "Fails if" and "Not met if" the student looked at was not said.

## Step 68, version 81: strange lands

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N236 to N239, R556 to R569, D1073 to D1092. No new box: the creatures are a helper of Page, Strangers |
| Implementation | Design | `verify.mjs`: no gap. The 21 tests of `strange.test.mjs` failed first. All 1419 tests pass. About 40 old tests counted tiles, stones or recordings and have the new numbers |
| Found by an old test | R569 | The 2 extra points for closing lands with a strange land were counted but shown nowhere. Repaired (D1092) |
| All four creatures, by touch in Chromium | R563, R564 | At home and out each one moves without a popup, its land shows the popup. No errors |
| All four in WebKitGTK, Safari's engine | R562 | They come, walk and answer a poke. No errors |
| Whole games by script | R556 to R560, R568 | 66 games to their end: 2, 3 and 4 players, without "Civilisation", Mayhem, War, long. Nobody has less than no goods. The sinking island, a new game and less motion were looked at too |

Not checked: a real iPad, the sounds by ear (only measured), how easy 8 creatures are for the iPad, and no code review. The recordings grew from 1,310 to 1,425 KB of text.

**The student's verdict on step 68:** "Accept version 81", by card, 29 December, 17:22. Which "Fails if" and "Not met if" the student looked at was not said.

## Step 69, version 82: a smoother late game

The student saw version 81 stutter on a Mac, "at the end with all the new cards".

**The cause.** Since the elephants and Circe's temples, a trunk and a flame moved on the sheet of the tiles, so Safari's engine painted all tiles again 30 times a second. Each new tile also built the whole map again.

| Measured on the same late map: 125 tiles, 12 creatures, a window of about 1512 by 860 | Version 81 | Version 82 |
|---|---|---|
| WebKitGTK, Safari's engine: painting, for one picture | 60 ms | 31 ms |
| WebKitGTK: calculating, for one picture | 20 ms | 17 ms |
| Chromium: work of the page in one second | 648 ms | 456 ms |
| Chromium: the pause when a tile is laid | 110 ms | 68 ms |
| Chromium: the pause when a tile is revealed | 69 ms | 41 ms |

The machine of the measurement has no graphics chip. There, putting the sheets on top of each other became slower (108 to 142 ms for one picture). On a Mac the graphics chip does that, normally almost for free, but nobody has measured it on a Mac.

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N240, R570 to R572, D1093 to D1099 |
| Implementation | Design | `verify.mjs`: no gap. All 1432 tests pass. The new tests were written together with the code, not before it. The test of D1099 was seen to fail without its repair |
| R571 | | The rate stays at 30 pictures a second, and no picture is simpler |
| R572, the looks | | Pictures of both versions compared: the same things in the same places. Only the softness of some edges differs, by less than a pixel |
| R572, the taps | | 50 things clicked in both versions on two late maps in Chromium: the same movement and the same popup each time. 42 more lay outside the window and were not clicked |
| Whole games by script | | They end, with the Owl, the Fox and two people. One error, also in version 81, was found and repaired (D1099) |

Not checked: a real Mac, Safari itself, a real iPad. No code review.

**The student's verdict on step 69:** "Accept version 82", by card, 29 December, 18:07. Which "Fails if" and "Not met if" the student looked at, and whether the Mac no longer stutters, was not said.

## Step 70, version 83: the new monsters roam and meet

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design | Phase before | `verify.mjs`: no gap for N241, R573 to R578, D1100 to D1108. No new box: Meetings is a helper of Page |
| Implementation | Design | `verify.mjs`: no gap. The 14 tests of `meet.test.mjs` failed first. All 1450 tests pass. The old tests of D1086 about walking one tile from home are replaced |
| R573, 20 minutes played fast on 8 maps | | On each map each creature stood on half of the tiles or more. Nobody stood in a lake who must not. In front of a building nobody stays longer than a second or two |
| R574 | | 14 or 15 scenes on each of these maps in 20 minutes, both kinds, never two at once |
| R575, R576 | | Both scenes looked at on the map, moment by moment, in Chromium. Only the student can say if one understands them |
| R577 | | Taps during a scene on three sizes of screen: no popup, and a tile can be laid |
| Gods that break tiles | | 24 whole games by script for 2, 3 and 4 players: 344 tiles broken, 45 of them below a scene. No creature was lost, no error |

**R578, the work for the device.** The same full late map in both versions, taking turns, 5 times 8 seconds each, in Chromium. Work in one second:

| Map | Version 82: page, drawing | Version 83: page, drawing |
|---|---|---|
| 1 | 860 ms, 499 ms | 821 ms, 493 ms |
| 2 | 737 ms, 414 ms | 723 ms, 410 ms |
| 3 | 773 ms, 443 ms | 762 ms, 439 ms |

The mock-up needed about 5% more than version 82. In WebKitGTK, Safari's engine, one picture takes 22.5 ms of calculating and 36.8 ms of painting, before 23.1 and 39.9 (one map, 8 seconds each).

Not checked: Safari itself, a real Mac or iPad, the sounds by ear. No code review, and no behaviour broken on purpose.

**The student's verdict on step 70:** "Accept version 83", by card, 29 December, 20:51. Which "Fails if" and "Not met if" the student looked at, and how smooth it is on the Mac and the iPad, was not said.

## Step 72, part of version 84: a faster crowd, the splash quest and a shorter end

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design, Implementation | Phase before | `verify.mjs`: no gap for N244, R590 to R596, D1109 to D1116. No new box |
| Implementation | Design | All 1469 tests pass, 15 of them new, in `crowd.test.mjs`. Two things were broken on purpose: a splash that pays 0 points, and a splash that pays twice for one band. No test failed either time: one read the number from the code, the other laid the second tile while the first scene still played. The test of D1112 is repaired, and now it fails for both |
| R591, 20 minutes played fast on 12 maps | | Rests on a tile with something of its own: before 38.8%, now 3.0%. Two on one tile: before 0.5%, now 0.3%. At home: before 19%, now 22%. Scenes: before 12, now 13. Counted before skeletons also kept away from tiles with water |
| R592, R593 | | Played in Chromium at the size of a Mac and of a phone, and looked at in pictures: the points come, one skeleton falls in and climbs out at home, no error |
| R594, R595 | | Simulated by script, normal and long games: no island lasted longer than 10 rounds. Before, some lasted 30. Whoever builds beat whoever never builds in every simulated game, before and now, and brings home about 65% of the points of the buildings, before 71%. In a long game 61%, before 69% |
| R596 | | Only a test of the number. Nobody has listened to it |
| Gods that break tiles | | 24 whole games by script with 2, 3 and 4 players, 350 tiles broken: no creature lost, no error |

**R590, the work for the device.** The cause: all creatures lay on the sheet of the map, so every ship, sign or neighbour that moved painted the whole crowd again. Painting of one picture in WebKitGTK, Safari's engine, on one late map with 12 creatures on one spot, 6 seconds each:

| View | Version 83 | Now |
|---|---|---|
| The crowd, zoomed in | 17.4 ms | 13.1 ms |
| The crowd, whole map | 34.6 ms | 26.2 ms |
| A scene in the crowd | 22.0 ms | 14.5 ms |

The calculating beside it stays about the same: 12.5 to 16.0 ms before, 12.4 to 14.4 ms now. In Chromium one second of the page takes 715 ms, before 759 ms, on one map.

Not checked: Safari itself, a real Mac or iPad, the sounds by ear. No code review.

## Step 71, part of version 84: the underworld

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design, Implementation | Phase before | `verify.mjs`: no gap for N242, N243, R579 to R587, D1301 to D1313. One new box, Underworld |
| Implementation | Design | All 1487 tests pass on both steps together, 18 more than with step 72 alone. Three things were broken on purpose: the gate no longer turns the map, the gate comes late, every shade brings 1 point. A test failed each time |
| R579 to R585 | | Whole stretches played in Chromium with 2, 3 and 4 players, alone against the Owl and the Fox, with War and Mayhem, at the sizes of an iPad and of a phone: down, below, up again, further, and once to the end of the sinking island. No error. A new game begun below starts above |
| R580 | | The turn in Chromium: 149 pictures in 3 seconds, 17 ms in the middle, 50 ms at worst |
| R586 | | Tapped in Chromium: Cerberus, a shade and Charon move and make a sound, no popup |

Work for one picture in WebKitGTK, Safari's engine, on one late map (calculating and painting together): 12 monsters on one spot 40 ms in version 83, 30 ms in version 84, 32 ms with 8 shades between them. Below, with 23 tiles laid: 16 ms.

Not checked: Safari itself, a real Mac or iPad, the sounds by ear. No code review.

**Version 85**, after the student had played 84: the island began to turn more than 4 seconds after the gate was laid, because it waited for points and popups. Now it takes 1.0 second, measured in Chromium. When the gate closes a land, its points appear after the way back. Cerberus has two recordings of his own; which of the two files is the growl was measured, not heard.

**The student's verdict on steps 71 and 72:** "Accept version 85", by card, 29 December, 22:02. Which "Fails if" and "Not met if" the student looked at, how the two recordings sound, and how smooth it is on the Mac and the iPad, was not said.

## Step 73, version 86: the daily fight, calm Harpies, fewer buzzards

| Phase | Verified against | Result |
|---|---|---|
| Requirements, Architecture, Design, Implementation | Phase before | `verify.mjs`: no gap for N245, N246, R597 to R605, D1117 to D1128. No new box |
| Implementation | Design | 1509 tests, 20 more than before. In the last run one failed: D659 (step 45). It fails by chance, in 5 of 40 runs on version 85 and in 7 of 40 on version 86, and was not changed here. All others pass. The new ones failed on version 85, except one that only forbids something. Three things were broken on purpose: a buzzard from 2 tiles on, no way home after a fight, 60 to 40 instead of half and half. A test failed each time |
| R597, R598, R602 | | Nine whole games in Chromium, with the fight coming by itself: 2 to 3 fights in the last three days of each, all six pairs seen, never two on a day. No error |
| R599 | | All 12 endings looked at as sheets of pictures. The first seven seconds are the same, picture by picture |
| R601 | | All nine wounds looked at on their tiles |
| R603 | | In Chromium each picture of a resting Harpy stayed 300 ms in version 85, and 100 ms now, as in flight. Short rests in 240 simulated minutes: 97 before, 21 now |
| R604 | | Work for one picture in WebKitGTK, Safari's engine, on the same late map (calculating and painting together). Twelve monsters on one spot, close: 21 ms in version 85, 24 ms in version 86. The whole map: 40 and 40 ms. A fight: 39 and 41 ms. Differences of 2 ms also appear between two runs of the same version |
| | | 24 whole games with gods who break tiles, also below a fight: nobody is lost, no error |

Not checked: Safari itself, a real Mac or iPad, the sounds by ear. No code review.

**The student's verdict on step 73:** "Accept version 86", by card, 30 December, 15:14. Which "Fails if" and "Not met if" the student looked at, and how smooth it is on the Mac and the iPad, was not said.

## Step 74: one row at the top of each tile, and Talos' lighthouse

| Checked | Result |
|---|---|
| Requirements, Architecture, Design against the phase before | `verify.mjs`: no gap. No new box |
| R606, R607 | Four whole games of the computers in Chromium, on a tablet, upright and on a phone: no sign lies on another one. In crowded places a sign is partly below a building, and it was still visible in the four cases that were looked at. A tap on each sun finds that sun, or what stands in front of it. The Hydra and the skeletons were seen in front of a sun |
| N249 | In 75 simulated games (Owl against Fox) nothing that Talos hit stayed in the list. Most wonders that fell were built again, usually within two tiles. In the replayed game the Owl built a new lighthouse while the old one still crumbled. That this happened in the student's game is likely, not proven |
| R608 | Replayed in Chromium with 0.2, 4 and 7 seconds between building and hit. Before: an error in two of three, and once the Owl's turn never ended. Now: no error, and the Owl builds after the rubble is gone |
| R609 | A game against the Owl to its end in Chromium, on a tablet, a phone and a phone held sideways, with an island that did not break: medals, pills and buttons, and no sentence |
| Broken on purpose | The emblems put above the walkers again: the test of D1131 fails. Repaired. (Chosen by Claude, not by the student) |

Not checked: Safari, a real iPad, no code review.

**The student's verdict on step 74:** "Accept version 87", by card, 31 December, 09:18. Which "Fails if" and "Not met if" the student looked at was not said, nor whose emblem the lighthouse had that still stood.

## Step 75: the daily fight in the popups, and the quest of the water taken out

| Checked | Result |
|---|---|
| Requirements, Architecture, Design, Implementation against the phase before | `verify.mjs`: no gap. No new box |
| Tests | All 1522 pass. The new ones failed before the code was written |
| R610, R612 | Chromium by touch, at 390, 360 and 1180 wide: each of the four popups has the row in one line, and "How to play" shows the crossed swords. No error |
| R611 | A lake laid on three sides of skeletons that are out: no points, no scene, nobody is lost. Nothing of the quest is left in the code |
| N251 | Three fights followed in Chromium, by the version that is delivered: the +5 comes at the fight, flies to the bar, and is counted. Three whole simulated games: 7 fights with points, 3 meetings without |
| R613, R614 | Looked at on the same map: emblems and suns are smaller and keep their places; the meadows are lighter, and the shore keeps its sand |
| Broken on purpose | The emblems put back to their old size: the test of D1139 fails. Repaired. (Chosen by Claude, not by the student) |

Not checked: Safari, a real iPad, the meadows in daylight. No code review.

**The student's verdict on step 75:** "Accept version 88", by card, 31 December, 10:30. Which "Fails if" and "Not met if" the student looked at was not said.

## Step 76: a quiet button for a new version

| Checked | Result |
|---|---|
| Requirements, Architecture, Design, Implementation against the phase before | `verify.mjs`: no gap. No new box |
| Tests | The two for this step failed before the code was written, and pass now. One other test is unsteady: D659, second part (`tests/mayhem.test.mjs`) fails in some runs and passes in others, also on `main` without this step (4 of 8 runs) |
| R615 | Chromium at 1180 by 820, 390 by 844 and 844 by 390: the offer, "Loading" and "It did not come" have the sand and the letters of "2 players". No error |
| Broken on purpose | The bold put back: the test of D1141 fails. Repaired. (Chosen by Claude, not by the student) |

Not checked: Safari, a real iPad. No code review. The look belongs to the version that offers: version 88 still offers 89 with the old button, and 89 offers the next one with the new button.

**The student's verdict on step 76:** "Accept version 89", by card, 31 December, 13:07. Which "Fails if" the student looked at was not said.

## Step 77: every tile pays its owner, and a KO icon

Verification: architecture, design and implementation have no gap. All tests of `tests/tiles-pay.test.mjs` failed before the code was written. 13 old tests named the old goods or the crossed swords and now say the new rule.

| What | Seen |
|---|---|
| R616, R617 | The student's range, two tiles each: the lion gets 2 stones, the dragon who closes it 2 stones and 1 bronze |
| R618 | 7 own tiles and somebody else closes: 5 stones and 2 bronze |
| R619 | Chromium at 1180 by 820 and 390 by 844: the goods rise from each tile in the colour of its owner, and the popup of an open grove shows both players and the bonus. No error |
| R620 | The KO icon in the popup of the Hydra and in "How to play", at both sizes. On a phone its letters are small |
| Whole games | 308 games played by the programs with the finished version 90: the same numbers as in the simulation of the design |
| Broken on purpose | The bonus always to player 1: tests of D1142, D1143, D1144, D1146 and D827 fail. Repaired. (Chosen by Claude, not by the student) |

Not checked: Safari, a real iPad, people instead of programs. No code review.

**The student's verdict on step 77:** "Accept version 90 and put it online", by card, 31 December, 13:44. Which "Fails if" and "Not met if" the student looked at was not said, and neither whether they now want to build large.

## Step 79: calmer popups

Verification: architecture, design and implementation have no gap. 6 of the first 8 tests of `tests/popups.test.mjs` failed before the code was written. Seven old tests named the old rows: four now say the new ones, and three were replaced by tests in `tests/popups.test.mjs`.

| What | Seen |
|---|---|
| R628 | 13 kinds of popups side by side in Chromium: one shape each. The big creatures have their one capsule as before |
| R629 | The student's mountains: lion +9, 2 stones, 1 bronze; dragon +3, 1 stone. Also with four players in the mock-up |
| R630 | "+1" bronze with a golden ring at the picture, also in Safari's engine (WebKitGTK), not cut off |
| R631 | Closed mountains show the hammer, oracle and altar; open ones do not |
| Sizes | 1180 by 820 and 390 by 844, no error |
| Broken on purpose | Every line gets the points of player 1: the test of D1150 fails. Repaired. (Chosen by Claude, not by the student) |

All 1547 tests ran: 1546 passed. D659 failed by chance: it fails in about 1 of 6 runs, also on version 90. D694 failed once in an earlier run, and 1 of 40 times on version 90. Both play with a random pile and have nothing to do with popups.

Not checked: a real iPad, a whole game with the new popups. No code review.

**The student's verdict on step 79:** "Accept and put it online", by card, 2 January, 10:30. Which "Fails if" and "Not met if" the student looked at was not said.
