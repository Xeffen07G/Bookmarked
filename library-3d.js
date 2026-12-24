/* =========================================================================
   BOOKMARKED — Multi-Room 3D Virtual Library World (Three.js 0.160.0)
   Rooms:
     - Main Hall (Center): Stage + interactive Screen, Seats, Reading Circle,
       Events Board, and South Check-in Lobby.
     - Bookshelf Room (West Wing): Dedicated room with 32 grabbable books
       from data.js + 3 study tables where you can place & read books.
     - Reading Cafe (East Wing): Espresso counter (order 3D drinks!) +
       4 cafe tables where you can place books & read with coffee.
   Features:
     - Realtime people entering & leaving via realtime.js (no fake bots)
     - 4 Camera Views: Orbit (1), Eagle Eye (2), Screen (3), Person (4)
     - Grab books -> carry in hand -> place on tables -> read
     - Check-in Desk guestbook, Events .ics download, Mic & Jitsi calls, Chat
   ========================================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RealtimeWorld } from './realtime.js';

const BOOKS = (window.BOOKMARKED_DATA && window.BOOKMARKED_DATA.books) || [];
const RT_CONFIG = window.BOOKMARKED_REALTIME || {};
const realtime = new RealtimeWorld(RT_CONFIG);

/* -------------------------------------------------------------------------
   0. DOM REFERENCES (null-guarded for library.html compatibility)
   ------------------------------------------------------------------------- */
const canvas = document.getElementById('world-canvas');
const labelsLayer = document.getElementById('labels-layer');
const toastStack = document.getElementById('toast-stack');
const tooltip = document.getElementById('hover-tooltip');
const zoneIndicator = document.getElementById('zone-indicator');
const liveStatusEl = document.getElementById('live-status');
const onlineCountEl = document.getElementById('online-count');

const entryOverlay = document.getElementById('entry-overlay');
const charNameInput = document.getElementById('char-name');
const entrySwatches = document.getElementById('entry-swatches');
const styleButtons = document.querySelectorAll('.style-btn[data-style]');
const startZoneSelect = document.getElementById('start-zone');
const enterHouseBtn = document.getElementById('enter-house-btn');

const camButtons = document.querySelectorAll('.cam-btn[data-cam]');
const musicBtn = document.getElementById('music-btn');
const avatarBtn = document.getElementById('avatar-btn');
const sitBtn = document.getElementById('sit-toggle-btn');

const carryBar = document.getElementById('carry-bar');
const carryLabel = document.getElementById('carry-label');
const carryReadBtn = document.getElementById('carry-read-btn');
const carryReturnBtn = document.getElementById('carry-return-btn');
const carryDropDrinkBtn = document.getElementById('carry-drop-drink-btn');

const zoneCallBanner = document.getElementById('zone-call-banner');
const zoneCallText = document.getElementById('zone-call-text');
const zoneCallJoin = document.getElementById('zone-call-join');

const micBtn = document.getElementById('mic-btn');
const callBtn = document.getElementById('call-btn');
const chatBtn = document.getElementById('chat-btn');
const chatDrawer = document.getElementById('chat-drawer');
const chatClose = document.getElementById('chat-close');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

const modal = document.getElementById('station-modal');
const modalTag = document.getElementById('station-tag');
const modalTitle = document.getElementById('station-title');
const modalBody = document.getElementById('station-body');
const modalClose = document.getElementById('station-close');

/* -------------------------------------------------------------------------
   1. RENDERER, SCENE, LIGHTING & CAMERA
   ------------------------------------------------------------------------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07191F);
scene.fog = new THREE.Fog(0x07191F, 48, 108);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);
const DEFAULT_CAM_OFFSET = new THREE.Vector3(15, 16, 20);
camera.position.set(22, 22, 27);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.45;
controls.minPolarAngle = Math.PI * 0.08;
controls.minDistance = 5;
controls.maxDistance = 58;
controls.target.set(0, 1, 0);

// Lighting
scene.add(new THREE.HemisphereLight(0xF6F1E7, 0x0B3C49, 1.0));

const keyLight = new THREE.DirectionalLight(0xFFF6E6, 1.35);
keyLight.position.set(20, 34, 24);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 4;
keyLight.shadow.camera.far = 95;
keyLight.shadow.camera.left = -30;
keyLight.shadow.camera.right = 30;
keyLight.shadow.camera.top = 26;
keyLight.shadow.camera.bottom = -26;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const cafeWarmLight = new THREE.PointLight(0xFFB35C, 2.2, 22);
cafeWarmLight.position.set(15, 5.5, -1);
scene.add(cafeWarmLight);

const booksWarmLight = new THREE.PointLight(0xF2B544, 1.9, 22);
booksWarmLight.position.set(-15, 5.8, -1.5);
scene.add(booksWarmLight);

const screenGlow = new THREE.PointLight(0xF2B544, 1.4, 16);
screenGlow.position.set(0, 4.4, -9.2);
scene.add(screenGlow);

/* -------------------------------------------------------------------------
   2. HELPERS: TEXTURES, ESCAPING, TOASTS, LABELS, VOXEL AVATAR
   ------------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function showToast(text, kind = '') {
  if (!toastStack) return;
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = text;
  toastStack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s ease';
    setTimeout(() => el.remove(), 320);
  }, 3600);
}

function addChatMessage(sender, text, isSystem = false) {
  if (!chatMessages) return;
  const div = document.createElement('div');
  div.className = isSystem ? 'chat-msg system' : 'chat-msg';
  if (isSystem) {
    div.textContent = text;
  } else {
    const strong = document.createElement('strong');
    strong.textContent = sender;
    div.appendChild(strong);
    div.appendChild(document.createTextNode(text));
  }
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function makeSignTexture(heading, title, subtitle, bg = '#0B3C49', accent = '#F2B544') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 976, 464);

  ctx.fillStyle = '#C4161C';
  ctx.fillRect(422, 108, 180, 6);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 32px "Source Sans 3", sans-serif';
  ctx.fillText(heading, 512, 168);

  ctx.fillStyle = '#F6F1E7';
  ctx.font = '700 84px "Libre Baskerville", Georgia, serif';
  ctx.fillText(title, 512, 286);

  ctx.fillStyle = 'rgba(246, 241, 231, 0.88)';
  ctx.font = '600 28px "Source Sans 3", sans-serif';
  ctx.fillText(subtitle, 512, 368);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCafeFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const size = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#EADFCF' : '#7A3E2B';
      ctx.fillRect(x * size, y * size, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  return tex;
}

const floatingLabels = [];
function addWorldLabel(text, position, cls = '', hasDot = false) {
  if (!labelsLayer) return null;
  const el = document.createElement('div');
  el.className = `world-label ${cls}`.trim();
  el.innerHTML = hasDot ? `<span class="dot"></span>${escapeHtml(text)}` : escapeHtml(text);
  labelsLayer.appendChild(el);
  const item = { el, pos: position.clone(), follow: null, offsetY: 0 };
  floatingLabels.push(item);
  return item;
}

function addAvatarLabel(text, targetObj, cls = 'player-tag') {
  if (!labelsLayer) return null;
  const el = document.createElement('div');
  el.className = `world-label ${cls}`;
  el.textContent = text;
  labelsLayer.appendChild(el);
  const item = { el, pos: new THREE.Vector3(), follow: targetObj, offsetY: 2.35 };
  floatingLabels.push(item);
  return item;
}

function removeFloatingLabel(item) {
  if (!item) return;
  item.el.remove();
  const idx = floatingLabels.indexOf(item);
  if (idx !== -1) floatingLabels.splice(idx, 1);
}

function createVoxelAvatar({ shirt = '#C4161C', pants = '#141414', skin = '#F0C7A8', hair = '#231F20', hasCap = false, hasGlasses = false } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.78 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x141414 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xF2B544, roughness: 0.4, metalness: 0.35 });

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  body.add(head);

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.04), eyeMat);
  eyeL.position.set(-0.12, 1.56, 0.28);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.12;
  body.add(eyeL, eyeR);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), hairMat);
  cap.position.y = 1.82;
  cap.castShadow = true;
  body.add(cap);

  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.28), hairMat);
  brim.position.set(0, 1.74, 0.36);
  brim.visible = hasCap;
  body.add(brim);

  const glasses = new THREE.Group();
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.05), frameMat);
  lensL.position.set(-0.13, 1.56, 0.295);
  const lensR = lensL.clone();
  lensR.position.x = 0.13;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), frameMat);
  bridge.position.set(0, 1.58, 0.295);
  glasses.add(lensL, lensR, bridge);
  glasses.visible = hasGlasses;
  body.add(glasses);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.34), shirtMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  body.add(torso);

  const armGeo = new THREE.BoxGeometry(0.2, 0.56, 0.2);
  armGeo.translate(0, -0.22, 0);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.4, 1.18, 0);
  armL.castShadow = true;
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armR.position.set(0.4, 1.18, 0);
  armR.castShadow = true;

  // Held Book (attached to right hand)
  const heldBookMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.6 });
  const heldBookMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.1), heldBookMat);
  heldBookMesh.position.set(0.04, -0.44, 0.22);
  heldBookMesh.rotation.x = -0.5;
  heldBookMesh.visible = false;
  armR.add(heldBookMesh);

  // Held Drink Cup (attached to left hand)
  const cupGroup = new THREE.Group();
  const cupBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.07, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.5 })
  );
  const cupLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10),
    new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.6 })
  );
  cupLid.position.y = 0.12;
  const cupSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.08, 0.09, 10),
    new THREE.MeshStandardMaterial({ color: 0xD96B27, roughness: 0.7 })
  );
  cupGroup.add(cupBody, cupLid, cupSleeve);
  cupGroup.position.set(-0.04, -0.46, 0.16);
  cupGroup.visible = false;
  armL.add(cupGroup);

  body.add(armL, armR);

  const legGeo = new THREE.BoxGeometry(0.24, 0.54, 0.24);
  legGeo.translate(0, -0.27, 0);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.15, 0.6, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.15, 0.6, 0);
  legR.castShadow = true;

  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.34), shoeMat);
  shoeL.position.set(0, -0.54, 0.06);
  const shoeR = shoeL.clone();
  legL.add(shoeL);
  legR.add(shoeR);
  body.add(legL, legR);

  root.userData = {
    body, torso, armL, armR, legL, legR,
    shirtMat, brim, glasses,
    heldBookMesh, heldBookMat, cupGroup,
    phase: Math.random() * Math.PI * 2
  };
  return root;
}

function applyAvatarPose(avatar, state, t, hasBook = false, hasDrink = false) {
  const { body, armL, armR, legL, legR, phase } = avatar.userData;
  if (state === 'sit') {
    body.position.y = -0.22;
    legL.rotation.x = -Math.PI / 2.05;
    legR.rotation.x = -Math.PI / 2.05;
    armL.rotation.x = hasDrink ? -0.9 : -0.35;
    armR.rotation.x = hasBook ? -0.95 : -0.35;
  } else if (state === 'walk') {
    const swing = Math.sin(t * 10 + phase) * 0.55;
    body.position.y = Math.abs(Math.sin(t * 10 + phase)) * 0.06;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = hasDrink ? -0.85 : -swing * 0.8;
    armR.rotation.x = hasBook ? -0.9 : swing * 0.8;
  } else {
    body.position.y = Math.sin(t * 2 + phase) * 0.025;
    legL.rotation.x = 0;
    legR.rotation.x = 0;
    armL.rotation.x = hasDrink ? -0.85 : Math.sin(t * 1.5 + phase) * 0.04;
    armR.rotation.x = hasBook ? -0.9 : -Math.sin(t * 1.5 + phase) * 0.04;
  }
}

/* -------------------------------------------------------------------------
   3. ARCHITECTURAL WORLD BUILDER
   Main Hall (Center) | Bookshelf Room (West) | Reading Cafe (East)
   ------------------------------------------------------------------------- */
const interactives = [];
const walkFloors = [];
const seats = [];
const tables = []; // { id, label, room, pos, surfaceY, slots: [...], placedBook: { bookId, mesh } }
const shelfSpinesById = new Map();

function registerInteractive(obj, label, onActivate) {
  obj.userData.label = label;
  obj.userData.onActivate = onActivate;
  interactives.push(obj);
}

const wallMat = new THREE.MeshStandardMaterial({ color: 0x0B3C49, roughness: 0.82 });
const wallCreamMat = new THREE.MeshStandardMaterial({ color: 0xE6DDD0, roughness: 0.85 });
const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.72 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0x70482E, roughness: 0.78 });
const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x8F5E38, roughness: 0.74 });
const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xF2B544, roughness: 0.58 });

function addWall(x, y, z, w, h, d, mat = wallMat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// --- A. FLOORS FOR ALL 3 ROOMS ---
// Main Hall (Center X: -8..+8, Z: -13..+13)
const mainFloor = new THREE.Mesh(
  new THREE.BoxGeometry(16, 0.5, 26),
  new THREE.MeshStandardMaterial({ color: 0x0E4A5A, roughness: 0.86 })
);
mainFloor.position.set(0, -0.25, 0);
mainFloor.receiveShadow = true;
scene.add(mainFloor);
walkFloors.push(mainFloor);

const mainGrid = new THREE.GridHelper(16, 16, 0x1E6B7D, 0x135666);
mainGrid.position.set(0, 0.01, 0);
scene.add(mainGrid);

// Bookshelf Room (West Wing X: -22..-8, Z: -13..+10)
const booksFloor = new THREE.Mesh(
  new THREE.BoxGeometry(14, 0.5, 23),
  new THREE.MeshStandardMaterial({ color: 0x5B3B28, roughness: 0.82 })
);
booksFloor.position.set(-15, -0.25, -1.5);
booksFloor.receiveShadow = true;
scene.add(booksFloor);
walkFloors.push(booksFloor);

// Woven rug in Bookshelf Room
const rug = new THREE.Mesh(
  new THREE.BoxGeometry(9.2, 0.04, 11.4),
  new THREE.MeshStandardMaterial({ color: 0x9E2024, roughness: 0.95 })
);
rug.position.set(-15, 0.02, 0.5);
rug.receiveShadow = true;
scene.add(rug);

// Reading Cafe (East Wing X: +8..+22, Z: -13..+10)
const cafeFloor = new THREE.Mesh(
  new THREE.BoxGeometry(14, 0.5, 23),
  new THREE.MeshStandardMaterial({ map: makeCafeFloorTexture(), roughness: 0.8 })
);
cafeFloor.position.set(15, -0.25, -1.5);
cafeFloor.receiveShadow = true;
scene.add(cafeFloor);
walkFloors.push(cafeFloor);

// --- B. BACK & DIVIDER WALLS WITH WIDE ARCHWAYS ---
// Back north wall across entire campus (low cutaway so dollhouse view stays open)
addWall(0, 2.2, -13.15, 44.6, 4.4, 0.4, wallMat);
// Outer West & East low walls
addWall(-22.15, 1.8, -1.5, 0.35, 3.6, 23.4, woodMat);
addWall(22.15, 1.8, -1.5, 0.35, 3.6, 23.4, wallCreamMat);
// Front curb borders
addWall(-15, 0.3, 10.15, 14.3, 0.6, 0.35, darkTrimMat);
addWall(15, 0.3, 10.15, 14.3, 0.6, 0.35, darkTrimMat);
addWall(0, 0.3, 13.15, 16.4, 0.6, 0.35, darkTrimMat);

// Divider Wall: Main Hall <-> Bookshelf Room (Archway open Z: -1..+5)
addWall(-8, 1.9, -7.2, 0.35, 3.8, 12.0, woodMat);
addWall(-8, 1.9, 7.6, 0.35, 3.8, 5.2, woodMat);
addWall(-8, 3.6, 1.9, 0.4, 0.5, 6.4, marigoldMat);
addWorldLabel('BOOKSHELF ROOM', new THREE.Vector3(-8, 4.2, 1.9), 'room-sign');

// Divider Wall: Main Hall <-> Reading Cafe (Archway open Z: -1..+5)
addWall(8, 1.9, -7.2, 0.35, 3.8, 12.0, wallCreamMat);
addWall(8, 1.9, 7.6, 0.35, 3.8, 5.2, wallCreamMat);
addWall(8, 3.6, 1.9, 0.4, 0.5, 6.4, marigoldMat);
addWorldLabel('READING CAFE', new THREE.Vector3(8, 4.2, 1.9), 'room-sign');

// --- ARCHITECTURAL CAMPUS POLISH: COURTYARD, RUNNER, WINDOWS, LADDER, LAMPS & PLANTS ---
// Compact plinth base framing the 3-room building (zero wasted empty space!)
const terrace = new THREE.Mesh(
  new THREE.BoxGeometry(46.5, 0.45, 28.5),
  new THREE.MeshStandardMaterial({ color: 0x09242C, roughness: 0.92 })
);
terrace.position.set(0, -0.72, -0.2);
terrace.receiveShadow = true;
scene.add(terrace);

// --- SUPERMARKET TOGETHER-STYLE DENSE INTERIOR PROPS ---
// Helper: stacked mini books block
function addBookStack(x, y, z, colors = [0xC4161C, 0xF2B544, 0x0B3C49, 0xF6F1E7]) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  colors.forEach((col, i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(0.46 - i * 0.03, 0.11, 0.36 - i * 0.02),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })
    );
    b.position.y = i * 0.115 + 0.055;
    b.rotation.y = (i % 2 === 0 ? 0.15 : -0.18);
    b.castShadow = true;
    g.add(b);
  });
  scene.add(g);
}

// 1. Check-in Lobby: Book Return Drop Box, Arrival Crates & Lobby Bench
const dropBox = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 1.35, 0.95),
  new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.65 })
);
dropBox.position.set(3.2, 0.675, 11.4);
dropBox.castShadow = true;
const dropSlot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.08), marigoldMat);
dropSlot.position.set(3.2, 1.08, 10.91);
scene.add(dropBox, dropSlot);
addWorldLabel('Book Return', new THREE.Vector3(3.2, 1.9, 11.4));
registerInteractive(dropBox, 'Book Return Drop Box (Return held book)', () => {
  if (heldBook) returnBookToShelf(heldBook, true);
  else showToast('Carry a book here anytime to return it!');
});

// Wooden arrival book crates (like restocking boxes!)
[[-5.2, 11.1], [-4.1, 11.2], [-4.7, 10.2]].forEach(([cx, cz], idx) => {
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.56, 0.72),
    idx === 2 ? warmWoodMat : woodMat
  );
  crate.position.set(cx, 0.28, cz);
  crate.castShadow = true;
  scene.add(crate);
  addBookStack(cx, 0.56, cz, [0xC4161C, 0xF2B544]);
});

// Welcome Bench with stacked reads
const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.75), warmWoodMat);
bench.position.set(4.8, 0.225, 9.2);
bench.castShadow = true;
scene.add(bench);
addBookStack(5.5, 0.45, 9.2, [0x0B3C49, 0xF6F1E7, 0xF2B544]);

// 2. Main Hall: Stage Speakers, Lectern & Book Swap Cart beside Reading Circle
[-6.0, 6.0].forEach((sx) => {
  const spk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.85, 0.85), darkTrimMat);
  spk.position.set(sx, 1.65, -9.8);
  spk.castShadow = true;
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14),
    new THREE.MeshStandardMaterial({ color: 0x2B2B2B, roughness: 0.6 })
  );
  cone.rotation.x = Math.PI / 2;
  cone.position.set(sx, 1.95, -9.36);
  scene.add(spk, cone);
});
// Stage Lectern / Podium
const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 0.65), warmWoodMat);
lectern.position.set(-2.6, 1.38, -8.5);
lectern.castShadow = true;
scene.add(lectern);

// Wooden Book Swap Cart right beside Reading Circle
const swapCart = new THREE.Group();
swapCart.position.set(0.5, 0, 5.2);
const cartBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.82, 0.9), warmWoodMat);
cartBody.position.y = 0.56;
cartBody.castShadow = true;
const cartShelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.72), marigoldMat);
cartShelf.position.y = 1.02;
swapCart.add(cartBody, cartShelf);
scene.add(swapCart);
addBookStack(0.1, 1.07, 5.2, [0xC4161C, 0xF6F1E7, 0x0B3C49]);
addBookStack(0.9, 1.07, 5.2, [0xF2B544, 0x141414, 0xC4161C]);
addWorldLabel('Swap Cart', new THREE.Vector3(0.5, 2.0, 5.2));

// Floor pillows around Reading Circle
[0, 1, 2, 3, 4, 5].forEach((i) => {
  const a = (i / 6) * Math.PI * 2;
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.2, 0.72),
    new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xC4161C : 0xF2B544, roughness: 0.9 })
  );
  pillow.position.set(3.8 + Math.cos(a) * 1.9, 0.1, 5.2 + Math.sin(a) * 1.9);
  pillow.rotation.y = -a;
  pillow.castShadow = true;
  scene.add(pillow);
});

// 3. Bookshelf Room: Staff Picks Island Table, Reading Armchair & Floor Lamp
const island = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 1.4), warmWoodMat);
island.position.set(-10.8, 0.425, -4.6);
island.castShadow = true;
island.receiveShadow = true;
scene.add(island);
addBookStack(-11.7, 0.85, -4.6, [0xC4161C, 0xF2B544, 0xF6F1E7]);
addBookStack(-10.8, 0.85, -4.6, [0x0B3C49, 0xC4161C]);
addBookStack(-9.9, 0.85, -4.6, [0xF2B544, 0x0B3C49, 0xF6F1E7, 0x141414]);
addWorldLabel('Staff Picks', new THREE.Vector3(-10.8, 1.85, -4.6));

// Cozy Corner Armchair + Brass Floor Lamp (Southwest Bookshelf Room)
const armchair = new THREE.Group();
armchair.position.set(-18.8, 0, 8.2);
armchair.rotation.y = Math.PI * 0.75;
const acSeat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 1.05), seatMat);
acSeat.position.y = 0.25;
const acBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.26), seatMat);
acBack.position.set(0, 0.65, -0.4);
armchair.add(acSeat, acBack);
scene.add(armchair);

const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 8), darkTrimMat);
lampPole.position.set(-19.8, 1.1, 7.6);
const lampShade = new THREE.Mesh(
  new THREE.ConeGeometry(0.42, 0.45, 10, 1, true),
  new THREE.MeshStandardMaterial({ color: 0xF2B544, side: THREE.DoubleSide })
);
lampShade.position.set(-19.8, 2.25, 7.6);
scene.add(lampPole, lampShade);

// 4. Reading Cafe: Espresso Barstools, Condiment Station & Magazine Rack
[13.4, 15.6].forEach((bx) => {
  const bst = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.72, 12), seatMat);
  bst.position.set(bx, 0.36, -7.8);
  bst.castShadow = true;
  scene.add(bst);
});
const condimentBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.05, 2.2), woodMat);
condimentBar.position.set(20.9, 0.525, -4.5);
condimentBar.castShadow = true;
scene.add(condimentBar);
addBookStack(20.9, 1.05, -4.5, [0xF6F1E7, 0xC4161C]);

// Chalkboard A-frame welcome sign by the Cafe archway
const aFrame = new THREE.Mesh(
  new THREE.BoxGeometry(0.95, 1.15, 0.14),
  new THREE.MeshStandardMaterial({ color: 0x1E2528, roughness: 0.85 })
);
aFrame.position.set(9.4, 0.58, 6.2);
aFrame.rotation.y = -0.35;
aFrame.castShadow = true;
scene.add(aFrame);
addWorldLabel('Chai & Reads', new THREE.Vector3(9.4, 1.65, 6.2));

// Tiny warm candle jars on Cafe Tables
[[12.6, -2.5], [17.6, -2.5], [12.6, 4.2], [17.6, 4.2]].forEach(([cx, cz]) => {
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8),
    new THREE.MeshBasicMaterial({ color: 0xFFE39B })
  );
  candle.position.set(cx + 0.52, 0.96, cz + 0.42);
  scene.add(candle);
});

// Crimson aisle runner carpet with marigold trim (Lobby -> Main Stage)
const runner = new THREE.Mesh(
  new THREE.BoxGeometry(2.6, 0.03, 16.5),
  new THREE.MeshStandardMaterial({ color: 0x8F151A, roughness: 0.94 })
);
runner.position.set(0, 0.015, 2.2);
runner.receiveShadow = true;
scene.add(runner);

const runnerTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 16.5), marigoldMat);
runnerTrimL.position.set(-1.3, 0.016, 2.2);
const runnerTrimR = runnerTrimL.clone();
runnerTrimR.position.x = 1.3;
scene.add(runnerTrimL, runnerTrimR);

// Framed warm-lit library windows on north wall (Bookshelf Room)
const windowGlassMat = new THREE.MeshBasicMaterial({ color: 0xFBE4B0 });
[-18.8, -11.4].forEach((wx) => {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.4, 0.18), darkTrimMat);
  frame.position.set(wx, 2.8, -12.92);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.05), windowGlassMat);
  pane.position.set(wx, 2.8, -12.82);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.05, 0.08), darkTrimMat);
  barV.position.set(wx, 2.8, -12.8);
  const barH = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.08), darkTrimMat);
  barH.position.set(wx, 2.8, -12.8);
  scene.add(frame, pane, barV, barH);
});

// Stylized low-poly potted plants & courtyard trees
function addPlant(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.28, 0.52, 8),
    new THREE.MeshStandardMaterial({ color: 0xB85D3B, roughness: 0.8 })
  );
  pot.position.y = 0.26;
  pot.castShadow = true;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.7, 6),
    woodMat
  );
  trunk.position.y = 0.76;
  const foliage1 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.56, 0),
    new THREE.MeshStandardMaterial({ color: 0x2F6F4E, roughness: 0.85 })
  );
  foliage1.position.y = 1.38;
  foliage1.castShadow = true;
  const foliage2 = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.36, 0),
    new THREE.MeshStandardMaterial({ color: 0x3D8A61, roughness: 0.85 })
  );
  foliage2.position.set(0.28, 1.65, -0.1);
  foliage2.castShadow = true;
  g.add(pot, trunk, foliage1, foliage2);
  scene.add(g);
}
addPlant(-6.6, 11.4, 1.0);
addPlant(6.6, 11.4, 1.0);
addPlant(-20.4, 8.6, 0.95);
addPlant(20.4, 8.6, 0.95);
addPlant(20.2, -9.2, 0.95);
addPlant(-9.8, -10.8, 0.9);

// Warm hanging pendant lamps (Cafe + Bookshelf study tables + Check-in)
function addPendantLamp(x, z, height = 4.6) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 6), darkTrimMat);
  cord.position.set(x, height + 0.8, z);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.36, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xC99738, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide })
  );
  shade.position.set(x, height, z);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xFFE6A3 })
  );
  bulb.position.set(x, height - 0.14, z);
  scene.add(cord, shade, bulb);
}
addPendantLamp(-14.8, -3.2, 4.3);
addPendantLamp(-14.8, 1.4, 4.3);
addPendantLamp(-14.8, 5.8, 4.3);
addPendantLamp(12.6, -2.5, 4.2);
addPendantLamp(17.6, -2.5, 4.2);
addPendantLamp(12.6, 4.2, 4.2);
addPendantLamp(17.6, 4.2, 4.2);
addPendantLamp(-2.2, 9.2, 4.2);

// Warm string-light fairy bulbs over the Cafe archway
for (let i = 0; i < 6; i++) {
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xFFD984 })
  );
  bulb.position.set(8.05, 3.3, -0.7 + i * 1.05);
  scene.add(bulb);
}

// Floating warm dust / sunbeam motes across Bookshelf Room & Reading Cafe
const moteCount = 60;
const motePositions = new Float32Array(moteCount * 3);
for (let i = 0; i < moteCount; i++) {
  const inCafe = i % 2 === 0;
  motePositions[i * 3] = (inCafe ? 15 : -15) + (Math.random() - 0.5) * 11;
  motePositions[i * 3 + 1] = 0.8 + Math.random() * 4.2;
  motePositions[i * 3 + 2] = -2 + (Math.random() - 0.5) * 14;
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
const dustMotes = new THREE.Points(
  moteGeo,
  new THREE.PointsMaterial({ color: 0xFFE6A3, size: 0.11, transparent: true, opacity: 0.65 })
);
scene.add(dustMotes);

// --- C. MAIN HALL: STAGE + INTERACTIVE MULTI-SLIDE SCREEN ---
const stage = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.75, 4.6), darkTrimMat);
stage.position.set(0, 0.375, -10.2);
stage.castShadow = true;
stage.receiveShadow = true;
scene.add(stage);

for (let s = 0; s < 3; s++) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.24, 0.42), darkTrimMat);
  step.position.set(0, 0.12 + s * 0.24, -7.1 - s * 0.38);
  step.receiveShadow = true;
  scene.add(step);
}

const SCREEN_SLIDES = [
  { h: 'Welcome to', t: 'BOOKMARKED', s: 'Click screen to switch slide · Different Readers. Shared Stories.' },
  { h: 'Currently Reading', t: 'The Shadow Lines', s: 'Amitav Ghosh · Monthly discussion Dec 20 at 4:30 PM' },
  { h: 'West Wing', t: 'Grab a Book', s: 'Walk to Bookshelf Room, click any spine & place on a table' },
  { h: 'East Wing', t: 'Reading Cafe', s: 'Order Coffee, Chai or Matcha & read by the warm lights' }
];
let currentSlideIdx = 0;

const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.8, 0.36), darkTrimMat);
screenFrame.position.set(0, 3.8, -12.35);
screenFrame.castShadow = true;
scene.add(screenFrame);

const screenMat = new THREE.MeshBasicMaterial({
  map: makeSignTexture(SCREEN_SLIDES[0].h, SCREEN_SLIDES[0].t, SCREEN_SLIDES[0].s)
});
const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 5.2), screenMat);
screenFace.position.set(0, 3.8, -12.15);
scene.add(screenFace);

function setScreenSlide(idx, broadcast = false) {
  currentSlideIdx = ((idx % SCREEN_SLIDES.length) + SCREEN_SLIDES.length) % SCREEN_SLIDES.length;
  const sl = SCREEN_SLIDES[currentSlideIdx];
  screenMat.map.dispose();
  screenMat.map = makeSignTexture(sl.h, sl.t, sl.s);
  screenMat.needsUpdate = true;
  if (broadcast) realtime.send('screen_slide', { idx: currentSlideIdx });
}

registerInteractive(screenFace, 'Main Screen (Click to switch slide)', () => {
  setScreenSlide(currentSlideIdx + 1, true);
  showToast(`Screen slide: ${SCREEN_SLIDES[currentSlideIdx].t}`);
});

// Auditorium Seats (3 rows x 6 chairs)
const seatMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.72 });
for (let row = 0; row < 3; row++) {
  const z = -4.2 + row * 1.9;
  for (let col = 0; col < 6; col++) {
    const x = col < 3 ? -4.9 + col * 1.4 : 2.1 + (col - 3) * 1.4;
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.76), seatMat);
    cushion.position.y = 0.22;
    cushion.castShadow = true;
    cushion.receiveShadow = true;

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.15), seatMat);
    back.position.set(0, 0.5, 0.31);
    back.castShadow = true;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.08, 0.8), darkTrimMat);
    base.position.y = 0.04;

    chair.add(cushion, back, base);
    scene.add(chair);

    const seatData = { pos: new THREE.Vector3(x, 0, z), facingYaw: Math.PI, occupied: false };
    seats.push(seatData);
    registerInteractive(cushion, 'Click to sit in seat', () => walkToSeat(seatData));
  }
}

// Reading Circle Zone (Main Hall center-right)
const circleRing = new THREE.Mesh(
  new THREE.RingGeometry(2.25, 2.4, 42),
  new THREE.MeshBasicMaterial({ color: 0xF2B544, side: THREE.DoubleSide })
);
circleRing.rotation.x = -Math.PI / 2;
circleRing.position.set(3.8, 0.03, 5.2);
scene.add(circleRing);
addWorldLabel('Reading Circle (Call)', new THREE.Vector3(3.8, 2.4, 5.2), '', true);

// Events Board (Main Hall left-north wall)
const eventsBoard = new THREE.Mesh(
  new THREE.BoxGeometry(0.24, 2.4, 3.8),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('Notice Board', 'EVENTS', 'Dec 20 · Jan 12 · Jan 28') })
);
eventsBoard.position.set(-7.65, 2.1, -6.5);
eventsBoard.castShadow = true;
scene.add(eventsBoard);
addWorldLabel('Events Board', new THREE.Vector3(-7.4, 3.65, -6.5));

function downloadNextMeetupICS() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BOOKMARKED//TIU WB//EN',
    'BEGIN:VEVENT',
    'DTSTART:20261220T110000Z', 'DTEND:20261220T123000Z',
    'SUMMARY:BOOKMARKED Monthly Book Circle — The Shadow Lines',
    'LOCATION:School of the Future, Room 302, TIU WB',
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bookmarked-meetup-dec-20.ics';
  a.click();
  URL.revokeObjectURL(a.href);
}

registerInteractive(eventsBoard, 'Events Board (Click for schedule & .ics)', () => {
  openModal('Events', 'Upcoming Meetups', `
    <p><strong>Dec 20, 2026 · 4:30 PM:</strong> Monthly Book Circle — <em>The Shadow Lines</em> (Room 302, TIU WB)</p>
    <p><strong>Jan 12, 2027 · 3:30 PM:</strong> Blind Date With a Book — Winter Swap</p>
    <p><strong>Jan 28, 2027 · 5:00 PM:</strong> Verse &amp; Chai Poetry Evening</p>
    <button type="button" id="ics-download-btn" class="station-cta">Download .ics Calendar Invite</button>
  `);
  const btn = document.getElementById('ics-download-btn');
  if (btn) btn.addEventListener('click', downloadNextMeetupICS);
});

// --- D. SOUTH CHECK-IN LOBBY DESK ---
const welcomeMat = new THREE.Mesh(
  new THREE.BoxGeometry(3.8, 0.04, 1.8),
  new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.95 })
);
welcomeMat.position.set(0, 0.02, 11.7);
scene.add(welcomeMat);

const checkinDesk = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 1.15, 1.3),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('Reception', 'CHECK-IN', 'Sign guestbook & get badge') })
);
checkinDesk.position.set(-2.2, 0.575, 9.2);
checkinDesk.castShadow = true;
checkinDesk.receiveShadow = true;
scene.add(checkinDesk);

const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 1.5), marigoldMat);
deskTop.position.set(-2.2, 1.18, 9.2);
scene.add(deskTop);

// Laptop / Monitor on Check-in Desk
const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.08), darkTrimMat);
monitor.position.set(-2.2, 1.55, 9.1);
scene.add(monitor);
addWorldLabel('Check-in Desk', new THREE.Vector3(-2.2, 2.3, 9.2));

const guestbook = [];
function openCheckinModal() {
  const recentHtml = guestbook.length
    ? `<div style="margin-top:1rem;padding-top:0.75rem;border-top:1px solid rgba(20,20,20,0.14);"><strong>Recent Check-ins:</strong><ul style="margin:0.4rem 0 0;padding-left:1.2rem;font-size:0.88rem;">${guestbook.slice(-6).reverse().map((g) => `<li>${escapeHtml(g.name)} (${escapeHtml(g.dept)}) — ${escapeHtml(g.time)}</li>`).join('')}</ul></div>`
    : '';
  openModal('Check-in Desk', 'Welcome to BOOKMARKED', `
    <p>Check in to stamp your visitor badge and appear in the live guestbook.</p>
    <form id="checkin-form" class="modal-form">
      <input type="text" id="ci-name" placeholder="Your Name *" required value="${escapeHtml(playerName === 'Reader' ? '' : playerName)}" />
      <input type="text" id="ci-dept" placeholder="Department / Year (e.g. CSE 2nd Yr) *" required />
      <button type="submit" class="station-cta">Check In Now</button>
      <p id="ci-msg" style="margin:0;font-weight:700;color:#0B3C49;"></p>
    </form>
    ${recentHtml}
  `);
  const form = document.getElementById('checkin-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nm = document.getElementById('ci-name').value.trim();
    const dept = document.getElementById('ci-dept').value.trim();
    if (!nm || !dept) return;
    const entry = { name: nm, dept, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    guestbook.push(entry);
    playerName = nm;
    if (playerLabel) playerLabel.el.textContent = playerName;
    if (charNameInput) charNameInput.value = playerName;
    realtime.updateLocal({ name: playerName });
    realtime.send('checkin', entry);
    addChatMessage('', `${nm} (${dept}) checked in at Reception!`, true);
    showToast(`Checked in as ${nm}`, 'join');
    document.getElementById('ci-msg').textContent = `Checked in! Enjoy the Bookshelf Room & Cafe, ${nm}.`;
  });
}
registerInteractive(checkinDesk, 'Check-in Desk (Sign guestbook)', openCheckinModal);

// --- E. READING TABLE BUILDER (Used in Bookshelf Room & Cafe) ---
function createTable(id, label, room, x, z, isCafe = false) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const topW = isCafe ? 1.7 : 2.8;
  const topD = isCafe ? 1.7 : 1.5;
  const topMat = isCafe
    ? new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.45 })
    : warmWoodMat;

  const top = new THREE.Mesh(new THREE.BoxGeometry(topW, 0.12, topD), topMat);
  top.position.y = 0.82;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const legGeo = new THREE.BoxGeometry(0.12, 0.8, 0.12);
  const lx = topW / 2 - 0.18;
  const lz = topD / 2 - 0.18;
  [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([px, pz]) => {
    const leg = new THREE.Mesh(legGeo, darkTrimMat);
    leg.position.set(px, 0.4, pz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Two cozy stools per table
  const stoolMat = new THREE.MeshStandardMaterial({ color: isCafe ? 0xC4161C : 0x0B3C49, roughness: 0.72 });
  [-topD / 2 - 0.45, topD / 2 + 0.45].forEach((sz) => {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.46, 12), stoolMat);
    stool.position.set(0, 0.23, sz);
    stool.castShadow = true;
    group.add(stool);
  });

  scene.add(group);

  const tableObj = { id, label, room, pos: new THREE.Vector3(x, 0, z), surfaceY: 0.9, placedBook: null };
  tables.push(tableObj);

  registerInteractive(top, `${label} (Click to place held book)`, () => {
    if (heldBook) {
      placeBookOnTable(heldBook, tableObj, true);
    } else if (tableObj.placedBook) {
      openBookReadingModal(tableObj.placedBook.book, tableObj);
    } else {
      showToast('Grab a book from the Bookshelf Room first!');
    }
  });
}

// --- F. WEST WING: DEDICATED BOOKSHELF ROOM (32 Grabbable Books!) ---
addWorldLabel('West Wing · Bookshelf Room', new THREE.Vector3(-15, 4.4, -10.5), 'room-sign');

function buildBookshelfRack(x, z, rotY, booksSlice) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const rackW = 6.2;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(rackW, 4.2, 0.56), darkTrimMat);
  frame.position.set(0, 2.1, -0.2);
  frame.castShadow = true;
  g.add(frame);

  [0.95, 2.15, 3.35].forEach((py) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(rackW - 0.3, 0.1, 0.68), marigoldMat);
    plank.position.set(0, py, 0.1);
    g.add(plank);
  });

  const perRow = Math.ceil(booksSlice.length / 2);
  booksSlice.forEach((book, i) => {
    const row = i < perRow ? 0 : 1;
    const col = row === 0 ? i : i - perRow;
    const baseY = row === 0 ? 1.0 : 2.2;
    const h = Math.max(0.68, Math.min(0.98, (book.height || 195) / 220));
    const w = Math.max(0.32, Math.min(0.46, (book.width || 38) / 95));

    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.44),
      new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.7 })
    );
    const stepX = (rackW - 1.1) / Math.max(1, perRow - 1);
    const startX = perRow === 1 ? 0 : -(rackW - 1.1) / 2;
    spine.position.set(startX + col * stepX, baseY + h / 2, 0.18);
    spine.castShadow = true;
    spine.userData.baseZ = 0.18;
    g.add(spine);

    shelfSpinesById.set(book.id, spine);

    registerInteractive(spine, `Grab: ${book.title} (${book.genre})`, () => {
      openBookShelfModal(book);
    });
  });

  scene.add(g);
}

// Split 32 books cleanly across 3 tall alcove bookshelves in Bookshelf Room
const chunk1 = BOOKS.slice(0, 11);
const chunk2 = BOOKS.slice(11, 22);
const chunk3 = BOOKS.slice(22);
buildBookshelfRack(-15, -11.4, 0, chunk1);
buildBookshelfRack(-20.4, -3.5, Math.PI / 2, chunk2);
buildBookshelfRack(-20.4, 4.0, Math.PI / 2, chunk3);

// 3 Study Tables inside the Bookshelf Room
createTable('study-1', 'Study Table 1', 'Bookshelf Room', -14.8, -3.2, false);
createTable('study-2', 'Study Table 2', 'Bookshelf Room', -14.8, 1.4, false);
createTable('study-3', 'Study Table 3', 'Bookshelf Room', -14.8, 5.8, false);

// Rolling wooden library ladder leaning against the North Bookshelf
const ladderGroup = new THREE.Group();
ladderGroup.position.set(-13.1, 0, -10.55);
ladderGroup.rotation.x = -0.22;
const railGeo = new THREE.BoxGeometry(0.1, 3.9, 0.1);
const railL = new THREE.Mesh(railGeo, warmWoodMat);
railL.position.set(-0.32, 1.95, 0);
const railR = railL.clone();
railR.position.x = 0.32;
ladderGroup.add(railL, railR);
for (let r = 0; r < 6; r++) {
  const rung = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.09), marigoldMat);
  rung.position.set(0, 0.5 + r * 0.56, 0);
  ladderGroup.add(rung);
}
scene.add(ladderGroup);

// --- G. EAST WING: READING CAFE ---
addWorldLabel('East Wing · Reading Cafe', new THREE.Vector3(15, 4.4, -10.5), 'room-sign');

// Espresso Bar Counter
const cafeCounter = new THREE.Mesh(
  new THREE.BoxGeometry(7.2, 1.15, 1.4),
  new THREE.MeshStandardMaterial({ color: 0x3D261C, roughness: 0.72 })
);
cafeCounter.position.set(15, 0.575, -9.2);
cafeCounter.castShadow = true;
scene.add(cafeCounter);

const counterTop = new THREE.Mesh(
  new THREE.BoxGeometry(7.4, 0.12, 1.6),
  new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.4 })
);
counterTop.position.set(15, 1.18, -9.2);
scene.add(counterTop);

// Espresso Machine + Rising Steam Particles
const machine = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.7), new THREE.MeshStandardMaterial({ color: 0xC4161C, metalness: 0.35, roughness: 0.35 }));
machine.position.set(13.2, 1.62, -9.2);
machine.castShadow = true;
scene.add(machine);

const steamPuffs = [];
const steamMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.35 });
for (let i = 0; i < 4; i++) {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), steamMat.clone());
  puff.position.set(13.2 + (Math.random() - 0.5) * 0.25, 2.05 + i * 0.3, -9.2);
  scene.add(puff);
  steamPuffs.push({ mesh: puff, offset: i * 0.45 });
}

// Glass Pastry Display Case with tiny pastries
const pastryCase = new THREE.Mesh(
  new THREE.BoxGeometry(1.8, 0.65, 0.9),
  new THREE.MeshStandardMaterial({ color: 0xE6F7FF, transparent: true, opacity: 0.38, roughness: 0.1 })
);
pastryCase.position.set(16.6, 1.56, -9.2);
scene.add(pastryCase);
[0xD98A46, 0xF2B544, 0x7A3E2B].forEach((col, i) => {
  const pastry = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.32),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })
  );
  pastry.position.set(16.1 + i * 0.48, 1.32, -9.2);
  scene.add(pastry);
});

// Wall Menu Board
const menuBoard = new THREE.Mesh(
  new THREE.PlaneGeometry(5.6, 2.4),
  new THREE.MeshBasicMaterial({ map: makeSignTexture('BOOKMARKED', 'CAFE', 'Coffee · Chai · Matcha · Cocoa', '#2B1B14', '#F2B544') })
);
menuBoard.position.set(15, 3.0, -12.9);
scene.add(menuBoard);
addWorldLabel('Espresso Bar', new THREE.Vector3(15, 2.45, -9.2));

const CAFE_MENU = [
  { name: 'Filter Coffee', desc: 'Bold South Indian roast', color: '#5A321F' },
  { name: 'Masala Chai', desc: 'Cardamom & ginger', color: '#C87D3B' },
  { name: 'Iced Matcha', desc: 'Oat milk, lightly sweet', color: '#6CA157' },
  { name: 'Hot Chocolate', desc: 'Dark cocoa & marshmallow', color: '#3E2318' }
];

function openCafeModal() {
  openModal('Reading Cafe', 'Order a Drink', `
    <p>Grab a warm cup to carry into the Bookshelf Room or enjoy at a cafe table with your book.</p>
    <div class="modal-grid">
      ${CAFE_MENU.map((d) => `<button type="button" class="menu-card" data-drink="${escapeHtml(d.name)}"><strong>${escapeHtml(d.name)}</strong><span>${escapeHtml(d.desc)}</span></button>`).join('')}
    </div>
  `);
  modalBody.querySelectorAll('.menu-card').forEach((card) => {
    card.addEventListener('click', () => {
      const drinkName = card.dataset.drink;
      heldDrink = drinkName;
      player.userData.cupGroup.visible = true;
      updateCarryBar();
      realtime.updateLocal({ drink: drinkName });
      realtime.send('drink', { name: playerName, drink: drinkName });
      showToast(`Ordered ${drinkName}!`);
      modal.hidden = true;
    });
  });
}
registerInteractive(cafeCounter, 'Cafe Counter (Order Coffee/Chai/Matcha)', openCafeModal);
registerInteractive(counterTop, 'Cafe Counter (Order Coffee/Chai/Matcha)', openCafeModal);

// 4 Cafe Tables
createTable('cafe-1', 'Cafe Table 1', 'Reading Cafe', 12.6, -2.5, true);
createTable('cafe-2', 'Cafe Table 2', 'Reading Cafe', 17.6, -2.5, true);
createTable('cafe-3', 'Cafe Table 3', 'Reading Cafe', 12.6, 4.2, true);
createTable('cafe-4', 'Cafe Table 4', 'Reading Cafe', 17.6, 4.2, true);

/* -------------------------------------------------------------------------
   4. GRAB, CARRY, PLACE ON TABLE & READ BOOKS
   ------------------------------------------------------------------------- */
let heldBook = null;
let heldDrink = null;

function updateCarryBar() {
  if (!carryBar) return;
  if (!heldBook && !heldDrink) {
    carryBar.hidden = true;
    return;
  }
  carryBar.hidden = false;
  if (heldBook && heldDrink) {
    carryLabel.textContent = `Holding: ${heldBook.title} + ${heldDrink}`;
  } else if (heldBook) {
    carryLabel.textContent = `Holding: ${heldBook.title} (click any table to place)`;
  } else {
    carryLabel.textContent = `Sipping: ${heldDrink}`;
  }
  if (carryReadBtn) carryReadBtn.hidden = !heldBook;
  if (carryReturnBtn) carryReturnBtn.hidden = !heldBook;
  if (carryDropDrinkBtn) carryDropDrinkBtn.hidden = !heldDrink;
}

function grabBook(book, broadcast = true) {
  if (!book) return;
  // If already holding another book, return previous one first
  if (heldBook && heldBook.id !== book.id) returnBookToShelf(heldBook, broadcast);

  // If it was sitting on a table, clear that table
  tables.forEach((t) => {
    if (t.placedBook && t.placedBook.book.id === book.id) {
      scene.remove(t.placedBook.mesh);
      t.placedBook = null;
    }
  });

  heldBook = book;
  const spine = shelfSpinesById.get(book.id);
  if (spine) spine.visible = false;

  player.userData.heldBookMat.color.set(book.spineColor || '#C4161C');
  player.userData.heldBookMesh.visible = true;
  updateCarryBar();

  if (broadcast) {
    realtime.updateLocal({ bookId: book.id, bookColor: book.spineColor });
    realtime.send('book_grab', { name: playerName, bookId: book.id });
    showToast(`Grabbed "${book.title}". Click any table to place it!`);
  }
}

function placeBookOnTable(book, tableObj, broadcast = true) {
  if (!book || !tableObj) return;
  // Remove previous book on this table (send back to shelf)
  if (tableObj.placedBook) {
    const oldSpine = shelfSpinesById.get(tableObj.placedBook.book.id);
    if (oldSpine) oldSpine.visible = true;
    scene.remove(tableObj.placedBook.mesh);
    tableObj.placedBook = null;
  }

  const spine = shelfSpinesById.get(book.id);
  if (spine) spine.visible = false;

  const flatBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.1, 0.42),
    new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.65 })
  );
  flatBook.position.set(tableObj.pos.x, tableObj.surfaceY + 0.04, tableObj.pos.z);
  flatBook.rotation.y = 0.22;
  flatBook.castShadow = true;
  scene.add(flatBook);

  registerInteractive(flatBook, `Read: ${book.title} (on ${tableObj.label})`, () => {
    openBookReadingModal(book, tableObj);
  });

  tableObj.placedBook = { book, mesh: flatBook };

  if (broadcast) {
    heldBook = null;
    player.userData.heldBookMesh.visible = false;
    updateCarryBar();
    realtime.updateLocal({ bookId: null });
    realtime.send('book_place', { name: playerName, bookId: book.id, tableId: tableObj.id });
    showToast(`Placed "${book.title}" on ${tableObj.label}`);
  }
}

function returnBookToShelf(book, broadcast = true) {
  if (!book) return;
  const spine = shelfSpinesById.get(book.id);
  if (spine) spine.visible = true;

  tables.forEach((t) => {
    if (t.placedBook && t.placedBook.book.id === book.id) {
      scene.remove(t.placedBook.mesh);
      t.placedBook = null;
    }
  });

  if (heldBook && heldBook.id === book.id) {
    heldBook = null;
    player.userData.heldBookMesh.visible = false;
    updateCarryBar();
  }
  if (broadcast) {
    realtime.updateLocal({ bookId: null });
    realtime.send('book_return', { name: playerName, bookId: book.id });
    showToast(`Returned "${book.title}" to shelf`);
  }
}

function openBookShelfModal(book) {
  openModal(book.genre, book.title, `
    <p><strong>Author:</strong> ${escapeHtml(book.author)} &nbsp;|&nbsp; <strong>Rating:</strong> ${escapeHtml(book.rating)} / 5</p>
    <p>“${escapeHtml(book.review)}”</p>
    <p><strong>Recommended by:</strong> ${escapeHtml(book.recommendedBy)}</p>
    <button type="button" id="bk-grab-btn" class="station-cta">Grab Book &amp; Carry</button>
    <button type="button" id="bk-read-now-btn" class="station-cta secondary">Read Preview</button>
  `);
  document.getElementById('bk-grab-btn')?.addEventListener('click', () => {
    grabBook(book, true);
    modal.hidden = true;
  });
  document.getElementById('bk-read-now-btn')?.addEventListener('click', () => {
    openBookReadingModal(book, null);
  });
}

function openBookReadingModal(book, tableObj) {
  openModal(`Reading · ${book.genre}`, book.title, `
    <p><strong>By ${escapeHtml(book.author)}</strong> · Rating ${escapeHtml(book.rating)} / 5</p>
    <blockquote style="border-left:3px solid #F2B544;margin:0.8rem 0;padding:0.4rem 0.9rem;font-style:italic;background:rgba(242,181,68,0.12);border-radius:4px;">
      “${escapeHtml(book.review)}”
    </blockquote>
    <p><strong>Recommended by:</strong> ${escapeHtml(book.recommendedBy)}</p>
    <p style="font-size:0.88rem;opacity:0.8;">${tableObj ? `Currently resting on <strong>${escapeHtml(tableObj.label)}</strong> (${escapeHtml(tableObj.room)}).` : 'Open directly in Reading Mode.'}</p>
    ${tableObj ? `<button type="button" id="rd-pickup-btn" class="station-cta gold">Pick Up Book</button>` : ''}
    <button type="button" id="rd-return-btn" class="station-cta secondary">Return to Shelf</button>
  `);
  document.getElementById('rd-pickup-btn')?.addEventListener('click', () => {
    grabBook(book, true);
    modal.hidden = true;
  });
  document.getElementById('rd-return-btn')?.addEventListener('click', () => {
    returnBookToShelf(book, true);
    modal.hidden = true;
  });
}

carryReadBtn?.addEventListener('click', () => { if (heldBook) openBookReadingModal(heldBook, null); });
carryReturnBtn?.addEventListener('click', () => { if (heldBook) returnBookToShelf(heldBook, true); });
carryDropDrinkBtn?.addEventListener('click', () => {
  heldDrink = null;
  player.userData.cupGroup.visible = false;
  updateCarryBar();
  realtime.updateLocal({ drink: null });
  showToast('Finished your drink!');
});

/* -------------------------------------------------------------------------
   5. PLAYER AVATAR, CHARACTER CREATOR, CAMERA VIEWS & REALTIME PEERS
   ------------------------------------------------------------------------- */
let playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
let playerColor = '#C4161C';
let playerStyle = 'cap';
let hasEntered = !entryOverlay;
let cameraMode = 'orbit'; // orbit | eagle | screen | person

const player = createVoxelAvatar({ shirt: playerColor, hasCap: true, hasGlasses: false });
player.position.set(0, 0, 10.6);
player.rotation.y = Math.PI;
scene.add(player);
const playerLabel = addAvatarLabel(playerName, player, 'player-tag');

const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.32, 0.44, 24),
  new THREE.MeshBasicMaterial({ color: 0xF2B544, side: THREE.DoubleSide, transparent: true, opacity: 0 })
);
targetRing.rotation.x = -Math.PI / 2;
targetRing.position.y = 0.05;
scene.add(targetRing);

// Realtime peer avatar map: id -> { avatar, label, targetPos, yaw, state, hasBook, hasDrink }
const peerMeshes = new Map();

function updateOnlineCount() {
  if (!onlineCountEl) return;
  const total = 1 + realtime.getPeerCount();
  onlineCountEl.textContent = `${total} live`;
}

function getOrCreatePeer(peer) {
  let entry = peerMeshes.get(peer.id);
  if (!entry) {
    const avatar = createVoxelAvatar({
      shirt: peer.color || '#22C55E',
      hasCap: peer.style === 'cap',
      hasGlasses: peer.style === 'glasses'
    });
    avatar.position.set(peer.x ?? 0, 0, peer.z ?? 10.6);
    scene.add(avatar);
    const label = addAvatarLabel(peer.name || 'Reader', avatar, 'peer-tag');
    entry = {
      avatar, label,
      targetPos: avatar.position.clone(),
      yaw: peer.yaw ?? Math.PI,
      state: 'idle',
      hasBook: Boolean(peer.bookId),
      hasDrink: Boolean(peer.drink)
    };
    peerMeshes.set(peer.id, entry);
  }
  return entry;
}

realtime.on('status', (label) => {
  if (liveStatusEl) liveStatusEl.textContent = label;
});

realtime.on('peer_join', (peer) => {
  getOrCreatePeer(peer);
  updateOnlineCount();
  showToast(`${peer.name || 'A reader'} entered the world`, 'join');
  addChatMessage('', `${peer.name || 'A reader'} entered the world.`, true);
});

realtime.on('peer_update', (peer) => {
  const entry = getOrCreatePeer(peer);
  if (peer.name) entry.label.el.textContent = peer.name;
  if (peer.color) entry.avatar.userData.shirtMat.color.set(peer.color);
  if (peer.style) {
    entry.avatar.userData.brim.visible = peer.style === 'cap';
    entry.avatar.userData.glasses.visible = peer.style === 'glasses';
  }
  if (typeof peer.x === 'number' && typeof peer.z === 'number') {
    entry.targetPos.set(peer.x, typeof peer.y === 'number' ? peer.y : 0, peer.z);
  }
  if (typeof peer.yaw === 'number') entry.yaw = peer.yaw;
  entry.state = peer.seated ? 'sit' : 'idle';
  entry.hasBook = Boolean(peer.bookId);
  entry.hasDrink = Boolean(peer.drink);
  entry.avatar.userData.heldBookMesh.visible = entry.hasBook;
  if (peer.bookColor) entry.avatar.userData.heldBookMat.color.set(peer.bookColor);
  entry.avatar.userData.cupGroup.visible = entry.hasDrink;
});

realtime.on('peer_leave', (peer) => {
  const entry = peerMeshes.get(peer.id);
  if (entry) {
    scene.remove(entry.avatar);
    removeFloatingLabel(entry.label);
    peerMeshes.delete(peer.id);
  }
  updateOnlineCount();
  showToast(`${peer.name || 'A reader'} left`, 'leave');
  addChatMessage('', `${peer.name || 'A reader'} left the world.`, true);
});

realtime.on('chat', ({ name, zone, text }) => {
  addChatMessage(`${name} (${zone || 'World'})`, text, false);
});

realtime.on('book_grab', ({ name, bookId }) => {
  const book = BOOKS.find((b) => b.id === bookId);
  if (book) {
    grabBook(book, false);
    showToast(`${name} grabbed "${book.title}"`);
  }
});

realtime.on('book_place', ({ name, bookId, tableId }) => {
  const book = BOOKS.find((b) => b.id === bookId);
  const tableObj = tables.find((t) => t.id === tableId);
  if (book && tableObj) {
    placeBookOnTable(book, tableObj, false);
    showToast(`${name} placed "${book.title}" on ${tableObj.label}`);
  }
});

realtime.on('book_return', ({ name, bookId }) => {
  const book = BOOKS.find((b) => b.id === bookId);
  if (book) returnBookToShelf(book, false);
});

realtime.on('drink', ({ name, drink }) => {
  if (drink) showToast(`${name} ordered ${drink} at the Cafe`);
});

realtime.on('checkin', (entry) => {
  guestbook.push(entry);
  addChatMessage('', `${entry.name} (${entry.dept}) checked in at Reception!`, true);
});

realtime.on('screen_slide', ({ idx }) => {
  setScreenSlide(idx, false);
});

const DOCK_SPOTS = {
  checkin: { pos: new THREE.Vector3(0, 0, 10.6), label: 'Check-in Lobby' },
  stage:   { pos: new THREE.Vector3(0, 0, -5.8), label: 'Main Hall & Stage' },
  books:   { pos: new THREE.Vector3(-12.2, 0, 1.5), label: 'Bookshelf Room' },
  cafe:    { pos: new THREE.Vector3(12.2, 0, 1.5), label: 'Reading Cafe' },
  circle:  { pos: new THREE.Vector3(3.8, 0, 5.2), label: 'Reading Circle' },
  board:   { pos: new THREE.Vector3(-5.8, 0, -6.5), label: 'Events Board' }
};

let currentZone = 'Check-in Lobby';
let activeCallZone = null;
let walkTarget = null;
let currentSeat = null;
let isSeated = false;
const keys = { forward: false, backward: false, left: false, right: false };

function setZoneLabel(label) {
  if (currentZone !== label) {
    currentZone = label;
    if (zoneIndicator) zoneIndicator.textContent = label;
  }
}

function setCameraMode(mode) {
  cameraMode = mode;
  camButtons.forEach((b) => b.classList.toggle('active', b.dataset.cam === mode));

  if (mode === 'eagle') {
    camera.position.set(0, 38, 13);
    controls.target.set(0, 0, -1);
    showToast('Camera: Eagle Eye (Overview)');
  } else if (mode === 'screen') {
    camera.position.set(0, 3.6, -2.5);
    controls.target.set(0, 3.8, -12.2);
    showToast('Camera: Stage Screen View');
  } else if (mode === 'person') {
    showToast('Camera: Person Follow View');
  } else {
    camera.position.copy(player.position).add(DEFAULT_CAM_OFFSET);
    controls.target.copy(player.position).add(new THREE.Vector3(0, 1.0, 0));
    showToast('Camera: Orbit View');
  }
}

camButtons.forEach((btn) => {
  btn.addEventListener('click', () => setCameraMode(btn.dataset.cam));
});

// Character Creator wiring
function setPlayerStyle(style) {
  playerStyle = style;
  player.userData.brim.visible = style === 'cap';
  player.userData.glasses.visible = style === 'glasses';
}

charNameInput?.addEventListener('input', () => {
  playerName = charNameInput.value.trim() || 'Reader';
  if (playerLabel) playerLabel.el.textContent = playerName;
});

entrySwatches?.querySelectorAll('.swatch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    entrySwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    playerColor = btn.dataset.color;
    player.userData.shirtMat.color.set(playerColor);
  });
});

styleButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    styleButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    setPlayerStyle(btn.dataset.style);
  });
});

enterHouseBtn?.addEventListener('click', () => {
  playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
  if (playerLabel) playerLabel.el.textContent = playerName;

  const chosen = (startZoneSelect && startZoneSelect.value) || 'checkin';
  const spot = DOCK_SPOTS[chosen] || DOCK_SPOTS.checkin;
  player.position.copy(spot.pos);
  setZoneLabel(spot.label);

  hasEntered = true;
  entryOverlay.classList.add('hidden');
  camera.position.copy(player.position).add(DEFAULT_CAM_OFFSET);
  controls.target.copy(player.position).add(new THREE.Vector3(0, 1.0, 0));

  realtime.connect({
    name: playerName,
    color: playerColor,
    style: playerStyle,
    x: player.position.x,
    z: player.position.z,
    yaw: player.rotation.y,
    seated: false,
    bookId: heldBook?.id || null,
    bookColor: heldBook?.spineColor || null,
    drink: heldDrink || null
  });
  updateOnlineCount();
  showToast(`Welcome, ${playerName}! Grab a book or visit the Cafe.`, 'join');
});

// Connect immediately when on standalone library.html (no entry overlay)
if (!entryOverlay) {
  realtime.connect({
    name: playerName, color: playerColor, style: playerStyle,
    x: player.position.x, z: player.position.z, yaw: player.rotation.y
  });
}

function walkTo(pos, zoneName = null) {
  if (isSeated) {
    if (currentSeat) currentSeat.occupied = false;
    currentSeat = null;
    isSeated = false;
    if (sitBtn) sitBtn.textContent = 'Sit';
  }
  walkTarget = new THREE.Vector3(
    Math.max(-21.2, Math.min(21.2, pos.x)),
    0,
    Math.max(-11.8, Math.min(12.3, pos.z))
  );
  targetRing.position.set(walkTarget.x, 0.05, walkTarget.z);
  targetRing.material.opacity = 0.9;
  if (zoneName) setZoneLabel(zoneName);
}

function walkToSeat(seat) {
  if (seat.occupied) return;
  walkTo(seat.pos, 'Main Hall & Stage');
  player.userData.pendingSeat = seat;
}

sitBtn?.addEventListener('click', () => {
  if (isSeated) {
    if (currentSeat) currentSeat.occupied = false;
    currentSeat = null;
    isSeated = false;
    player.position.z += 0.9;
    sitBtn.textContent = 'Sit';
    realtime.updateLocal({ seated: false });
    return;
  }
  let nearest = null;
  let best = Infinity;
  seats.forEach((s) => {
    if (s.occupied) return;
    const d = player.position.distanceTo(s.pos);
    if (d < best) { best = d; nearest = s; }
  });
  if (nearest) walkToSeat(nearest);
});

avatarBtn?.addEventListener('click', () => {
  if (entryOverlay) {
    entryOverlay.classList.remove('hidden');
    hasEntered = false;
  }
});

// Dock & minimap navigation buttons
document.querySelectorAll('[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.dock-btn[data-goto]').forEach((b) => b.classList.remove('active'));
    const matchDock = document.querySelector(`.dock-btn[data-goto="${btn.dataset.goto}"]`);
    if (matchDock) matchDock.classList.add('active');
    const spot = DOCK_SPOTS[btn.dataset.goto];
    if (spot) walkTo(spot.pos, spot.label);
  });
});

// Minimap live sync helpers
const minimapWrap = document.getElementById('minimap-wrap');
const minimapRooms = document.getElementById('minimap-rooms');
const mmMe = document.getElementById('mm-me');
function worldToMinimap(x, z) {
  const left = ((x + 22) / 44) * 100;
  const top = ((z + 13) / 26) * 100;
  return {
    left: Math.max(4, Math.min(96, left)),
    top: Math.max(6, Math.min(94, top))
  };
}
function updateMinimap() {
  if (!minimapRooms || !mmMe) return;
  const mePos = worldToMinimap(player.position.x, player.position.z);
  mmMe.style.left = `${mePos.left}%`;
  mmMe.style.top = `${mePos.top}%`;

  minimapRooms.querySelectorAll('.mm-dot.peer, .mm-dot.book').forEach((d) => d.remove());

  peerMeshes.forEach((entry) => {
    const d = document.createElement('span');
    d.className = 'mm-dot peer';
    const p = worldToMinimap(entry.avatar.position.x, entry.avatar.position.z);
    d.style.left = `${p.left}%`;
    d.style.top = `${p.top}%`;
    minimapRooms.appendChild(d);
  });

  tables.forEach((t) => {
    if (!t.placedBook) return;
    const d = document.createElement('span');
    d.className = 'mm-dot book';
    const p = worldToMinimap(t.pos.x, t.pos.z);
    d.style.left = `${p.left}%`;
    d.style.top = `${p.top}%`;
    minimapRooms.appendChild(d);
  });
}

// Calls (real Jitsi Meet room) + Mic toggle
function openCallModal(zoneName) {
  const slug = zoneName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const jitsiUrl = `https://meet.jit.si/bookmarked-tiu-${slug || 'main-hall'}`;
  openModal('Voice & Video Call', `${zoneName} Live Room`, `
    <p>Join everyone currently in the BOOKMARKED Virtual World via a dedicated Jitsi Meet room (audio, video &amp; screen share).</p>
    <a class="station-cta" href="${jitsiUrl}" target="_blank" rel="noopener noreferrer">Open Live Call Room &rarr;</a>
  `);
}
callBtn?.addEventListener('click', () => openCallModal(activeCallZone || currentZone));
zoneCallJoin?.addEventListener('click', () => openCallModal(activeCallZone || 'Reading Circle'));

let micStream = null;
let micActive = false;
micBtn?.addEventListener('click', async () => {
  if (micActive) {
    micStream?.getTracks().forEach((t) => t.stop());
    micStream = null;
    micActive = false;
    micBtn.textContent = 'Mic off';
    micBtn.classList.remove('mic-on');
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    openModal('Microphone', 'Mic Unavailable', '<p>Use the <strong>Call</strong> button to open the live Jitsi audio/video room.</p>');
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    micActive = true;
    micBtn.textContent = 'Mic on';
    micBtn.classList.add('mic-on');
  } catch {
    openModal('Microphone', 'Permission Needed', '<p>Microphone access was denied. You can still chat or open the <strong>Call</strong> room.</p>');
  }
});

// Chat Drawer
chatBtn?.addEventListener('click', () => {
  chatDrawer.hidden = !chatDrawer.hidden;
  if (!chatDrawer.hidden) chatInput?.focus();
});
chatClose?.addEventListener('click', () => { chatDrawer.hidden = true; });
chatForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  addChatMessage(`${playerName} (${currentZone})`, text, false);
  realtime.send('chat', { name: playerName, zone: currentZone, text });
  chatInput.value = '';
});

// Ambient sound toggle
let soundOn = false;
let audioCtx = null;
let musicTimer = null;
musicBtn?.addEventListener('click', () => {
  soundOn = !soundOn;
  musicBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
  if (soundOn) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new Ctx();
      const notes = [261.63, 329.63, 392.0, 493.88];
      let idx = 0;
      const playTone = () => {
        if (!soundOn) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[idx % notes.length];
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.025, audioCtx.currentTime + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.5);
        idx++;
      };
      playTone();
      musicTimer = setInterval(playTone, 2400);
    } catch {}
  } else {
    clearInterval(musicTimer);
  }
});

// Modal helpers
function openModal(tag, title, html) {
  if (!modal) return;
  modalTag.textContent = tag;
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modal.hidden = false;
}
modalClose?.addEventListener('click', () => { modal.hidden = true; });
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && !modal.hidden) modal.hidden = true;
});

function isTyping(target) {
  return target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
}

let jumpVel = 0;
let isGrounded = true;
const GRAVITY = -26;
const JUMP_SPEED = 9.4;

function triggerJump() {
  if (!isGrounded) return;
  if (isSeated) {
    if (currentSeat) currentSeat.occupied = false;
    currentSeat = null;
    isSeated = false;
    if (sitBtn) sitBtn.textContent = 'Sit';
    realtime.updateLocal({ seated: false });
  }
  jumpVel = JUMP_SPEED;
  isGrounded = false;
}

// Keyboard + Space Jump + Camera shortcuts 1-4 + Mobile D-Pad
window.addEventListener('keydown', (e) => {
  if ((modal && !modal.hidden) || !hasEntered || isTyping(e.target)) return;
  if (e.code === 'Space') { e.preventDefault(); triggerJump(); }
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = true;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
  if (e.key === '1') setCameraMode('orbit');
  if (e.key === '2') setCameraMode('eagle');
  if (e.key === '3') setCameraMode('screen');
  if (e.key === '4') setCameraMode('person');
  if (e.code === 'KeyC' && chatDrawer) {
    chatDrawer.hidden = !chatDrawer.hidden;
    if (!chatDrawer.hidden) chatInput?.focus();
  }
  if (e.code === 'KeyM' && micBtn) micBtn.click();
  if (e.code === 'Tab' && minimapWrap) {
    e.preventDefault();
    minimapWrap.style.display = minimapWrap.style.display === 'none' ? '' : 'none';
  }
  if (e.code === 'KeyE') {
    // Interact with nearest table/counter/desk/board
    const targets = [
      { pos: new THREE.Vector3(-2.2, 0, 9.2), fn: openCheckinModal },
      { pos: new THREE.Vector3(15, 0, -9.2), fn: openCafeModal },
      { pos: new THREE.Vector3(-7.65, 0, -6.5), fn: () => eventsBoard.userData.onActivate() },
      ...tables.map((t) => ({
        pos: t.pos,
        fn: () => {
          if (heldBook) placeBookOnTable(heldBook, t, true);
          else if (t.placedBook) openBookReadingModal(t.placedBook.book, t);
          else showToast('Grab a book from the Bookshelf Room first!');
        }
      }))
    ];
    let nearest = null;
    let bestD = 3.8;
    targets.forEach((item) => {
      const d = Math.hypot(player.position.x - item.pos.x, player.position.z - item.pos.z);
      if (d < bestD) { bestD = d; nearest = item; }
    });
    if (nearest) nearest.fn();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = false;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = false;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = false;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = false;
});
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.move;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[dir] = true; });
  btn.addEventListener('pointerup', () => { keys[dir] = false; });
  btn.addEventListener('pointerleave', () => { keys[dir] = false; });
});

// Pointer raycast
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if ((modal && !modal.hidden) || !hasEntered) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const hits = raycaster.intersectObjects(interactives.filter((o) => o.visible), false);
  if (hits.length) {
    hits[0].object.userData.onActivate();
    return;
  }

  const fHits = raycaster.intersectObjects(walkFloors, false);
  if (fHits.length) {
    player.userData.pendingSeat = null;
    walkTo(fHits[0].point);
  }
});

let lastHover = null;
window.addEventListener('mousemove', (e) => {
  if (!hasEntered || !tooltip) return;
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(interactives.filter((o) => o.visible), false);
  const hit = hits.length ? hits[0].object : null;

  if (lastHover && lastHover !== hit && lastHover.userData.baseZ !== undefined) {
    lastHover.position.z = lastHover.userData.baseZ;
  }
  lastHover = hit;

  if (hit && (!modal || modal.hidden)) {
    if (hit.userData.baseZ !== undefined) hit.position.z = 0.34;
    tooltip.textContent = hit.userData.label;
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY}px`;
    tooltip.classList.add('visible');
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.classList.remove('visible');
    canvas.style.cursor = 'default';
  }
}, { passive: true });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* -------------------------------------------------------------------------
   6. ANIMATION LOOP, PROXIMITY ZONES & LIVE NETWORK SYNC
   ------------------------------------------------------------------------- */
const clock = new THREE.Clock();
const moveVec = new THREE.Vector3();
const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();
const projVec = new THREE.Vector3();
let lastSyncTime = 0;

function updateProximity() {
  if (!hasEntered) return;
  const x = player.position.x;
  const z = player.position.z;

  if (x < -8.2) {
    setZoneLabel('Bookshelf Room');
    activeCallZone = null;
    zoneCallBanner?.classList.remove('visible');
  } else if (x > 8.2) {
    setZoneLabel('Reading Cafe');
    activeCallZone = null;
    zoneCallBanner?.classList.remove('visible');
  } else if (Math.hypot(x - 3.8, z - 5.2) < 2.65) {
    setZoneLabel('Reading Circle');
    activeCallZone = 'Reading Circle';
    if (zoneCallBanner && zoneCallText) {
      zoneCallText.textContent = 'Reading Circle · Voice Zone';
      zoneCallBanner.classList.add('visible');
    }
  } else if (z > 8.2) {
    setZoneLabel('Check-in Lobby');
    activeCallZone = null;
    zoneCallBanner?.classList.remove('visible');
  } else {
    setZoneLabel('Main Hall & Stage');
    activeCallZone = null;
    zoneCallBanner?.classList.remove('visible');
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  let isWalking = false;

  if (!hasEntered) {
    const a = elapsed * 0.12;
    camera.position.set(Math.sin(a) * 32, 20, Math.cos(a) * 32);
    controls.target.set(0, 1.2, 0);
  } else if (keys.forward || keys.backward || keys.left || keys.right) {
    walkTarget = null;
    player.userData.pendingSeat = null;
    if (isSeated) {
      if (currentSeat) currentSeat.occupied = false;
      currentSeat = null;
      isSeated = false;
      if (sitBtn) sitBtn.textContent = 'Sit';
      realtime.updateLocal({ seated: false });
    }
    camera.getWorldDirection(camForward);
    camForward.y = 0;
    camForward.normalize();
    camRight.crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

    moveVec.set(0, 0, 0);
    if (keys.forward) moveVec.add(camForward);
    if (keys.backward) moveVec.sub(camForward);
    if (keys.right) moveVec.add(camRight);
    if (keys.left) moveVec.sub(camRight);
    if (moveVec.lengthSq() > 0) {
      moveVec.normalize().multiplyScalar(6.2 * dt);
      player.position.add(moveVec);
      player.rotation.y = Math.atan2(moveVec.x, moveVec.z);
      isWalking = true;
    }
  } else if (walkTarget) {
    const dir = moveVec.subVectors(walkTarget, player.position);
    dir.y = 0;
    const dist = dir.length();
    if (dist > 0.12) {
      dir.normalize().multiplyScalar(Math.min(dist, 6.2 * dt));
      player.position.add(dir);
      player.rotation.y = Math.atan2(dir.x, dir.z);
      isWalking = true;
    } else {
      walkTarget = null;
      targetRing.material.opacity = 0;
      if (player.userData.pendingSeat) {
        currentSeat = player.userData.pendingSeat;
        currentSeat.occupied = true;
        player.userData.pendingSeat = null;
        player.position.copy(currentSeat.pos);
        player.rotation.y = currentSeat.facingYaw;
        isSeated = true;
        if (sitBtn) sitBtn.textContent = 'Stand';
        realtime.updateLocal({ seated: true });
      }
    }
  }

  // Cozy interior bounds (zero empty space, Supermarket Together density!)
  player.position.x = Math.max(-21.2, Math.min(21.2, player.position.x));
  player.position.z = Math.max(-11.8, Math.min(12.3, player.position.z));

  // Space-key jump physics
  if (!isGrounded || player.position.y > 0) {
    player.position.y += jumpVel * dt;
    jumpVel += GRAVITY * dt;
    if (player.position.y <= 0) {
      player.position.y = 0;
      jumpVel = 0;
      isGrounded = true;
    }
  }

  updateProximity();

  // Animate player avatar (legs tuck slightly when airborne)
  applyAvatarPose(player, isSeated ? 'sit' : (isWalking ? 'walk' : 'idle'), elapsed, Boolean(heldBook), Boolean(heldDrink));
  if (!isGrounded) {
    player.userData.legL.rotation.x = -0.35;
    player.userData.legR.rotation.x = 0.25;
  }

  // Broadcast movement & jump height throttled (~12 Hz)
  if (hasEntered && (isWalking || isSeated || !isGrounded) && elapsed - lastSyncTime > 0.085) {
    lastSyncTime = elapsed;
    const patch = {
      x: Number(player.position.x.toFixed(2)),
      y: Number(player.position.y.toFixed(2)),
      z: Number(player.position.z.toFixed(2)),
      yaw: Number(player.rotation.y.toFixed(2)),
      seated: isSeated,
      name: playerName,
      color: playerColor,
      style: playerStyle,
      bookId: heldBook?.id || null,
      bookColor: heldBook?.spineColor || null,
      drink: heldDrink || null
    };
    realtime.updateLocal(patch);
    realtime.send('move', patch);
  }

  // Interpolate & animate real connected peers
  peerMeshes.forEach((entry) => {
    const dist = entry.avatar.position.distanceTo(entry.targetPos);
    entry.avatar.position.lerp(entry.targetPos, 0.16);
    entry.avatar.rotation.y = entry.yaw;
    const pState = entry.state === 'sit' ? 'sit' : (dist > 0.08 ? 'walk' : 'idle');
    applyAvatarPose(entry.avatar, pState, elapsed, entry.hasBook, entry.hasDrink);
  });

  if (targetRing.material.opacity > 0) {
    targetRing.scale.setScalar(1 + Math.sin(elapsed * 8) * 0.08);
  }

  // Animate cafe espresso steam puffs & warm dust motes
  steamPuffs.forEach((p) => {
    const cycle = (elapsed * 0.65 + p.offset) % 1.4;
    p.mesh.position.y = 2.0 + cycle * 1.1;
    p.mesh.scale.setScalar(0.6 + cycle * 0.7);
    p.mesh.material.opacity = Math.max(0, 0.36 * (1 - cycle / 1.4));
  });
  dustMotes.position.y = Math.sin(elapsed * 0.45) * 0.18;

  updateMinimap();

  // Camera modes
  if (hasEntered && cameraMode === 'person') {
    const behind = new THREE.Vector3(-Math.sin(player.rotation.y) * 5.2, 3.6, -Math.cos(player.rotation.y) * 5.2);
    const desiredPos = player.position.clone().add(behind);
    camera.position.lerp(desiredPos, 0.09);
    controls.target.lerp(new THREE.Vector3(player.position.x, 1.5, player.position.z), 0.14);
  } else if (hasEntered && isWalking && cameraMode === 'orbit') {
    controls.target.lerp(new THREE.Vector3(player.position.x, 1.0, player.position.z), 0.06);
  }
  controls.update();

  // Project floating HTML labels
  floatingLabels.forEach(({ el, pos, follow, offsetY }) => {
    if (follow) projVec.set(follow.position.x, follow.position.y + offsetY, follow.position.z);
    else projVec.copy(pos);
    projVec.project(camera);
    if (projVec.z > 1) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    el.style.left = `${(projVec.x * 0.5 + 0.5) * window.innerWidth}px`;
    el.style.top = `${(-projVec.y * 0.5 + 0.5) * window.innerHeight}px`;
  });

  renderer.render(scene, camera);
}

animate();
