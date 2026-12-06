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

/* ---------- Automatic defense ----------
   Offense plays in plays.js have no defenders (the 2D diagram only marks the zone with Xs).
   The 3D view needs ten bodies, so the defense is GENERATED here from simple rules and reacts
   to the ball and the offense as the play runs:
     'zone' (plays with zone:true): a 2-3. Everyone shifts toward the ball; the top guard on the
            ball side takes a wing ball, the bottom forward takes a corner ball, the middle man
            takes the high post and the lane.
     'man'  (every other offense play): each X guards the same-numbered player, 3 ft off the
            ball, sagging toward the rim and the ball when his man doesn't have it.
   It is a teaching backdrop, not a scouting report. To turn it off for a play, set
   autoDefense:false on it in plays.js; to script a defense by hand, add real 'def' players. */
const FPS = 30;
const COURT = {
  half: { rim: [250, 417], min: [8, 8], max: [492, 460] },
  full: { rim: [52.5, 250], min: [8, 8], max: [932, 492] },     // the offense attacks the LEFT basket
};
const ZONE_HOME = [[190, 240], [310, 240], [150, 385], [250, 375], [350, 385]];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function toward(from, to, d) { const dx = to[0] - from[0], dy = to[1] - from[1], n = Math.hypot(dx, dy) || 1; return [from[0] + dx / n * d, from[1] + dy / n * d]; }

function zoneTargets(B, rim) {
  const side = B[0] < 250 ? -1 : 1, s = clamp((B[0] - 250) * 0.3, -45, 45);
  const t = ZONE_HOME.map(h => [h[0] + s, h[1]]);
  const onBall = toward(B, rim, 30);
  const strong = side < 0 ? 0 : 1, weak = 1 - strong, low = side < 0 ? 2 : 4, lowWeak = side < 0 ? 4 : 2;
  t[low] = [ZONE_HOME[low][0] + s * 0.3, ZONE_HOME[low][1]];           // ball-side forward holds the block
  if (Math.abs(B[0] - 250) < 70 && B[1] > 255) {                         // high post or lane: the middle man
    t[3] = onBall; t[0] = [205, 262]; t[1] = [295, 262];
  } else if (B[1] < 335) {                                               // top or wing: the ball-side guard
    t[strong] = onBall; t[weak] = [250 + s * 0.4, 262];
  } else {                                                               // corner: the ball-side forward
    t[low] = onBall; t[strong] = [250 + side * 65, 300]; t[weak] = [250, 270];
    t[3] = [250 + side * 60, 392]; t[lowWeak] = [250 - side * 15, 385];
  }
  return t;
}
function manTarget(M, B, rim, hasBall) {
  if (hasBall) return toward(M, rim, 32);
  let g = [M[0] + (rim[0] - M[0]) * 0.22 + (B[0] - M[0]) * 0.12, M[1] + (rim[1] - M[1]) * 0.22 + (B[1] - M[1]) * 0.12];
  if (Math.hypot(g[0] - M[0], g[1] - M[1]) < 35) g = toward(M, rim, 35);
  return g;
}

export function compile(play) {
  const ids = Object.keys(play.players);
  const tracks = {}; for (const id of ids) tracks[id] = [];   // movement segments, in time order
  const passes = [];                                          // ball flights, in time order
  const moves = [];                                           // every move, with absolute times: for arrows and captions
  const steps = [];
  const pos = {}; for (const id of ids) pos[id] = play.players[id].at.slice();
  let t0 = 0;
  for (const s of play.steps) {
    const busy = s.moves.length ? Math.max(...s.moves.map(m => m.t + m.dur)) : EMPTY_STEP;
    const t1 = t0 + LEAD + busy + HOLD;
    for (const m of s.moves) {
      const a = t0 + LEAD + m.t, b = a + m.dur;
      if (m.act === 'pass' || m.act === 'handoff') { passes.push({ t0: a, t1: b, from: m.who, to: m.to, act: m.act }); moves.push({ step: steps.length, show: t0, t0: a, t1: b, who: m.who, to: m.to, act: m.act }); }
      else {
        // a screener holds the screen until the step ends
        tracks[m.who].push({ t0: a, t1: b, pts: [pos[m.who].slice(), ...m.path], act: m.act, holdUntil: m.act === 'screen' ? t1 : b });
        moves.push({ step: steps.length, show: t0, t0: a, t1: b, who: m.who, act: m.act, pts: [pos[m.who].slice(), ...m.path] });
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

  /** The scripted players and the ball at time T. */
  function scripted(T) {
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
    return { players, ball };
  }

  /* Who is on the floor: the play's own players, plus generated defenders X1..X5. */
  const roster = {}; for (const id of ids) roster[id] = { team: play.players[id].team, us: !isNaN(id), label: isNaN(id) ? 'O' : id, auto: false };
  const mode = play.autoDefense === false ? null : play.type === 'offense' ? (play.zone ? 'zone' : 'man') : null;
  const autoIds = mode ? ['X1', 'X2', 'X3', 'X4', 'X5'] : [];
  for (const id of autoIds) roster[id] = { team: 'def', us: false, label: 'X', auto: true };
  const court = COURT[play.court] || COURT.half;

  /* Run the defense forward once at 30 steps a second and remember every frame, so any
     moment can be looked up (and scrubbing gives the same answer every time). */
  const frames = [];
  if (mode) {
    const offIds = ['1', '2', '3', '4', '5'].filter(id => ids.includes(id));
    const targets = (sc) => {
      const B = [sc.ball.x, sc.ball.y];
      const t = mode === 'zone' ? zoneTargets(B, court.rim)
        : offIds.map(id => manTarget([sc.players[id].x, sc.players[id].y], B, court.rim, sc.ball.holder === id));
      return t.map(p => [clamp(p[0], court.min[0], court.max[0]), clamp(p[1], court.min[1], court.max[1])]);
    };
    const MAX = (mode === 'zone' ? 95 : 150) / FPS;                    // court units per frame: ~9.5 and 15 ft/s
    let pos = targets(scripted(0));
    const n = Math.ceil(duration * FPS) + 1;
    for (let f = 0; f <= n; f++) {
      const sc = scripted(Math.min(duration, f / FPS)), want = targets(sc);
      const prev = pos.map(p => p.slice());
      pos = pos.map((p, i) => {
        const d = Math.hypot(want[i][0] - p[0], want[i][1] - p[1]);
        return d < 0.01 ? p : toward(p, want[i], Math.min(d, MAX, d * 0.22 + 0.4));   // ease in to the spot
      });
      // nobody stands inside anybody: push a defender off anyone closer than 2.2 ft
      for (let k = 0; k < 2; k++) pos.forEach((p, i) => {
        const others = [...Object.values(sc.players).map(q => [q.x, q.y]), ...pos.filter((_, j) => j !== i)];
        for (const o of others) { const d = Math.hypot(p[0] - o[0], p[1] - o[1]); if (d < 22) { const out = d > 0.01 ? toward(o, p, 22) : [o[0] + 22, o[1]]; p[0] = out[0]; p[1] = out[1]; } }
      });
      frames.push(pos.map((p, i) => ({ x: p[0], y: p[1], sp: Math.hypot(p[0] - prev[i][0], p[1] - prev[i][1]) * FPS })));
    }
  }
  function auto(i, T) {
    const f = T * FPS, a = frames[Math.min(frames.length - 1, Math.floor(f))], b = frames[Math.min(frames.length - 1, Math.floor(f) + 1)], u = f - Math.floor(f);
    const moving = a[i].sp > 12;                                       // faster than ~1 ft/s
    return { x: lerp(a[i].x, b[i].x, u), y: lerp(a[i].y, b[i].y, u), act: moving ? (a[i].sp > 60 ? 'closeout' : 'slide') : 'stand', moving, dir: null };
  }

  /** Everything at time T (seconds at 1x). */
  function sample(T) {
    T = Math.max(0, Math.min(duration, T));
    const { players, ball } = scripted(T);
    autoIds.forEach((id, i) => { players[id] = auto(i, T); });
    let step = steps.findIndex(s => T < s.t1); if (step < 0) step = steps.length - 1;
    return { T, step, players, ball };
  }

  return { duration, steps, sample, moves, ids: [...ids, ...autoIds], roster, rim: court.rim, court: play.court === 'full' ? 'full' : 'half' };
}
