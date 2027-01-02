# Architecture

Phase 2. Who and what is in the app, and what does each part do?

## Component diagram

"Answers for" names the requirements of phase 1. Together the components cover all requirements of step 1.

```mermaid
flowchart LR
  Players(["One to four players (actor)"])
  subgraph App["The app: index.html"]
    Controls
    Page
    Game
    Pile
    Card
    Board
    Landscape
    Score
    Rival
    Minotaur
    Civilisation
    Ages
    Scourges
    Wrath
    Siege
    Sinking
    Underworld
  end
  Players -- clicks, taps, keys --> Controls
  Controls -- reveal, turn, place --> Game
  Game -- next card, please --> Pile
  Pile -- one random card --> Card
  Game -- turn --> Card
  Card -- its four edges --> Board
  Game -- place it here, and whose it is --> Board
  Board -- the card just placed --> Landscape
  Landscape -- finished, with its cards and their players --> Score
  Game -- who placed the last card --> Score
  Score -- points and winner --> Game
  Game -- the map, its card and the kinds left --> Rival
  Rival -- its move --> Game
  Game -- a turn is over --> Minotaur
  Minotaur -- the squares he refuses --> Board
  Landscape -- finished, with its cards --> Civilisation
  Game -- build here, and an evening comes --> Civilisation
  Civilisation -- points for buildings and trade --> Score
  Civilisation -- goods, buildings, trade roads --> Rival
  Civilisation -- a building or a gift --> Ages
  Ages -- which age it is, and points for gifts --> Civilisation
  Game -- a new age: bring in the new cards --> Pile
  Civilisation -- how far the temples have grown --> Minotaur
  Minotaur -- where nobody builds --> Civilisation
  Ages -- a new age wakes one --> Scourges
  Minotaur -- is he out? --> Scourges
  Scourges -- what pays nothing, and where nobody builds --> Civilisation
  Game -- a fish, a card with a lake, or one at a heel --> Scourges
  Game -- a card is laid --> Wrath
  Board -- the longest line, the lakes and the lands --> Wrath
  Wrath -- the tiles that break --> Board
  Wrath -- which lands are open again --> Civilisation
  Civilisation -- where catapults stand, and the stones --> Siege
  Board -- the cards near them, and whose they are --> Siege
  Game -- shoot at this card --> Siege
  Siege -- the card that breaks --> Board
  Game -- the game is over: what stands where, and the points --> Sinking
  Sinking -- what somebody saved --> Score
  Game -- the gate of Hades lies --> Underworld
  Underworld -- the points from below --> Score
  Game -- what to show --> Page
  Page -- picture and messages --> Players
```

| Component | Responsible for | Does not do | Answers for |
|---|---|---|---|
| Controls | Reads mouse, touch and keys, also to move the map on the screen | Does not decide what is allowed | R2, R5, R8, R9, R19, R22, R31, R33, R37, R38, R41, R43, R44, R45, R46, R49, R71, R73, R80, R81, R87, R96, R101, R103, R105, R117, R16, R122, R124, R142, R145, R149, R153, R162, R165, R174, R179, R182, R188, R189, R190, R209, R213, R220, R226, R227, R233, R235, R236, R243, R244, R245, R246, R250, R251, R262, R263, R278, R279, R281, R318, R330, R337, R365, R373, R376, R379, R381, R388, R397, R403, R405, R442, R465, R488, R499, R543, R580, R584 |
| Page | Draws the sky, the flat earth with its edge, the animals and people, also when they fall, the marked squares, who placed each card, and the panel with the pile, the scores and the messages, on the side of the player whose turn it is | Does not decide or change anything in the game | R4, R5, R6, R8, R9, R13, R18, R19, R22, R23, R24, R25, R27, R30, R31, R32, R34, R36, R37, R38, R39, R40, R41, R42, R43, R44, R46, R47, R48, R49, R50, R51, R52, R53, R54, R55, R58, R59, R60, R61, R62, R63, R64, R65, R66, R67, R68, R72, R74, R75, R76, R77, R79, R80, R81, R82, R85, R87, R88, R90, R91, R92, R93, R94, R95, R96, R97, R100, R101, R102, R103, R104, R105, R106, R107, R109, R110, R111, R113, R116, R117, R120, R16, R121, R122, R123, R124, R125, R129, R130, R131, R132, R134, R137, R140, R141, R142, R144, R145, R146, R147, R148, R149, R150, R151, R152, R153, R154, R155, R157, R158, R159, R161, R162, R165, R166, R167, R168, R173, R174, R176, R178, R179, R180, R181, R182, R183, R184, R185, R186, R188, R189, R190, R191, R192, R193, R195, R196, R197, R198, R199, R200, R202, R203, R204, R205, R206, R207, R208, R209, R212, R213, R214, R215, R216, R218, R219, R220, R221, R222, R223, R224, R225, R226, R227, R228, R229, R230, R232, R233, R234, R237, R238, R239, R240, R241, R242, R247, R248, R249, R250, R251, R252, R253, R254, R255, R256, R257, R258, R260, R262, R263, R264, R265, R266, R267, R268, R273, R274, R278, R279, R280, R281, R282, R284, R285, R289, R291, R292, R293, R294, R295, R296, R297, R298, R299, R301, R302, R303, R305, R306, R307, R308, R309, R310, R311, R312, R313, R315, R316, R317, R318, R319, R320, R321, R324, R325, R326, R327, R328, R329, R335, R336, R342, R344, R345, R346, R349, R351, R353, R354, R355, R356, R357, R359, R360, R361, R362, R363, R364, R365, R366, R367, R368, R369, R370, R372, R373, R375, R376, R381, R383, R385, R386, R387, R388, R389, R390, R391, R392, R393, R394, R395, R396, R397, R398, R399, R400, R401, R402, R403, R404, R405, R406, R407, R408, R412, R413, R421, R423, R424, R425, R426, R428, R429, R431, R434, R435, R436, R438, R439, R440, R442, R455, R456, R457, R458, R459, R460, R461, R463, R464, R467, R468, R469, R480, R481, R485, R486, R487, R488, R489, R490, R491, R492, R494, R495, R496, R497, R498, R499, R500, R501, R502, R503, R504, R505, R506, R507, R508, R509, R510, R511, R512, R513, R514, R515, R516, R517, R518, R519, R520, R521, R522, R523, R524, R525, R526, R527, R528, R529, R530, R531, R532, R533, R534, R536, R538, R539, R540, R541, R542, R544, R547, R548, R549, R550, R551, R553, R554, R555, R556, R558, R562, R563, R564, R565, R567, R570, R571, R572, R573, R574, R575, R576, R577, R578, R580, R583, R584, R585, R586, R587, R590, R591, R596, R597, R599, R600, R601, R602, R603, R604, R605, R606, R607, R608, R609, R610, R611, R612, R613, R614, R615, R619, R620, R628, R629, R630, R631 |
| Game | Knows whose turn it is, who made the last move and how many coins each player has, leads each turn from reveal to place, and ends the game | Does not know which edges match, and does not count points | R1, R6, R7, R8, R19, R48, R73, R74, R82, R84, R87, R89, R98, R16, R128, R134, R138, R139, R141, R149, R151, R153, R155, R158, R162, R164, R167, R174, R201, R211, R213, R215, R233, R235, R245, R247, R277, R298, R302, R303, R330, R338, R342, R345, R355, R356, R358, R359, R360, R376, R378, R379, R382, R428, R431, R481, R490, R542, R545, R546, R558, R559, R597, R598, R611 |
| Pile | Keeps the hidden cards in a random order and gives one at a time | Does not know whether a card fits | R1, R7, R8, R26, R57, R69, R70, R78, R110, R111, R114, R115, R118, R119, R128, R132, R269, R270, R271, R164, R166, R194, R224, R275, R283, R286, R287, R288, R300, R314, R330, R331, R337, R347, R353, R374, R411, R462, R557, R560, R579 |
| Card | Knows the land on its four edges and turns | Does not know where it lies | R2, R3, R27, R28, R108, R113, R166, R167, R168, R206, R255, R271, R285, R353, R363, R556 |
| Board | Knows which card lies on which square, who placed it, where a card fits, also with a coin, and which cards the ferryman or a bridge crosses | Does not know points or whose turn it is | R3, R4, R5, R7, R18, R20, R83, R84, R85, R97, R98, R112, R132, R136, R186, R341, R346, R382, R556, R579 |
| Landscape | One connected city, lake, olive grove, mountain range or road: knows its cards, who placed them, and whether it is finished | Does not count points | R10, R11, R12, R21, R27, R29, R35, R85, R86, R98, R99, R108, R111, R112, R133, R186, R343, R556 |
| Score | Counts the points of each player and names the winner | Does not decide when a landscape is finished | R10, R11, R12, R13, R14, R17, R21, R29, R56, R78, R79, R94, R99, R108, R133, R141, R152, R155, R163, R167, R168, R174, R178, R205, R213, R215, R284, R302, R342, R343, R349, R350, R351, R355, R377, R382, R386, R422, R546, R569 |
| Rival | The Owl or the Fox: chooses the turn, the square and the coin for the card in its hand | Does not lay the card, never sees the order of the pile, and draws nothing | R16, R126, R127, R128, R143, R158, R172, R177, R174, R187, R217, R225, R260, R304, R322, R323, R333, R334, R346, R350, R351, R355, R371, R384, R437, R484, R488, R566, R579, R616, R617, R618 |
| Minotaur | Knows whether one is out, where he and Circe stand, where the princesses are, where they go next and how fast, also with a larger temple, and which squares he refuses | Does not lay cards, does not count points, and draws nothing | R134, R135, R136, R138, R139, R140, R175, R195, R208, R211, R219, R295, R296, R340, R369 |
| Civilisation | The extension: knows the goods of each player, the building place of each finished city and lake, what one can build there, how far each temple has grown, the wonders, the ships, and the trade roads with what they pay in the evening | Does not lay cards, does not keep the points, and draws nothing. Without the extension it is not there | R149, R150, R151, R152, R153, R154, R155, R156, R160, R162, R167, R168, R171, R174, R178, R189, R199, R200, R205, R206, R208, R209, R210, R212, R214, R221, R223, R231, R259, R289, R296, R301, R302, R318, R325, R332, R342, R343, R350, R351, R352, R353, R354, R368, R370, R371, R373, R377, R379, R385, R386, R409, R421, R422, R427, R428, R431, R434, R440, R469, R484, R545, R558, R616, R617, R618 |
| Ages | Knows which age it is, how many stones the statue of Athena, or in the last age the Colossus, has and whose they are, when a new age begins, and what each gift brings then | Does not know goods, cards or cities, and draws nothing. Without the extension it is not there | R160, R161, R163, R164, R169, R170, R162, R209, R213, R215, R225, R276, R290, R332, R347, R348, R349, R372, R410, R432, R433, R434, R483, R561 |
| Scourges | Scylla, Medusa and Talos: which one is out, where she is, how many fish Scylla has eaten, where Medusa walks and which lands are stone, how Talos marches along the coast, when he lifts a rock, what is near enough for it and where his heel is, and what turns each of them back. Lets only one scourge of all kinds out at a time | Does not know the Minotaur's way, does not count points, and draws nothing. Without the extension it is not there | R211, R212, R213, R214, R215, R221, R258, R259, R260, R261, R272, R298, R301, R302, R303, R304, R354, R355, R356, R369, R408, R544, R545, R547, R552 |
| Wrath | Mayhem: decides when a catastrophe comes, which one, and which tiles it breaks, each by its habit | Does not take a tile away, never warns, counts no points, and draws nothing. Without Mayhem it is not there | R338, R339, R340, R345, R362, R482, R568 |
| Siege | War: knows which catapults a player has, which cards each of them reaches, which of those are targets, and whether this player has shot in this turn | Does not take the card away, does not keep goods or points, and draws nothing. Without War it is not there | R379, R380, R381, R382, R423, R430, R439, R440 |
| Sinking | The finale: knows what can be taken from the island and what it is worth, whose turn it is, which tiles fall, the secret moment when it breaks, and what each ship has aboard | Draws nothing, never tells the secret, and takes no points away but those of buildings that were not saved | R490, R491, R492, R493, R507, R535, R537, R594, R595 |
| Underworld | The other side of the map: a small game of its own with labyrinths and fields, that begins with the gate of Hades. Knows its tiles, where each shade is, who is caught and what that brings to everybody, and when the map turns back | Does not know the game above, gives no goods, and draws nothing | R581, R582, R583, R584 |

The map of the game is called Board here, because "Map" already means something else in JavaScript.

Step 46 adds no box. The coast of the map, along which Talos marches, is a small class `Coast` that only Scourges uses.

## Inside Page

Page is one box on the diagram, and six classes in the code since step 21. Today there are more: Signs and Flights came out of Page in step 31, and Scene came in step 36. Before, one class had 1,763 lines, almost half of the code. No other box sees the difference, except Controls, which asks the class that knows the answer.

| Class | Its one job | Does not do |
|---|---|---|
| Page | Starts a game, puts the map together, passes on what a player does, and has the clock that moves everything | Does not draw a card, an animal or the sky |
| Update | Asks the website of the game for its newest version, offers it in "Who plays?", says it in the menu, and loads it after a tap | Never loads anything without a tap, and knows nothing of the game that runs |
| View | Knows where everything is on the screen: panels, seats, and which part of the map one sees | Does not know what a card looks like |
| Painter | Draws the earth, the cards, the marked squares and the points, and gives them back as text | Does not put anything on the screen, and moves nothing |
| Life | Moves people, animals, boats, balloons and guards, the Minotaur, Circe and the princess | Does not know the points or whose turn it is |
| Sky | Shows day and night, moon and shell, sun and Icarus, and shooting stars | Does not know the cards, only how many are laid and where they hide something |
| Banner | Writes the panel and the bars: names, points, pile, card, coins and messages | Does not decide where they stand |
| Statue | Shows Athena and the Colossus, the price of a gift, the thanks for it, and what happens when somebody pokes her | Does not know who may give |
| Welcome | Shows the welcome to a new age, turns it to the next player, and lets the game wait until somebody enters | Does not decide when an age begins |
| Rooms | The rooms of one labyrinth, over all its cards: which ones are joined, the way from one to another, and where one can hide | Does not know Ariadne or the Minotaur |
| Maze | Ariadne, her thread and the eyes of the Minotaur in the newest labyrinth: who goes where, and what a tap does | Does not know the rules, only which labyrinth is the newest, whether it is finished, and whether a Minotaur is out |
| Strangers | The Hydra, the skeletons, the Harpies and the dragon from the strange lands: where they walk on the whole map, how they look in each of their ten pictures a second, and what a poke does, each on a small sheet of its own | Does not know what a trick brings: Game decides it. Is in nobody's way |
| Meetings | Brings two of the Strangers together now and then, one pair at a time, and lets them play a scene. Once a day the scene is a fight that counts | Does not decide when a fight is due, who wins or what it brings: Game does. Changes nothing else in the game, and does not know how the others walk: it asks Strangers |
| MapTurn | Turns the map over and back: which side is in front, what waits on the other one, and the 3 seconds between them. The sheets of the map exist twice, one set for each side | Does not decide when: Game and Underworld say it |
| Shades | Moves the shades below and above, lets them dance when they are caught, and answers a poke. Shows which structures would catch one | Does not decide where they go below or what they bring: Underworld knows it |
| Charon | Rows his boat around the underworld | Knows no rule |
| PriceList | Shows one player the price list, turned to them | Does not know what one can pay: it asks Civilisation |
| ScourgeScene | Shows Scylla, Medusa and Talos, the nymph, the girl and the sleeping giant: where they are, how they change, and what a tap on them says | Does not decide who comes or what turns them back |
| Crown | Shows at the end who gets the crown and the points of everybody, when everything else is over | Does not decide who wins: Game knows it |
| Finale | Shows the sinking island, the ships, the sea and the maelstrom on a sheet of its own, and asks each player: one more, or sail away? | Does not know when it breaks before it does: Sinking decides |
| Scene | Shows and explains the Minotaur, Circe, Scylla and Medusa in a round picture for a few seconds, when one of them comes and when one is turned back | Does not decide who comes, and nobody waits for it |
| Explainer | Shows the plate for what somebody holds: finds what lies there, and says what it is, what it does and how it stands now | Does not know a rule or a number: it asks the rules. Changes nothing |
| Light | Lights up the land that somebody holds, with its gaps and the flags of its owners, on a sheet of its own | Does not know what a land is: Landscape tells it. Changes nothing |
| Signs | Shows what stays on the map for a while: points, the evening, and the scaffold of a new building, and says when it goes | Does not count points |
| Flights | Shows what flies over the screen: the coin that is paid, and goods on their way into a chest. Alone, it keeps the own chest in the bar until they are there | Does not know what a good is worth |

## Things in the app

| Thing | What we know about it | Which component changes it |
|---|---|---|
| Hidden cards | Their order, and how many are left | Pile |
| Revealed card | The land on its four edges, and how it is turned | Card |
| Map | Which card lies on which square, and who placed it | Board |
| Landscape | Its land, its cards, and its open edges | Landscape |
| Points | The points of each player | Score |
| Coins | How many each player has left, and whether one is taken for this card | Game |
| Crossing | Which card a road crosses for a coin, and from which side. A card with a road of its own has a bridge, one with a city, mountains or a labyrinth on both sides has a balloon, any other card has the ferryman | Board |
| Players | How many play: 2, 3 or 4. It never changes during a game | Game |
| Minotaur | Whether one is out, where he stands and where he is going. Where Circe is, and who laid her temple. Where each princess is | Minotaur |
| Goods | How many pieces of wood, oil, fish and stone each player has | Civilisation |
| Buildings | Which finished city, lake or grove, which village and which small temple has its building or its wonder, and whose it is | Civilisation |
| Strange land | Which of the four it is, and what it gave to whom when it was laid | Card, Game |
| Statue of Athena | Which age it is, and who gave each stone | Ages |
| Ships and wonders | Where they stand, and whose they are | Civilisation |
| Scylla and Medusa | Whether one is out and on which card, how many fish were eaten, which lands are stone, and whether each has had her turn in this game | Scourges |
| Trade roads | Which finished roads pass a city and a grove, a lake or mountains, and who has a card in them | Civilisation |
| Animals and people | Where they are now, whether they move, and who has just fallen off the edge. The rules never see them | Page |
| Face to face | Whether it is on, and which side the banner is on | Page |
| Turn | Whose turn it is, and whether the card is revealed | Game |

## Structure chosen

**Look again after every card.** After each card, the game starts at that card and follows each land from card to card until it finds an open edge, or none. Nothing is remembered between turns, so nothing remembered can be wrong. The cost is repeated work, which is small on a map of this size.

Not chosen: remember every landscape and join two when a card connects them.

**Animals belong to Page.** They only show what the map already holds, so no rule depends on them and no arrow changes.

Not chosen: a tenth box "Animals". It would keep Page smaller, but the diagram is already full, and it would need to know everything Page knows about the map.

**The edge and the falling belong to Page too.** Where the earth ends follows from the cards on the Board, so nothing new is stored in the rules. Because the rules never hear of a fall, a fall cannot change points or turns (R42).

Not chosen: a tenth box "Edge". It would have to ask Board and Page for everything it draws.

**The ferryman belongs to Board, the coins to Game.** A crossing is a fact about the map, like who placed a card: Board says where it is possible and remembers it. Landscape then finds the road side there like any other. Paying belongs to the turn, so Game does it.

Not chosen: a tenth box "Ferryman". The diagram is full with nine, and it would have to ask Board for everything it decides.

**The bridge is a second kind of crossing, not a tenth box.** Board remembers it like the ferryman's: which card, from which side. Whether it is a boat or a bridge follows from the card. Landscape now follows one road of a card instead of "the road of the card", because a card with a bridge has two. The guard belongs to Page, like the ferryman: the rules never hear of him.

Not chosen: join the two roads on the card. It needs no change in Landscape, but then it is a crossroads and not a bridge, and a road with four ends is hard to finish.

**The shell belongs to Page.** Like the shooting stars, it is only a picture in the sky. Controls reads the tap and Page decides whether the moon is there. The rules never hear of it, so it cannot change points or turns (R105). The diagram stays as it is.

Not chosen: a tenth box "Moon". It would hold nothing that any other box needs.

**A market is three parts of one card, not a tenth box.** Since step 15 a card can have two roads that do not touch. Card now says that a T has three, and Landscape follows each by itself. The balloon is the ferryman's crossing with another picture: Board does not change, Card says which of the three it is, and Page draws it.

Not chosen: join the three roads. The student: "yes roads end there."

**The computer player is a new box: Rival.** It decides something that no other box decides, so it stands alone. Game gives it the map, its card and the kinds of card that are left, and it answers with a move. Game then lays the card as for a person, so the computer cannot break a rule that a person must keep. The Owl and the Fox are the same box with other habits. The diagram now has ten boxes with the actor, one more than the nine of our rules: the student decides on that.

Not chosen: put the thinking into Game. The diagram keeps nine boxes, but Game would then lead the turns and also play in them, and it can see the order of the pile, so nobody could be sure that it plays fair.

**Sun and Icarus belong to Page,** like the moon and the shell.

**The Minotaur is a new box, with Circe in it.** He decides something that no other box decides: where he goes, and what he refuses. Board asks him before it says that a card fits. So every square that is marked, every coin and every move of the Owl and the Fox keeps his rule by itself, and Landscape and Score do not change. The diagram then has eleven boxes with the actor, two more than the nine of our rules: the student decides on that.

Not chosen: put him into Board, like the ferryman. The diagram would keep ten boxes, but Board only knows what lies on the map. It would also have to know turns and ways, and it is already the largest box of the rules.

**Page is six classes, but still one box.** The six answer one question together: what does one see? They share the game and the clock of Page. So the diagram stays readable, and the code is easier to change before the next extension.

Not chosen: six boxes on the diagram. It would then have sixteen, and the arrows between them say nothing about the game. Also not chosen: leave one class. It costs no work now, but goods, cities and trade would make it larger still.

**The extension is one new box: Civilisation.** It hears from Landscape what was finished, and keeps goods, buildings and trade roads. Without the extension the box is simply not there, so the game of before cannot change by accident (R149). The three ages, which come later, have a place where they belong. The diagram then has twelve boxes with the actor, three more than the nine of our rules: the student decides on that.

Not chosen: spread it over the boxes that exist. Goods would go to Game like the coins, buildings to Board and trade roads to Landscape. The diagram would keep eleven boxes, but three of them would have to ask at every step whether the extension is on, and each could break the game of before.

**The ages are a new box: Ages.** It holds one simple thing, the statue of Athena: whose stones she has, and when she is finished. Civilisation keeps the goods and tells it "a building" or "a gift by player 2". So all numbers of the balance between giving and keeping stand in one small class, and can be tried by simulation without the rest. The diagram then has thirteen boxes with the actor, four more than the nine of our rules: the student decides on that.

Not chosen: put it into Civilisation. The diagram would keep twelve boxes, but this class would then know goods, cities, trade, harbours, wonders and Athena, and it would be the hardest one to read.

**Ariadne and the hiding Minotaur belong to Page,** in a class of their own, Maze. They are only a picture, like the shell and Icarus, so no rule hears of them (R184). The box Minotaur still starts to exist for the rules when he gets out. The diagram stays as it is.

Not chosen: put the hiding into the box Minotaur. It would hold his whole life in one place, but that box is rules, and a hiding place changes nothing in the game.

**What is missing for a building is told by Civilisation,** because it knows goods, places and prices already. The price list only draws the answer, so it can never say something else than the hammer on the map.

**Scylla and Medusa are one new box: Scourges.** They decide something together that no other box decides: which one may be out, what pays nothing, and where nobody builds. All numbers of the scourges stand in one small class, and more of them could come without a new box. The Minotaur stays in his own box, because he stops cards and they do not; he only says whether he is out. The diagram then has fourteen boxes with the actor, five more than the nine of our rules: the student decides on that.

Not chosen: put them into Civilisation. The diagram would keep thirteen boxes, but this class is already the hardest one to read, and it would have to know ways on the map. Also not chosen: put them into Minotaur. Then the game without the extension would carry them too.

**The catastrophes are one new box: Wrath.** It decides something that no other box decides: when the gods strike, and which tiles. Game asks it after each card and then takes the tiles off the Board. Civilisation hears which lands are open again. A fourth god later is one more habit in this box.

Not chosen: put them into Scourges. That box belongs to Civilisation, and Mayhem also works without it.

**The catapults are one new box: Siege.** It decides something that no other box decides: which card a player may hit. The gods break cards by habit and without asking, a player chooses, so the two do not share a rule. What happens to a broken card is the same for both, and stays where it is. The diagram then has sixteen boxes with the actor, seven more than the nine of our rules: the student decides on that.

Not chosen: put them into Wrath. The diagram would keep fifteen boxes, but War also works without Mayhem, and Wrath would then have to know goods and owners.

**Looking for a newer version belongs to Page (step 51).** A small class `Update` in the last script asks the address from which the game was opened. The rules never hear of it, so it cannot change a game. The diagram stays as it is.

Not chosen: a service worker, the usual way for apps on a home screen. It needs a second file on the website, and it keeps a saved copy of its own, which is the very thing that went wrong here.

**The savings belong to Page (step 53).** Only how the picture is made has changed, so no rule hears of it and the diagram stays as it is. The map is now three sheets instead of one.

Not chosen: fewer pictures a second, as in version 52. It saves about half, but the student wants the smoothness. Also not chosen: a canvas instead of drawings. It could save more, but every tap, every drawing and every scene would have to be made anew.

**The light on a land belongs to Page (step 54).** Landscape already knows the tiles, the owners and the gaps of a land, so no rule changes and the diagram stays as it is. A small class `Light` draws them on a fourth sheet above the map.

Not chosen: change the colours of the tiles themselves. The browser would paint the whole map again for every touch, and version 53 has just saved that. Also not chosen: a second, strategic view of the map, with points on the free squares. Finding the good place is the game.

**Who has woken waits in Scourges (step 54).** The rules wake a monster in the same moment as the new age. `Scourges` can now let it step back until the page has shown the welcome. So one place answers for the map, the grey tiles, the ships, the bars, the sounds and the popup, and none of them had to change.

Not chosen: ask in each of these seven places whether the welcome is still open. The next new picture would forget it. Also not chosen: wake the monster later in the rules. A game without a page, as in the simulations, would then never wake it.

**The box Persians of step 55 is gone (step 61),** with its two classes in Page, Armada and Stage. The student took the Last Battle out. The last version that has it is commit c4ff6ef on `main` (version 60).

Not chosen: put it into Scourges. The diagram would keep sixteen boxes, but Scourges is not there without "Civilisation", and then the short game would have no climax. Also not chosen: put it into Game, which leads the turns and should not know what a good sinks.

**Points for a hit are told by Siege, and goods for two players by Civilisation (step 55).** Each already knows what it needs, so no new arrow comes.

**The upgrades need no new box (step 56).** Civilisation knows prices, places and what pays in the evening, so "this building is bigger" is one more thing that it remembers. Siege asks it what stands on a tile and whose it is. The plate of the statue and the pokes only show something, so they are in Page. There one new class, Poke, gives the same answer for everything.

Not chosen: a box "Upgrades". It would have to ask Civilisation for everything, and the diagram has seventeen boxes already.

**Version 57 needs no new box.** The rules are the same: how many points one gets and when. Only the page shows them later and more clearly, so the points that still fly belong to `Signs`, a class of the page, which knows already what the plates must not count yet. `Flights` makes them fly, `Statue` shines first, and `Scene` lets the points of its monster go when it closes. The corners are numbers of the Pile.

Not chosen: let the rules pay later, when the points have landed. Then a game without a page would count differently, and a fault in a picture could cost somebody points.
