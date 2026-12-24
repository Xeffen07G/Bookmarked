/* =========================================================================
   BOOKMARKED — Sunlit Indoor Bookstore & Cafe (Supermarket Together Style)
   Three.js 0.160.0 + Realtime Multi-User Presence (realtime.js)
   - Bright daylight cream & warm wood interior with real ceiling & LED panels
   - Front glass storefront windows & double doors looking out to blue sky
   - Parallel double-sided gondola book aisles packed with 32+ real books
   - Overhead hanging aisle signs, checkout/check-in lane, espresso cafe
   - Default First-Person camera (click-drag to look, WASD, Space to jump,
     E/Click to grab & place books) + Orbit (2), Eagle Eye (3), Screen (4)
   - Ceiling auto-hides in Orbit & Eagle Eye so you see straight inside!
   ========================================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RealtimeWorld } from './realtime.js';

const BOOKS = (window.BOOKMARKED_DATA && window.BOOKMARKED_DATA.books) || [];
const RT_CONFIG = window.BOOKMARKED_REALTIME || {};
const realtime = new RealtimeWorld(RT_CONFIG);

/* -------------------------------------------------------------------------
   0. DOM REFERENCES
   ------------------------------------------------------------------------- */
const canvas = document.getElementById('world-canvas');
const labelsLayer = document.getElementById('labels-layer');
const toastStack = document.getElementById('toast-stack');
const tooltip = document.getElementById('hover-tooltip');
const crosshair = document.getElementById('crosshair');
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
const modalCard = modal ? modal.querySelector('.station-card') : null;
const classicsBtn = document.getElementById('classics-btn');

const minimapWrap = document.getElementById('minimap-wrap');
const minimapRooms = document.getElementById('minimap-rooms');
const mmMe = document.getElementById('mm-me');

/* -------------------------------------------------------------------------
   1. RENDERER, BRIGHT DAYLIGHT SCENE & SHARED MATERIALS (ALL HOISTED!)
   ------------------------------------------------------------------------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xCDE6F4); // Bright sunlit sky!
scene.fog = new THREE.Fog(0xCDE6F4, 34, 92);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(0, 1.75, 9.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 4;
controls.maxDistance = 42;
controls.enabled = false; // Enabled only in Orbit / Eagle Eye / Screen modes

// Bright sunlit bookstore lighting
scene.add(new THREE.HemisphereLight(0xFFFDF8, 0xD8C7AF, 1.25));

const sunLight = new THREE.DirectionalLight(0xFFF5DF, 1.1);
sunLight.position.set(14, 24, 22);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 4;
sunLight.shadow.camera.far = 70;
sunLight.shadow.camera.left = -22;
sunLight.shadow.camera.right = 22;
sunLight.shadow.camera.top = 20;
sunLight.shadow.camera.bottom = -20;
scene.add(sunLight);

// Soft warm indoor fill lights
const indoorA = new THREE.PointLight(0xFFF4DC, 0.9, 24);
indoorA.position.set(-6, 4.4, 0);
const indoorB = new THREE.PointLight(0xFFF4DC, 0.9, 24);
indoorB.position.set(8, 4.4, 0);
scene.add(indoorA, indoorB);

// Shared Palette Materials (declared BEFORE any geometry uses them)
const wallCreamMat = new THREE.MeshStandardMaterial({ color: 0xF5EFE3, roughness: 0.88 });
const trimTealMat = new THREE.MeshStandardMaterial({ color: 0x0B3C49, roughness: 0.72 });
const trimCrimsonMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.68 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0xA97C50, roughness: 0.74 });
const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6E492D, roughness: 0.76 });
const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xF2B544, roughness: 0.52 });
const inkMat = new THREE.MeshStandardMaterial({ color: 0x1D1F21, roughness: 0.72 });
const glassMat = new THREE.MeshStandardMaterial({
  color: 0xE6F4FA, transparent: true, opacity: 0.24, roughness: 0.08, side: THREE.DoubleSide
});
const seatMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.7 });

/* -------------------------------------------------------------------------
   2. HELPERS: TEXTURES, TOASTS, LABELS, ESCAPING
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
  }, 3200);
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

function makeTileFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const s = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#F2EADE' : '#E3D7C3';
      ctx.fillRect(x * s, y * s, s, s);
      ctx.strokeStyle = 'rgba(110, 73, 45, 0.08)';
      ctx.strokeRect(x * s, y * s, s, s);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 8);
  return tex;
}

function makeSignTexture(heading, title, subtitle = '', bg = '#0B3C49', accent = '#F2B544') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 984, 344);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 32px "Source Sans 3", sans-serif';
  ctx.fillText(heading, 512, 112);
  ctx.fillStyle = '#F6F1E7';
  ctx.font = '700 76px "Libre Baskerville", Georgia, serif';
  ctx.fillText(title, 512, 224);
  if (subtitle) {
    ctx.fillStyle = 'rgba(246, 241, 231, 0.88)';
    ctx.font = '600 28px "Source Sans 3", sans-serif';
    ctx.fillText(subtitle, 512, 298);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const floatingLabels = [];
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

/* -------------------------------------------------------------------------
   3. VOXEL AVATAR BUILDER
   ------------------------------------------------------------------------- */
function createVoxelAvatar({ shirt = '#C4161C', pants = '#1D1F21', skin = '#F0C7A8', hair = '#231F20', hasCap = false, hasGlasses = false } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.78 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x141414 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xF2B544, metalness: 0.4, roughness: 0.35 });

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), skinMat);
  head.position.y = 1.54;
  head.castShadow = true;
  body.add(head);

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.04), eyeMat);
  eyeL.position.set(-0.12, 1.54, 0.27);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.12;
  body.add(eyeL, eyeR);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.19, 0.58), hairMat);
  cap.position.y = 1.8;
  body.add(cap);

  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.26), hairMat);
  brim.position.set(0, 1.72, 0.35);
  brim.visible = hasCap;
  body.add(brim);

  const glasses = new THREE.Group();
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.05), frameMat);
  lensL.position.set(-0.13, 1.54, 0.285);
  const lensR = lensL.clone();
  lensR.position.x = 0.13;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), frameMat);
  bridge.position.set(0, 1.56, 0.285);
  glasses.add(lensL, lensR, bridge);
  glasses.visible = hasGlasses;
  body.add(glasses);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.66, 0.34), shirtMat);
  torso.position.y = 0.93;
  torso.castShadow = true;
  body.add(torso);

  const armGeo = new THREE.BoxGeometry(0.2, 0.54, 0.2);
  armGeo.translate(0, -0.22, 0);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.38, 1.16, 0);
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armR.position.set(0.38, 1.16, 0);

  const heldBookMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.6 });
  const heldBookMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.1), heldBookMat);
  heldBookMesh.position.set(0.04, -0.44, 0.22);
  heldBookMesh.rotation.x = -0.5;
  heldBookMesh.visible = false;
  armR.add(heldBookMesh);

  const cupGroup = new THREE.Group();
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xF6F1E7 }));
  const cupLid = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 10), inkMat);
  cupLid.position.y = 0.12;
  const cupSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.078, 0.09, 10), new THREE.MeshStandardMaterial({ color: 0xD96B27 }));
  cupGroup.add(cupBody, cupLid, cupSleeve);
  cupGroup.position.set(-0.04, -0.44, 0.15);
  cupGroup.visible = false;
  armL.add(cupGroup);
  body.add(armL, armR);

  const legGeo = new THREE.BoxGeometry(0.24, 0.54, 0.24);
  legGeo.translate(0, -0.27, 0);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.14, 0.58, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.14, 0.58, 0);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.34), shoeMat);
  shoeL.position.set(0, -0.54, 0.06);
  const shoeR = shoeL.clone();
  legL.add(shoeL);
  legR.add(shoeR);
  body.add(legL, legR);

  root.userData = {
    body, armL, armR, legL, legR, shirtMat, brim, glasses,
    heldBookMesh, heldBookMat, cupGroup, phase: Math.random() * Math.PI * 2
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
    armR.rotation.x = hasBook ? -0.9 : -0.35;
  } else if (state === 'walk') {
    const swing = Math.sin(t * 10 + phase) * 0.5;
    body.position.y = Math.abs(Math.sin(t * 10 + phase)) * 0.05;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = hasDrink ? -0.85 : -swing * 0.7;
    armR.rotation.x = hasBook ? -0.9 : swing * 0.7;
  } else {
    body.position.y = Math.sin(t * 2 + phase) * 0.02;
    legL.rotation.x = 0;
    legR.rotation.x = 0;
    armL.rotation.x = hasDrink ? -0.85 : 0;
    armR.rotation.x = hasBook ? -0.9 : 0;
  }
}

/* -------------------------------------------------------------------------
   4. BUILD THE ENCLOSED SUNLIT BOOKSTORE (SUPERMARKET TOGETHER LAYOUT!)
   X: -14 .. +14  |  Z: -12 .. +12  |  Ceiling Height: 5.2m
   ------------------------------------------------------------------------- */
const interactives = [];
const tables = [];
const seats = [];
const shelfSpinesById = new Map();

function registerInteractive(obj, label, onActivate) {
  obj.userData.label = label;
  obj.userData.onActivate = onActivate;
  interactives.push(obj);
}

// Bright tiled bookstore floor
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(28, 0.4, 24),
  new THREE.MeshStandardMaterial({ map: makeTileFloorTexture(), roughness: 0.78 })
);
floor.position.set(0, -0.2, 0);
floor.receiveShadow = true;
scene.add(floor);

// Exterior sunlit sidewalk & grass just outside the front glass storefront
const sidewalk = new THREE.Mesh(
  new THREE.BoxGeometry(38, 0.36, 10),
  new THREE.MeshStandardMaterial({ color: 0xDDD6CA, roughness: 0.9 })
);
sidewalk.position.set(0, -0.22, 17);
sidewalk.receiveShadow = true;
scene.add(sidewalk);

// Back (North), West, East solid bright cream walls with warm wood wainscoting
function addWall(x, y, z, w, h, d, mat = wallCreamMat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.receiveShadow = true;
  m.castShadow = true;
  scene.add(m);
  return m;
}
addWall(0, 2.6, -12.15, 28.6, 5.2, 0.35, wallCreamMat);
addWall(0, 0.55, -11.95, 28.2, 1.1, 0.12, woodMat);
addWall(0, 4.95, -11.95, 28.2, 0.35, 0.16, trimTealMat);

addWall(-14.15, 2.6, 0, 0.35, 5.2, 24.4, wallCreamMat);
addWall(-13.95, 0.55, 0, 0.12, 1.1, 24.0, woodMat);
addWall(-13.95, 4.95, 0, 0.16, 0.35, 24.0, trimTealMat);

addWall(14.15, 2.6, 0, 0.35, 5.2, 24.4, wallCreamMat);
addWall(13.95, 0.55, 0, 0.12, 1.1, 24.0, woodMat);
addWall(13.95, 4.95, 0, 0.16, 0.35, 24.0, trimTealMat);

// Front (South) Glass Storefront Windows & Double Entrance Doors!
addWall(-10.5, 2.6, 12.1, 7.2, 5.2, 0.25, wallCreamMat);
addWall(10.5, 2.6, 12.1, 7.2, 5.2, 0.25, wallCreamMat);
// Large clear glass panes framing the entrance
const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 4.1), glassMat);
glassFront.position.set(0, 2.15, 12.1);
scene.add(glassFront);
// Mullions & storefront header banner
[-6.8, -2.2, 2.2, 6.8].forEach((mx) => addWall(mx, 2.2, 12.1, 0.22, 4.4, 0.28, trimTealMat));
addWall(0, 4.65, 12.1, 14.0, 1.1, 0.32, trimTealMat);
const storefrontSign = new THREE.Mesh(
  new THREE.PlaneGeometry(9.0, 1.0),
  new THREE.MeshBasicMaterial({ map: makeSignTexture('SCHOOL OF THE FUTURE · TIU WB', 'BOOKMARKED', '', '#0B3C49', '#F2B544') })
);
storefrontSign.position.set(0, 4.65, 11.9);
storefrontSign.rotation.y = Math.PI;
scene.add(storefrontSign);

// Ceiling group (auto-hides in Orbit & Eagle Eye views!)
const ceilingGroup = new THREE.Group();
const ceilingSlab = new THREE.Mesh(
  new THREE.BoxGeometry(28.6, 0.24, 24.6),
  new THREE.MeshStandardMaterial({ color: 0xFAF7F0, roughness: 0.9 })
);
ceilingSlab.position.set(0, 5.3, 0);
ceilingGroup.add(ceilingSlab);

// 6 glowing Supermarket-style LED ceiling light panels
const panelMat = new THREE.MeshBasicMaterial({ color: 0xFFFDF5 });
[-8, 0, 8].forEach((px) => {
  [-5.5, 4.5].forEach((pz) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.5), panelMat);
    panel.position.set(px, 5.15, pz);
    ceilingGroup.add(panel);
  });
});
scene.add(ceilingGroup);

// --- A. PARALLEL DOUBLE-SIDED BOOK AISLES (True Supermarket Together Vibe!) ---
function addHangingAisleSign(x, z, aisleNo, genreLabel) {
  const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.25, 6);
  const r1 = new THREE.Mesh(rodGeo, inkMat);
  r1.position.set(x - 1.0, 4.55, z);
  const r2 = r1.clone();
  r2.position.x = x + 1.0;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.72, 0.1),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(aisleNo, genreLabel, '', '#0B3C49', '#F2B544') })
  );
  board.position.set(x, 3.85, z);
  scene.add(r1, r2, board);
}

function buildGondolaAisle(x, zCenter, length, booksSlice) {
  const g = new THREE.Group();
  g.position.set(x, 0, zCenter);

  // Center spine divider wall
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, length), woodMat);
  core.position.y = 1.275;
  core.castShadow = true;
  core.receiveShadow = true;
  g.add(core);

  // Top & base trim caps
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, length + 0.12), trimTealMat);
  base.position.y = 0.11;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, length + 0.12), trimTealMat);
  topCap.position.y = 2.6;
  g.add(base, topCap);

  // 3 horizontal shelves on BOTH sides
  [0.24, 1.02, 1.8].forEach((sy) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, length), darkWoodMat);
    plank.position.y = sy;
    g.add(plank);
  });

  // Pack books densely edge-to-edge on BOTH sides!
  const cols = Math.floor(length / 0.44);
  let bIdx = 0;
  [-1, 1].forEach((side) => {
    [0.275, 1.055, 1.835].forEach((sy) => {
      for (let c = 0; c < cols; c++) {
        const book = booksSlice[bIdx % booksSlice.length];
        if (!book) continue;
        const isFirst = !shelfSpinesById.has(book.id);
        const h = 0.46 + (bIdx % 3) * 0.07;
        const zOff = -length / 2 + 0.28 + c * 0.44;
        const spine = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, h, 0.26),
          new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.65 })
        );
        spine.position.set(side * 0.34, sy + h / 2, zOff);
        spine.castShadow = true;
        spine.userData.baseX = spine.position.x;
        spine.userData.pullDir = side;
        g.add(spine);

        if (isFirst) shelfSpinesById.set(book.id, spine);
        registerInteractive(spine, `Grab: ${book.title} (${book.genre})`, () => openBookShelfModal(book));
        bIdx++;
      }
    });
  });

  scene.add(g);
}

// 3 parallel double-sided book aisles filling the West/Center store!
const sliceA = BOOKS.slice(0, 11);
const sliceB = BOOKS.slice(11, 22);
const sliceC = BOOKS.slice(22);

buildGondolaAisle(-10.2, -1.6, 10.6, sliceA);
buildGondolaAisle(-5.8, -1.6, 10.6, sliceB);
buildGondolaAisle(-1.4, -1.6, 10.6, sliceC);

addHangingAisleSign(-10.2, -1.6, 'AISLE 1', 'FICTION');
addHangingAisleSign(-5.8, -1.6, 'AISLE 2', 'SCI-FI & NON-FIC');
addHangingAisleSign(-1.4, -1.6, 'AISLE 3', 'INDIAN & CLASSICS');

// --- B. FRONT CHECKOUT / CHECK-IN COUNTER (near glass entrance!) ---
const checkinDesk = new THREE.Mesh(
  new THREE.BoxGeometry(5.6, 1.05, 1.25),
  new THREE.MeshStandardMaterial({ color: 0x0B3C49, roughness: 0.68 })
);
checkinDesk.position.set(-4.6, 0.525, 8.2);
checkinDesk.castShadow = true;
checkinDesk.receiveShadow = true;
scene.add(checkinDesk);

const checkinTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.1, 1.4), marigoldMat);
checkinTop.position.set(-4.6, 1.08, 8.2);
scene.add(checkinTop);

// Monitor + Scanner prop
const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.08), inkMat);
monitor.position.set(-5.6, 1.45, 8.2);
scene.add(monitor);

const dropBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.9), trimCrimsonMat);
dropBox.position.set(-0.6, 0.625, 8.2);
dropBox.castShadow = true;
scene.add(dropBox);

const guestbook = [];
function openCheckinModal() {
  const recentHtml = guestbook.length
    ? `<div style="margin-top:0.85rem;padding-top:0.6rem;border-top:1px solid rgba(20,20,20,0.15);"><strong>Recent Check-ins:</strong><ul style="margin:0.35rem 0 0;padding-left:1.2rem;font-size:0.86rem;">${guestbook.slice(-6).reverse().map((g) => `<li>${escapeHtml(g.name)} (${escapeHtml(g.dept)}) — ${escapeHtml(g.time)}</li>`).join('')}</ul></div>`
    : '';
  openModal('Check-in Counter', 'Sign In to BOOKMARKED', `
    <p>Check in at the front desk to stamp your reader pass and join the live guestbook.</p>
    <form id="checkin-form" class="modal-form">
      <input type="text" id="ci-name" placeholder="Your Name *" required value="${escapeHtml(playerName === 'Reader' ? '' : playerName)}" />
      <input type="text" id="ci-dept" placeholder="Department / Year *" required />
      <button type="submit" class="station-cta">Check In Now</button>
      <p id="ci-msg" style="margin:0;font-weight:700;color:#0B3C49;"></p>
    </form>
    ${recentHtml}
  `);
  document.getElementById('checkin-form')?.addEventListener('submit', (e) => {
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
    addChatMessage('', `${nm} (${dept}) checked in!`, true);
    showToast(`Checked in as ${nm}`, 'join');
    document.getElementById('ci-msg').textContent = `Welcome in, ${nm}! Enjoy the aisles & cafe.`;
  });
}
registerInteractive(checkinDesk, 'Check-in Counter (Sign guestbook)', openCheckinModal);
registerInteractive(checkinTop, 'Check-in Counter (Sign guestbook)', openCheckinModal);
registerInteractive(dropBox, 'Book Return Box (Return held book)', () => {
  if (heldBook) returnBookToShelf(heldBook, true);
  else showToast('Carry any grabbed book here to return it!');
});

// --- C. NORTH WALL: COMMUNITY SCREEN & EVENTS BOARD ---
const SCREEN_SLIDES = [
  { h: 'Welcome to', t: 'BOOKMARKED', s: 'Click to switch slide · Different Readers. Shared Stories.' },
  { h: 'Currently Reading', t: 'The Shadow Lines', s: 'Amitav Ghosh · Monthly Circle Dec 20 at 4:30 PM' },
  { h: 'Grab & Read', t: '3 Parallel Aisles', s: 'Click any book spine, carry it to a cafe table & read!' },
  { h: 'Cafe Counter', t: 'Coffee & Chai', s: 'Order a cup at the East Cafe & read by the window' }
];
let currentSlideIdx = 0;

const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.6, 0.28), inkMat);
screenFrame.position.set(-4.2, 2.9, -11.82);
scene.add(screenFrame);

const screenMat = new THREE.MeshBasicMaterial({
  map: makeSignTexture(SCREEN_SLIDES[0].h, SCREEN_SLIDES[0].t, SCREEN_SLIDES[0].s)
});
const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(10.1, 3.15), screenMat);
screenFace.position.set(-4.2, 2.9, -11.66);
scene.add(screenFace);

function setScreenSlide(idx, broadcast = false) {
  currentSlideIdx = ((idx % SCREEN_SLIDES.length) + SCREEN_SLIDES.length) % SCREEN_SLIDES.length;
  const sl = SCREEN_SLIDES[currentSlideIdx];
  screenMat.map.dispose();
  screenMat.map = makeSignTexture(sl.h, sl.t, sl.s);
  screenMat.needsUpdate = true;
  if (broadcast) realtime.send('screen_slide', { idx: currentSlideIdx });
}
registerInteractive(screenFace, 'Community Screen (Click to switch slide)', () => {
  setScreenSlide(currentSlideIdx + 1, true);
  showToast(`Screen: ${SCREEN_SLIDES[currentSlideIdx].t}`);
});

// Events Notice Board (East of Screen)
const eventsBoard = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 2.5, 0.2),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('Events Board', 'MEETUPS', 'Dec 20 · Jan 12 · Jan 28', '#8C5E3C', '#F6F1E7') })
);
eventsBoard.position.set(4.5, 2.75, -11.82);
scene.add(eventsBoard);

function downloadNextMeetupICS() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BOOKMARKED//TIU WB//EN',
    'BEGIN:VEVENT', 'DTSTART:20261220T110000Z', 'DTEND:20261220T123000Z',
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
registerInteractive(eventsBoard, 'Events Board (Schedule & .ics download)', () => {
  openModal('Events Board', 'Upcoming Club Meetups', `
    <p><strong>Dec 20, 2026 · 4:30 PM:</strong> Monthly Book Circle — <em>The Shadow Lines</em></p>
    <p><strong>Jan 12, 2027 · 3:30 PM:</strong> Blind Date With a Book — Winter Swap</p>
    <p><strong>Jan 28, 2027 · 5:00 PM:</strong> Verse &amp; Chai Poetry Evening</p>
    <button type="button" id="ics-download-btn" class="station-cta">Download .ics Calendar Invite</button>
  `);
  document.getElementById('ics-download-btn')?.addEventListener('click', downloadNextMeetupICS);
});

// --- D. EAST READING CAFE (Sunlit Espresso Bar + Pastry Case + Tables!) ---
const cafeCounter = new THREE.Mesh(
  new THREE.BoxGeometry(1.3, 1.05, 8.2),
  darkWoodMat
);
cafeCounter.position.set(11.6, 0.525, -4.4);
cafeCounter.castShadow = true;
scene.add(cafeCounter);

const cafeTop = new THREE.Mesh(
  new THREE.BoxGeometry(1.45, 0.1, 8.4),
  new THREE.MeshStandardMaterial({ color: 0xFAF6EE, roughness: 0.4 })
);
cafeTop.position.set(11.6, 1.08, -4.4);
scene.add(cafeTop);

// Red espresso machine + steam puffs
const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 1.05), trimCrimsonMat);
espresso.position.set(11.6, 1.5, -6.5);
espresso.castShadow = true;
scene.add(espresso);

const steamPuffs = [];
for (let i = 0; i < 4; i++) {
  const puff = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.42 })
  );
  puff.position.set(11.6, 1.95 + i * 0.28, -6.5);
  scene.add(puff);
  steamPuffs.push({ mesh: puff, offset: i * 0.4 });
}

// Pastry case
const pastryCase = new THREE.Mesh(
  new THREE.BoxGeometry(0.85, 0.6, 1.9),
  new THREE.MeshStandardMaterial({ color: 0xE6F4FA, transparent: true, opacity: 0.4, roughness: 0.1 })
);
pastryCase.position.set(11.6, 1.44, -2.5);
scene.add(pastryCase);

// Menu board on East wall
const menuBoard = new THREE.Mesh(
  new THREE.PlaneGeometry(5.8, 1.9),
  new THREE.MeshBasicMaterial({ map: makeSignTexture('READING CAFE', 'COFFEE · CHAI', 'Matcha · Hot Cocoa · Pastries', '#2B1B14', '#F2B544') })
);
menuBoard.position.set(13.92, 3.2, -4.4);
menuBoard.rotation.y = -Math.PI / 2;
scene.add(menuBoard);

const CAFE_MENU = [
  { name: 'Filter Coffee', desc: 'Bold South Indian roast' },
  { name: 'Masala Chai', desc: 'Cardamom & ginger' },
  { name: 'Iced Matcha', desc: 'Oat milk, lightly sweet' },
  { name: 'Hot Chocolate', desc: 'Dark cocoa & marshmallow' }
];
function openCafeModal() {
  openModal('Reading Cafe', 'Order a Drink', `
    <p>Carry your cup anywhere in the bookstore or set up at a sunlit table with a book.</p>
    <div class="modal-grid">
      ${CAFE_MENU.map((d) => `<button type="button" class="menu-card" data-drink="${escapeHtml(d.name)}"><strong>${escapeHtml(d.name)}</strong><span>${escapeHtml(d.desc)}</span></button>`).join('')}
    </div>
  `);
  modalBody.querySelectorAll('.menu-card').forEach((card) => {
    card.addEventListener('click', () => {
      heldDrink = card.dataset.drink;
      player.userData.cupGroup.visible = true;
      updateCarryBar();
      realtime.updateLocal({ drink: heldDrink });
      realtime.send('drink', { name: playerName, drink: heldDrink });
      showToast(`Ordered ${heldDrink}!`);
      modal.hidden = true;
    });
  });
}
registerInteractive(cafeCounter, 'Cafe Counter (Order Coffee/Chai/Matcha)', openCafeModal);
registerInteractive(cafeTop, 'Cafe Counter (Order Coffee/Chai/Matcha)', openCafeModal);

// Cafe & Reading Tables (click to place your held book & read!)
function createTable(id, label, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.1, 1.85),
    new THREE.MeshStandardMaterial({ color: 0xFAF6EE, roughness: 0.45 })
  );
  top.position.y = 0.82;
  top.castShadow = true;
  top.receiveShadow = true;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.8, 10), inkMat);
  pedestal.position.y = 0.4;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 12), inkMat);
  foot.position.y = 0.03;
  g.add(top, pedestal, foot);

  // Two cozy chairs facing each other (clickable to sit!)
  [-1.25, 1.25].forEach((cz) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.65), seatMat);
    seat.position.set(0, 0.46, cz);
    seat.castShadow = true;
    g.add(seat);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 8), inkMat);
    leg.position.set(0, 0.22, cz);
    g.add(leg);

    const sd = { pos: new THREE.Vector3(x, 0, z + cz), facingYaw: cz < 0 ? 0 : Math.PI, occupied: false };
    seats.push(sd);
    registerInteractive(seat, `Sit at ${label}`, () => sitAt(sd));
  });
  scene.add(g);

  const tbl = { id, label, pos: new THREE.Vector3(x, 0, z), surfaceY: 0.88, placedBook: null };
  tables.push(tbl);

  registerInteractive(top, `${label} (Click to place/read book)`, () => {
    if (heldBook) placeBookOnTable(heldBook, tbl, true);
    else if (tbl.placedBook) openBookReadingModal(tbl.placedBook.book, tbl);
    else showToast('Grab a book from any aisle first!');
  });
}

createTable('cafe-1', 'Cafe Table 1', 6.4, -4.4);
createTable('cafe-2', 'Cafe Table 2', 6.4, 1.8);
createTable('cafe-3', 'Window Table 3', 6.4, 7.6);
createTable('cafe-4', 'Corner Table 4', 10.6, 5.2);

/* -------------------------------------------------------------------------
   5. GRAB, PLACE ON TABLE & READ BOOKS
   ------------------------------------------------------------------------- */
let heldBook = null;
let heldDrink = null;

function updateCarryBar() {
  if (!carryBar) return;
  if (!heldBook && !heldDrink) { carryBar.hidden = true; return; }
  carryBar.hidden = false;
  if (heldBook && heldDrink) carryLabel.textContent = `${heldBook.title} + ${heldDrink}`;
  else if (heldBook) carryLabel.textContent = `Holding: ${heldBook.title} (click any table)`;
  else carryLabel.textContent = `Sipping: ${heldDrink}`;
  if (carryReadBtn) carryReadBtn.hidden = !heldBook;
  if (carryReturnBtn) carryReturnBtn.hidden = !heldBook;
  if (carryDropDrinkBtn) carryDropDrinkBtn.hidden = !heldDrink;
}

function grabBook(book, broadcast = true) {
  if (!book) return;
  if (heldBook && heldBook.id !== book.id) returnBookToShelf(heldBook, broadcast);
  tables.forEach((t) => {
    if (t.placedBook && t.placedBook.book.id === book.id) {
      scene.remove(t.placedBook.mesh);
      t.placedBook = null;
    }
  });
  heldBook = book;
  player.userData.heldBookMat.color.set(book.spineColor || '#C4161C');
  player.userData.heldBookMesh.visible = true;
  fpBookMat.color.set(book.spineColor || '#C4161C');
  fpBookMesh.visible = true;
  updateCarryBar();

  if (broadcast) {
    realtime.updateLocal({ bookId: book.id, bookColor: book.spineColor });
    realtime.send('book_grab', { name: playerName, bookId: book.id });
    showToast(`Grabbed "${book.title}" — walk to any table!`);
  }
}

function placeBookOnTable(book, tbl, broadcast = true) {
  if (!book || !tbl) return;
  if (tbl.placedBook) {
    scene.remove(tbl.placedBook.mesh);
    tbl.placedBook = null;
  }
  const flatBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.1, 0.42),
    new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.65 })
  );
  flatBook.position.set(tbl.pos.x, tbl.surfaceY + 0.04, tbl.pos.z);
  flatBook.rotation.y = 0.25;
  flatBook.castShadow = true;
  scene.add(flatBook);
  registerInteractive(flatBook, `Read: ${book.title}`, () => openBookReadingModal(book, tbl));
  tbl.placedBook = { book, mesh: flatBook };

  if (broadcast) {
    heldBook = null;
    player.userData.heldBookMesh.visible = false;
    fpBookMesh.visible = false;
    updateCarryBar();
    realtime.updateLocal({ bookId: null });
    realtime.send('book_place', { name: playerName, bookId: book.id, tableId: tbl.id });
    showToast(`Placed "${book.title}" on ${tbl.label}`);
  }
}

function returnBookToShelf(book, broadcast = true) {
  if (!book) return;
  tables.forEach((t) => {
    if (t.placedBook && t.placedBook.book.id === book.id) {
      scene.remove(t.placedBook.mesh);
      t.placedBook = null;
    }
  });
  if (heldBook && heldBook.id === book.id) {
    heldBook = null;
    player.userData.heldBookMesh.visible = false;
    fpBookMesh.visible = false;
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
    <button type="button" id="bk-grab-btn" class="station-cta">Grab Book</button>
    <button type="button" id="bk-read-now-btn" class="station-cta secondary">Read Preview</button>
  `);
  document.getElementById('bk-grab-btn')?.addEventListener('click', () => { grabBook(book, true); modal.hidden = true; });
  document.getElementById('bk-read-now-btn')?.addEventListener('click', () => openBookReadingModal(book, null));
}

function openBookReadingModal(book, tbl) {
  const hasPdf = Boolean(book.pdfUrl);
  const hasReadUrl = Boolean(book.readUrl);
  const query = encodeURIComponent(`${book.title} ${book.author}`);
  const openLibUrl = `https://openlibrary.org/search?q=${query}`;

  const readerBlock = hasPdf
    ? `<iframe class="pdf-frame" src="${escapeHtml(book.pdfUrl)}#view=FitH" title="PDF Reader: ${escapeHtml(book.title)}"></iframe>
       <div style="margin-top:0.5rem;">
         <a class="station-cta" href="${escapeHtml(book.pdfUrl)}" target="_blank" rel="noopener noreferrer">Open Fullscreen PDF</a>
         <a class="station-cta secondary" href="${escapeHtml(book.pdfUrl)}" download>Download PDF</a>
       </div>`
    : `<p style="font-size:0.9rem;background:rgba(11,60,73,0.08);padding:0.7rem 0.9rem;border-radius:6px;margin-top:0.75rem;">
         Preview or borrow this book on Open Library, or jump into our free public-domain classics library to read full books right now.
       </p>
       ${hasReadUrl ? `<a class="station-cta" href="${escapeHtml(book.readUrl)}" target="_blank" rel="noopener noreferrer">Read Free Full Book</a>` : `<a class="station-cta" href="${openLibUrl}" target="_blank" rel="noopener noreferrer">Preview / Borrow (Open Library)</a>`}
       <button type="button" id="rd-free-classics-btn" class="station-cta secondary">Browse Free Classics</button>`;

  openModal(`Reading · ${book.genre}`, book.title, `
    <p><strong>By ${escapeHtml(book.author)}</strong> · Rating ${escapeHtml(book.rating)} / 5</p>
    <blockquote style="border-left:3px solid #F2B544;margin:0.6rem 0;padding:0.35rem 0.85rem;font-style:italic;background:rgba(242,181,68,0.14);border-radius:4px;">
      “${escapeHtml(book.review)}”
    </blockquote>
    ${readerBlock}
    <div style="margin-top:0.4rem;">
      ${tbl ? `<button type="button" id="rd-pickup-btn" class="station-cta gold">Pick Up Book</button>` : ''}
      <button type="button" id="rd-return-btn" class="station-cta secondary">Return to Shelf</button>
    </div>
  `, hasPdf);
  document.getElementById('rd-free-classics-btn')?.addEventListener('click', openFreeClassicsModal);
  document.getElementById('rd-pickup-btn')?.addEventListener('click', () => { grabBook(book, true); modal.hidden = true; });
  document.getElementById('rd-return-btn')?.addEventListener('click', () => { returnBookToShelf(book, true); modal.hidden = true; });
}

// Embedded Internet Archive Page-Flipping Book Reader (no borrow wall!)
function openArchiveEmbed(identifier, title, creator = '') {
  const embedUrl = `https://archive.org/embed/${encodeURIComponent(identifier)}`;
  const detailsUrl = `https://archive.org/details/${encodeURIComponent(identifier)}`;
  openModal('In-World Book Reader', title, `
    ${creator ? `<p style="margin:0 0 0.4rem;"><strong>By ${escapeHtml(creator)}</strong></p>` : ''}
    <iframe class="pdf-frame" src="${embedUrl}" title="Book Reader: ${escapeHtml(title)}" allowfullscreen></iframe>
    <div style="margin-top:0.55rem;">
      <button type="button" id="back-to-catalog-btn" class="station-cta secondary">&larr; Back to Library Search</button>
      <a class="station-cta" href="${detailsUrl}" target="_blank" rel="noopener noreferrer">Open / Download PDF</a>
    </div>
  `, true);
  document.getElementById('back-to-catalog-btn')?.addEventListener('click', openFreeClassicsModal);
}

// Live Open-Access Library Search: Internet Archive (open texts) + Project Gutenberg
let activeLibrarySource = 'archive'; // 'archive' | 'gutenberg'

async function loadArchiveOpenBooks(searchQuery = '') {
  const listEl = document.getElementById('classic-results');
  if (!listEl) return;
  listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">Searching open readable books on Internet Archive…</p>';
  try {
    const cleanQ = searchQuery.trim() || 'literature classic';
    const q = `(${cleanQ}) AND mediatype:texts AND NOT collection:inlibrary AND NOT collection:printdisabled`;
    const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=year&sort[]=downloads+desc&rows=18&output=json`;
    const res = await fetch(url);
    const data = await res.json();
    const docs = (data.response && data.response.docs) || [];
    if (!docs.length) {
      listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">No open readable books found for that search. Try a classic title or author (e.g., Tagore, Sherlock Holmes, Dracula, Pride and Prejudice).</p>';
      return;
    }
    listEl.innerHTML = docs.map((d) => {
      const title = Array.isArray(d.title) ? d.title[0] : (d.title || 'Untitled');
      const creator = Array.isArray(d.creator) ? d.creator[0] : (d.creator || 'Unknown author');
      const year = d.year ? ` (${d.year})` : '';
      return `
        <div class="classic-item">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(creator)}${escapeHtml(year)}</span>
          <button type="button" class="read-inline-btn" data-id="${escapeHtml(d.identifier)}" data-title="${escapeHtml(title)}" data-creator="${escapeHtml(creator)}">Read Inside Bookstore</button>
          <a href="https://archive.org/details/${encodeURIComponent(d.identifier)}" target="_blank" rel="noopener noreferrer" style="color:#0B3C49;">Details / PDF Download</a>
        </div>
      `;
    }).join('');
    listEl.querySelectorAll('.read-inline-btn').forEach((btn) => {
      btn.addEventListener('click', () => openArchiveEmbed(btn.dataset.id, btn.dataset.title, btn.dataset.creator));
    });
  } catch {
    listEl.innerHTML = '<p style="color:#C4161C;grid-column:1/-1;">Could not reach Internet Archive right now. Switch to the <strong>Project Gutenberg</strong> tab or use <strong>NDLI</strong> above.</p>';
  }
}

async function loadFreeClassics(searchQuery = '') {
  const listEl = document.getElementById('classic-results');
  if (!listEl) return;
  listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">Loading free public-domain books…</p>';
  try {
    const url = searchQuery.trim()
      ? `https://gutendex.com/books/?search=${encodeURIComponent(searchQuery.trim())}`
      : 'https://gutendex.com/books/?sort=popular';
    const res = await fetch(url);
    const data = await res.json();
    const results = (data.results || []).slice(0, 18);
    if (!results.length) {
      listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">No matching public-domain books found. Try another author or title (e.g., Tagore, Austen, Doyle).</p>';
      return;
    }
    listEl.innerHTML = results.map((b) => {
      const author = (b.authors && b.authors[0] && b.authors[0].name) || 'Unknown author';
      const formats = b.formats || {};
      const readUrl = formats['text/html; charset=utf-8'] || formats['text/html'] || formats['text/plain; charset=utf-8'] || `https://www.gutenberg.org/ebooks/${b.id}`;
      const epubUrl = formats['application/epub+zip'] || '';
      return `
        <div class="classic-item">
          <strong>${escapeHtml(b.title)}</strong>
          <span>${escapeHtml(author)}</span>
          <a href="${escapeHtml(readUrl)}" target="_blank" rel="noopener noreferrer">Read Full Book &rarr;</a>
          ${epubUrl ? `<a href="${escapeHtml(epubUrl)}" style="color:#0B3C49;">Download EPUB</a>` : ''}
        </div>
      `;
    }).join('');
  } catch {
    listEl.innerHTML = '<p style="color:#C4161C;grid-column:1/-1;">Could not reach Project Gutenberg catalog right now.</p>';
  }
}

function runLibrarySearch(query = '') {
  if (activeLibrarySource === 'archive') loadArchiveOpenBooks(query);
  else loadFreeClassics(query);
}

function openFreeClassicsModal() {
  openModal('Open Digital Library', 'Read Real Books (No Borrow Wall)', `
    <p style="margin:0;font-size:0.9rem;">Search open readable books from <strong>Internet Archive</strong> (in-world page-flipping reader) and <strong>Project Gutenberg</strong> (70,000+ classics) — or open <strong>NDLI</strong> for TIU India college PDFs.</p>
    <div class="reader-tabs">
      <button type="button" class="reader-tab ${activeLibrarySource === 'archive' ? 'active' : ''}" data-src="archive">Internet Archive (Read Here)</button>
      <button type="button" class="reader-tab ${activeLibrarySource === 'gutenberg' ? 'active' : ''}" data-src="gutenberg">Project Gutenberg (70k+)</button>
      <a class="reader-tab ndli" href="https://ndl.iitkgp.ac.in/" target="_blank" rel="noopener noreferrer">Open NDLI (India) &rarr;</a>
    </div>
    <form id="classic-search-form" class="classic-search-row">
      <input type="text" id="classic-search-input" placeholder="Search title or author (e.g., Tagore, Sherlock Holmes, Dracula, Kafka)..." />
      <button type="submit" class="station-cta" style="margin:0;">Search</button>
    </form>
    <div id="classic-results" class="classic-list"></div>
  `, true);

  document.querySelectorAll('.reader-tab[data-src]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeLibrarySource = tab.dataset.src;
      document.querySelectorAll('.reader-tab[data-src]').forEach((t) => t.classList.toggle('active', t === tab));
      runLibrarySearch(document.getElementById('classic-search-input')?.value || '');
    });
  });

  document.getElementById('classic-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    runLibrarySearch(document.getElementById('classic-search-input')?.value || '');
  });
  runLibrarySearch('');
}

classicsBtn?.addEventListener('click', openFreeClassicsModal);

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
   6. PLAYER, FIRST-PERSON VIEWMODEL, REALTIME PEERS & CAMERA MODES
   ------------------------------------------------------------------------- */
let playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
let playerColor = '#C4161C';
let playerStyle = 'cap';
let hasEntered = !entryOverlay;
let cameraMode = 'fp'; // Default: Supermarket Together First-Person!
let yaw = 0;           // Looking north (-Z) into the bright bookstore!
let pitch = -0.05;
let isSeated = false;
let currentSeat = null;
let jumpVel = 0;
let isGrounded = true;
const GRAVITY = -26;
const JUMP_SPEED = 9.0;

const player = createVoxelAvatar({ shirt: playerColor, hasCap: true, hasGlasses: false });
player.position.set(2.4, 0, 9.6);
scene.add(player);
const playerLabel = addAvatarLabel(playerName, player, 'player-tag');

// First-Person held book viewmodel attached to camera
const fpBookMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.6 });
const fpBookMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.07), fpBookMat);
fpBookMesh.position.set(0.42, -0.32, -0.72);
fpBookMesh.rotation.set(-0.25, -0.35, 0.08);
fpBookMesh.visible = false;
camera.add(fpBookMesh);
scene.add(camera);

const peerMeshes = new Map();
function updateOnlineCount() {
  if (onlineCountEl) onlineCountEl.textContent = `${1 + realtime.getPeerCount()} live`;
}
function getOrCreatePeer(peer) {
  let entry = peerMeshes.get(peer.id);
  if (!entry) {
    const avatar = createVoxelAvatar({
      shirt: peer.color || '#22C55E',
      hasCap: peer.style === 'cap',
      hasGlasses: peer.style === 'glasses'
    });
    avatar.position.set(peer.x ?? 2.4, peer.y ?? 0, peer.z ?? 9.6);
    scene.add(avatar);
    const label = addAvatarLabel(peer.name || 'Reader', avatar, 'peer-tag');
    entry = { avatar, label, targetPos: avatar.position.clone(), yaw: peer.yaw ?? 0, state: 'idle', hasBook: Boolean(peer.bookId), hasDrink: Boolean(peer.drink) };
    peerMeshes.set(peer.id, entry);
  }
  return entry;
}

realtime.on('status', (l) => { if (liveStatusEl) liveStatusEl.textContent = l; });
realtime.on('peer_join', (p) => { getOrCreatePeer(p); updateOnlineCount(); showToast(`${p.name || 'A reader'} entered`, 'join'); addChatMessage('', `${p.name || 'A reader'} entered.`, true); });
realtime.on('peer_update', (p) => {
  const e = getOrCreatePeer(p);
  if (p.name) e.label.el.textContent = p.name;
  if (p.color) e.avatar.userData.shirtMat.color.set(p.color);
  if (p.style) { e.avatar.userData.brim.visible = p.style === 'cap'; e.avatar.userData.glasses.visible = p.style === 'glasses'; }
  if (typeof p.x === 'number' && typeof p.z === 'number') e.targetPos.set(p.x, typeof p.y === 'number' ? p.y : 0, p.z);
  if (typeof p.yaw === 'number') e.yaw = p.yaw;
  e.state = p.seated ? 'sit' : 'idle';
  e.hasBook = Boolean(p.bookId);
  e.hasDrink = Boolean(p.drink);
  e.avatar.userData.heldBookMesh.visible = e.hasBook;
  if (p.bookColor) e.avatar.userData.heldBookMat.color.set(p.bookColor);
  e.avatar.userData.cupGroup.visible = e.hasDrink;
});
realtime.on('peer_leave', (p) => {
  const e = peerMeshes.get(p.id);
  if (e) { scene.remove(e.avatar); removeFloatingLabel(e.label); peerMeshes.delete(p.id); }
  updateOnlineCount();
  showToast(`${p.name || 'A reader'} left`, 'leave');
  addChatMessage('', `${p.name || 'A reader'} left.`, true);
});
realtime.on('chat', ({ name, zone, text }) => addChatMessage(`${name} (${zone || 'Store'})`, text, false));
realtime.on('book_grab', ({ name, bookId }) => { const b = BOOKS.find((x) => x.id === bookId); if (b) showToast(`${name} grabbed "${b.title}"`); });
realtime.on('book_place', ({ name, bookId, tableId }) => {
  const b = BOOKS.find((x) => x.id === bookId);
  const t = tables.find((x) => x.id === tableId);
  if (b && t) { placeBookOnTable(b, t, false); showToast(`${name} placed "${b.title}" on ${t.label}`); }
});
realtime.on('book_return', ({ bookId }) => { const b = BOOKS.find((x) => x.id === bookId); if (b) returnBookToShelf(b, false); });
realtime.on('drink', ({ name, drink }) => { if (drink) showToast(`${name} ordered ${drink}`); });
realtime.on('checkin', (entry) => { guestbook.push(entry); addChatMessage('', `${entry.name} (${entry.dept}) checked in!`, true); });
realtime.on('screen_slide', ({ idx }) => setScreenSlide(idx, false));

const DOCK_SPOTS = {
  checkin: { pos: new THREE.Vector3(2.4, 0, 9.6), yaw: 0.4, label: 'Entrance & Check-in' },
  aisles:  { pos: new THREE.Vector3(-3.6, 0, 5.2), yaw: 0, label: 'Book Aisles' },
  cafe:    { pos: new THREE.Vector3(8.6, 0, -2.5), yaw: -Math.PI / 2, label: 'Reading Cafe' },
  screen:  { pos: new THREE.Vector3(-4.2, 0, -6.5), yaw: 0, label: 'Community Screen' },
  board:   { pos: new THREE.Vector3(4.5, 0, -7.2), yaw: 0, label: 'Events Board' }
};

let currentZone = 'Entrance & Check-in';
function setZoneLabel(label) {
  if (currentZone !== label) {
    currentZone = label;
    if (zoneIndicator) zoneIndicator.textContent = label;
  }
}

function setCameraMode(mode) {
  cameraMode = mode;
  camButtons.forEach((b) => b.classList.toggle('active', b.dataset.cam === mode));

  const isOverhead = mode === 'orbit' || mode === 'eagle';
  ceilingGroup.visible = !isOverhead; // Auto-open roof when looking from above!
  player.visible = mode !== 'fp';
  if (playerLabel) playerLabel.el.style.visibility = mode === 'fp' ? 'hidden' : 'visible';
  fpBookMesh.visible = mode === 'fp' && Boolean(heldBook);
  crosshair?.classList.toggle('visible', mode === 'fp' && hasEntered);

  if (mode === 'fp') {
    controls.enabled = false;
    camera.fov = 62;
    camera.updateProjectionMatrix();
    showToast('View: First Person (Move mouse to look — Esc unlocks cursor)');
  } else if (mode === 'eagle') {
    controls.enabled = true;
    camera.fov = 45;
    camera.updateProjectionMatrix();
    camera.position.set(0, 31, 14);
    controls.target.set(0, 0, 0);
    showToast('View: Eagle Eye (Roof Open)');
  } else if (mode === 'screen') {
    controls.enabled = true;
    camera.fov = 50;
    camera.updateProjectionMatrix();
    camera.position.set(-4.2, 2.8, -5.2);
    controls.target.set(-4.2, 2.8, -11.8);
    showToast('View: Community Screen');
  } else {
    controls.enabled = true;
    camera.fov = 45;
    camera.updateProjectionMatrix();
    camera.position.set(16, 17, 22);
    controls.target.set(0, 0.8, 0);
    showToast('View: Orbit Dollhouse (Roof Open)');
  }
}
camButtons.forEach((b) => b.addEventListener('click', () => setCameraMode(b.dataset.cam)));

function sitAt(seat) {
  if (seat.occupied) return;
  if (currentSeat) currentSeat.occupied = false;
  currentSeat = seat;
  currentSeat.occupied = true;
  isSeated = true;
  player.position.copy(seat.pos);
  yaw = seat.facingYaw;
  if (sitBtn) sitBtn.textContent = 'Stand';
  realtime.updateLocal({ seated: true });
}

sitBtn?.addEventListener('click', () => {
  if (isSeated) {
    if (currentSeat) currentSeat.occupied = false;
    currentSeat = null;
    isSeated = false;
    player.position.z += 0.6;
    sitBtn.textContent = 'Sit';
    realtime.updateLocal({ seated: false });
    return;
  }
  let best = null, dBest = Infinity;
  seats.forEach((s) => { if (!s.occupied) { const d = player.position.distanceTo(s.pos); if (d < dBest) { dBest = d; best = s; } } });
  if (best) sitAt(best);
});

// Character Creator wiring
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
    playerStyle = btn.dataset.style;
    player.userData.brim.visible = playerStyle === 'cap';
    player.userData.glasses.visible = playerStyle === 'glasses';
  });
});
enterHouseBtn?.addEventListener('click', () => {
  playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
  if (playerLabel) playerLabel.el.textContent = playerName;
  const spot = DOCK_SPOTS[(startZoneSelect && startZoneSelect.value) || 'checkin'] || DOCK_SPOTS.checkin;
  player.position.copy(spot.pos);
  yaw = spot.yaw;
  setZoneLabel(spot.label);

  hasEntered = true;
  entryOverlay.classList.add('hidden');
  setCameraMode('fp');

  realtime.connect({
    name: playerName, color: playerColor, style: playerStyle,
    x: player.position.x, y: 0, z: player.position.z, yaw
  });
  updateOnlineCount();
  showToast('Welcome! Drag mouse to look, WASD to walk, Space to jump.', 'join');
});
avatarBtn?.addEventListener('click', () => { if (entryOverlay) { entryOverlay.classList.remove('hidden'); hasEntered = false; crosshair?.classList.remove('visible'); } });

document.querySelectorAll('[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.dock-btn[data-goto]').forEach((b) => b.classList.remove('active'));
    document.querySelector(`.dock-btn[data-goto="${btn.dataset.goto}"]`)?.classList.add('active');
    const spot = DOCK_SPOTS[btn.dataset.goto];
    if (spot) {
      if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; if (sitBtn) sitBtn.textContent = 'Sit'; }
      player.position.copy(spot.pos);
      yaw = spot.yaw;
      setZoneLabel(spot.label);
    }
  });
});

// Calls (real Jitsi Meet) + Mic + Chat + Sound
function openCallModal(zoneName) {
  const slug = zoneName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  openModal('Voice & Video Call', `${zoneName} Live Room`, `
    <p>Join everyone currently in BOOKMARKED via Jitsi Meet (audio, video &amp; screen share).</p>
    <a class="station-cta" href="https://meet.jit.si/bookmarked-tiu-${slug || 'bookstore'}" target="_blank" rel="noopener noreferrer">Open Live Call Room &rarr;</a>
  `);
}
callBtn?.addEventListener('click', () => openCallModal(currentZone));
zoneCallJoin?.addEventListener('click', () => openCallModal(currentZone));

let micStream = null, micActive = false;
micBtn?.addEventListener('click', async () => {
  if (micActive) { micStream?.getTracks().forEach((t) => t.stop()); micStream = null; micActive = false; micBtn.textContent = 'Mic off'; micBtn.classList.remove('mic-on'); return; }
  if (!navigator.mediaDevices?.getUserMedia) { openModal('Microphone', 'Unavailable', '<p>Use the <strong>Call</strong> button to open the Jitsi room.</p>'); return; }
  try { micStream = await navigator.mediaDevices.getUserMedia({ audio: true }); micActive = true; micBtn.textContent = 'Mic on'; micBtn.classList.add('mic-on'); }
  catch { openModal('Microphone', 'Permission Needed', '<p>Microphone access was denied. You can still chat or open the <strong>Call</strong> room.</p>'); }
});

chatBtn?.addEventListener('click', () => {
  chatDrawer.hidden = !chatDrawer.hidden;
  if (!chatDrawer.hidden) {
    if (document.pointerLockElement) document.exitPointerLock?.();
    chatInput?.focus();
  }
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

let soundOn = false, audioCtx = null, musicTimer = null;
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
        osc.type = 'sine'; osc.frequency.value = notes[idx % notes.length];
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.025, audioCtx.currentTime + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.4);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + 1.5); idx++;
      };
      playTone(); musicTimer = setInterval(playTone, 2400);
    } catch {}
  } else clearInterval(musicTimer);
});

function openModal(tag, title, html, wide = false) {
  if (!modal) return;
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (modalCard) modalCard.classList.toggle('reader-wide', wide);
  modalTag.textContent = tag;
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modal.hidden = false;
}
modalClose?.addEventListener('click', () => { modal.hidden = true; });
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) modal.hidden = true; });

/* -------------------------------------------------------------------------
   7. INPUT: FIRST-PERSON MOUSE-LOOK, WASD, SPACE JUMP, RAYCAST INTERACTION
   ------------------------------------------------------------------------- */
const keys = { forward: false, backward: false, left: false, right: false };
let dragging = false, lastX = null, lastY = null, movedDist = 0;

function isTyping(target) {
  return target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
}

canvas.addEventListener('pointerdown', (e) => {
  dragging = true; lastX = e.clientX; lastY = e.clientY; movedDist = 0;
});
window.addEventListener('pointermove', (e) => {
  if (!hasEntered) return;
  const uiOpen = (modal && !modal.hidden) || (chatDrawer && !chatDrawer.hidden);
  if (cameraMode === 'fp' && !uiOpen) {
    if (document.pointerLockElement === canvas) {
      // Silky 360° Pointer-Lock FPS mouse-look
      yaw -= (e.movementX || 0) * 0.0028;
      pitch = Math.max(-0.72, Math.min(0.72, pitch - (e.movementY || 0) * 0.0024));
    } else if (e.target === canvas) {
      // Zero-click free mouse-look (no holding button needed!)
      if (lastX === null || lastY === null) { lastX = e.clientX; lastY = e.clientY; }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX; lastY = e.clientY;
      if (Math.abs(dx) < 120 && Math.abs(dy) < 120) {
        yaw -= dx * 0.0042;
        pitch = Math.max(-0.72, Math.min(0.72, pitch - dy * 0.0034));
      }
    }
  }
  updateHover(e.clientX, e.clientY);
});
window.addEventListener('pointerup', (e) => {
  const wasClick = dragging && movedDist < 14;
  dragging = false;
  if (!wasClick || !hasEntered || (modal && !modal.hidden)) return;
  if (e.target !== canvas) return;
  const hit = pickInteractive(e.clientX, e.clientY);
  if (hit) {
    hit.userData.onActivate();
    return;
  }
  // Clicking empty space in First-Person engages seamless 360° Pointer Lock
  if (cameraMode === 'fp' && document.pointerLockElement !== canvas) {
    try { canvas.requestPointerLock?.(); } catch {}
  }
});

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pickInteractive(clientX, clientY) {
  if (cameraMode === 'fp') {
    ndc.set(0, 0); // Aim straight from crosshair in First-Person!
  } else {
    ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  }
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(interactives, false);
  return hits.length && hits[0].distance < (cameraMode === 'fp' ? 7.5 : 80) ? hits[0].object : null;
}

let lastHover = null;
function updateHover(cx, cy) {
  if (!tooltip) return;
  const hit = pickInteractive(cx, cy);
  if (lastHover && lastHover !== hit && lastHover.userData.baseX !== undefined) {
    lastHover.position.x = lastHover.userData.baseX;
  }
  lastHover = hit;
  if (hit && (!modal || modal.hidden)) {
    if (hit.userData.baseX !== undefined) hit.position.x = hit.userData.baseX + hit.userData.pullDir * 0.14;
    tooltip.textContent = hit.userData.label;
    tooltip.style.left = cameraMode === 'fp' ? '50%' : `${cx}px`;
    tooltip.style.top = cameraMode === 'fp' ? '55%' : `${cy}px`;
    tooltip.classList.add('visible');
  } else {
    tooltip.classList.remove('visible');
  }
}

window.addEventListener('keydown', (e) => {
  if ((modal && !modal.hidden) || !hasEntered || isTyping(e.target)) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (isGrounded) {
      if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; if (sitBtn) sitBtn.textContent = 'Sit'; }
      jumpVel = JUMP_SPEED; isGrounded = false;
    }
  }
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = true;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
  if (e.key === '1') setCameraMode('fp');
  if (e.key === '2') setCameraMode('orbit');
  if (e.key === '3') setCameraMode('eagle');
  if (e.key === '4') setCameraMode('screen');
  if (e.code === 'KeyC' && chatDrawer) { chatDrawer.hidden = !chatDrawer.hidden; if (!chatDrawer.hidden) chatInput?.focus(); }
  if (e.code === 'KeyM' && micBtn) micBtn.click();
  if (e.code === 'Tab' && minimapWrap) { e.preventDefault(); minimapWrap.style.display = minimapWrap.style.display === 'none' ? '' : 'none'; }
  if (e.code === 'KeyE') {
    const hit = pickInteractive(window.innerWidth / 2, window.innerHeight / 2);
    if (hit) hit.userData.onActivate();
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

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* -------------------------------------------------------------------------
   8. ANIMATION LOOP & MINIMAP
   ------------------------------------------------------------------------- */
function worldToMinimap(x, z) {
  return {
    left: Math.max(4, Math.min(96, ((x + 14) / 28) * 100)),
    top: Math.max(6, Math.min(94, ((z + 12) / 24) * 100))
  };
}
function updateMinimap() {
  if (!minimapRooms || !mmMe) return;
  const me = worldToMinimap(player.position.x, player.position.z);
  mmMe.style.left = `${me.left}%`;
  mmMe.style.top = `${me.top}%`;
  minimapRooms.querySelectorAll('.mm-dot.peer, .mm-dot.book').forEach((d) => d.remove());
  peerMeshes.forEach((e) => {
    const d = document.createElement('span'); d.className = 'mm-dot peer';
    const p = worldToMinimap(e.avatar.position.x, e.avatar.position.z);
    d.style.left = `${p.left}%`; d.style.top = `${p.top}%`;
    minimapRooms.appendChild(d);
  });
  tables.forEach((t) => {
    if (!t.placedBook) return;
    const d = document.createElement('span'); d.className = 'mm-dot book';
    const p = worldToMinimap(t.pos.x, t.pos.z);
    d.style.left = `${p.left}%`; d.style.top = `${p.top}%`;
    minimapRooms.appendChild(d);
  });
}

const clock = new THREE.Clock();
const moveVec = new THREE.Vector3();
const projVec = new THREE.Vector3();
let lastSyncTime = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  let isWalking = false;

  if (!hasEntered) {
    // Inviting sunlit preview pan inside the bookstore while choosing character!
    ceilingGroup.visible = true;
    player.visible = false;
    camera.position.set(Math.sin(elapsed * 0.25) * 4.5, 2.35, 9.2);
    camera.lookAt(-1.5, 1.8, -2.5);
  } else {
    // Movement relative to facing direction
    if (keys.forward || keys.backward || keys.left || keys.right) {
      if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; if (sitBtn) sitBtn.textContent = 'Sit'; realtime.updateLocal({ seated: false }); }
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
      const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
      moveVec.set(0, 0, 0);
      if (keys.forward) { moveVec.x += fwdX; moveVec.z += fwdZ; }
      if (keys.backward) { moveVec.x -= fwdX; moveVec.z -= fwdZ; }
      if (keys.right) { moveVec.x += rgtX; moveVec.z += rgtZ; }
      if (keys.left) { moveVec.x -= rgtX; moveVec.z -= rgtZ; }
      if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(5.4 * dt);
        player.position.x = Math.max(-13.2, Math.min(13.2, player.position.x + moveVec.x));
        player.position.z = Math.max(-11.0, Math.min(11.1, player.position.z + moveVec.z));
        isWalking = true;
      }
    }

    // Space jump physics
    if (!isGrounded || player.position.y > 0) {
      player.position.y += jumpVel * dt;
      jumpVel += GRAVITY * dt;
      if (player.position.y <= 0) { player.position.y = 0; jumpVel = 0; isGrounded = true; }
    }

    player.rotation.y = yaw + Math.PI;
    applyAvatarPose(player, isSeated ? 'sit' : (isWalking ? 'walk' : 'idle'), elapsed, Boolean(heldBook), Boolean(heldDrink));

    // Update current zone pill
    const px = player.position.x, pz = player.position.z;
    if (px < 1.2 && pz < 5.5 && pz > -7.5) setZoneLabel('Book Aisles');
    else if (px > 4.2) setZoneLabel('Reading Cafe');
    else if (pz > 5.5) setZoneLabel('Entrance & Check-in');
    else if (pz < -7.5 && px < 1) setZoneLabel('Community Screen');
    else if (pz < -7.5 && px >= 1) setZoneLabel('Events Board');

    if (cameraMode === 'fp') {
      const eyeH = isSeated ? 1.22 : 1.72;
      camera.position.set(player.position.x, player.position.y + eyeH, player.position.z);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
      camera.quaternion.copy(q);
      // Slight gentle walk bob on held book
      fpBookMesh.position.y = -0.32 + (isWalking ? Math.sin(elapsed * 11) * 0.018 : 0);
    } else {
      controls.update();
    }

    // Broadcast movement throttled (~12 Hz)
    if ((isWalking || isSeated || !isGrounded) && elapsed - lastSyncTime > 0.085) {
      lastSyncTime = elapsed;
      const patch = {
        x: Number(player.position.x.toFixed(2)),
        y: Number(player.position.y.toFixed(2)),
        z: Number(player.position.z.toFixed(2)),
        yaw: Number((yaw + Math.PI).toFixed(2)),
        seated: isSeated, name: playerName, color: playerColor, style: playerStyle,
        bookId: heldBook?.id || null, bookColor: heldBook?.spineColor || null, drink: heldDrink || null
      };
      realtime.updateLocal(patch);
      realtime.send('move', patch);
    }
  }

  // Steam animation
  steamPuffs.forEach((p) => {
    const cycle = (elapsed * 0.65 + p.offset) % 1.4;
    p.mesh.position.y = 1.9 + cycle * 1.1;
    p.mesh.scale.setScalar(0.55 + cycle * 0.65);
    p.mesh.material.opacity = Math.max(0, 0.42 * (1 - cycle / 1.4));
  });

  // Interpolate live peers
  peerMeshes.forEach((entry) => {
    const dist = entry.avatar.position.distanceTo(entry.targetPos);
    entry.avatar.position.lerp(entry.targetPos, 0.16);
    entry.avatar.rotation.y = entry.yaw;
    applyAvatarPose(entry.avatar, entry.state === 'sit' ? 'sit' : (dist > 0.08 ? 'walk' : 'idle'), elapsed, entry.hasBook, entry.hasDrink);
  });

  updateMinimap();

  // Floating player tags
  floatingLabels.forEach(({ el, follow, offsetY }) => {
    if (!follow || !follow.visible) { el.style.display = 'none'; return; }
    projVec.set(follow.position.x, follow.position.y + offsetY, follow.position.z).project(camera);
    if (projVec.z > 1) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    el.style.left = `${(projVec.x * 0.5 + 0.5) * window.innerWidth}px`;
    el.style.top = `${(-projVec.y * 0.5 + 0.5) * window.innerHeight}px`;
  });

  renderer.render(scene, camera);
}

animate();
