// The Odyssey: what one sees only on an island. The plate of the goal above the map, one piece of advice when it is needed for the first time,
// the ship with the tile that waits on it, the picture before the start, and the one at the end.
const FACE_BOX = { princess: "-13 -25 26 26", beast: "-19 -27 38 38" };
const LAUREL = `<path d="M-4,17Q-19,8 -13,-13M4,17Q19,8 13,-13" fill="none" stroke="#5d7a2e" stroke-width="1.6"/>${[[-14, -10, -20], [-16, -2, -5], [-15, 6, 20], [-10, 13, 45]]
  .flatMap(([x, y, turn]) => [-1, 1].map((side) => `<ellipse cx="${-side * x}" cy="${y}" rx="3.200" ry="6.200" transform="rotate(${-side * turn} ${-side * x} ${y})" fill="#8fae3f" stroke="#47601f" stroke-width=".8"/>`)).join("")}`;
const LAURELS = [0, 2, 4]; // so many tiles must be left for the first, the second and the third laurel
const HOMECOMING = { waits: 2600 }; // milliseconds: first one sees what the last tile did
const ADVICE = {
  take: "Tap the pile to take a tile.",
  lay: "Tap your tile to turn it. Then tap a light square.",
  again: "Tap the same square again to lay your tile.",
  close: "Close the labyrinth all around. Then the Minotaur gets out!",
  keepTemple: "A temple works best when he is out. Tap the ship to keep it!",
  find: "Nobody can lay a tile next to him. Now find a temple!",
  temple: "Lay the temple now, not far from him. Circe comes out of it!",
  shipTemple: "Your temple waits on the ship. Tap the ship, and lay it now!",
  walks: "Circe walks 2 tiles in a turn, and he walks 1. She finds him soon.",
  keepLabyrinth: "Do not close a labyrinth now: a new Minotaur comes only when this one is saved.",
  next: "Saved! Now close the next labyrinth.",
};
class Voyage {
  constructor(page) {
    this.page = page;
    this.told = new Set(); // the advice that one has seen since the page was opened
    this.best = null; // the best voyage since then
    this.readTaps();
  }
  get game() {
    return this.page.game;
  }
  begin() {
    this.now = null;
    this.isAsked = false;
    this.isHome = false;
    for (const id of ["shore", "home"]) if (byId(id).open) byId(id).close();
    document.body.classList.toggle("island", this.game.island !== null);
    byId("goal").hidden = byId("advice").hidden = true;
    byId("islandRules").hidden = !this.game.island;
  }
  readTaps() {
    byId("goal").onclick = () => {
      this.isAsked = !this.isAsked;
      this.advise();
    };
    byId("lookBackHome").onclick = () => byId("home").close();
  }
  draw() {
    const { game } = this;
    if (!game.island) return;
    this.drawGoal();
    this.drawShip();
    this.advise();
    if (game.over && !this.isHome) this.comeHome();
  }
  // ---- The goal: a face for every princess, and how many tiles can still help.
  static face(isSaved) {
    return `<svg class="${isSaved ? "saved" : "lost"}" viewBox="${FACE_BOX.princess}" aria-hidden="true">${PRINCESS}</svg>`;
  }
  faces() {
    return times(this.game.island.princesses, (i) => Voyage.face(i < this.game.princessesSaved)).join("");
  }
  toCome(helps) {
    return this.game.kindsToCome.filter((edges) => helps(new Card(edges))).length;
  }
  drawGoal() {
    const { game } = this;
    const { painter } = this.page;
    const left = (picture, helps, name) => `<span class="left" aria-label="${this.toCome(helps)} ${name} to come"><svg viewBox="0 0 100 100" aria-hidden="true">${picture}</svg>${this.toCome(helps)}</span>`;
    const half = painter.cardPicture(new Card("HPPP"));
    const maze = `<g transform="translate(0,50)">${half}</g><g transform="translate(100,50) rotate(180)">${half}</g>`; // two tiles that close one
    const isOut = game.board.minotaur.place !== null;
    byId("goal").hidden = false;
    byId("goal").classList.toggle("out", isOut);
    byId("goal").setAttribute("aria-label", `${game.princessesSaved} of ${game.island.princesses} princesses are saved. What next?`);
    byId("goal").innerHTML = `${this.faces()}<i></i>${left(maze, ({ edges }) => edges.includes(LABYRINTH), "labyrinth tiles")}${left(painter.cardPicture(new Card(Voyage.templeTile(game.island))), (card) => card.hasTemple, "temples")}`;
  }
  static templeTile({ pile }) {
    return Object.keys(pile).find((edges) => new Card(edges).hasTemple);
  }
  drawShip() {
    const { ship, canUseShip, hand } = this.game;
    const button = byId("ship");
    const deck = ship ? `<svg class="load" viewBox="0 0 100 100">${this.page.painter.cardPicture(ship)}</svg>` : "";
    button.innerHTML = `${deck}<svg class="hull" viewBox="-19 -21 38 34" aria-hidden="true">${ship ? SHIP_LOADED : SHIP_PICTURE}</svg>`;
    button.disabled = !canUseShip;
    button.classList.toggle("full", ship !== null);
    button.setAttribute("aria-label", !ship ? "Put your tile on the ship, and take the next one" : hand ? "Change your tile for the one on the ship" : "Take the tile from the ship");
  }
  // ---- One piece of advice at a time, each only once. A tap on the goal shows it again.
  adviceNow() {
    const { hand, ship, chosen, laid, board, princessesSaved, canUseShip } = this.game;
    const { place, circe } = board.minotaur;
    const isLabyrinth = hand?.edges.includes(LABYRINTH);
    if (laid === 0) return !hand ? "take" : chosen ? "again" : "lay";
    if (place && !circe) return hand?.hasTemple ? "temple" : ship?.hasTemple ? "shipTemple" : "find";
    if (circe) return isLabyrinth ? "keepLabyrinth" : "walks";
    if (hand?.hasTemple && !ship && canUseShip) return "keepTemple";
    return princessesSaved > 0 ? "next" : "close";
  }
  advise() {
    const { game } = this;
    const box = byId("advice");
    const key = game.over ? null : this.adviceNow();
    if (key !== this.now) {
      if (this.now && !this.page.showsScene) this.told.add(this.now);
      this.now = key;
      this.isAsked = false;
    }
    const isShown = key !== null && !this.page.showsScene && (this.isAsked || !this.told.has(key)); // a scene has words of its own
    box.hidden = !isShown;
    if (isShown && box.textContent !== ADVICE[key]) box.textContent = ADVICE[key];
    byId("ship").classList.toggle("helps", isShown && ["keepTemple", "shipTemple"].includes(key) && game.canUseShip);
  }
  // ---- Before the start: what one does here, in three pictures.
  landing() {
    const { island } = this;
    const { painter } = this.page;
    const tiles = Object.values(island.pile).reduce((sum, count) => sum + count);
    const step = (picture, text) => `<li>${picture}<span>${text}</span></li>`;
    const tile = (edges) => `<svg viewBox="0 0 100 100" aria-hidden="true">${painter.cardPicture(new Card(edges))}</svg>`;
    const one = (viewBox, picture) => `<svg viewBox="${viewBox}" aria-hidden="true">${picture}</svg>`;
    byId("shore").querySelector("div").innerHTML = `<p class="odyssey">The Odyssey</p><h2>The Labyrinth</h2>
      <div class="faces">${times(island.princesses, () => Voyage.face(true)).join("")}</div>
      <p class="aim"><b>Save ${island.princesses} princesses</b> before the <b>${tiles} tiles</b> are gone.</p>
      <ol>${step(one("-24 -34 48 58", MINOTAUR), "Close a <b>labyrinth</b>. The <b>Minotaur</b> gets out!")}
      ${step(tile(Voyage.templeTile(island)), "Lay a <b>temple</b>. <b>Circe</b> finds him, and he becomes a <b>princess</b>.")}
      ${step(one("-19 -21 38 34", SHIP_PICTURE), "<b>One tile</b> can wait on your <b>ship</b>.")}</ol>`;
  }
  askToLand(island) {
    this.island = island;
    this.landing();
    byId("shore").showModal();
  }
  // ---- The end.
  get laurels() {
    const { game } = this;
    return game.hasReachedGoal ? LAURELS.filter((least) => game.kindsToCome.length >= least).length : 0;
  }
  // Why it was not enough: the next thing that was missing.
  whatWasMissing() {
    const { place, circe } = this.game.board.minotaur;
    if (circe) return "Circe was already on her way to the Minotaur.";
    if (place) return "The Minotaur was out, but no temple came in time.";
    const holes = Landscape.open(this.game.board).filter(({ land }) => land === LABYRINTH).map((land) => land.holes.size);
    if (holes.length === 0) return "You needed one more labyrinth.";
    const least = Math.min(...holes);
    return `The next labyrinth had only <b>${least} ${least === 1 ? "gap" : "gaps"}</b> left.`;
  }
  async comeHome() {
    this.isHome = true;
    if (!(await this.page.armada.whenCalm(this.page.moving ? HOMECOMING.waits : 0))) return;
    const { game, laurels } = this;
    const { princesses } = game.island;
    const saved = game.princessesSaved;
    const left = game.hasReachedGoal ? game.kindsToCome.length : 0;
    const isBest = this.best !== null && saved * 100 + left > this.best.saved * 100 + this.best.left;
    const before = this.best;
    if (!before || isBest) this.best = { saved, left };
    const title = game.hasReachedGoal ? ["", "Just in time!", "Well done, Odysseus!", "What a hero!"][laurels] : ["Nobody is saved yet", "One is saved", "So close!"][saved] ?? "So close!";
    const tiles = (count) => `${count} ${count === 1 ? "tile" : "tiles"} left`;
    const told = game.hasReachedGoal
      ? `<div class="laurels" aria-label="${laurels} of 3 laurels">${LAURELS.map((least, i) => `<svg class="${i < laurels ? "" : "none"}" viewBox="-21 -21 42 42" aria-hidden="true">${LAUREL}</svg>`).join("")}</div>
        <p>All ${princesses} princesses are saved, ${left === 0 ? "with your <b>last tile</b>" : `with <b>${tiles(left)}</b>`}.${laurels < 3 ? ` Next laurel: <b>${LAURELS[laurels]} tiles</b> left.` : ""}</p>`
      : `<p><b>${saved} of ${princesses}</b> princesses are saved, and the tiles are gone.</p><p>${this.whatWasMissing()}</p>`;
    const record = isBest ? `<p class="best">Your best voyage so far!</p>` : before ? `<p class="best">Your best: ${before.saved} saved${before.saved === princesses ? `, ${tiles(before.left)}` : ""}</p>` : "";
    byId("home").querySelector("div").innerHTML = `<h2>${title}</h2><div class="faces">${this.faces()}</div>${told}${record}`;
    byId("home").showModal();
    byId("sailAgain").focus();
  }
  ending() {
    const { princessesSaved, island, hasReachedGoal } = this.game;
    return hasReachedGoal ? `All ${island.princesses} princesses are saved!` : `${princessesSaved} of ${island.princesses} princesses are saved.`;
  }
}

