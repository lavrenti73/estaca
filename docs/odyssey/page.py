# ---- the page
sub('</style>\n</head>', read('island.css') + '</style>\n</head>')
sub('  <div id="bars" aria-hidden="true"></div>', '  <button id="goal" hidden></button>\n  <div id="advice" role="status" hidden></div>\n  <div id="bars" aria-hidden="true"></div>')
sub('    <button id="again" hidden>New game</button>', '    <button id="ship"></button>\n    <button id="again" hidden>New game</button>')
sub('''    <button data-rival="Fox"><span class="head"></span>The Fox<small>Clever, thinks ahead</small></button>
''', '''    <button data-rival="Fox"><span class="head"></span>The Fox<small>Clever, thinks ahead</small></button>
    <button id="odyssey"><span class="head"></span>The Odyssey<small>Save the princesses</small></button>
''')
sub('<dialog id="prices"', '''<dialog id="shore"><div></div><button id="goAshore">Go ashore!</button><br><button class="quiet" id="goBack">Another game</button></dialog>
<dialog id="home"><div></div><button id="sailAgain">Play again</button><div class="row"><button class="quiet" id="lookBackHome">Look at the map</button><button class="quiet" id="otherGame">Another game</button></div></dialog>
<dialog id="prices"''')
# the rulebook: the goal of the island in place of the Last Battle
i = s.index('  <h2>The Last Battle</h2>'); j = s.index('  <h2>How to win points</h2>')
s = s[:i] + '''  <div id="islandRules" hidden>
    <h2>The Labyrinth</h2>
    <p>You play alone. <b>Save 3 princesses</b> before the 24 tiles are gone. Then you win at once.</p>
    <p>Close a <b>labyrinth</b>, and the <b>Minotaur</b> gets out. Lay a <b>temple</b>, and <b>Circe</b> finds him. He becomes a <b>princess</b>. Then the next labyrinth can let out a new one.</p>
    <p><b>One tile</b> can wait on your <b>ship</b>. Tap the ship, and you get the next tile. Tap it again, and your tile and the one on the ship change places.</p>
    <p>Above the map you see how many <b>labyrinth tiles</b> and <b>temples</b> still come. Tap there for a piece of advice.</p>
    <p>The more tiles are left at the end, the more <b>laurels</b> you win. Everything else works as in every game.</p>
  </div>
  <div id="battleRules">
''' + s[i:j] + '  </div>\n' + s[j:]
sub('    byId("moreCoins").hidden = !game.civilisation;', '    byId("battleRules").hidden = game.island !== null;\n    byId("moreCoins").hidden = !game.civilisation;')
# who plays alone: against a computer, or on an island
sub('''  static onIsland(island) {''', '''  // Does one person play alone, against the computer or on an island?
  get isAlone() {
    return this.rival !== null || this.island !== null;
  }
  static onIsland(island) {''')
sub('    if (this.game.rival !== null) return false;', '    if (this.game.isAlone) return false;')
sub('    const alone = this.game.rival !== null;', '    const alone = this.game.isAlone;')
sub('this.faceToFace || this.game.rival !== null;', 'this.faceToFace || this.game.isAlone;')
sub('this.glideTo(this.game.rival ?', 'this.glideTo(this.game.isAlone ?')
sub('    if (this.game.rival) this.view.showAround(this.game.newest);', '    if (this.game.isAlone) this.view.showAround(this.game.newest);')
sub('    if (!this.alone || this.game.over) return;\n    const plate', '    if (!this.alone || this.game.over || this.game.island) return; // the plate of the goal has its own room\n    const plate')
sub('''  freePart() {
    const { width, height } = byId("map").getBoundingClientRect();''', '''  freePart() {
    const free = this.besidePanels();
    if (!this.game.island) return free;
    const goal = byId("goal").offsetHeight + 12;
    return { ...free, top: free.top + goal, height: free.height - goal };
  }
  besidePanels() {
    const { width, height } = byId("map").getBoundingClientRect();''')
sub('''    const { rival } = this.game;
    return rival ? `The ${rival.name}` : null;''', '''    const { rival, island } = this.game;
    if (island) return "Nobody"; // so who plays is "You"
    return rival ? `The ${rival.name}` : null;''')
sub('''  writeWhose() {
''', '''  writeWhose() {
    if (this.game.island) return void (byId("whose").textContent = "Every tile that you lay carries your flag.");
''')
sub('''  ending() {
    return `${this.whyOver()}''', '''  ending() {
    if (this.game.island) return this.page.voyage.ending();
    return `${this.whyOver()}''')
sub('    byId("again").hidden = !over;', '    byId("again").hidden = !over;\n    byId("again").textContent = this.game.island ? "Play again" : "New game";')
sub('byId("pile").disabled = hand !== null || over || rivalsTurn || this.game.isLastRound;', 'byId("pile").disabled = hand !== null || over || rivalsTurn || this.game.isLastRound || (this.game.ship !== null && !this.game.pileFits);')
sub('''  get canUseShip() {''', '''  get pileFits() {
    return this.pile.has((card) => this.board.fitsSomewhere(card));
  }
  get canUseShip() {''')
sub('return this.hand !== null && this.pile.has(fitsNow);', 'return this.hand !== null && this.pileFits;')
sub('''// Shows the Persian fleet: behind the map''', read('voyage.js') + '''// Shows the Persian fleet: behind the map''')
sub('const SHIP_PICTURE = `', 'const SHIP_LOADED = `<path d="M-16,0Q-8,5 11,2L15,-5Q16,10 8,10H-9Q-15,9 -16,0z" fill="#c58f4e" stroke="#5a3325" stroke-width="1.200"/>`; // without a sail, for a tile on it\nconst SHIP_PICTURE = `')
sub('    this.armada = new Armada(this);\n', '    this.armada = new Armada(this);\n    this.voyage = new Voyage(this);\n')
sub('    this.armada.begin();\n', '    this.armada.begin();\n    this.voyage.begin();\n')
sub('    this.armada.draw();\n', '    this.armada.draw();\n    this.voyage.draw();\n')
sub('      this.page.signs.showAfterScene(this.reward);\n', '      this.page.signs.showAfterScene(this.reward);\n      this.page.voyage.draw();\n')
sub('''    this.readBattle();
  }''', '''    this.readBattle();
    this.readVoyage();
  }''')
sub('''  readStatue() {
    const { page } = this;''', '''  // The Odyssey: the way to the island, the ship, and once more.
  readVoyage() {
    const { voyage } = this.page;
    byId("odyssey").firstElementChild.innerHTML = `<svg viewBox="-19 -21 38 34" aria-hidden="true">${SHIP_PICTURE}</svg>`;
    byId("odyssey").onclick = () => voyage.askToLand(ISLANDS.labyrinth);
    byId("goAshore").onclick = () => this.landOn(voyage.island);
    byId("goBack").onclick = () => byId("shore").close();
    byId("sailAgain").onclick = () => this.landOn(this.page.game.island);
    byId("otherGame").onclick = () => this.endGame();
    byId("ship").onclick = () => this.useShip();
  }
  landOn(island) {
    if (byId("players").open) byId("players").close();
    this.page.start(Game.onIsland(island));
    this.page.sounds.play("start");
    byId("pile").focus();
  }
  useShip() {
    const { game } = this.page;
    this.play(() => game.useShip());
    this.page.sounds.play("take");
  }
  readStatue() {
    const { page } = this;''')
sub('''  async endGame() {
    byId("sure").close();''', '''  async endGame() {
    byId("sure").close();
    byId("home").close();''')
sub('    byId("again").onclick = () => this.leaveGame();', '    byId("again").onclick = () => (this.page.game.island ? this.landOn(this.page.game.island) : this.leaveGame());')
sub('document.querySelectorAll("#rivals button")', 'document.querySelectorAll("#rivals [data-rival]")')
sub('      R: () => this.turn(),\n', '      R: () => this.turn(),\n      s: () => !byId("ship").disabled && this.useShip(),\n')
