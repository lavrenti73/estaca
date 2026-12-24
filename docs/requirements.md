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
| N5 | "Can we improve the tiles designs? I think we need tiles that are one type only. We also should have landscape, something that does nothing, because I want to add roads. And a crazy thing: some kind of animation. Dolphins in the water, buzzard in the mountains, wild boar in the olive groves, and people in the city and roads :)" | (asked three times, not given) |
| N6 | "The blue panel, can we make it not the important element in the game :) The map should stand out, and some nice background. Maybe the earth is flat and people fall from the edge." | (asked once, not given) |
| N7 | "That's a mess: when you accidentally zoom on the browser, there is no way back." | "There is no way back." |
| N8 | "I like the points calculations, but it should be small. The total gained should be big, and maybe even on the screen so that everyone sees. It is not clear now." | "This is Chinese." |
| N9 | "Before the road and cities are finished, we also have workers building?" | (not asked yet) |
| N10 | "Not happy that some can get fewer points when finishing something than the other player. More cards. Also the deck doesn't allow for many finished patches." | "Some can get fewer points when finishing something than the other player." |
| N11 | "The focus is the game.. the background is just cozy." In it: "just the shooting stars... a few.. not too bright.. and the moon moves slowly ... imperceptibly almost", and "day and night slowly .. with nice crimson colours" for daybreak. | (not asked: the first sentence says it) |
| N12 | "Simple thing is missing: the flags next to the players. That is the main issue." | "None knows who the flags are." |
| N13 | "Could these two holes be filled? It is important to have at least one card for each possible sides." | (not asked: the first sentence says it) |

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
| R7 | 7 | A revealed card always fits somewhere. A card that fits nowhere, however it is turned, goes back into the pile and another one is taken, and the players see nothing of it. (In step 1 it was put aside, with a message.) | N3 | A player gets a card that fits nowhere, a message speaks of such a card during the game, or a card is lost. |
| R8 | 1 | The game ends when the pile is empty and the last card is placed. It says so and offers a new game. | N1 | The pile is empty and nothing tells the players that the game is over. |
| R48 | 7 | If none of the cards that are left fits anywhere, the game ends at once and says "sorry", with the final scores and the winner as usual. | N3 | The game searches forever, a player taps a pile that gives nothing, or the game ends and nobody knows why. |
| R9 | 1 | Everything works with a mouse, a keyboard and touch, at a computer width and at a phone width. | N2 | One action is impossible with one of them, or the page scrolls sideways. |
| R10 | 1 | When a city or a lake is finished, each player gets 2 points for each of their own cards in it. Finished means that no edge of it is still open. The player of the last card gets more (R56). | N1 | A finished city or lake gives a player no points or the wrong number, or an open one gives points. |
| R11 | 1 | When an olive grove is finished, each player gets 3 points for each of their own cards in it. The player of the last card gets more (R56). | N1 | A finished grove gives a player no points or the wrong number. |
| R21 | 1 | When a mountain range is finished, each player gets 1 point for each of their own cards in it. The player of the last card gets more (R56). | N1 | A finished range gives a player no points or the wrong number. |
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
| R26 | 5 | The pile also has cards with one land on all four edges: city, lake, olive grove and mountains. | N5 | One of the four lands has no such card. |
| R27 | 5 | There is a new land, the meadow. It gives no points and is never finished. A meadow edge fits only beside a meadow edge, like every other land (R3). | N5 | A meadow gives points or a message, or lies beside another land. |
| R28 | 5 | Roads run across the meadow. A road edge fits only beside a road edge. | N5 | A road stops at the edge of a card although another card lies there. |
| R29 | 5 | A road is a landscape too. When every end of it is closed, each player gets 1 point for each of their own cards in it, with the same extras as the others (R12, R17 and R56). | N5, N1 | A finished road gives a player no points or the wrong number, or an open one gives points. |
| R30 | 5 | Somebody lives in every landscape: a dolphin in a lake, a buzzard over a mountain range, a wild boar in a grove, and people in a city. People also walk along the roads, from card to card. | N5 | A landscape, or a road of two cards or more, has nobody in it, or a player asks where the buzzard is. |
| R31 | 5 | Animals and people move slowly and stay in their own landscape. Only people who fall off the edge leave it (R41). The map never moves because of them, and they never cover a marked square. A checkbox makes them stand still, and they stand still by themselves when the device asks for less motion. | N5, N4 | An animal leaves its landscape, a person leaves it other than over the edge, a marked square cannot be tapped, or something still moves after it was switched off. |
| R32 | 5 | All cards are drawn again in the spirit of an illustrated map: sandy land, turquoise water, small buildings with red roofs, a few clear shapes on each card. Every land differs from the others in shape, not only in colour, also on a card of 56 pixels. The drawings are our own. | N5, N3 | A player takes one land for another on a phone. |
| R33 | 5 | "Face to face" is a checkbox. | N4 | It is still a button, or one cannot see whether it is on. |
| R34 | 5 | When a landscape is finished, all its cards celebrate for about three seconds: fireworks over a city, leaping dolphins in a lake, a dancing boar and flying olives in a grove, climbing buzzards over mountains, and cheering people on a road. The next player can go on at once. A soft gold line shows the finished landscape for a second, also when nothing moves. | N5, N1 | Something is finished and nothing happens, the wrong land celebrates, or the players must wait for it. |
| R35 | 5 | No landscape is complete on one card: a city, lake, grove, mountain range or road always continues on a neighbour. "No tile can be something in itself." | N5, N1 | A landscape of one card is finished, or a shore, wall or hedge runs straight along the side of a card. |
| R36 | 5 | The borders of the lands are jagged, like the coast on an old map, and no two cards need the same line. Water is the most jagged and city walls the least. Where two cards touch, the border leaves one card exactly where it enters the next. | N5 | Borders are straight or clean arcs, a line breaks where two cards touch, or a player cannot see which land a side has. |
| R37 | 5 | A touch on a placed card makes something happen there, with the people and animals that are already there: they run away and come back, the boar charges and stops just in time, the dolphin leaps with a splash, and an avalanche comes down a mountain. In the meadow only the grass moves. A touch never adds a person or an animal, and never changes points, the turn or the map. | N5 | A touch does nothing, somebody new appears, or it moves the map, places a card or changes a score. |
| R38 | 6 | The banner is a small quiet panel in the colours of the sky. It shows whose turn it is, the next card, how many cards are left, the message and both scores. The two checkboxes, "What scores?" and "New game" are in a menu. | N6 | The panel is the first thing one sees, or a player must open the menu to take a normal turn. |
| R39 | 6 | The map lies as a flat earth in the sky. Its open edge is rock, and a lake that reaches the edge runs off as a waterfall. | N6 | The edge looks like the side of a paper card, or a lake is cut off dry. |
| R40 | 8 | The background is calmer than the map. The small stars and the clouds never move. Only the moon and a shooting star move, and the colours change slowly (R60 to R63). (In step 6 nothing in the sky moved at all.) | N6, N4, N11 | A cloud drifts, the whole sky moves, or a player takes something in the sky for a part of the map. |
| R41 | 6 | People who walk to the open end of a road stop and look down. Some turn back, and some fall. After a touch, people also run off the open edge of a road or a city. Later they walk again, far from the edge. | N6 | Nobody falls in a whole game, somebody falls where a card lies, or the number of people changes for good. |
| R42 | 6 | Falling changes no points, no turn and no place of the map. Nobody falls when "Animals move" is off or the device asks for less motion. | N6, N4 | A score or the map changes when somebody falls, or somebody falls after it was switched off. |
| R43 | 6 | Marked squares stay clear and easy to tap over rock, water, clouds and people who fall. | N6, N3 | A marked square is hard to see, or a tap on it does nothing. |
| R44 | 6 | "Face to face" works with the small panel, on both sides and upside down (R23, R24, R25). | N6, N4 | The panel or the scores are upside down for the player whose turn it is, or the cards jump when it changes sides. |
| R45 | 7 | Two fingers change the size of the map, wherever they touch the screen: on the map, a panel or a button. Neither two fingers nor a double tap enlarges the page. | N7 | A panel or a button gets larger, or is pushed off the screen, after a pinch or a double tap. |
| R46 | 7 | If the browser enlarges the page anyway, the screen says so where the player looks, and two fingers anywhere make it small again. The game goes on. | N7 | The page is enlarged and nothing tells how to go back, or only a reload helps. |
| R47 | 7 | Face to face on a tablet held sideways, the players sit at the long sides. Each has a panel in front, at the bottom edge and at the top edge, and the one at the top is upside down. | N4 | A panel stands at the left or right end, or a player reads their own panel upside down. |
| R49 | 7 | When a new game starts, the old world breaks into pieces that fall. It takes about two seconds, the view stands still, and no tap counts meanwhile. With "Animals move" off, or when the device asks for less motion, the new game starts at once. | N6, N4 | The old map just disappears, the whole picture moves, or a tap during the fall starts or places something. |
| R50 | 7 | When something is finished, each player sees the points they gained big on the map, beside their own bar, with their colour and flag, and facing them. They stay for 3 seconds, or until the next card is revealed. The gain beside the total stays longer (R51). | N8 | A player asks "how many points was that?" or "what does this picture mean?", sees the number only upside down, or cannot tap a square because of it. |
| R51 | 7 | The panel says in one clear line what to do next. How the points came about stands below it, small, with the 2 extra points for finishing. The scores show the gain beside the total. | N8 | The result and the next thing to do are in one sentence, or a player cannot find out why a road of 2 cards gave 4 points. |
| R52 | 7 | When something is finished, the people and animals that already live there rejoice with it. No person is added. | N8, N5 | Fireworks go off and the people below walk on as if nothing happened, or new people appear. |
| R53 | 7 | "What scores?" explains the points in words that a child understands. | N8 | A child who read it cannot say why a road of 2 cards gave 4 points. |
| R54 | 7 | Where a road or a city is still open, somebody builds: stones and a worker at an open end of a road, a scaffold and a worker at an open side of a city. When it is finished, the stones and the scaffold are gone and the workers rejoice with the others (R52). | N9 | A road or city is open and shows no sign of work, or a finished one still does. |
| R55 | 7 | No people appear because of a touch or a finished landscape. The workers move little, and stand still when "Animals move" is off or the device asks for less motion. They take no tap and change no points. | N9, N4 | The building draws the eye away from the player's turn, or a marked square cannot be tapped. |
| R56 | 7 | Whoever finishes something never gets fewer points for it than the other player, and gets 2 extra on top. | N10, N1 | The player who finishes something gets fewer points for it than the other, or not at least 2 more. |
| R57 | 7 | The pile is mixed so that about twice as many landscapes get finished as with the 40 cards before. | N10 | In games of two players who like to finish things, fewer than 20 landscapes get finished on average, or cards are left that fit nowhere in most games. |
| R58 | 7 | Every open end of a road has a worker, and two from four cards. When an end is closed nobody vanishes: they go to another end, or walk. | N9 | An open end stays empty, or somebody disappears when a card is placed. |
| R59 | 7 | The workers do different things, each in their own rhythm with rests: one hammers, one shovels, one carries stones, and one leans on the shovel and watches. | N9 | All workers do the same, or two strike in step for long. |
| R60 | 8 | One game is one whole day. It starts at night, a crimson dawn comes, then day, a crimson dusk, and it is night again towards the end. The cards that are laid say how late it is, but the sky changes so slowly that nobody sees it change. | N11 | A player sees the colour jump, the sky changes while nobody plays, or a game of 60 cards never gets out of the night. |
| R61 | 8 | In front of every colour of the sky the map stays the main thing, and the edge, the waterfalls, the marked squares and the panels stay clear. By day the sky is soft and never brighter than the map. | N11, N6, N3 | A player looks for a marked square or cannot read a panel at some time of the day, or the sky is the first thing one sees. |
| R62 | 8 | A moon crosses the sky at night, so slowly that one almost cannot see it move. By day it is gone. | N11, N4 | A player sees the moon jump or hurry, or it is as clear by day as at night. |
| R63 | 8 | At night, now and then, one faint shooting star passes behind the map, only a few in a game. | N11 | One comes by day or in front of the map, two pass together, or it is brighter than the brightest things on the map. |
| R64 | 8 | The sky takes no tap and changes no points, no turn and no place of the map. With "Animals move" off, or when the device asks for less motion, the sky stays as it is: a game that starts so stays at night. | N11, N4 | A marked square cannot be tapped because of the sky, or something in the sky still moves after it was switched off. |
| R65 | 8 | The game stays as smooth as before, also with all the cards and all the workers on a tablet. | N11, N2 | The map or the people jerk while the sky changes. |
| R66 | 9 | The flag of each player stands all the time in the bar, beside the name and the score. It has the same shape and colour as on the cards, and is larger than there. | N12 | At some moment a player's name in a bar has no flag, or the flag looks different from the one on the cards. |
| R67 | 9 | Face to face, each player finds their own flag first in their own bar, the right way up, also while the other player has the turn. | N12, N4 | A player must look at the other side to learn which flag is theirs. |
| R68 | 9 | Wherever else the game names a player, their flag stands before the name: whose turn it is, what a card would finish, the big points, and who wins. | N12 | A sentence names a player without a flag, or with the flag of the other one. |
| R69 | 10 | Every hole that touches two cards has a card in the pile of a new game that fits it. Holes with three or four sides have one more often than with the 60 cards before, and the two holes of the student's picture have one each. (A card for each hole with four sides would take 336 cards.) | N13, N1 | A hole between two cards can never be filled, from the first card on, or one of the two holes of the picture still has no card. |
| R70 | 10 | The pile has 72 cards: the 60 of before and 12 new ones. Big landscapes get finished as often as before. (It replaces the number in R57.) | N13, N1, N10 | A card of before is missing, or landscapes of five cards or more get finished less often. |
| R71 | 10 | Nothing in the game can be selected as text: holding a finger on a button, a panel or the map, or a double tap there, opens no menu of the browser. | N2, N7 | The Copy menu or the blue handles appear during the game. |
| R72 | 11 | What stands on the land stays there: no temple, house, tree or peak stands in another land or is covered by it, and no water runs over a road. This holds for every card, every turn and every shoreline. | N5, N3 | A temple, a house or a tree stands in the water, or a shore, wall or hedge hides a part of it. |

Example of a row: R1, step 1, "The player loses when the snake hits the wall", N1, fails if "the snake goes through the wall".
