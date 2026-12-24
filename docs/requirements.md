# Requirements

Phase 1. What must the app do, and for whom?

**App:** a card-laying game set in Greece, with cities, lakes, olive groves and mountains. Working name: Estaca.

**For:** people who take turns on one shared screen, on a desktop or a phone.

**It will not:** run on several devices at once, ask for an account, or use pieces to claim a landscape.

## Needs

What you want, in your own words. Validation (phase 5) comes back to this table.

| ID | Need | Not met if |
|---|---|---|
| N1 | "You can take risks to build larger structures. That is always fun." | "It is never rewarded." |
| N2 | "We will play on desktop and phone. Shared screen, yes." | We have to stop because the map or a button is too small to use on the phone. |
| N3 | About the mock-up: "It is not clear that one cannot place at the bottom." | A player asks "why can't I put it there?" and the screen gives no answer. |
| N4 | "An option to swap the blue banner when the player changes. It would be great for phone and iPad. The text needs to be upside down, as an option." | "While we play, someone gets motion sickness." |

Example of a row: N1, "A round is short enough to play between two classes", not met if "I have to stop before the end".

## Requirements

What the app must do so that the needs are met. The architecture is verified against this table, and validation comes back to it.

| ID | Step | Requirement | Need | Fails if |
|---|---|---|---|---|
| R20 | 1 | A new game starts with one card on the map. | N1 | The map is empty, or more than one card is already there. |
| R1 | 1 | A click or tap on the pile reveals one card. The order of the cards is random in every game. | N1 | No card or more than one card appears, or two new games always start with the same cards. |
| R2 | 1 | The player can turn the revealed card, a quarter turn at a time. | N1 | The picture turns but the edges do not, or the card cannot be turned before it is placed. |
| R3 | 1 | A card goes on an empty square beside a card on the map, and every two edges that touch show the same land: city, lake, olive grove or mountain. | N1 | A card lands beside a different land, on another card, or away from the map. |
| R4 | 1 | The game marks every square where the card fits as it is turned now. | N3 | A square that fits is not marked, or a marked square refuses the card. |
| R5 | 1 | The map has no border. It can grow in every direction, and the player can always reach all of it. | N1, N3 | A square is refused because it is too far out, or a marked square cannot be brought onto the screen. |
| R6 | 1 | Two players take turns, and the screen shows whose turn it is. | N2 | The same player gets two turns, or the screen names the wrong player. |
| R7 | 1 | A card that fits nowhere, however it is turned, is put aside, and the same player reveals another. | N3 | The game is stuck, or a card that fits is put aside. |
| R8 | 1 | The game ends when the pile is empty and the last card is placed. It says so and offers a new game. | N1 | The pile is empty and nothing tells the players that the game is over. |
| R9 | 1 | Everything works with a mouse, a keyboard and touch, at a computer width and at a phone width. | N2 | One action is impossible with one of them, or the page scrolls sideways. |
| R10 | 1 | When a city or a lake is finished, each player gets 2 points for each of their own cards in it. Finished means that no edge of it is still open. The player of the last card gets 2 points extra. | N1 | A finished city or lake gives a player no points or the wrong number, or an open one gives points. |
| R11 | 1 | When an olive grove is finished, each player gets 3 points for each of their own cards in it. The player of the last card gets 2 points extra. | N1 | A finished grove gives a player no points or the wrong number. |
| R21 | 1 | When a mountain range is finished, each player gets 1 point for each of their own cards in it. The player of the last card gets 2 points extra. | N1 | A finished range gives a player no points or the wrong number. |
| R12 | 1 | One card can finish several landscapes, and each of them counts. A card counts once in each landscape. | N1 | A second finished landscape is forgotten, or one card is counted twice in the same landscape. |
| R13 | 1 | Both players start with 0 points. The screen always shows both scores, and shows what was finished and for how many points. | N1, N3 | A new game starts with other points, or a score changes and the players cannot see why. |
| R14 | 1 | At the end the player with the most points wins. Equal points are a draw. Open landscapes give nothing. | N1 | The game names the wrong winner, or none. |
| R17 | 1 | In a finished landscape of five cards or more, every card gives double points. | N1 | A card in a finished landscape of five cards gives the same points as in one of four. |
| R18 | 1 | Every card on the map shows which player placed it. | N1, N3 | Players argue about who placed a card, or can tell only by colour. |
| R19 | 1 | Before a card counts, the player sees it on the chosen square and can still change their mind. | N2 | One wrong tap places a card. |
| R15 | 2 | Cities have Greek names, such as Sparta, Athens and Pylos. An open one shows its size and what it is worth. | N1, N3 | Players cannot see how much is at risk. |
| R16 | 3 | One person can play against the computer. | N1 | The computer breaks a rule or does not move. |
| R22 | 4 | The players can switch "Face to face" on and off at any time. It is off until they switch it on. | N4 | The banner turns although nobody asked for it, or the game must start again to change it. |
| R23 | 4 | When it is on, the banner moves to the side of the player whose turn it is. The banner and the scores can be read from there. | N4 | The player whose turn it is sees the banner or the scores upside down, or the banner stays on the other side. |
| R24 | 4 | The map never turns. The card in the banner always lies as it will lie on the map. | N4 | The map turns with the player, or a card lands turned differently from how the banner showed it. |
| R25 | 4 | When the turn changes, the cards on the map stay where they are on the screen. The banner fades in on the other side. Only when the map needs more room does it glide slowly to a smaller size. | N4 | The cards jump when the banner changes sides, or the banner flies or spins across the screen. |

Example of a row: R1, step 1, "The player loses when the snake hits the wall", N1, fails if "the snake goes through the wall".
