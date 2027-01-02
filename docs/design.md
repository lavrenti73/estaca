# Design

Phase 3. How exactly does each component behave, and how does the app look?

## Behaviour of each component

Every component of the [architecture](architecture.md) is worked out here. The code is verified against this table.

| ID | Component | Behaviour | Answers for | Checked by |
|---|---|---|---|---|
| D1 | Pile | A new game has 96 cards in a random order. | R1, R57, R70 | Test |
| D2 | Pile | It gives one card at a time and knows how many are left. | R1, R8 | Test |
| D3 | Card | A quarter turn moves each edge to the next side, clockwise. After four turns the card is as before. | R2 | Test |
| D4 | Card | Two cards fit side by side only if the edges that touch show the same land. | R3 | Test |
| D5 | Board | A card can go only on an empty square beside at least one card, where every edge that touches fits. | R3 | Test |
| D6 | Board | It lists every square where the card fits as it is turned now. | R4 | Test |
| D7 | Board | Squares have no limit in any of the four directions. | R5 | Test |
| D8 | Board | It knows whether a card fits anywhere, in any of its four turns. | R7 | Test |
| D9 | Board | It remembers who placed each card. The starting card belongs to nobody. | R18 | Test |
| D10 | Landscape | It starts at the new card and follows the same land through every edge that touches. The same land on one card is always one landscape, and so are all roads on one card. | R10, R11, R21 | Test |
| D11 | Landscape | It is finished when none of its edges is beside an empty square. | R10, R11, R21 | Test |
| D12 | Landscape | One card can belong to several landscapes, and it counts once in each. | R12 | Test |
| D13 | Score | In a finished landscape each player gets 2 points for each own card of a city or lake, 3 for an olive grove, and 1 for a mountain range. | R10, R11, R21 | Test |
| D14 | Score | The player of the last card gets 2 points extra for each landscape it finishes. | R56 | Test |
| D15 | Score | From five cards, the points of every card are doubled (three times since D549). The 2 extra points are not. | R17 | Test |
| D16 | Score | If one card finishes several landscapes, the points of all of them are added. | R12 | Test |
| D17 | Score | Both players start with 0 points. It keeps both totals, and what was finished last and for how many points. | R13 | Test |
| D18 | Score | The most points win, equal points are a draw (of 3 or 4 players: they win together, D135), and open landscapes give nothing. | R14 | Test |
| D19 | Game | It reveals a card only when no card is in the hand. | R1 | Test |
| D20 | Game | After a card is placed, it is the next player's turn (D133). | R6 | Test |
| D21 | Game | It reveals the first card of the pile that fits somewhere. No message tells that others were passed over. | R7 | Test |
| D22 | Game | It ends when no card is in the hand and the pile is empty. Then a new game can start. For an end with cards left see D94. | R8 | Test |
| D23 | Game | The first choice of a square shows the card there. Only choosing the same square again places it. Turning the card cancels the choice. | R19 | Test |
| D24 | Page | It marks every square where the card fits with a dashed line in the player's colour on a dark, nearly solid square, and changes the marks when the card turns. | R4 | By eye |
| D25 | Page | After each card it shows the whole map, but never draws a card smaller than 56 pixels by itself. When the map is larger than that, it shows the newest card in the middle. The map never moves by itself between revealing and placing. | R5 | By eye |
| D26 | Page | The name of the player whose turn it is has a filled background. | R6 | By eye |
| D27 | Page | At the end it names the winner or a draw, and a button "New game" stands in the place of the empty pile. | R8 | By eye |
| D28 | Page | On a wide screen the panel is beside the map, and on an upright screen below it. On a phone held sideways it is beside the map too. The page never scrolls sideways. | R9 | By eye |
| D29 | Page | All scores are always visible. When something is finished, the points on the cards (D175) and the gain beside the scores (D102) tell what each player got and why. | R13 | By eye |
| D30 | Page | Each card has a small round emblem in the corner: red with a lion for player 1, blue with a dragon for player 2, none on the starting card. For players 3 and 4 see D142. | R18 | By eye |
| D31 | Page | The chosen square shows the card slightly pale until it is placed. | R19 | By eye |
| D32 | Controls | A click or tap on the card in the hand turns it. So do the key R, and Enter when the card has the focus. The message tells the players to tap the card. | R2 | By eye |
| D33 | Controls | Dragging or the arrow keys move the map. The wheel, two fingers or the keys + and − change its size. "All" shows the whole map again. | R5 | By eye |
| D34 | Controls | Every action works with a mouse, with touch, and with the keyboard: Tab, Enter, R and the arrow keys. If Tab reaches a square outside the screen, the map moves to show it. A key that is held down counts once. | R9 | By eye |
| D35 | Controls | A drag never chooses a square. | R19 | By eye |
| D36 | Board | A new game starts with only the starting card on the map. | R20 | Test |
| D37 | Game | While the card is only shown on a square, the game tells what it would finish there and for how many points. Nothing counts yet. | R19 | Test |
| D38 | Controls | During a game, "New game" does not start at once: it first asks "End this game?" (D472). | R8 | By eye |
| D39 | Page | When a marked square is outside the screen, the button "All" gets a gold frame, and a screen reader hears it. | R4, R5, R93 | By eye |
| D40 | Controls | The checkbox "Face to face" in the menu switches it on and off at any time, and the game goes on. | R22 | By eye |
| D41 | Page | Whether face to face is on when the app opens depends on the screen (D451). The checkbox shows whether it is on. | R22 | By eye |
| D42 | Page | When it is on, the panel with the scores, the zoom buttons and "What scores?" turn upside down on the turn of player 2, and the panel is on the side of that player: at the top or bottom of an upright screen, at the left or right of a phone held sideways. For a tablet held sideways see D91. | R23 | By eye |
| D43 | Page | The panel always has the same height, whatever its message says, so the map never moves because of a text. | R23 | By eye |
| D44 | Page | The map is never turned. In the banner of player 2 the picture of the card is turned back, so it lies as it will lie on the map. | R24 | By eye |
| D45 | Page | A second panel waits on the side of the other player. When the turn changes, the texts fade out and fade in on the other side, and nothing travels or spins. The second panel shows the waiting player both scores with the gain, and at the end the result. | R25 | By eye |
| D46 | Page | Face to face, the map keeps to the middle, which the panels never cover. It moves only when a card gets too close to the edge, only as far as needed, and slowly. | R25 | Test |
| D47 | Page | If the device asks for less motion, nothing fades or glides. | R25 | By eye |
| D48 | Page | The banner is on the side of the player whose turn it is, and on the side of player 1 at the end. | R23 | Test |
| D49 | Page | The message, which only a screen reader gets during a game, always starts with what to do. | R23, R91 | By eye |
| D50 | Pile | No card of the pile has only one land on all its edges (until step 35 each land had one). (Except the strange lands: D1073.) | R26 | Test |
| D51 | Card | An edge can also be meadow, or a road across the meadow. Meadow fits only beside meadow, and a road only beside a road. | R27, R28 | Test |
| D52 | Landscape | The meadow is never a landscape: it is never finished and never counted. | R27 | Test |
| D53 | Landscape | A road goes from card to card through its road edges, and is finished when none of them is open. On a card with one road edge it ends there, at a city, a lake, a grove, a mountain or a small round building. | R29 | Test |
| D54 | Landscape | A finished landscape always has at least two cards, also with coins (D372). (Except beside a strange land: D1075.) | R35 | Test |
| D55 | Score | A finished road gives 1 point for each own card, with double points (three times since D549) from five cards and 2 extra for the last card. | R29 | Test |
| D56 | Page | The cards look as in the mock-up. Every land has its own shapes: houses, ripples, trees or peaks. | R32 | By eye |
| D57 | Page | A land crosses the edge of a card between 14 and 86 of 100, and a road crosses it at 50. So every border meets the border of the next card. | R36 | Test |
| D58 | Page | The border between is jagged, water the most and city walls the least. Every card has its own line and keeps it when it is turned or placed. | R36 | Test |
| D59 | Page | A corner where four cards meet is filled only if all cards there have the same land. Otherwise it is meadow. | R36 | By eye |
| D60 | Page | A card with one land has its own large animal. Every other city, lake and grove has a smaller one, on the card with the most of that land. One buzzard circles over each mountain range of 3 tiles or more (D1128), always at full size and with a light outline. | R30 | By eye |
| D61 | Page | One person walks for every two cards of a road, at most four on a road. They go from card to card to the end and back. All people have the same size: in every city, on every road, and in a celebration. | R30 | By eye |
| D62 | Page | When a landscape is finished, each of its cards celebrates as in the mock-up. The next player can go on at once, and that ends it. | R34 | By eye |
| D63 | Page | A thin, half see-through gold line goes around the new card and around what it finished. It shows for 1 second and then fades in 0.4 seconds. It does not come back for the same card. | R34 | By eye |
| D64 | Page | Nothing moves if "Animals move" is off or the device asks for less motion: no walk, no celebration, no answer to a touch. The gold line (for its second) and the message still tell what was finished. | R31 | By eye |
| D65 | Page | Animals and people are drawn below the marked squares and never take a tap from them. They never move the map. | R31 | By eye |
| D66 | Page | A touch frightens those who live in the landscape under the finger. City people run from the finger and come back. Walkers run along their road. The boar grows as it charges, shakes its head and goes back. The dolphin leaps at once. The buzzard climbs, and snow slides down the mountain and ends in a cloud. Trees shake and olives fall. An empty road gives only dust. A new touch ends the one before. | R37 | By eye |
| D67 | Page | "What scores?" also explains roads and the meadow. | R27 | By eye |
| D68 | Controls | The checkbox "Animals move" is in the menu. It is on when the app opens, unless the device asks for less motion. | R31 | By eye |
| D69 | Controls | "Face to face" is a checkbox. | R33 | By eye |
| D70 | Controls | A tap on a marked square places or shows the card, as before. A tap on a placed card is a touch, and a drag is never one. This is only for fun, so it has no key. | R37 | By eye |
| D71 | Page | The panel has the dark colour of the sky and is nearly solid, so that its text stays clear when the map lies below it. Only the name of the player whose turn it is, and the pile when it waits for a tap, have a strong colour. | R38 | By eye |
| D72 | Page | The panel shows both scores, the message, the card and the pile with the number of cards left. | R38 | By eye |
| D73 | Controls | The button "⋯" opens a menu with the two checkboxes, "What scores?" and "New game". A tap beside it or the key Escape closes it. | R38 | By eye |
| D74 | Page | Below every card without a card under it hangs a piece of rock with a jagged end. It is the same earth from card to card. | R39 | Test |
| D75 | Page | Where a lake is open at the bottom, left or right of the earth, water runs off and becomes mist. At the top it runs off behind the earth, out of sight. | R39 | Test |
| D76 | Page | At night the sky is dark blue with (for the other hours see D115) a few pale clouds and stars. It belongs to the screen, not to the map: it stands still, also when the map is moved. Only the moon and a shooting star move in it (D117 to D119). | R40 | By eye |
| D77 | Page | A person on a road stops for a moment at an open end, sways and looks down. An end is open only where no card lies. | R41 | Test |
| D78 | Page | Every third person who comes to an open end falls. The others turn back. | R41 | Test |
| D79 | Page | Who falls steps out, turns, gets smaller and ends in a small cloud. Rock, water and falling people are drawn below the cards, so nobody falls across a card. | R41 | By eye |
| D80 | Page | Some seconds later the same person walks again, at the place on the road that is farthest from an open end. So the number of people stays the same. | R41 | Test |
| D81 | Controls | After a touch, people who run over an open end of a road or an open side of a city fall. | R41 | By eye |
| D82 | Page | A fall never changes the game. Nobody falls and no water moves when "Animals move" is off or the device asks for less motion. | R42 | Test |
| D83 | Page | Marked squares are drawn above rock, water and falling people, and only they and the cards take a tap. | R43 | By eye |
| D84 | Controls | A tap on a marked square works in the same way when rock, water or a falling person is behind it. | R43 | By eye |
| D85 | Page | Face to face, both panels have the same distance to the map, so the map stays in its place when they change. | R44 | By eye |
| D86 | Controls | The menu and its checkboxes also work upside down, on the side of player 2. | R44 | By eye |
| D87 | Controls | Two fingers that move apart or together change the size of the map, also when they start on a panel or a button. One finger moves the map only when it starts on the map. | R45 | By eye |
| D88 | Controls | The browser does not enlarge the page after a pinch, a double tap, or a pinch on a trackpad. Two quick taps still count as two taps. | R45 | By eye |
| D89 | Page | If the page is enlarged anyway, a note stands at the top of the part that one sees: "The page is enlarged. Pinch two fingers together, anywhere, to see everything again." It keeps its size, and it faces the player whose turn it is. | R46 | By eye |
| D90 | Controls | While the page is enlarged, all touches belong to the browser, also on the map: two fingers make the page small, and one finger moves it. After that they belong to the map again. | R46 | By eye |
| D91 | Page | Face to face, on a sideways screen at least 760 wide and 500 high, both panels are low and wide, 76 high, at the bottom and top edges. The button "All" stands beside the panel of the player whose turn it is, outside the map. | R47 | By eye |
| D92 | Page | Which layout is used depends only on the size of the screen and on "Face to face". On an upright screen, and on a phone held sideways, the panels stay as they were. | R47 | Test |
| D93 | Pile | A card that was passed over stays in the pile and keeps its place, so it comes back as soon as it fits. The number on the pile drops by one for each revealed card. | R7 | Test |
| D94 | Game | When a card was placed and none of the cards left fits anywhere, the game is over at once. | R48 | Test |
| D95 | Page | At such an end the message says "Sorry, the last card fits nowhere." or "Sorry, the last 2 cards fit nowhere.", and then who wins, with both scores. | R48 | By eye |
| D96 | Page | At a new game every card breaks in two along a jagged line, with some crumbs of rock. The pieces fall, turn and get smaller, first at the edge of the earth and last in the middle. Then the first card of the new game is there. | R49 | By eye |
| D97 | Controls | While the world falls, no tap and no key does anything in the game. D472 says when it falls. | R49 | By eye |
| D98 | Page | The gain of a player is the sum of all points of this card. | R50, R51 | Test |
| D101 | Page | The message, for a screen reader, has one line for what to do. After it: "Road: 1 point a card. Last card: 2 extra.", or "Big city: 4 points a card. Last card: 2 extra." If the player who finishes was raised (D110), it says "Last card: never less, and 2 extra." Before a card is placed, the small line says what it would finish, and the points for each player. | R51 | Test |
| D102 | Page | Until the next card is revealed, each score shows the gain beside the total, such as "17 +3". | R51 | By eye |
| D103 | Page | For 3.6 seconds the people of a finished city, and those who are on a finished road, stand still or go slowly, jump and wave their arms. The boar hops and shakes, the dolphin leaps again and again, and the buzzard climbs and beats its wings. Nobody rejoices when nothing moves. | R52 | Test |
| D104 | Page | A finished road throws confetti twice. The two extra people of step 5 are gone. The other lands celebrate on each card as before (D62). | R52 | By eye |
| D105 | Page | "What scores?" has the title "How to win points" and simple words. For the last card: "Who puts the last card never gets less than the other player, and always gets 2 extra." | R53 | By eye |
| D106 | Page | Four stones lie beside each open end of a road, and a small scaffold stands at each open side of a city. They are there also when nothing moves, and are gone as soon as a card closes that side. | R54 | Test |
| D107 | Page | Who comes to an open end of a road builds there for 10 seconds, with a hammer, before looking down (D77). Then some fall and the others turn back, as before (D78). | R54 | Test |
| D108 | Page | In an open city, one of the three people stands at the nearest scaffold and builds. The other two go on walking. | R54 | By eye |
| D109 | Page | Only the arms, the tool and a few steps move. After a touch a worker runs away like the others, and comes back. | R55 | By eye |
| D110 | Score | If the own cards of the player who finishes give fewer points than those of another, that player is raised to the same number first. Then the 2 extra come on top. | R56 | Test |
| D111 | Page | Each open end of a road has its own worker, 9 of 100 from the edge, who stays. From nine cards a second one stands 32 from the edge. The people who walk come on top of that. | R58 | Test |
| D112 | Page | When a card closes an end or joins two roads, everybody stays on the map. The nearest free worker walks to each new end, and who is not needed walks along the road. | R58 | Test |
| D113 | Page | Everybody has their own speed (0.9 to 1.7 seconds for one stroke), number of strokes (4 to 7) and rest (1.5 to 4 seconds). | R59 | Test |
| D114 | Page | There are four kinds of work, given out in turn: hammer, shovel, carry stones, and lean on the shovel and watch. Who carries stones walks a few steps to and fro. | R59 | Test |
| D115 | Page | The sky has three colours, top, middle and bottom, for each hour of a day: night around midnight (0), crimson dawn at 25%, day from 38% to 62%, crimson dusk at 75%, night from 88%. Between them the colours blend. Clouds take a paler tone of the same colours, and the stars fade out by day. (Changed by D1003 in step 63.) | R60, R61 | Test |
| D116 | Page | The cards that are laid give the hour: a whole game is six days (D224). The sky creeps to it and gets slower as it comes near. A whole day never takes less than 200 seconds. If nobody plays, the sky soon stands still. | R60, R125 | Test |
| D117 | Page | The moon rises at the left at dusk, is highest at midnight, and sets at the right at dawn. A game starts and ends at midnight. It is pale at dawn and dusk and gone by day. | R62 | Test |
| D118 | Page | A shooting star comes 1 to 2 minutes after the one before, by chance, and only while the stars are clear. It starts where the sky is empty, takes 1.3 seconds, and is less than half as bright as white. | R63 | Test |
| D119 | Page | The sky lies behind the map and takes no tap, except the moon (D193). With "Animals move" off, or less motion, hour, moon and colours stay as they are and no shooting star comes. | R64 | Test |
| D120 | Page | At a new game the moon fades out, the sky gets dark in less than two seconds, and the moon fades in where it rises. Time never runs back. | R60, R62 | By eye |
| D121 | Page | The moon is a picture of its own. New colours come twice a second, and its place changes with every picture (D276). Nothing on the map is drawn again for it. | R65 | By eye |
| D122 | Page | One drawing makes the round emblem on the cards, in the bars, in the sentences and in the big points: red with a lion for player 1, blue with a dragon for player 2 (D958). | R66 | Test |
| D123 | Page | In a bar the flag stands on a small light square before the name, so that the red flag is also clear while the name has a red background. It is there from the first moment to the end. | R66 | By eye |
| D124 | Page | Face to face, the bar on the side of player 2 names player 2 first, and the bar on the side of player 1 names player 1 first. | R67 | By eye |
| D125 | Page | In every sentence the flag stands before "Player 1" or "Player 2" and never on another line than the name. A screen reader hears only the name. | R68 | Test |
| D126 | Page | Beside the map the two players stand one above the other, because two names with flags do not fit side by side. On a narrow phone the gain sits on the corner of the name. | R66 | By eye |
| D127 | Pile | For every two lands beside each other or opposite each other on a hole, a card of the pile fits, but not between a road and a lake, a grove or mountains (D554). There a coin helps. (Since step 68 mountains share a card only with water: D1078. A strange land helps there.) | R69 | Test |
| D128 | Pile | Of the 216 ways in which three sides of a hole can look, a card of the pile fits at least 65 (83 before step 10, 118 until step 34, 110 in step 35). The two cards for the holes of the first picture went in step 34. (At least 55 since step 68, and all 216 with a strange land.) | R69 | Test |
| D129 | Controls | No text on the page can be selected, and a long press opens no menu of the browser. | R71 | By eye |
| D130 | Page | A road that ends in the meadow ends at a round temple a little behind the middle of the card, 60 of 100 from where it comes in (81 until step 35). No card of the pile has a land beside such a road any more, so there is room (D559). | R72 | Test |
| D131 | Page | The foot of every house, tree and peak is in its own land or on the meadow, never in another land, and no other land covers it. | R72 | Test |
| D132 | Page | A road lies above the lands beside it. Only a road that ends in a land goes below that land. | R72 | Test |
| D133 | Game | A game is made for 2, 3 or 4 players. After each card it is the turn of the next number, and after the last player that of player 1. | R73, R74 | Test |
| D134 | Score | It keeps one total for each player. Whoever finishes is raised to the most points that any other player gets for it, and then gets the 2 extra. | R78 | Test |
| D135 | Score | It names all players with the most points. Two or more of them win together. | R79 | Test |
| D136 | Pile | The 72 cards can be shared equally by 2, 3 and 4. | R78 | Test |
| D137 | Controls | "Who plays?" has three large buttons with the flags of 2, 3 and 4 players. It opens when the app starts, and after "New game" (D472). | R73 | By eye |
| D138 | Page | Around the table each bar is 76 high and turned to its edge. On a sideways screen the bars of players 2 and 4 take the whole side, and those of 1 and 3 lie between them. On an upright screen it is the other way round. | R74, R75 | Test |
| D139 | Page | Beside each bar, at the right hand of its player, is room for the two buttons "All" and "⋯". They come with the turn, and never lie on the map. | R74, R75 | By eye |
| D140 | Page | A bar holds the own flag and points first, then those of the others, and then the coins. The bar of the player whose turn it is also holds the card and the pile. | R77 | By eye |
| D142 | Page | Emblem 3 is gold with a griffin, emblem 4 green with a deer. Their marked squares are yellow and light green. | R76, R494 | Test |
| D144 | Page | At the end the own bar says "You win!", "You win together!", "You are second.", "third" or "fourth". | R79 | Test |
| D145 | Page | There are bars at the edges only if the shorter side of the screen has at least 600 pixels and the longer one 760. On other screens the flags and points of 3 or 4 players stand in the one panel, without the word "Player". | R80 | Test |
| D146 | Controls | With 3 or 4 players the checkbox is called "Around the table". It is on when a game starts on a touch screen, and off with a mouse. On a phone it is hidden. | R80, R81 | By eye |
| D147 | Page | With 2 players the bars, the panel and "Face to face" are as before. | R81 | By eye |
| D148 | Game | Every player starts with 3 coins. Laying a card on a gold square takes one coin from that player. Nothing else does. | R82, R84 | Test |
| D149 | Board | The ferryman can cross a card that has no road, from a meadow side that meets a road to the opposite side, if that is meadow too with an empty square beside it (D371). | R83 | Test |
| D150 | Board | It lists the squares where the card fits only with a coin, as it is turned now: exactly one side needs the ferryman, and all others fit. It finds both ways round. | R84 | Test |
| D151 | Board | It remembers for each crossed card from which side the ferryman comes. A card is crossed only once. | R84 | Test |
| D152 | Board | The far side of a crossed card counts as a road side: a road fits there without a coin, and meadow does not. | R85 | Test |
| D153 | Landscape | A road goes on across a crossed card, which counts as one card of the road for its owner. The far side is an open end until a card lies there. | R85 | Test |
| D154 | Landscape | The land of a crossed card stays as open as it was: the ferryman closes nothing. | R86 | Test |
| D155 | Game | A coin can be taken when the card in the hand fits somewhere with a coin, in any of its four turns, and the player has one left. Taking it again puts it back. After each card none is taken. | R87 | Test |
| D156 | Game | While a coin is taken, the gold squares can be chosen too. The first choice shows the card with the ferryman there, and only the second one places it and pays. | R87 | Test |
| D157 | Game | A card is revealed only if it fits without a coin, for every player. | R89 | Test |
| D158 | Page | Three coins stand in the own bar, 30 pixels each, and a dashed ring for each one that is spent. Around the table and face to face everybody sees their own all the time. On a phone they stand at the edge of the panel of the player whose turn it is. | R82 | By eye |
| D159 | Controls | A tap on the coins takes one, and another tap puts it back. The keyboard works too. | R87 | By eye |
| D160 | Page | When a coin can be used, the coins get a gold frame that glows softly, and the message says so. A coin that is taken stands higher and is larger. The gold squares have a full gold line and a coin in the middle. | R87 | By eye |
| D161 | Page | The ferryman has his own water, a channel straight across the card with a landing stage at each end. In a lake it runs together with the lake. No house, tree or peak stands in it. | R88 | Test |
| D163 | Page | The boat waits 3 seconds at each end and needs 6.5 seconds to cross. The ferryman has a white beard, a pointed red cap and a pole, and the boat has an eye. | R88 | By eye |
| D164 | Page | People on the road wait at the landing stage until the boat is there, and ride with it. Nobody walks on the water. | R88 | Test |
| D165 | Page | At the far side of a crossing that is still open lie stones and stands one worker, like at every open end of a road. | R85 | Test |
| D166 | Page | When a coin is paid, it turns in the air and falls into the boat, in 1.5 seconds. With "Animals move" off, or less motion, it does not, and the boat stands still. | R88 | By eye |
| D167 | Page | "What scores?" says: "Your road meets a card without a road? Pay him 1 coin, and he carries the road straight across. There must be meadow on both sides of his way, and no card yet behind it. There the road goes on, for everybody!" (The rule since step 24.) | R90 | By eye |
| D168 | Page | During a game the message, its small print and the lines of the waiting bars are not visible, only for a screen reader. At the end they are visible as before.  | R91 | By eye |
| D169 | Page | Around the table a bar shows flags and points without names. The own ones come first and are larger. The player whose turn it is has a filled background in every bar. | R91, R92 | By eye |
| D170 | Page | Around the table all bars have the same length, at most 680, in the middle of their edge, whoever has the turn. Where the pile and the card lie, the waiting bars keep the place free, so points and coins never move. When less than 650 is free, the flags are 28 instead of 34. | R92 | Test |
| D171 | Page | The bar of the player whose turn it is has the lighter blue #356a94, the waiting ones the dark blue of before. In the one shared panel only the filled name shows whose turn it is. | R92 | By eye |
| D172 | Page | A small round arrow on the card in the hand shows that a tap turns it. When the card fits nowhere as it is turned now, the arrow is gold and pulses. | R93 | By eye |
| D174 | Score | For what was finished last it tells the points of each card. A card in two finished landscapes gives one sum. Everything else that the finisher gets, the 2 extra (D14) and what raises them (D110), is one more number for the last card, also when that card is not a part of what the ferryman finished. | R94 | Test |
| D175 | Page | Each card with points shows "+" and its number in the middle, on the colour of its owner and with the flag, 47 by 26 on a card of 100 (72 by 40 before step 21). Below it the last card shows the extra points, with a star and a gold line. | R94, R50 | By eye |
| D176 | Page | Around the table and face to face, each number is turned to the player who gets it. | R94 | By eye |
| D177 | Page | The numbers stay for 3 seconds, also when the next card is revealed sooner. They take no tap and lie only on cards, never on a square. The gain beside the total stays as in D102. There are no big signs beside the bars any more. | R95 | By eye |
| D178 | Page | While the card is only shown on a square, the same numbers show, paler, what it would give there. Nothing counts yet. | R94 | By eye |
| D179 | Controls | The keys + and − change the size of the map one step, like the buttons before. The wheel, two fingers and "All" stay as they were. | R96 | By eye |
| D180 | Page | Only "All" and "⋯" stand beside a bar around the table, one above the other, in a strip 44 wide instead of 92. Face to face on a sideways tablet both panels are 102 longer. | R96 | By eye |
| D181 | Board | A bridge can cross a card that has a road, if the side where the paid road comes and the opposite side are both meadow, and no card lies beyond the opposite side. That card is not crossed yet. | R97, R98 | Test |
| D182 | Board | It offers the squares for a bridge together with those for the ferryman, both ways round, and remembers the crossing in the same way. The far side then counts as a road side. | R97, R98 | Test |
| D183 | Game | A bridge costs one coin, like the ferryman. A coin can be taken when either of them helps. | R98 | Test |
| D184 | Landscape | A card with a bridge has two roads: its own, and the one from side to side over it. Each one is followed and finished by itself. A card counts once in a road, also if that road crosses itself there. | R98, R99 | Test |
| D185 | Score | A card with a bridge gives its owner a point in each of the two roads. If one card finishes both, both count. | R99 | Test |
| D186 | Page | The bridge is of pale stone, 21 wide on a card of 100, with a wall and two round posts on each side. The road below goes into a dark arch on both sides. | R97, R100 | By eye |
| D187 | Page | People on the road below are drawn under the bridge, those on the bridge over it. Nobody changes from one road to the other. | R100 | Test |
| D188 | Page | The guard stands 13 from the side where the paid road comes. He has a round shield, a red plume, a bronze helmet and a spear, which he holds across the road. | R101 | By eye |
| D189 | Page | Who comes to him waits. He stamps his foot, and after 1.6 seconds he steps aside and lifts the spear. When nobody has been near for a second, he stands in the way again. People who run after a touch do not wait. | R101 | Test |
| D190 | Controls | A tap on the guard knocks off his helmet: it flies in a curve, lies beside him, and is on again after 4.2 seconds. A marked square always gets the tap first. With "Animals move" off nothing happens. | R101 | By eye |
| D191 | Page | When a bridge is paid, the coin turns in the air and falls to the guard. | R101 | By eye |
| D192 | Page | "What scores?" says: "Does that card have a road of its own? Then it needs a bridge, and meadow on both sides. None shall pass the guard, but for 1 coin he lets your road over. The two roads stay two roads." | R102 | By eye |
| D193 | Controls | A tap that meets no card, no square and no panel, and is on the moon or at most 28 pixels from its middle, goes to the moon. Any other tap works as before. | R103, R105 | Test |
| D194 | Page | After a tap the moon opens its eyes and looks at the shell. The shell starts behind a card of the map, climbs in an arc with a trail of smoke, and hits an eye after 1.9 seconds: the right one when it comes from the right, the left one when it comes from the left. | R103 | Test |
| D195 | Page | The moon pulls a face with the shell in its eye, shakes it loose after 4.4 seconds, and the shell falls and fades. The moon closes its eyes, and after 8.6 seconds everything is as before. | R103, R104 | Test |
| D196 | Page | While a shell flies, another tap on the moon does nothing. | R104 | Test |
| D197 | Page | No shell flies when the moon is less than half clear, with "Animals move" off, with less motion, or while the old world falls. Switching off or a new game takes away a shell that flies. | R106 | Test |
| D198 | Page | Shell and smoke lie in the sky, behind the map, and take no tap. | R105 | By eye |
| D199 | Page | Without a tap the moon sleeps with closed eyes and a small smile, and does not move. | R104, R107 | By eye |
| D200 | Page | The shell is a clay-coloured one with a painted band and one round window, like a Greek vase. The moon keeps its colours and craters. | R107 | By eye |
| D201 | Card | A card with three road sides has three roads, each with one side. They do not touch each other. | R108 | Test |
| D202 | Landscape | A road that comes to a T is closed there. The other two roads of that card stay open until their own ends are closed. | R108 | Test |
| D203 | Score | The T gives its owner 1 point for each of its roads that is finished, with the extras as always. One card can finish three roads at once. | R108 | Test |
| D204 | Page | The three roads end at a round paved square, 16 of 100 around a well with a red roof. It stands 4 of 100 away from the side without a road, so that no lake, wall, tree or peak touches the well. | R109 | By eye |
| D205 | Page | People on a road of a T turn back at the square. | R109 | Test |
| D206 | Pile | Cards with a land on three sides: CCCM, CCCO, LLLC, LLLM, OOOL, MMMO 1, CCCR 2 (D553, D554). CCCP went in step 54. (CCCM and MMMO went in step 68.) | R110 | Test |
| D207 | Page | On a card with a land on three sides the border goes in one bow around the meadow. | R110 | By eye |
| D208 | Pile | Each of the four lands has cards from side to side with meadow on the other two: CPCP, LPLP, OPOP and MPMP, 3 each (2, 3, 4 and 4 since step 54, D803). (MPMP 6 since step 68.) | R111 | Test |
| D209 | Landscape | The two sides of such a card belong to one landscape, also when a road crosses it. | R111, R112 | Test |
| D210 | Page | A land from side to side is narrow in the middle, so one sees what a road would cross. | R111 | By eye |
| D211 | Board | A coin lets a road cross such a card from one meadow side to the other, if no card lies on the far side yet. | R112 | Test |
| D212 | Card | A crossing has a balloon if the card has no road and has mountains on both sides of its way. Otherwise a card without a road has the boat. | R113 | Test |
| D213 | Page | The balloon is red, white and gold, with a basket and a shadow on the mountains. It waits 3 s and flies 6.5 s, like the boat, and people ride in the basket. No water is dug, and the peaks stay, except where it lands. | R113 | By eye |
| D214 | Pile | The pile has 96 cards, so that 2, 3 and 4 players get the same number. See "The 96 cards". | R114 | Test |
| D215 | Pile | At least 70 of the 216 holes with three sides have a card that fits (140 until step 33, 130 in step 34, 120 in step 35). The hole with city at the top, mountains at the left and meadow at the bottom has none any more. (At least 60 since step 68, and all 216 with a strange land.) | R115 | Test |
| D216 | Page | "What scores?" has one short paragraph with a picture for the balloon and one for the market. | R116 | By eye |
| D217 | Page | A tapped balloon needs 3.4 s to rise, at most 2.6 cards high, while it shrinks to a tenth. It is a star for 2.6 s, and floats back in 4 s to where it was. A tap in between does nothing, nor does one when nothing moves. | R117 | Test |
| D218 | Page | While a balloon is in space its time stands still. Who rides stays in it and flies along, and nobody gets on or off. | R117 | Test |
| D219 | Controls | A tap on a balloon goes to it, but a marked square in front of it gets the tap first. | R117 | Test |
| D220 | Pile | Four cards have a land on just two sides that touch, one of each kind (5 until step 33, none until step 37, D611). 14 have one land on two opposite sides, 9 on three sides, and none on all four (D553). | R118 | Test |
| D221 | Pile | At least 70 of the 216 holes with three sides have a card (150 until step 33, 130 in step 34, 120 in step 35). (At least 60 without the strange lands since step 68, all 216 with them.) | R119 | Test |
| D222 | Page | A road that comes to a land on the other three sides ends at its shore, wall or edge, and the land lies above the end of the road. | R120 | By eye |
| D223 | Page | Beside a land that goes from side to side, another land reaches only 29 of 100 into the card (34 elsewhere), so that no cape touches a house or a tree there. | R72 | Test |
| D224 | Page | One game has six days. Every sixth of the pile is one day. | R125 | Test |
| D225 | Page | The sun rises at the left at dawn, is highest at noon, and sets at the right at dusk. It is gone at night. It is golden by day and red when it is low. It is never brighter than the land. | R121 | Test |
| D226 | Page | The sun has 16 rays and a face with closed, smiling eyes. It is 1.15 times as large as the moon. | R121 | By eye |
| D227 | Controls | A tap that meets no card, no square and no panel, and is on the sun or at most 28 pixels from its middle, goes to the sun. Any other tap works as before. | R122, R124 | Test |
| D228 | Page | After a tap Icarus starts behind a card, climbs in an arc and is beside the sun after 3.2 seconds. He comes where the fewest cards hide him: left, right or below the sun. | R122 | Test |
| D229 | Page | Between 3.6 and 5.5 seconds his 16 feathers fall out one by one, from the tips. They sail down slowly and fade. For a moment he hangs in the air and waves his bare arms. Then he falls. | R122 | Test |
| D230 | Page | A piece of the sea comes at the bottom of the free part of the screen, where the fewest cards hide it. He hits it after 7.5 seconds with a splash. When he is home the sea fades. | R122 | Test |
| D231 | Page | He comes up with wet hair and red cheeks, blows out some water, and swims towards the middle of the map. After 12.6 seconds all is over. | R123, R124 | Test |
| D232 | Page | The sun opens its eyes and follows him, gets worried when he is close, cannot look when he hits the sea, and smiles when he comes up. The sky stands still while he flies. | R123 | By eye |
| D233 | Page | While he flies another tap does nothing. He does not fly at night, with "Animals move" off, with less motion, or while the old world falls. He is taken away when one of these begins. | R124 | Test |
| D234 | Page | "Who plays?" also has "Or play alone", with the heads of the Owl and the Fox. | R16 | By eye |
| D235 | Controls | A tap on the Owl or the Fox starts a new game against it. While the computer has the turn, card, pile, coins and squares take no tap. Moving the map, touching animals, moon and sun and the menu still work. | R16 | Test |
| D236 | Game | It can have a rival, who is always player 2. When it is player 2's turn it asks the rival for a move and carries it out with the same steps as for a person: reveal, turn, coin, place. | R16 | Test |
| D237 | Rival | It tries every turn of its card on every square where it fits, and with a coin, if it has one, on every square where that helps. It answers with one of these moves. | R16 | Test |
| D238 | Rival | The Owl first notices only some squares: each with 4 chances in 10, but always at least one. Of these it takes the move with the most points for itself now, plus something for each own card in what stays open, plus up to 6 points by chance. A coin must bring 3 points more. It never looks at the points of the player. | R126, R177 | Test |
| D239 | Rival | The Fox notices each square with 2 chances in 10, but in one turn of three all of them (D630). It gives each move a value: its points minus a quarter of the points of the player (D628), and for every open landscape how likely the cards left can close it, who would close it, and what each would get. A coin it keeps is worth 2 points. | R127, R177 | Test |
| D240 | Rival | With its 6 best moves the Fox looks further: 12 times it imagines an order of the cards left, plays the next turn of the player and its own, and takes the average. It uses the same 12 for all 6 moves. After about one second it stops and takes the best move so far. | R127 | Test |
| D241 | Rival | In simulated games the Fox wins at least 60 of 100 against the Owl, and the Owl wins at least 80 of 100 against moves by chance. An Owl that notices half of the squares stands in for a person: it wins 55 to 80 of 100 against the Owl and 40 to 60 against the Fox. | R126, R127, R177 | By eye, in a simulation: too slow for the tests |
| D242 | Pile | It tells how many of each kind are left, in the order of the alphabet, so nobody can learn the order of the cards from it. | R128 | Test |
| D243 | Game | It gives the rival the kinds of card that are left, and not the pile. | R128 | Test |
| D244 | Rival | With the same map, card and kinds left, and the same chance, it chooses the same move, whatever order the hidden cards have. | R128 | Test |
| D245 | Page | The computer reveals after 1.1 seconds, shows its card for 1 second (the Fox 1.5), a coin 0.9 seconds longer, then the square for 0.6 seconds, and lays it. The Fox thinks in small pieces between two pictures. | R129 | By eye |
| D246 | Page | The last card of the computer has a blue line around it until the next card is revealed. | R129 | By eye |
| D247 | Page | In the bar stands the flag and then the head of the Owl or the Fox, instead of "Player 2". It looks up while it thinks and smiles when it got points. Player 1 is "You". At the end the bar says "You win" or "The Fox wins". | R130 | Test |
| D248 | Page | The icon for the home screen is a picture of 180 by 180 pixels inside the page, with no clear parts. The page gives its name, "Estaca", and asks for the full screen. | R131 | Test |
| D249 | Pile | 96 cards: 88 without a labyrinth and 8 with one (H): HPPP 6 and HPHP 2. (8 of 96 since step 68, HPPP only: D1078.) | R132, R194 | Test |
| D250 | Board | A labyrinth is a land like the others: it fits only beside a labyrinth. | R132 | Test |
| D251 | Page | Every card with a labyrinth has its own maze of 8 by 8 rooms, where every room can be reached. The gates in the sides are always rooms 3 and 6, so the ways of two cards meet. Ochre floor, dark red walls, the horns of a bull on a red pillar. | R132 | Test |
| D252 | Page | With 96 cards midnight comes after every 16 cards. | R132 | Test |
| D253 | Landscape | It follows a labyrinth from card to card like every land. | R133 | Test |
| D254 | Score | A labyrinth gives 3 points a card, 9 from 5 cards on, and 2 extra for the last card. | R133 | Test |
| D255 | Minotaur | He gets out when a labyrinth is finished, on the card that finished it. While he is out another labyrinth gives only points. | R134, R195 | Test |
| D256 | Game | After a card is laid and its points are counted, it tells the Minotaur that the turn is over. On the turn when he gets out he does not walk yet. | R134, R139 | Test |
| D257 | Minotaur | He chooses the nearest open land with one free square that he does not stand in, counted in cards to walk. He takes one where he was in the last four turns only if there is no other. He keeps this goal until he is there or the land is no longer nearly finished. Without a goal he goes to the newest card. The same map gives the same way. | R135 | Test |
| D258 | Minotaur | He refuses a card on the eight squares around him, and on no other square (D436). | R136 | Test |
| D259 | Board | It does not count a square that he refuses as one where a card fits, neither without nor with a coin. | R136 | Test |
| D260 | Page | On a square that only he refuses it shows a dark square with a dashed line and the head of a bull. It takes no tap. | R137 | By eye |
| D261 | Minotaur | He refuses nothing while no card of the pile and not the one in the hand would fit anywhere else. | R138 | Test |
| D262 | Game | When a card is laid, only the card, its points and its coin change. The game goes on as long as a card fits, beside him too if it must be. | R138 | Test |
| D263 | Minotaur | A card with a temple brings Circe: the end of a road in a meadow, or the card that is all city. That is 4 of the 96 cards (11 in step 35). If the pile has none left and she is not there, she comes from the temple that was laid last, on his next turn. | R139 | Test |
| D264 | Minotaur | After every turn first he goes one card, then she goes up to two, the shortest way. She stops when she is on his card. | R139, R140 | Test |
| D265 | Minotaur | On the same card he becomes a princess and Circe goes home. He refuses nothing any more. Every princess goes to a neighbouring card after every turn, by chance. | R140 | Test |
| D266 | Page | The meeting takes about 5 seconds: Circe is there after 2.6, sparks, pink smoke at 2.9, then the princess turns around once with stars. She has a crown and still two very small horns. | R140 | By eye |
| D267 | Game | When she reaches him, whoever laid her temple gets 5 points. | R141 | Test |
| D268 | Score | It adds a reward to one player. | R141 | Test |
| D269 | Page | The 5 points stand with a star on the card of the temple for 3 seconds, after the smoke. | R141 | By eye |
| D270 | Page | He gets out after 2.7 seconds, when the points of the labyrinth have nearly gone, and is 1.35 times as large as he is drawn: as high as two thirds of a card. A way of one card takes 1.6 seconds. The next player can go on at any time. | R134, R142 | By eye |
| D271 | Page | Whoever walks on a road less than 75 of 100 away from him runs away. With "Animals move" off all stand still at their places. | R142 | By eye |
| D272 | Controls | A tap on him, Circe or the princess goes to them and changes nothing in the game: he snorts, she casts sparks, the princess dances. A marked square always gets the tap first. | R142 | Test |
| D273 | Rival | It lays no card that he refuses. On its copy of the map the Minotaur and Circe go on after every move from which it plays on. | R143 | Test |
| D274 | Rival | The Fox counts the 5 points of a temple that brings Circe while he is out. | R143 | Test |
| D275 | Page | "What scores?" has a line for the labyrinth, one for the Minotaur and one for Circe, with their pictures. | R144 | Test |
| D276 | Page | The moon and the sun get a new place with every picture, and never go more than 0.3 pixels at once on a tablet. Only the colours of the sky wait for half a second. | R147 | Test |
| D277 | Page | The points on a card are 65% of their former size. On the last card, points and extra points stand one above the other and do not cover each other. | R148 | Test |
| D278 | Controls | When the thinking of the Owl or the Fox fails, it plays the best move that it has found so far, and the console names the fault. | R145 | Test |
| D279 | Page | The numbers in "What scores?" are those of the rules: points a card, how many cards are big, the 2 extra, the coins and the reward for a temple. | R145 | Test |
| D280 | Page | Page is made of six classes with one job each: Page, View, Painter, Life, Sky and Banner. No function has more than 50 lines. | R145 | By eye |
| D281 | Page | Recorded games on eight kinds of screens show the same after every step as before the clean-up. | R146 | By eye: a program compares them, and it is not part of the repository |
| D282 | Civilisation | It is there only when a game starts with the extension, and stays until the game ends. Without it nothing in the rules asks for it. | R149 | Test |
| D283 | Civilisation | A card that finishes an olive grove, a lake, mountains or a labyrinth brings goods to its owners: see D1142 and D1143. One card that finishes two lands gives the goods of both. A city or a road gives none. | R150 | Test |
| D284 | Civilisation | A finished city and a finished lake have one building place each, also if the ferryman closes them. A player can build there if one of its cards is theirs and nothing stands there yet. | R151 | Test |
| D285 | Civilisation | A theatre costs stone and wood, in a city. An agora costs stone and fish, in a village. A harbour costs wood and fish, at a lake. A taverna costs wood and oil, in a grove. Building takes the goods away. | R152 | Test |
| D286 | Civilisation | It says what a player can build at a place: only what belongs to this kind of land and what they can pay for. | R153 | Test |
| D287 | Civilisation | A finished road is a trade road if its cards show a city and a grove, a lake or mountains, or a second card with a city or a village (D556). A card that the road crosses for a coin counts too. A labyrinth does not. | R154 | Test |
| D288 | Civilisation | In the evening each trade road gives 1 point to every player with a card in it, once for each road. It gives 2 if one of its cards belongs to a city with a building, whoever built it. | R155 | Test |
| D289 | Civilisation | In 300 simulated games of two it gives between a sixth and a third of all points, and who leads after half the cards wins at most 5 in 100 games more often than without it. | R156 | By eye: a simulation, because it takes too long for a test |
| D290 | Game | It starts with or without the extension, for two, three and four players and against the computer. | R149, R158 | Test |
| D291 | Game | A player builds before they reveal a card, as often as D470 says. Building does not end the turn, and whoever reveals a card builds no more in this turn. | R151, R153 | Test |
| D292 | Game | Evening comes six times: when a quarter of a day is left, with 96 cards after card 12, 28, 44, 60, 76 and 92. First the card counts, then the trade roads, also a road that this card has just finished. | R155 | Test |
| D293 | Score | A theatre adds 6 points for its owner, an agora 3, a harbour 4, a taverna 3 and a great temple 6. | R152 | Test |
| D294 | Score | The points of an evening are added for each player, apart from those of the last card. | R155 | Test |
| D295 | Rival | The Owl builds as soon as it can, when it does not give: what brings it most points. | R158 | Test |
| D296 | Rival | The Fox builds first in a city that the other player can also use, or on the best trade road. When it lays a card it also counts goods, building places and trade roads, for itself and for the other. It still wins at least 60 of 100 games against the Owl. | R158 | Test |
| D297 | Page | "Who plays?" has a checkbox "Civilisation: goods, buildings and trade". It is off at first, and remembers the last choice on this device. | R149 | Test |
| D298 | Page | A new good rises from its land, waits a moment and flies to its place in its owner's chest in about 2.4 seconds. The next player can go on at once. Where all share one panel, it flies to the flag of its owner. | R150 | By eye |
| D299 | Page | The chest is one line in the bar: a coin, wood, oil, fish and stone, each with its number behind it. A 0 is grey, and a coin that is spent is a dashed ring. When a coin helps, only the coin glows, and a coin that is taken stands higher. Without the extension the three coins stay as they were. Where all share one panel, it shows the goods of the player whose turn it is. | R150, R157 | By eye |
| D300 | Page | On the turn of a player who can build at a place, a hammer in a ring stands there, which swells and shrinks. Nothing else marks a place. | R151, R153 | By eye |
| D301 | Page | After a tap on the hammer, the buildings that one can pay for stand in a fan over the place, turned to the player, each with its price in goods and its points. | R153 | By eye |
| D302 | Page | The new building grows out of the ground in about a second, with the flag of its owner and its points. It stands on the map as a real building until the end of the game. | R152, R176 | By eye |
| D303 | Page | On every trade road a donkey with two jars walks up and down. With "Animals move" off it stands still. | R154 | By eye |
| D304 | Page | In the evening the points of the trade roads stand on the cards of the roads for 4 seconds, turned to their owners, with a gold line around the road. The points of the last card come first, for their 3 seconds. | R155, R178 | By eye |
| D305 | Page | The bars have the same size on every turn, with and without goods, on all layouts. The panel at the side of a wide screen is 40 pixels higher in a game with the extension, because the chest needs its whole width. | R157 | By eye |
| D306 | Page | The head of the Owl or the Fox stays as it is. One sees its city shine for a moment before it builds. | R158 | By eye |
| D307 | Page | "What scores?" has a part "Civilisation" with goods, buildings and trade roads, only when the extension is on. Its numbers are those of the rules. | R159 | Test |
| D308 | Controls | The checkbox works with a mouse, a finger and the keyboard. | R149 | Test |
| D309 | Controls | A tap on a shining place opens the fan, and a tap on a building builds it. A tap anywhere else, or on the pile, closes the fan and builds nothing. The keys Tab, Enter and Escape do the same. | R153, R174 | Test |
| D310 | Ages | A game with the extension starts in the Bronze Age. The Archaic Age follows, then the Classical Age and, since step 46, the Hellenistic Age. The age is the same for everybody and never goes back. | R160 | Test |
| D311 | Ages | Athena needs 6 stones for the Archaic Age, and then 13 new ones for the Classical Age. Stones that are too many do not count for the next age. After the Classical Age she needs nothing more. | R161 | Test |
| D312 | Ages | Anything built adds 1 white stone, a gift 3 in the colour of the giver. A wonder adds none. | R161, R162 | Test |
| D313 | Ages | A gift brings 3 points at once. When the age begins for which it was given, it brings 6 more. If that age never begins, it brings nothing more. | R163 | Test |
| D314 | Ages | It names whoever gave most for the age that begins. If two gave the same, or nobody gave, it names nobody. The gifts are counted from 0 again for the next age. | R164 | Test |
| D315 | Ages | In simulated games neither a player who only builds nor one who only gives wins more than 60 of 100 against the other, or against the four mixed ways. | R169 | By eye: a simulation, because it takes too long for a test |
| D316 | Ages | In simulated games of two without gifts the Classical Age comes in at most 70 of 100 (D450). If all give whenever they can, it comes in at least 80 of 100. | R170 | By eye: the same simulation |
| D317 | Civilisation | It has an age only with the extension. After every building and every gift it tells Ages. | R160 | Test |
| D318 | Civilisation | A gift takes three different goods (D412) from the player at turn, also when they have no place to build. It is refused without them. (Until step 46 also in the Classical Age, D685.) | R162 | Test |
| D319 | Civilisation | Ships are those of the harbours that somebody built and those on new cards, which belong to whoever laid the card. From the Archaic Age on, every evening each one gives its owner 1 point, from the first ship on (D394). | R167 | Test |
| D320 | Civilisation | In the Classical Age a player with any three different goods can build a wonder on finished land with a card of their own: the lighthouse in a lake, the oracle in mountains, the stadium in a grove. The place must have no building (D401). It takes one of each of the three. Each wonder comes once in a game. | R168 | Test |
| D321 | Civilisation | A treasury gives whoever lays its card one good: the one they have least of. Of two that are equal it is wood before oil before fish before stone. | R168 | Test |
| D322 | Civilisation | In 300 simulated games of two it gives at most 45 of 100 points, and who leads after half the cards wins at most 5 in 100 games more often than without the ages. | R171 | By eye: a simulation |
| D323 | Game | Before they reveal a card, a player can build, give and build a wonder. None of them ends the turn. | R162 | Test |
| D324 | Game | When an age begins it brings the new cards into the pile. Whoever gave most reveals one of them on their next turn, also if that is this one, if one fits anywhere. | R164 | Test |
| D325 | Game | The evening comes after the same cards as before, also with new cards in the pile. | R167 | Test |
| D326 | Pile | When an age begins, its new cards and its temples (D577) take the place of half of the next cards, chosen by chance, in a random order: 8 of 16, and 7 of 14. With fewer cards left it is half of them. The number of cards stays the same. | R166 | Test |
| D327 | Pile | It can give the next new card that fits, before the others. | R164 | Test |
| D328 | Card | A new card fits like any other, by its four edges. | R166 | Test |
| D329 | Card | It knows whether a ship lies on it. All 6 cards of the Archaic Age have a lake and a ship. | R167 | Test |
| D330 | Card | It knows whether a treasury stands on it. All 6 cards of the Classical Age have a meadow side and a treasury there. | R168 | Test |
| D331 | Score | The 3 points of a gift count at once, and the 6 when the age begins, before anybody reveals the next card. | R163 | Test |
| D332 | Score | The points of ships and agoras are added in the evening, with those of the trade roads. | R167, R178 | Test |
| D333 | Score | A wonder adds 12 points for its owner. | R168 | Test |
| D334 | Rival | The Owl gives as long as it has not given more than the other player. Otherwise it builds what gives it most. | R172 | Test |
| D335 | Rival | The Fox gives early in the game as long as the other keeps up, and later only when Athena is nearly finished, at most three gifts away. Otherwise it builds. | R172 | Test |
| D336 | Rival | In the Classical Age both keep three different goods for a wonder as long as one is left and at least 8 cards are hidden. Whoever has goods for a wonder and more than enough besides gives (step 46, D694). | R172 | Test |
| D337 | Page | Athena stands on a small island in the sky, at the top left of the map, built from rows of stones, with an outline for what is missing. In the Archaic Age she gets her spear and shield. In the Classical Age she stands finished, in gold. | R161 | By eye |
| D338 | Page | Athena has a ring in the colour of the player at turn when they can give. After a tap, the three goods stand below her, turned to them, with three stones of their colour. | R162 | By eye |
| D339 | Page | New stones grow in about a second, and +3 stands below Athena for 4 seconds. When the age begins, the 8 points for each gift stand there after the welcome. | R161, R162 | By eye |
| D340 | Page | The welcome opens 1.3 seconds after the last column, turned to the player at turn. It shows the name of the age, three of the new cards, what one can do now, what each player gets for gifts, and who gets the first new card. | R165 | By eye |
| D341 | Page | While the welcome is open the game waits, also the Owl and the Fox. It never closes by itself. | R165 | Test |
| D342 | Page | A new card shows its ship or its treasury in the hand, on the squares and on the map. | R166 | By eye |
| D343 | Page | From two ships on, dotted lines join them and a ship sails to and fro. In the evening their points stand there for 4 seconds. With "Animals move" off the ship stands still. | R167 | By eye |
| D344 | Page | A land where one can build a wonder shows a hammer, a lake also if a harbour stands there. The wonder stands in the fan with its three goods. On the map it is a fifth larger than it is drawn. | R168 | By eye |
| D345 | Page | "What scores?" explains buildings, temples, Athena, gifts, ships and wonders, only when the extension is on. Its numbers are those of the rules. | R173 | Test |
| D346 | Controls | A tap on Athena, when she shines, opens the price, and a tap on the price gives. A tap anywhere else closes it and gives nothing. The keys Tab, Enter and Escape do the same. | R162 | Test |
| D347 | Controls | The round arrow turns the welcome to the next player: half a turn for two players, a quarter turn for three and four around the table. "Enter the age" closes it. | R165 | Test |
| D348 | Rival | The Owl and the Fox choose between a building and a temple that grows by the points they still get from it, also in the evenings to come. | R172, R174 | Test |
| D349 | Civilisation | Every evening an agora gives its owner 2 points, in every age (1 until step 60). | R178 | Test |
| D350 | Civilisation | A player who laid a card with a small temple can make it grow once, for one stone and one oil, to a great temple. The road does not have to be finished. | R174 | Test |
| D351 | Civilisation | Theatre, agora, harbour, taverna and a temple that grows add a white stone to Athena. | R174 | Test |
| D352 | Score | A temple that grows adds 6 points for its owner. | R174 | Test |
| D353 | Minotaur | With a great temple on the map, whoever it belongs to, Circe goes three cards a turn instead of two. | R175 | Test |
| D354 | Minotaur | He refuses no square that is one of the eight around a great temple. | R175 | Test |
| D355 | Page | The small temple becomes a larger one on steps, and then a great one with fires and gold, on the same card. | R174, R176 | By eye |
| D356 | Page | A wonder or a harbour stands on the card with most of its land, and not on one with a small temple if there is another card. | R176 | Test |
| D357 | Game | A deed before the card is a building, one growth of a temple, a gift or a wonder. (Before step 29 there was one in a turn.) | R162, R174 | Test |
| D358 | Page | A poke while she is being built: her upper stone wobbles for a second, and the stonemason comes out beside her and shakes his fist for 2.6 seconds. When she is finished: she raises an eyebrow, and her owl leaves her hand, flies a round over the map in 5 seconds and lands again. A second poke meanwhile does nothing, and with "Animals move" off nothing happens. | R179 | By eye |
| D359 | Controls | When Athena shines, a tap belongs to the gift. Only when she does not shine it is a poke. A poke says nothing to the rules. | R179 | Test |
| D360 | Page | The rooms of a labyrinth are the same 8 by 8 on each card as in its picture, with the same doors. A room counts if it lies inside the outer wall. All these rooms of a card are joined, and two cards are joined at their gates. | R180 | Test |
| D361 | Page | Ariadne goes from room to room through doors only, 17 hundredths of a card in a second. She chooses a room by chance, rests there for half a second to two seconds, and goes on. She never goes through the room where he hides. | R180 | Test |
| D362 | Page | Her door is at the outer wall of the first card, on the side of the meadow. The thread is tied there. It goes through every room of her way once, gets longer in a new room, and shorter when she goes back. | R180 | Test |
| D363 | Page | She wears white and turquoise and has dark hair, a gold band and a ball of red thread. She is as tall as the people on the roads. | R180 | By eye |
| D364 | Page | He hides at the end of a way, more than two rooms from her, if there is such a place. One sees a dark room, two yellow eyes and the tips of two horns. The eyes look at her and blink about every four seconds. | R181 | By eye |
| D365 | Page | After a tap his head comes up for 1.7 seconds, shakes and snorts. 1.1 seconds later his eyes open in another place, more than three rooms from the last one, if there is one. | R182 | Test |
| D366 | Page | After a tap Ariadne jumps and stands still for a third of a second. Then she runs, 66 hundredths of a card in a second, to a room far away from him, and never past him. | R182 | Test |
| D367 | Controls | A tap on this labyrinth goes to it. A marked square, a hammer or somebody who stands there gets the tap first. On another labyrinth the tap does what it did before. A tap while he looks out does nothing. | R182 | Test |
| D368 | Page | When the labyrinth is finished, she goes on for 2.6 seconds, until he leaps out. Then she runs along her thread to the door, waves for 3.2 seconds and fades. The thread stays until a new labyrinth begins. | R183 | Test |
| D369 | Page | Without movement she stands in the labyrinth, his eyes are open, and a tap does nothing. In a finished labyrinth lies only the thread. | R184 | Test |
| D370 | Page | The newest labyrinth is the one with the card that was laid last. A new card in it changes nothing for her, unless her room is gone. His eyes are there unless a Minotaur is out: from the start, and again when the last one is a princess. | R185, R195 | Test |
| D371 | Board | A road can cross a card for a coin only if both the side where it comes and the opposite side are meadow, and no card lies beyond. It holds for boat, balloon and bridge, and both ways round. | R186 | Test |
| D372 | Landscape | A coin finishes only roads, and whatever the new card finishes by itself. Every finished land has at least two cards. (Except beside a strange land: D1075.) | R186 | Test |
| D373 | Page | "What scores?" says that there must be meadow on both sides of the way, and that the ferryman never goes where a land touches the road. It also tells of the eyes in the labyrinth. | R186 | By eye |
| D374 | Rival | The Owl and the Fox find their crossings with Board, as a person does. In simulated games each of them pays at least one coin in most games. | R187 | Test |
| D375 | Civilisation | For each player it says for every building, for a gift and from the Classical Age on for every wonder that is left: the price, which goods are there, whether they have a place for it, and whether they can do it now. | R189 | Test |
| D376 | Page | The price list lies in the middle, at most 440 pixels wide, turned to the owner of the chest, with a line in their colour. Each line shows the building, its goods, its land and its points. What is there has a green tick, what is missing is pale with a dashed ring. What can be built now is gold. | R188, R189 | By eye |
| D377 | Page | Below stands: "You build before you reveal a card, as often as your goods last." | R189 | By eye |
| D378 | Controls | A tap on any chest opens the list of its owner, also when it is not their turn, and a tap anywhere closes it. A tap on a gold line closes it and opens the choice at the place, or at Athena. | R188, R189 | Test |
| D379 | Controls | While a coin helps, a tap on the coin takes it or puts it back, and a tap on the goods opens the list. Without the extension a tap on the coins does what it did before. | R190 | Test |
| D380 | Page | The chest looks as before. The computer player has no list. | R190 | By eye |
| D381 | Page | The letters Commissioner (one file for all weights) and GFS Didot stand inside the page. No address of another server is in it. | R191 | Test |
| D382 | Page | At the feet of Athena stands how many stones are missing until the next age. When she is finished it is gone. | R192 | Test |
| D383 | Page | Sizes on the map, compared with the drawing: theatre 1, agora 0.78, harbour 0.95, taverna 0.95, great temple 1, wonders 1.2. Nothing is wider than its card. | R193 | Test |
| D384 | Minotaur | Once he is a princess, the next finished labyrinth lets a new one out, with a new way and no goal. Circe can come again. The princesses are kept in the order in which they came. | R195 | Test |
| D385 | Pile | Every card with a labyrinth has it on one side or on two opposite sides. (Only on one side since step 68: D1078.) | R194 | Test |
| D386 | Page | Every princess has her own picture and gets her own taps. Only the newest one comes out of the smoke. | R195, R142 | Test |
| D387 | Page | The own plate: flag 42 and points of 31 pixels on the strong colour of the player. The others: flag 27, points 19, no box. The chest: five pictures of 33 pixels, each with its number below. Card and pile 62. Nothing overlaps with four players and points up to 999, on every layout and in the shortest bar. With four players around a table the sizes are 38 and 28, and 24 and 17; in bars shorter than 650 they are 28 and 22, and 20 and 16. | R196 | Test |
| D388 | Page | On a phone all plates stand in one row, and below them card, pile and chest. Beside the map the plates stand two by two. | R196 | By eye |
| D389 | Page | Colours: red #d62f1f, blue #1f5fd0, yellow #f7b500, green #00915a, the same in the bars, on the flags, on Athena's stones and on the points. | R197 | Test |
| D390 | Page | An ivory border (#fffbe8, 3.5 pixels) stands around the plate of whoever has the turn: in their own bar, or on the shared panel. No other bar shows it. | R198 | Test |
| D391 | Civilisation | Evenings come at three quarters of each of six equal days. A trade road pays 1, or 2 with a building in its city, an agora 2 (1 until step 60), a ship 1. The other buildings: D941. | R199 | Test |
| D392 | Page | A whole day takes at least 200 seconds. Sun and moon creep at most about 12 pixels a second on a tablet. Icarus still has his whole flight. | R199 | Test |
| D393 | Civilisation | From the Archaic Age on every ship pays its owner, from the first one on. | R200 | Test |
| D394 | Page | Each ship glides to and fro on its own lake, about 18 of 100 wide, in 22 seconds each way. No lines. In the evening its points stand above it. | R200 | Test |
| D395 | Game | When an age begins, every player has 3 coins. | R201 | Test |
| D396 | Page | At most two walkers on a road, one for every four cards, a second worker only from nine cards on, and two people in a city. | R202 | Test |
| D397 | Page | The theatre stands at the point of its city that is nearest to the middle of all its cards. A card with much city is preferred to the line between two cards. | R203 | Test |
| D398 | Page | The small temple is 1.25 times as large as before, on a green hill, with smoke that rises slowly. Replaced by D559 in step 36. | R204 | By eye |
| D399 | Civilisation | A place takes one building or one wonder: C theatre, village agora, L harbour, O taverna, small temple great temple. | R205 | Test |
| D400 | Score | Points at once: theatre 6, agora 3, harbour 4, taverna 3, great temple 6, wonder 12. | R205 | Test |
| D401 | Page | The price list has one line for each building, with its one place, then the gift or the wonders. The hammer and the choice work as before. | R205 | Test |
| D402 | Card | A card where three roads meet is a village. | R206 | Test |
| D403 | Civilisation | The village belongs to whoever laid it, and is ready for an agora at once. | R206 | Test |
| D404 | Page | Four white houses with red roofs stand around the well of a village. The agora takes the place of the well. | R206 | By eye |
| D405 | Page | The taverna: a white house with a blue door, vines, two tables, blue chairs, an olive tree and a cat. | R207 | By eye |
| D406 | Civilisation | A small temple grows once, for stone and oil. | R208 | Test |
| D407 | Minotaur | With a great temple on the map Circe goes three cards a turn, and beside it he stops nobody. | R208 | Test |
| D408 | Page | The great temple stands where the small one stood, and hides it. | R208 | By eye |
| D409 | Civilisation | A gift and a wonder cost three different goods. Without a choice they take the kinds that the player has most of. | R209 | Test |
| D410 | Ages | A gift adds 3 stones and brings 3 points now and 6 later, whatever the three goods are. | R209 | Test |
| D411 | Page | Who has all four kinds sees four goods at Athena or at the wonder: three bright ones, and a pale one that they keep. The price list says "3 of" and shows all four. (Changed by D1012 and D1013 in step 63.) | R209 | Test |
| D412 | Controls | A tap on a bright good keeps it, and the pale one is given instead. A second tap on the plate gives. | R209 | Test |
| D413 | Civilisation | A finished lake brings two fish. | R210 | Test |
| D414 | Game | After every card, and when an age begins, the scourges get their turn: first the Minotaur, then Scylla or Medusa. | R211 | Test |
| D415 | Minotaur | He gets out only if no other scourge is out. | R211 | Test |
| D416 | Scourges | From the Archaic Age on Scylla comes once, from the Classical Age on Medusa comes once, as soon as nobody is out and there is a finished lake or finished mountains. If both could come, Scylla comes first. | R211 | Test |
| D417 | Scourges | Scylla sits in the lake that was finished last. She takes nothing from a lake that is finished while she is out. | R212, R301 | Test |
| D418 | Civilisation | While Scylla is out no ship pays and no harbour can be built. | R212 | Test |
| D419 | Page | Scylla: a woman with sea-green scales and four dogs' heads on long necks, which snap. Ships near her stand still, and their sails are down. | R212 | By eye |
| D420 | Scourges | With the fifth fish she becomes a nymph, who stays on her lake. | R213 | Test |
| D421 | Game | Throwing a fish is a deed, like building or giving. | R213 | Test |
| D422 | Score | 2 points for a fish from the chest, 5 for the last one. | R213 | Test |
| D423 | Ages | A scourge that is transformed adds 1 white stone. | R213, R215 | Test |
| D424 | Page | Five round plates below her show how many fish she has had. The fish flies from the chest into her mouth. Then smoke, stars, and the nymph waves. | R213 | By eye |
| D425 | Controls | The first tap on Scylla shows a fish and its points, the second one throws it. Who has no fish only gets a snap. | R213 | Test |
| D426 | Scourges | Medusa starts in the mountains that were finished last and walks one card a turn over the cards, towards the nearest land with a building or with room for one. She stays there while it has a building. | R214 | Test |
| D427 | Civilisation | Buildings on her land pay nothing, and a trade road past it pays 1, as without a building. Nobody builds on her land or on the eight squares around her. | R214 | Test |
| D428 | Page | Medusa: a dark red dress, a green face and seven snakes that move. Buildings on her land are grey. | R214 | By eye |
| D429 | Scourges | A new card with a lake in her row, in her column or beside her transforms her. Cards and holes between them do not matter. | R215 | Test |
| D430 | Game | After a card is laid: if it is a mirror for her, she is transformed at once. If not, she walks. | R215 | Test |
| D431 | Score | 5 points for the mirror. | R215 | Test |
| D432 | Page | With a lake card in the hand, the squares that would be her mirror carry a small mirror. When it works, a beam runs from the lake to her, then smoke, stars, and a princess with brown curls. The stone gets its colours back. | R215 | By eye |
| D433 | Page | The welcome names the new scourge in one sentence. "What scores?" has new lines for Scylla, Medusa, the village, the taverna and any three goods. | R216 | Test |
| D434 | Rival | The Owl and the Fox build in the new places, give the three goods they have most of, throw a fish when it brings points and no good building needs it, and count 5 points for a mirror. | R217 | Test |
| D435 | Page | A new game takes away the bars of the last one before it gives out the seats. | R218 | Test |
| D436 | Minotaur | The land he stands in can be finished on any square that is not one of the eight around him. | R219 | Test |
| D437 | Page | The line about the Minotaur in "What scores?" says that nobody builds on the 8 squares around him, and that everywhere else one can. | R219 | Test |
| D438 | Page | The box of the statue also holds the whole offering, for three or four goods and turned to any edge, because Safari takes no tap outside the box of a picture. | R220 | Test |
| D439 | Controls | A tap up to 8 beyond the edge of the round plate still gives. The plate itself looks the same. (Changed by D993 in step 63.) | R220 | Test |
| D440 | Civilisation | All fish of a finished lake go to whoever finished it, also while Scylla is hungry. | R221, R301 | Test |
| D441 | Scourges | It says how many fish Scylla still needs, and none when she is not out. | R213, R221 | Test |
| D442 | Page | "How to play" says that a tap on Scylla gives her a fish, and that a closed lake gives fish. | R221, R301 | Test |
| D443 | Page | If the evening brings points: after those of the last card a small round picture of a setting sun stands in the middle of the map for 1.2 seconds. Then the points of the day stand there for 4 seconds. | R222 | Test |
| D444 | Page | A little sun sets behind the upper edge of every number of the evening, at ships, agoras and trade roads. The points of a card or a building have none. | R222 | Test |
| D445 | Page | The sun sinks behind the sea. With "Animals move" off it stands still. It takes no tap, and the game does not wait for it. | R222 | By eye |
| D446 | Civilisation | A finished olive grove brings wood and oil: see D1142. Two own tiles and the bonus give 2 wood and 1 oil. | R223 | Test |
| D447 | Page | "What scores?" says what a grove pays, and "6 points" for each gift when the age begins. The welcome to the Archaic Age says that three of the six new cards have an olive grove, and shows these three. | R223, R224, R225 | Test |
| D448 | Pile | The new cards of the Archaic Age are LPOP, OPPL, OOLO, PLPP, PLPL and PLLL. Each has a lake with a ship, and three have an olive grove (D555). | R224 | Test |
| D449 | Ages | Athena needs 5 stones for the Archaic Age and then 11 for the Classical Age (7 and 15 until step 33, 6 and 13 until step 35). A gift brings 3 points now and 6 when the age begins. (The numbers changed in step 46, D683.) | R225 | Test |
| D450 | Ages | In simulated games of two who mix their ways, at least 80 of 100 reach the Classical Age, and at most 70 if nobody gives. No pure way wins more than 60 of 100. | R225 | By eye: a simulation, because it takes too long for a test |
| D451 | Page | With two players and before anybody chose, "Face to face" is on when the main pointer is a finger and the screen is at least 600 wide on its shorter side and 760 on its longer side. | R226 | Test |
| D452 | Controls | A tap on the checkbox is a choice. It holds until the page is loaded again, also after a new game or a turn of the tablet. | R226 | Test |
| D453 | Rival | The Fox counts the goods of a grove as they are paid (D1145). | R225 | Test |
| D454 | Page | Alone, when the last card won goods for the player, the bar stays theirs: their plate keeps its border, and their chest stays. The goods that still fly are not counted yet. Each number goes up when its good lands. | R227 | Test |
| D455 | Controls | The computer waits until the goods have landed (2.4 seconds) and 0.8 seconds more. Then the bar changes to the computer, and it begins after half a second. When nothing was won it waits 1.1 seconds, as before. | R227 | Test |
| D456 | Page | When nothing moves, the new numbers are there at once and stay for 0.8 seconds before the bar changes. A new game ends the waiting. | R227 | Test |
| D457 | Page | Alone, the panel beside the map is 218 pixels wide instead of 190, and each plate is as wide as it needs. Flag 24, head 28 and points of 19 pixels fit side by side with three digits. | R228 | Test |
| D458 | Page | A poke at the unfinished Athena shows a plate below her for 5 seconds. Each line has pictures and a number of stones: missing; any 3 different goods +3; a building +1; and in the Archaic Age, until Scylla is a nymph again, Scylla +1. Since step 46 Medusa and Talos are on it too, in their ages. Replaced by D994 in step 63. | R229 | By eye |
| D459 | Page | The stonemason shakes his fist for 5 seconds now, not 2.6, so that one can read the plate, and both go together. When nothing moves, the plate comes alone, for the same time. (It changes D358.) (Changed by D994 in step 63.) | R229 | Test |
| D460 | Page | A touch on the lighthouse, at most 34 hundredths of a card beside its tower, lights its lamp for 4.5 seconds. Two beams go round once and a half, and fade in and out. A lighthouse that Medusa has turned to stone, or a page where nothing moves, stays dark. | R230 | Test |
| D461 | Civilisation | The choices at a place are its wonders if the player can build one there now, and otherwise its buildings. In the price list a building has a place only if one is left where no wonder is possible for this player. | R231 | Test |
| D462 | Page | The chest is as wide as three quarters of the treasury and hides its door. It is open, with coins above its edge, and always stands upright. Replaced by D1014 in step 63. | R232 | By eye |
| D463 | Page | The good of a treasury rises out of its chest. All other goods rise from the land that was finished, also when the card has a treasury. | R232 | Test |
| D464 | Game | It says on which squares Medusa could see herself: where a card with a lake that is in the hand or still in the pile fits in some turn, in her row, in her column or beside her. It does not say which card comes next. | R233 | Test |
| D465 | Page | The plate stands above her for 5 seconds, turned to the player at turn. Medusa: a card with a lake, a mirror, +5. Scylla: the fish that are missing; a lake that is closed, 2 fish; a fish from the chest, +2, or +5 for the last one. The dogs or the snakes snap once a second. When nothing moves, the plate comes without that. A new game or her change takes it away. | R233 | Test |
| D466 | Page | The mirrors of the hint stand on the squares as in D432, but on dark glass, and they take no tap. | R233 | By eye |
| D467 | Controls | A tap on Scylla still shows and throws a fish when the player can do that now. Otherwise it shows the hint. (It changes D425.) | R233 | Test |
| D468 | Page | The plate of a wonder is 200 by 224 hundredths of a card, and never drawn as if cards were smaller than 82 pixels. From top to bottom: +12 and +2 every evening, the name, the picture on gold rays at 155%, and the goods in one row; the fourth good, which one keeps, is paler as in D411. (Changed by D990 in step 63.) | R234 | Test |
| D469 | Page | The sign for a wonder is a gold star with 12 points, 104 hundredths of a card wide, with the picture of the wonder in it. Every other place keeps the hammer. | R234 | Test |
| D470 | Game | As long as no card is in the hand, every deed that the chest can pay is possible, one after the other. | R235 | Test |
| D471 | Controls | The Owl and the Fox show each deed for itself, with the same pauses, and then reveal their card. | R235 | Test |
| D472 | Controls | "New game" in a running game asks "End this game?", with "Yes, a new game" and "Go on with this game". After a yes, or at once after a finished game, the world falls for about two seconds. Then the first card of a new land lies there, and "Who plays?" opens. Where nothing was laid yet, it opens at once. | R236 | Test |
| D473 | Page | Alone, on a screen at least 660 wide and 500 high, the bar is 566 wide and 76 high, in the middle of the bottom edge, 6 pixels from it: plate, chest, card, pile, menu. "All" stands at the bottom right. Smaller screens, so every phone, keep their panel. (Changed by D1000 in step 63.) | R237 | Test |
| D474 | Page | In this bar are always the plate and the chest of player 1. The plate has the ivory border only on their own turn. Goods land in this chest while the computer already plays, so nothing has to wait for them. | R237 | Test |
| D475 | Page | The plate of the computer is 346 by 52, 6 pixels from the top and right edges: flag, head and points of 22 pixels on its colour, then coins and goods of 22 pixels, each with its number beside it. Its new goods fly there. | R238 | Test |
| D476 | Page | While the computer plays, its card stands left of its plate, 50 pixels large. The place for the card in the bar of the player stays empty. | R238 | Test |
| D477 | Page | The whole map may use the height beside the plate. Only when a card, or a square next to one, would lie below the plate, the map keeps the upper 64 pixels free. | R238 | Test |
| D478 | Page | A stone is a block with a light top, a front and a darker side, in sand colours, with three marks of the chisel. A missing one is the same block with dashed lines. The price of a gift shows a heap of three. | R239 | By eye |
| D479 | Page | The scaffold of Athena has two poles, two boards and a cross behind her. Two people hammer, each at their own speed, one leans on a shovel, and one carries stones along her island. When nothing moves they stand still. | R240 | Test |
| D480 | Page | The scaffold of a building is there for 3 seconds with four workers and a block on top. The building grows from below meanwhile. Then the scaffold sinks away within 0.6 seconds and the points stay for their usual 3 seconds. The next player can go on at once. | R241 | Test |
| D481 | Page | The last line of the menu: "Version 30" and below it "25 Dec 2026, 20:15". The number is at least that of the newest step that has reached Implementation in `docs/plan.md`, and a test compares them (D987). The time is written when the file for the website is made. | R242 | Test |
| D482 | Controls | The question for the storage stands inside "try". Where the browser blocks saving, the box "Civilisation" is off at first, and everything else works. | R243 | Test |
| D483 | Controls | Revealing a card forgets the open place, the open price and the good that somebody keeps. The computer forgets that good too, before its turn. | R244 | Test |
| D484 | Controls | A fault in the turn of the computer is named in the console. Then a coin that it took goes back, and its card is laid on the first square where it fits, as it lies or turned. Nothing happens in a new game. (It completes D278.) | R245 | Test |
| D485 | Controls | When no card fits any more after the computer has built, the game ends as it does for a person. | R245 | Test |
| D486 | Controls | Alone, the other bar is always that of the computer, and a tap on it opens no list. | R246 | Test |
| D487 | Game | For a building, a wonder, a gift and a fish the goods go first, and then the points come. | R247 | Test |
| D488 | Page | The plate of Athena takes the numbers of the stones from the rules. Replaced by D994 in step 63. | R247 | By eye |
| D489 | Game | layAnywhere puts back a coin, turns the card until it fits somewhere, and lays it on the first square. | R245 | Test |
| D490 | Page | The class Sounds knows what one hears and when, and its Speaker plays it. All sounds are recordings of the student. Taking and turning a card sound the same, like a mahjong tile, and laying it like a domino. These three are "fuller": stronger low tones, and loud and soft pressed together. The mountains have clear bells, and the goat calls once. A city of `BIG_LANDSCAPE` cards or more has its own crowd, a little louder than the other. The list, with the numbers of the mock-up: 1 take, 2 turn, 3 lay, 4 coin, 5 lake, 6 mountains, 7 grove, 8 city, 9 big city, 10 road, 11 labyrinth, 12 evening, 13 night owl, 14 end, 15 building, 16 gift, 17 new age, 18 Minotaur, 19 Scylla, 20 Medusa, 21 turned back. | R248 | Test |
| D491 | Page | A sound starts together with its picture: the coin when it falls, the bell when the small sun sets, the hammers when the scaffold stands. | R248 | By eye and ear |
| D492 | Page | A game begins, a new age begins and the game ends with three pieces of one song, see D546. | R248, R281 | By eye and ear |
| D493 | Page | The cicadas follow the hour of the sky (`HOURS`, noon is 0.5): silent until 0.22, then up along half a sine wave to noon and down to silence at 0.80. The hour moves with each card, so the loudness glides to its new value in about 4 seconds. At noon they are at 4 of 10. From 0.88 to 0.12 the owl calls every 10 to 25 seconds. All recordings but the cicadas are each time up to 4% higher or lower. | R249 | Test |
| D494 | Page | (Since step 62 there are 46: D980.) The recordings stand as text in a script of their own, before that of the page: about 950 KB. Each is mono, starts at once and is at most 4 seconds long, the hammer of Hephaestus 5, the three pieces of the song at most 8. Only the cicadas (8.86 seconds) and the crickets (9.18 seconds) are longer, and they repeat: the end is blended into the beginning, and a little of the song stands before and after it, so that the pause that MP3 adds is never heard. | R249, R252 | Test |
| D495 | Controls | The box "Sounds" stands in the menu below "Animals move". It is on until somebody switches it off, and the device remembers it, inside "try". | R250 | Test |
| D496 | Page | Switched off, everything is silent at once, also a sound that has begun. | R250 | Test |
| D497 | Controls | The first touch or key makes the sound ready, and every later one wakes it if the device has stopped it. When the game is out of sight, it is silent. A sound that comes more than a second late is left out, the song of D492 only after 4 seconds. | R251 | Test |
| D498 | Page | A fault in a sound is named in the console, and the game goes on. A browser without sound plays the game in silence. | R251 | Test |
| D499 | Page | Several finished lands sound one after another, 0.5 seconds apart. The same land sounds once for a card. | R252 | Test |
| D500 | Page | The goods on the plate stand in two rows of two, 24 apart, and their line is 56 high instead of 34. The upper edge of the plate stays where it was. Replaced by D994 in step 63. | R253 | By eye |
| D501 | Page | The missing stones have the same block as the others. Replaced by D994 in step 63. | R254 | By eye |
| D502 | Card | A crossing has a balloon if the card has no road, and a city or mountains on each of the two sides of its way. Otherwise a card without a road has the boat. (It changes D212.) | R255 | Test |
| D503 | Page | "What scores?" says: mountains or a city in the way. | R255 | By eye |
| D504 | Page | The mark of a plate where one can build no longer draws a line round the plate of a player. This line painted the small heads pink. | R256 | Test |
| D505 | Page | The plate of the computer has small heads of their own, for each mood: eyes about twice as large as before, no small lines, and a light edge. "Who plays?" keeps the large heads. | R256 | By eye |
| D506 | Page | Two goats stand on finished mountains, three from `BIG_LANDSCAPE` cards on, each on another card and beside the peaks, always at the same place. They are about as large as the boar. Two are white and one is dark. They graze and look up now and then, each at its own time. Without moving animals they stand still. | R257 | Test |
| D507 | Page | A touch on finished mountains makes the goats look up, hop and ring for 3 seconds, with the sound of finished mountains, besides the avalanche. A new touch in this time does not start a second bell. | R257 | Test |
| D508 | Scourges | It says which squares are grey: hers and the eight around her. A land with a card there is stone, and nobody builds on it. (It changes D426 to D428 where they say "her land".) | R258, R259 | Test |
| D509 | Civilisation | A land of stone pays nothing in the evening: no agora, no trade road, no doubling by a building of stone, and no ship on a grey card. | R259 | Test |
| D510 | Scourges | A card that closes a lake turns Medusa back, wherever it lies. A lake that stays open does not. (It changes D429.) | R260, R261 | Test |
| D511 | Rival | The Owl and the Fox count 5 points for a card that closes a lake while Medusa is out. | R260 | Test |
| D512 | Page | Grey cards, buildings, people and animals are drawn with grey colours, and the cards with cracks. No CSS filter does it, because Safari shows none inside a drawing. Only the flags keep their colours, so that one still sees whose card it is. | R258 | Test |
| D513 | Page | Who stands on a grey card when she comes there stands still until she has gone on. | R258 | Test |
| D514 | Page | When she is turned back, glitter flies from the lake to her first, and after 1.3 seconds the colours come back card by card, from her outwards. | R260 | By eye |
| D515 | Page | Medusa is 1.9 times her drawing instead of 1.45. The mirrors stand on those marked squares where the card in the hand, as it is turned now, closes a lake. After a tap on her, they stand where any card that is left can do so. (It changes D432 and D464.) | R258, R260 | Test |
| D516 | Page | The welcome to the Classical Age and "What scores?" say: what is grey is stone; close a lake, anywhere. | R260 | Test |
| D517 | Controls | A touch that stays 0.45 seconds and moves less than 8 pixels, with one finger, opens the plate. The click that follows it is swallowed. | R262, R263 | Test |
| D518 | Page | The class Explainer finds what lies there, in this order: own card, creature, building, land, meadow. It asks the rules for all numbers and has none of its own. (Changed by D995 in step 63.) | R262 | Test |
| D519 | Page | The plate stands above the finger, or below it where no room is, turned to the player at turn. It goes with the next touch, or after 9 seconds. | R262 | Test |
| D520 | Page | A tap on Medusa makes her snakes snap and opens the same plate. Scylla keeps her plate in pictures on a tap, and has one in words when held. | R263 | Test |
| D521 | Page | One runner goes round the stadium in 7 seconds. After a tap three run a little more than one round in 2.6 seconds, chance decides who wins, and the winner jumps with a wreath, with petals and a crowd that cheers (D979). | R264, R265 | Test |
| D522 | Page | Six puffs rise from the oracle. After a tap they are 16 and golden, the priestess rises, and one of her sentences stands above her for 6.5 seconds, never the same twice in a row. | R264, R265 | Test |
| D523 | Page | The fire of the lighthouse flickers. A touch still lights the beams of D460. | R264, R265 | By eye |
| D524 | Page | Wonders of stone, or with "Animals move" off, stand still. The plate of a held wonder comes also then. | R264, R262 | Test |
| D525 | Page | Circe leaves small gold and white stars on her way: 12 on each card, spread by chance over 9 to each side, that twinkle, each at its own time. They appear as she passes, and stay until the next card. The nearer to her, the larger. Without moving things they lie still. | R266 | Test |
| D526 | Page | A tap on the nymph or the girl opens her own plate, whoever else is out, and nothing snaps. | R268 | Test |
| D527 | Page | Scylla and the nymph stand in the water of their card. If the foot of a building is nearer than 60, they take the place of the same lake that is farthest from all buildings. | R268 | Test |
| D528 | Page | When the page opens, before any touch, the recordings are read, and the tiles are calculated and kept as finished sounds. Each sound waits only for its own recording, and begins without the silence that MP3 puts before it. (It changes D497.) | R267 | Test |
| D529 | Page | When a sound is over, nothing of it stays connected. The cicadas and the crickets play only while one can hear them, and the loudness of each changes in 40 steps, at most 80 times a day instead of twice a second. The sound asks the device for a middle reserve ("balanced"). | R267 | Test |
| D530 | Page | The map gets about 30 new pictures a second and not 60, and what sways by itself takes its steps with them. This leaves the device time for the sound. Moving and zooming the map stay as smooth as before. | R267 | Test |
| D531 | Page | Treasuries, ships, and the hammers and gold stars where one can build have plates of their own. Circe's temple is found where it stands, at the end of its road, however the card is turned. (It adds to D518.) (Changed by D997 in step 63.) | R262, R268 | Test |
| D532 | Pile | The pile gets RRCP, RRPC, RRLP, RRPL, RROP, RRPO, RRMP and RRPM, three more PPRR, one more LPLP and one more OPOP. Out go both HRHR, two each of CRPR, LRPR, ORPR and MRPR, and CRLR, ORMR and CROR. (It changes D208 and D249. Three of the bends went in step 34 and one came, so 13 of the 96 cards bend. Since step 36 it is 9: PPRR 7, RRCP and RRPC.) (4 bends since step 68.) | R269, R270, R271 | Test |
| D533 | Card | The boat needs a lake or a grove on both sides of its way. A card with a road of its own has the bridge, and every other card the balloon. So no water runs through a labyrinth, and all its rooms stay. (It changes D502 and D360.) | R271 | Test |
| D534 | Scourges | After each card Medusa goes one card towards the nearest land with a building or with room for one, where she has not been yet. A land where she stands counts as visited. When there is no other left, she begins anew. (It changes D426.) | R272 | Test |
| D535 | Page | The chest of a treasury is 1.12 times its drawing instead of 0.95, and stands in front of the house, which is 0.78 times its drawing and a little to the right. Replaced by D1014 in step 63. | R273 | By eye |
| D536 | Page | The summary page is made by a script that reads the pictures, numbers, prices, texts and sounds out of index.html. It is an artifact of its own and no part of the game. | R274 | By eye |
| D537 | Pile | Out go CLCO, LOLM, OMOC, MCML, CLLP, OLLP, CCRR, OORR, MMRR, HCPO and HLPM. In come CPPP, LPPP, OPPP, MPPP, one more each of CPCP, LPLP, OPOP and MPMP, two more HPPP and one more RRRP. LRMR becomes LRRM: the same lake, mountains and road, but the road bends. Without it no card fits a corner with mountains and then a lake (R69). The crowded ones stay away, and D553 and D554 have the numbers of today. (It changes D208, D220, D221, D249 and D532.) | R275 | Test |
| D538 | Pile | Only the four corners of D611 have a land on just two sides that touch (none until step 37), except a road. 15 have one land on two opposite sides, 8 on three sides and none on all four. At least 70 of the 216 holes with three sides have a card. (15, 6 and 0 since step 68, and 60 of the holes.) | R275 | Test |
| D539 | Ages | Athena never needs fewer stones for the Classical Age than for the Archaic one, and more in a long game (since step 54 both are 5 in a normal game). (5 and 11 until step 46; the numbers are in D683.) | R276 | Test |
| D540 | Game | Each player has 3 coins at the start and again 3 when an age begins. | R277 | Test |
| D541 | Page | The Speaker asks the browser to be treated like a film (`navigator.audioSession.type = "playback"`, Safari from iOS 17) and gives that back when it falls silent. Out of sight it closes its sound, and in sight it begins a new one, because Safari does not always bring an old one back. If a touch finds that the sound has not moved for 1.5 seconds (`STUCK`), it also begins a new one. A sound that failed is tried again at the next touch. (It changes D497.) | R278 | Test |
| D542 | Controls | The beginning of the song plays when the players are chosen, after the new game has begun. | R279, R281 | Test |
| D543 | Page | The crickets are silent from 0.22 to 0.80. Between them their loudness follows half a sine wave times 1.5, but never above 1, so they are at their loudest for about half of the night. That is 0.07, and the cicadas at noon have 0.12. They glide like the cicadas. | R280 | Test |
| D544 | Controls | The last lines of the menu say how the sound is, 0.4 seconds after the menu opens. Without sounds the line is gone. Who switches "Sounds" on hears a coin, as a trial. | R278 | By eye |
| D545 | Page | Only one piece of the song plays at a time: a new one stops the one before it. | R279, R281 | Test |
| D546 | Page | The pieces are cut between two phrases of the song: the beginning (7.7 seconds, it fades from second 4 on), 4.4 seconds from the second phrase for a new age, and the last 7.4 seconds for the end. They always play as they were recorded, never higher or lower, and about as loud as the other sounds. | R281 | Test |
| D547 | Page | The gift is a recording of the student of 0.8 seconds: three taps on marble at 0, 0.31 and 0.58 seconds. The song of a new age begins when the welcome opens, 1.3 seconds after the last column at the earliest, so it comes after the taps. | R282 | Test |
| D548 | Pile | Out go two each of CRPR, LRPR, ORPR and MRPR, then CCCP, LLLP, OOOP, MMMP, and one each of PPRR, HPHP and HPPP. In come one more each of CPCP, LPLP, OPOP, MPMP, CCCM, LLLC, OOOL, MMMO, LROP, MPCR, CPOR, MPPR and PRPR, and two more RRRP. Replaced by D553 and D554 in step 36; what still holds is that no straight road passes one land. (It changes D206, D208, D214, D215, D220, D221, D249, D263, D532, D537 and D538.) | R283 | Test |
| D549 | Score | From five cards on every card counts three times, in every land. (It changes D15, D55 and D254.) | R284 | Test |
| D550 | Card | A crossing without an own road has the balloon if a city, mountains or a labyrinth lie on both sides of the way. Every other one has the boat. (It changes D502 and D533.) | R285 | Test |
| D551 | Page | On each side with open meadow an arm runs out of the ferryman's water, 45 of 100 far, gets narrow and ends in reeds. On two such sides it looks like an S. It never runs towards a land or to the corner with the flag, and never leaves the card. Beside a lake his water runs into it. | R285 | Test |
| D552 | Page | "What scores?" and the plate of an open land say "three times". The small print of the bar gives the points of a card, already times three. | R284 | Test |
| D553 | Pile | One thing only, 70 cards (68 until step 54): CPPP 3, LPPP 6, OPPP 8, MPPP 7, CPCP 2, LPLP 3, OPOP and MPMP 4, HPPP 8, HPHP 2, CCPP, LLPP, OOPP and MMPP 1, PRPR 5, PPRR 5, RRRP 5, PPRP 4. (With D554 it replaces D548 and the numbers of D538.) (Step 68 changes it: "The 96 cards".) | R286, R287 | Test |
| D554 | Pile | Two or more, 26 cards: a city with a road CPRP 4, CCCR 2, RRCP and RRPC 1; two lands face to face CPLP 1, OPLP, MPCP, CPOP and LPMP 2, OPMP 3, with a way for a coin between them; a large land beside another CCCM, CCCO, LLLC, LLLM, OOOL and MMMO 1. Each two sides that meet at a corner still have a card, but not a road beside a lake, a grove or mountains. (Step 68 changes it: "The 96 cards".) | R286, R287 | Test |
| D555 | Pile | The new cards of the Archaic Age are LPOP, OPPL, OOLO, PLPP, PLPL and PLLL, those of the Classical Age RPCP, PPOP, PMPM, PRCR, POPO and PPMP. Only a card with a city has a road. (It changes D448.) | R288 | Test |
| D556 | Civilisation | A finished road is a trade road if one of its cards shows a city, and it also has a second card with a city, a village, a grove, a lake or mountains. A card that it crosses for a coin counts. (It changes D287.) | R289 | Test |
| D557 | Page | "What scores?" and the plate of a road say the rule of D556, and that a land crossed for a coin counts. | R289 | By eye |
| D558 | Ages | Athena needs only a few stones, so that every age can come in a game. (5 and 11 until step 46, D683.) (At most 12 since step 68: D1082.) | R290 | Test |
| D559 | Page | Circe's temple is of white marble: a golden dome, a gold star, white columns, a lit door and two golden fires. The great temple has a golden roof with the same star. The sizes stand in D966. | R291, R495 | By eye |
| D560 | Page | Seven scenes in a round picture that opens out of the square where it happens: the Minotaur leaps out of the labyrinth and roars, Circe steps out of her temple, she turns him into the princess, Scylla rises and a ship stops, three fish make her a nymph, Medusa turns houses and trees to stone, and a lake makes her a girl again and the colours come back. | R292 | Test |
| D561 | Page | A scene takes 6.5 seconds. From the second time in a game on it takes 2, goes faster and has only its name, without the sentences and the small picture of what helps. It begins 0.5 to 2.7 seconds after the card. Two in one turn follow each other. They wait until everybody has read the welcome to a new age. The 5 points for the temple come when the scene has closed. (It adds to D266.) | R292, R294 | Test |
| D562 | Page | The picture is at most 460 wide, and four fifths of the shorter side of the map. It is turned to whoever had the turn, or laid the temple. It takes no tap, and the next card ends it. Without moving things it stands still. | R292 | Test |
| D565 | Page | Below the picture of a creature that comes stand its name and the same rows as on its plate (D961, D973). | R294, R496 | Test |
| D566 | Minotaur | It counts the turns since he got out. A temple that is laid now brings Circe at once. After three turns the newest temple on the map that has not called her yet does. (It changes D263.) | R295 | Test |
| D567 | Minotaur | It keeps which temples have called her. If none is left on the map that has not, and none in the pile, the one that was laid last helps again, so that he never stays for ever. | R295 | Test |
| D568 | Civilisation | It asks the Minotaur before it lets anybody build: a land with one card where he stands or beside him allows no building and no wonder, and the price list knows it. | R296 | Test |
| D569 | Page | Above the temple that will help stand the golden light and a number: 3, 2, 1. The scene in which he gets out says "The temple calls Circe. She comes in 3 turns." A temple that has called her has no fires any more. Who holds a finger on a land beside him reads that nobody builds there until he walks on. | R295, R296 | Test |
| D570 | Page | The hammer has a gold ring for every player (the colour of the player until now). A wonder has a gold star with 12 points around its picture, and is larger. (Changed by D991 in step 63.) | R297 | Test |
| D571 | Minotaur | He forbids to build in a land with one card where he stands or on the 8 squares around him, unless a great temple stands beside that card, or while he is mild (D261). | R296 | Test |
| D572 | Game | A player throws Scylla one fish in a turn at most. After the next card somebody can throw one again. The Owl and the Fox do the same. | R298 | Test |
| D573 | Page | The scene, her small picture, her plate, the five round plates below her, the hint, the welcome and the rules all say five fish, one in a turn. Five fish fly to her when she is full. | R298 | By eye |
| D575 | Scourges | It says that Scylla needs five fish, and remembers whether somebody threw her one in this turn. | R298 | Test |
| D576 | Pile | In a game with ages two cards CPRP and one RRRP lie in the pile instead of three temples (PPRP), so it has 96 cards and one temple. | R300 | Test |
| D577 | Pile | An age brings its temples together with its new cards, two and then one. They take the place of half of the next cards: 8 of 16, and 7 of 14. | R300 | Test |
| D574 | Page | Every text says first what one can do, then what one gets. A sentence has one idea and 20 words at most, counted up to a colon. The words are always the same: take a card, lay a card, close a land, each turn. | R299 | Test |
| D578 | Scourges | It remembers who has fed her since the last evening, and who had a turn while she was there. In the evening it names those who had a turn and gave nothing, and a new day begins. | R302 | Test |
| D579 | Scourges | It says of each player whether they still owe her a fish today. When she is full or not there, nobody does. | R303, R304 | Test |
| D580 | Civilisation | When the evening comes it pays first, and then keeps the names of those who gave Scylla nothing. It also says how many cards are left until the evening. | R302 | Test |
| D581 | Score | Each of them loses `HUNGRY_EVENING` points, but never more than they have. The losses are kept apart from the points won. | R302 | Test |
| D582 | Game | The points of the last card and of the evening come first, then the loss. A scourge that wakes with the last card before the evening costs nobody anything. | R302 | Test |
| D583 | Rival | The Owl and the Fox give the first fish of a day also when an agora could need it, as long as an evening comes. | R304 | Test |
| D584 | Page | While she is hungry, each player who will lose points this evening has a small dark sign at the lower corner of their plate, like the points won at the upper one: her head and "−2". Whoever has the turn has the same sign as the others. Who has fed her today has none. | R303 | Test |
| D585 | Page | After the sun has set, the sign of each player who loses stays for 4 seconds, and her voice sounds. Then it goes. It stays also when the next card comes. | R302, R303 | Test |
| D586 | Page | The sign covers no number, no flag and no points won, and the bar never changes its size. Small plates close together, on a phone and beside the map, get a little more room as long as she is there. | R303 | By eye |
| D588 | Game | It says who will lose points this evening if nothing changes: who owes her a fish and had a turn, or still has one before the evening. | R303 | Test |
| D589 | Page | A tap on a plate with the sign opens the rows of Scylla, turned to that player. Below them stands the button "Give her a fish", or one short sentence why not now (D962). | R306, R499 | Test |
| D590 | Page | When a player has fed her, a small puff of smoke stands for 0.9 seconds where the sign was. Without motion the sign is just gone. | R306 | Test |
| D591 | Page | Points, signs and goods have the weight 500 instead of 700. The own plate on a tablet has a flag of 32 instead of 42, a number of 28 and 16 to 20 of room at its sides. The other plates and the signs have 2 to 4 more. (It changes D387.) | R309 | Test |
| D592 | Page | On a phone held upright three or four plates share the row equally, at most 92 wide, with the flag and the number in the middle. | R309 | Test |
| D593 | Page | Beside the map the panel is at most 306 high, and the two rows of plates stand 26 apart while Scylla is hungry, so that no sign lies on another one. | R309 | By eye |
| D594 | Page | A card that is laid ends no scene, and those that wait keep their place. The Owl and the Fox do nothing until the last scene is over. (It changes D562.) | R307 | Test |
| D595 | Page | Scenes follow each other. One that has not begun is dropped only when it is not true any more: that the Minotaur is out or that Circe comes, when she has found him, and that a creature woke, when it is turned back. | R307 | Test |
| D596 | Page | A round button with an (x) stands at the upper right corner of the picture and turns with it: 48 wide to tap, 36 to see. It closes the picture in 0.45 seconds, and then the next one comes. The small picture of what helps stands at the left now. (It changes D565.) | R307 | Test |
| D597 | Page | A scene takes 12 seconds the first time in a game and 4 seconds after that. (It changes D561.) | R307 | Test |
| D598 | Page | The points for the temple come as soon as the scene has closed, by itself or with the (x). (It changes D561.) | R307 | Test |
| D599 | Page | The scene says "She needs 5 fish. Everybody can help!" The welcome to the age, the rules and her plate say the same, and the plate and the rules add "You can give her 1 fish in a turn." (It changes D573.) | R308 | Test |
| D600 | Page | The pile shows one back, however many are left: three browns of the cliff with jagged lines, the darkest in the middle, and on it the number, 23 high in a warm white. | R310 | Test |
| D601 | Page | While a card can be taken, a warm light stands behind the pile and goes from 60 to 25 of 100 and back in 3.2 seconds. Without motion it stays at 60. It replaces the pink frame. | R311 | Test |
| D602 | Page | The place beside the pile stays, so that nothing moves when a card comes, but it is only a little lighter than the bar and has no dashes. | R310 | Test |
| D603 | Page | A card that a player takes slides from the pile to its place and turns over on the way, in 0.42 seconds. Without motion it is there at once. | R311 | Test |
| D604 | Page | On the plate of a building, a white sign of 42 by 26 with the head of Athena and +1 stands at the right of the points, as long as the statue needs stones. Replaced by D990 in step 63. | R312 | By eye |
| D605 | Page | 3 seconds after somebody has built, when the scaffold goes, a white stone rises and flies to the next free row of Athena in 1.3 seconds. Until then she and her number stay as they were. Without motion the stone is there at once. | R313 | Test |
| D606 | Page | If the stone finishes her, she stays unfinished until it has landed. Nobody can play, and then the welcome comes as before. | R313 | Test |
| D607 | Page | The stone waits while a picture of a creature or a plate of words is open, and looks every quarter of a second whether the way is free. A new game forgets it. If the flight fails, the stone counts all the same. A picture that is open goes on when the age changes. | R313 | Test |
| D608 | Page | The points for the temple stand on the map for 3 seconds after the last scene has closed, also when the next card was laid during the scene. | R307 | Test |
| D609 | Page | While a scene is there or about to come, the evening waits: its sun, the points of the day and what Scylla takes come when the last scene has closed. An evening that waited stays also when the next card is laid. | R302, R307 | Test |
| D610 | Page | A creature counts as explained when its scene has begun, not when it is only waiting. | R307 | Test |
| D611 | Pile | The pile holds CCPP, LLPP, OOPP and MMPP once each, PRPR 6 instead of 8 times and PPRR 5 instead of 7 times. (PRPR and PPRR 2 each since step 68.) | R314 | Test |
| D612 | Page | Below the plate of a gift stand two signs of 100 by 28, turned to the player: "+3 now" dark, "+6 later" gold with the head of the finished Athena. They cover neither her nor the goods. Replaced by D993 in step 63. | R315 | By eye |
| D613 | Page | The price list shows "+6 later" for a gift in the same gold, with the same head. (Changed by D998 in step 63.) | R315 | Test |
| D614 | Page | The plate that comes when somebody pokes Athena has one golden line: the flag of each player who gave, and 6 points for each gift. Without gifts the line is not there. Replaced by D994 in step 63. | R315 | By eye |
| D615 | Page | A picture of a creature takes taps from 0.6 seconds on. Until then a tap goes to the map, for which it was meant. | R316 | Test |
| D616 | Page | A tap on the open picture does the same as the (x), and nothing on the map. | R316 | Test |
| D617 | Page | The points of the evening rise on the map for 0.9 seconds, each one from its sun, and fly in 0.8 seconds to the plate of their player. | R317 | Test |
| D618 | Page | Then the plate shows for 4 seconds a setting sun and "+5" in place of the flag and the total. The −2 of Scylla stands at its corner in the same moment. (Look A; look B is a large number beside the plate.) | R317 | Test |
| D619 | Page | Until then the total stays without the points of the evening. Then it counts up to the true number in 0.9 seconds. A new card does not stop it, and the next player can play all the time. Without motion the number is there at once. | R317 | Test |
| D620 | Civilisation | It gives one list of everything that pays in the evening: its kind, its place, the points for each player, and whether and why it pays nothing now. The evening pays from the same list. | R318 | Test |
| D621 | Page | Each thing of this list has one sun, as large as an emblem (its place: D1129). It is grey while the thing pays nothing. It is there all day. | R318 | Test |
| D622 | Controls | A tap on a sun opens its plate, and not the card below it. | R318 | Test |
| D623 | Page | The plate says "It gives points every evening" and shows each player with their points, or in one sentence why it gives nothing now and what comes later. | R318 | Test |
| D624 | Page | A fish flies 1.3 seconds. When it arrives one hears one splash of 0.6 seconds, cut from the first recording of the student, and the sign goes in its puff of smoke with it. | R319 | Test |
| D625 | Page | After the last fish one hears a splash, a long gulp and bubbles (2.4 seconds, recording 5), and the harp only after it. | R319 | Test |
| D626 | Page | The picture, the plate and the rules say "friendly princess", the title of the plate is "Princess Medusa", and she wears a small golden crown. | R320 | Test |
| D627 | Page | Five small stars, golden and white with a brown line, rise from whoever is transformed for 1.6 seconds and turn a little: the princess of the labyrinth, the nymph and Princess Medusa. The same stars come when one taps the princess on the map. | R321 | Test |
| D628 | Rival | A point of the player counts for the Fox only a quarter as much as an own point, now and in what it expects of open landscapes. When it imagines the turn of the player, the player still plays for themselves with full weight. (It changes D239.) | R322 | Test |
| D629 | Rival | The Fox is more patient: it reckons with 4 cards for one that fits, not with 1.5. So it begins and keeps larger things. (It changes D239.) | R322 | Test |
| D630 | Rival | In one turn of three, not of four, the Fox notices all squares. This gives back the strength that it loses by blocking less. (It changes D239.) | R323 | Test |
| D631 | Page | Only the chest of whoever has the turn shows a coin that is taken. Alone, the coin of the Fox or the Owl stands a little higher and larger in its own plate, and the bar of the player does not change. On a phone, where all share one chest, it is the chest of the Fox in its turn. (It completes D160.) | R324 | Test |
| D632 | Civilisation | When the evening comes it also says what each player would have got without the scourge, and which one it was: all that is stone, the second point of a road whose building is stone, and the ships while Scylla is out. | R325 | Test |
| D633 | Page | The plate shows the pay of the whole day, and on a dark ground the head of Medusa or Scylla with what she took. Then there is no setting sun, because of the room. Without a scourge it stays as in D618. | R325 | Test |
| D634 | Page | In that moment the 2 points for no fish count into the number of Scylla, and the sign at the corner goes. Who gets no pay at all, also not without her, sees only the sign at the corner, as before. (It changes D585 and D618.) | R325 | Test |
| D635 | Page | The numbers stay inside each plate: 21 pixels high on the own large plate, 16 on a small one, 15 with three or four players, 13 beside the map. The dark box has room around the head and the number, about half a letter at each side. | R325 | By eye |
| D636 | Page | The recording of the gift (D547, 0.8 seconds) plays when the stone of a building has landed. The welcome of a new age and its song come 1.3 seconds after that, so the taps are over. Without motion there is no flight, and one hears only the hammers of the building. | R326 | Test |
| D637 | Page | Every sound that the page asks for by name exists. | R326, R248 | Test |
| D640 | Page | The stone rises 46 pixels over its building in 0.8 seconds and is gone in a puff of smoke. For 0.4 seconds there is nothing. (With D641 it changes D605.) | R328 | Test |
| D641 | Page | It appears in smoke before Athena in 0.4 seconds. A rope from a beam with a wheel lifts it over its row and lets it down into it, in 1 second. All of it takes 2.6 seconds (1.3 before). | R328 | Test |
| D642 | Page | Two stones come one after the other. The second begins when the first is in her. If a movement fails, the stone counts all the same (D607). | R328 | Test |
| D643 | Page | While a number stands above a temple, its plate explains it: "After 2 more cards, Circe comes out of this temple. The cards of all players count." It shows the flag that gets the 5 points, and says that a new temple brings her at once. A finger on the number itself opens this plate. | R327 | Test |
| D644 | Page | Without a number the plate says the rule, or that Circe came out of this temple and looks for him, or that it called her already and its fires are out. The great temple says the same. (It adds to D531.) | R327 | Test |
| D645 | Page | While a temple counts, the plate of the Minotaur says "Circe comes in 2 turns, out of the temple with the number." | R327 | Test |
| D646 | Page | The level of this swell is 0.2 instead of 0.6. It still takes 4 seconds, and stays more than twice as loud as the cicadas at noon. | R329 | Test |
| D647 | Controls | "Who plays?" has two buttons in one frame above "Or play alone": "Normal, 96 cards" and "Long, 144 cards". Normal is chosen at first. They count for every game (since step 61). | R330 | Test |
| D648 | Game | A game knows its length, normal or long, and gives it to the pile, to the days and to Athena. | R330 | Test |
| D649 | Pile | In a long game the 48 cards of the table "The 48 extra cards" are shuffled into the pile from the beginning. (Since step 68 they are 11 roads, 24 with one land, 9 fillers and 4 strange lands.) | R330, R331 | Test |
| D650 | Civilisation | A long game has nine evenings, one after every 16 cards as before. The sky passes nine days too. | R332 | Test |
| D651 | Ages | In a long game she needs more stones than in a normal one. (6 and 13 until step 46; the numbers are in D683.) | R332 | Test |
| D652 | Rival | It never overlooks a hole. A move that closes one counts 2 points more, and 2 points less for each hole that it makes and that no hidden card fits. It knows the kinds of card that are left, not their order. | R333 | Test |
| D653 | Rival | In a long game it gives early to Athena for as large a part of the game as before: so long as more than 84 cards are hidden, not 56. Nothing else changes in how it thinks. The Fox still has one second for a move. | R334 | Test |
| D654 | Page | Alone, laying a card never changes the size of the cards. This is so for both players, also after "All", and at the end of the game. | R335 | Test |
| D655 | Page | Alone, the map glides to the square that the Owl or the Fox has chosen, before it lays its card, and to every new card. It glides only as far as needed to show the square and the squares around it, and not at all when they can be seen already. None of them lies below the plate of the computer. (It changes D25 for playing alone.) | R336 | Test |
| D656 | Page | Alone, a new game begins with cards of at most 110 pixels and two more free squares, as it does face to face, so that there is room for some turns. | R335 | Test |
| D657 | Controls | "Who plays?" has a second switch below Civilisation: "Mayhem: the gods break some tiles". It works with both lengths (since step 61). | R337 | Test |
| D658 | Pile | Mayhem changes neither the pile nor the days: 96 tiles and six days, or 144 and nine. (Until step 60 it had 192 and twelve.) | R337 | Test |
| D659 | Wrath | It strikes after 7 to 17 more cards, by chance each time, and for the first time after 23 to 33. The same god never comes twice in a row. If the evening comes with that card, he waits for the next one. With an empty pile nobody comes. | R338, R345 | Test |
| D660 | Wrath | Earthquake: 2 tiles side by side out of the longest straight row or column (5 until step 47, 3 until step 60). No god breaks more than 2. | R339, R362 | Test |
| D661 | Wrath | Tsunami: up to 2 (4 until step 47, 3 until step 60) of the tiles around the largest open lake, also those that touch it only at a corner. The lake itself stays. | R339, R362 | Test |
| D662 | Wrath | Fire: up to 2 tiles (3 until step 60) of the largest open olive grove that lie close together. | R339 | Test |
| D663 | Wrath | Zeus: up to 2 tiles of the land, open or closed, in which the leader has the most cards. No road. If two lead, he does not come. | R339 | Test |
| D664 | Wrath | It leaves out tiles with a small temple, with the Minotaur, Circe, Scylla, Medusa or somebody who was turned back, and the tile that was laid last. | R340 | Test |
| D665 | Board | A tile that is broken is gone, and its square is empty like any other. | R341 | Test |
| D666 | Minotaur | If the way is broken, he and Circe jump to the nearest tile on the other side. A princess alone on an island stays. | R340 | Test |
| D667 | Landscape | It knows which of its cards have given their points: all of a land that was closed when a god broke it. | R343 | Test |
| D668 | Score | Only cards that have not given their points count when a land is closed. How large the land is counts as always, and whoever closes it gets the usual 2 extra. | R342, R343 | Test |
| D669 | Civilisation | A closed land that lost a tile pays nothing, takes no building, and is no trade road any more. A building or a wonder on it stays unless its own tile fell. When the land is closed again, it belongs to whoever has a card in it, and what stands there works again. | R342, R343 | Test |
| D670 | Game | After a card it asks Wrath. The tiles go when the page has shown who comes, and at the latest before the next card. Points stay. | R338, R342, R345 | Test |
| D671 | Page | After the points of the card the god comes, large on every screen and at every zoom (about 40% of the free height). The tiles break at the moment of the blow. A scene lasts 4.2 to 5.4 seconds, and nobody can lay a card until then. If less motion is wanted, the tiles are simply gone, and the plate says why. | R344, R345 | Test |
| D672 | Page | Zeus comes down on a cloud, draws back his arm and throws one bolt at each tile. The tile glows white, is burnt black, and falls to dust from the top to the bottom. | R344 | By eye |
| D673 | Page | Poseidon rises from the lake and strikes with his trident. Water comes up below the tiles, and they sink like boats: they rock, lean over, lift one end and slide down, and bubbles rise. On a small map they grow, up to 1.6 times. | R344 | By eye |
| D674 | Page | Enceladus, golden and half buried in black stones, after the photo of a fountain figure that the student sent. His fists knock one tile after the other into the air, where it crumbles like a cookie: the rim first, then the middle, with crumbs. Then he rises, throws his head back and cries out. | R344 | By eye |
| D675 | Page | Hephaestus strikes the tiles with his hammer, three blows in all, about one second apart. He lifts it slowly with his whole body, waits for a moment at the top, and strikes in a tenth of a second. The tile is pressed flat, glows, turns to lava, and runs down like a waterfall. | R344 | By eye |
| D676 | Page | A plate names the catastrophe, the reason, the number of cards and what is lost, for 6 seconds, in the half of the screen where nothing falls. A building on broken land is pale. Replaced by D1015 in step 63. | R342, R345 | By eye |
| D677 | Page | Each of the four has a sound of 4 to 5 seconds, cut from the student's recordings. The loud moment is when the first blow lands. The hammer is heard at each of its three blows, at 1.0, 2.05 and 3.1 seconds, and the fire grows after them. All recordings together stay below 1000 KB (900 until step 50). | R344, R252 | Test |
| D678 | Page | "How to play" explains Mayhem in a game of Mayhem: the four habits, the holes, and what happens to a finished land and to a building. | R345 | Test |
| D679 | Board | If the card misfits on exactly two opposite sides, a road waits on both, and the card has meadow there, one coin joins the two roads. Every other side must fit, and a card is crossed only once. | R346 | Test |
| D680 | Rival | The Owl and the Fox know this way too, and pay one coin for it. | R346 | Test |
| D681 | Page | The square is gold like every square for a coin. "How to play" says that one coin joins two roads that face each other. | R346 | Test |
| D682 | Ages | There are four ages. When Athena has the stones of the third age, the Hellenistic Age begins like the ages before it. | R347 | Test |
| D683 | Ages | It knows the stones for each length: normal 5, 5, 4 and 9, long 8, 9, 7 and 16 (the first ones were 3, 5 and 9 until step 54). The last number is the Colossus. With three players it takes two thirds of each number and with four players half, rounded. (Step 68 changes the numbers: D1082.) | R348, R349, R410 | Test |
| D684 | Ages | When the Colossus has all his stones he is finished: each gift for him pays 6 points, the age stays, and later stones are lost. | R349 | Test |
| D685 | Civilisation | Whoever has 3 different goods can give them for 3 points until the last card, also when the statue is finished. | R350 | Test |
| D686 | Civilisation | A wonder has a land, an age and points: lighthouse, oracle and stadium from the third age for 12 points, the Library (city) and the altar (mountains) from the fourth for 15. Nobody has to wait until the statue is finished. | R351, R352 | Test |
| D687 | Civilisation | In mountains the oracle and the altar can both be possible. Then both plates stand side by side, and the player takes one. | R351 | Test |
| D688 | Pile | The fourth age brings 6 cards with an elephant: PCPP, PCPC, RPRP, PMPP, PPLP and PCPR. No new temple comes with them. | R353, R347 | Test |
| D689 | Civilisation | An elephant brings 2 goods to whoever lays it, one after the other the good they have least of. | R353 | Test |
| D690 | Scourges | Talos wakes in the fourth age, after Scylla and Medusa if they are still to come and never beside another scourge, on the coast of the map. | R354 | Test |
| D691 | Scourges | After every card he goes 2 cards on along the coast, clockwise, and further if no card that is left fits at his heel there. | R354, R355 | Test |
| D692 | Scourges | Then he throws a rock at the nearest ship that is not yet hit, at most 3 cards away. A ship that is hit pays nothing in the evening, and the evening says who took it. Replaced by D1056 in step 66. | R354 | By eye |
| D693 | Game | A card on the square at his heel is a pull: 2, 2 and 5 points. After the third the statue gets a stone, he sleeps where he is, and all ships sail again. | R355, R356 | Test |
| D694 | Rival | The Owl and the Fox know the heel and count its points, keep their goods for a wonder while one is left, and give what is too much. | R350, R351, R355 | Test |
| D695 | Page | The Colossus grows in rows of stones as Athena does. When he is finished he is of bronze, his torch burns, Athena stands small and golden beside him, and a tap lets the torch flare up. | R349, R357 | Test |
| D696 | Page | Talos walks his way in 1.7 seconds. His rock then flies for 0.9 seconds, water splashes, and the ship lies on its side. The square at his heel shows the plug and how many pulls are done. | R354, R355, R357 | Test |
| D697 | Page | The scene "Talos is coming!" shows how he strides in and hits a ship. The scene "The plug is out!" shows people at a rope, the gold that runs into the sea, and how he falls asleep. | R356, R357 | By eye |
| D698 | Page | Scrolls fly out of the Library, and after a tap the librarian says one of six sentences. The fire of the altar always moves. After a tap it flares up for 5 seconds and the giants on the wall fight. | R357 | By eye |
| D699 | Page | The welcome, a plate when the Colossus stands, "How to play", and the plates for a tile that one holds, explain the new things in short sentences. | R357 | Test |
| D705 | Score | It adds 3 points for a gift and 6 more when the Colossus is finished, 12 or 15 for a wonder, and 2, 2 and 5 for the pulls. | R349, R350, R351, R355 | Test |
| D701 | Card | It knows whether it holds an elephant. The elephant stands on the meadow of the card. | R353 | Test |
| D702 | Page | One sees the elephant with its two baskets on the card, and the goods fly from it into the chest. The plates of two wonders for the same place stand side by side. | R351, R353 | Test |
| D703 | Civilisation | A ship that Talos has hit pays nothing in the evening. Replaced by D1059 in step 66: it is gone. | R354 | By eye |
| D704 | Scourges | After the third pull Talos becomes a sleeping giant on his card, and he never wakes again in this game. | R356 | Test |
| D700 | Game | Mayhem changes only the numbers of stones. A god breaks a Library, an altar or a ship with its tile as before, and Talos marches along the new coast. | R358 | Test |
| D706 | Game | It remembers who laid the last card or did the last deed (building, giving, feeding), also when the turn has passed on. | R359, R360 | Test |
| D707 | Page | The pictures of the Minotaur, Scylla, Medusa and Talos, when one comes and when one is turned back, are turned to that player (D562 already said so, but the next player was taken). The two pictures of Circe are turned to whoever laid her temple. | R359 | Test |
| D708 | Page | The welcome to a new age and the plate for the finished Colossus open turned to that player. The round arrow still turns them to the others. | R359 | Test |
| D709 | Page | The plate of a god is turned to that player. For a player at the bottom or the top it lies on the half of the map, above or below, where no tile falls; for a player at the side it stands upright on the left or the right half. | R360 | Test |
| D710 | Page | The hammer and the gold star are turned to whoever has the turn, as the fan of buildings always was. The buildings themselves stand on the map as before. | R361 | Test |
| D711 | Page | The coin and the mirror on a marked square, the mirrors of the hint for Medusa, and the head of the bull on a refused square are turned to whoever has the turn. | R361 | Test |
| D712 | Page | The setting sun is turned to whoever laid the last card of the day, also when it had to wait until a picture has closed. | R359 | Test |
| D713 | Card | A crossed card with a small temple has the balloon. Every other crossed card with a road of its own has the bridge. In both cases the two roads stay apart. (It changes D533 and D550.) | R363 | Test |
| D714 | Page | The balloon flies between two landing stages over the temple, and also over a great temple or another building. Who crosses waits for it and rides; who walks to the temple goes on below. No guard stands there. | R363 | Test |
| D715 | Page | "How to play" says that a god breaks up to 3 tiles, and names the small temple with the balloon. | R362, R363 | By eye |
| D716 | Page | The cannon begins 0.35 seconds after the tap, when the shell starts, and lasts 2.4 seconds. The splat (0.5 seconds) begins at 1.9 seconds, when it hits. | R364 | Test |
| D717 | Page | The wings begin at 0.4 seconds and fade away at 3.8, when the wax melts. The whistle begins at 6.1 seconds and goes down for 1.4 seconds, as long as he falls. The splash begins at 7.5 seconds and lasts 2.6. | R364 | Test |
| D718 | Page | A sound of the sky begins when the picture passes its moment, not by a clock of its own. So nothing is heard of a shell or an Icarus that a new game took away before that moment. | R364 | Test |
| D719 | Controls | A tap on a monster is answered as before (he hops, she snaps, a plate or a fish appears), and the noise comes at once. A second tap that throws Scylla her fish has the splash and not her noise. | R365 | Test |
| D720 | Page | The Minotaur also roars when a tap in the labyrinth makes him look out. A princess, the nymph, the girl, Circe and the sleeping Talos are silent. | R365 | Test |
| D721 | Page | The noises are those that one hears when a monster comes. Only Talos has a voice of his own for a tap: a heavy step, creaking joints and a hollow groan of 2.2 seconds. A program made it, until there is a recording. When he comes, the ground still shakes as before. | R365 | Test |
| D722 | Page | The Speaker knows for each sound when it is over. A tap is silent while the noise of the same monster still plays. | R366 | Test |
| D723 | Page | "Welcome to the" stands on the first line, and the name of the age larger (34 pixels, on a narrow phone less) on the second. "The Colossus stands!" stays one title. | R367 | Test |
| D724 | Civilisation | It remembers for each square which goods a treasury or an elephant gave there. | R368 | Test |
| D725 | Page | The plate says, for example, "(flag) got 1 (picture of oil). The good that this player had least of." The elephant names its 2 goods in the same way. | R368 | Test |
| D726 | Scourges | The coast of Talos is that of the largest piece of the map. Cards that touch only at a corner are one piece. On another piece, or when the card below him is gone, he wades to the nearest place on that coast and marches on from there in the same turn. | R369 | Test |
| D727 | Page | One sees him wade: his march begins where he stood, and takes 1.7 seconds as always. | R369 | Test |
| D728 | Minotaur | When the gods have broken the way, he and Circe leap to the nearest card on the other side, and Medusa does the same. A princess stays on her island. (As since step 45.) | R369 | Test |
| D729 | Civilisation | A closed labyrinth pays 1 bronze for each tile, and 1 more to whoever closes it. | R370 | Test |
| D730 | Civilisation | The good of a treasury or an elephant is the one that this player has least of, bronze not counted. | R370 | Test |
| D760 | Civilisation | Whoever closes mountains gets 1 bronze more. The bronze rises from the mountains, as the stones do. | R385 | Test |
| D761 | Civilisation | A gift or a wonder with bronze brings 5 points more, at once and once, however much bronze the player has. The wonder remembers it. | R386 | Test |
| D762 | Page | The plate of a wonder shows "+17" in gold instead of "+12" while bronze is in it, that of a gift "+8 now" instead of "+3 now". The points above the new wonder and a tap on it say the same number. (Changed by D997 in step 63.) | R386 | Test |
| D763 | Page | The price list says "+5 with (bronze)" at the gift and at each wonder. "How to play" and the note on a place for a wonder say it in words. (Changed by D998 in step 63.) | R385, R386 | Test |
| D764 | Page | The first lines of the file hold the number of its version. `Update` asks the website for the file, past every saved copy, reads only up to this number and stops. | R387 | Test |
| D765 | Page | It asks when "Who plays?" opens, so also at every start, and when the game comes back into view, at most once a minute. | R387 | Test |
| D766 | Page | Only a higher number counts as newer. Then "Who plays?" has a button at the top: "New version 52, Tap to load it". | R387 | Test |
| D767 | Controls | A tap on the button starts the loading. A second tap meanwhile does nothing. | R388 | Test |
| D768 | Page | The whole new file is loaded first, past the saved copy and into its place. Only then the game opens again. If the old version still opens, the next tap opens the address with the new number behind it, which no saved copy can answer. | R388 | Test |
| D769 | Page | During a game nothing appears on the map. The menu says "Version 52 is ready. You can load it before your next game." If somebody starts a game while the file still loads, the game goes on and nothing opens. | R389 | Test |
| D770 | Page | No answer, an error, a wrong answer or more than 5 seconds: the game says nothing. It never waits for the answer. If loading fails after a tap, the button says "It did not come. Play, or tap again". | R390 | Test |
| D771 | Page | "Version 51" stands small in the upper right corner of "Who plays?". | R391 | Test |
| D772 | Page | The sign for building is a long white plate with a gold ring: a hammer, and beside it the picture of each building that this player can pay for there. (It changes the round hammer of D469 and D570.) | R392 | Test |
| D773 | Page | The sign is at least 34 pixels high also on a small map, but it grows to 1.6 times its size at most. (Changed by D991 in step 63.) | R392 | Test |
| D774 | Page | Signs that would lie on each other move apart, each the same way, only as far as needed. | R392 | Test |
| D775 | Page | The catapult stands at 65% of its size, about three quarters of a theatre. The part of the map that answers a tap stays 84 by 84 hundredths of a card. | R393 | Test |
| D776 | Page | Its popup has three small pictures: a stone, a target up to 5 cards away, and "before your card, once a turn". What is there now is green with a tick, the rest is pale. (Changed by D997 in step 63.) | R394 | Test |
| D777 | Page | One line below says why it cannot shoot, the missing stone before the missing target. (Changed by D1025 in step 64.) | R394 | Test |
| D778 | Page | Below the catapult that one can build stands a target with "1" and a stone. (Changed by D990 in step 63.) | R394 | Test |
| D779 | Page | While a player looks at what they can build at one place, the other signs for building are gone. They come back when it closes. | R392 | Test |
| D780 | Page | The map is three sheets, one on the other: below, the edge of the earth, its water and who falls; then the cards; on top, everything that stands or moves on them. The browser keeps each sheet as a picture of its own, so a step of a person does not make it paint the cards again. The sheet of the cards is written only when a card has changed. | R395, R397 | Test |
| D781 | Page | The three sheets always show the same part of the map, and shake together in an earthquake. | R397 | Test |
| D782 | Controls | A tap that meets nothing on the upper sheet goes to the card below it, and only then to the sky. | R397 | Test |
| D783 | Page | What an element has already is not written again: places, colours and pictures. A moon or sun that has moved by less than a hundredth of a pixel stays where it is. | R395 | Test |
| D784 | Page | Who is more than 2 cards outside the screen goes on living, but is not drawn until the map comes nearer. | R395, R396 | Test |
| D785 | Page | Everything that sways without an end takes its steps with the pictures of the map, also outside it: the flame of the statue, the light around the pile, the rays of the sun, the signs in the bars. It completes D530, which reached only the map. Before, each of them made the browser draw 60 times a second. | R395, R396 | Test |
| D786 | Page | The map keeps its 30 pictures a second (D530), on every screen. A test guards it. | R396 | Test |
| D787 | Page | The clock of a scene does not count the time while nobody sees the page. | R398 | Test |
| D788 | Page | While a land is held, a fourth sheet lies on the map: dark everywhere, cut out exactly along the jagged border of this land. The rest of its own tiles is a little less dark. The sheets below do not change. | R399, R406 | Test, and by eye |
| D789 | Page | The dark covers the map and the sky at 60% (the student chose it among 40%, 60% and 78%). It comes and goes in 0.3 seconds, or at once for whoever wants less motion. The statue gets pale too. | R399, R403 | Test, and by eye |
| D790 | Page | A line of warm light runs along the border of the land. A road lights up in its whole width. A building of this land is lit as a whole. | R399, R400 | By eye |
| D791 | Page | A gap is a golden square with a white line where the land goes in. It does not pulse. | R400 | Test |
| D792 | Page | On each tile of the land lies a paper sign with the flag of its owner and a frame in the same colour, about 25 pixels or more on a map of usual size. It is turned to whoever has the turn. The first tile has no owner and no sign. | R401 | Test, and by eye |
| D793 | Page | The words look for the place on the screen that hides least: a gap counts twice as much as a tile, the finger nine times. Of equal places the nearest one wins. | R402 | Test |
| D794 | Controls | The light goes when the finger goes, when the words go, or when a second finger comes. Moving the finger moves the map and keeps the light. | R403 | Test |
| D795 | Page | A finger on a building or on a hammer lights up the land where it stands. Villages, small temples, ships, treasuries, elephants, creatures, suns and the meadow have only words. | R399, R404 | Test |
| D796 | Controls | After a tap on a land one line stands beside the finger for 3.5 seconds: "Hold it longer, and the whole city lights up". It comes at most three times after each start of the game, and never after one has held a land. The device remembers that, if it can. | R405 | Test |
| D797 | Page | "How to play" explains holding for every game. Until now it stood in the part for Civilisation, so a simple game did not show it. | R405 | Test |
| D798 | Page | All texts say "tile". Names inside the code stay. | R407 | Test |
| D799 | Scourges | Who has just woken can step back: it is not out, stands nowhere, and the story does not tell of it. The page lets it do so when an age begins, before it draws. What else the same turn has told is shown at once. | R408 | Test |
| D800 | Page | When somebody enters the age, the monster comes in, on the place that the rules gave it, and the map is drawn once: smoke and sound at once, the popup 1.2 seconds later, for Talos 2.6. | R408 | Test |
| D801 | Civilisation | Each chest holds 1 wood and 1 stone at the start, with "War" 1 wood and 1 bronze. | R409 | Test |
| D803 | Pile | Seven tiles change: 2 CPPP, 1 CPCP, 2 CPRP, 1 CPLP and 1 CCCP go. 2 OPPP, 2 MPPP, 1 OPOP, 1 MPMP and 1 OPMP come. Of the 48 extra tiles 2 CPPP and 1 CPRP go, and 1 OPPP and 2 MPPP come, twice for Mayhem. With "Civilisation" 24 of 96, 35 of 144 and 46 of 192 tiles have a city (31, 45 and 59 before). (21 of 96 and 30 of 144 tiles have a city since step 68.) | R411 | Test |
| D804 | Page | A good in the words of a land is its number and its picture, 26 pixels large. A price is the pictures with a plus. A screen reader still says the names. The words of a village, a temple, a treasury and an elephant use the same pictures. (Changed by D995 in step 63.) | R412 | Test |
| D805 | Page | A good that somebody pays or gets is a number and its picture, 26 pixels large: in the welcome to an age, in the plates of Scylla, the catapult and the wonders, in Scylla's scene, and in "How to play". There the first lines name each good once. A screen reader says the names. | R413 | Test |
| D817 | Score | From 4 tiles on every tile counts three times, in every land. (It changes D15, D55, D254, D506 and D549.) | R422 | Test |
| D819 | Siege | A hit is worth 2 points, or 6 when the city was closed and big, and the points of the building or the wonder on that tile. They come when the stone lands. | R423 | Test |
| D820 | Page | A small sign with "+2" or "+17" stands below the rings of each target, turned to who shoots. After the hit the points fly (D964). | R423 | Test |
| D827 | Page | The goods of all owners rise and fly at the same time, each to the chest of its owner (D1146). | R421 | Test |
| D828 | Page | A ship, its sun and its harbour name the same reason: Scylla is hungry, or it is stone. (Talos until step 66.) On a small map a finger finds the ship within 22 pixels. | R424 | Test |
| D829 | Page | The scene "The plug is out!": the plug flies off, small sparks rise to the side like fireflies, green follows the fading glow from the head down in 1.3 seconds, and he sits down. "His golden fire goes out. Talos sleeps." The sleeper is green on the map and on his plate. | R425 | By eye |
| D830 | Page | The welcome to an age and "How to play" say "6 new tiles come into the pile" and what each of them has. | R426 | Test |
| D834 | Civilisation | From the third age on, a building of this player that is not bigger yet can grow, for its own price, while an evening is left that pays. Not while it is stone, broken, beside the Minotaur, or in a lake while Scylla is out. A catapult cannot. | R427, R428 | Test |
| D835 | Civilisation | A bigger building pays 3 points more every evening, 2 in a long game. It pays nothing while its land is open or it is stone, and a harbour nothing extra while Scylla is out. | R428 | Test |
| D836 | Civilisation | An upgrade brings Athena or the Colossus 1 stone, like a building. | R427 | Test |
| D837 | Game | An upgrade gives no points at once. | R428 | Test |
| D838 | Civilisation | After one gift nobody can give again until the next tile lies. | R431 | Test |
| D839 | Game | The next player can give again. | R431 | Test |
| D840 | Ages | The stones for the three ages of Athena and for the Colossus. Normal game: 7, 9, 8, 11 for two players, 4, 5, 5, 8 for three, 3, 4, 4, 6 for four. Long game: 11, 14, 14, 20, then 7, 9, 8, 15, then 6, 7, 7, 11. (It changes D683.) (Step 68 changes the numbers: D1082.) | R432, R433 | Test |
| D841 | Ages | A gift brings 4 points when the statue is finished, not 6. (It changes D449 and D705.) | R432 | Test |
| D842 | Ages | A finished Colossus counts no more gifts and no more stones. | R434 | Test |
| D843 | Civilisation | When he stands, nobody can give, and the price list has no gift. (It changes D684.) | R434 | Test |
| D844 | Siege | Within 5 tiles a catapult can hit every tile that belongs to another player, on every land. What stands on a tile decides whose it is, and otherwise whoever laid it. So a building of another player on an own tile is a target, and an own building on a tile of theirs is not. Small temples, creatures, the newest tile and the own city stay safe. (It changes D747.) | R430, R439 | Test |
| D845 | Rival | The Owl and the Fox upgrade before they give when it still brings 9 points or more, and after their buildings when it brings 2 or more (4 until step 60, when the goods were worth something in the battle). | R437 | Test |
| D847 | Page | A gold arrow stands where one can upgrade. The plate shows the price, "+3" with the number of evenings that are left, and the stone for the statue. (Changed by D990 in step 63.) | R429, R428 | Test |
| D848 | Page | Each kind has a bigger picture: the theatre more rows and pennants, the agora a long hall and a golden statue, the harbour a second pier and a light, the taverna a second floor and lanterns, the temple golden columns. | R429 | By eye |
| D849 | Page | The words of a held building say what its upgrade gives. | R429 | Test |
| D850 | Page | Whoever holds the statue reads the plate about it. A tap on the finished Colossus shows it too. (Changed by D994 in step 63.) | R435 | Test |
| D851 | Page | Who is poked moves once: Scylla 1.7 seconds, Medusa 1.5, Talos 1.5 with two stamps that shake the map by 3 pixels, the nymph and the princess 1.1, the sleeper 1.6, the Colossus 2. A building moves about 1 second. First the thing moves, with a sound of the game, and then its plate comes. Another tap waits until that is over. With less motion only the sound and the plate come. A building of stone does not move. | R436 | Test |
| D852 | Page | The Colossus bends at his belt, 34 degrees towards the map, and his torch flares up. | R436 | By eye |
| D853 | Page | A poke at a building also lets the land below it answer: dolphins leap, the boar charges, stones roll. A tap on its sun shows what it pays, and the building moves. | R436 | Test |
| D854 | Page | The finished Colossus does not shine, and "The Colossus stands!" says that he sinks 5 ships and needs no more gifts. | R434 | Test |
| D855 | Page | The statue shines only until the one gift of this turn is given. | R431 | Test |
| D856 | Page | The welcome to the Classical Age, the price list and "How to play" say the upgrade, one gift in a turn, 4 points for later, and what a catapult can hit. | R438 | Test |
| D857 | Siege | A hit gives the points of the tile in its best land, three times in a closed big one, and those of the building or wonder that falls with it. For an own tile below a building of theirs it gives only the points of the building. | R440 | Test |
| D858 | Civilisation | A wonder that fell is free again: whoever has a place and the goods can build it, for 12 points. | R440 | Test |
| D859 | Page | The words about War say it: the plate of the catapult, the hint while one aims and "How to play". | R439, R440 | Test |
| D860 | Page | Ships rock and ring a bell, small temples and treasuries hop, the elephant lifts his front legs and comes down with a heavy step, each for about 1 second, and then their plate comes. A wonder keeps its own answer. Its plate comes 1.8 seconds later, and after a voice when it has ended. | R436 | Test |
| D863 | Page | The note goes when the browser says that the page is small, or when one sees its whole width. | R442 | Test |
| D864 | Controls | While the page counts as enlarged, it looks every half second whether it still is. | R442 | Test |
| D731 | Civilisation | Bronze counts as one of the 3 different goods for a gift and for a wonder. No building asks for it. | R371 | Test |
| D732 | Ages | A gift with bronze raises 5 stones for the Colossus. For Athena, and when he is finished, bronze brings no more stones than another good. | R372 | Test |
| D733 | Score | The giver of such a gift gets 8 points at once: 3 and the 5 of D761. | R386 | Test |
| D734 | Civilisation | Without a choice, bronze is the first good to be given, because it brings more. Then come the goods that the player has most of. | R373 | Test |
| D735 | Civilisation | With 5 kinds a player keeps 2. A tap on a good that would go keeps it, and the one kept longest goes instead. A tap on a pale good gives it, and keeps the one that they have least of. | R373 | Test |
| D736 | Controls | A tap on any of the goods on the plate changes the choice, and the plate stays open. | R373 | Test |
| D737 | Page | The plate of a gift shows 5 stones as soon as bronze is in it for the Colossus. With five kinds it is larger: three goods above, two below. Replaced by D993 in step 63. | R372, R373 | By eye |
| D738 | Pile | 96 cards, 10 with a labyrinth: HPPP 8, HPHP 2. PRPR 5 and MPPP 5. (Step 68 changes it: D1078.) | R374 | Test |
| D739 | Page | Bronze is three ingots, in the chest after the stone. The chest is narrower on a phone (up to 415, 385 and 340 pixels) and beside the map. The bars for two and for one alone are 672 and 594 pixels wide, and the plate of the Owl or the Fox 384. | R375 | By eye |
| D740 | Page | A labyrinth that one holds, "How to play", the price list and the welcome to the Hellenistic Age speak of bronze. | R370, R372 | Test |
| D741 | Rival | The Owl and the Fox use bronze by the same rules. The Fox counts a bronze as a good and its 5 points when it closes a labyrinth or mountains. | R371 | Test |
| D742 | Page | The dialog "Who plays?" has a third switch, "War". Switching it on switches "Civilisation" on, and switching that one off switches "War" off. | R376 | Test |
| D743 | Game | A game with "War" has a Siege and gives every player 1 bronze at the start, and 1 wood instead of wood and stone (D801). Without it there is no Siege. | R376, R378 | Test |
| D744 | Civilisation | With "War", a closed city offers a catapult beside the theatre: 1 bronze and 1 wood. It does not count as a theatre for trade roads. | R377 | Test |
| D745 | Score | A catapult brings 3 points at once. A shot changes nobody's points. | R377, R382 | Test |
| D746 | Siege | A catapult reaches every card that is at most 5 rows and at most 5 columns away from a card of its city. | R380 | Test |
| D747 | Siege | (Changed by D844.) Targets are the cards in reach with a city on them that another player laid, without a temple, without a creature, not the newest card, and no card of the city where the catapult stands. | R381, R382 | Test |
| D748 | Siege | A catapult is ready when its owner has the turn, has not taken a card, has not shot in this turn, has a stone, and has a target. | R379, R381 | Test |
| D749 | Game | A shot takes 1 stone and breaks the card as in Mayhem: a hole, open lands, points stay. After a shot the turn goes on. | R379, R382 | Test |
| D750 | Board | A hole from a shot can be filled at once by anybody, as one from a god. | R382 | Test |
| D751 | Page | A red target with a stone, at least 46 pixels wide, stands above a catapult that is ready. | R381 | Test |
| D752 | Page | While one aims, the map is dark, targets light up red, and a dashed line shows how far the stone flies. The chosen card has a white frame, a dotted way and the price. | R381 | By eye |
| D753 | Controls | The first tap on a target chooses it, the second one shoots. A tap anywhere else, and Escape, stops the aiming and costs nothing. | R379, R381 | Test |
| D754 | Page | The catapult grows large with two soldiers, throws after 1.6 seconds, and the stone lands after 2.65. The card shatters with dust, and after 2.9 seconds the points fly to whoever shot (D964). All of it lasts 4.7 seconds. | R383 | By eye |
| D755 | Page | Two recordings: the shot, 2.1 seconds, and the hit, 3.6 seconds, with less rumble and more of the high, stony part. | R383 | By eye |
| D756 | Page | A tap on a catapult says what it does, whose it is, and why it cannot shoot now. "How to play" has a part "War". | R381, R383 | Test |
| D758 | Controls | A tap on "War" starts the next game with it or without it. | R376 | Test |
| D759 | Civilisation | A shot takes its stone from the chest of the shooter, and from nobody else. | R379 | Test |
| D757 | Rival | The Owl and the Fox never choose a catapult and never shoot. | R384 | Test |
| D587 | Page | The plate in pictures above her has a fourth line: no fish, the evening, −2. Her scene, her plate in words, the welcome and "How to play" say the rule. | R305 | Test |
| D563 | Page | While he is out and she is not there, a card with a temple in the hand glows golden, and the squares for it are golden. | R293 | Test |
| D564 | Page | A golden light stands above the temple that called her, until she has found him. On the map Circe is 1.6 times her drawing (1.2 before), the Minotaur 1.55 and the princess 1.4. | R293 | Test |

"Checked by" is "Test" or "By eye". Example of a row: D1, Snake, "when its head is on a wall square, the round is over", R1, Test.

## Screen

The mock-up you signed off is `mockup.html`, in this folder.

Step 25: the student chose bar B, the nameplate. Three bars were in the mock-up. A, the calm line: no colour behind the points, numbers beside the goods. B, the nameplate: the own points on a plate in the own colour, numbers below the goods. C, only mine: like B, without the points of the others. A is the quietest, but the own bar is harder to find. B shows at once whose bar it is. C is the emptiest, but one reads the points of the others upside down in their bars.

## Numbers

| Value | Chosen | Tried and not chosen | Effect on the user |
|---|---|---|---|
| Cards in the pile | 60, and one starting card | 40, 46, 52, 55 | In a simulation of 1000 games of two players who like to finish things: 26 landscapes finished (12 with the 40 cards), 47% of all landscapes closed (38%), at most 6 turns without a finish (8), a map of 15 by 11 (12 by 9). The first player wins 53% |
| Cards in the pile, step 10 | 72: the 60 of before and 12 new ones | swap 11 to 12 cards and stay at 60; 72 cards with 12 new ones and 12 swapped; 60 different cards for all holes with three sides | Simulation of 1000 games, before and after: 26 and 38 landscapes finished; holes with three or four sides that no card could ever fill, at the end, 54% and 41%; landscapes of five cards or more finished, 1.1 and 1.2 a game. Swapping instead of adding brings the 41% down to about 34%, but a third fewer big landscapes get finished (0.7 a game), and a card for all three sides leaves 0.3. The map gets about one card longer and wider |
| Big landscape | 5 cards | 4 cards | From this size every card counts three times (double until step 34) |
| Points per card | city 2, lake 2, olive grove 3, mountain 1, road 1 | mountain 0, 2 and 3 | In a simulation mountains give about 8% of all points. Risk pays a little less than with 0 (42% of the games instead of 49%) |
| Last card | at least as many points as the other player, and 2 extra | 2 extra only, all points, the full points for both, 1 extra for each card | In the simulation 7% of the finished landscapes raise somebody. All points for the last card stays refused (step 1) |
| Smallest card | 56 pixels | 41 pixels, where the whole map fits on a phone | Large enough for a finger. On a phone the players move the map late in the game |
| A drag starts at | 8 pixels | | A finger that shakes still counts as a tap |
| Banner changes colour | 0.35 s out, 0.9 s in | an instant jump | Calm, but the next player can go on after about a third of a second |
| Map glides | 1.2 s | an instant jump | Slow enough to follow with the eyes |
| Jagged | 5.5 of 100 | 0 and 8.5 | How far a cape reaches. Water all of it, mountains 0.7, groves 0.5, city walls 0.28 |
| Dolphin | leaps every 7 s | | Calm: most of the time the lake is still |
| Buzzard | one circle in 13 s | half this size | The first one was too small and too brown to see on the mountains |
| Wild boar | 5 s of trot, 2 s of rest | | |
| People | 1.05: about 19 of 100 high | 0.7 in small cities, 1.15 in large ones, 1.25 on roads, 1.35 in celebrations | "Can all the people be the same size?" |
| Walkers | 9 of 100 a second | | About 11 seconds for one card |
| Celebration | 3.6 s | | Long enough to see, short enough not to delay the next card |
| Answer to a touch | 2.8 s | | Half a second to run away, about a second there, and slowly back |
| Thickness of the rock | 30 of 100 | | Clearly thick, but it leaves most of the next square free |
| Waterfall | 92 of 100 long | | It ends as mist before the next card but one |
| Falling | every third person at an open end | every sixth, every one | Mock-up, 12 people on 7 open roads: a fall about every 6 seconds with every third, every 13 with every sixth, every 2 with every one |
| At the edge | 1.3 s of looking down, 1.7 s of falling, 3 s away | | Time to see it coming |
| Running after a touch | 62 of 100 a second | | About seven times as fast as walking |
| Panel | 122 pixels high on an upright screen; 180 by 368 beside the map (330 before step 9); 76 high on a sideways tablet, face to face | about 250 pixels, or 270 wide and as high as the screen (before step 6) | The map gets the room |
| Points on the cards | 40 of 100 high, for 3 s | until the next card | The student: the map and the fireworks are free again sooner |
| Crumbling | 0.9 s until the last piece starts, 1.1 s for each fall | | About two seconds: long enough to enjoy, short enough to see it every time |
| Length of a day | 400 s at least, three days in one game | 1000 s and one day (step 8); one and five days can be tried in the mock-up | At 18 seconds a turn a day takes about 8 minutes, and sun and moon move about 4 pixels a second on a tablet. Before it was about 1 |
| The Owl | notices 4 of 10 squares, and up to 6 points by chance | all squares, as before; half | A middling player (an Owl that notices half) lost 86 to 90 of 100 to the old Owl. Against the new one they win 64 to 68 of 100, in 600 games |
| The Fox | notices 2 of 10 squares, but everything in one turn of three (four until step 39); 6 moves, 12 imagined orders, 2 turns ahead | everything on every turn, as before | A middling player won 0 of 24 against the old Fox. Against the new one they win 50 of 100, in 72 games. It wins 78 of 100 against the new Owl, in 72 games |
| Crimson | #33254f, #7e2c4b, #bb4244 | | The student: "nice crimson colours" |
| Day | #3a6479, #557f8d, #7d9c98 | #2b6289, #3f7d9c, #5795a8, a clearer blue | Soft, like an old painted map, and darker than the land |
| Shooting stars | one every 60 to 120 s | every 35 to 70 s | The student: "a few". Only at night, so about 4 to 8 in a game of 20 minutes |
| Light of a shooting star | 0.45, 2 pixels thick | 1, 3 pixels thick | The student: "not too bright" |
| Flag | 30 pixels in a bar, 42 on a sideways tablet face to face, 44 with the big points, 19 in a sentence, 26 in the bar of a phone held sideways | | On the cards it is about 11 to 20 pixels, so the one in the bar is the clearest |
| Temple at the end of a road | 60 of 100 from the side where the road comes in, size 1.1 of the larger drawing | 81 and size 1.5 until step 35; 52 (the middle) and size 1.7, before step 11; 77 and 79 | In the middle, a third of its places were partly covered. At 77 and 79 a cape still touched it in a few of 3200 tries, at 81 in none |
| Cards for 3 and 4 players | 72, the same pile | 96 | Simulation of 4000 games for each number, players who like to finish things. Turns each: 36, 24, 18. Landscapes finished: 36, 37, 37. Average points each: 123, 85, 63. With 96 cards the map grows from 16 by 12 to 19 by 15 cards, too large for the height of a tablet |
| Place at the table | player 1 starts | | In the same games the first to the last player win 52, 48% (two), 33, 35, 32% (three) and 26, 26, 25, 24% (four). Nobody needs a bonus for the place |
| Last card, 3 and 4 players | at least as many points as the best other player, and 2 extra | 2 extra only | It raises somebody in 11% of the finished landscapes (5% with two in the same simulation), and gives each about 4 to 6 points a game more. The places stay equally good |
| Flags 3 and 4 | gold #f2b21b, black #231d2b | purple, green, pink, orange, white | Distance to the nearest of the red and blue flags, at worst for normal and three kinds of colour-blind sight: gold 28, black 22, purple 5, green 5, pink 7. Under 10 they look alike. White and orange come too close to sand and gold |
| Coins | 3 for each player, unused ones worth nothing | crossing cards that have a road too | The student: 3. Simulation of 200 games for each number, players who like to finish things. A coin can be used in about 16 of the 72 turns. Two players use 4.3 of their 6 coins in a game, three 4.6 of 9, four 4.3 of 12, so a player of four uses about one. Landscapes finished with two: 40 instead of 37. Almost every coin these players paid also closed a landscape, often a small one on a single card, worth 3 to 5 points. If such a small one gave nothing, two players would pay only 1 coin of 6 in a game. If he crosses roads too, four players use 11 of 12, but fewer roads (7 instead of 9) and only half as many big landscapes get finished |
| Cards that the ferryman can cross | 8 of the 72 (19 of the 84 since step 17, with the balloon): CLLP, OLLP, CMPP, MOPP, COPP, LCPP, CMOP, LMPP | | They have a meadow side and no road. All are from step 10 |
| Cards that a coin can cross, step 24 | 22 of the 96: 16 with a road, by bridge, and 6 without: CPCP, LPLP, OPOP, MPMP and HPHP twice | 41 of the 96, the rule since step 13 | The student: "22 is ok 🙂 for 12 coins in the game playing 4". Simulation of 300 games of two for each rule, and 200 of four (40 for the old rule), players who take the best points they notice. A coin helps in 53 of 96 turns instead of 76. Two players pay 2.3 of their 6 coins instead of 5.8, four pay 2.1 of 12 instead of 8.7. The old rule was mostly used to close a land of one card, 3.8 times in a game of two. Now never. Landscapes finished: 45 instead of 48 |
| Cards that a bridge can cross | 20 of the 72 (15 of the 84 since step 17, 14 since step 18): CPRP, LPRP, OPRP, MPRP (4 each), PPRP (3) and PRPR | 37 of the 72: also those with a lake, a city, a grove or mountains where the bridge starts | Simulation of 300 games for each rule, players who like to finish things. Two players pay 5.5 of their 6 coins (4.3 without bridges), four pay 7.1 of 12 (5.0). A coin can be used in 38 of 72 turns with two players (15 without), and in 51 with four (15). As many landscapes get finished as before: 41 a game. With the 37 cards, two players run out of coins in every game, and four finish twice as many landscapes of a single card (10.6 instead of 4.8), which is a cheap way to points |
| Times of the shell | hit 1.9 s, loose 4.4 s, asleep 7.4 s, over 8.6 s | | Long enough to laugh at the face, and over before the next turn |
| Start of the shell | the card that is nearest to 2.6 moons away | the last card laid | The last card can be far away or outside the screen |
| Cards in the pile, step 17 | 84: 18 new, 6 fewer of the old ones | 72, with 19 swapped; 91, all new ones added; 96 | Simulation of about 1000 games of players who like to finish things (400 for those not chosen), without coins. Landscapes finished: 38 now, 45 with 84, 38 with 72 swapped. Of five cards or more: 2.9 now, 3.0 with 84, 2.3 with 72 swapped. Holes with two sides or more that no card fits, at the end: 4.7 now and 4.5 with 84, so new holes keep coming. The map grows from 15 by 12 to 16 by 13 cards. 96 cards were too many for a tablet in step 12 |
| Which holes get a card | MCPP for the student's picture; LPPO, LPMR and CPLO | 300 other cards | These four of the best fitted the most dead holes in 880 simulated games. LPPO alone fits one in every second game |
| Cards in the pile, step 20 | 96: 12 with a labyrinth on top of the 84 | 92 with 8 new ones: not the same number of turns for three players | A game is 12 turns longer, about 4 minutes. 96 is the next number after 84 that 2, 3 and 4 divide |
| The way of the Minotaur | to the next land that is nearly finished, one card a turn | by chance; to the newest card; to the most valuable land; staying at the nearest land | By chance and to the newest card he was hardly ever in the way. Staying was more in the way, but he moved only once or twice a game |
| What he refuses | only the eight squares around him (since step 26) | the eight squares and finishing where he stands (steps 20 to 25); only finishing where he stands | Step 26: a player asked why a square two cards away was closed. In 60 simulated games the old rule closed a square further away in 7 games, so he is hardly weaker. Step 20: The best square of a player is refused 0.8 times a game instead of 0.3. A person who uses him on purpose will do it more often |
| Circe | two cards a turn, 5 points | one card a turn | With one card he can keep away from her for long |
| Price and worth of a building | two goods: theatre 6 points, agora 3 and 2 every evening, harbour 4 and from the Archaic Age 2 every evening, a temple 4 each time | 8 points for each | The prices are those of the student. An early agora is worth more than a theatre, a late one less, so the choice in a city is a real one |
| Buildings in a city | one | one for each player with a card | 300 and 150 simulated games of two: 8.7 and 9.8 buildings a game. With one place, waiting is a risk in every third city |
| What makes a trade road | it passes a city and a grove, a lake or mountains | it must end in both | 7 roads a game instead of 1.3 |
| When trade pays | in the evening, 3 times a game | at dawn and dusk, 6 times; every round | Fewer interruptions. At dawn the first time comes before there is a road. Every round would reward the first road most |
| What a trade road pays | 2, and 4 with a building | 1, and 2 with a building | With 2 and 4 trade gives about 33 points and buildings 26 to each of two players, of 221 in all. The leader after half the cards wins 70% of the games with and without the extension. It changes the winner in 11% of the games of two, 18% of three and 24% of four |
| What the Fox thinks it is worth when it lays a card | a good 2.5 points, a building place 2, a trade road 2.8 for each evening that is left | nothing, as in the game without the extension | A pair of goods pays a building of 6. It won 92 of 102 simulated games against the Owl. In the last 12 cards goods and places are worth less |
| What a gift brings | 3 points now, 8 more when the age begins | 2 and 5, with the old prices | 600 recorded games of two, replayed with six ways to play. Every way wins 43 to 57 of 100 against every other; always building against always giving is 54 to 47. Three players: 27 to 41, a fair share is 33. Four: 20 to 29, a fair share is 25 |
| What the lands give | grove wood and oil, lake one fish, mountains two stones | grove wood or oil, by choice; mountains one stone | With a choice there was too little for everything: always building beat always giving 70 to 30, and the Classical Age nearly never came. A choice is also one more tap |
| Stones of Athena | 6, then 12; a gift 3, a building 1 | 6 and 8, with the old prices | The Archaic Age begins at about card 50 if nobody gives and 37 if all give. With the finished rules, 200 games each: the Classical Age comes in 12 of 100 games if nobody gives, in 76 if both give as long as the other does, and in 88 if all always give |
| New cards | 6 among the next 12 | added on top of the pile | The game keeps its length, and the evenings stay where they are |
| A ship each evening | 2 points, from two ships on | 3 | With 3 the extension gave more than a third of all points |
| A wonder | 12 points, for the price of a gift to Athena, three in a game | all three in a city, for oil, fish and marble | Each wonder has its own land, like each building, and nobody confuses it with a temple or with Athena |
| Treasury | the good one has least of | double points for the lands on the new cards | With double points only 0.2 to 1 wonder a game was built |
| Days in a game, step 25 | 6, with half the pay each evening | 3; every so many turns | The student: "every evening", with days that pass faster. Simulated, 2 players who mix: 437 points in a game instead of 441, the extension gives 36 of 100 points instead of 37 |
| A day, step 25 | 200 s at least | 400 s | Twice as many days in the same game, so sun and moon move twice as fast: about 8 pixels a second at a normal speed of play, 12 at most |
| Fish of a lake | 2 | 1 | With 1 a game had only 0.2 to 1.4 harbours, with 2 it has 1 to 2.4 |
| Stones of Athena, with any three goods | 6 and 12, as before | 9 and 12, 9 and 15 | With more stones the Classical Age came in only 8 to 51 of 100 games. With 6 and 12, of 100 games: 60 if both mix, 85 if both give as long as the other does, 12 if nobody gives, 97 if all always give |
| Points from the extension, step 25 | 35 to 41 of 100 | | The limit of R171 is 45. Always building against always giving is 42 to 46, and the other 12 are draws; every other pair wins 40 to 62 of 100. Measured again with the finished game, 300 games of each pair: 40 to 60 |
| Scylla | 4 fish and two in a turn since step 65; 5 fish since step 36 (it was 3), one in a turn, 2 points for one, 5 for the last | she comes with the next finished lake, not at once | In step 36, about 450 games each, fed only by hand: with 5 fish she stays 22 turns, with 4 fish 16, with 3 as before 5.5. With 5 she is never full in 5 of 100 games, and Medusa comes in 80 instead of 89, with four players 53 instead of 65. Before: she comes in nearly every game and stays 3 to 5 turns, because each lake that she snatches counts as its two fish. The rest of the time the lakes belong to the ships |
| A hungry evening | `HUNGRY_EVENING` = 2 points | for each player without a fish that day, never below 0 | In step 37, 500 to 600 games each. She is hungry on 1.3 evenings a game with two players and on 1.1 with four. Who feeds her when they can loses 1 point a game. Who never does loses 5.6 with two players and 2.8 with four, and also misses the points for the fish. If everybody were spared on her first evening, only 27 of 100 games would have a loss, with the rule as it is 56. She stays 20.7 turns instead of 22, and Medusa comes in 80 of 100 games, with four players in 51. If nobody ever fed her, she would stay to the end, Medusa would never come, and each would lose 7 |
| What helps against Medusa | a lake in her row or column, or beside her | a mirror for stone and oil; a lake only beside her | The mirror for goods was never bought, and a lake only beside her helped once in five games. Now she is out for 2 to 6 turns, in a third to four fifths of the games. In 10 to 20 of 100 games she is still out at the end |
| Turns with a scourge | 25 to 32 of 96 | 22 with the Minotaur alone | Only the Minotaur stops cards, so laying cards is not harder than before |
| Coins again at a new age | 3 | keep what is left; add 3 | The student: "full coins again". In the simulation players use only about 1.6 coins a game, so it changes little there. Real players may use more |
| Green of player 4 | #00915a | #00a06a, #12b886, #0b7a4b | Distance to the nearest colour (red, blue, yellow, sand, grove, lake), at worst for normal and three kinds of colour-blind sight: 20. Black had 45. Under 10 two colours look alike. The nearest one is red, so the shapes of the flags matter more than before |
| What a grove gives, step 28 | 2 wood and 1 oil | 1 and 1; 2 and 2; 1 and 1 with new grove cards | In a simulation of two players who mix their ways a player of today is stuck in 52 of 100 turns of the second age: two goods or more, and nothing to do with them. One more wood would free them in 50, one more oil in 21. With 2 wood and three new grove cards it is 37. 2 and 2 left oil over |
| New cards with a grove in the Archaic Age | 3 of 6 | 0 as before, 2, 4 | Before there was none, and the six even took the place of old cards with a grove. With 3 groves close 1.0 times in 10 cards of the second age instead of 0.8. 4 brought no more, and 2 a little less |
| Stones of Athena, step 28 | 7 and 15 | 6 and 12; 6 and 15; 6 and 18; 8 and 16; 8 and 18 | With 6 and 12 the last age nearly always came, even if nobody gave (94 of 100). With 8 and 16 it came as seldom as before (72). With 7 and 15 it comes in 89 of 100 games of two who mix (68 before), at card 73 instead of 79; in 57 to 63 if nobody gives (5 before), and in 99 if all give. With three and four players: 75 and 73 (57 and 48 before) |
| What a gift brings when the age begins, step 28 | 6 | 8 as before; 5 | The ages come more surely now, so with 8 always giving beat always building 70 to 30. With 6 it is about 61 to 39 in 510 games, just over the limit of 60, and with 5 it was 52 to 48 in 160 games. The other pairs are 46 to 52, a grove hunter wins 55 (54 before), and a middling player beats the Owl 74 of 100 and the Fox 55 |

### Step 33: how one turns Medusa back

200 games of each kind, by players who lay cards like the Owl and mix their ways to spend goods. The numbers are for the games in which Medusa comes, first for 2 and then for 4 players. Rules changed from outside, with `notes/medusa-simulation/medusa.mjs` in the project files.

| | Before | Grey around her, any lake | Chosen: grey around her, a lake must be closed |
|---|---|---|---|
| Turns that she is out | 7.1, 6.1 | 5.3, 4.2 | 10.0, 8.1 |
| Turned back before the end | 84%, 72% | 93%, 76% | 71%, 55% |
| Games in which any building was ever stone | 49%, 41% | 53%, 43% | 63%, 54% |
| Turns in which she stops somebody from building | 1.1, 0.6 | 1.0, 0.5 | 1.5, 0.9 |

So before this step more than half of the games with Medusa never showed anything of stone: she walked about and nobody saw what she did.

## The 96 cards

Each letter is one edge, clockwise from the top: C city, L lake, O olive grove, M mountain, P meadow, R road, H labyrinth. The starting card is CRPR.

Strange lands, 8 cards: XXXX (X fits beside everything, step 68).

One thing only, 67 cards:

- Roads: PRPR 2, PPRR 2, a village RRRP 3, a temple PPRP 4.
- One land that ends: CPPP 3, LPPP 6, OPPP 10, MPPP 10, HPPP 8.
- Side to side: CPCP 2, LPLP 3, OPOP 4, MPMP 6.
- Two sides that touch: CCPP, LLPP, OOPP and MMPP 1 each (step 38).

Two things, 21 cards:

- A city with a road: CPRP 4, CCCR 2, RRCP 1, RRPC 1.
- Two lands face to face: CPLP 1, OPLP and CPOP 2 each, LPMP 4.
- A large land beside another, one each: CCCO, LLLC, LLLM, OOOL.

City, lake and grove have 28 edges each in the pile, mountains 29, the labyrinth 8 and roads 31. The starting card is CRPR, and no card in the pile is like it.

### Step 36: structures that stand alone

Simulation, 400 to 600 games each for two programs. "Alone": no card of a finished land carries anything else.

| Per game | Step 35 | 64 cards with one thing | **68, no village beside a land (built)** |
|---|---|---|---|
| Finished lands that stand alone | 0.1 | 4.5 | 4.1 |
| Lands left open | 34 | 26 | 26 |
| Roads left open | 19 | 14 | 13 |
| Finished lands | 29 | 28 | 26 |
| Turns with a real choice | 44% | 35% | 32% |
| Big moments | 1.2 | 0.9 | 1.1 |
| Trade roads, old rule and new rule | 6.8, 8.4 | 2.7, 7.2 | 1.0, 5.0 |
| Third age reached | 94% | 98% | 91% |
| Turns with the Minotaur | 15 | not measured | 22 |
| Player turns in which a coin was missing | 0.0 | 0.3 | 0.7 |

What one card of each kind is worth was learned from 8,800 games with piles by chance: two lands face to face finish most, villages give most choice. A card with one thing scores in one place, so real choice falls: that is the price. The Minotaur stays longer because 4 cards have a temple instead of 11, about as long as in step 34 (21 turns).

A card that fits nowhere goes back unseen (R7).

### Step 33: roads that bend, and a Medusa that walks on

Simulation with the finished rules, 800 games each with two players who lay cards like the Owl. "No card fits" counts the holes with two or more neighbours at the end that no kind of card in the pile fits.

| Mix | Cards with a bend on the map | Roads finished | Roads left open | Landscapes finished | Of five cards or more | No card fits |
|---|---|---|---|---|---|---|
| Step 32 | 3.6 | 14.6 | 22.6 | 46.6 | 1.3 | 10.3 |
| Three plain bends | 12.5 | 14.7 | 21.8 | 45.1 | 1.1 | 9.9 |
| **Four plain bends (built)** | 13.5 | 14.6 | 21.8 | 44.4 | 1.1 | 9.8 |
| Five plain bends | 14.4 | 14.6 | 21.5 | 43.6 | 1.1 | 10.0 |
| Four, but CPRP, LPRP, OPRP and MPRP lose cards too | 13.4 | 12.9 | 22.8 | 43.5 | 1.3 | 9.8 |

Three, four and five plain bends finish the same number of roads, so four stay as the student agreed. The cards that go out are straight roads. Where roads end in a land (CPRP and so on), they close quickly, so those cards stay. The price: about two landscapes fewer get finished in a game, and the points are 7% lower for everybody.

Medusa with this pile, 800 games where she stays at a building (step 32) and 600 where she walks on, two players:

| | She stays | She walks on (built) |
|---|---|---|
| Turns until she is turned back, or the game ends | 9.0 | 9.5 |
| Games with her in which she is turned back | 61% | 70% |
| Turns on which she did not move | 3.1 | 0 |
| Steps back to the square she just left | 2.9 | 0.6 |
| Games with a building of stone | 56% | 76% |
| Players whose buildings she turned to stone | 0.6 | 1.2 |

So she is not more harmless when she walks on: more players feel her. With four players she stays 7.8 turns, and 52% are turned back.

### Step 18: another mix of the 84 cards

- Out, 12 cards: LLRR, CLLM, COOM, COMM, LOMM, CCLL, OOMM, CCOO, LLMM (the only one of its kind), and one of two of CCRR, OORR and PPRP.
- In, 12 cards, one of each: CCCM, LLLC, OOOL, MMMO (three sides, another land on the fourth); CCCR, LLLR, OOOR, MMMR (three sides, and a road into it); CLCO, LOLM, OMOC, MCML (side to side, between two others).
- The lands then have 41, 40, 40 and 40 edges in the pile (39, 38, 39 and 39 before).

Simulation without coins, 1800 games each, two players who like to finish things. It is another simulation than the one of step 17, so compare only within this table.

| Mix | Sides that touch, opposite, three | Landscapes finished | Of five cards or more | Games without a big one | Holes that no card fits, at the end |
|---|---|---|---|---|---|
| Step 17 | 16, 4, 4 | 46.3 | 1.8 | 13% | 4.9 |
| Step 18 | 5, 8, 12 | 48.5 | 1.4 | 21% | 5.2 |
| Half way | 8, 8, 8 | 45.4 | 1.5 | 19% | 5.1 |

Why fewer big ones: two sides that touch are how a border turns a corner and closes. Without them a land runs on straight. Of the length of all land borders, about 65% ran diagonally in step 17 and 60% with the new mix (60 games each). The rest is the round shape of the lands themselves.

### Step 20: 12 cards with a labyrinth

H is the labyrinth: HRPR 2, HPRP 2, HPHP 2, and one of each: HHHP, HHPP, HRHR, HHHR, HCPO, HLPM. The other 84 cards stay as they are. (Three of the 12 changed in step 24, below.)

Simulation without coins, 400 games of each kind, players who like to finish things. They do not try to lure him or to avoid him, so real players will feel him more.

| | 84 cards | 96 cards, he refuses his land only | 96 cards, also the squares around him | The same with 4 players |
|---|---|---|---|---|
| Landscapes finished | 48.9 | 52.9 | 52.9 | 52.8 |
| Labyrinths finished | | 1.8 | 1.8 | 1.7 |
| Games in which he gets out | | 98% | 98% | 96% |
| At which card | | 42 | 41 | 44 |
| Turns until he is a princess, or the game ends | | 15 | 15 | 15 |
| Games with him in which Circe reaches him | | 95% | 95% | 93% |
| Best square refused, times a game | | 0.3 | 0.8 | 0.9 |

Most labyrinths have two cards, and about 6 pieces stay open at the end. A larger one is possible and counts double from five cards on.

### Step 23: 12 new cards for the ages

They are not in the pile at the start. Each comes once, when its age begins.

- Archaic Age, a ship on the lake side: LPOP, OPPL, OOLO, PLPP, PLPL, PLLL.
- Classical Age, a treasury on a meadow side: RPCP, PPOP, PMPM, PRCR, POPO, PPMP.

All are shapes that are easy to lay, so that nobody waits long to use the new things.

### Step 24: smaller labyrinths, and one Minotaur after the other

Out: HHHP, HHPP, HHHR. In: HPPP, one more HPHP and one more HRHR.

Simulation of 250 games of each kind, by two and by four players who like to finish things and pay coins. It is another simulation than the one of step 20, so compare only within this table. The numbers are for one game. The last column is not chosen: HPPP, HRPR and HPRP came in instead, so three more cards on which a labyrinth ends.

| | Cards of step 23 (2 players, 4 players) | Chosen (2 players, 4 players) | More ends (2 players, 4 players) |
|---|---|---|---|
| Labyrinths finished | 1.3, 1.3 | 1.9, 1.8 | 2.8, 2.6 |
| The first Minotaur gets out at card | 47, 48 | 43, 43 | 33, 33 |
| Games in which nobody gets out | 11%, 11% | 2%, 2% | 0%, 0% |
| Minotaurs, one after the other | 1.2, 1.2 | 1.7, 1.6 | 2.1, 2.1 |
| Turns with a Minotaur on the map | 16, 17 | 22, 21 | 27, 28 |
| Turns in which he refuses a square where the card in the hand would fit | 2.4, 2.4 | 3.4, 3.8 | 4.6, 4.8 |
| All landscapes finished | 45, 45 | 45, 45 | 47, 46 |

The numbers for the cards of step 23 already have the new rule, with a new Minotaur after each princess. A finished labyrinth still has two cards on average, and the largest of a game 2.3.

### Step 34: calmer cards

Simulation with the rules of version 33: players who lay cards like the Owl and differ in how much they give to Athena. 500 to 800 games for two players and 350 to 600 for four. The numbers are for one game.

| | Today (2, 4 players) | 11 calmer cards | **The same, Athena 6 and 13 (proposed)** |
|---|---|---|---|
| Lands finished, without roads | 29.7, 29.1 | 26.1, 25.2 | 26.3, 25.6 |
| Holes at the end that no card fits | 10.1, 10.3 | 10.1, 10.6 | 10.0, 10.4 |
| Games that reach the third age | 76%, 50% | 52%, 21% | 76%, 46% |
| The third age begins at card (96 if never) | 83, 90 | 89, 94 | 82, 90 |
| Points for each player | 230, 105 | 205, 92 | 213, 96 |
| Wonders built | 1.9, 1.0 | 1.1, 0.3 | 1.8, 0.9 |
| Balloon rides | 0.35, 0.36 | 0.71, 0.64 | 0.72, 0.66 |
| Turns in which a coin helps | 59, 58 | 68, 67 | 68, 67 |
| Turns in which somebody could use a coin and has none | 0.2, 0.0 | 0.4, 0.1 | 0.5, 0.1 |

Why fewer lands get finished: the 11 cards that go have 32 sides with a city, lake, grove or mountains, and those that come have 12. So there is less to finish, fewer goods come in, and Athena waits longer. With 6 and 13 stones the ages come as before. If nobody gives to Athena, 36 of 100 games of two reach the third age (30 today), so giving still matters.

Also tried: CLLP and OLLP stay (26.9 lands finished, third age in 60%), and cards with two lands face to face instead of the four quiet ends (27.6 and 60%). Both help a little, and both are more crowded.

With the finished pile, where LRMR became LRRM (600 games of two, 450 of four): 26.3 and 25.6 lands finished, 9.8 and 10.4 holes, the third age in 77% and 47% of the games. Always giving to Athena wins 57 to 43 against always building (58 to 42 before, 350 games each).

**Why the iPad was silent.** Not proved, because no iPad is here. Two causes fit, and both are repaired. First: Safari plays the sounds of a page like a ringtone, so silent mode mutes them, while films go on (WebKit bug 237322). Second: after another app or the lock screen, Safari can leave a sound standing still although it says that it runs (WebKit bugs 263627 and 276687). The code of step 33 is not the cause as far as can be seen: all recordings are read and played in WebKitGTK, the engine of Safari on Linux.

### Step 35: more big moments

Players that are programs, 1,500 games of two for each set. A big moment is a landscape of five cards or more that gets finished after somebody took a risk for it. Set B is built, with big landscapes counting three times.

| per game | today | Set A (7 tiles) | Set B (15 tiles) |
|---|---|---|---|
| big moments (5+ cards, somebody took a risk) | 0.75 | 0.83 | 0.90 |
| lead changes | 4.2 | 4.1 | 4.2 |
| half-time leader still loses | 27% | 31% | 27% |
| turns with a real choice | 42.5% | 43.3% | 44.7% |
| finished lands | 29.1 | 28.5 | 29.7 |
| holes | 5.4 | 5.3 | 6.6 |
| third age reached | 93% | 92% | 96% |

Big landscapes count triple, not double (1,000 games): big moments today 1.02, A 1.12, B 1.15; half-time leader loses 30/28/26%; choice 41.5/42.7/44.3%; third age 90/89/95%.
Four players (600): big 0.56/0.52/0.59; triple: today 0.83, B 0.87.
Found: bands and lands on 3 or 4 sides make big moments; villages give choice; plain straight roads do not help. No set changes the loose ends (about 53, of which 41 are one card at the rim). Neither tiles nor points clearly move the half-time number.

### Step 38: four corners, and giving against building

Programs played whole games. The four corners take the place of 2 straight and 2 bent roads. 1,600 games of two for each pile:

| per game | today | four corners | eight corners |
|---|---|---|---|
| holes at the end that no card fits | 7.2 | 7.0 | 7.0 |
| holes of the student's kind that get closed | 8% | 15% | 20% |
| finished landscapes of five cards or more | 0.91 | 1.14 | 1.34 |
| finished landscapes, without roads | 26.5 | 26.6 | 26.1 |
| turns with a real choice | 33.0% | 33.7% | 32.6% |
| games that reach the third age | 81% | 80% | 80% |
| how diagonal the landscapes are (0 to 1) | 0.09 | 0.16 | 0.21 |

Honest result: there are hardly fewer holes. The gain is larger landscapes. Corners in place of cards with one end of a land bring the third age down to 61%.

One player always gives, the other always builds. 240 games of two for each line, with the four corners. The error is about 3 of 100.

| rule | the giver wins | third age, one gives and one builds | second age, if nobody gives |
|---|---|---|---|
| **A: a building gives her a stone, a gift 3 + 6 (as today)** | 61 of 100 | 85% | always |
| A with a gift of 5 + 6 | 66 of 100 | 85% | always |
| B: only gifts give her stones, 3 + 6 | 50 of 100 | 24% | never |

So giving is already the better way today. One could not see it, because the plate of the gift showed no points.

Four players, 160 games for each line (25 of 100 would be even, the error is about 4). With A one giver among three builders wins 29, and the third age comes in 42%. With B that giver wins 22, the second age comes in 59%, and the third never. If nobody gives, the second age always comes with A and never with B.

### Step 39: a Fox that builds

Why it blocks: version 38 weighs every point of the player exactly as much as an own point. To ruin a landscape takes one card and is certain. To finish one takes several cards, and the player may finish it first and get as much. So blocking often looks best. In 48 of 100 turns the Fox chooses another move than it would if it counted only its own points. The extension did not cause it: the Fox uses goods, buildings, roads, gifts and wonders at least as much as the other player does.

Games between programs, not people, all with Civilisation. The other player is the middling one of D241, 160 games for each Fox and 200 for the Owl and the new Fox. "Ruins" are the turns after which an open landscape of the other player, where the Fox has not more cards, has a hole that no hidden card fits.

| Who plays against the middling player | Wins of 100 | Ruins, of 100 turns | Points of the other player : own | Trade roads | Third age comes |
|---|---|---|---|---|---|
| The Owl | 39 | 7 | 160 : 148 | 3.9 | 50% |
| The Fox of version 38 | 65 | 12 | 151 : 167 | 4.4 | 49% |
| Points of the player count half | 66 | 6 | 174 : 187 | 5.0 | 71% |
| They count a quarter | 59 | 4 | 178 : 186 | 5.1 | 68% |
| They count nothing | 53 | 3 | 179 : 184 | 5.2 | 70% |
| **The new Fox: a quarter, patient, bright in one turn of three** | 63 | 3 | 183 : 199 | 5.5 | 69% |

Without Civilisation, in 200 games each, the Fox of version 38 wins 65 against the middling player and the new one 68, and it ruins in 3 of 100 turns instead of 12.

The error of the wins is about 4. Against the Owl, in 100 games each, the Fox of version 38 wins 77 and the new one 80. The rest of the ruins is by accident. A Fox that fights only landscapes with four or more cards of the player was the same within the error, because these are rare. Not known from this: whether it is more fun, and whether it still surprises. Only play can tell. Scripts: `notes/step-39/` in the project files.

### Step 40: wonders that pay every evening (tried, not built)

The student saw these numbers and left it: "a wonder is once and never again anyway". A wonder stays at 12 points once.

Games between programs, not people, with Civilisation: 4,000 of two middling players, and 600 of a middling player against the Fox. The programs build a wonder as soon as they can, whatever it pays, so all rules are counted on the same games. "The first builder wins" is how often whoever builds the first wonder wins the game. The error is about 1 of 100 in the first two columns with numbers, and 2 to 3 against the Fox.

| A wonder gives | It is worth, of two | The first builder wins, of two | Against the Fox | Another winner, of 100 games | Evening pay in the third age, for each player, of two |
|---|---|---|---|---|---|
| 12, as today | 12.0 | 63 | 61 | 0 | 7.6 |
| 12 and 1 every evening | 13.0 | 63 | 61 | 0 to 1 | 8.3 |
| 12 and 2 every evening | 13.9 | 64 | 61 | 0 to 1 | 8.9 |
| 10 and 2 every evening | 11.9 | 63 | 60 | 0 | 8.9 |
| 8 and 3 every evening | 10.9 | 63 | 61 | 1 | 9.5 |

In the second age an evening pays each of the two 5.0. Whoever builds the first wonder was already 5 points ahead before it, so the 63 of 100 do not come from the wonder alone. The third age begins late, with about one evening left, so a wonder pays about once: 2 points more in a game that ends about 34 points apart. The extension gives 37 to 39 of 100 points, below the 45 of R171. Not known: games with three or four, and people who reach the third age much earlier. There a wonder can pay two or three times or more, up to 2 points for each evening that is left.

### Step 43: a long game alone

**The 48 extra cards**, edges clockwise from the top:

| Kind | Cards |
|---|---|
| Roads, 16 | 4 PRPR, 6 PPRR, 3 RRRP, 3 CPRP |
| One land alone, 20 | 4 CPPP, 3 LPPP, 3 OPPP, 3 MPPP, 2 HPPP, and one each of CPCP, LPLP, OPOP, MPMP, HPHP |
| Fillers, 12 | One each of CLPP, CPPL, COPP, CPPO, CMPP, CPPM, LOPP, LPPO, LMPP, LPPM, OMPP, OPPM |

Why these fillers: of the holes that stay in simulated games, about half ask for two different lands or roads. A filler with a city and a road round a corner was tried and left out: the violet temple would stand on the city.

Games between programs, not people, with Civilisation. The player is a middling program that cares for the map. "Holes" are empty squares at the end with cards on three or four sides, and "closed in" are those with cards on all four. 200 games against the Owl for each row; the error is about 3 of 100 for wins.

| Against the Owl | Holes | Closed in | Finished lands | Third age comes | Cards left then | Evenings left then | The player wins |
|---|---|---|---|---|---|---|---|
| 96 cards, as today | 16.4 | 4.3 | 22 | 52 | 11 | 0.9 | 63 |
| 144 cards, only the player cares | 23.5 | 6.9 | 39 | 100 | 45 | 3.0 | 72 |
| 144 cards, both care | 14.3 | 3.0 | 40 | 100 | 47 | 3.1 | 60 |
| 96 cards, both care | 10.2 | 1.6 | 23 | 60 | 13 | 1.0 | 65 |

Against the Fox, with 80 to 120 games for each and an error of about 5: the player wins 36 today, 40 with 96 cards where both care, and 39 with 144 cards (46 when 40 games with the final cards are added). The third age brings 1.3 evenings today and 3.8 in a long game.

**The temples stay four.** The first mix had two more, and the student did not want them. In a long game the Minotaur is out for about 14 of 144 cards with four temples and 12 with six. He stays longer than 30 cards in 9 of 100 games instead of 4. The rows with "only the player cares" and the Fox were played with the first mix, except where it says the final cards.

So the fillers alone hardly help: for each 100 cards there are 17 holes today and 16 with them. What closes the holes is that both care. It costs the rivals no strength, because the player pays the same.

120 cards were tried as well (against the Owl, only 60 games): the third age came in nearly every game, with 26 to 30 cards and about two evenings left. A real choice between good squares came in 27 of 100 turns with 144 cards and in 23 today, so the plain cards do not make it duller.

Price: the finished map is about 19 squares wide instead of 16, so each card is about a fifth smaller when one sees the whole map. The Fox computes about twice as long for a move at the same depth, and is stopped after one second as before.

### Step 44: the zoom belongs to the player

Why the size changed: after every card the page fitted the whole map to the screen again. That undid the size of the player twice in each round, after their own card and after that of the Owl or the Fox.

| | Value | Why |
|---|---|---|
| Largest card at the start, alone | 110 pixels, 150 before | The size stays now, so it begins with more room |
| Free squares at the start, alone | 2 more | On a phone the first cards are 78 pixels wide, and five fit side by side |
| Time of a glide | 1.2 seconds, as face to face | |

Price: the map does not become smaller by itself when it grows. The player makes it smaller, or presses "All", which has a gold border when a square for the card is outside the screen.

### Step 45: Mayhem

60 simulated games with Civilisation, two Owls that notice half of the squares, averages. "Finished is safe" is 40 games in which no closed land could be hit.

| | Long today | Mayhem | Finished is safe |
|---|---|---|---|
| Cards laid | 144 | 192 | 192 |
| Catastrophes | 0 | 14 | 13 |
| Tiles broken | 0 | 38 | 19 |
| Tiles on the map at the end | 145 | 155 | 174 |
| Buildings and wonders lost, and left | 0, 23 | 5, 29 | 0, 33 |
| Holes with 3 or 4 sides at the end | 14 | 16 | 16 |
| Lands closed at the end | 41 | 43 | 58 |
| Cards left when the third age begins | 48 | 60 | (100 with fewer stones for Athena) |

- **Why 192 cards:** the gods break about 38, so the map ends about as large as in a long game.
- **Why closed lands can be hit:** it is the wish of the student (N132), and with "finished is safe" Zeus nearly never finds a tile.
- **Holes:** about 22 of the 38 are filled again, half by whoever lost the tile and half by the other player. Only 4 within the next six cards, because a card has to fit.
- **Athena:** with 6 and 13 stones, as in the long game, the third age began with half of the cards left. With 10 and 22 it is a third, as in the long game.
- **A volcano** was tried as well. The student wants simple rules, and took fire.

Not measured yet: the Fox, three and four players, and how long a game takes. The Owl and the Fox play by the new rules, but they do not know the habits of the gods, so they do not hurry to close a lake.

## Step 46: the Hellenistic Age, measured

Two Owls played whole games by the rules only, without the page. "Before" is version 45.

| Two players | Third age begins | Fourth age begins | Reach the fourth | Talos is stopped | Colossus is finished | Points each |
|---|---|---|---|---|---|---|
| Normal, before (100 games) | 85% of the cards, in 59 of 100 games | never | 0 | | | 170 |
| Normal, new (100 games) | 59% | 80% | 96 of 100 | in 39 of 100 games | in 51 of 100 | 201 |
| Long, before (100 games) | 65% | never | 0 | | | 327 |
| Long, new (30 games) | 56% | 76% | all 30 | in 24 of 30 | in 20 of 30 | 338 |
| Mayhem, before (100 games) | 68% | never | 0 | | | 474 |
| Mayhem, new (10 games) | 48% | 62% | all 10 | in all 10 | in 8 of 10 | 493 |

- **Goods without use:** in Mayhem a player held 3 or more goods in 40% of the turns of the last age before, and in 27% now. In a normal game it is 14% now.
- **Nobody ever gives:** 77 of 100 normal games still reach the fourth age, because buildings bring stones too. It then begins after 89% of the cards.
- **Three and four players:** in version 45 only 5 of 100 games of three reached the third age, and none of four. With the same numbers as for two, 28 and 25 of 100 would reach the fourth. With fewer stones it is 73 and 56 of 100 (80 games each).
- **Other numbers for a normal game:** with 4, 7, 5 and 8 stones 58 of 100 games reach the fourth age, with 4, 6, 4 and 8 it is 77, and with 3, 7, 5 and 9 it is 65.

The price of a fourth age in 96 cards: the Bronze Age takes about a third of the cards, the Archaic Age a quarter, and the Classical and the Hellenistic Age a fifth each. Not measured: the Fox in the last age, and how long a game takes with people.

## Step 49: how much bronze, and how many labyrinths

Simulated with the real rules, Owls for all players. 200 games for two, 150 for three and for four, 60 long ones, 40 of Mayhem. "None" is the share of players who never get bronze.

| Game | Labyrinths closed | None | Games without any | Colossus finished: before | now | Points each: before | now |
|---|---|---|---|---|---|---|---|
| Two, 1 bronze, 8 cards | 1.3 | 45% | 14% | 57% | 66% | 203 | 205 |
| Two, 2 bronze, 8 cards | 1.3 | 45% | 14% | 57% | 76% | 203 | 208 |
| **Two, 2 bronze, 10 cards** | 2.0 | 29% | 2% | 57% | 85% | 203 | 208 |
| Two, 2 bronze, 12 cards | 2.6 | 20% | 2% | 57% | 85% | 203 | 209 |
| Three, 2 bronze, 10 cards | 1.3 | 66% | 22% (42% with 8 cards) | 35% | 57% | 86 | 90 |
| Four, 2 bronze, 10 cards | 0.9 | 81% | 30% (55% with 8 cards) | 16% | 19% | 48 | 50 |
| Long, 2 bronze, 2 more cards | 2.9 | 13% | 0% | 62% | 92% | 346 | 351 |
| Mayhem, 2 bronze, 2 more cards | 4.1 | 4% | 0% | 75% | 98% | 500 | 504 |

So nothing may need bronze. For two, the Minotaur is out in 6% of the turns instead of 5%, and whoever has the turn holds 3 or more goods in 19% of the turns instead of 14%.

### 5 points more for each bronze that is used

Chosen: 5 (R386). Simulated before there was bronze in mountains: so many points more for each bronze in a gift or a wonder, wherever it goes. "Without" is how often the winner had no bronze, counted in games where some players had none. "By chance" is the share of players without bronze in those games. Closing labyrinths goes together with playing well, so the row with 0 points is the one to compare with.

| Game | Points for a bronze | Points each | First ahead of second | Without | By chance |
|---|---|---|---|---|---|
| Two, 300 games | 0 | 209 | 40 | 38% | 50% |
| Two | 3 | 213 | 41 | 33% | 50% |
| Two | 5 | 216 | 43 | 31% | 50% |
| Two | 8 | 221 | 45 | 28% | 50% |
| Three, 200 games | 0 | 90 | 27 | 34% | 56% |
| Three | 5 | 93 | 30 | 27% | 56% |
| Four, 300 games | 0 | 50 | 24 | 46% | 71% |
| Four | 5 | 51 | 25 | 41% | 71% |
| Four | 8 | 52 | 27 | 40% | 71% |

The 2 extra stones for the Colossus change little: without them he is finished in 80% of the games of two instead of 83%, and in 95% instead of 97% in Mayhem.

### Bronze from mountains too

The first idea was 1 bronze for a range of 4 tiles or more. Owls and the Fox closed such a range about once in ten games, also in long games, so nobody would have seen it. Chosen: every closed range (R385). 150 games each, with 5 points for each bronze:

| Game | Ranges that give bronze | Bronze won, all players | None | Points each | Catapults in a game of War (step 50) |
|---|---|---|---|---|---|
| Two | only labyrinths | 3.9 | 31% | 216 | 2.7 |
| Two | from 4 tiles on | 4.0 | 31% | 217 | 2.6 |
| Two | from 3 tiles on | 4.5 | 21% | 219 | 2.8 |
| **Two** | every one | 7.5 | 2% | 226 | 3.9 |
| Three | only labyrinths | 2.5 | 66% | 92 | 2.2 |
| **Three** | every one | 4.8 | 30% | 100 | 2.8 |
| Four | only labyrinths | 1.7 | 81% | 51 | 2.0 |
| **Four** | every one | 4.1 | 44% | 57 | 2.2 |

The catapults are counted with 1 bronze for everybody at the start and Owls that build one whenever they can: an upper limit. The cost: with four players the winner was one of those without bronze in 15% of the games, against 46% by chance, and in 18% if bronze brings no more points. So bronze goes with winning, mostly because closing lands does.

The Fox against the Owl, 50 to 80 games each, bronze from every range, points for each bronze 0 / 3 / 5 / 8: the Fox won 59 / 61 / 53 / 63% (give or take 6), points each 240 / 243 / 250 / 254, the first ahead of the second by 43 / 48 / 48 / 55. So 5 gives the Fox no advantage that one can measure, and 8 makes the lead larger. Not measured: people, who may aim for bronze.

## Step 50: how far, how often, and why one bronze at the start

Simulated with the real rules, Owls for all players that build a catapult and shoot whenever they can, 80 to 150 games for each row. "Calm" spends goods as always. "Warlike" keeps the bronze and the wood for a catapult and then a stone for a shot.

**Five cards are enough,** also since the own city of the catapult is never a target (50 games for each row, 1 bronze at the start):

| Players | A target within 3 | Within 5 | Within 7 | Targets on average, within 5 |
|---|---|---|---|---|
| Two | 89% | 96% | 98% | 5 |
| Three | 98% | 99% | 99% | 8 |
| Four | 99% | 100% | 100% | 9 |

Before that change it was 99 to 100% within 5, with 7 to 12 targets. The numbers below are from before it. The players who build a catapult stayed the same: 73%, 58% and 47% with two, three and four calm players.

**Stone is the real limit.** The owner of a catapult has a stone in only 10 to 20% of the turns.

**Bronze was too rare.** How many players ever build a catapult:

| Way, with four players | Players with a catapult |
|---|---|
| As in step 49 | 9% |
| 4, 8 or 12 more labyrinth cards | 13 to 15% |
| The same, and bronze for everybody in the labyrinth | 14 to 22% |
| **1 bronze for everybody at the start** | 47 to 52% |

With that bronze it is 63 to 79% with three players and 71 to 99% with two. With four players, games without any catapult fall from 66 to 69% to 6 to 9%, and the first catapult comes after 53% of the cards instead of 73 to 75%.

| With 1 bronze at the start | Two | Three | Four |
|---|---|---|---|
| Shots in a game | 3.5 to 7.4 | 2.5 to 4.4 | 1.4 to 2.5 |

A game loses 0.1 to 1.3 buildings. War costs whoever wages it: warlike players score about 165 points instead of 199 with two, and 40 instead of 55 with four. In Mayhem with two players (6 games only) there were 10 shots in a game.

For it: one simple rule, the cards stay as they are, and no more Minotaurs. Against it: the first bronze is no longer earned, so the labyrinth matters a little less. Not measured: people, who choose their target better than by chance, and the Fox.

### Measured again on version 49, with bronze from every mountain range

The student wants "not too many" catapults. 50 games for each row that is calm, 40 for each that is warlike:

| Game | Catapults, all players | Players who build one | Shots | Buildings lost | A target within 5 |
|---|---|---|---|---|---|
| Two, calm | 4.0 | 89% | 5.2 | 0.8 | 92% |
| Two, warlike | 5.9 | 98% | 8.8 | 1.4 | 90% |
| Three, calm | 2.8 | 70% | 3.0 | 0.3 | 99% |
| Three, warlike | 3.7 | 74% | 4.7 | 0.5 | 98% |
| Four, calm | 2.2 | 47% | 1.6 | 0.2 | 100% |
| Four, warlike | 2.4 | 51% | 2.0 | 0.1 | 100% |

These Owls build a catapult whenever they can, so this is an upper limit. A catapult stays at 3 points: the 5 points more for bronze (R386) count only for gifts and wonders. So bronze given to Athena or a wonder pays more than bronze in a catapult, and that keeps catapults rarer.

## Step 51: why the icon showed an old version

Not proven. Others report the same since 2016 on [Apple's developer forum](https://developer.apple.com/forums/thread/31599): an icon on the home screen keeps showing an old saved copy while Safari shows the new page. The forum names no sure repair, so D768 has two ways. The other possible cause is a game that stayed open in the background since version 47, so the game also asks when somebody comes back to it (D765).

Limits: a version without this check cannot offer anything. So version 51 must reach the iPad once in the old way. Only a real iPad can show whether D768 works from the icon.

## Step 54: goods from the start, and fewer cities

The student played alone twice and could build nothing. The shuffle is fair, but every building costs wood or stone, and those come only from closed groves and mountains. Owls played simulated games for everybody, 60 to 100 for each row (50 long, 30 Mayhem). "Goods": 1 wood and 1 stone at the start. "New": also the new tiles and the taller first Athena.

| Game | | Nothing built in the first half | Buildings a player | Trade roads | Holes | Last age begins after |
|---|---|---|---|---|---|---|
| Two | 53 | 24% | 6.0 | 5.6 | 10.4 | 65% of the tiles |
| Two | goods | 9% | 6.4 | 5.5 | 9.9 | 56% |
| Two | new | 12% | 7.2 | 5.0 | 10.0 | 59% |
| Three | 53 | 63% | 2.8 | 3.8 | 16.4 | 71% |
| Three | new | 23% | 3.5 | 3.0 | 17.3 | 53% |
| Four | 53 | 80% | 1.6 | 3.5 | 18.4 | 84% |
| Four | new | 41% | 2.5 | 2.7 | 18.6 | 61% |
| Long, two | 53 | 6% | 10.8 | 8.2 | 14.2 | 57% |
| Long, two | new | 2% | 13.0 | 6.5 | 13.4 | 50% |

**War does not get quieter:** two players shoot 5.0 times in a game (5.1 before), four 1.9 times (1.9 before), and build 3.1 and 2.0 catapults (3.8 and 2.3 before). These Owls build and shoot whenever they can.

**Not wood, stone and bronze together in War.** Three different goods are a gift for Athena. The Owls gave them before the first tile, so with two players the second age began at once, and with four even the third after 1% of the tiles.

**The first Athena needs 5 stones instead of 3.** With goods from the start and the old number, the second age came after 14% of the tiles instead of 30%. With 5 it comes after 23%.

The price: about one trade road less in a game, and an earlier last age. The Fox beat the Owl as clearly as before (10 games each only). Not measured: people.

(The fleet and the battle of step 55 went in step 61. Their numbers stand in the version of commit c4ff6ef.)

## Step 55: how large the fleet is, and what the new rules change

All games below are played by the program alone, mostly by Owls. People play in other ways, above all when they build big on purpose. The scripts are in the project's folder notes/step-55/simulation.

**Why the end needs something.** Version 54, 20 kinds of game with 40 to 150 games each: whoever leads 12 tiles before the end also wins in 85 to 98% of the games, and about 6 goods stay unused with two players.

**Goods for the main builder, double goods and big from 4 tiles.** Each number is for one player.

| Two Owls, 200 games | Points | Buildings | Goods | Big lands a game | Second, third, fourth age after | Roads, share of all points |
|---|---|---|---|---|---|---|
| Version 54 | 236 | 7.1 | 31.4 | 0.9 | 23, 41, 56 tiles | 10% |
| New rules, big from 5 | 240 | 7.5 | 32.7 | 0.9 | 23, 40, 54 | 10% |
| New rules, big from 4 | 256 | 7.7 | 33.8 | 2.6 | 23, 40, 53 | 11% |

With three players (100 games) 110 points become 113, with four 72 become 75, in the long game (40 games) 388 become 416. No land takes over: the share of roads and cities moves by one point in a hundred at most. The Fox won 58% of 60 games against the Owl before and 48% now. With so few games this can be chance (each number can be wrong by 6 in a hundred), so it is to be measured again when the Fox is built.

**Points for a hit.** One player with catapults against an Owl without, 500 games with two players:

| | The shooter wins | Points from shots |
|---|---|---|
| No points for a hit | 46% | 0 |
| Half the points for a wonder | 52% | 8 a game |
| All points, as proposed | 53% | 10 a game |

So today a catapult costs more than it brings, and the points repair that. The Library falls in about three of ten such games and brings 17. That is much for one stone, but it does not decide the game, so it keeps all its points. With three players the shooter wins 31%, where 33% would be fair. The same square was hit twice only 26 times in 500 games: after the first hit the city is open, and a tile in it is worth 2.

**The size of the fleet.** "Plays on" builds and gives as today. "Helps" spends only what the group can spare. The size was chosen so that a group that plays on holds in about three of four games.

| Game | Ships | Plays on, holds in | Helps, holds in | Games of each |
|---|---|---|---|---|
| Two players | 28 | 75% | 92% | 150 |
| Three | 22 | 70% | 95% | 150 |
| Four | 20 | 69% | 92% | 100 |
| Long game, two | 41 | 73% | 93% | 40 |
| Mayhem: two, three, four | 44, 32, 29 | 80%, 70%, 67% | 100%, 90%, 93% | 30 |
| War: two, three, four | 30, 24, 22 | 76%, 69%, 76% | 83%, 93%, 90% | 70 |
| Without "Civilisation": two, three, four | 8, 5, 4 | 81%, 74%, 82% | nothing to save | 150 |
| The same, long game, two | 9 | 82% | nothing to save | 60 |
| The same, Mayhem: two, three, four | 10, 6, 5 | 85%, 83%, 73% | nothing to save | 40 |

These games are other ones than those from which the numbers were chosen. With 30 or 40 games a number can be wrong by 8 in a hundred, with 150 by 4.

The points for thrown goods are 3 to 7% of all points and change the winner in about one game of twenty. The Saviour of Greece is somebody other than the winner in about half of the games.

### Step 55, second round: the fleet and the battle

The student after the first mock-up (27 Dec, 21:03): "but the ships could be nicer... they could be in packs and slowly approaching , no need to get bigger", "and the final battle.. at least we could see what we are throwing and going down". So D821 and D825 changed. Numbers and rules did not.

| Number | Value | Why |
|---|---|---|
| Ships in a pack | about 6 | One reads five packs faster than 28 ships |
| Size of a ship | 30 pixels, 25 on a phone | Always the same. It was 50 and 36 before the third round |
| Way of a pack after a tile | 6 seconds | Slow, and then the sheet is still again. The browser only shifts a finished picture |
| Things in one volley | 6 | Thirty throws one after the other would take a minute |
| Battle | about 20 seconds, a tap makes it 3 times faster | A longer one is played faster |

What somebody throws in the last turn does not sink a ship at once any more. It is "ready" on the plate, and it hits in the battle. Otherwise the battle would have nothing left to show. A fish is worth one ship, as every good.

### Step 55, third round: the catapults, the lands, the slow fleet and the story of the battle

What the student said (27 Dec): "catapults should count as well, no?" (21:15), "i dont see it in here.. and the closed land icon is uglu... we should just show a city, a mountain, a grove..." (21:17), "ships can still be small..and let's make sur the come slow to the shores (in the mockup some moved away)" (21:19), "Final animation is better but … could be improved? But I like it already." (21:20), and "OK" (21:21) to three ideas for the battle: it builds up, one last ship, and a real ending.

**Why some packs sailed away.** The place of a pack was worked out from the middle of the screen and the outermost tile on its side. A tile laid there pushed the pack outwards, and so did every move and zoom of the map. Now a pack has a place on the map, and it can only go straight to the nearest shore. Going straight to the nearest point always makes the way to the shore shorter. Measured ten times a second in four games played to the end (computer, tablet, phone, low phone): no pack went away from the shore, and no ship grew.

| Number | Value | Why |
|---|---|---|
| Where a pack waits | half a tile and 48 pixels from the shore | One more tile fits between |
| First volley | 450 ms between two throws, later 150 | One can count the first ones |
| Speed of the volleys | from 1 to 1.6 times | It builds up |
| All volleys together | at most 10.5 seconds | The quiet moment and the end need the rest |
| Last throw | half as fast, after 2.2 seconds of quiet | Everybody sees it and waits |
| Battle | about 20 seconds | As agreed |
In the last round no new age begins: a statue that would be finished then waits with its last stone (found while building: six new tiles would have come after the last turn). The Colossus can still be finished.

## Step 56: upgrades, one gift in a turn, and a harder Colossus

**What was wrong.** 96 simulated games of version 55 were read point by point. Nothing is paid twice. But one could give up to 3 times in one turn (4 in a long game). Three gifts with bronze are 42 points, and one turn could even finish two ages. The biggest turn found was 87 points. So the student had seen a real fault in the rules, not bad luck.

**How to read the numbers.** Owls and Foxes play. With 24 to 60 games a number can be wrong by 7 to 10 in a hundred.

| Two players, 96 tiles | Version 55 | Now |
|---|---|---|
| Second, third, fourth age after | 20, 36, 49 tiles | about 25, 50, 70 |
| Colossus finished | 99 of 100 games, after 59 tiles | 52 to 77 of 100, after 80 |
| Gifts in one turn | up to 3 | 1 |
| Two ages in one turn | seen | never |
| Points in a whole game, Fox and Owl | 294 and 298 | 300 and 282 |
| Fox wins | 53% of 96 games, 59% in an earlier test | 58 to 60% |
| Fleet beaten | 95% | 81 to 85% |

| Other games now | Colossus finished | Fleet beaten |
|---|---|---|
| Three, four players | 54 to 58%, 58% | 92%, 94 to 96% |
| War with two, three, four | 58 to 60%, 61%, 72% | 79 to 83%, 92%, 94% |
| Long game (48 games, Owl against Fox) | 67% | 85% |
| Mayhem with two, three, four (32, 24, 24 games) | 78%, 67%, 75% | 88%, 71%, 79% |
| Mayhem with War, two (40 games) | 65% | 80% |

The rows for War with three and four were played before gifts to the finished Colossus were stopped. All others were played again after it.

**Mayhem with War, against the Fox.** The student played it (28 Dec, 00:01), and it was too easy: 65 ships of strength against 46. After gifts to the finished Colossus were stopped, goods are left for the battle, and the fleet of 44 was beaten in 91% of 32 games. So it has 48 ships now. The Colossus needed 36 stones and was finished in only 38% of 40 games. With 32 it is 65%.

**Why 11 stones and not 18.** The proposal was about twice the 9 stones. But he now begins after about 70 tiles and not 50, and each player gives once in a turn. With 18 he would hardly ever be finished.

**Why 3 points every evening.** With 2, players who upgrade won 42% against equal ones who do not. With 3 they won 47 to 53%, so it is a real choice. In a long game and in Mayhem there are more evenings: with 3 they won 64 to 67%, with 2 58%.

**Does the leader run away?** Whoever leads at the third age wins 66% with upgrades and 66% without.

**What did not change.** The points of a whole game stay about the same, because the upgrades bring back what the gifts lose. About half of all points come from lands, and big lands count three times from 4 tiles on (N167). A single turn of 30 or 40 points is still possible with a very big land. The student asked for "a little less" only if the games still show too much, and wanted the big lands, so this is shown and not changed.

**War.** The student wants catapults that can destroy anything of another player (27 Dec, 23:49). Owls played, one kind that builds catapults and shoots at the best target whenever it can, and one that does not. "Before" is the rule of step 50, with bigger buildings as targets.

| Everybody shoots | Shots in a game | Of all turns | Points for a shot | Buildings and wonders lost | Targets in reach |
|---|---|---|---|---|---|
| Two players, before (80 games) | 5.1 | 5% | 3.0 | 1.4 and 0.1 | 3 |
| Two players, now (80) | 6.6 | 7% | 5.1 | 2.6 and 0.6 | 22 |
| Three, now (60) | 3.6 | 4% | 5.3 | 1.4 and 0.4 | 23 |
| Four, now (60) | 2.6 | 3% | 5.0 | 1.1 and 0.2 | 28 |
| Long game, now (40) | 16.2 | 11% | 5.9 | 7.1 and 2.3 | 37 |
| Mayhem, now (24) | 25.8 | 13% | 5.6 | 11.0 and 3.4 | 37 |

**Does War become only shooting?** No. The stone limits it: at most one turn in eight has a shot. A shooter against a peaceful player won 49% of 160 games. Before it was 38%, so shooting was a loss, and now it is a fair choice. A shooter earns about 31 of 254 points with it.

**Why a wonder gives its 12 points to whoever hits it.** That is the rule of step 55 for buildings, and the test above shows that it does not decide games. Because it can be built again, nobody loses the only lighthouse for good.

**Holes.** The tile that was hit fitted there, so a tile of that kind always fits. But it must still be hidden in the pile: after 73 to 82 of 100 shots at least one hidden tile fits. About half of the holes are filled before the end, as with the old rule (40 to 50 of 100 stay open). No tile goes back into the pile, so the game does not get longer.

**The numbers of the last popup.** The screenshot of the student: 46 ships, "16" for the Fox and "49" for the student. Those were strengths, not ships, and the Colossus was missing. With the new rule it says 10, 31 and 5, together 46. "+62" and "+18" in the bar were 2 points for each ship that the thrown goods could sink: 31 and 9.

**Do goods beyond the last ship still pay?** Yes, as before. Nobody can know before their throw what the others will throw. If only the first 46 paid, whoever throws last would get nothing for the same goods, and that is chance.

**The note "The page is too big".** In the screenshot the popup has its normal size, 470 of 1180 pixels, but the note is drawn as for a page at 145%. So the page was small again, and the game did not hear it from Safari. While it counted as enlarged, one finger did not move the map either. A real iPad has not tried the repair.

## Step 57: points that one sees, and pokes that one hears

**What was wrong.** One turn that finished Athena changed the totals at once, and 1.3 seconds later the welcome covered everything. At a defeat the "+5" stood on the map for 3 seconds, but the large picture opened after 1.2 seconds and lay on top of it, for Scylla, Medusa and Talos. So the number was there, and nobody could see it.

**How many points a monster brings.** No number has changed: the temple for the Minotaur 5, a fish 2 and the last one 5, a lake that closes for Medusa 5, a pull 2 and the last one 5.

| Id | Component | Behaviour | Serves | Checked by |
|---|---|---|---|---|
| D886 | Page | Points for a statue or a monster count in the rules at once. The plates do not count them until they have landed: then the total goes up, the plate jumps a little, and a coin clinks. (It changes D608.) | R455, R457 | Test |
| D887 | Page | Each gift flies alone, so one sees how often somebody gave. Players take turns. A flight lasts 0.9 seconds in a bow, the next one leaves 0.26 seconds later, and with many gifts all have left after one second. | R455 | Test |
| D888 | Page | The finished statue shines for 0.9 seconds, with the sound of a harp, before the first points leave. The welcome opens 0.7 seconds after the last ones have landed. Until somebody enters the age she stands there finished. (It changes D606 and D347.) | R455 | Test |
| D890 | Page | In the picture of a defeat a golden badge at the upper left has the flag and the points, from the first moment to the last, also in the short picture. | R457 | Test |
| D891 | Page | The picture of a creature that comes shows the points for it, in its sum (D892). | R456, R457 | Test |
| D892 | Page | A creature that pays once has its points after "=": a closed lake = 5. Scylla and Talos pay more than once, so the points stand below each fish and each pull: 2 each, and 5 for the last one. Those that somebody has had are pale. | R456, R496 | Test |
| D893 | Page | When the picture closes, by itself or with (x), its points stand for 1.1 seconds where the monster was, or at the nearest place that no bar covers, and then fly. The next picture waits for them. | R457 | By eye |
| D894 | Page | With "Animals move" off or less motion nothing flies: the points of a monster stand on the map for 3 seconds, those for gifts count at once, and the welcome names them. | R455, R457 | By eye |
| D895 | Page | Sounds of a poke: a boar grunts twice (1.2 seconds), mountains rumble for 3 seconds, an elephant trumpets. A sound ends before it begins anew. | R458 | Test |
| D896 | Page | A poke at Athena: her owl calls, finished or not. While she is being built, a small Athena with helmet and spear steps out at the left, waves for 5 seconds and hides again. | R459 | Test |
| D897 | Page | A poke at the Colossus: metal creaks from the first moment, and after 0.8 seconds, when he has bent down, a gong sounds. He takes 2.9 seconds now, not 2. Talos: the recording of one stomp comes twice, at 0.48 and 1.2 seconds, when his feet come down. The second one is 8% deeper and quieter. | R460 | Test |
| D898 | Pile | CCPP, LLPP, OOPP and MMPP come twice in a long game. Each takes the place of a tile where the same land goes straight on (CPCP, LPLP, OPOP, MPMP). So there are still 144 tiles. | R462 | Test |
| D899 | Page | The bar at the edge is 620 pixels long for one player and 704 for two (it was 594 and 672), the plate of the Owl and the Fox 404 (384). The own plate has 6 pixels less inside. | R461 | Test |
| D900 | Page | With four players around the table the points of the others stand below their flags, like the numbers of the goods below their pictures. Replaced by D999 in step 63. | R461 | By eye |
| D901 | Page | The recordings may have 1050 KB, not 1000. Five are new, and the voice of Talos that a program had made is gone. (1450 KB since step 68: D1089. 1500 KB since step 71.) | R458, R460 | Test |
| D902 | Page | Four kinds of goods get the same larger plate as five (65, not 54), two by two, 0.9 as large, so that all of them lie on it. The points stand below the plate. (Changed by D993 in step 63.) | R468 | Test |
| D903 | Page | The music has the five tones of the song of the game (D, E, G, A, C), from a low D to a high E. All of them come from the high note of the student, played higher or lower. The class Composer makes the phrases up, and knows no sound and no page. | R463 | Test |
| D904 | Page | Three moods. "Single notes": two to four notes that come to rest on D or A. "A small tune": a question and an answer that ends on D. It stays for three rounds, a little different each time, and then a new one comes. "Wind in the strings": one or two open chords, string by string. No phrase comes twice in a row. | R463 | Test |
| D905 | Page | After each phrase there are only cicadas, at night for longer than by day. The seconds stand in D950. | R463 | Test |
| D906 | Page | As long as the cicadas are silent it is night for the music: 1.35 times slower, silences 1.5 times longer, a quarter softer, and nothing above A. Only then the low note of the student sounds, as a soft deep string. | R464 | Test |
| D907 | Page | The class Musician plays one mood for 2 to 3.5 minutes, then nothing for 5 to 10 seconds, and then one of the two others. The first one begins 8 seconds after the first touch or a new game. (`MUSIC`) | R463 | Test |
| D908 | Page | When a song of the game begins, the lyre falls silent in 0.6 seconds and waits until 14 seconds after its beginning. | R467 | Test |
| D909 | Controls | The box "Music" stands below "Sounds". It is on until somebody switches it off, and the device remembers it, inside "try". Whoever switches it on hears a phrase after 1.5 seconds. "Sounds" off silences the music too. On a phone held sideways the menu has two columns, because one would be too long. | R465 | Test |
| D912 | Page | The echo round the two notes is calculated once, before the game begins. While the music plays, the device only mixes finished notes, and gets a new order once in a phrase. | R467 | Test |
| D913 | Page | The loudness is the middle one of the three that the student heard: the loudest moment of a note is about as loud as a tenth of a second of cicadas at noon and a little more. The five notes of a chord together stay below the other sounds. | R463 | Test, and by ear |
| D914 | Page | The recordings may have 1150 KB, not 1050. Two are new: the two notes. (The strings of the fleet went in step 61, so there are 43 now.) (It changes D901.) | R463 | Test |
| D915 | Civilisation | For each player and each thing that did not pay, the evening knows the points and also the place: the road, the building or the ship. For a road that pays 1 instead of 2, because the building in its city is stone, it is the missing 1. | R469 | Test |
| D916 | Page | At the sun of each such thing stands a grey sign with the flag of the owner and the points, crossed out in red. The head of Medusa, Scylla or Talos looks over it, the same as in the plate. A road that was stopped gets a grey line around its tiles, where a road that pays has a gold one. | R469 | Test |
| D917 | Page | On the screen the sign is at least 47 pixels wide, as large as the points that fly to the plates, however small the map is. If two signs would cover each other, one moves to the nearest free place. (`KEPT_ROOM`) | R469 | Test |
| D918 | Page | The signs come when the points of the day rise, and go when the number in the plate begins to count, about 5.7 seconds later. The next tile does not end them. | R469 | Test |
| D934 | Page | Three players around the table: the points of the others stand below their flags, and the rooms between plates and goods are 10 pixels, not 16. So there are at least 12 pixels between four digits and the coin. Replaced by D999 in step 63. | R480 | By eye |
| D935 | Page | Four players: the same in a short bar. On a phone up to 400 pixels wide the flag stands above the number in all four plates. Replaced by D999 in step 63. | R480 | By eye |
| D936 | Game | The game is over as soon as the last tile lies, or when no hidden tile fits any more. Goods that are left are worth nothing. | R481 | Test |
| D937 | Page | The popup at the end: a wreath with the flags of the winners, and the points of everybody, the most first. It faces the winner and can be turned. | R481 | Test |
| D938 | Page | It comes once, 1.5 seconds after everything else is over: the points of the last evening, a scene, the god, another popup. A new game takes it away. (`CROWN_WAITS`) | R481 | Test |
| D939 | Wrath | Every god breaks 2 tiles at most. They come as often as before, each 7 to 17 tiles, so in a normal game about 6 times and in a long one 10 times. | R482 | Test |
| D940 | Ages | In a long game three players need 7, 9, 8 and 15 stones, four 6, 7, 7 and 11: about the same part of the number for two as in the old Mayhem. | R483 | By eye |
| D941 | Civilisation | Every evening: theatre, harbour, taverna, great temple and catapult 1, agora 2, every wonder 2. Upgrades and trade roads come on top, as before. | R484 | Test |
| D942 | Civilisation | The point of a harbour is that of its ship: before the Archaic Age the harbour pays it, and then the ship. It is never paid twice. | R484 | Test |
| D943 | Rival | The Owl and the Fox add to the points of a building what it still pays in all evenings that are left. A building place is worth 3 points to the Fox when it lays a tile, not 2. | R484 | Test |
| D944 | Page | Each building and each wonder has its small sun, and in the evening its own number with the flag of its owner. | R485 | Test |
| D945 | Page | The sign to build, the price list, the plate of a long press, the welcome to an age and "How to play" name the points at once and those of every evening. | R485 | Test |
| D946 | Page | While one aims, every building that can fall stands above the dark, and a tap within 32 hundredths of a tile around it aims at the tile that carries it. A second tap there shoots. (`HOUSE_TAKES`) | R486 | Test |
| D947 | Page | The tile that carries a building or a wonder has a thick red frame, and beside its number a small picture of what falls, without rings. The rings of another tile move to a corner when a building would cover them. What is out of reach, belongs to the shooter, or stands in the city of the catapult has no mark. | R486, R487 | Test |
| D948 | Controls | "Who plays?" has three switches: Civilisation, Mayhem and War. Two, three and four people can always be chosen. | R488 | Test |
| D949 | Page | No word, picture or rule of Eris is in the file. | R488 | Test |
| D950 | Page | The silence after a phrase is 3 to 7 seconds by day and at most 9.1 at night. After a mood it is 5 to 10 seconds instead, not in addition. (`MOODS`, `AT_NIGHT`, `MUSIC`) | R489 | Test |
| D951 | Rival | A computer counts the points of its moves for as many players as there are, also as the third or the fourth. (It stays from step 60, for simulations.) | R488 | Test |
| D952 | Sinking | What one can take: every building, every wonder, and the treasury, ship or elephant on a tile. Without "Civilisation" each closed land has a chest of gold. A building or wonder is worth the points that it gave, anything else 2, and a chest without "Civilisation" 5 (changed in step 65). Whoever has the fewest safe points begins, then it goes round. With fewer things than players there is no finale. (`SINKING`) | R490 | Test |
| D953 | Sinking | The island holds a secret number of points. It is chosen once, evenly between a sure part and the last moment. The sure part is at least the greatest thing once for each player, so the first round never breaks it. (`sure` and `most` in `SINKING`) | R491 | Test |
| D954 | Sinking | There are always enough tiles with cracks for the greatest thing. After each thing some of them fall, chosen by chance, in proportion to its points. What stood on them is lost. Tiles at the edge crack first. | R491 | Test |
| D955 | Sinking | One must take one thing before one may leave. Leaving adds what is aboard to the points. When it breaks, all who are still there lose what is aboard, and the points of their own buildings (D1038). When nothing is left to take, everybody sails away. | R491, R492 | Test |
| D956 | Sinking | The Owl and the Fox compare what they can win with the danger that everybody sees. To the Owl the danger looks 1.4 times as large as it is, to the Fox 0.7 times. (`SINKING.dares`) | R493 | Test |
| D957 | Page | The class Finale shows it on a sheet of its own: the island floats, shakes and loses tiles, the sea turns faster with the danger, the ships wait at the corners. A tap on a thing chooses it, then "Take it" or "Sail away with 15". The result of a shaking is seen only when it is over. The words face whoever has the turn. After it comes the crown, with what each one saved or lost and how much the island would still have held. | R490, R491, R492 | Test |
| D958 | Page | One drawing makes the round emblem everywhere: a light head of a strong animal of the myths on the full colour of the player. Red is the lion of Nemea, blue the dragon of the Golden Fleece, gold the griffin, green the deer of Artemis with golden antlers. | R494 | Test |
| D959 | Page | No building, no labyrinth, no creature and no dress has a violet colour. | R495 | Test |
| D960 | Page | A plate has a picture, a name with the emblem of the owner, and rows of symbols, for a land with a word on the left. A row without anything is not there. A price is a sum (D973). | R496 | Test |
| D961 | Page | Below the large picture of a creature stand its name and the same rows as on its plate, on a plate of their own, so nothing lies on the drawing. | R496, R498 | Test |
| D962 | Page | Every player's plate shows Scylla's head while she is there. The answer to a tap is the button, or one of: "She is gone.", "The Fox plays by itself.", "Wait for your turn.", "One fish a turn.", "First lay your tile.", "Wait a moment." | R499 | Test |
| D963 | Controls | The tap on the points counts when the finger leaves them, wherever the bar has been drawn anew meanwhile. | R499 | Test |
| D964 | Page | 2.9 seconds after a shot the points fly from the tile to the bar of whoever shot, with a small picture of the building that fell. No popup. (`SHOT.points`) | R497 | Test |
| D965 | Page | Each welcome has two to five paragraphs of at most 22 words, each beside its own picture. On a sideways phone they stand in two columns. Replaced by D1035 in step 65. | R498 | By eye |
| D966 | Page | Circe's small temple is drawn at 0.66 (before 1.1), the great one at 0.86, and upgraded at 1. No upgraded building is smaller than before. (`TEMPLE_SIZE`, `SIZE_ON_MAP`, `LARGER_ON_MAP`) | R500 | Test |
| D967 | Page | The harbour: a stone quay with a white house with a red roof, and a wooden jetty over calm water. Upgraded it is larger, and has a second house and a light on a stone of its own. | R500 | By eye |
| D968 | Page | While one aims, the first tap on a target opens a plate above it: the name of what falls, and the sum: one stone = the points. The second tap shoots. | R496 | Test |
| D969 | Game | After the last tile and its evening the game makes one finale, if there are things enough. Until that is over, nobody has won yet. | R490 | Test |
| D970 | Page | The row "Wants" of Scylla and of Talos counts: five fish and three pulls, pale at first, and one more is bright after each fish and each pull. | R496 | Test |
| D971 | Page | One drawing stands for "in the evening" in every popup, in the price list, in the bars and on what pays: a round picture with a red and orange sky, the sun with its rays half in the sea, and its light on the water. On what does not pay it is grey. | R496 | Test |
| D972 | Page | The row of what comes every evening begins with the setting sun and no words, in the plates of buildings, wonders, ships and roads. Only a screen reader says "Every evening". "How to play" says once what the sun means. | R496 | Test |
| D973 | Page | A price is a little sum: the goods with "+" between them, "=", and the points or the building. A wonder and a gift say "any 3" before the symbols of all goods, and a line below says what bronze brings more. No symbol has a name below it; only a screen reader says it. An upgrade is a sum after a gold arrow. A creature shows first what it takes, without a minus, and then its sum. What it wants more than once stands in one line, each with its points below it: 2, 2, 2, 2, 5 for Scylla and 2, 2, 5 for Talos. (Changed by D989 in step 63.) | R496 | Test |
| D974 | Page | (The grey boat of Talos: replaced by D1063 in step 66.) A closed lake is a lake in a golden ring, and "How to play" says that the ring means "closed all around". | R496 | Test |
| D975 | Page | A tap on a taverna plays 5 seconds of a bouzouki, a recording of the student. A second tap does not begin it anew, and the lyre waits until it is over. The boar in the same grove is quiet meanwhile. The switch "Sounds" covers it. | R501 | Test |
| D976 | Page | In the plate of a statue the picture of the finished statue stands before the points that come when it is finished, and the statue as it is now before the number of stones that are missing. Replaced by D994 in step 63. | R496 | By eye |
| D977 | Page | The popup of a princess, the nymph and the sleeping Talos has two lines, each with a picture and a name: who it is now, and below which monster it was. The word "Was" is only for a screen reader. (Changed by D996 in step 63.) | R496 | Test |
| D978 | Page | The outer wall of a labyrinth has only right angles and lies on the walls of its rooms. At each side of its tile is a hall 6 rooms wide and 3 deep, and between two halls that face each other a way 2 rooms wide. A labyrinth of two end tiles is a square. (It changes the round wall of D251.) | R502 | Test |
| D979 | Page | A race in the stadium has its own sound, a recording of the student: the crowd rises at once and roars after 2.6 seconds, when the first runner comes in. It ends softly after 4.6 seconds. (It takes the place of the sound of a city at the finish.) | R503 | Test |
| D980 | Page | The recordings may have 1250 KB, not 1150. Two are new, the stadium and the strings of D981, so there are 46. (It changes D914.) | R252 | Test |
| D981 | Page | When the island begins to sink, the lyre and every song that still plays fade in 0.6 seconds, and the scary strings of the old invasion swell for 1.3 seconds, while the ground begins to tremble. When they are loudest, the quake breaks out and the popup opens. With the sounds off nobody waits. The strings swell again each time when the sea grows wilder. The lyre comes back when the island is gone. | R504 | Test |
| D982 | Page | While the island sinks, the game makes scary music instead of the lyre: a low drum that beats without a pause, and whose tone slips by half a step. With the danger that everybody sees, a beat takes 0.95 to 0.45 seconds and the music gets louder. From one fifth of the danger on, high strings tremble. The switch "Music" covers it. (`DREAD`) | R505 | Test |
| D983 | Page | A tap on one's own ship in the finale asks "Leave the island now?", and a second tap or the button sails away. Whoever has nothing aboard reads that they must take one thing first. | R506 | Test |
| D984 | Sinking | Each turn has three choices: take, sail away, or pass. Whoever passes gets nothing, and the island sinks as if a treasure had been taken: tiles fall, and it can break. (`pass` in `SINKING`) | R507 | Test |
| D985 | Page | A golden ring round the own ship and a bar on the words run out: 6 seconds in the first turn of a player, then 4, 3, and 2 in every later one. What one has tapped counts when the time is over, so one tap is enough, also on the ship. Without a tap the turn passes. (`SINKING.time`) (No bar on the words since step 66: D1067.) | R507 | Test |
| D986 | Page | The time runs only while somebody can choose, and stops while the page is out of sight. The computers have one of their own since step 66 (D1068). With "Animals move" off, or when the device asks for less motion, the ring stays whole and nobody has a limit. | R507 | Test |
| D987 | Page | Every file for the website gets a new number, also inside one step, because an older copy only sees a higher whole number. So the number of the version is no longer the number of the step. | R387 | By eye |
| D988 | Page | One pill for every number on the map that one can win: 32 high, round ends, a dark line, a bold number of 20. Cream is now, the orange of the sunset with the setting sun is every evening, cream with the head of Athena or the Colossus is when the statue is finished. Two pills stand 8 apart. | R508, R515 | Test |
| D989 | Page | The same pill, 34 high, in every popup and in the price list. A loss is red. A sum is what one gives, "=", and the pill. | R508, R511 | Test |
| D990 | Page | What one can choose is one card: cream, round corners, its pills on the upper edge, a large picture, and below it the goods, without rings and without a name. 160 by 160 for a building and an upgrade, 210 by 210 with a gold frame for a wonder. Two buildings stand 172 apart, and a card is never smaller than 62 pixels to each side of its middle. On a phone the statue goes while one chooses, because she would stand on the cards. That a building gives the statue a stone, and that a shot costs a stone, only "How to play" and screen readers say. | R509, R515 | Test |
| D991 | Page | Over a place to build stands one sign for everything: a hammer or a gold arrow, and what can be built. It is at least 36 pixels high. That of a wonder is the same, in gold, with the hammer and no star. (Its size: D1011.) | R509, R510 | Test |
| D992 | Page | While one aims, a target shows only its light and a pill with its points, and in the same pill a small picture of what falls. A tile that brings nothing has no pill. No rings. | R508, R509 | Test |
| D993 | Page | The gift for the statue is the same card, 156 by 112, with the stones as its picture and the pills +3 and +4. It lies inside the box of the statue for every player, because Safari takes no tap outside it. | R509, R512 | Test |
| D994 | Page | A poke at the statue and a finger that stays on it open the same popup: head and name, and one line, any 3 of the five goods = +3 and, with the head, +4. How many stones are missing stands only on the statue. Bronze, buildings, monsters and gifts that wait for their points are not in it. | R512 | Test |
| D995 | Page | The picture of a closed land stands in a golden ring in its popup, and then the points and the goods are gone. No gaps: a finger that stays there lights them up on the map. (The rest is replaced by D1150 to D1152.) | R510, R511 | Test |
| D996 | Page | Who was a monster shows a sum: the monster + what turned it back = who it is now. The guard, the balloon and a meadow show: a coin = a road across. Talos' plug is a bronze bolt with a slot, not a plus. | R511 | Test |
| D997 | Page | The popup of a building says what it pays every evening and what an upgrade costs and brings, not what it cost and brought once. A place where one can build shows for each thing the goods and both pills. | R511 | Test |
| D998 | Page | The price list: for each thing its picture, its goods, its place and two pills. What is missing is pale, without rings and ticks. Below the lines, once: bronze = +5, and from the Classical Age on the gold arrow = +3 every evening. No sentence. | R508, R511, R517 | Test |
| D999 | Page | During a game a bar shows only the points of its own player. Those of the others stay in the page for screen readers. On a phone, where everybody looks at one panel, all points stay. | R513 | Test |
| D1000 | Page | In a bar the goods stand in the middle: the column for the points is as wide as the tile, the pile and the menu together (200 pixels, around a table 140, in a short bar 107). The bar of who plays alone is 704 wide too. Without a tile in the hand its place is empty. | R513, R515 | Test |
| D1001 | Page | "All" is there only when the middle of a tile or of a marked square lies outside the screen. | R516 | Test |
| D1002 | Page | Gold means "tap here": the marked squares, the line round the statue, the signs to build and the round arrow at the tile are gold for every player. Targets of the catapult stay red. | R510 | Test |
| D1003 | Page | The sky has the blues of the Aegean: at night dark blue, by day light blue that ends in sand, and a sunset of blue, rose and gold. Behind the map it is always darker than the tiles, at most 0.8 times as bright. Bars and marked squares are blue too. | R514 | Test |
| D1004 | Page | Every window, popup and menu is the same paper: cream, a blue line of 3, round corners of 22. The one button that goes on has the colours of the sunset, and the others are blue. | R514, R517 | Test |
| D1005 | Page | The last window shows the winner once, in the wreath, with the points and what was saved. The list below has only the others, and the title is only for screen readers. The welcome has no second title and no line above its tiles. (The last window: D1023.) | R517 | Test |
| D1006 | Page | The words of the sinking island stand on the same blue, paper and orange. | R514, R517 | By eye |
| D1007 | Page | A popup is a medallion, as large as what is in it: the picture in a circle, the name on its lower edge, and below it the pills and the sums (in one shape: D1149), all around the middle. The ring has the colour of the owner, gold for a closed land, and else the blue of the bars. The words below a scene have the same form. (Its size: D1021.) | R518 | Test |
| D1008 | Page | Pills stand below the medallion without a capsule. A tap on a sun shows the building or the ship that pays, not a second sun. | R518, R511 | Test |
| D1009 | Page | A popup stands 12 pixels from its thing, or 34 from a finger: above it, else below, right or left, wherever it fits and moves least. (It changes D519.) Beside a held land it also tries every place that touches a tile. (It adds to D793.) | R519 | Test |
| D1010 | Page | The popup of Scylla at the points has the form of all others, and its button the fish of the chest. | R518, R508 | Test |
| D1011 | Page | The sign over a place to build is 50 high and 96 wide for one building, 146 for two, with the same room at both ends. (It changes D991.) | R518 | Test |
| D1012 | Page | What one can choose is a medallion too, as before the clean-up: the picture in a circle, the goods in small circles on its lower edge, and the pills below. At a gift and a wonder one sees every good that one has: three to give, and those one keeps pale with a dashed edge. A tap changes the choice. Nothing covers a good, also with five kinds. (It changes D990 and D993. Its size: D1019, D1020.) | R520, R518 | Test |
| D1013 | Page | "any 3" in every popup and in the price list, never "3 of". In a popup the goods that one has are bright, and the others pale. Alone it is always the chest of the person. | R520 | Test |
| D1014 | Page | The treasure is the open chest alone, 1.3 times its drawing, in the middle of its place, also at the sinking. Players read "treasure", not "treasury". | R521 | Test |
| D1015 | Page | The wrath of Enceladus, Poseidon, Hephaestus or Zeus: only this name in large white letters over the scene, in the half where nothing falls. It comes and goes with the scene; without motion it stays 3 seconds. | R522 | Test |
| D1016 | Page | A tap on a city lets roosters crow (D1017). When a building there was tapped, only the building is heard. Every house and tower of the whole city hops once, 9 hundredths of a tile high and for half a second. It begins at the finger and runs on, 0.3 seconds later for each tile and 0.12 for each house, but never more than 1.4. The people run away as before. Houses of stone stay still, and with "Animals move" off nothing happens, as with every land. | R523 | Test |
| D1017 | Page | The rooster is the student's recording, 1.7 seconds of it, once in the file. The game plays it 3 times in a small city and 5 times in a big one (from 4 tiles), 0.5 to 0.7 seconds apart. The first one is as recorded, the others are up to 4 half tones higher or 3 lower, and softer, as if they were farther away. | R524 | Test |
| D1018 | Page | Two bolts of Zeus thunder twice: the second thunder begins with the second bolt, 0.97 seconds later, and the first one fades to a third just before. Enceladus: a knock for each fist, at 0.56 and 0.94 seconds, over his earthquake. The three hammer blows of Hephaestus are in his recording already. Poseidon strikes once with his trident, so his wave is heard once. With "Animals move" off one hears one blow. | R525 | Test |
| D1019 | Page | The circle of a gift is as large as its goods need: half of it is 54 for three goods, 59 for four, 62 for five (65 until now, for all), and the stones lie close above the goods. That of a wonder: 76, 80 and 84 (100 until now), and its goods stand 42 apart on its edge. (It changes D1012.) | R526 | Test |
| D1020 | Page | A building in a circle is as large as its room allows, measured from where its drawing begins and ends, and stands in the middle. The circle of a building to choose is 60 instead of 68, and two of them stand 156 apart instead of 168. (It changes D1012.) | R526 | Test |
| D1021 | Page | The circle of a popup is 104 pixels instead of 116, and its picture stands a little above the middle, because the name covers the lower edge. (It changes D1007.) | R526 | Test |
| D1022 | Page | A points pill with two digits is 104 wide instead of 88. The drawing in which a pill flies to its player is 120 by 120 instead of 52 by 52, and the badge in the picture of a defeated monster stands 16 further to the right, so that nothing is cut off. | R527 | Test |
| D1023 | Page | The game ends with medallions in front of the dark map, without a window. The large one, 236 pixels, is the setting sun: the emblem of the winner in the wreath, and the points. Its name says "You win!". The others are small ones of 104 pixels in one row, the best first. The bars and "All" are hidden meanwhile, and come back with "Look at the map". The button that turns it is only there when several people play. On a phone held sideways the others stand beside the winner. Whoever wins together shares one sun, with a golden ring. (It changes D1005.) | R528 | Test |
| D1024 | Page | What somebody saved is a pill with a ship and a green number. What the maelstrom took is a pill with a grey ship in a whirl and a crossed-out number. When the island did not break, one line still says how much it would have held. (It changes D957.) | R528 | Test |
| D1025 | Page | In the popup of a catapult the stone before "=" is pale, as the goods one lacks at the statue, when its owner has no stone. No line stands below then, also when nothing is near enough. A screen reader says "stone, missing". (It changes D777.) | R529 | Test |
| D1026 | Page | Without a fish, the button "Give her a fish" in Scylla's popup is there, but pale and not to be tapped. A pale fish in the row above cannot say it, because there it means a fish that she has not had yet. (It changes D962.) | R529 | Test |
| D1027 | Page | The burner begins with the tap and lasts 2.4 seconds. The twinkle comes after 3.4 seconds, when the balloon is a star. More taps on the way do nothing, and the way back is silent. | R530 | Test |
| D1028 | Page | The burner is the student's recording, cut: its strong start (from 3.12 to 4.05 seconds) goes over in a quarter of a second into its soft end (from 0.55 to 2.3), a little louder, so the pause between them is gone. The twinkle is four high notes of the lyre: A, D, E, A. There are 48 recordings now, still within 1250 KB. (It changes D980.) | R530 | Test |
| D1029 | Page | The nine pictures of the creatures and their animations are those of version 69. | R531 | Test |
| D1030 | Page | Below the picture stand the name and one capsule, at least 210 by 72 pixels, always in the same order: what the creature does to you, a thin divider, what helps and what that brings. The Minotaur: 8 closed squares, a temple = +5. Circe: the Minotaur = +5. Scylla: the evening −2, five fish. Medusa: 8 grey squares, a closed lake = +5. Talos: a grey ship, three pulls. Who is defeated has only the name, because the points stand in the picture. The popup after a tap has the same capsule. After how many tiles Circe comes stands only at her temple. (It changes D569, D645 and D961.) | R531 | Test |
| D1031 | Page | The popup of Circe's temple has one line: what the temple does for her now, or else what it costs to make it great. (It changes D643.) | R531 | Test |
| D1032 | Page | "New game" in the bar is hidden from the last tile until the end with the winner is there. | R532 | Test |
| D1033 | Page | What one hears of a creature belongs to its round picture and begins at a moment of it, so it waits when the picture waits. Talos: two of his heavy steps, then the splash of his rock at 3.2 seconds; when he is defeated, the plug comes out, his bronze creaks while he sinks down, and a gong sounds. The Minotaur roars, Scylla comes out of the water, Medusa hisses, Circe's wand sparkles; the harp comes with the magic. (`SCENE_HEARD`. It changes D490, D625, D721 and D800.) | R533 | Test |
| D1034 | Page | Outside the picture nothing is heard of who comes or who is turned back, so nothing is heard twice. A tap on the map is answered as before. | R533 | Test |
| D1035 | Page | Below the tiles stands one capsule. Archaic Age: 3 coins, a ship with +1 beside the setting sun. Classical Age: 3 coins, the three wonders, the gold arrow of the upgrades. Hellenistic Age: 3 coins, the two wonders, the head of the Colossus. The creature is not announced: its own picture opens right after "Enter the age". When the Colossus stands, one sees only him. (It replaces D965, and what D433, D516, D587 and D856 say about the welcome.) | R534 | Test |
| D1036 | Page | The first tile carries the emblem of the player who gets it. The points for gifts have flown to their players before, so they stand in the welcome only when nothing moves (D894). | R534 | Test |
| D1037 | Page | "How to play" explains each thing that left the welcome. | R534 | Test |
| D1038 | Sinking | When the sinking begins, the points for a player's buildings and wonders lie on the island. All others are safe: lands, roads, gifts, creatures, evenings, upgrades and what bronze added. Whoever sails away or is lost gives up the points at stake, and whoever sails away gets what is aboard. | R535 | Test |
| D1039 | Sinking | An own building or wonder brings 2 times its points, one of somebody else half of them, rounded up. A treasure, a ship or an elephant brings 2. (`SINKING.own`, `SINKING.others`) | R535 | Test |
| D1040 | Sinking | With buildings the island holds longer: 16% of everything is sure for each player, not 9%, the last moment comes 1.8 times later, and 60% of the tiles have fallen by then, not 80%. A passed turn counts 2, not 5. Without "Civilisation" the old numbers stay. (`SINKING.withBuildings`, `SINKING.withChests`) | R537 | Test |
| D1041 | Page | The ground under each building has the colour of its owner. Each number says what the thing brings to whoever has the turn: the own ones are gold and larger. The words say "yours" or the name of the owner. The bars show the safe points and what is aboard; three or four players on a phone see only the number. | R536 | Test |
| D1042 | Page | The popup before the ships has the points at stake of each player, one line of pictures (own theatre 12, one of somebody else 3, treasure 2) and two short lines. | R536, R538 | Test |
| D1043 | Page | "How to play" has a part "The island sinks" with all rules of the ending. | R538 | Test |
| D1044 | Sinking | The Owl and the Fox count what a thing brings to them. Between equal ones they take what stands on a tile with cracks, and then what somebody else would miss most. | R535 | Test |
| D1045 | Page | Her sound begins with the first sparks of her wand, 1.9 seconds after the picture. It is the student's recording, cut (2.2 seconds): it starts just before its strongest moment (from 1.88 to 2.98 seconds) and goes over into its own beginning (from 0 to 1.16), which fades away, so the pause in the middle is gone. The oracle keeps its sound. There are 49 recordings now, with at most 1270 KB. (It changes D980 and D1028.) | R539 | Test |
| D1046 | Page | The hammer is heard at 1.0, 2.05 and 3.1 seconds, when it lands in the picture. The recording begins with one second of silence, which the game leaves out since step 33, so the three blows came one second too early. Now the sound itself waits until the first blow. The second blow is the softest and the fire covers it, so a clean blow of 0.4 seconds is heard on top of it. When nothing moves, and for the altar, the sound begins at once, as before. (It changes D677 and D1018.) | R540 | Test |
| D1047 | Page | The two steps of Talos had the same fault, 0.48 seconds too early. Now they are heard when his feet come down, after 0.48 and 1.2 seconds. | R540 | Test |
| D1048 | Game | A player can give Scylla two fish in a turn, at once or one after the other, and never more than she needs. Each brings 2 points, the last one that she needs 5. The Owl and the Fox give a second one when they can spare it, and both when that is all she needs. (It changes D572, D575.) | R542 | Test |
| D1049 | Page | A tap on Scylla opens her medallion at once: her picture, her name, the evening −2 and her five fish. It replaces the paper without a name, and the fish that a first tap showed. A tap on her alone never gives a fish. (It changes D425, D465, D467, D520, D587 and D719.) | R541 | Test |
| D1050 | Page | Below stand the buttons for whoever may feed her: "Give", one fish, +2, and "Give", two fish, +4. With the last fish it is +5 or +7. Two fish fly side by side. Without a fish there is one pale button. After two fish it says "Two fish a turn." (It changes D589, D599, D962 and D1026.) | R541, R542 | Test |
| D1051 | Controls | The medallion after a tap closes with a tap anywhere on it. Until now the tap went through it to the map. The large round picture closes with the mouse too: until now it was drawn anew between the press and the click, so only a finger could close it. For the first 0.6 seconds a tap still goes to the map (D615). | R543 | Test |
| D1052 | Page | The Minotaur, Circe and a princess on the map answer a tap as before, and 0.9 seconds later their medallion opens beside the place where they were tapped. Until now they had one only when held. | R541 | Test |
| D1053 | Scourges | Scylla is full after four fish: 2, 2, 2 and 5 points, so 11 instead of 13 together. (It changes D575.) | R544 | Test |
| D1054 | Page | Her medallion, the round plates below her, the fish in her picture, the nymph's medallion and "How to play" show four fish. (It changes D573, D599, D970, D1030 and D1049.) | R544 | Test |
| D1055 | Page | The points at the edge of the round picture of a defeated creature are whole, in Safari too. The svg of the picture has no round corners, because Safari cuts off what stands over them. A fixed circle in front of the picture takes the tap that closes it. (It changes D1051.) | R456 | Test |
| D1056 | Scourges | Talos marches 2 tiles after every tile, as before. After one tile he lifts a rock, after the next he throws it at the nearest thing that is at most 3 tiles away. When nothing is near, he keeps the rock. (`TALOS`, it changes the rock of step 46.) | R545, R547 | Test |
| D1057 | Civilisation | What he can hit: every building, bigger or not, every wonder, a catapult, and every new ship, whoever they belong to. The harbour takes its ship along. Not: tiles, small temples, treasures, elephants. | R545 | Test |
| D1058 | Civilisation | One rock destroys one thing completely. Its place is free, and its owner can build there again and pays the price again. | R545 | Test |
| D1059 | Game | A hit takes away what the thing gave when it was built: 3 for a taverna, 6 for a theatre, 12 for a wonder. A ship takes no points, but it pays nothing any more. | R545, R546 | Test |
| D1060 | Score | Points can be lost, but a total never falls below 0. | R546 | Test |
| D1061 | Page | Talos walks with empty hands or with the rock above his head, so everybody sees one tile before that he is about to throw. | R547 | By eye |
| D1062 | Page | The rock flies, the thing collapses into stones and dust, and a dark red pill with the emblem and "−6" rises there. The total counts it when the rock has landed. | R548 | By eye |
| D1063 | Page | His popup shows a theatre, a lighthouse and a ship under "Destroys", and the three pulls at the plug as before. "How to play" has the whole rule. | R548 | Test |
| D1064 | Page | The start popup of the sinking island: "Save yours, or steal theirs!", how many points of each player lie there, and one capsule: the own ship, a building with the own emblem ×2, a building with the emblems of all others ×½, a chest +2. Without "Civilisation" only the chest. | R549 | Test |
| D1065 | Page | Each building on the sinking island has the round emblem of its owner beside it and its number above. The own ones of the player at turn are larger, with a golden ring and golden numbers. Against the Owl or the Fox too: in their turn the ring is on their buildings. | R550 | By eye |
| D1066 | Page | For a thing of another player the button says "Steal it" and a screen reader hears "steals". "How to play" says so too. | R549, R550 | Test |
| D1067 | Page | While the island sinks, no words stand on the screen, only the buttons "Take it" or "Steal it", and "Sail away", at the side of whoever has the turn. The words stay for screen readers. The island gets the room of the old panel. (It changes D957 and D985.) | R551 | Test |
| D1068 | Page | A golden ring round a ship says whose turn it is, for people, the Owl and the Fox. While somebody chooses it runs out: for a computer in 3.4 seconds, and it decides after 2.4. Then it stays whole until the turn is over. The points at the top have a golden border in the same turn. | R551 | Test |
| D1069 | Scourges | His plug keeps 3 pulls. In simulated games he sleeps before the end in 88 of 100 games when both of two people try, in 97 with three and 96 with four, after 6 or 7 tiles. When only one of two tries it is 78 after 8 tiles, when nobody does 56 after 11. "Trying" means: take the place at his heel in 4 of 5 turns when a tile fits. (`PLUG`) | R552 | Test |
| D1070 | Page | The sound of the rock is made of two recordings of the student: the blow at the moment when the rock lands, and from 0.4 seconds later the building that crumbles, 4.1 seconds together. A ship keeps its splash. The recordings may have 1320 KB now. (It changes D980.) | R553 | Test |
| D1071 | Page | When Talos marches, one metal step is heard for each tile, when he gets there, at about a third of the loudness in his picture. (`STEPS_ON_MAP`) | R554 | Test |
| D1072 | Page | A tap on water plays the splash of the fish at once, together with the drops and the rings on the water, a little softer than at Scylla. When a harbour, a lighthouse or a ship there was tapped, only that is heard. Water of stone is silent. | R555 | Test |
| D1073 | Card | A strange land has "X" on all four sides (`STRANGE`). It fits beside every tile, and "X" is no land: nothing grows on it. | R556 | Test |
| D1074 | Board | A strange land may lie only on an empty square with tiles on at least three sides (`GAP_SIDES`), and never needs a coin. The squares beside the Minotaur stay closed for it too. | R556 | Test |
| D1075 | Landscape | A land that touches a strange land has no open edge there. A strange land finishes every land around it that has no other open edge, and a tile laid beside one can finish its land too. | R556 | Test |
| D1076 | Pile | The pile has 8 strange tiles among 96, and 12 among 144. Their kinds are shuffled, and each of the four comes equally often. (`STRANGE_LANDS`) | R557 | Test |
| D1077 | Pile | A new age puts its tiles only in the place of usual tiles, never of a strange land. | R557 | Test |
| D1078 | Pile | The mix: mountains share a tile only with water, a labyrinth has only ends, and as many tiles have mountains as before (22, and 12 more in the long game). Two-land tiles and roads made room. | R560 | Test |
| D1079 | Game | When a strange land is laid, it plays its trick once. Hydra: 2 goods. Skeletons: 1 point for each of the up to 8 tiles around. Fleece: 5 points (`FLEECE_BRINGS`). Harpies: 1 good from the other player with the most points among those who have one. If nobody has any, they bring nothing. What it did stays known for its tile. | R558 | Test |
| D1080 | Game | Without "Civilisation" the Hydra gives 3 points and the Harpies 2, which nobody loses. (`WITHOUT_GOODS`) | R559 | Test |
| D1081 | Civilisation | The good that a player has most of, never bronze. At a draw it is the first of wood, oil, fish and stone. | R558 | Test |
| D1082 | Ages | Athena and the Colossus need more stones, because more lands close. For two, three and four players: 9, 12, 10 and 14; 5, 8, 7 and 10; 3, 5, 6 and 8. In the long game 14, 20, 18 and 26; 9, 13, 11 and 19; 6, 10, 10 and 15. | R561 | Test |
| D1083 | Rival | A hole that no usual tile fills is worth as much again to them, when a strange land closes it. (`TASTE`) | R566 | Test |
| D1084 | Page | Each strange land has its own picture with an uneven rim, so that whatever meets it visibly ends there. | R556 | By eye |
| D1085 | Page | The points of a trick stand on the tile and fly to their player, and what the Harpies steal flies out of the chest of its owner. | R558 | Test |
| D1086 | Page | The creatures change their picture ten times a second (`STOP_MOTION`), and nothing else does. When animals stand still, they do too. A creature is in nobody's way. (Until version 82 they stayed within one tile of home; D1100 replaces that.) | R562 | Test |
| D1087 | Page | A tap on a creature answers with movement (`HABITS`) and no popup. The Hydra gets one head more each time, up to 9, and has 5 again after 20 seconds. | R563 | Test |
| D1088 | Page | A tap on a strange land beside its creature, or a long press, opens its medallion: picture, name, and what it gave. A strange land in the hand says what it would bring. | R564 | Test |
| D1089 | Page | Four recordings: when the creature comes, 1.5 seconds after the tile, and at once when it is poked. All recordings together stay below 1,450 KB of text. | R565 | Test |
| D1090 | Page | "How to play" has the part "Strange lands", with each creature and its trick in symbols, for a game with goods and for one without. | R567 | Test |
| D1091 | Wrath | It spares strange lands, like small temples. Catapults cannot aim at them either. | R568 | Test |
| D1092 | Score | Whoever lays a strange land gets the usual 2 extra for each land that it finishes, and that number stands on the strange land. | R569 | Test |
| D1093 | Page | The map lies on seven sheets instead of three, from below to above: the edge of the earth, the tiles, who walks and sails on them, the flags, the animals and guards, the buildings, and on top all that flies, the creatures and the signs. What stands still never shares a sheet with what moves. (It extends D780.) | R570, R572 | Test |
| D1094 | Page | Nothing moves on the sheet of the tiles. The trunk of the elephant and the fire of the small temple move, so the whole elephant and the whole temple are drawn just above the tiles. In the tile they are hidden and only feel the finger. On stone they stand still. | R570, R572 | Test |
| D1095 | Page | When a tile is laid, only the tiles that have changed are written again: the new one, and neighbours whose corners it fills. The picture of a tile and the place of a goat are kept, and thought out again only when something about them has changed. | R571 | Test |
| D1096 | Page | Each creature of the strange lands keeps its 10 pictures a second, but they take turns, so that the work is shared out over the pictures of the map. A creature far outside the screen is not drawn. | R570 | Test |
| D1097 | Page | The place of somebody on a long road is found with a few looks, not by going through the whole road. It is the same place. | R570 | Test |
| D1098 | Page | A tap on the guard of a bridge finds him, although he now stands on a lower sheet. | R572 | Test |
| D1099 | Page | The points of the evening also fly from a building that was broken in the meantime. Before, the game made an error there, and the other points did not fly. | R572 | Test |
| D1100 | Page | The Hydra, the skeletons and the Harpies rest 8 to 13 seconds, then walk 2 to 5 tiles over the map, 2.8 seconds for each, and one time in four they go home (`ROAMS`). They may pass a building, a monster or a strange land, but choose none of them to rest on. The dragon stays with his fleece. | R573 | Test |
| D1101 | Page | The skeletons never enter a lake. The Hydra swims: in a lake one sees only what is above the water. The Harpies fly over everything. | R573 | Test |
| D1102 | Page | When a god breaks the tile below a creature, it is at home again. When he breaks its way, it looks for another one. | R573 | Test |
| D1103 | Page | The first two meet after 25 seconds at the earliest, then there are 40 to 80 seconds between two scenes, and never two at once. They meet where few buildings hide them, at most 12 tiles of walking in all, and give up after 45 seconds. The two scenes take turns if both are out: they wait up to 40 seconds for the other one. With less motion nobody meets. | R574 | Test |
| D1104 | Page | The Hydra's scene, 11.8 seconds: one skeleton steps forward, she sniffs at him, he cuts off a head. While he cheers, two grow. He looks at the heads, at his sword, at the heads, drops it, and all run to the next tile. Afterwards she keeps one more head for 20 seconds, 9 at most. | R575 | Test |
| D1105 | Page | The stolen skull, 12.2 seconds: a Harpy dives, takes the skull and flies a round. Its owner stumbles after her with his arms out and knocks two others over. She lets it fall, it lands the wrong way round, he turns it, and shakes his sword at her. | R576 | Test |
| D1106 | Page | A scene changes no points and no goods and opens nothing. A tap on who plays only makes the sound. The scene uses the recordings of its creatures, and only when one can see it. | R577 | Test |
| D1107 | Page | A scene ends at once when a god breaks one of its tiles, and with a new game. Two who are on their way turn round when something is built at their place. | R574, R577 | Test |
| D1108 | Page | More roads are paid with longer rests, because who rests away from home needs a third of the pictures. When one creature passes another, only their order changes, and no picture is written again. | R578 | By eye |
| D1301 | Pile | One gate of Hades hides in the pile of every game. It takes the place of one tile, of the kind of which there are most, and comes after a quarter of the tiles, and before 45 in 100 of them are laid: tile 25 to 44 of 96. A new age never takes it away. | R579 | Test |
| D1302 | Board | The gate fits beside every tile, not only into a hole. It brings nothing by itself. | R579 | Test |
| D1313 | Rival | The Owl and the Fox lay the gate into a hole, or where it touches the fewest tiles. | R579 | Test |
| D1303 | Underworld | 12 tiles for each of two players, 10 for each of three, 8 for each of four. The mix has many short ends, so that 11 to 15 structures close. Whoever sits after the one who laid the gate begins. When all lie, it is done and the map can turn back. | R581, R584 | Test |
| D1304 | Underworld | A labyrinth brings 3 points a tile and a field of Asphodel 2, with the usual rules for the last tile and for big ones. No goods, no coins, no Minotaur, no evening. | R582 | Test |
| D1305 | Underworld | On a new open field a shade wakes, up to 8. After every tile each free one goes one tile further, through every wall, and back only if there is no other way. Never two on one tile, and never to the gate. | R583 | Test |
| D1306 | Underworld | A structure that closes catches the shades on its tiles. The first brings 1 point to every player, the second 2, the eighth 8. The Owl and the Fox like to catch them too. | R583 | Test |
| D1307 | Controls | The map begins to turn about one second after the gate was laid. All that this tile brings, such as points, goods, an evening, a new age or a scene, is shown after the way back. After the last tile below its points are shown first, and then the map turns back. While it turns nobody can play. The game above waits and goes on with the next player. A new game always begins above. | R580, R584 | Test |
| D1308 | Page | The turn: the view shows the whole island, the hanging rock fades, and the island turns around its upright middle in 3 seconds, with an edge of grass, earth and rock. Below it is the same outline like in a mirror, with the gate in the same place. Only finished pictures move meanwhile. Whoever wants less motion sees it change without a turn. | R580 | Test |
| D1309 | Page | The chests below show what waits above. Shades that are free slip through the gate and wander over the map, one tile every 7 to 14 seconds. They change nothing. If a god breaks the tile below one, it goes back to the gate. | R584, R585 | Test |
| D1310 | Page | Cerberus, in stop-motion, barks with one head after the other. A shade dissolves with a sigh and gathers a little further on. Charon holds out his hand for a coin. No popup. Cerberus has two recordings of the student: he growls when the underworld opens, and barks when he is poked. Each is played three times at three pitches, one for each head. The sigh is a string of the lyre. | R586 | By eye |
| D1311 | Page | Shades that were caught dance in a ring in the middle of their structure for 3.4 seconds, and then their points fly to every player. | R583, R586 | By eye |
| D1312 | Page | A pale line runs around the tiles of every open structure with a free shade on it. | R587 | By eye |
| D1109 | Page | Each creature of the strange lands, and a scene, is a small sheet of its own between the buildings and the map (`CREATURE_SHEET`). A new picture paints one creature only. Before, all of them lay on the sheet of the map, and each ship, sign or neighbour that moved painted the whole crowd again. Ten pictures a second for a creature and 30 for the map stay. | R590 | Test |
| D1110 | Page | A creature rests only on a calm tile: half meadow or more, no city, no labyrinth, for the skeletons no water, and nothing that stands there already (building, ship, chest, elephant, temple, village, ferryman, balloon, bridge, or a figure such as the Minotaur, Circe, a princess or the nymph). Not on the 8 tiles around the Hydra, and never two on one tile. It goes round the others where it can. This replaces the resting places of D1100. A scene does not play on a tile with something of its own either. | R591 | Test |
| D1111 | Page | When there is no calm tile 2 to 5 tiles away, the creature goes home and rests there. | R591 | Test |
| D1114 | Sinking | Beside the weight that the island can lose there is a second secret: the round after which it breaks in any case, drawn anew in each game (`SINKING.rounds`). It breaks when everybody still there has had as many turns. By the student's wish the numbers stand only in the code. | R594 | Test |
| D1115 | Sinking | The Owl and the Fox grow more afraid with each late round, by another measure in each game (`SINKING.nerve`). They do not know the secret. The sea and the drum grow wilder with the rounds too. | R594, R595 | Test |
| D1116 | Page | The tunes of the lyre are one and a half times as loud (`TUNES_LOUDER`). The drum of the sinking island, the cicadas and everything else stay. | R596 | Test |
| D1117 | Game | The hour of the game comes from the tiles that are laid, never from the clock. Each day has one secret moment between a quarter and two thirds of the day (`FIGHT.hours`), drawn anew. The fight can begin from then until the late afternoon. Two rivals who cannot reach each other by then do not fight that day. There is none in the underworld or after the end. | R597 | Test |
| D1118 | Game | When the two stand face to face, chance decides, half and half, and the player who laid the tile of the winner gets 5 points (`FIGHT.points`). | R598 | Test |
| D1119 | Page | Only monsters of different players fight. Each of the six pairs that can meet has the same chance: Hydra and skeletons, Harpies and skeletons, Harpies and Hydra, skeletons and dragon, Hydra and dragon, Harpies and dragon. The dragon stays at home, and the other one comes to him. | R597, R602 | Test |
| D1120 | Page | Each pair has two endings, a film of 12 to 15 seconds each. Until about the seventh second both are the same, picture by picture. Heads grow and they run, or they cut faster. She drops the skull, or they pull her down. The necks get into a knot, or a Harpy is bitten and spat out. The fleece is carried away, or a roar turns them into heaps of bones. The dragon is sung to sleep, or his breath lays her necks flat. A bitten nose, or a Harpy full of soot. | R599, R602 | Test |
| D1121 | Page | The round emblem of its player hangs over each of the two during such a fight, and only then. When all have seen who won, the winner's emblem grows, the other falls down, and a second later the 5 points fly from there to the bar. Until then the bar does not show them. | R600 | Test |
| D1122 | Page | Afterwards both go home and rest until the next morning. The loser looks hurt until then: fewer heads, a knot or flat necks, soot or a plaster, skulls the wrong way round, a red nose, a bare oak or a deep sleep. In a scene without points nobody is hurt for longer than before. | R601 | Test |
| D1123 | Page | The Harpies get ten pictures a second at rest too, because they fly on. The others need only a third, because they stand still. Each creature counts its pictures from its own turn, so none is left out or shown twice. | R603 | Test |
| D1124 | Page | A tile to which somebody is on the way is taken for everybody else. One may pass there. | R603 | Test |
| D1125 | Page | When something is built on the tile where a creature rests, it leaves after a second. | R603 | Test |
| D1126 | Page | Nobody is called away on the way to a tile of its own: only who rests is called to a scene or a fight. | R603 | Test |
| D1127 | Page | A fight likes open meadows. The signs of what one can build turn pale while they are in front of it, and one can still tap them. | R600 | By eye |
| D1128 | Page | A buzzard circles over mountains from 3 tiles on (`BUZZARD_FROM`), finished or not. The buzzards that celebrate finished mountains stay, and a tap still sends the snow down. | R604, R605 | Test |
| D1129 | Page | The signs of a tile stand in one row along its upper edge, 22 from middle to middle, beside the emblem of whoever laid it. Where a building or a ship would hide the row, or it is full, they stand in the column below that emblem. The first tile has no emblem, so there a sign takes its place. | R606 | Test |
| D1130 | Page | The tile is the one nearest to the building or the ship, or to the middle of the road. A tile of whoever is paid counts as 40 nearer (`OWN_TILE`). If its row is hidden, the row of the next tile can be nearer than the column. | R606 | Test |
| D1131 | Page | The emblems and the suns lie on one sheet right above the tiles, below everybody who moves. For a finger a sun is up to 22 wide, and only what stands in front of it takes the tap. The points of the evening fly from there. | R606, R607 | Test |
| D1132 | Page | The emblem of the owner of a building stands right before its sun, also when the same player laid the tile, and stays after the last evening. None stands at the foot of a building any more, except while a catapult aims, because then the map is dark. | R606 | Test |
| D1133 | Page | A building that is gone shows no points and no scaffold any more. (Before, a wonder that was hit within seconds of being built stopped the drawing, and the computer never finished its turn.) | R608 | Test |
| D1134 | Page | The computer begins its turn when the rubble or the sinking ship is gone. | R608 | Test |
| D1135 | Page | Below the medals come the two buttons at once. The line about what the island would still have held is gone, in all three wordings. (It changes D957 and D1024.) | R609 | Test |
| D1136 | Page | The popup of each of the four monsters ends with the row "Daily fight won": the pictures of the three others, "=", +5 (`FIGHT.points`). Cerberus never fights and has no such row. | R610 | Test |
| D1137 | Game | Water beside the skeletons does nothing: no points, no scene, no row in their popup. All code of the quest is taken out. (So are D1112 and D1113 of step 72.) | R611 | Test |
| D1138 | Page | "How to play" shows the KO icon beside the paragraph on the daily fight (before step 77 crossed swords), and says nothing about water beside the skeletons. | R612, R611 | Test |
| D1139 | Page | Emblems and suns in the row of a tile are 0.93 of their size before (`SIGN_SIZE`): 28 instead of 30 pixels on a tile of 150. Their middles, and the part of a sun that a finger can tap, stay. | R613 | Test |
| D1140 | Page | The ground of every meadow has one colour of its own (`MEADOW_GROUND`), and islets and the shore keep the sand. The student refused three mixes of yellow and green: "now is still better". So it is the yellow of version 87 (`#efe2a6`), a bit lighter: `#f2e8b8`. | R614 | Test |
| D1141 | Page | The button for a new version (D766) has the sand and the half-bold letters (600) of the buttons for the players, corners of 16 and an edge of 2 in the orange of the sunset. Before, bold inside a half-bold button became 900. (It changes D1004: this button is no longer one of the orange ones.) | R615 | Test |
| D1142 | Civilisation | A closed land pays each player for their own tiles, one good a tile: a lake fish, a labyrinth bronze, a grove wood, wood, oil and a range stone, stone, bronze, always in this order and then from the start again. A tile of nobody pays nobody. | R616, R618, R421, R422 | Test |
| D1143 | Civilisation | Whoever closes the land gets one good more: fish, oil or bronze. | R617 | Test |
| D1144 | Civilisation | After a god or a stone has broken a closed land, only its new tiles pay when it is closed again, as with the points. The bonus comes again. | R616 | Test |
| D1145 | Rival | The Fox counts the goods of each player by their tiles, and the bonus for whoever closes. | R616, R617, R618 | Test |
| D1146 | Page | Each good rises from the tile that pays it, in the colour of its owner, and the bonus beside it on the last tile. | R619 | Test |
| D1147 | Page | The popup of an open land says what each player has in it until now, and "+1" with the good for whoever closes it. (Its form: D1150 and D1151.) | R619 | Test |
| D1148 | Page | The KO icon stands first in the row of the daily fight, before the faces and "+5". A screen reader still says "Daily fight won". "How to play" shows the icon in place of the crossed swords and names it. | R620 | Test |
| D1149 | Page | All rows of a popup stand in one cream shape with round corners of 30 (`.oneShape`), which hangs at the name, at least 32 pixels wider than it, with a thin pale line between two rows. Pills alone stand below the name without a shape. The big creatures keep their one capsule. (It changes D1007 and D1008.) | R628 | Test |
| D1150 | Page | The popup of an open land has one line for each player with tiles that have not paid yet: the emblem, the points and the goods of these tiles until now, in columns and without "=". The 2 extra points of whoever closes it, and the tile that closes it, are not counted. A city, a road and a game without Civilisation have no goods. | R629 | Test |
| D1151 | Page | What closing brings on top stands in a badge with a golden ring at the upper right edge of the picture: "+1" and the good, in a labyrinth the Minotaur too, and below in the Underworld a shade. | R630 | Test |
| D1152 | Page | The hammer and what one can build stand only in the popup of a closed land without a building. What a tile gives, and that it counts three times from 4 tiles on, stands only in "How to play". | R631 | Test |

**How far the coin is from the points**, in pixels, measured in Chromium with 13 sizes of screen. Below 0 they overlap.

| Bar | Points | Version 56 | Now |
|---|---|---|---|
| Alone, tablet | 305 | -0.7 | 16 |
| Alone, tablet | 1234 | -11 | 10 |
| Two, face to face, tablet sideways | 305 | -3 | 35 |
| Two, face to face, tablet sideways | 1234 | -20 | 18 |
| Four, around the table | 305 | -11 | 66 |
| Four, around the table | 1234 | -40 | 47 |

On phones and with three players nothing overlapped, and nothing changed there.

**A second corner.** 600 simulated long games of two Owls and 400 of Mayhem for each row. "Diagonal" is 0 when every land of 4 tiles or more is level or upright, and 1 when all lie at 45 degrees.

| Tiles | Diagonal | Holes at the end | Lands closed | Stairs of 3 corners or more |
|---|---|---|---|---|
| Long, as before | 0.16 | 14.2 | 40.1 | in 0 of 100 games |
| Long, corner for a straight tile | 0.19 | 13.7 | 40.1 | in 0 of 100 |
| Long, four tiles more (148) | 0.19 | 14.5 | 40.1 | in 0 of 100 |
| Long, corner for an end of a land | not measured | 14.1 | 39.0 | not measured |
| Mayhem, as before | 0.12 | 17.0 | 46.4 | in 0 of 100 |
| Mayhem, corner for a straight tile | 0.17 | 16.9 | 46.3 | in 0 of 100 |

So the lands lie a little more diagonally, about as much as in a normal game (0.17), and there are no stairs. The gain is small too: half a hole less in a long game, and nothing that one could measure in Mayhem. 8 of 144 tiles are such corners, 6 of 100. In step 18 the student found 16 of 84 (19 of 100) too many and 5 of 84 (6 of 100) "much much better".

Not chosen: four tiles more. Evenings, ships and stones all follow the number of tiles, and one would have to balance them anew.

## Step 61: what every building brings, simulated

Two Owls, or the Owl and the Fox, played the real rules of this version. "Before" has the evening numbers of version 60 (only the agora paid 1). 160 games for each normal row, 80 for each long one. Programs do not play like people.

| Game | Points of a player | First builder wins | More buildings after a third of the game: wins |
|---|---|---|---|
| Normal, before | 252 | 53% | 54% |
| Normal, now | 271 | 53% | 55% |
| Long, before | 423 | 61% | 68% |
| Long, now | 471 | 61% | 71% |

So a player has about 19 points more in a normal game and 47 in a long one (8% and 11%). Whoever builds first does not win more often than before. The 3 points more in the last row are less than what chance does with 65 games. A smaller number (wonders 1) was not needed.

Mayhem, the Owl against the Fox: 6.1 catastrophes and 10.5 broken tiles in a normal game, 10.2 and 17.9 in a long one, never more than 2 at once. The fourth age began in 99 and 100% of the games. The Fox beats the Owl in 72% of 160 normal games.

Not simulated: three and four people in a long game.

## Step 66: how often Talos may throw, simulated

The computer played whole games with the real rules, to the sinking of the island. 160 games in each row with two players (the Owl and the Fox), 120 with three and four Owls. The numbers are those of the games in which he came, about 9 of 10. "Hurry" means that everybody walks to his plug as soon as they can. Programs do not play like people.

| Players | He is awake | Buildings and wonders destroyed | Share of all that was built | Points lost for each player | He hits nothing but ships, or nothing |
|---|---|---|---|---|---|
| 2, hurry | 6 tiles | 1.9 | 12% | 7 | 12% |
| 2, nobody hurries | 11 tiles | 3.4 | 22% | 14 | 6% |
| 3, hurry | 7 tiles | 1.9 | 14% | 6 | 12% |
| 3, nobody hurries | 14 tiles | 4.3 | 30% | 13 | 5% |
| 4, hurry | 7 tiles | 1.9 | 13% | 5 | 12% |
| 4, nobody hurries | 14 tiles | 3.9 | 27% | 10 | 4% |

The worst that one player lost in one game was 45 to 70 points. The lost points changed the winner in 4 to 9% of the games with hurry, in 6 to 18% without.

What else was tried, with two players and nobody in a hurry:

| Rule | Destroyed | Share | Points lost for each player |
|---|---|---|---|
| A rock after every tile | 5.1 | 32% | not noted |
| A rock after every second tile (chosen) | 3.4 | 22% | 14 |
| A rock after every third tile | 2.4 | 15% | 10 |
| A wonder needs two hits | 2.4 | 15% | 6 |

**Why the points must go too.** If the owner kept them, a hit would cost nothing at the end: a player finishes with 314 points on average, against 311 with the Talos of version 78. On the sinking island one must first save a building that stands. The points of one that he destroyed would already be safe. He would look scary and still be harmless.

In Mayhem with two players, nobody in a hurry (104 games): he comes in 83 of 100, destroys 4.0 (27%) and takes 18 points from each player. Not simulated: the long game.

## Step 68: how many strange lands, simulated

Whole games between Owls, 200 for each column, with "Civilisation". Two players, a normal game:

| | Before | 4 | 6 | 8 (chosen) | 12 |
|---|---|---|---|---|---|
| Holes at the end | 9.8 | 6.9 | 5.6 | 4.5 | 3.1 |
| Of these, holes that no usual tile fills | about 5 | 2.6 | 2.0 | 1.4 | 0.9 |
| Finished lands | 22.3 | 26.4 | 28.6 | 30.2 | 32.5 |
| Finished roads | 8.3 | 9.2 | 9.5 | 8.8 | 8.6 |
| Turns that a strange land waits for a hole | | 2.8 | 5.1 | 7.3 | 16.5 |
| Games where one never finds a hole | | 0 | 0 | 1% | 4.5% |

With four players 8 of them bring the holes from 9.4 to 4.6. In the long game 12 bring them from 13.7 to 6.7.

**The rule alone does not close holes.** Mountains only with water and a labyrinth that only ends gave 9.6 to 9.8 holes, as before. The strange lands do the work, because they are the only tiles that need nothing from their neighbours.

**The price is paid by the roads.** Road tiles went from 19 to 11 to make room, but the strange lands end roads too, so as many roads are finished as before.

**The stones.** More closed lands mean more wood and stone, so with the old numbers the third age began with 55 tiles left instead of 39, and the last with 38 instead of 16. With the new numbers it is 47 and 28, everybody sees the last age (before, one game in ten did not), and the Colossus is finished in 81 of 100 games (before in 45). So the last ages are still longer than before, and a player ends with 321 points instead of 251.

**Counted again with the finished version 81**, 440 games for two: 4.7 holes instead of 9.8, all 8 strange lands laid, 0.5% of the games leave one. 60 games for four: 4.2 holes. Single games, each to its end: without "Civilisation", with Mayhem, with War, and long games for two and four. No strange land was broken.

Not simulated in numbers: a game without "Civilisation", War and Mayhem (6 games each only), and people instead of Owls.

## Step 71: the tiles of the underworld, simulated

Two to four Owls, 200 games for each line. "Calm" is the mix in the game.

| Players | Tiles each | Structures closed | Shades caught, of 8 | Points each |
|---|---|---|---|---|
| 2 | 12 | 11.4 | 5.6 to 6.1 | 68 to 70 |
| 3 | 10 | 13.2 to 13.5 | 6.0 to 6.4 | 60 to 63 |
| 4 | 8 | 15.1 | 6.1 to 6.5 | 53 to 56 |

A wilder mix leaves most structures open (5.9 to 9.9 closed, 3.6 to 5.4 shades). One with more ends has almost no structure of 4 tiles or more. The two numbers in a cell: Owls that do not look at the shades, and Owls that like them.

## Step 73: how often they fight, simulated

40 games each, played by Owls. "Changes the winner" is the share of games that somebody else would have won without the fights.

| Points | With Civilisation | Without |
|---|---|---|
| 3 | 3 of 100 | 15 of 100 |
| **5** | 3 to 5 of 100 | 15 of 100 |
| 8 | 5 to 8 of 100 | 28 of 100 |
| 10 | 8 to 10 of 100 | 30 of 100 |

A game has 4 to 5 fights, a long one 8. The first comes on about the third day, when two rivals are out.

**The calmer Harpies**, 12 late maps of 20 minutes each: very short rests fell from 97 to 21, and nearly all that are left come right after a scene, when somebody stands where there is no room.

## Step 77: what it changes when every tile pays its owner, simulated

Whole games, played by the programs alone. Goods from closed lands, for one player.

| Game | Rule | Goods | Bronze | Players without bronze | Buildings a game | Second, third, fourth age after | Colossus finished | Points |
|---|---|---|---|---|---|---|---|---|
| Two Owls, 200 games | 89 | 35.1 | 6.5 | 0% | 10.8 | 25, 48, 66 tiles | 86% | 328 |
| | **new** | 33.6 | 6.7 | 0% | 9.5 | 26, 49, 69 | 86% | 327 |
| Three Owls, 120 | 89 | 23.3 | 4.4 | 2% | 11.4 | 20, 38, 53 | 98% | 212 |
| | **new** | 21.6 | 4.3 | 2% | 9.9 | 20, 40, 56 | 98% | 206 |
| Four Owls, 120 | 89 | 17.9 | 3.3 | 6% | 11.6 | 17, 31, 45 | 100% | 157 |
| | **new** | 16.1 | 3.1 | 4% | 10.7 | 16, 30, 46 | 100% | 153 |
| Four Owls with War, 80 | 89 | 18.0 | 3.4 | 4% | 11.1 | 18, 31, 43 | 100% | 157 |
| | **new** | 16.2 | 3.1 | 5% | 10.9 | 16, 30, 46 | 100% | 157 |
| Long, two Owls, 80 | 89 | 60.3 | 10.9 | 0% | 21.6 | 33, 64, 94 | 95% | 559 |
| | **new** | 57.2 | 11.0 | 0% | 17.7 | 34, 66, 96 | 95% | 543 |
| Owl and Fox, 160 | 89 | 38.4 | 7.6 | 0% | 11.8 | 23, 44, 62 | 90% | 359 |
| | **new** | 35.8 | 7.4 | 0% | 9.9 | 23, 44, 64 | 91% | 351 |

**The unfairness was common.** In 6.8 of the 10.2 shared lands of a game for two, somebody with tiles in the land got no goods. With four players it was 10.9 of 14.9. Now it is none.

**What it costs.** About one building less in a game (3.9 of 21.6 in a long one), because there is less wood and stone and more fish. The Fox wins as often as before (71% and 70%).

**What the programs cannot show.** They build only about one land of 4 tiles or more in a game, so whether people now want to build large must be seen in play.

**One player alone in a range, who also closes it:**

| Tiles | 2 | 3 | 4 | 6 | 8 | 10 |
|---|---|---|---|---|---|---|
| Version 89 | 3 | 3 | 6 | 6 | 6 | 6 |
| New | 3 | 4 | 5 | 7 | 9 | 11 |

Other ways that were tried: when the bonus is only the next good in the order, wood or stone, 23% of four players never get bronze, and oil becomes rare. A bonus of 2 gives 45 goods instead of 35, and the ages come too early.
