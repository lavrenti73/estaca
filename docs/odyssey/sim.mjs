// The island with the real rules. node sim.mjs who n [pile changes as JSON]
import { loadRules } from "./tests/load.mjs"; import vm from "node:vm";
const R = loadRules(); const { Game, Card, Landscape, Pile } = R; const ISLAND = JSON.parse(vm.runInContext("JSON.stringify(ISLANDS.labyrinth)", R)); const G = 3;
const [who, n, extra] = process.argv.slice(2); const change = JSON.parse(extra || "{}"); if (change.start) { ISLAND.start = change.start; delete change.start; } Object.assign(ISLAND.pile, change);
const L = "H", sh = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const saved = (g) => g.princessesSaved, isT = (e) => new Card(e).hasTemple, near = (b, m) => { const o = []; for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) { const p = b.at(m.row + r, m.column + c); if (p) o.push(p); } return o; };
const enders = [...Card.inEachTurn("HPPP"), ...Card.inEachTurn("HPHP")];
const canFill = (b, h) => enders.some((c) => b.matches(c, h.row, h.column)), dist = (a, b) => Math.abs(a.row - b.row) + Math.abs(a.column - b.column);
function worth(g, m) { const { board } = g, { minotaur } = board; let v = 0; board.put(m.card, m.row, m.column, 1);
  const labs = []; for (const p of near(board, m)) if (p.card.edges.includes(L) && !labs.some((l) => l.cards.has(p))) { const parts = p.card.partsOf(L); for (const part of parts) labs.push(new Landscape(board, p.row, p.column, L, part)); }
  if (m.edges.includes(L)) { const own = new Landscape(board, m.row, m.column, L); if (own.finished) v += minotaur.place ? -60 : 100; else v -= 8 * (own.holes.size - 1); }
  for (const l of labs) if (!l.finished) for (const h of l.holes.values()) if (!canFill(board, h)) v -= 25;
  if (minotaur.place && isT(m.edges) && !minotaur.circe) v += 40 - 3 * dist(m, minotaur.place);
  board.remove(m.row, m.column); return v; }
const keep = (e, g) => { const { place, circe } = g.board.minotaur; if (!e) return 0; if (isT(e)) return !place || circe ? 34 : 0; if (e.includes(L)) return place ? 14 : 3; return 0; };
const movesOf = (g, card) => Card.inEachTurn(card.edges).flatMap((c) => g.board.places(c).map(({ row, column }) => ({ edges: c.edges, turns: c.turns, row, column, card: c })));
function options(g, noise, noShip) { const o = movesOf(g, g.hand).map((m) => ({ m, v: worth(g, m) + keep(g.ship?.edges, g) + noise * Math.random() })); if (noShip) return o;
  if (g.ship) for (const m of movesOf(g, g.ship)) o.push({ m, swap: true, v: worth(g, m) + keep(g.hand.edges, g) + noise * Math.random() });
  else if (g.canUseShip && keep(g.hand.edges, g) > 5) o.push({ stow: true, v: keep(g.hand.edges, g) + 3 + noise * Math.random() }); return o; }
const best = (o) => o.reduce((a, b) => (b.v > a.v ? b : a));
const forgets = (g) => best(options(g, 6, true)), sensible = (g) => best(options(g, 6));
function doIt(g, o) { if (o.stow || o.swap) g.useShip(); if (o.stow) return; for (let i = 0; i < o.m.turns; i++) g.turn(); g.place(o.m.row, o.m.column); }
function whole(g, choose, log) { while (!g.over) { if (!g.hand) g.reveal(); if (!g.hand) break; if (movesOf(g, g.hand).length === 0) { g.useShip(); if (movesOf(g, g.hand).length === 0) break; } doIt(g, choose(g)); if (log && saved(g) > log.length) log.push(g.laid); } return g; }
function copy(g, cards) { const c = Game.onIsland({ start: "HRPR", days: 1, princesses: G, pile: {} }); c.pile.cards = [...cards]; c.board = g.board.copy(); c.ship = g.ship?.copy() ?? null; c.hand = g.hand?.copy() ?? null; return c; }
const planner = (tries, top, seer) => (g) => { const all = options(g, 4).sort((a, b) => b.v - a.v), c = all.slice(0, top), stow = all.find((x) => x.stow); if (stow && !c.includes(stow)) c.push(stow); if (c.length === 1) return c[0]; let win, bv = -1; const orders = Array.from({ length: tries }, () => (seer ? g.pile.cards : sh([...g.pile.cards])));
  for (const o of c) { let s = 0; for (const q of orders) { const k = copy(g, q); doIt(k, o); whole(k, sensible); const r = saved(k) + (saved(k) >= G ? 1 + 0.02 * k.pile.left : 0); s = seer ? Math.max(s, r) : s + r; } if (s > bv) { bv = s; win = o; } } return win; };
const choose = { careless: forgets, sensible, planner: planner(6, 6), seer: planner(8, 10, true) }[who];
const count = [0, 0, 0, 0], first = [], left = []; for (let i = 0; i < +n; i++) { const g = Game.onIsland(ISLAND), log = []; whole(g, choose, log); count[saved(g)]++; if (log[0]) first.push(log[0]); if (saved(g) === G) left.push(g.pile.left + (g.ship ? 1 : 0)); }
const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
console.log((extra || "as built").padEnd(30), who.padEnd(9), "saved 0/1/2/3:", count.map((x) => Math.round((100 * x) / n)).join(" / ").padEnd(18), "first princess at tile", mid(first), "left at a win", mid(left), "games", n);
