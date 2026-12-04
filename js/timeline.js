/* Turns a play (plays.js) into something you can ask "where is everyone at second T?".
   Pure maths, no drawing: the 3D view reads it, and it can be tested on its own.
   Everything stays in court units (10 = 1 ft); the view converts to feet. */

// Mirrors the 2D view's rhythm: a beat before the moves start, and a pause after them.
export const LEAD = 0.35, HOLD = 0.7, EMPTY_STEP = 0.9;

const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;

/** Point at fraction u (0..1) along a polyline [[x,y],...], by distance. */
function along(pts, u) {
  if (pts.length === 1) return pts[0];
  const lens = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
  if (!total) return pts[0];
  let want = u * total;
  for (let i = 0; i < lens.length; i++) {
    if (want <= lens[i] || i === lens.length - 1) { const f = lens[i] ? Math.min(1, want / lens[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }
    want -= lens[i];
  }
}

export function compile(play) {
  const ids = Object.keys(play.players);
  const tracks = {}; for (const id of ids) tracks[id] = [];   // movement segments, in time order
  const passes = [];                                          // ball flights, in time order
  const steps = [];
  const pos = {}; for (const id of ids) pos[id] = play.players[id].at.slice();
  let t0 = 0;
  for (const s of play.steps) {
    const busy = s.moves.length ? Math.max(...s.moves.map(m => m.t + m.dur)) : EMPTY_STEP;
    const t1 = t0 + LEAD + busy + HOLD;
    for (const m of s.moves) {
      const a = t0 + LEAD + m.t, b = a + m.dur;
      if (m.act === 'pass' || m.act === 'handoff') passes.push({ t0: a, t1: b, from: m.who, to: m.to, act: m.act });
      else {
        // a screener holds the screen until the step ends
        tracks[m.who].push({ t0: a, t1: b, pts: [pos[m.who].slice(), ...m.path], act: m.act, holdUntil: m.act === 'screen' ? t1 : b });
        pos[m.who] = m.path[m.path.length - 1].slice();
      }
    }
    steps.push({ t0, t1 });
    t0 = t1;
  }
  passes.sort((a, b) => a.t0 - b.t0);
  const duration = t0;

  function player(id, T) {
    const segs = tracks[id]; let at = play.players[id].at, act = 'stand', moving = false, dir = null;
    for (const g of segs) {
      if (T < g.t0) break;
      if (T < g.t1) {
        const u = (T - g.t0) / (g.t1 - g.t0);
        at = along(g.pts, ease(u));
        const ahead = along(g.pts, ease(Math.min(1, u + 0.02)));
        if (ahead[0] !== at[0] || ahead[1] !== at[1]) dir = [ahead[0] - at[0], ahead[1] - at[1]];
        act = g.act; moving = true;
      } else {
        const n = g.pts.length; at = g.pts[n - 1];
        // still holding (a set screen): keep the way he arrived, so he faces the man he screens
        if (T < g.holdUntil) { act = g.act; dir = [g.pts[n - 1][0] - g.pts[n - 2][0], g.pts[n - 1][1] - g.pts[n - 2][1]]; } else { act = 'stand'; dir = null; }
      }
    }
    return { x: at[0], y: at[1], act, moving, dir };
  }

  /** Everything at time T (seconds at 1x). */
  function sample(T) {
    T = Math.max(0, Math.min(duration, T));
    const players = {}; for (const id of ids) players[id] = player(id, T);
    let holder = play.ball, flight = null;
    for (const p of passes) {
      if (T < p.t0) break;
      if (T < p.t1) { flight = p; break; }
      holder = p.to;
    }
    let ball;
    if (flight) {
      const u = (T - flight.t0) / (flight.t1 - flight.t0), a = players[flight.from], b = players[flight.to];
      ball = { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), u, holder: null, from: flight.from, to: flight.to, act: flight.act };
    } else ball = { x: players[holder].x, y: players[holder].y, u: 0, holder, act: players[holder].act === 'dribble' ? 'dribble' : 'held' };
    let step = steps.findIndex(s => T < s.t1); if (step < 0) step = steps.length - 1;
    return { T, step, players, ball };
  }

  return { duration, steps, sample, ids };
}
