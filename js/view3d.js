/* JV Playbook: the 3D view. Loaded only when someone taps 3D.
   Three.js comes from a CDN (no build step). Both imports must use the same "+esm"
   address so OrbitControls shares one copy of Three with us.

   World: feet, y up. Each court maps the 2D diagram straight onto the floor, so the
   picture matches it: on the half court the baseline is z=0 and half court is z=-47
   (basket at the bottom); the full court is centred, 94 ft along x.

   STEP 3 (real characters): everything that draws a person is inside the Player class.
   Swap buildBody() for a loaded GLB, and drive an AnimationMixer from setAction()/update().
   Nothing outside the class knows what a player looks like. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js/+esm';
import { compile } from './timeline.js';

const FT = 10;                                    // court units per foot
const RIM_Y = 10, RIM_IN = 5.25;                  // regulation: 10 ft high, centre 5 ft 3 in in from the baseline
const COLORS = { us: 0xf4efe6, them: 0xd5232b, you: 0xffb400, ink: 0x1c2a3d, ball: 0xf58220 };

/* ---------- Court ---------- */
/* The floor is one flat plane with the lines painted on a canvas: the same shapes as
   the 2D diagram (high-school lines: 12 ft lane, 19 ft 9 in arc), so it costs nothing to draw. */
const LINE = '#5a3b1c', PAINT = '#d9b676';
function boards(g, w, h, along) {                 // floorboards, running the length of the court
  g.fillStyle = '#e9cf9f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < (along === 'x' ? h : w); i += 10) {
    g.fillStyle = `rgba(120,80,30,${0.03 + ((i * 7) % 5) * 0.012})`; along === 'x' ? g.fillRect(0, i, w, 10) : g.fillRect(i, 0, 10, h);
    g.fillStyle = 'rgba(90,59,28,.10)'; along === 'x' ? g.fillRect(0, i, w, .5) : g.fillRect(i, 0, .5, h);
  }
}
function texture(renderer, w, h, S, draw) {
  const c = document.createElement('canvas'); c.width = w * S; c.height = h * S;
  const g = c.getContext('2d'); g.scale(S, S); draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const A3 = Math.atan2(195, 31.3);                 // where the 3-point arc meets its straight corner lines
function halfTexture(renderer) {
  return texture(renderer, 500, 470, 3, (g) => {
    boards(g, 500, 470, 'y');
    g.strokeStyle = LINE; g.lineWidth = 2.5;
    g.fillStyle = PAINT; g.fillRect(190, 280, 120, 190); g.strokeRect(190, 280, 120, 190);        // lane
    g.beginPath(); g.arc(250, 280, 60, 0, Math.PI * 2); g.stroke();                                // free-throw circle
    g.beginPath(); g.moveTo(55, 470); g.arc(250, 417, 197.5, -Math.PI / 2 - A3, -Math.PI / 2 + A3); g.lineTo(445, 470); g.stroke(); // 3-point line
    g.beginPath(); g.arc(250, 0, 60, 0, Math.PI); g.stroke();                                      // centre circle (half)
    g.lineWidth = 4; g.strokeRect(1.5, 1.5, 497, 467);                                             // boundary
  });
}
function fullTexture(renderer) {
  return texture(renderer, 940, 500, 2, (g) => {
    boards(g, 940, 500, 'x');
    g.strokeStyle = LINE; g.lineWidth = 2.5; g.fillStyle = PAINT;
    g.fillRect(0, 190, 190, 120); g.strokeRect(0, 190, 190, 120); g.fillRect(750, 190, 190, 120); g.strokeRect(750, 190, 190, 120);
    for (const x of [190, 470, 750]) { g.beginPath(); g.arc(x, 250, 60, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(0, 55); g.arc(52.5, 250, 197.5, -A3, A3); g.lineTo(0, 445); g.stroke();
    g.beginPath(); g.moveTo(940, 445); g.arc(887.5, 250, 197.5, Math.PI - A3, Math.PI + A3); g.lineTo(940, 55); g.stroke();
    g.beginPath(); g.moveTo(470, 0); g.lineTo(470, 500); g.stroke();
    g.lineWidth = 4; g.strokeRect(1.5, 1.5, 937, 497);
  });
}
/* A basket, built standing on a baseline at z=0 with the court toward -z. */
function makeHoop() {
  const hoop = new THREE.Group();
  const navy = new THREE.MeshLambertMaterial({ color: 0x1c2a3d });
  const board = new THREE.Mesh(new THREE.BoxGeometry(6, 3.5, 0.15), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  board.position.set(0, 11.25, -4); hoop.add(board);                                  // 6 x 3.5 ft, face 4 ft from the baseline
  const sq = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2, 1.5)), new THREE.LineBasicMaterial({ color: 0xd5232b }));
  sq.position.set(0, 10.75, -4.09); hoop.add(sq);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(6, 3.5)), new THREE.LineBasicMaterial({ color: 0xffffff }));
  edge.position.set(0, 11.25, -4.09); hoop.add(edge);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 6, 24), new THREE.MeshLambertMaterial({ color: COLORS.ball }));
  rim.rotation.x = Math.PI / 2; rim.position.set(0, RIM_Y, -RIM_IN); hoop.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.45, 1.3, 12, 3, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.7 }));
  net.position.set(0, RIM_Y - 0.65, -RIM_IN); hoop.add(net);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 4.6), navy); arm.position.set(0, 10.6, -1.75); hoop.add(arm);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11, 0.7), navy); pole.position.set(0, 5.5, 0.9); hoop.add(pole);
  const base = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 3.4), navy); base.position.set(0, 1.2, 2.2); hoop.add(base);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.25, 3.42), new THREE.MeshLambertMaterial({ color: 0xffb400 })); pad.position.set(0, 2.45, 2.2); hoop.add(pad);
  return hoop;
}
/* The two courts. wx / wz turn court units into world feet; rim is where the offense scores.
   cams: [position], [look at]. */
const COURTS = {
  half: {
    wx: (x) => (x - 250) / FT, wz: (y) => (y - 470) / FT, rim: [0, -RIM_IN], labels: 1, dist: [18, 95],
    build(renderer) {
      const g = new THREE.Group();
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 47), new THREE.MeshLambertMaterial({ map: halfTexture(renderer) }));
      floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -23.5); g.add(floor); g.add(makeHoop());
      return g;
    },
    cams: {
      Broadcast: [[52, 30, -36], [0, 0, -20]],         // elevated, from the sideline
      Corner: [[36, 15, -56], [-2, 2, -17]],           // low, from the half-court corner
      Behind: [[0, 26, -74], [0, 2, -18]],             // behind the offense, straight at the hoop
      Above: [[0, 80, -23.4], [0, 0, -23.5]],          // the 2D diagram's view
    },
  },
  full: {
    wx: (x) => (x - 470) / FT, wz: (y) => (y - 250) / FT, rim: [-47 + RIM_IN, 0], labels: 1.7, dist: [25, 190],
    build(renderer) {
      const g = new THREE.Group();
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(94, 50), new THREE.MeshLambertMaterial({ map: fullTexture(renderer) }));
      floor.rotation.x = -Math.PI / 2; g.add(floor);
      const left = makeHoop(); left.position.x = -47; left.rotation.y = -Math.PI / 2; g.add(left);
      const right = makeHoop(); right.position.x = 47; right.rotation.y = Math.PI / 2; g.add(right);
      return g;
    },
    cams: {
      Broadcast: [[0, 68, 76], [0, 0, 5]],             // elevated, from the sideline at half court
      Corner: [[78, 30, 58], [-6, 0, 0]],              // from the corner where we inbound / press
      Behind: [[112, 34, 0], [0, 0, 0]],               // from behind the right basket, down the floor
      Above: [[0, 108, 0.1], [0, 0, 0]],               // the 2D diagram's view
    },
  },
};

/* ---------- Labels ---------- */
function labelSprite(text, bg, fg) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fillStyle = bg; g.fill();
  g.lineWidth = 8; g.strokeStyle = fg; g.stroke();
  g.fillStyle = fg; g.font = '800 76px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.renderOrder = 10; return s;
}
/** A small word tag that always faces the camera, e.g. SCREEN. */
function tagSprite(text) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#ffb400'; g.beginPath(); g.roundRect(4, 4, 312, 88, 22); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#2a1a00'; g.stroke();
  g.fillStyle = '#2a1a00'; g.font = '800 58px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 160, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(5.6, 1.68, 1); s.renderOrder = 11; return s;
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

/* ---------- Arrows painted on the floor ----------
   pts: [[x,z],...] in world feet. Returns one flat mesh: a ribbon along the path (dashed for a
   pass), ending in an arrowhead, or in a crossbar for a screen (the T from the 2D diagram). */
function floorArrow(pts, { width, color, dash = false, end = 'arrow', trimStart = 1.3, trimEnd = 1.6 }) {
  // trim both ends so the arrow doesn't hide under the players
  const P = pts.map(p => p.slice()); const cut = (a, b, d) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]); return n <= d ? null : [a[0] + (b[0] - a[0]) / n * d, a[1] + (b[1] - a[1]) / n * d]; };
  const s = cut(P[0], P[1], trimStart), e = cut(P[P.length - 1], P[P.length - 2], trimEnd + (end === 'arrow' ? width * 2.2 : 0));
  if (!s || !e) return null; P[0] = s; P[P.length - 1] = e;
  let total = 0; for (let i = 1; i < P.length; i++) total += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  if (total < 1) return null;
  const v = [], quad = (a, b, w) => { const dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1, nx = -dz / n * w / 2, nz = dx / n * w / 2; v.push(a[0] + nx, 0, a[1] + nz, a[0] - nx, 0, a[1] - nz, b[0] + nx, 0, b[1] + nz, b[0] + nx, 0, b[1] + nz, a[0] - nx, 0, a[1] - nz, b[0] - nx, 0, b[1] - nz); };
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!dash) { quad(a, b, width); continue; }
    for (let d = 0; d < n; d += 2.1) { const f = d / n, g = Math.min(1, (d + 1.2) / n); quad([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], width); }
  }
  const a = P[P.length - 2], b = P[P.length - 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / n, uz = (b[1] - a[1]) / n;
  if (end === 'arrow') { const w = width * 1.7, L = width * 3; v.push(b[0] - uz * w, 0, b[1] + ux * w, b[0] + uz * w, 0, b[1] - ux * w, b[0] + ux * L, 0, b[1] + uz * L); }
  else quad([b[0] - uz * width * 3.2, b[1] + ux * width * 3.2], [b[0] + uz * width * 3.2, b[1] - ux * width * 3.2], width * 1.3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  m.position.y = 0.06; return m;
}
/* The words for a move, for the caption strip. Only the moments worth calling out. */
function callout(m) {
  const ours = (id) => !isNaN(id);
  if (m.act === 'pass' && ours(m.who) && ours(m.to)) return `${m.who} passes to ${m.to}`;
  if (m.act === 'handoff') return `${m.who} hands off to ${m.to}`;
  if (m.act === 'screen') return `${m.who} sets the screen`;
  if (m.act === 'closeout') return `${m.who} closes out`;
  if (m.act === 'dribble' && ours(m.who)) return `${m.who} dribbles`;
  return '';
}

/* ---------- Player ----------
   Owns its mesh, position, facing and current action. */
const HEIGHT = 5.4;                                // a middle-schooler, in feet
const turnToward = (from, to, max) => { let d = ((to - from + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return from + Math.max(-max, Math.min(max, d)); };

export class Player {
  constructor({ id, team, side, label, labelScale = 1 }) {
    this.id = id; this.team = team;                // 'off' | 'def'
    this.labelScale = labelScale;
    this.side = side;                              // 'us' | 'them'
    this.position = new THREE.Vector3();
    this.facing = 0;                               // radians around y; 0 looks toward +z
    this.action = 'stand';
    this.isYou = false;
    this.group = new THREE.Group();
    this.body = this.buildBody(); this.group.add(this.body);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.02; this.group.add(this.shadow);
    this.labelText = label; this.setLabel();
    // Shown while this player is screening: a SCREEN tag over the head (from the moment he
    // goes to set it), and once he is set, crossed arms plus a yellow wall on the floor.
    this.tag = tagSprite('SCREEN'); this.tag.position.y = HEIGHT + 3.6; this.tag.visible = false; this.group.add(this.tag);
  }
  /** STEP 3: return a rigged GLB scene here instead. It must face +z and stand on y=0. */
  buildBody() {
    const g = new THREE.Group();
    this.mat = new THREE.MeshLambertMaterial({ color: COLORS[this.side] });
    const r = 0.72, capsule = new THREE.Mesh(new THREE.CapsuleGeometry(r, HEIGHT - 2 * r, 4, 12), this.mat);
    capsule.position.y = HEIGHT / 2; g.add(capsule);
    // A visor, so you can see which way a capsule is facing.
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.3, 0.3), new THREE.MeshLambertMaterial({ color: COLORS.ink }));
    visor.position.set(0, HEIGHT - 0.95, r - 0.02); g.add(visor);
    this.capsule = capsule;
    this.arms = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.6, 0.65), new THREE.MeshLambertMaterial({ color: COLORS.you }));
    this.arms.position.set(0, HEIGHT * 0.63, r * 0.75); this.arms.visible = false; g.add(this.arms);
    // On the floor: a ring round his feet and a thick wall line in front, like the T in the 2D diagram.
    this.wall = new THREE.Group();
    const paint = new THREE.MeshBasicMaterial({ color: COLORS.you });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.8), paint); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.05, 1.7);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.7, 28), paint); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04;
    this.wall.add(line, ring); this.wall.visible = false; g.add(this.wall);
    return g;
  }
  setLabel() {
    if (this.label) { this.group.remove(this.label); this.label.material.map.dispose(); this.label.material.dispose(); }
    const you = this.isYou, us = this.side === 'us';
    this.label = labelSprite(this.labelText, you ? hex(COLORS.you) : us ? hex(COLORS.ink) : '#ffffff', you ? '#2a1a00' : us ? '#f4efe6' : hex(COLORS.them));
    const s = (you ? 2.4 : us ? 2 : 1.4) * this.labelScale; this.label.scale.set(s, s, 1); this.label.position.y = HEIGHT + 1.35; this.group.add(this.label);
  }
  setYou(on) { if (on === this.isYou) return; this.isYou = on; this.mat.color.setHex(on ? COLORS.you : COLORS[this.side]); this.setLabel(); }
  /** STEP 3: cross-fade the AnimationMixer to the clip for this action. */
  setAction(name, moving) {
    this.action = name;
    const screening = name === 'screen', set = screening && !moving;
    this.tag.visible = screening; this.arms.visible = this.wall.visible = set;
    this.capsule.scale.x = set ? 1.25 : 1;                 // a wide, planted stance
  }
  /** Called every frame. target = where to stand and the angle to face; snap skips the turn. */
  update(dt, x, z, faceAngle, snap) {
    this.position.set(x, 0, z); this.group.position.copy(this.position);
    if (faceAngle != null) this.facing = snap ? faceAngle : turnToward(this.facing, faceAngle, dt * 9);
    this.body.rotation.y = this.facing;
  }
  dispose() { this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
}

export function createView3D(container, { onStep = () => {}, onPlaying = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));        // never more than 2x: phones
  container.prepend(renderer.domElement);
  // The caption strip over the court: the step's name, and a call-out for the key move.
  const cap = document.createElement('div'); cap.className = 'cap3d'; cap.innerHTML = '<b></b><span></span>'; container.append(cap);
  const capTitle = cap.firstChild, capCall = cap.lastChild;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x16202f);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(-18, 40, -40); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(38, 1.5, 1, 400);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.MeshLambertMaterial({ color: 0x22344b }));
  apron.rotation.x = -Math.PI / 2; apron.position.y = -0.03; scene.add(apron);
  const built = {};                                  // the half and the full court, each built the first time it is needed
  let court = null, courtName = '', camName = 'Broadcast';
  let wx = COURTS.half.wx, wz = COURTS.half.wz;
  function useCourt(name) {
    if (name === courtName) return;
    courtName = name; court = COURTS[name]; wx = court.wx; wz = court.wz;
    if (!built[name]) { built[name] = court.build(renderer); scene.add(built[name]); }
    for (const k in built) built[k].visible = k === name;
    controls.minDistance = court.dist[0]; controls.maxDistance = court.dist[1];
    api.setCamera(camName);
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshLambertMaterial({ color: COLORS.ball }));
  scene.add(ball);

  let players = {}, arrows = [], timeline = null, play = null, me = null;
  let follow = false; const camGoal = new THREE.Vector3(), lookGoal = new THREE.Vector3(), look = new THREE.Vector3();
  let T = 0, speed = 1, playing = false, active = true, dirty = true, step = -1, last = 0, raf = 0, snap = true;

  function clearPlayers() { for (const p of Object.values(players)) { scene.remove(p.group); p.dispose(); } players = {}; }
  function setPlay(p) {
    const wanted = camName;
    clearPlayers(); play = p; timeline = compile(p); T = 0; step = -1; snap = true;
    useCourt(timeline.court);
    // The play's own players, plus the generated defenders (X) on offense plays.
    for (const id of timeline.ids) {
      const r = timeline.roster[id];
      const pl = new Player({ id, team: r.team, side: r.us ? 'us' : 'them', label: r.label, labelScale: court.labels });
      players[id] = pl; scene.add(pl.group);
    }
    setMe(me);
    if (wanted === 'Follow') api.setCamera('Follow');
  }
  function setMe(id) {
    me = id; for (const k in players) players[k].setYou(k === me);
    if (follow && !players[me]) api.setCamera('Broadcast');
    buildArrows(); snap = true; if (timeline) apply(0); dirty = true;
  }
  /* One arrow per move, painted on the floor from the start of its step until the move is done.
     Yours are yellow and thicker; a pass is dashed; a screen ends in a crossbar. */
  function buildArrows() {
    for (const a of arrows) { scene.remove(a.mesh); a.mesh.geometry.dispose(); a.mesh.material.dispose(); }
    arrows = []; if (!timeline) return;
    const k = court.labels;
    for (const m of timeline.moves) {
      const mine = m.who === me || m.to === me;
      let pts, opt = { width: (mine ? 0.6 : 0.36) * k, color: mine ? COLORS.you : COLORS.them };
      if (m.to) {                                    // a pass: from the passer as he lets go, to the catcher as it lands
        const a = timeline.sample(m.t0).players[m.who], b = timeline.sample(m.t1).players[m.to];
        if (m.act === 'handoff') continue;
        pts = [[wx(a.x), wz(a.y)], [wx(b.x), wz(b.y)]]; opt.dash = true;
      } else { pts = m.pts.map(p => [wx(p[0]), wz(p[1])]); if (m.act === 'screen') opt.end = 'bar'; }
      const mesh = floorArrow(pts, opt); if (!mesh) continue;
      if (mine) mesh.position.y = 0.08;              // yours sits on top
      mesh.visible = false; scene.add(mesh); arrows.push({ mesh, from: m.show, to: m.t1 + 0.3 });
    }
  }

  /* Put everyone where the timeline says, and decide which way they face:
     offense faces where it is running (the ball when standing, the rim when holding it);
     defense always faces the ball. */
  function apply(dt) {
    const s = timeline.sample(T), b = s.ball;
    const bx = wx(b.x), bz = wz(b.y);
    for (const id in players) {
      const pl = players[id], q = s.players[id], x = wx(q.x), z = wz(q.y);
      let face = null;
      // running: face where you're going. A set screen keeps facing the man it is on.
      if (q.dir && (q.act === 'screen' || (pl.team === 'off' && q.moving))) face = Math.atan2(q.dir[0], q.dir[1]);
      else if (b.holder === id) face = Math.atan2(court.rim[0] - x, court.rim[1] - z);
      else if (Math.hypot(bx - x, bz - z) > 0.01) face = Math.atan2(bx - x, bz - z);
      pl.setAction(q.act, q.moving); pl.update(dt, x, z, face, snap);
    }
    // The ball: in the hands (chest height, a little in front), bouncing on a dribble, or flying.
    if (b.holder) {
      const h = players[b.holder], f = h.facing;
      const y = b.act === 'dribble' ? 0.4 + 2.6 * Math.abs(Math.sin(T * 9)) : 3.6;
      ball.position.set(h.position.x + Math.sin(f) * 0.95, y, h.position.z + Math.cos(f) * 0.95);
    } else {
      const arc = b.act === 'handoff' ? 0 : Math.min(3, Math.hypot(wx(s.players[b.from].x) - wx(s.players[b.to].x), wz(s.players[b.from].y) - wz(s.players[b.to].y)) * 0.09);
      ball.position.set(bx, 3.9 + Math.sin(b.u * Math.PI) * arc, bz);
    }
    for (const a of arrows) a.mesh.visible = T >= a.from && T < a.to;
    // Captions: the step's name, and the latest key move for a moment after it starts.
    const title = play.steps[s.step].title; if (capTitle.textContent !== title) capTitle.textContent = title;
    let call = '', mineCall = false;
    for (const m of timeline.moves) { if (m.t0 > T) continue; if (T < m.t0 + Math.max(1.5, m.t1 - m.t0 + 0.7)) { const c = callout(m); if (c) { call = c; mineCall = m.who === me || m.to === me; } } }
    if (capCall.textContent !== call) capCall.textContent = call;
    capCall.classList.toggle('you', mineCall);
    /* Follow camera: behind and above your player, looking past him at the action (the ball
       on defense; between the ball and the basket on offense). Eased, so it doesn't jerk. */
    if (follow && players[me]) {
      const p = players[me].position, k = court.labels;
      const fx = players[me].team === 'def' ? ball.position.x : (ball.position.x + court.rim[0]) / 2, fz = players[me].team === 'def' ? ball.position.z : (ball.position.z + court.rim[1]) / 2;
      let dx = p.x - fx, dz = p.z - fz, n = Math.hypot(dx, dz);
      if (n < 2) { dx = camera.position.x - p.x; dz = camera.position.z - p.z; n = Math.hypot(dx, dz) || 1; }
      camGoal.set(p.x + dx / n * 24 * k, 15 * k, p.z + dz / n * 24 * k); lookGoal.set(p.x * 0.5 + fx * 0.5, 2, p.z * 0.5 + fz * 0.5);
      const e = snap || !dt ? 1 : 1 - Math.exp(-dt * 3.5);
      camera.position.lerp(camGoal, e); look.lerp(lookGoal, e); camera.lookAt(look); dirty = true;
    }
    snap = false;
    if (s.step !== step) { step = s.step; onStep(step); }
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1 ? 55 : 38; camera.updateProjectionMatrix(); dirty = true;
  }
  const ro = new ResizeObserver(resize); ro.observe(container);
  controls.addEventListener('change', () => { dirty = true; });

  function setPlaying(on) { if (on === playing) return; playing = on; last = 0; onPlaying(on); }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!active) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    if (playing && timeline) {
      T += dt * speed;
      if (T >= timeline.duration) { T = timeline.duration; apply(dt); setPlaying(false); }
      else apply(dt);
      dirty = true;
    }
    if ((!follow && controls.update()) || dirty) { renderer.render(scene, camera); dirty = false; }   // only draw when something changed
  }
  raf = requestAnimationFrame(frame);

  const api = {
    setPlay, setMe,
    setSpeed(v) { speed = v; },
    setCamera(name) {
      if (name === 'Follow' && !players[me]) name = 'Broadcast';     // nobody picked: nothing to follow
      camName = name; if (!court) return;
      follow = name === 'Follow'; controls.enabled = !follow;
      if (follow) { snap = true; if (timeline) apply(0); dirty = true; return; }
      const c = court.cams[name] || court.cams.Broadcast; camera.position.set(...c[0]); controls.target.set(...c[1]); controls.update(); dirty = true;
    },
    get camera() { return camName; },
    play() { if (timeline && T >= timeline.duration) { T = 0; snap = true; } setPlaying(true); },
    pause() { setPlaying(false); },
    toggle() { playing ? api.pause() : api.play(); },
    restart() { T = 0; snap = true; step = -1; apply(0); dirty = true; setPlaying(true); },
    seekStep(i) { if (!timeline) return; T = timeline.steps[Math.max(0, Math.min(timeline.steps.length - 1, i))].t0; snap = true; apply(0); dirty = true; },
    /** Pause drawing while the 2D view is showing. */
    setActive(on) { active = on; last = 0; if (on) { resize(); dirty = true; } },
    get playing() { return playing; },
    /** For checks: the live state of the scene. */
    debug() {
      return {
        T, duration: timeline?.duration, step, playing, pixelRatio: renderer.getPixelRatio(),
        drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        camera: camera.position.toArray(), ball: ball.position.toArray(),
        players: Object.fromEntries(Object.entries(players).map(([id, p]) => [id, { x: p.position.x, z: p.position.z, facing: p.facing, action: p.action, team: p.team }])),
        cam: camName, arrows: arrows.filter(a => a.mesh.visible).length, caption: [capTitle.textContent, capCall.textContent],
        court: courtName, generated: Object.keys(players).filter(id => timeline.roster[id].auto).length,
      };
    },
    /** For checks: jump to an exact second and draw it. */
    seek(t) { T = t; snap = true; apply(0); renderer.render(scene, camera); },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); cap.remove(); clearPlayers(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); },
  };
  resize(); useCourt('half');
  globalThis.__pb3d = api;
  return api;
}
