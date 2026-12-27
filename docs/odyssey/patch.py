# python3 patch.py index55.html game.html : the first island of the Odyssey on the real game
import sys, os, re
here = os.path.dirname(os.path.abspath(__file__))
s = open(sys.argv[1]).read()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a)); s = s.replace(a, b)
read = lambda f: open(os.path.join(here, f)).read()
# ---- rules
sub('const WRATH = { calm', '''// The Odyssey: played alone and without a rival, from island to island. Each island has a pile of its own and one goal.
const ISLANDS = {
  labyrinth: {
    start: "HRPR",
    days: 1,
    princesses: 3, // so many must be saved before the last tile
    pile: { HPPP: 6, PPRP: 3, PRPR: 2, PPRR: 2, RRRP: 1, CPPP: 1, LPPP: 2, OPPP: 2, MPPP: 2, LPLP: 1, OPOP: 1, MPMP: 1 },
  },
};
const WRATH = { calm''')
sub('''    this.isClosed = false; // no more tiles come
  }
''', '''    this.isClosed = false; // no more tiles come
    this.island = null; // on the Odyssey: where we are
    this.ship = null; // and the tile that waits on the ship
  }
  static onIsland(island) {
    const pile = new Pile();
    pile.cards = Object.entries(island.pile).flatMap(([edges, count]) => Array(count).fill(edges));
    shuffle(pile.cards, Math.random);
    const game = new Game(pile, new Card(island.start), 1);
    return Object.assign(game, { island, days: island.days });
  }
  get princessesSaved() {
    return this.board.minotaur.princesses.length;
  }
  get hasReachedGoal() {
    return this.island !== null && this.princessesSaved >= this.island.princesses;
  }
  // The kinds of tiles that can still come, also the one on the ship.
  get kindsToCome() {
    return this.ship ? [...this.pile.cards, this.ship.edges] : this.pile.cards;
  }
  // One tile can wait on the ship. The tile in the hand goes there, and the one from the ship, or the next one from the pile, comes into the hand.
  get canUseShip() {
    if (!this.island || this.over) return false;
    const fitsNow = (card) => this.board.fitsSomewhere(card);
    if (this.ship) return this.hand !== null || fitsNow(this.ship);
    return this.hand !== null && this.pile.has(fitsNow);
  }
  useShip() {
    if (!this.canUseShip) return;
    const { hand, ship } = this;
    this.ship = hand;
    this.hand = ship ?? this.pile.next((card) => this.board.fitsSomewhere(card));
    this.coinTaken = false;
    this.chosen = null;
  }
''')
sub('''(this.isClosed || !this.pile.has((card) => this.board.fitsSomewhere(card)));''', '''(this.isClosed || !this.kindsToCome.some((edges) => this.board.fitsSomewhere(new Card(edges))));''')
sub('''    this.hand = this.pile.next((card) => this.board.fitsSomewhere(card), isFirst);''', '''    if (!this.pile.has((card) => this.board.fitsSomewhere(card))) return void this.useShip(); // the last one waits on the ship
    this.hand = this.pile.next((card) => this.board.fitsSomewhere(card), isFirst);''')
sub('''board.at(row, column), finished, this.pile.cards);
    const { reward }''', '''board.at(row, column), finished, this.kindsToCome);
    const { reward }''') if s.count('''board.at(row, column), finished, this.pile.cards);
    const { reward }''') else sub('minotaur.turnIsOver(this.board, this.board.at(row, column), finished, this.pile.cards);', 'minotaur.turnIsOver(this.board, this.board.at(row, column), finished, this.kindsToCome);')
sub('    this.persians.cardLaid(finished, this.player, this.pile.left);', '    if (!this.island) this.persians.cardLaid(finished, this.player, this.pile.left); // no fleet comes to an island')
sub('    if (this.isClosed || this.blow || !this.isPileOut) return;\n    this.isClosed = true;\n', '    if (this.isClosed || this.blow || !(this.isPileOut || this.hasReachedGoal)) return;\n    this.isClosed = true;\n    if (this.island) return;\n')
if os.path.exists(os.path.join(here, 'page.py')): exec(read('page.py'))
open(sys.argv[2], 'w').write(s)
