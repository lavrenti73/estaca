// ---------- Only in the mock-up: a few moments of the island, played by a simple player.
{
  const css = document.createElement("style");
  css.textContent = `#demo { position: fixed; z-index: 6; left: 0; bottom: 96px; width: 190px; padding: 6px 8px 8px; border-radius: 0 12px 12px 0; background: #fff8e2; color: #14233f; box-shadow: 0 4px 18px #0008; font-size: 13px; text-align: left; }
  #demo button { width: 100%; min-height: 32px; margin-top: 4px; padding: 2px 9px; border: 0; border-radius: 8px; background: #7a1f5c; color: #fff; font-weight: 600; font-size: 13px; text-align: left; }
  #demo #title { background: none; color: inherit; margin: 0; font-weight: 700; } #demo:not(.open) { width: auto; bottom: 42%; } #demo:not(.open) > :not(#title) { display: none; }`;
  document.head.append(css);
  const demo = document.createElement("div");
  demo.id = "demo";
  demo.innerHTML = `<button id="title">Mock-up</button><button data-demo="ship">1 A tile on the ship</button><button data-demo="out">2 The Minotaur is out</button><button data-demo="circe">3 Circe is coming</button><button data-demo="win">4 The end: we win</button><button data-demo="lose">5 The end: almost</button>`;
  document.querySelector("main").append(demo);
  demo.querySelector("#title").onclick = () => demo.classList.toggle("open");
  page.update.ask = () => {}; // no website
  // ---- the simple player
  const H = "H";
  const enders = [...Card.inEachTurn("HPPP"), ...Card.inEachTurn("HPHP")];
  const isTemple = (card) => card?.hasTemple;
  const worth = (g, card, row, column) => {
    const { board } = g;
    const { minotaur } = board;
    let value = 0;
    board.put(card, row, column, 1);
    if (card.edges.includes(H)) {
      const land = new Landscape(board, row, column, H);
      value += land.finished ? (minotaur.place ? -60 : 100) : -8 * (land.holes.size - 1);
    }
    for (const land of Landscape.open(board).filter((one) => one.land === H))
      for (const hole of land.holes.values()) if (!enders.some((one) => board.matches(one, hole.row, hole.column))) value -= 25;
    if (minotaur.place && isTemple(card) && !minotaur.circe) value += 40 - 3 * (Math.abs(row - minotaur.place.row) + Math.abs(column - minotaur.place.column));
    board.remove(row, column);
    return value;
  };
  const keeps = (card, g) => (!card ? 0 : isTemple(card) ? (!g.board.minotaur.place || g.board.minotaur.circe ? 34 : 0) : card.edges.includes(H) ? (g.board.minotaur.place ? 14 : 3) : 0);
  const options = (g, card, other) => Card.inEachTurn(card.edges).flatMap((one) => g.board.places(one).map(({ row, column }) => ({ row, column, turns: one.turns, value: worth(g, one, row, column) + keeps(other, g) + Math.random() })));
  const best = (list) => list.reduce((a, b) => (b.value > a.value ? b : a));
  const moveFor = (window.demoMove = (g) => {
    if (!g.ship && keeps(g.hand, g) > 5 && g.canUseShip) return { stows: true };
    const own = options(g, g.hand, g.ship);
    const swapped = g.ship ? options(g, g.ship, g.hand).map((one) => ({ ...one, swaps: true })) : [];
    return own.length + swapped.length === 0 ? null : best([...own, ...swapped]);
  });
  const step = (g) => {
    if (!g.hand) g.reveal();
    if (!g.hand) return false;
    const move = moveFor(g);
    if (!move) return false;
    if (move.stows || move.swaps) g.useShip();
    if (move.stows) return true;
    for (let i = 0; i < move.turns; i++) g.turn();
    g.place(move.row, move.column);
    return true;
  };
  // Games until one fits: "until" says where it stops, before its last step if "again".
  const find = (until, fits) => {
    for (let i = 0; i < 400; i++) {
      const g = Game.onIsland(ISLANDS.labyrinth);
      while (!until(g) && step(g));
      if (until(g) && fits(g)) return g;
    }
    throw new Error("no game found");
  };
  const before = (g) => !g.over && g.princessesSaved;
  window.demoTo = (kind) => {
    for (const id of ["shore", "home", "players"]) if (byId(id).open) byId(id).close();
    const stops = {
      ship: [(g) => g.ship && !g.hand && g.laid > 3, (g) => g.ship.hasTemple && !g.board.minotaur.place && before(g) === 0],
      out: [(g) => g.board.minotaur.story.isOut, (g) => before(g) === 0 && g.ship?.hasTemple && !g.board.minotaur.circe],
      circe: [(g) => g.board.minotaur.story.isMagic, (g) => before(g) === 0 && !g.board.minotaur.story.hasMet],
      win: [(g) => g.over, (g) => g.hasReachedGoal && g.kindsToCome.length >= 2],
      lose: [(g) => g.over, (g) => g.princessesSaved === 2],
    };
    const g = find(...stops[kind]);
    if (kind === "circe") for (const key of Object.keys(ADVICE)) if (key !== "walks") page.voyage.told.add(key);
    page.start(g);
    page.draw();
    page.view.showWholeMap(SMALLEST_CARD);
  };
  for (const button of demo.querySelectorAll("[data-demo]"))
    button.onclick = () => {
      demo.classList.remove("open");
      window.demoTo(button.dataset.demo);
    };
}
