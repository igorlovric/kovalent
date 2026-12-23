/* Kovalent. MIT license, see the LICENSE file. */
'use strict';

// The first two numbers are the author's call; the last one goes up with every saved change.
const VERSION = '1.0.10';

const $ = id => document.getElementById(id);
const DIRS = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
const ORDER = { '-': 1, '=': 2, '#': 3 };
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TILT = 0.33;            // camera tilt away from looking straight down
const WALL_H = 0.42, ATOM_Y = 0.34;

const ELEMENTS = {
  H:  { color: '#f6f1e4', ink: '#1d3b38', r: 0.265 },
  C:  { color: '#26272c', ink: '#f3ecd8', r: 0.325 },
  O:  { color: '#c9230f', ink: '#fff6e6', r: 0.325 },
  N:  { color: '#1c46c8', ink: '#fff6e6', r: 0.325 },
  Cl: { color: '#4fae2c', ink: '#0d2607', r: 0.335 },
  S:  { color: '#f0bd1b', ink: '#33260a', r: 0.335 },
  F:  { color: '#86d8e8', ink: '#0b3640', r: 0.315 },
  P:  { color: '#e8731a', ink: '#2b1202', r: 0.335 }
};

/* ================= levels and rules ================= */

function parseLevel(def) {
  const atoms = def.atoms.split(' ').map(s => {
    const [, el, x, y] = /^([A-Z][a-z]?)(\d+),(\d+)$/.exec(s);
    return { el, x: +x, y: +y, bonds: [] };
  });
  for (const b of def.bonds.split(' ')) {
    const [, i, kind, j] = /^(\d+)([-=#])(\d+)$/.exec(b);
    const p = atoms[i], q = atoms[j], n = ORDER[kind], dx = q.x - p.x, dy = q.y - p.y;
    p.bonds.push({ dx, dy, n });
    q.bonds.push({ dx: -dx, dy: -dy, n });
  }
  // same element with the same bonds = interchangeable atoms
  for (const a of atoms) a.key = a.el + a.bonds.map(b => `${b.dx},${b.dy},${b.n}`).sort().join('|');
  return {
    ...def, goal: atoms, w: def.map[0].length, h: def.map.length,
    spots: def.start.split(' ').map(s => s.split(',').map(Number)),
    solution: def.solution.split(' ').map(s => {
      const [, x, y, d] = /^(\d+),(\d+)([URDL])$/.exec(s);
      return [+x, +y, d];
    })
  };
}
const levels = LEVELS.map(parseLevel);
const isWall = (x, y) => G.level.map[y]?.[x] !== '.';
const atomAt = (x, y) => G.atoms.find(a => a.x === x && a.y === y);

function slideEnd(a, dir) {
  const [dx, dy] = DIRS[dir];
  let { x, y } = a;
  while (!isWall(x + dx, y + dy) && !atomAt(x + dx, y + dy)) { x += dx; y += dy; }
  return { x, y, dist: Math.abs(x - a.x) + Math.abs(y - a.y) };
}
function isSolved() {
  const goal = G.level.goal, first = goal[0];
  return G.atoms.some(a => a.key === first.key &&
    goal.every(g => atomAt(a.x + g.x - first.x, a.y + g.y - first.y)?.key === g.key));
}

/* ================= saved progress ================= */

const save = { best: {}, timed: true, sound: true, music: true, volume: 0.6, last: 0, lang: 'en' };
try { Object.assign(save, JSON.parse(localStorage.getItem('kovalent'))); } catch { /* first visit, or storage is blocked */ }
const store = () => { try { localStorage.setItem('kovalent', JSON.stringify(save)); } catch { /* the game works without it */ } };

if (!TEXT[save.lang]) save.lang = 'en';
let T = TEXT[save.lang];
const nameOf = level => level.name[save.lang];

/* ================= 3D scene ================= */

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true });
} catch (e) {
  document.body.insertAdjacentHTML('beforeend', `<p class="err">${T.noWebGL}</p>`);
  throw e;
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

// A small "photo studio" that the atoms reflect
const environment = (() => {
  const room = new THREE.Scene(), box = new THREE.BoxGeometry();
  const add = (color, power, sx, sy, sz, x, y, z, side) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: side ?? THREE.FrontSide }));
    m.scale.set(sx, sy, sz); m.position.set(x, y, z); room.add(m);
  };
  add('#5f7f7a', 0.55, 20, 12, 20, 0, 2, 0, THREE.BackSide);
  add('#fff4dc', 13, 5, 0.1, 3, -3.5, 7, -3);
  add('#e6f3ff', 7, 1.4, 0.1, 6, 5, 7, 1);
  add('#fff0d0', 4, 0.1, 5, 7, -9, 3, 2);
  add('#1c4440', 0.6, 20, 0.1, 20, 0, -3.8, 0);
  const gen = new THREE.PMREMGenerator(renderer), tex = gen.fromScene(room, 0.02).texture;
  gen.dispose();
  return tex;
})();

function makeScene() {
  const scene = new THREE.Scene();
  scene.environment = environment;
  scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight('#fff1d6', 2.5);
  sun.position.set(-6, 14, -7);
  scene.add(sun, sun.target);
  return { scene, sun };
}
const board = makeScene(), lobby = makeScene(), show = makeScene();   // the game board, the menu, thumbnails
for (const { sun } of [board, lobby]) {
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
}

const steel = new THREE.MeshStandardMaterial({ color: '#d5d3cc', metalness: 0.85, roughness: 0.28 });
const barGeo = new THREE.CylinderGeometry(1, 1, 1, 20).rotateZ(Math.PI / 2).translate(0.5, 0, 0);
const parts = {};
function elementParts(el) {
  if (parts[el]) return parts[el];
  const { color, ink, r } = ELEMENTS[el];
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = 256;
  g.font = `700 ${el.length > 1 ? 150 : 180}px Bahnschrift, "DIN Alternate", Arial, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = ink;
  const m = g.measureText(el);
  g.fillText(el, 128, 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  // the letter sits on a cap of the sphere
  const cap = new THREE.SphereGeometry(r * 1.004, 32, 12, 0, Math.PI * 2, 0, 0.82);
  const pos = cap.attributes.position, uv = cap.attributes.uv, k = r * Math.sin(0.82) * 2;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / k, 0.5 - pos.getZ(i) / k);
  return parts[el] = {
    ball: new THREE.SphereGeometry(r, 48, 32), cap,
    skin: new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04 }),
    label: new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -1 })
  };
}

const reach = (b, joined) => b.dx && b.dy ? (joined ? 0.7072 : 0.56) : (joined ? 0.5 : 0.465);

function makeAtom(def, joined) {
  const p = elementParts(def.el), root = new THREE.Group();
  const ball = new THREE.Mesh(p.ball, p.skin), cap = new THREE.Mesh(p.cap, p.label);
  ball.castShadow = ball.receiveShadow = true;
  cap.rotation.x = TILT * 0.8;
  root.add(ball, cap);
  const stubs = def.bonds.map(b => {
    const arm = new THREE.Group();
    arm.rotation.y = -Math.atan2(b.dy, b.dx);
    const [r, offs] = [[0.075, [0]], [0.052, [-0.085, 0.085]], [0.042, [-0.12, 0, 0.12]]][b.n - 1];
    for (const z of offs) {
      const bar = new THREE.Mesh(barGeo, steel);
      bar.scale.set(1, r, r); bar.position.z = z;
      bar.castShadow = bar.receiveShadow = true;
      arm.add(bar);
    }
    arm.scale.x = reach(b, joined);
    root.add(arm);
    return { ...b, arm, joined };
  });
  return { root, stubs };
}
function makeMolecule(level) {
  const g = new THREE.Group(), xs = level.goal.map(a => a.x), ys = level.goal.map(a => a.y);
  const cx = Math.max(...xs) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  for (const a of level.goal) {
    const { root } = makeAtom(a, true);
    root.position.set(a.x - cx, 0, a.y - cy);
    g.add(root);
  }
  g.userData.size = [Math.max(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1];
  return g;
}

/* ---------- board ---------- */

const enamel = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.4 });
const ceramic = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.12 });
const matte = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, envMapIntensity: 0.45 });
const tableGeo = new THREE.RoundedBoxGeometry(0.975, 0.12, 0.975, 1, 0.03);
const tileGeo = new THREE.RoundedBoxGeometry(0.975, 0.12, 0.975, 2, 0.03);
const wallGeo = new THREE.RoundedBoxGeometry(0.985, WALL_H + 0.12, 0.985, 4, 0.085);
let boardGroup;

function buildBoard(level) {
  if (boardGroup) {
    board.scene.remove(boardGroup);
    boardGroup.traverse(o => o.isInstancedMesh && o.dispose());
  }
  boardGroup = new THREE.Group();
  const floor = [], walls = [], table = [], open = (x, y) => level.map[y]?.[x] === '.';
  // the board stands on a table of darker tiles that fills the screen
  for (let y = -16; y < level.h + 13; y++) for (let x = -16; x < level.w + 16; x++) {
    if (open(x, y)) floor.push([x, y]);
    else if ([-1, 0, 1].some(i => [-1, 0, 1].some(j => open(x + i, y + j)))) walls.push([x, y]);
    else table.push([x, y]);
  }
  const mat = new THREE.Matrix4(), col = new THREE.Color();
  const place = (list, geo, material, yy, tint) => {
    const mesh = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach(([x, y], i) => {
      mesh.setMatrixAt(i, mat.makeTranslation(x, yy, y));
      mesh.setColorAt(i, col.set(tint(x, y)));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    boardGroup.add(mesh);
  };
  const near = new THREE.Color(), far = new THREE.Color('#0b2321');
  place(table, tableGeo, matte, -0.09, (x, y) => {      // darker away from the board
    const away = Math.hypot(Math.max(0, -x, x - level.w + 1), Math.max(0, -y, y - level.h + 1));
    return near.set((x + y) & 1 ? '#153f39' : '#12372f').lerp(far, Math.min(1, away / 9));
  });
  place(floor, tileGeo, enamel, -0.06, (x, y) => (x + y) % 2 ? '#2f7a70' : '#296c63');
  // slight glaze variation, always the same for a given cell
  place(walls, wallGeo, ceramic, (WALL_H - 0.12) / 2, (x, y) => ['#eee3c8', '#e9dcbd', '#f1e8d1'][(x * 7 + y * 13) % 3]);
  board.scene.add(boardGroup);
  board.sun.position.set(level.w / 2 - 6, 14, level.h / 2 - 7);
  board.sun.target.position.set(level.w / 2, 0, level.h / 2);
}

/* ---------- markers for the selected atom ---------- */

const mustard = new THREE.MeshBasicMaterial({ color: '#ffc845', transparent: true, depthWrite: false, toneMapped: false });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.46, 48).rotateX(-Math.PI / 2), mustard);
const pathMat = new THREE.MeshBasicMaterial({ color: '#ffc845', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
const dotGeo = new THREE.CircleGeometry(0.06, 20).rotateX(-Math.PI / 2);
const endGeo = new THREE.RingGeometry(0.17, 0.235, 32).rotateX(-Math.PI / 2);
const marks = new THREE.Group();
board.scene.add(marks);

function drawMarks() {
  marks.clear();
  const a = G.sel;
  if (!a || G.mode !== 'play') return;
  ring.position.set(a.x, 0.012, a.y);
  marks.add(ring);
  for (const d in DIRS) {
    const e = slideEnd(a, d), [dx, dy] = DIRS[d];
    for (let i = 1; i <= e.dist; i++) {
      const m = new THREE.Mesh(i === e.dist ? endGeo : dotGeo, pathMat);
      m.position.set(a.x + dx * i, 0.012, a.y + dy * i);
      marks.add(m);
    }
  }
}

/* ---------- sparks ---------- */

const MAX_SPARKS = 400, sparks = [];
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_SPARKS * 3), 3));
sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_SPARKS * 3), 3));
const sparkTex = (() => {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = 64;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.25, '#fffc'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const sparkPoints = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
  size: 0.2, map: sparkTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
}));
sparkPoints.frustumCulled = false;
board.scene.add(sparkPoints);

function burst(x, y, z, n, speed, colors) {
  if (CALM) return;
  for (let i = 0; i < n && sparks.length < MAX_SPARKS; i++) {
    const a = Math.random() * 6.283, v = speed * (0.4 + Math.random() * 0.6), up = Math.random();
    sparks.push({ x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * speed * 1.3, life: 1,
      fade: 0.9 + Math.random() * 1.2, c: new THREE.Color(colors[i % colors.length]) });
  }
}
function stepSparks(dt) {
  const p = sparkGeo.attributes.position, c = sparkGeo.attributes.color;
  for (let i = sparks.length - 1; i >= 0; i--) if ((sparks[i].life -= dt * sparks[i].fade) <= 0) sparks.splice(i, 1);
  sparks.forEach((s, i) => {
    s.vy -= 5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    p.setXYZ(i, s.x, s.y, s.z);
    c.setXYZ(i, s.c.r * s.life, s.c.g * s.life, s.c.b * s.life);
  });
  sparkGeo.setDrawRange(0, sparks.length);
  p.needsUpdate = c.needsUpdate = true;
}

/* ---------- camera ---------- */

const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 200);
const probe = new THREE.Vector3();

// Fits a box (center, width, depth, height) into the given rectangle on screen
function frame(rect, cx, cz, w, d, top, tilt, margin) {
  camera.aspect = rect.width / rect.height;
  let lo = 2, hi = 150, shift = 0;
  const view = dist => {
    camera.position.set(cx, Math.cos(tilt) * dist, cz + shift + Math.sin(tilt) * dist);
    camera.lookAt(cx, 0, cz + shift);
    camera.clearViewOffset();   // also updates the projection
    camera.updateMatrixWorld();
    let mx = 0, a = 1e9, b = -1e9;
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) for (const y of [0, top]) {
      probe.set(cx + x, y, cz + z).project(camera);
      mx = Math.max(mx, Math.abs(probe.x)); a = Math.min(a, probe.y); b = Math.max(b, probe.y);
    }
    return { mx, a, b };
  };
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2, v = view(mid);
    shift -= (v.a + v.b) / 2 * mid * Math.tan(camera.fov * Math.PI / 360);
    const u = view(mid);
    if (u.mx > margin || Math.max(-u.a, u.b) > margin) lo = mid; else hi = mid;
  }
  view(hi);
  camera.setViewOffset(rect.width, rect.height, -rect.left, -rect.top, innerWidth, innerHeight);
  camera.updateMatrixWorld();
}
function frameGame() {
  const r = $('stage').getBoundingClientRect();
  if (r.width > 20 && r.height > 20) frame(r, (G.level.w - 1) / 2, (G.level.h - 1) / 2, G.level.w, G.level.h, WALL_H, TILT, 0.98);
}

/* ---------- molecule thumbnails ---------- */

const thumbCam = new THREE.PerspectiveCamera(18, 1, 0.5, 100);
function snapshot(level, canvas, cssW, cssH, maxScale) {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(cssW * dpr), H = Math.round(cssH * dpr);
  const mol = makeMolecule(level), [mw, mh] = mol.userData.size, half = Math.tan(thumbCam.fov * Math.PI / 360);
  show.scene.add(mol);
  thumbCam.aspect = W / H;
  const dist = Math.max((mh + 0.15) / 2 / half, (mw + 0.15) / 2 / half / thumbCam.aspect, cssH / maxScale / 2 / half) + 0.4;
  thumbCam.position.set(0, dist * Math.cos(0.12), dist * Math.sin(0.12));
  thumbCam.lookAt(0, 0, 0);
  thumbCam.updateProjectionMatrix();
  // drawn in a corner of the main canvas, because resizing it for every picture is slow; the next frame paints over it
  const main = renderer.domElement;
  renderer.setViewport(0, 0, W / dpr, H / dpr);
  renderer.setScissor(0, 0, W / dpr, H / dpr);
  renderer.setScissorTest(true);
  renderer.render(show.scene, thumbCam);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  canvas.width = W; canvas.height = H;
  canvas.getContext('2d').drawImage(main, 0, main.height - H, W, H, 0, 0, W, H);
  show.scene.remove(mol);
}

/* ================= game flow ================= */

const G = { mode: 'menu', level: null, index: 0, atoms: [], sel: null, history: [], moves: 0, time: 0, started: false, queued: null, busy: 0 };
const tweens = [];
const ease = t => 1 - (1 - t) ** 3, smooth = t => t * t * (3 - 2 * t);
function tween(ms, step, done) { tweens.push({ t: 0, ms: CALM ? Math.min(ms, 120) : ms, step, done }); }
const later = (ms, fn) => tweens.push({ t: 0, ms, step() {}, done: fn });

const parOf = level => level.solution.length;
// 1 easy, 2 medium, 3 hard, 4 expert
const difficultyOf = level => 1 + [8, 15, 22].filter(n => parOf(level) > n).length;
function showDifficulty(el, level) {
  const n = difficultyOf(level);
  el.className = `difficulty d${n}`;
  el.innerHTML = '<i></i>'.repeat(4);
  el.append(T.difficulty[n - 1]);
}
const limitOf = level => Math.ceil((45 + parOf(level) * 7) / 15) * 15;
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const formulaHTML = f => f.replace(/\d+/g, '<sub>$&</sub>');

function openLevel(i) {
  hideDialog();
  G.index = i; G.level = levels[i];
  save.last = i; store();
  document.body.classList.remove('in-menu');
  $('par').textContent = parOf(G.level);
  buildBoard(G.level);
  const r = $('goal').getBoundingClientRect();
  snapshot(G.level, $('goal'), r.width, r.height, 62);
  reset();
}

function reset(mode = 'play') {
  hideDialog();
  tweens.length = sparks.length = 0;
  for (const a of G.atoms) a.root.removeFromParent();
  winGroup.removeFromParent(); winGroup.clear();
  scrim.material.opacity = 0; scrim.visible = false;
  G.atoms = G.level.goal.map((g, i) => {
    const [x, y] = G.level.spots[i], v = makeAtom(g, false);
    v.root.position.set(x, ATOM_Y, y);
    board.scene.add(v.root);
    return { el: g.el, key: g.key, x, y, ...v };
  });
  Object.assign(G, { mode, sel: null, history: [], moves: 0, time: 0, started: false, queued: null, busy: 0 });
  updateBonds(true);
  frameGame(); drawMarks(); hud();
  G.hint = mode === 'demo' ? 'hintDemo' : G.index === 0 ? 'hintDrag' : '';
  gameTexts();
}

function gameTexts() {
  $('lvl').textContent = T.level(G.index + 1, levels.length);
  $('name').textContent = nameOf(G.level);
  showDifficulty($('difficulty'), G.level);
  $('goal').setAttribute('aria-label', T.goalLabel(nameOf(G.level)));
  $('hint').textContent = T[G.hint] ?? '';
}
function drawClock() {
  $('clock').firstChild.style.transform = `scaleX(${G.mode === 'demo' ? 1 : Math.max(0, 1 - G.time / limitOf(G.level))})`;
}
function hud() {
  drawClock();
  $('moves').textContent = G.moves;
  $('best').textContent = save.best[G.level.id]?.moves ?? T.none;
  const left = limitOf(G.level) - G.time;
  $('time').textContent = clock(save.timed && G.mode !== 'demo' ? Math.max(0, Math.ceil(left)) : G.time);
  const low = save.timed && G.mode === 'play' && left <= 15;
  $('time').classList.toggle('low', low);
  $('clock').classList.toggle('low', low);
  $('clock').hidden = !save.timed;
  $('undo').disabled = !G.history.length || G.mode !== 'play';
  $('restart').disabled = G.mode === 'won';
  $('demo').disabled = G.mode === 'won' || G.mode === 'lost';
  $('demo').lastChild.textContent = G.mode === 'demo' ? T.stop : T.showSolution;
  $('demo').querySelector('use').setAttribute('href', G.mode === 'demo' ? '#i-stop' : '#i-solution');
  $('gameSettings').disabled = !['play', 'demo'].includes(G.mode);
}

function select(a) {
  if (G.mode !== 'play' || a === G.sel) return;
  G.sel = a;
  if (a) Sound.pick();
  drawMarks();
}

function push(a, dir) {
  if (G.mode !== 'play' && G.mode !== 'demo') return;
  if (G.busy) { G.queued = [a, dir]; return; }
  const e = slideEnd(a, dir);
  if (!e.dist) { nudge(a, dir); return; }
  if (G.mode === 'play') { G.started = true; G.sel = a; G.hint = ''; $('hint').textContent = ''; }
  G.history.push([a, a.x, a.y]);
  G.moves++;
  glide(a, e.x, e.y, dir);
  hud();
}

function glide(a, x, y, dir) {
  const fx = a.x, fy = a.y, dist = Math.abs(x - fx) + Math.abs(y - fy), ms = 90 + 48 * dist;
  a.x = x; a.y = y;
  G.busy++;
  marks.clear();
  updateBonds(false, a);
  Sound.slide(ms / 1000);
  tween(ms, t => {
    const k = dir ? t ** 1.25 : ease(t);     // a push speeds up until impact, an undo eases out
    a.root.position.set(fx + (x - fx) * k, ATOM_Y, fy + (y - fy) * k);
  }, () => {
    G.busy--;
    if (dir) { Sound.hit(dist); squash(a, dir); }
    const made = updateBonds();
    if (dir && made.length) {
      Sound.bond(made.length);
      for (const [bx, by] of made) burst(bx, ATOM_Y, by, 14, 1.6, ['#ffd873', '#fff3cf']);
    }
    if (isSolved()) return finish();
    drawMarks();
    const q = G.queued; G.queued = null;
    if (q) push(...q);
  });
}
function squash(a, dir) {
  const horizontal = DIRS[dir][0] !== 0;
  tween(170, t => {
    const s = 1 - 0.13 * Math.sin(Math.PI * t) * (1 - t * 0.5);
    a.root.scale.set(horizontal ? s : 2 - s, 1, horizontal ? 2 - s : s);
  }, () => a.root.scale.set(1, 1, 1));
}
function nudge(a, dir) {   // nowhere to go: a small twitch
  const [dx, dy] = DIRS[dir];
  G.busy++;
  Sound.hit(0);
  tween(130, t => a.root.position.set(a.x + dx * 0.07 * Math.sin(Math.PI * t), ATOM_Y, a.y + dy * 0.07 * Math.sin(Math.PI * t)),
    () => { G.busy--; a.root.position.set(a.x, ATOM_Y, a.y); });
}

// Extends bonds between matching neighbors; returns the positions of new bonds
function updateBonds(instant, moving) {
  const made = [];
  for (const a of G.atoms) for (const s of a.stubs) {
    const n = atomAt(a.x + s.dx, a.y + s.dy);
    const joined = !!n && a !== moving && n !== moving && n.stubs.some(o => o.dx === -s.dx && o.dy === -s.dy && o.n === s.n);
    if (joined === s.joined) continue;
    if (joined && (s.dx > 0 || (s.dx === 0 && s.dy > 0))) made.push([a.x + s.dx / 2, a.y + s.dy / 2]);
    s.joined = joined;
    const from = s.arm.scale.x, to = reach(s, joined);
    if (instant) s.arm.scale.x = to; else tween(110, t => { s.arm.scale.x = from + (to - from) * t; });
  }
  return made;
}

function undo() {
  if (G.mode !== 'play' || G.busy || !G.history.length) return;
  const [a, x, y] = G.history.pop();
  G.moves--; G.sel = a;
  glide(a, x, y, null);
  hud();
}

/* ---------- end of a level ---------- */

const winGroup = new THREE.Group();
const scrim = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#0c2422', transparent: true, opacity: 0, depthWrite: false }));
scrim.position.y = 1.1; scrim.visible = false;
board.scene.add(scrim);

function finish() {
  const wasDemo = G.mode === 'demo', L = G.level;
  G.mode = 'won'; G.sel = null; G.queued = null;
  marks.clear();
  Sound.win();
  let record = false;
  if (!wasDemo) {
    const old = save.best[L.id];
    record = !!old && G.moves < old.moves;
    if (!old || G.moves < old.moves) save.best[L.id] = { moves: G.moves, time: Math.round(G.time) };
    store(); Sync.sync();
  }
  hud();

  const xs = G.atoms.map(a => a.x), ys = G.atoms.map(a => a.y), mid = v => (Math.min(...v) + Math.max(...v)) / 2;
  const cx = mid(xs), cz = mid(ys);
  winGroup.position.set(cx, ATOM_Y, cz);
  winGroup.rotation.set(0, 0, 0); winGroup.scale.setScalar(1);
  for (const a of G.atoms) { a.root.position.set(a.x - cx, 0, a.y - cz); winGroup.add(a.root); }
  board.scene.add(winGroup);

  later(180, () => {
    for (const a of G.atoms) burst(a.x, ATOM_Y, a.y, 22, 3.2, [ELEMENTS[a.el].color, '#ffd873', '#fff3cf']);
    scrim.visible = true;
    const w = Math.max(...xs) - Math.min(...xs) + 1;
    const scale = Math.min(1.5, L.w * 0.62 / w), tx = (L.w - 1) / 2, tz = L.h * 0.3, ty = 3;
    tween(900, t => {
      const k = smooth(t);
      scrim.material.opacity = 0.74 * k;
      winGroup.position.set(cx + (tx - cx) * k, ATOM_Y + (ty - ATOM_Y) * k, cz + (tz - cz) * k);
      winGroup.scale.setScalar(1 + (scale - 1) * k);
    });
  });
  later(1000, () => {
    if (wasDemo) {
      return dialog(T.demoTitle, T.demoText(T.count(parOf(L))), '',
        T.tryLevel, () => reset(), T.home, openMenu);
    }
    const d = G.moves - parOf(L), count = T.count(G.moves);
    const verdict = d < 0 ? T.better(count) : d === 0 ? T.equal(count) : T.worse(count, parOf(L));
    const last = G.index === levels.length - 1;
    dialog(`${nameOf(L)}, ${formulaHTML(L.formula)}`, L.fact[save.lang],
      verdict + (record ? ` ${T.record}` : ''),
      last ? T.home : T.nextLevel, last ? openMenu : () => openLevel(G.index + 1), T.replay, () => reset());
  });
}
function lose() {
  G.mode = 'lost'; G.sel = null; G.queued = null;
  marks.clear(); Sound.lose(); hud();
  dialog(T.lostTitle, T.lostText, '',
    T.tryAgain, () => reset(), T.noClock, () => { save.timed = false; store(); reset(); });
}

function askDemo() {
  if (G.mode === 'demo') return reset();
  if (!G.moves) return startDemo();
  G.mode = 'ask'; drawMarks(); hud();
  dialog(T.askTitle, T.askText, '',
    T.showSolution, startDemo, T.keepPlaying, () => { hideDialog(); G.mode = 'play'; drawMarks(); hud(); });
}
function startDemo() {
  reset('demo');
  const steps = [...G.level.solution];
  const next = () => {
    if (G.mode !== 'demo' || !steps.length) return;
    if (!G.busy) { const [x, y, d] = steps.shift(); push(atomAt(x, y), d); }
    later(650, next);
  };
  later(500, next);
}

/* ---------- dialogs ---------- */

let dMain, dAlt;
function dialog(title, text, score, main, onMain, alt, onAlt) {
  $('dTitle').innerHTML = title; $('dText').textContent = text; $('dScore').textContent = score;
  $('dMain').textContent = main; $('dAlt').textContent = alt;
  dMain = onMain; dAlt = onAlt;
  $('dialog').hidden = false;
  $('dMain').focus({ preventScroll: true });
}
function hideDialog() { $('dialog').hidden = true; }
$('dMain').onclick = () => dMain();
$('dAlt').onclick = () => dAlt();

/* ---------- menu ---------- */

let chosen = 0, thumbs = [];     // thumbs: level cards still waiting for their picture
function openMenu() {
  hideDialog();
  tweens.length = 0;
  G.mode = 'menu';
  document.body.classList.add('in-menu');
  const open = levels.findIndex(l => !save.best[l.id]);
  choose(open < 0 ? save.last : open);
}
function choose(i, focus) {
  if (i !== chosen || !lobby.molecule) showMolecule(levels[i]);
  chosen = i;
  menuTexts();
  const card = $('levels').children[i].firstChild, strip = $('levels');
  strip.scrollTo({ left: card.parentNode.offsetLeft - (strip.clientWidth - card.offsetWidth) / 2, behavior: CALM ? 'auto' : 'smooth' });
  if (focus) card.focus({ preventScroll: true });
}
function menuTexts() {
  const l = levels[chosen], b = save.best[l.id], solved = levels.filter(l => save.best[l.id]).length;
  $('progress').textContent = T.solved(solved, levels.length);
  $('howTo').hidden = solved > 0;
  $('pickLevel').textContent = T.level(chosen + 1, levels.length);
  $('pickName').textContent = nameOf(l);
  showDifficulty($('pickDifficulty'), l);
  $('pickInfo').textContent = b ? T.pickSolved(T.count(b.moves), parOf(l)) : T.pickTarget(T.count(parOf(l)));
  levels.forEach((l, i) => {
    const card = $('levels').children[i].firstChild;
    card.toggleAttribute('aria-current', i === chosen);
    card.querySelector('.name').textContent = nameOf(l);
    card.querySelector('.badge').toggleAttribute('hidden', !save.best[l.id]);
    card.querySelector('.badge').setAttribute('aria-label', T.solvedBadge);
    showDifficulty(card.querySelector('small'), l);
  });
}
function buildMenu() {
  levels.forEach((l, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button><span class="number">${i + 1}</span><canvas></canvas><span class="name"></span><small></small>
      <svg class="badge" role="img" viewBox="0 0 24 24" hidden><circle cx="12" cy="12" r="12"/><path d="m6.8 12.4 3.6 3.6 6.8-7.4"/></svg></button>`;
    $('levels').append(li);
    const b = li.firstChild;
    b.onclick = () => { if (i === chosen) openLevel(i); else { choose(i); Sound.pick(); } };
  });
  $('play').onclick = () => openLevel(chosen);
  // the mouse wheel scrolls the strip sideways
  $('levels').addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('levels').scrollLeft += e.deltaY; }
  }, { passive: false });
}

// Draws card pictures for the given time, so that the page never freezes while it makes all of them
function drawThumbs(ms) {
  const end = performance.now() + ms;
  while (thumbs.length && performance.now() < end) {
    const i = thumbs.shift();
    snapshot(levels[i], $('levels').children[i].querySelector('canvas'), 120, 80, 27);
  }
}
// The loading screen stays until the menu is drawn and every card in view has its picture
function reveal() {
  if (levels.length - thumbs.length < Math.min(levels.length, Math.ceil(innerWidth / 100))) return;
  const splash = $('splash');
  loading = false;
  lobby.molecule.grow = 0;
  $('menu').inert = false;
  splash.classList.add('done');
  setTimeout(() => { splash.remove(); shownAt = performance.now(); }, 350);
}
// A tap made on the loading screen can arrive late, once the menu is there; it must not start a level blindly
let shownAt = Infinity;
$('menu').addEventListener('click', e => { if (e.timeStamp < shownAt) e.stopPropagation(); }, true);

/* ---------- settings ---------- */

function setLanguage(code) {
  save.lang = code; T = TEXT[code];
  document.documentElement.lang = code === 'sr' ? 'sr-Latn' : code;
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = T[el.dataset.text];
  $('languages').setAttribute('aria-label', T.chooseLanguage);
  for (const b of $('languages').children) b.setAttribute('aria-pressed', b.lang === code);
}
function openSettings() {
  $('music').checked = save.music; $('sounds').checked = save.sound; $('timed').checked = save.timed;
  $('volume').value = Math.round(save.volume * 100); $('volume').disabled = !save.music;
  $('settings').showModal();
}
for (const code in TEXT) {
  const b = document.createElement('button');
  b.lang = code; b.textContent = TEXT[code].language;
  b.onclick = () => {
    setLanguage(code); store();
    if (G.mode === 'menu') menuTexts(); else { gameTexts(); hud(); }
  };
  $('languages').append(b);
}
$('menuSettings').onclick = $('gameSettings').onclick = openSettings;
$('music').onchange = e => { save.music = e.target.checked; $('volume').disabled = !save.music; Music.set(save.music, save.volume); store(); };
$('volume').oninput = e => { save.volume = e.target.value / 100; Music.set(save.music, save.volume); store(); };
$('sounds').onchange = e => { save.sound = Sound.on = e.target.checked; Sound.pick(); store(); };
$('timed').onchange = e => {
  save.timed = e.target.checked; store();
  if (G.mode === 'menu') return;
  if (save.timed) G.time = 0;     // turning the clock on mid-level starts it afresh
  hud();
};
$('version').textContent = VERSION;
$('openAbout').onclick = () => $('about').showModal();
// a click outside the window closes it
for (const d of [$('settings'), $('about')]) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- menu scene: a large tray with atoms sliding around ---------- */

const EDGE = { x0: -13, x1: 13, z0: -13, z1: 5 };
const look = { x: 0, y: 0, tx: 0, ty: 0 };
const lobbyCam = new THREE.PerspectiveCamera(36, 1, 0.5, 80);

function buildLobby() {
  let seed = 11;
  const rnd = n => (seed = seed * 16807 % 2147483647) % n;
  const mat = new THREE.Matrix4(), col = new THREE.Color(), blocks = new Set(), floor = [];
  for (const [x, z, w, d] of [[-9, -9, 3, 1], [-4, -6, 1, 2], [1, -8, 2, 1], [5, -5, 1, 3], [9, -9, 2, 2], [-7, -2, 2, 1], [-1, -3, 1, 1],
    [3, 0, 2, 1], [8, 0, 1, 2], [-3, 2, 1, 1], [-11, 2, 2, 1], [-1, -12, 1, 2], [6, -12, 1, 1], [11, -4, 1, 1], [5, 3, 1, 1]])
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) blocks.add(`${x + i},${z + j}`);
  for (let x = -22; x <= 22; x++) for (let z = -22; z <= 8; z++) floor.push([x, z]);
  const add = (list, geo, material, y, tint) => {
    const mesh = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach(([x, z], i) => { mesh.setMatrixAt(i, mat.makeTranslation(x, y, z)); mesh.setColorAt(i, col.set(tint(x, z))); });
    mesh.castShadow = geo === wallGeo; mesh.receiveShadow = true; mesh.frustumCulled = false;
    lobby.scene.add(mesh);
  };
  add(floor, new THREE.RoundedBoxGeometry(0.975, 0.12, 0.975, 1, 0.03), enamel, -0.06, (x, z) => (x + z) & 1 ? '#2f7a70' : '#296c63');
  add([...blocks].map(s => s.split(',').map(Number)), wallGeo, ceramic, (WALL_H - 0.12) / 2, () => ['#eee3c8', '#e9dcbd', '#f1e8d1'][rnd(3)]);
  lobby.blocks = blocks; lobby.atoms = [];
  const kinds = levels.slice(3, 16).flatMap(l => l.goal);
  while (lobby.atoms.length < 16) {
    const x = EDGE.x0 + 2 + rnd(22), z = EDGE.z0 + 1 + rnd(17);
    if (!lobbyFree(x, z)) continue;
    const { root } = makeAtom(kinds[rnd(kinds.length)], false);
    root.position.set(x, ATOM_Y, z);
    lobby.scene.add(root);
    lobby.atoms.push({ root, x, z, fx: x, fz: z, t: 1, ms: 1 });
  }
  lobby.scene.fog = new THREE.Fog('#143633', 11, 25);
  lobby.sun.position.set(-5, 14, -10); lobby.sun.target.position.set(1, 0, -3);
  lobby.wait = 0.6;
}
const lobbyFree = (x, z) => x >= EDGE.x0 && x <= EDGE.x1 && z >= EDGE.z0 && z <= EDGE.z1 &&
  !lobby.blocks.has(`${x},${z}`) && !lobby.atoms.some(a => a.x === x && a.z === z);

function showMolecule(level) {
  const old = lobby.molecule, mol = makeMolecule(level), pivot = new THREE.Group();
  // radius of a sphere around the whole molecule
  mol.userData.radius = Math.max(...mol.children.map(c => c.position.length())) + 0.34;
  pivot.add(mol);
  lobby.scene.add(pivot);
  lobby.molecule = { pivot, mol, grow: 0 };
  if (old) old.pivot.removeFromParent();
}
function stepLobby(dt) {
  lobby.molecule.grow = Math.min(1, lobby.molecule.grow + dt / (CALM ? 0.01 : 0.55));
  if (CALM) return;
  look.x += (look.tx - look.x) * Math.min(1, dt * 3);
  look.y += (look.ty - look.y) * Math.min(1, dt * 3);
  for (const a of lobby.atoms) if (a.t < 1) {
    a.t = Math.min(1, a.t + dt / a.ms);
    const k = a.t ** 1.25;
    a.root.position.set(a.fx + (a.x - a.fx) * k, ATOM_Y, a.fz + (a.z - a.fz) * k);
  }
  if ((lobby.wait -= dt) > 0) return;
  lobby.wait = 0.35 + Math.random() * 0.9;
  const a = lobby.atoms[Math.floor(Math.random() * lobby.atoms.length)], [dx, dz] = Object.values(DIRS)[Math.floor(Math.random() * 4)];
  if (a.t < 1) return;
  a.fx = a.x; a.fz = a.z;
  while (lobbyFree(a.x + dx, a.z + dz)) { a.x += dx; a.z += dz; }
  a.t = 0; a.ms = 0.12 + 0.075 * (Math.abs(a.x - a.fx) + Math.abs(a.z - a.fz));
}
function drawLobby() {
  const r = $('hero').getBoundingClientRect(), { pivot, mol, grow } = lobby.molecule, dist = 7;
  lobbyCam.aspect = innerWidth / innerHeight;
  lobbyCam.position.set(look.x * 0.7, 7.6 + look.y * 0.35, 9.5);
  lobbyCam.lookAt(0, 0, -2.2);
  lobbyCam.updateProjectionMatrix();
  lobbyCam.updateMatrixWorld();
  // the molecule floats in front of the page area reserved for it
  probe.set((r.left + r.width / 2) / innerWidth * 2 - 1, 1 - (r.top + r.height / 2) / innerHeight * 2, 0.5).unproject(lobbyCam).sub(lobbyCam.position).normalize();
  pivot.position.copy(lobbyCam.position).addScaledVector(probe, dist);
  const unit = 2 * dist * Math.tan(lobbyCam.fov * Math.PI / 360) / innerHeight;   // size of one pixel at that distance
  pivot.scale.setScalar(Math.min(r.width, r.height) * 0.46 * unit / mol.userData.radius * (1 - (1 - grow) ** 3) + 0.001);
  pivot.rotation.set(0.62 + 0.2 * Math.sin(spin * 0.5), 0.45 * Math.sin(spin * 0.35) + look.x * 0.3 + (1 - grow) ** 2 * 2.5, 0.14 * Math.sin(spin * 0.4));
  renderer.render(lobby.scene, lobbyCam);
}
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { look.tx = e.clientX / innerWidth * 2 - 1; look.ty = 1 - e.clientY / innerHeight * 2; }
});

/* ================= controls ================= */

const stage = $('stage'), ray = new THREE.Raycaster(), hit = new THREE.Vector3();
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -ATOM_Y);
let drag = null;

function pick(e) {
  probe.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, 0);
  ray.setFromCamera(probe, camera);
  return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, y: hit.z } : null;
}
stage.addEventListener('pointerdown', e => {
  if (G.mode !== 'play' || e.button) return;
  e.preventDefault();
  document.activeElement?.blur?.();
  const p = pick(e);
  if (!p) return;
  let near = null, best = 0.62;
  for (const a of G.atoms) { const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < best) { best = d; near = a; } }
  if (near) select(near);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p, atom: near || G.sel, onAtom: !!near };
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) < 16) return;
  const a = drag.atom;
  drag = null;
  if (a) push(a, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
});
stage.addEventListener('pointerup', () => {
  if (drag && !drag.onAtom && G.sel) {      // tap on a cell in the same row or column
    const x = Math.round(drag.p.x), y = Math.round(drag.p.y), a = G.sel;
    if (y === a.y && x !== a.x) push(a, x > a.x ? 'R' : 'L');
    else if (x === a.x && y !== a.y) push(a, y > a.y ? 'D' : 'U');
  }
  drag = null;
});
stage.addEventListener('pointercancel', () => { drag = null; });

const ARROWS = { ArrowUp: 'U', ArrowRight: 'R', ArrowDown: 'D', ArrowLeft: 'L' };
addEventListener('keydown', e => {
  if ($('splash') || e.ctrlKey || e.metaKey || e.altKey || $('settings').open || $('about').open) return;
  if (G.mode === 'menu') {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); choose((chosen + d + levels.length) % levels.length, true); }
    else if (e.key === 'Enter' && !document.activeElement?.matches('button')) openLevel(chosen);
    return;
  }
  if (!$('dialog').hidden) return;
  if (ARROWS[e.key]) {
    e.preventDefault();
    if (G.mode === 'play') { if (G.sel) push(G.sel, ARROWS[e.key]); else select(G.atoms[0]); }
  } else if (e.key === ' ' && !document.activeElement?.matches('button')) {
    e.preventDefault();
    const order = [...G.atoms].sort((a, b) => a.y - b.y || a.x - b.x), n = order.length;
    select(order[(order.indexOf(G.sel) + (e.shiftKey ? n - 1 : 1) + n) % n]);
  } else if (e.key.toLowerCase() === 'z' || e.key === 'Backspace') undo();
  else if (e.key.toLowerCase() === 'r' && !e.repeat) reset();
  else if (e.key === 'Escape') openMenu();
});

$('back').onclick = openMenu;
$('undo').onclick = undo;
$('restart').onclick = () => reset();
$('demo').onclick = askDemo;
// after a mouse click, Space should select an atom, not press the button again
document.querySelector('#game nav').addEventListener('click', e => { if (e.detail) document.activeElement.blur(); });

/* ================= main loop ================= */

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', () => {
  resize();
  if (G.mode === 'menu') return;
  frameGame();
  const r = $('goal').getBoundingClientRect();
  snapshot(G.level, $('goal'), r.width, r.height, 62);
});

let prev = 0, spin = 0, loading = true;
function step(dt) {
  for (const t of [...tweens]) {
    if (!tweens.includes(t)) continue;      // removed mid-frame
    t.t += dt * 1000;
    const k = Math.min(1, t.t / t.ms);
    t.step(k);
    if (k === 1) { const i = tweens.indexOf(t); if (i >= 0) tweens.splice(i, 1); t.done?.(); }
  }
  spin += CALM ? 0 : dt;
  if (G.mode === 'menu') return stepLobby(dt);
  if (G.started && !$('settings').open && (G.mode === 'play' || G.mode === 'demo')) {
    const before = Math.floor(G.time);
    G.time += dt;
    drawClock();
    if (Math.floor(G.time) !== before) {
      const left = limitOf(G.level) - Math.floor(G.time);
      if (save.timed && G.mode === 'play') {
        if (left <= 0) return lose();
        if (left <= 10) Sound.tick();
      }
      hud();
    }
  }
  for (const a of G.atoms) if (G.mode !== 'won') {   // the selected atom hovers
    const y = ATOM_Y + (a === G.sel ? 0.1 + 0.025 * Math.sin(spin * 5) : 0);
    a.root.position.y += (y - a.root.position.y) * Math.min(1, dt * 14);
  }
  mustard.opacity = 0.75 + 0.25 * Math.sin(spin * 5);
  if (G.mode === 'won') winGroup.rotation.set(0.12 + 0.12 * Math.sin(spin * 0.9), Math.sin(spin * 0.6) * 0.45, 0.22 * Math.sin(spin * 0.75));
  stepSparks(dt);
}
function draw() {
  if (G.mode === 'menu') drawLobby(); else renderer.render(board.scene, camera);
}
function loop(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  step(dt);
  if (thumbs.length) drawThumbs(loading ? 40 : 6);
  draw();
  if (loading) reveal();
  requestAnimationFrame(loop);
}

Sound.on = save.sound; Music.on = save.music; Music.volume = save.volume;
resize();
buildLobby();
buildMenu();
setLanguage(save.lang);
openMenu();
thumbs = levels.map((_, i) => i).sort((a, b) => Math.abs(a - chosen) - Math.abs(b - chosen));   // nearest cards first
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (navigator.userActivation?.isActive ?? true) Music.start(); });
requestAnimationFrame(loop);

// installed or opened from the web, the game also works offline
if (location.protocol !== 'file:') navigator.serviceWorker?.register('sw.js').catch(() => {});
