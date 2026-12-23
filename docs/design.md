# Design

Phase 3. How exactly does each component behave, and how does the app look?

## Behaviour of each component

Every component of the [architecture](architecture.md) is worked out here. The code is verified against this table.

| ID | Component | Behaviour | Answers for | Checked by |
|---|---|---|---|---|
| D1 | Pile | A new game has 36 cards in a random order. | R1 | Test |
| D2 | Pile | It gives one card at a time and knows how many are left. | R1, R8 | Test |
| D3 | Card | A quarter turn moves each edge to the next side, clockwise. After four turns the card is as before. | R2 | Test |
| D4 | Card | Two cards fit side by side only if the edges that touch show the same land. | R3 | Test |
| D5 | Board | A card can go only on an empty square beside at least one card, where every edge that touches fits. | R3 | Test |
| D6 | Board | It lists every square where the card fits as it is turned now. | R4 | Test |
| D7 | Board | Squares have no limit in any of the four directions. | R5 | Test |
| D8 | Board | It knows whether a card fits anywhere, in any of its four turns. | R7 | Test |
| D9 | Board | It remembers who placed each card. The starting card belongs to nobody. | R18 | Test |
| D10 | Landscape | It starts at the new card and follows the same land through every edge that touches. The same land on one card is always one landscape. | R10, R11, R21 | Test |
| D11 | Landscape | It is finished when none of its edges is beside an empty square. | R10, R11, R21 | Test |
| D12 | Landscape | One card can belong to several landscapes, and it counts once in each. | R12 | Test |
| D13 | Score | In a finished landscape each player gets 2 points for each own card of a city or lake, 3 for an olive grove, and 1 for a mountain range. | R10, R11, R21 | Test |
| D14 | Score | The player of the last card gets 2 points extra for each landscape it finishes. | R10, R11, R21 | Test |
| D15 | Score | From five cards, the points of every card are doubled. The 2 extra points are not. | R17 | Test |
| D16 | Score | If one card finishes several landscapes, the points of all of them are added. | R12 | Test |
| D17 | Score | Both players start with 0 points. It keeps both totals, and what was finished last and for how many points. | R13 | Test |
| D18 | Score | The most points win, equal points are a draw, and open landscapes give nothing. | R14 | Test |
| D19 | Game | It reveals a card only when no card is in the hand. | R1 | Test |
| D20 | Game | After a card is placed, it is the other player's turn. | R6 | Test |
| D21 | Game | A card that fits nowhere is put aside, and the same player reveals another. | R7 | Test |
| D22 | Game | It ends when the pile is empty and no card is in the hand. Then a new game can start. | R8 | Test |
| D23 | Game | The first choice of a square shows the card there. Only choosing the same square again places it. Turning the card cancels the choice. | R19 | Test |
| D24 | Page | It marks every square where the card fits with a dashed line in the player's colour, and changes the marks when the card turns. | R4 | By eye |
| D25 | Page | After each card it shows the whole map, but never draws a card smaller than 56 pixels by itself. When the map is larger than that, it shows the newest card in the middle. The map never moves by itself between revealing and placing. | R5 | By eye |
| D26 | Page | The name of the player whose turn it is has a filled background, and the message names the player. | R6 | By eye |
| D27 | Page | At the end it names the winner or a draw, and offers "New game". | R8 | By eye |
| D28 | Page | From a width of 760 pixels the pile and the card are beside the map, and below it on a narrower screen. On a phone held sideways they are beside the map too. The page never scrolls sideways. | R9 | By eye |
| D29 | Page | Both scores are always visible. When something is finished, a message says what, with how many cards, and the points of each player. | R13 | By eye |
| D30 | Page | Each card has a small flag in the corner: a red triangle for player 1, a blue square for player 2, none on the starting card. | R18 | By eye |
| D31 | Page | The chosen square shows the card slightly pale until it is placed. | R19 | By eye |
| D32 | Controls | A click or tap on the card in the hand turns it. So do the key R, and Enter when the card has the focus. The message tells the players to tap the card. | R2 | By eye |
| D33 | Controls | Dragging or the arrow keys move the map. The wheel, two fingers or the buttons + and − change its size. "All" shows the whole map again. | R5 | By eye |
| D34 | Controls | Every action works with a mouse, with touch, and with the keyboard: Tab, Enter, R and the arrow keys. If Tab reaches a square outside the screen, the map moves to show it. A key that is held down counts once. | R9 | By eye |
| D35 | Controls | A drag never chooses a square. | R19 | By eye |
| D36 | Board | A new game starts with only the starting card on the map. | R20 | Test |
| D37 | Game | While the card is only shown on a square, the game tells what it would finish there and for how many points. Nothing counts yet. | R19 | Test |
| D38 | Controls | During a game, "New game" asks "Stop this game?" and starts only at the second press. | R8 | By eye |
| D39 | Page | When a marked square is outside the screen, the message says "More squares fit outside the screen: press All." | R4, R5 | By eye |
| D40 | Controls | The button "Face to face" in the banner switches it on and off at any time, and the game goes on. | R22 | By eye |
| D41 | Page | Face to face is off when the app opens. The button shows whether it is on. | R22 | By eye |
| D42 | Page | When it is on, the banner, the scores, the zoom buttons and "What scores?" turn upside down on the turn of player 2, and the banner is on the side of that player: at the top or bottom of an upright screen, at the left or right of a wide one. | R23 | By eye |
| D43 | Page | On a narrow or upright screen, face to face, the message is beside the cards and the buttons are in one row, so that the banner is lower and the map gets more room. | R23 | By eye |
| D44 | Page | The map is never turned. In the banner of player 2 the picture of the card is turned back, so it lies as it will lie on the map. | R24 | By eye |
| D45 | Page | A pale panel waits on the side of the other player. When the turn changes, the two sides change colour slowly and nothing travels or spins. The panel tells the waiting player what happened, and at the end the result. | R25 | By eye |
| D46 | Page | Face to face, the map keeps to the middle, which the banner never covers. It moves only when a card gets too close to the edge, only as far as needed, and slowly. | R25 | Test |
| D47 | Page | If the device asks for less motion, nothing fades or glides. | R25 | By eye |
| D48 | Page | The banner is on the side of the player whose turn it is, and on the side of player 1 at the end. | R23 | Test |
| D49 | Page | Face to face, the message says first what to do and then what happened, because the lower banner on a phone shows fewer lines. | R23 | By eye |

"Checked by" is "Test" or "By eye". Example of a row: D1, Snake, "when its head is on a wall square, the round is over", R1, Test.

## Screen

The mock-up you signed off is `mockup.html`, in this folder.

## Numbers

| Value | Chosen | Tried and not chosen | Effect on the user |
|---|---|---|---|
| Cards in the pile | 36, and one starting card | 24, 48, 60 | In a simulation about 9 landscapes are finished in a game (6 with 24 cards, 12 with 48), and the map grows to about 9 by 9 squares |
| Big landscape | 5 cards | 4 cards | From this size the points are doubled |
| Points per card | city 2, lake 2, olive grove 3, mountain 1 | mountain 0, 2 and 3 | In a simulation mountains give about 8% of all points. Risk pays a little less than with 0 (42% of the games instead of 49%) |
| Last card | 2 extra points | all points (the old rule) | A reason to finish, but not to steal everything |
| Smallest card | 56 pixels | 41 pixels, where the whole map fits on a phone | Large enough for a finger. On a phone the players move the map late in the game |
| A drag starts at | 8 pixels | | A finger that shakes still counts as a tap |
| Banner changes colour | 0.35 s out, 0.9 s in | an instant jump | Calm, but the next player can go on after about a third of a second |
| Map glides | 1.2 s | an instant jump | Slow enough to follow with the eyes |

## The 36 cards

Each letter is one edge, clockwise from the top: C city, L lake, O olive grove, M mountain. The starting card is OCMO.

COMM 3, CCMM 3, CMCM 2, CCCM 2, CMMM 2, LLMM 3, LMMM 2, LMLM 1, LOMM 2, MMOO 6, MMMO 5, COOM 2, LOOM 1, CLLM 1, CCLM 1.
