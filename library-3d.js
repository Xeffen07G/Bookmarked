/* =========================================================================
   BOOKMARKED — Grand 3-Room Sunlit Bookstore, Library & Cafe
   (Supermarket Together Indoor Style + Huge Connected Campus Rooms)
   - West Room:  GRAND LIBRARY (X: -28..-9) — 5 tall double-sided aisles,
                 overhead genre signs, 2 study tables, & 70K+ Digital Library
                 Kiosk (embedded Internet Archive + Project Gutenberg!)
   - Center Room: MAIN HALL (X: -9..+9) — Glass entrance doors, Check-in
                 Counter, Book Return Box, Giant Community Screen, Big Events
                 Notice Board, Auditorium Seats, Reading Circle (Call Zone)
   - East Room:  READING CAFE (X: +9..+28) — Long Espresso & Chai Bar,
                 pastry display case, rising steam, 6 sunlit Cafe Tables
                 where students place grabbed books & chat!
   - Effortless zero-click First-Person mouse-look + Pointer Lock (1),
     Orbit Dollhouse (2), Eagle Eye (3), Screen (4). Roof auto-hides overhead!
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

// Compact floating Book Reader popup elements
const bookPopup = document.getElementById('book-popup');
const bpTitle = document.getElementById('bp-title');
const bpAuthor = document.getElementById('bp-author');
const bpBody = document.getElementById('bp-body');
const bpClose = document.getElementById('bp-close');
const bpPrev = document.getElementById('bp-prev');
const bpNext = document.getElementById('bp-next');
const bpPage = document.getElementById('bp-page');
const bpFontMinus = document.getElementById('bp-font-minus');
const bpFontPlus = document.getElementById('bp-font-plus');

const minimapWrap = document.getElementById('minimap-wrap');
const minimapRooms = document.getElementById('minimap-rooms');
const mmMe = document.getElementById('mm-me');

/* -------------------------------------------------------------------------
   1. RENDERER, BRIGHT DAYLIGHT SCENE & HOISTED SHARED MATERIALS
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
scene.background = new THREE.Color(0xCDE6F4);
scene.fog = new THREE.Fog(0xCDE6F4, 68, 175);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 1.75, 11.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 4;
controls.maxDistance = 104;
controls.enabled = false;

// Bright sunlit lighting across all 3 big rooms
scene.add(new THREE.HemisphereLight(0xFFFDF8, 0xD8C7AF, 1.3));

const sunLight = new THREE.DirectionalLight(0xFFF5DF, 1.05);
sunLight.position.set(22, 32, 28);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 6;
sunLight.shadow.camera.far = 110;
sunLight.shadow.camera.left = -36;
sunLight.shadow.camera.right = 36;
sunLight.shadow.camera.top = 26;
sunLight.shadow.camera.bottom = -26;
scene.add(sunLight);

// Soft warm indoor fill lights — one per grand room
[[-19, 5.2, 0], [0, 5.2, 0], [19, 5.2, 0]].forEach(([lx, ly, lz]) => {
  const pl = new THREE.PointLight(0xFFF4DC, 0.85, 32);
  pl.position.set(lx, ly, lz);
  scene.add(pl);
});

const wallCreamMat = new THREE.MeshStandardMaterial({ color: 0xF5EFE3, roughness: 0.88 });
const trimTealMat = new THREE.MeshStandardMaterial({ color: 0x0B3C49, roughness: 0.72 });
const trimCrimsonMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.68 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0xA97C50, roughness: 0.74 });
const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6E492D, roughness: 0.76 });
const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xF2B544, roughness: 0.52 });
const inkMat = new THREE.MeshStandardMaterial({ color: 0x1D1F21, roughness: 0.72 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0xE6F4FA, transparent: true, opacity: 0.24, roughness: 0.08, side: THREE.DoubleSide });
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
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s ease'; setTimeout(() => el.remove(), 320); }, 3200);
}

function addChatMessage(sender, text, isSystem = false) {
  if (!chatMessages) return;
  const div = document.createElement('div');
  div.className = isSystem ? 'chat-msg system' : 'chat-msg';
  if (isSystem) div.textContent = text;
  else {
    const strong = document.createElement('strong');
    strong.textContent = sender;
    div.appendChild(strong);
    div.appendChild(document.createTextNode(text));
  }
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function makeFloorTexture(c1, c2, rx = 8, ry = 8) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const s = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      ctx.fillRect(x * s, y * s, s, s);
      ctx.strokeStyle = 'rgba(110, 73, 45, 0.08)';
      ctx.strokeRect(x * s, y * s, s, s);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  return tex;
}

function makeSignTexture(heading, title, subtitle = '', bg = '#0B3C49', accent = '#F2B544') {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 384);
  ctx.strokeStyle = accent; ctx.lineWidth = 10; ctx.strokeRect(20, 20, 984, 344);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent; ctx.font = '700 32px "Source Sans 3", sans-serif'; ctx.fillText(heading, 512, 112);
  ctx.fillStyle = '#F6F1E7'; ctx.font = '700 72px "Libre Baskerville", Georgia, serif'; ctx.fillText(title, 512, 224);
  if (subtitle) { ctx.fillStyle = 'rgba(246,241,231,0.88)'; ctx.font = '600 28px "Source Sans 3", sans-serif'; ctx.fillText(subtitle, 512, 298); }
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
  head.position.y = 1.54; head.castShadow = true; body.add(head);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.04), eyeMat);
  eyeL.position.set(-0.12, 1.54, 0.27);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.12; body.add(eyeL, eyeR);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.19, 0.58), hairMat);
  cap.position.y = 1.8; body.add(cap);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.26), hairMat);
  brim.position.set(0, 1.72, 0.35); brim.visible = hasCap; body.add(brim);

  const glasses = new THREE.Group();
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.05), frameMat); lensL.position.set(-0.13, 1.54, 0.285);
  const lensR = lensL.clone(); lensR.position.x = 0.13;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), frameMat); bridge.position.set(0, 1.56, 0.285);
  glasses.add(lensL, lensR, bridge); glasses.visible = hasGlasses; body.add(glasses);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.66, 0.34), shirtMat);
  torso.position.y = 0.93; torso.castShadow = true; body.add(torso);

  const armGeo = new THREE.BoxGeometry(0.2, 0.54, 0.2); armGeo.translate(0, -0.22, 0);
  const armL = new THREE.Mesh(armGeo, shirtMat); armL.position.set(-0.38, 1.16, 0);
  const armR = new THREE.Mesh(armGeo, shirtMat); armR.position.set(0.38, 1.16, 0);

  const heldBookMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.6 });
  const heldBookMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.1), heldBookMat);
  heldBookMesh.position.set(0.04, -0.44, 0.22); heldBookMesh.rotation.x = -0.5; heldBookMesh.visible = false;
  armR.add(heldBookMesh);

  const cupGroup = new THREE.Group();
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xF6F1E7 }));
  const cupLid = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 10), inkMat); cupLid.position.y = 0.12;
  const cupSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.078, 0.09, 10), new THREE.MeshStandardMaterial({ color: 0xD96B27 }));
  cupGroup.add(cupBody, cupLid, cupSleeve); cupGroup.position.set(-0.04, -0.44, 0.15); cupGroup.visible = false;
  armL.add(cupGroup); body.add(armL, armR);

  const legGeo = new THREE.BoxGeometry(0.24, 0.54, 0.24); legGeo.translate(0, -0.27, 0);
  const legL = new THREE.Mesh(legGeo, pantsMat); legL.position.set(-0.14, 0.58, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat); legR.position.set(0.14, 0.58, 0);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.34), shoeMat); shoeL.position.set(0, -0.54, 0.06);
  const shoeR = shoeL.clone(); legL.add(shoeL); legR.add(shoeR); body.add(legL, legR);

  root.userData = { body, armL, armR, legL, legR, shirtMat, brim, glasses, heldBookMesh, heldBookMat, cupGroup, phase: Math.random() * Math.PI * 2 };
  return root;
}

function applyAvatarPose(avatar, state, t, hasBook = false, hasDrink = false) {
  const { body, armL, armR, legL, legR, phase } = avatar.userData;
  if (state === 'sit') {
    body.position.y = -0.22; legL.rotation.x = -Math.PI / 2.05; legR.rotation.x = -Math.PI / 2.05;
    armL.rotation.x = hasDrink ? -0.9 : -0.35; armR.rotation.x = hasBook ? -0.9 : -0.35;
  } else if (state === 'walk') {
    const swing = Math.sin(t * 10 + phase) * 0.5;
    body.position.y = Math.abs(Math.sin(t * 10 + phase)) * 0.05;
    legL.rotation.x = swing; legR.rotation.x = -swing;
    armL.rotation.x = hasDrink ? -0.85 : -swing * 0.7; armR.rotation.x = hasBook ? -0.9 : swing * 0.7;
  } else {
    body.position.y = Math.sin(t * 2 + phase) * 0.02;
    legL.rotation.x = 0; legR.rotation.x = 0;
    armL.rotation.x = hasDrink ? -0.85 : 0; armR.rotation.x = hasBook ? -0.9 : 0;
  }
}

/* -------------------------------------------------------------------------
   4. GRAND 3-ROOM ARCHITECTURE  (X: -28..+28 | Z: -14..+14 | H: 5.8m)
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

function addWall(x, y, z, w, h, d, mat = wallCreamMat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m;
}

// 3 distinct floor finishes — MASSIVE West Grand Library (39m × 28m!), Main Hall (18m), Cafe (19m)
const libFloor = new THREE.Mesh(new THREE.BoxGeometry(39, 0.4, 28), new THREE.MeshStandardMaterial({ map: makeFloorTexture('#DECBA8', '#CDB48C', 10, 7), roughness: 0.8 }));
libFloor.position.set(-28.5, -0.2, 0); libFloor.receiveShadow = true; scene.add(libFloor);

const mainFloor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 28), new THREE.MeshStandardMaterial({ map: makeFloorTexture('#F4ECE0', '#E7DAC6', 6, 8), roughness: 0.78 }));
mainFloor.position.set(0, -0.2, 0); mainFloor.receiveShadow = true; scene.add(mainFloor);

const cafeFloor = new THREE.Mesh(new THREE.BoxGeometry(19, 0.4, 28), new THREE.MeshStandardMaterial({ map: makeFloorTexture('#EFE4D2', '#C29B7B', 6, 8), roughness: 0.78 }));
cafeFloor.position.set(18.5, -0.2, 0); cafeFloor.receiveShadow = true; scene.add(cafeFloor);

// Exterior sunlit sidewalk outside glass entrance
const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(86, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0xDDD6CA, roughness: 0.9 }));
sidewalk.position.set(-10, -0.22, 19); sidewalk.receiveShadow = true; scene.add(sidewalk);

// Outer solid sunlit walls + wood wainscoting + teal crown trim (X: -48 .. +28)
addWall(-10, 2.9, -14.15, 76.6, 5.8, 0.35, wallCreamMat);
addWall(-10, 0.55, -13.95, 76.2, 1.1, 0.12, woodMat);
addWall(-10, 5.55, -13.95, 76.2, 0.35, 0.16, trimTealMat);

addWall(-48.15, 2.9, 0, 0.35, 5.8, 28.4, wallCreamMat);
addWall(-47.95, 0.55, 0, 0.12, 1.1, 28.0, woodMat);
addWall(-47.95, 5.55, 0, 0.16, 0.35, 28.0, trimTealMat);

addWall(28.15, 2.9, 0, 0.35, 5.8, 28.4, wallCreamMat);
addWall(27.95, 0.55, 0, 0.12, 1.1, 28.0, woodMat);
addWall(27.95, 5.55, 0, 0.16, 0.35, 28.0, trimTealMat);

// Front glass storefront across Center Main Hall + solid wings
addWall(-28.5, 2.9, 14.1, 39.2, 5.8, 0.3, wallCreamMat);
addWall(18.5, 2.9, 14.1, 19.2, 5.8, 0.3, wallCreamMat);
const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(18.0, 4.6), glassMat);
glassFront.position.set(0, 2.35, 14.1); scene.add(glassFront);
[-9.0, -3.2, 3.2, 9.0].forEach((mx) => addWall(mx, 2.35, 14.1, 0.24, 4.7, 0.3, trimTealMat));
addWall(0, 5.2, 14.1, 18.4, 1.2, 0.32, trimTealMat);
const storefrontSign = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTexture('SCHOOL OF THE FUTURE · TIU WB', 'BOOKMARKED', '', '#0B3C49', '#F2B544') }));
storefrontSign.position.set(0, 5.2, 13.88); storefrontSign.rotation.y = Math.PI; scene.add(storefrontSign);

// Interior Divider Walls with WIDE Archways connecting the 3 big rooms!
// West Archway: Grand Library <-> Main Hall (X = -9, open Z: -3..+5)
addWall(-9, 2.9, -8.6, 0.35, 5.8, 11.2, wallCreamMat);
addWall(-9, 2.9, 9.6, 0.35, 5.8, 9.0, wallCreamMat);
addWall(-9, 5.0, 1.0, 0.4, 1.6, 8.6, trimTealMat);
const libArchSign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.25), new THREE.MeshBasicMaterial({ map: makeSignTexture('WEST WING', 'GRAND LIBRARY', '70,000+ Books & Study Tables') }));
libArchSign.position.set(-8.76, 5.0, 1.0); libArchSign.rotation.y = Math.PI / 2; scene.add(libArchSign);

// East Archway: Main Hall <-> Reading Cafe (X = +9, open Z: -3..+5)
addWall(9, 2.9, -8.6, 0.35, 5.8, 11.2, wallCreamMat);
addWall(9, 2.9, 9.6, 0.35, 5.8, 9.0, wallCreamMat);
addWall(9, 5.0, 1.0, 0.4, 1.6, 8.6, trimCrimsonMat);
const cafeArchSign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.25), new THREE.MeshBasicMaterial({ map: makeSignTexture('EAST WING', 'READING CAFE', 'Coffee · Chai · Chat & Tables', '#3B2317', '#F2B544') }));
cafeArchSign.position.set(8.76, 5.0, 1.0); cafeArchSign.rotation.y = -Math.PI / 2; scene.add(cafeArchSign);

// Ceiling group (auto-hides in Orbit & Eagle Eye so you see all 3 grand rooms!)
const ceilingGroup = new THREE.Group();
const ceilingSlab = new THREE.Mesh(new THREE.BoxGeometry(76.6, 0.26, 28.6), new THREE.MeshStandardMaterial({ color: 0xFAF7F0, roughness: 0.9 }));
ceilingSlab.position.set(-10, 5.92, 0); ceilingGroup.add(ceilingSlab);
const panelMat = new THREE.MeshBasicMaterial({ color: 0xFFFDF5 });
[-42, -34, -26, -18, -11, -4, 4, 14, 22].forEach((px) => {
  [-7.5, 0, 7.5].forEach((pz) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.6), panelMat);
    panel.position.set(px, 5.76, pz); ceilingGroup.add(panel);
  });
});
scene.add(ceilingGroup);

// --- A. WEST ROOM: GRAND LIBRARY (5 Double-Sided Aisles + 70K+ Digital Kiosk) ---
function addHangingAisleSign(x, z, aisleNo, genreLabel) {
  const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6);
  const r1 = new THREE.Mesh(rodGeo, inkMat); r1.position.set(x - 0.9, 5.0, z);
  const r2 = r1.clone(); r2.position.x = x + 0.9;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.72, 0.1),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(aisleNo, genreLabel, '', '#0B3C49', '#F2B544') })
  );
  board.position.set(x, 4.15, z); scene.add(r1, r2, board);
}

function buildGondolaAisle(x, zCenter, length, booksSlice) {
  const g = new THREE.Group(); g.position.set(x, 0, zCenter);
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, length), woodMat);
  core.position.y = 1.375; core.castShadow = true; core.receiveShadow = true; g.add(core);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, length + 0.12), trimTealMat); base.position.y = 0.11;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, length + 0.12), trimTealMat); topCap.position.y = 2.8;
  g.add(base, topCap);
  [0.24, 1.06, 1.88].forEach((sy) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, length), darkWoodMat); p.position.y = sy; g.add(p); });

  const cols = Math.floor(length / 0.44);
  let bIdx = 0;
  [-1, 1].forEach((side) => {
    [0.275, 1.095, 1.915].forEach((sy) => {
      for (let c = 0; c < cols; c++) {
        const book = booksSlice[bIdx % booksSlice.length];
        if (!book) continue;
        const isFirst = !shelfSpinesById.has(book.id);
        const h = 0.48 + (bIdx % 3) * 0.07;
        const zOff = -length / 2 + 0.28 + c * 0.44;
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.38, h, 0.26), new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.65 }));
        spine.position.set(side * 0.34, sy + h / 2, zOff); spine.castShadow = true;
        spine.userData.baseX = spine.position.x; spine.userData.pullDir = side;
        g.add(spine);
        if (isFirst) shelfSpinesById.set(book.id, spine);
        registerInteractive(spine, `Grab: ${book.title} (${book.genre})`, () => openBookShelfModal(book));
        bIdx++;
      }
    });
  });
  scene.add(g);
}

// REAL 100% Readable Full-Length Books physically stocked on the 5 Grand Library aisles!
const READABLE_SHELF_BOOKS = [
  // Aisle 1 — Fiction & Adventure
  { id: 'pg-1342', title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Fiction', rating: '4.9', spineColor: '#C4161C', readUrl: 'https://www.gutenberg.org/ebooks/1342.html.images', review: 'Sharp wit, timeless romance, and sparkling social comedy.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-11', title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll', genre: 'Fiction', rating: '4.8', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/11.html.images', review: 'Fall down the rabbit hole into literature’s strangest dreamscape.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-120', title: 'Treasure Island', author: 'Robert Louis Stevenson', genre: 'Adventure', rating: '4.7', spineColor: '#8C5E3C', readUrl: 'https://www.gutenberg.org/ebooks/120.html.images', review: 'Maps, mutiny, and Long John Silver on the high seas.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-1184', title: 'The Count of Monte Cristo', author: 'Alexandre Dumas', genre: 'Adventure', rating: '4.9', spineColor: '#1D1F21', readUrl: 'https://www.gutenberg.org/ebooks/1184.html.images', review: 'The ultimate tale of betrayal, patience, and grand revenge.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-2701', title: 'Moby-Dick', author: 'Herman Melville', genre: 'Fiction', rating: '4.6', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/2701.html.images', review: 'Obsession and the boundless ocean in roaring prose.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-1260', title: 'Jane Eyre', author: 'Charlotte Brontë', genre: 'Fiction', rating: '4.8', spineColor: '#F2B544', readUrl: 'https://www.gutenberg.org/ebooks/1260.html.images', review: 'Fierce independence inside a brooding Gothic manor.', recommendedBy: 'Grand Library Shelf' },
  // Aisle 2 — Sci-Fi & Gothic
  { id: 'pg-84', title: 'Frankenstein', author: 'Mary Shelley', genre: 'Sci-Fi', rating: '4.8', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/84.html.images', review: 'The birth of modern science fiction and lonely ambition.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-35', title: 'The Time Machine', author: 'H. G. Wells', genre: 'Sci-Fi', rating: '4.7', spineColor: '#C4161C', readUrl: 'https://www.gutenberg.org/ebooks/35.html.images', review: 'A Victorian inventor journeys to the end of human civilization.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-36', title: 'The War of the Worlds', author: 'H. G. Wells', genre: 'Sci-Fi', rating: '4.7', spineColor: '#1D1F21', readUrl: 'https://www.gutenberg.org/ebooks/36.html.images', review: 'Martian tripods invade Earth in the original alien thriller.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-345', title: 'Dracula', author: 'Bram Stoker', genre: 'Gothic', rating: '4.8', spineColor: '#8F151A', readUrl: 'https://www.gutenberg.org/ebooks/345.html.images', review: 'Letters, diaries, and midnight terror across Transylvania.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-43', title: 'Dr Jekyll and Mr Hyde', author: 'Robert Louis Stevenson', genre: 'Gothic', rating: '4.7', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/43.html.images', review: 'London fog and the terrifying duality of human nature.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-164', title: 'Twenty Thousand Leagues Under the Sea', author: 'Jules Verne', genre: 'Sci-Fi', rating: '4.8', spineColor: '#F2B544', readUrl: 'https://www.gutenberg.org/ebooks/164.html.images', review: 'Captain Nemo’s Nautilus dives into deep-sea wonders.', recommendedBy: 'Grand Library Shelf' },
  // Aisle 3 — World Classics
  { id: 'pg-174', title: 'The Picture of Dorian Gray', author: 'Oscar Wilde', genre: 'Classics', rating: '4.8', spineColor: '#1D1F21', readUrl: 'https://www.gutenberg.org/ebooks/174.html.images', review: 'A portrait ages while its vain master stays eternally young.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-5200', title: 'Metamorphosis', author: 'Franz Kafka', genre: 'Classics', rating: '4.7', spineColor: '#8C5E3C', readUrl: 'https://www.gutenberg.org/ebooks/5200.html.images', review: 'Gregor Samsa wakes up transformed in an unforgettable parable.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-2554', title: 'Crime and Punishment', author: 'Fyodor Dostoevsky', genre: 'Classics', rating: '4.9', spineColor: '#C4161C', readUrl: 'https://www.gutenberg.org/ebooks/2554.html.images', review: 'A gripping psychological descent into guilt and redemption.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-98', title: 'A Tale of Two Cities', author: 'Charles Dickens', genre: 'Classics', rating: '4.8', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/98.html.images', review: 'It was the best of times, it was the worst of times.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-64317', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Classics', rating: '4.8', spineColor: '#F2B544', readUrl: 'https://www.gutenberg.org/ebooks/64317.html.images', review: 'Jazz Age glamour, green lights, and tragic American dreams.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-768', title: 'Wuthering Heights', author: 'Emily Brontë', genre: 'Classics', rating: '4.7', spineColor: '#6E492D', readUrl: 'https://www.gutenberg.org/ebooks/768.html.images', review: 'Wild moors and ferocious, haunting devotion.', recommendedBy: 'Grand Library Shelf' },
  // Aisle 4 — Indian & Bengali Authors
  { id: 'pg-7164', title: 'Gitanjali', author: 'Rabindranath Tagore', genre: 'Indian Authors', rating: '4.9', spineColor: '#F2B544', readUrl: 'https://www.gutenberg.org/ebooks/7164.html.images', review: 'Tagore’s Nobel Prize-winning song offerings of spirit and nature.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-7166', title: 'The Home and the World', author: 'Rabindranath Tagore', genre: 'Indian Authors', rating: '4.9', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/7166.html.images', review: 'Love, freedom, and the cost of ideology in early Bengal.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-230', title: 'The Crescent Moon', author: 'Rabindranath Tagore', genre: 'Indian Authors', rating: '4.8', spineColor: '#C4161C', readUrl: 'https://www.gutenberg.org/ebooks/230.html.images', review: 'Luminous child-poems full of sky, river, and tenderness.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-40407', title: 'Sadhana: The Realisation of Life', author: 'Rabindranath Tagore', genre: 'Indian Authors', rating: '4.8', spineColor: '#8C5E3C', readUrl: 'https://www.gutenberg.org/ebooks/40407.html.images', review: 'Tagore’s timeless lectures on harmony between self and world.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-1661', title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', genre: 'Mystery', rating: '4.9', spineColor: '#1D1F21', readUrl: 'https://www.gutenberg.org/ebooks/1661.html.images', review: 'Twelve razor-sharp mysteries solved from 221B Baker Street.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-2852', title: 'The Hound of the Baskervilles', author: 'Arthur Conan Doyle', genre: 'Mystery', rating: '4.9', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/2852.html.images', review: 'Sherlock Holmes faces a spectral curse on the misty moor.', recommendedBy: 'Grand Library Shelf' },
  // Aisle 5 — Poetry, Philosophy & Essays
  { id: 'pg-1322', title: 'Leaves of Grass', author: 'Walt Whitman', genre: 'Poetry', rating: '4.8', spineColor: '#C4161C', readUrl: 'https://www.gutenberg.org/ebooks/1322.html.images', review: 'Exuberant free verse celebrating life, cosmos, and humanity.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-2147', title: 'The Works of Edgar Allan Poe', author: 'Edgar Allan Poe', genre: 'Poetry', rating: '4.8', spineColor: '#1D1F21', readUrl: 'https://www.gutenberg.org/ebooks/2147.html.images', review: 'Haunting tales and melodic poems of shadow and suspense.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-2680', title: 'Meditations', author: 'Marcus Aurelius', genre: 'Philosophy', rating: '4.9', spineColor: '#F2B544', readUrl: 'https://www.gutenberg.org/ebooks/2680.html.images', review: 'Private Stoic journal notes on calm, virtue, and clarity.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-132', title: 'The Art of War', author: 'Sun Tzu', genre: 'Philosophy', rating: '4.7', spineColor: '#8F151A', readUrl: 'https://www.gutenberg.org/ebooks/132.html.images', review: 'Concise ancient strategy that still shapes modern thought.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-1497', title: 'The Republic', author: 'Plato', genre: 'Philosophy', rating: '4.8', spineColor: '#0B3C49', readUrl: 'https://www.gutenberg.org/ebooks/1497.html.images', review: 'Justice, truth, and the allegory of the cave.', recommendedBy: 'Grand Library Shelf' },
  { id: 'pg-46', title: 'A Christmas Carol', author: 'Charles Dickens', genre: 'Classics', rating: '4.8', spineColor: '#C4161C', readUrl: 'https://www.gutenberg.org/ebooks/46.html.images', review: 'A warm ghost story about generosity and second chances.', recommendedBy: 'Grand Library Shelf' }
];

// MASSIVE 10-AISLE GRAND LIBRARY (each spine gets its own UNIQUE real readable book!)
const shelfSpineMeshes = [];
const allShelfBooks = [...READABLE_SHELF_BOOKS];
const SPINE_PALETTE = ['#C4161C', '#0B3C49', '#F2B544', '#1D1F21', '#8C5E3C', '#8F151A', '#2F6F4E', '#4F3A5E', '#6E492D', '#C96A2B'];
const AISLE_LABELS = [
  ['AISLE 1', 'FICTION'], ['AISLE 2', 'ADVENTURE'], ['AISLE 3', 'SCI-FI'],
  ['AISLE 4', 'GOTHIC'], ['AISLE 5', 'CLASSICS'], ['AISLE 6', 'WORLD LIT'],
  ['AISLE 7', 'INDIAN AUTHORS'], ['AISLE 8', 'MYSTERY'], ['AISLE 9', 'POETRY'],
  ['AISLE 10', 'PHILOSOPHY']
];
const sLen = 13.0;
const aisleXs = [-44.8, -41.0, -37.2, -33.4, -29.6, -25.8, -22.0, -18.2, -14.4, -11.2];

function buildUniqueAisle(x, zCenter, length, aisleIndex) {
  const g = new THREE.Group(); g.position.set(x, 0, zCenter);
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, length), woodMat);
  core.position.y = 1.375; core.castShadow = true; core.receiveShadow = true; g.add(core);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, length + 0.12), trimTealMat); base.position.y = 0.11;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, length + 0.12), trimTealMat); topCap.position.y = 2.8;
  g.add(base, topCap);
  [0.24, 1.06, 1.88].forEach((sy) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, length), darkWoodMat); p.position.y = sy; g.add(p); });

  const cols = Math.floor(length / 0.52); // ~24 books per row × 6 rows = ~144? Keep 18 crisp slots × 10 = 180 unique slots!
  const stepZ = length / 14;
  let slotNum = 0;
  [-1, 1].forEach((side) => {
    [0.275, 1.095, 1.915].forEach((sy) => {
      for (let c = 0; c < 14; c++) {
        const idx = aisleIndex * 84 + slotNum;
        const book = allShelfBooks[idx % allShelfBooks.length];
        const h = 0.48 + ((idx * 7) % 3) * 0.07;
        const zOff = -length / 2 + 0.45 + c * stepZ;
        const col = SPINE_PALETTE[idx % SPINE_PALETTE.length];
        const spine = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, h, 0.3),
          new THREE.MeshStandardMaterial({ color: book?.spineColor || col, roughness: 0.65 })
        );
        spine.position.set(side * 0.34, sy + h / 2, zOff);
        spine.castShadow = true;
        spine.userData.baseX = spine.position.x;
        spine.userData.pullDir = side;
        spine.userData.book = book;
        g.add(spine);
        if (book && !shelfSpinesById.has(book.id)) shelfSpinesById.set(book.id, spine);
        registerInteractive(spine, `Read: ${book.title} — ${book.author}`, () => openBookShelfModal(spine.userData.book));
        shelfSpineMeshes.push(spine);
        slotNum++;
      }
    });
  });
  scene.add(g);
}

aisleXs.forEach((ax, i) => {
  buildUniqueAisle(ax, -3.5, sLen, i);
  addHangingAisleSign(ax, -3.5, AISLE_LABELS[i][0], AISLE_LABELS[i][1]);
});

// Live Wing Restock: fetch REAL unique books from Project Gutenberg (70k+ catalog) onto the actual 3D shelf spines!
let currentWingPage = 1;
const wingSignMat = new THREE.MeshBasicMaterial({ map: makeSignTexture('SHELF WING 1', 'NEXT 150 BOOKS', 'Click to restock aisles from 70k+ catalog') });
const nextWingBoard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 0.2), wingSignMat);
nextWingBoard.position.set(-28.0, 2.0, 8.2);
scene.add(nextWingBoard);

async function populateShelvesFromGutenberg(startPage = 1) {
  try {
    const pages = [startPage, startPage + 1, startPage + 2, startPage + 3, startPage + 4];
    const responses = await Promise.all(pages.map((p) => fetch(`https://gutendex.com/books/?page=${p}`).then((r) => r.json()).catch(() => null)));
    const freshBooks = [];
    responses.forEach((res) => {
      if (!res || !res.results) return;
      res.results.forEach((b) => {
        const f = b.formats || {};
        const readUrl = f['text/html; charset=utf-8'] || f['text/html'] || f['text/plain; charset=utf-8'] || `https://www.gutenberg.org/ebooks/${b.id}`;
        const author = (b.authors && b.authors[0] && b.authors[0].name) || 'Unknown Author';
        const genre = (b.subjects && b.subjects[0] && b.subjects[0].split('--')[0].trim().slice(0, 22)) || 'Classic';
        freshBooks.push({
          id: `pg-${b.id}`,
          title: b.title.slice(0, 68),
          author: author.slice(0, 42),
          genre,
          rating: '4.8',
          spineColor: SPINE_PALETTE[freshBooks.length % SPINE_PALETTE.length],
          readUrl,
          review: `Full public-domain edition from Project Gutenberg (#${b.id}). Click Read Full Book to start reading immediately.`,
          recommendedBy: 'Project Gutenberg Catalog'
        });
      });
    });

    if (freshBooks.length > 0) {
      allShelfBooks.length = 0;
      allShelfBooks.push(...READABLE_SHELF_BOOKS, ...freshBooks);
      // Assign every single spine its own UNIQUE real book!
      shelfSpineMeshes.forEach((spine, i) => {
        const bk = allShelfBooks[i % allShelfBooks.length];
        spine.userData.book = bk;
        spine.userData.label = `Read: ${bk.title} — ${bk.author}`;
        spine.material.color.set(bk.spineColor || SPINE_PALETTE[i % SPINE_PALETTE.length]);
      });
      wingSignMat.map.dispose();
      wingSignMat.map = makeSignTexture(`WING ${startPage} · ${allShelfBooks.length} UNIQUE BOOKS`, 'NEXT 150 BOOKS', 'Click to restock aisles from 70k+ catalog');
      wingSignMat.needsUpdate = true;
      showToast(`Stocked ${allShelfBooks.length} unique real books on the 10 aisles!`);
    }
  } catch {}
}

registerInteractive(nextWingBoard, 'Restock All 10 Aisles with Next 150 Unique Books', () => {
  currentWingPage += 5;
  showToast(`Restocking shelves (Wing ${currentWingPage})…`);
  populateShelvesFromGutenberg(currentWingPage);
});

// Automatically populate the 10 aisles with unique real Gutenberg books on load!
populateShelvesFromGutenberg(1);

// Wooden Library Reading Desk right at the Grand Library entrance (replaces giant kiosk panel!)
const libDesk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.92, 1.4), darkWoodMat);
libDesk.position.set(-18.0, 0.46, 8.2); libDesk.castShadow = true; scene.add(libDesk);
const libDeskTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.1, 1.55), woodMat);
libDeskTop.position.set(-18.0, 0.95, 8.2); scene.add(libDeskTop);
// Stacked real display books on the desk
[0xC4161C, 0xF2B544, 0x0B3C49, 0xF6F1E7].forEach((col, i) => {
  const sb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.34), new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 }));
  sb.position.set(-18.8 + (i > 1 ? 1.6 : 0), 1.06 + (i % 2) * 0.125, 8.2);
  sb.rotation.y = (i % 2 === 0 ? 0.18 : -0.14);
  sb.castShadow = true; scene.add(sb);
});
registerInteractive(libDesk, 'Browse More Free Books (Search Catalog)', openFreeClassicsModal);
registerInteractive(libDeskTop, 'Browse More Free Books (Search Catalog)', openFreeClassicsModal);

// --- B. CENTER ROOM: GRAND MAIN HALL (Screen, Events, Stage, Seats, Check-in) ---
const SCREEN_SLIDES = [
  { h: 'Welcome to', t: 'BOOKMARKED', s: 'Grand Library (West) · Main Hall (Center) · Reading Cafe (East)' },
  { h: 'Currently Reading', t: 'The Shadow Lines', s: 'Amitav Ghosh · Monthly Circle Dec 20 at 4:30 PM' },
  { h: 'West Wing', t: '70,000+ Free Books', s: 'Walk to the Grand Library & click any aisle or kiosk' },
  { h: 'East Wing', t: 'Reading Cafe', s: 'Grab Coffee or Chai, place a book on a table & chat' }
];
let currentSlideIdx = 0;

// Raised stage
const stage = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.72, 4.2), inkMat);
stage.position.set(0, 0.36, -11.4); stage.castShadow = true; stage.receiveShadow = true; scene.add(stage);

const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.2, 0.3), inkMat);
screenFrame.position.set(0, 3.2, -13.78); scene.add(screenFrame);
const screenMat = new THREE.MeshBasicMaterial({ map: makeSignTexture(SCREEN_SLIDES[0].h, SCREEN_SLIDES[0].t, SCREEN_SLIDES[0].s) });
const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 3.65), screenMat);
screenFace.position.set(0, 3.2, -13.61); scene.add(screenFace);

function setScreenSlide(idx, broadcast = false) {
  currentSlideIdx = ((idx % SCREEN_SLIDES.length) + SCREEN_SLIDES.length) % SCREEN_SLIDES.length;
  const sl = SCREEN_SLIDES[currentSlideIdx];
  screenMat.map.dispose(); screenMat.map = makeSignTexture(sl.h, sl.t, sl.s); screenMat.needsUpdate = true;
  if (broadcast) realtime.send('screen_slide', { idx: currentSlideIdx });
}
registerInteractive(screenFace, 'Community Screen (Click to switch slide)', () => { setScreenSlide(currentSlideIdx + 1, true); showToast(`Screen: ${SCREEN_SLIDES[currentSlideIdx].t}`); });

// Auditorium Seats (3 rows x 6 seats in Center Main Hall)
for (let row = 0; row < 3; row++) {
  const z = -6.2 + row * 2.1;
  for (let col = 0; col < 6; col++) {
    const x = col < 3 ? -5.0 + col * 1.45 : 2.1 + (col - 3) * 1.45;
    const cMesh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.38, 0.72), seatMat);
    cMesh.position.set(x, 0.22, z); cMesh.castShadow = true; scene.add(cMesh);
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.58, 0.14), seatMat);
    bMesh.position.set(x, 0.52, z + 0.3); scene.add(bMesh);
    const sd = { pos: new THREE.Vector3(x, 0, z), facingYaw: 0, occupied: false };
    seats.push(sd);
    registerInteractive(cMesh, 'Click to sit in Main Hall', () => sitAt(sd));
  }
}

// Big Events Notice Board (East side of Main Hall north wall)
const eventsBoard = new THREE.Mesh(
  new THREE.BoxGeometry(0.24, 2.8, 5.2),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('Events Board', 'MEETUPS', 'Dec 20 · Jan 12 · Jan 28', '#8C5E3C', '#F6F1E7') })
);
eventsBoard.position.set(8.68, 2.55, -7.2); scene.add(eventsBoard);

function downloadNextMeetupICS() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BOOKMARKED//TIU WB//EN',
    'BEGIN:VEVENT', 'DTSTART:20261220T110000Z', 'DTEND:20261220T123000Z',
    'SUMMARY:BOOKMARKED Monthly Book Circle — The Shadow Lines',
    'LOCATION:School of the Future, Room 302, TIU WB',
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bookmarked-meetup-dec-20.ics'; a.click(); URL.revokeObjectURL(a.href);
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

// Reading Circle Call Zone (Center Main Hall)
const circleRing = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.52, 42), new THREE.MeshBasicMaterial({ color: 0xF2B544, side: THREE.DoubleSide }));
circleRing.rotation.x = -Math.PI / 2; circleRing.position.set(0, 0.03, 3.0); scene.add(circleRing);

// Front Check-in Counter & Book Return Box (near Glass Doors)
const checkinDesk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 1.25), trimTealMat);
checkinDesk.position.set(-2.6, 0.525, 9.8); checkinDesk.castShadow = true; scene.add(checkinDesk);
const checkinTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.1, 1.4), marigoldMat);
checkinTop.position.set(-2.6, 1.08, 9.8); scene.add(checkinTop);
const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.08), inkMat);
monitor.position.set(-3.6, 1.45, 9.8); scene.add(monitor);
const dropBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.9), trimCrimsonMat);
dropBox.position.set(2.8, 0.625, 9.8); dropBox.castShadow = true; scene.add(dropBox);

const guestbook = [];
function openCheckinModal() {
  const recentHtml = guestbook.length
    ? `<div style="margin-top:0.85rem;padding-top:0.6rem;border-top:1px solid rgba(20,20,20,0.15);"><strong>Recent Check-ins:</strong><ul style="margin:0.35rem 0 0;padding-left:1.2rem;font-size:0.86rem;">${guestbook.slice(-6).reverse().map((g) => `<li>${escapeHtml(g.name)} (${escapeHtml(g.dept)}) — ${escapeHtml(g.time)}</li>`).join('')}</ul></div>`
    : '';
  openModal('Check-in Counter', 'Sign In to BOOKMARKED', `
    <p>Check in at the Main Hall desk to stamp your reader pass and join the live guestbook.</p>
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
    guestbook.push(entry); playerName = nm;
    if (playerLabel) playerLabel.el.textContent = playerName;
    if (charNameInput) charNameInput.value = playerName;
    realtime.updateLocal({ name: playerName }); realtime.send('checkin', entry);
    addChatMessage('', `${nm} (${dept}) checked in!`, true);
    showToast(`Checked in as ${nm}`, 'join');
    document.getElementById('ci-msg').textContent = `Welcome in, ${nm}! Explore the Grand Library & Cafe.`;
  });
}
registerInteractive(checkinDesk, 'Check-in Counter (Sign guestbook)', openCheckinModal);
registerInteractive(checkinTop, 'Check-in Counter (Sign guestbook)', openCheckinModal);
registerInteractive(dropBox, 'Book Return Box (Return held book)', () => { if (heldBook) returnBookToShelf(heldBook, true); else showToast('Carry any grabbed book here to return it!'); });

// --- C. EAST ROOM: READING CAFE (Long Espresso Bar + 6 Sunlit Tables!) ---
const cafeCounter = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.08, 1.45), darkWoodMat);
cafeCounter.position.set(18.5, 0.54, -10.8); cafeCounter.castShadow = true; scene.add(cafeCounter);
const cafeTop = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.1, 1.6), new THREE.MeshStandardMaterial({ color: 0xFAF6EE, roughness: 0.4 }));
cafeTop.position.set(18.5, 1.12, -10.8); scene.add(cafeTop);

const espresso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.7), trimCrimsonMat);
espresso.position.set(15.2, 1.54, -10.8); espresso.castShadow = true; scene.add(espresso);
const steamPuffs = [];
for (let i = 0; i < 4; i++) {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.45 }));
  puff.position.set(15.2, 2.0 + i * 0.28, -10.8); scene.add(puff);
  steamPuffs.push({ mesh: puff, offset: i * 0.4 });
}
const pastryCase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0xE6F4FA, transparent: true, opacity: 0.4, roughness: 0.1 }));
pastryCase.position.set(20.6, 1.48, -10.8); scene.add(pastryCase);

const menuBoard = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.2), new THREE.MeshBasicMaterial({ map: makeSignTexture('READING CAFE', 'COFFEE · CHAI · CHAT', 'Filter Coffee · Masala Chai · Matcha · Cocoa', '#2B1B14', '#F2B544') }));
menuBoard.position.set(18.5, 3.3, -13.92); scene.add(menuBoard);

const CAFE_MENU = [
  { name: 'Filter Coffee', desc: 'Bold South Indian roast' },
  { name: 'Masala Chai', desc: 'Cardamom & ginger' },
  { name: 'Iced Matcha', desc: 'Oat milk, lightly sweet' },
  { name: 'Hot Chocolate', desc: 'Dark cocoa & marshmallow' }
];
function openCafeModal() {
  openModal('Reading Cafe', 'Order a Drink', `
    <p>Grab a cup, sit with friends at any cafe table, place a book, and chat!</p>
    <div class="modal-grid">${CAFE_MENU.map((d) => `<button type="button" class="menu-card" data-drink="${escapeHtml(d.name)}"><strong>${escapeHtml(d.name)}</strong><span>${escapeHtml(d.desc)}</span></button>`).join('')}</div>
  `);
  modalBody.querySelectorAll('.menu-card').forEach((card) => {
    card.addEventListener('click', () => {
      heldDrink = card.dataset.drink; player.userData.cupGroup.visible = true; updateCarryBar();
      realtime.updateLocal({ drink: heldDrink }); realtime.send('drink', { name: playerName, drink: heldDrink });
      showToast(`Ordered ${heldDrink}!`); modal.hidden = true;
    });
  });
}
registerInteractive(cafeCounter, 'Cafe Counter (Order Coffee/Chai/Matcha)', openCafeModal);
registerInteractive(cafeTop, 'Cafe Counter (Order Coffee/Chai/Matcha)', openCafeModal);

// Reusable Study / Cafe Table Builder
function createTable(id, label, x, z, isCafe = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(isCafe ? 2.0 : 2.6, 0.1, isCafe ? 2.0 : 1.5),
    new THREE.MeshStandardMaterial({ color: isCafe ? 0xFAF6EE : 0xA97C50, roughness: 0.48 })
  );
  top.position.y = 0.82; top.castShadow = true; top.receiveShadow = true;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.8, 10), inkMat); pedestal.position.y = 0.4;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 12), inkMat); foot.position.y = 0.03;
  g.add(top, pedestal, foot);

  [-1.3, 1.3].forEach((cz) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.68), seatMat);
    seat.position.set(0, 0.46, cz); seat.castShadow = true; g.add(seat);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 8), inkMat);
    leg.position.set(0, 0.22, cz); g.add(leg);
    const sd = { pos: new THREE.Vector3(x, 0, z + cz), facingYaw: cz < 0 ? 0 : Math.PI, occupied: false };
    seats.push(sd); registerInteractive(seat, `Sit at ${label}`, () => sitAt(sd));
  });
  scene.add(g);

  const tbl = { id, label, pos: new THREE.Vector3(x, 0, z), surfaceY: 0.88, placedBook: null };
  tables.push(tbl);
  registerInteractive(top, `${label} (Click to place/read book)`, () => {
    if (heldBook) placeBookOnTable(heldBook, tbl, true);
    else if (tbl.placedBook) openBookReadingModal(tbl.placedBook.book, tbl);
    else showToast('Grab a book from the Grand Library first!');
  });
}

// 2 Study Tables inside Grand Library
createTable('study-1', 'Library Study Table 1', -22.5, 8.2, false);
createTable('study-2', 'Library Study Table 2', -13.2, 8.2, false);

// 6 Sunlit Cafe Tables inside Reading Cafe
createTable('cafe-1', 'Cafe Table 1', 14.0, -3.5, true);
createTable('cafe-2', 'Cafe Table 2', 22.8, -3.5, true);
createTable('cafe-3', 'Cafe Table 3', 14.0, 2.5, true);
createTable('cafe-4', 'Cafe Table 4', 22.8, 2.5, true);
createTable('cafe-5', 'Cafe Table 5', 14.0, 8.5, true);
createTable('cafe-6', 'Cafe Table 6', 22.8, 8.5, true);

/* -------------------------------------------------------------------------
   5. GRAB, PLACE, PDF READER + INTERNET ARCHIVE / GUTENBERG (70K+ BOOKS)
   ------------------------------------------------------------------------- */
let heldBook = null, heldDrink = null;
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
  tables.forEach((t) => { if (t.placedBook && t.placedBook.book.id === book.id) { scene.remove(t.placedBook.mesh); t.placedBook = null; } });
  heldBook = book;
  player.userData.heldBookMat.color.set(book.spineColor || '#C4161C');
  player.userData.heldBookMesh.visible = true;
  fpBookMat.color.set(book.spineColor || '#C4161C');
  fpBookMesh.visible = cameraMode === 'fp';
  updateCarryBar();
  if (broadcast) { realtime.updateLocal({ bookId: book.id, bookColor: book.spineColor }); realtime.send('book_grab', { name: playerName, bookId: book.id }); showToast(`Grabbed "${book.title}" — walk to any table!`); }
}

function placeBookOnTable(book, tbl, broadcast = true) {
  if (!book || !tbl) return;
  if (tbl.placedBook) { scene.remove(tbl.placedBook.mesh); tbl.placedBook = null; }
  const flatBook = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.42), new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.65 }));
  flatBook.position.set(tbl.pos.x, tbl.surfaceY + 0.04, tbl.pos.z); flatBook.rotation.y = 0.25; flatBook.castShadow = true;
  scene.add(flatBook);
  registerInteractive(flatBook, `Read: ${book.title}`, () => openBookReadingModal(book, tbl));
  tbl.placedBook = { book, mesh: flatBook };
  if (broadcast) { heldBook = null; player.userData.heldBookMesh.visible = false; fpBookMesh.visible = false; updateCarryBar(); realtime.updateLocal({ bookId: null }); realtime.send('book_place', { name: playerName, bookId: book.id, tableId: tbl.id }); showToast(`Placed "${book.title}" on ${tbl.label}`); }
}

function returnBookToShelf(book, broadcast = true) {
  if (!book) return;
  tables.forEach((t) => { if (t.placedBook && t.placedBook.book.id === book.id) { scene.remove(t.placedBook.mesh); t.placedBook = null; } });
  if (heldBook && heldBook.id === book.id) { heldBook = null; player.userData.heldBookMesh.visible = false; fpBookMesh.visible = false; updateCarryBar(); }
  if (broadcast) { realtime.updateLocal({ bookId: null }); realtime.send('book_return', { name: playerName, bookId: book.id }); showToast(`Returned "${book.title}"`); }
}

// Compact Floating In-Website Book Reader Popup (with real pages + Archive fallback!)
let bpPages = [];
let bpCurrentPage = 0;
let bpFontSize = 14;

function renderBpPage() {
  if (!bpBody || !bpPage) return;
  if (!bpPages.length) return;
  bpBody.style.fontSize = `${bpFontSize}px`;
  bpBody.textContent = bpPages[bpCurrentPage];
  bpBody.scrollTop = 0;
  bpPage.textContent = `Page ${bpCurrentPage + 1} / ${bpPages.length}`;
  if (bpPrev) bpPrev.disabled = bpCurrentPage <= 0;
  if (bpNext) bpNext.disabled = bpCurrentPage >= bpPages.length - 1;
}

function paginateText(text, charsPerPage = 1900) {
  const cleaned = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const chunks = [];
  let i = 0;
  while (i < cleaned.length && chunks.length < 300) {
    let end = Math.min(i + charsPerPage, cleaned.length);
    if (end < cleaned.length) {
      const nl = cleaned.lastIndexOf('\n\n', end);
      if (nl > i + 600) end = nl;
    }
    chunks.push(cleaned.slice(i, end).trim());
    i = end;
  }
  return chunks.length ? chunks : ['(No readable text available.)'];
}

async function openInlineBookPopup(book) {
  if (!bookPopup || !bpBody) return;
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (modal) modal.hidden = true;

  bpTitle.textContent = book.title || 'Book';
  bpAuthor.textContent = `${book.author || 'Unknown Author'} · ${book.genre || ''}`;
  bpPages = [];
  bpCurrentPage = 0;
  bpPage.textContent = 'Loading…';
  if (bpPrev) bpPrev.disabled = true;
  if (bpNext) bpNext.disabled = true;
  bpBody.innerHTML = 'Opening book pages inside the bookstore…';
  bookPopup.hidden = false;

  // 1. If local PDF is attached, embed directly
  if (book.pdfUrl) {
    bpBody.innerHTML = `<iframe src="${escapeHtml(book.pdfUrl)}#view=FitH" title="${escapeHtml(book.title)}"></iframe>`;
    bpPage.textContent = 'PDF Reader';
    return;
  }

  // 2. Fallback helper: embed Internet Archive open page-flipping reader right inside the popup!
  const loadArchiveFallback = async () => {
    try {
      const q = `title:(${book.title}) AND mediatype:texts AND NOT collection:inlibrary AND NOT collection:printdisabled`;
      const res = await fetch(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&sort[]=downloads+desc&rows=1&output=json`);
      const data = await res.json();
      const id = data?.response?.docs?.[0]?.identifier;
      if (id) {
        bpBody.innerHTML = `<iframe src="https://archive.org/embed/${encodeURIComponent(id)}" title="${escapeHtml(book.title)}" allowfullscreen></iframe>`;
        bpPage.textContent = 'In-World Reader';
        return true;
      }
    } catch {}
    return false;
  };

  // 3. Try real paginated text via Gutendex plain-text edition first
  const okArchive = await loadArchiveFallback();
  if (okArchive) return;

  // 4. Final clean fallback inside popup with summary + direct button
  const linkUrl = book.readUrl || `https://openlibrary.org/search?q=${encodeURIComponent(`${book.title} ${book.author}`)}`;
  bpBody.innerHTML = `
    <p style="font-family:var(--font-sans);margin-top:0;"><strong>About this book:</strong></p>
    <p style="font-style:italic;">“${escapeHtml(book.review || '')}”</p>
    <p style="font-family:var(--font-sans);font-size:0.88rem;opacity:0.85;">This edition is best viewed in full-page mode:</p>
    <a class="station-cta" href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener noreferrer">Open Full Book &rarr;</a>
  `;
  bpPage.textContent = 'Preview';
}

bpClose?.addEventListener('click', () => { bookPopup.hidden = true; });
bpPrev?.addEventListener('click', () => { if (bpCurrentPage > 0) { bpCurrentPage--; renderBpPage(); } });
bpNext?.addEventListener('click', () => { if (bpCurrentPage < bpPages.length - 1) { bpCurrentPage++; renderBpPage(); } });
bpFontMinus?.addEventListener('click', () => { bpFontSize = Math.max(11, bpFontSize - 1); bpBody.style.fontSize = `${bpFontSize}px`; });
bpFontPlus?.addEventListener('click', () => { bpFontSize = Math.min(22, bpFontSize + 1); bpBody.style.fontSize = `${bpFontSize}px`; });

function openBookShelfModal(book) {
  openModal(book.genre, book.title, `
    <p><strong>Author:</strong> ${escapeHtml(book.author)} &nbsp;|&nbsp; <strong>Rating:</strong> ${escapeHtml(book.rating)} / 5</p>
    <p>“${escapeHtml(book.review)}”</p>
    <p><strong>Source:</strong> ${escapeHtml(book.recommendedBy)}</p>
    <button type="button" id="bk-read-popup-btn" class="station-cta">Read Here (Popup)</button>
    <button type="button" id="bk-grab-btn" class="station-cta gold">Grab &amp; Carry to Table</button>
    ${book.readUrl ? `<a class="station-cta secondary" href="${escapeHtml(book.readUrl)}" target="_blank" rel="noopener noreferrer">Open Full Page</a>` : ''}
  `);
  document.getElementById('bk-read-popup-btn')?.addEventListener('click', () => openInlineBookPopup(book));
  document.getElementById('bk-grab-btn')?.addEventListener('click', () => { grabBook(book, true); modal.hidden = true; });
}

function openBookReadingModal(book, tbl) {
  const hasPdf = Boolean(book.pdfUrl);
  const hasReadUrl = Boolean(book.readUrl);
  const openLibUrl = `https://openlibrary.org/search?q=${encodeURIComponent(`${book.title} ${book.author}`)}`;
  const readerBlock = hasPdf
    ? `<iframe class="pdf-frame" src="${escapeHtml(book.pdfUrl)}#view=FitH" title="PDF Reader"></iframe>
       <div style="margin-top:0.5rem;"><a class="station-cta" href="${escapeHtml(book.pdfUrl)}" target="_blank" rel="noopener noreferrer">Open Fullscreen PDF</a><a class="station-cta secondary" href="${escapeHtml(book.pdfUrl)}" download>Download PDF</a></div>`
    : `<p style="font-size:0.9rem;background:rgba(11,60,73,0.08);padding:0.7rem 0.9rem;border-radius:6px;margin-top:0.75rem;">Preview or borrow this book on Open Library, or search our 70,000+ free public-domain library to read full books right now.</p>
       ${hasReadUrl ? `<a class="station-cta" href="${escapeHtml(book.readUrl)}" target="_blank" rel="noopener noreferrer">Read Free Full Book</a>` : `<a class="station-cta" href="${openLibUrl}" target="_blank" rel="noopener noreferrer">Preview / Borrow (Open Library)</a>`}
       <button type="button" id="rd-free-classics-btn" class="station-cta secondary">Browse 70k+ Free Books</button>`;
  openModal(`Reading · ${book.genre}`, book.title, `
    <p><strong>By ${escapeHtml(book.author)}</strong> · Rating ${escapeHtml(book.rating)} / 5</p>
    <blockquote style="border-left:3px solid #F2B544;margin:0.6rem 0;padding:0.35rem 0.85rem;font-style:italic;background:rgba(242,181,68,0.14);border-radius:4px;">“${escapeHtml(book.review)}”</blockquote>
    ${readerBlock}
    <div style="margin-top:0.4rem;">${tbl ? `<button type="button" id="rd-pickup-btn" class="station-cta gold">Pick Up Book</button>` : ''}<button type="button" id="rd-return-btn" class="station-cta secondary">Return to Shelf</button></div>
  `, hasPdf);
  document.getElementById('rd-free-classics-btn')?.addEventListener('click', openFreeClassicsModal);
  document.getElementById('rd-pickup-btn')?.addEventListener('click', () => { grabBook(book, true); modal.hidden = true; });
  document.getElementById('rd-return-btn')?.addEventListener('click', () => { returnBookToShelf(book, true); modal.hidden = true; });
}

function openArchiveEmbed(identifier, title, creator = '') {
  openModal('In-World Book Reader', title, `
    ${creator ? `<p style="margin:0 0 0.4rem;"><strong>By ${escapeHtml(creator)}</strong></p>` : ''}
    <iframe class="pdf-frame" src="https://archive.org/embed/${encodeURIComponent(identifier)}" title="${escapeHtml(title)}" allowfullscreen></iframe>
    <div style="margin-top:0.55rem;"><button type="button" id="back-to-catalog-btn" class="station-cta secondary">&larr; Back to Library Search</button><a class="station-cta" href="https://archive.org/details/${encodeURIComponent(identifier)}" target="_blank" rel="noopener noreferrer">Open / Download PDF</a></div>
  `, true);
  document.getElementById('back-to-catalog-btn')?.addEventListener('click', openFreeClassicsModal);
}

let activeLibrarySource = 'archive';
async function loadArchiveOpenBooks(qText = '') {
  const listEl = document.getElementById('classic-results'); if (!listEl) return;
  listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">Searching open readable books on Internet Archive…</p>';
  try {
    const q = `(${qText.trim() || 'literature classic'}) AND mediatype:texts AND NOT collection:inlibrary AND NOT collection:printdisabled`;
    const res = await fetch(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=year&sort[]=downloads+desc&rows=18&output=json`);
    const data = await res.json();
    const docs = (data.response && data.response.docs) || [];
    if (!docs.length) { listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">No open readable books found. Try Tagore, Sherlock Holmes, Dracula, or Pride and Prejudice.</p>'; return; }
    listEl.innerHTML = docs.map((d) => {
      const title = Array.isArray(d.title) ? d.title[0] : (d.title || 'Untitled');
      const creator = Array.isArray(d.creator) ? d.creator[0] : (d.creator || 'Unknown author');
      return `<div class="classic-item"><strong>${escapeHtml(title)}</strong><span>${escapeHtml(creator)}${d.year ? ` (${escapeHtml(d.year)})` : ''}</span><button type="button" class="read-inline-btn" data-id="${escapeHtml(d.identifier)}" data-title="${escapeHtml(title)}" data-creator="${escapeHtml(creator)}">Read Inside Bookstore</button><a href="https://archive.org/details/${encodeURIComponent(d.identifier)}" target="_blank" rel="noopener noreferrer" style="color:#0B3C49;">Details / PDF Download</a></div>`;
    }).join('');
    listEl.querySelectorAll('.read-inline-btn').forEach((btn) => btn.addEventListener('click', () => openArchiveEmbed(btn.dataset.id, btn.dataset.title, btn.dataset.creator)));
  } catch { listEl.innerHTML = '<p style="color:#C4161C;grid-column:1/-1;">Could not reach Internet Archive. Try the Project Gutenberg tab or NDLI.</p>'; }
}
async function loadFreeClassics(qText = '') {
  const listEl = document.getElementById('classic-results'); if (!listEl) return;
  listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">Loading free public-domain books…</p>';
  try {
    const res = await fetch(qText.trim() ? `https://gutendex.com/books/?search=${encodeURIComponent(qText.trim())}` : 'https://gutendex.com/books/?sort=popular');
    const data = await res.json();
    const results = (data.results || []).slice(0, 18);
    if (!results.length) { listEl.innerHTML = '<p style="opacity:0.75;grid-column:1/-1;">No matching books found.</p>'; return; }
    listEl.innerHTML = results.map((b) => {
      const author = (b.authors && b.authors[0] && b.authors[0].name) || 'Unknown author';
      const f = b.formats || {};
      const readUrl = f['text/html; charset=utf-8'] || f['text/html'] || f['text/plain; charset=utf-8'] || `https://www.gutenberg.org/ebooks/${b.id}`;
      return `<div class="classic-item"><strong>${escapeHtml(b.title)}</strong><span>${escapeHtml(author)}</span><a href="${escapeHtml(readUrl)}" target="_blank" rel="noopener noreferrer">Read Full Book &rarr;</a>${f['application/epub+zip'] ? `<a href="${escapeHtml(f['application/epub+zip'])}" style="color:#0B3C49;">Download EPUB</a>` : ''}</div>`;
    }).join('');
  } catch { listEl.innerHTML = '<p style="color:#C4161C;grid-column:1/-1;">Could not reach Project Gutenberg right now.</p>'; }
}
function runLibrarySearch(q = '') { if (activeLibrarySource === 'archive') loadArchiveOpenBooks(q); else loadFreeClassics(q); }
function openFreeClassicsModal() {
  openModal('Open Digital Library', 'Read Real Books (70,000+ Free)', `
    <p style="margin:0;font-size:0.9rem;">Search open readable books from <strong>Internet Archive</strong> and <strong>Project Gutenberg</strong> — or open <strong>NDLI</strong> for TIU India college PDFs.</p>
    <div class="reader-tabs">
      <button type="button" class="reader-tab ${activeLibrarySource === 'archive' ? 'active' : ''}" data-src="archive">Internet Archive (Read Here)</button>
      <button type="button" class="reader-tab ${activeLibrarySource === 'gutenberg' ? 'active' : ''}" data-src="gutenberg">Project Gutenberg (70k+)</button>
      <a class="reader-tab ndli" href="https://ndl.iitkgp.ac.in/" target="_blank" rel="noopener noreferrer">Open NDLI (India) &rarr;</a>
    </div>
    <form id="classic-search-form" class="classic-search-row"><input type="text" id="classic-search-input" placeholder="Search title or author (e.g., Tagore, Sherlock Holmes, Dracula, Kafka)..." /><button type="submit" class="station-cta" style="margin:0;">Search</button></form>
    <div id="classic-results" class="classic-list"></div>
  `, true);
  document.querySelectorAll('.reader-tab[data-src]').forEach((tab) => tab.addEventListener('click', () => {
    activeLibrarySource = tab.dataset.src;
    document.querySelectorAll('.reader-tab[data-src]').forEach((t) => t.classList.toggle('active', t === tab));
    runLibrarySearch(document.getElementById('classic-search-input')?.value || '');
  }));
  document.getElementById('classic-search-form')?.addEventListener('submit', (e) => { e.preventDefault(); runLibrarySearch(document.getElementById('classic-search-input')?.value || ''); });
  runLibrarySearch('');
}
classicsBtn?.addEventListener('click', openFreeClassicsModal);

carryReadBtn?.addEventListener('click', () => { if (heldBook) openInlineBookPopup(heldBook); });
carryReturnBtn?.addEventListener('click', () => { if (heldBook) returnBookToShelf(heldBook, true); });
carryDropDrinkBtn?.addEventListener('click', () => { heldDrink = null; player.userData.cupGroup.visible = false; updateCarryBar(); realtime.updateLocal({ drink: null }); showToast('Finished your drink!'); });

/* -------------------------------------------------------------------------
   6. PLAYER, REALTIME PEERS, CAMERA MODES & EFFORTLESS MOUSE-LOOK
   ------------------------------------------------------------------------- */
let playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
let playerColor = '#C4161C', playerStyle = 'cap', hasEntered = !entryOverlay, cameraMode = 'fp';
let yaw = 0, pitch = -0.04, isSeated = false, currentSeat = null, jumpVel = 0, isGrounded = true;
const GRAVITY = -26, JUMP_SPEED = 9.0;

const player = createVoxelAvatar({ shirt: playerColor, hasCap: true, hasGlasses: false });
player.position.set(0, 0, 11.2); scene.add(player);
const playerLabel = addAvatarLabel(playerName, player, 'player-tag');

const fpBookMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.6 });
const fpBookMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.07), fpBookMat);
fpBookMesh.position.set(0.42, -0.32, -0.72); fpBookMesh.rotation.set(-0.25, -0.35, 0.08); fpBookMesh.visible = false;
camera.add(fpBookMesh); scene.add(camera);

const peerMeshes = new Map();
function updateOnlineCount() { if (onlineCountEl) onlineCountEl.textContent = `${1 + realtime.getPeerCount()} live`; }
function getOrCreatePeer(p) {
  let e = peerMeshes.get(p.id);
  if (!e) {
    const avatar = createVoxelAvatar({ shirt: p.color || '#22C55E', hasCap: p.style === 'cap', hasGlasses: p.style === 'glasses' });
    avatar.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 11.2); scene.add(avatar);
    e = { avatar, label: addAvatarLabel(p.name || 'Reader', avatar, 'peer-tag'), targetPos: avatar.position.clone(), yaw: p.yaw ?? 0, state: 'idle', hasBook: Boolean(p.bookId), hasDrink: Boolean(p.drink) };
    peerMeshes.set(p.id, e);
  }
  return e;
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
  e.state = p.seated ? 'sit' : 'idle'; e.hasBook = Boolean(p.bookId); e.hasDrink = Boolean(p.drink);
  e.avatar.userData.heldBookMesh.visible = e.hasBook; if (p.bookColor) e.avatar.userData.heldBookMat.color.set(p.bookColor);
  e.avatar.userData.cupGroup.visible = e.hasDrink;
});
realtime.on('peer_leave', (p) => {
  const e = peerMeshes.get(p.id);
  if (e) { scene.remove(e.avatar); removeFloatingLabel(e.label); peerMeshes.delete(p.id); }
  updateOnlineCount(); showToast(`${p.name || 'A reader'} left`, 'leave'); addChatMessage('', `${p.name || 'A reader'} left.`, true);
});
realtime.on('chat', ({ name, zone, text }) => addChatMessage(`${name} (${zone || 'World'})`, text, false));
function findBookById(id) {
  return allShelfBooks.find((x) => x.id === id) || READABLE_SHELF_BOOKS.find((x) => x.id === id) || BOOKS.find((x) => x.id === id);
}
realtime.on('book_grab', ({ name, bookId }) => { const b = findBookById(bookId); if (b) showToast(`${name} grabbed "${b.title}"`); });
realtime.on('book_place', ({ name, bookId, tableId }) => { const b = findBookById(bookId); const t = tables.find((x) => x.id === tableId); if (b && t) { placeBookOnTable(b, t, false); showToast(`${name} placed "${b.title}" on ${t.label}`); } });
realtime.on('book_return', ({ bookId }) => { const b = findBookById(bookId); if (b) returnBookToShelf(b, false); });
realtime.on('drink', ({ name, drink }) => { if (drink) showToast(`${name} ordered ${drink}`); });
realtime.on('checkin', (entry) => { guestbook.push(entry); addChatMessage('', `${entry.name} (${entry.dept}) checked in!`, true); });
realtime.on('screen_slide', ({ idx }) => setScreenSlide(idx, false));

const DOCK_SPOTS = {
  checkin: { pos: new THREE.Vector3(0, 0, 11.2), yaw: 0, label: 'Main Hall' },
  library: { pos: new THREE.Vector3(-18.0, 0, 5.2), yaw: 0, label: 'Grand Library' },
  cafe:    { pos: new THREE.Vector3(18.5, 0, -5.2), yaw: 0, label: 'Reading Cafe' },
  screen:  { pos: new THREE.Vector3(0, 0, -7.2), yaw: 0, label: 'Community Screen' },
  board:   { pos: new THREE.Vector3(5.2, 0, -7.2), yaw: -Math.PI / 2, label: 'Events Board' }
};

let currentZone = 'Main Hall';
function setZoneLabel(l) { if (currentZone !== l) { currentZone = l; if (zoneIndicator) zoneIndicator.textContent = l; } }

function setCameraMode(mode) {
  cameraMode = mode;
  camButtons.forEach((b) => b.classList.toggle('active', b.dataset.cam === mode));
  const isOverhead = mode === 'orbit' || mode === 'eagle';
  ceilingGroup.visible = !isOverhead;
  player.visible = mode !== 'fp';
  if (playerLabel) playerLabel.el.style.visibility = mode === 'fp' ? 'hidden' : 'visible';
  fpBookMesh.visible = mode === 'fp' && Boolean(heldBook);
  crosshair?.classList.toggle('visible', mode === 'fp' && hasEntered);

  if (mode === 'fp') { controls.enabled = false; camera.fov = 62; camera.updateProjectionMatrix(); showToast('View: First Person (Move mouse to look — Esc unlocks cursor)'); }
  else if (mode === 'eagle') { controls.enabled = true; camera.fov = 46; camera.updateProjectionMatrix(); camera.position.set(-10, 68, 28); controls.target.set(-10, 0, 0); showToast('View: Eagle Eye (10-Aisle Library + Main Hall + Cafe)'); }
  else if (mode === 'screen') { controls.enabled = true; camera.fov = 50; camera.updateProjectionMatrix(); camera.position.set(0, 3.0, -5.0); controls.target.set(0, 3.2, -13.6); showToast('View: Community Screen'); }
  else { controls.enabled = true; camera.fov = 46; camera.updateProjectionMatrix(); camera.position.set(24, 22, 32); controls.target.set(0, 1.0, 0); showToast('View: Orbit Dollhouse (Roof Open)'); }
}
camButtons.forEach((b) => b.addEventListener('click', () => setCameraMode(b.dataset.cam)));

function sitAt(seat) {
  if (seat.occupied) return;
  if (currentSeat) currentSeat.occupied = false;
  currentSeat = seat; currentSeat.occupied = true; isSeated = true;
  player.position.copy(seat.pos); yaw = seat.facingYaw;
  if (sitBtn) sitBtn.textContent = 'Stand';
  realtime.updateLocal({ seated: true });
}
sitBtn?.addEventListener('click', () => {
  if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; player.position.z += 0.6; sitBtn.textContent = 'Sit'; realtime.updateLocal({ seated: false }); return; }
  let best = null, dBest = Infinity;
  seats.forEach((s) => { if (!s.occupied) { const d = player.position.distanceTo(s.pos); if (d < dBest) { dBest = d; best = s; } } });
  if (best) sitAt(best);
});

charNameInput?.addEventListener('input', () => { playerName = charNameInput.value.trim() || 'Reader'; if (playerLabel) playerLabel.el.textContent = playerName; });
entrySwatches?.querySelectorAll('.swatch-btn').forEach((btn) => btn.addEventListener('click', () => {
  entrySwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active')); btn.classList.add('active');
  playerColor = btn.dataset.color; player.userData.shirtMat.color.set(playerColor);
}));
styleButtons.forEach((btn) => btn.addEventListener('click', () => {
  styleButtons.forEach((b) => b.classList.remove('active')); btn.classList.add('active');
  playerStyle = btn.dataset.style; player.userData.brim.visible = playerStyle === 'cap'; player.userData.glasses.visible = playerStyle === 'glasses';
}));
enterHouseBtn?.addEventListener('click', () => {
  playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
  if (playerLabel) playerLabel.el.textContent = playerName;
  const spot = DOCK_SPOTS[(startZoneSelect && startZoneSelect.value) || 'checkin'] || DOCK_SPOTS.checkin;
  player.position.copy(spot.pos); yaw = spot.yaw; setZoneLabel(spot.label);
  hasEntered = true; entryOverlay.classList.add('hidden'); setCameraMode('fp');
  realtime.connect({ name: playerName, color: playerColor, style: playerStyle, x: player.position.x, y: 0, z: player.position.z, yaw });
  updateOnlineCount(); showToast('Welcome! West: Grand Library · East: Reading Cafe', 'join');
});
avatarBtn?.addEventListener('click', () => { if (entryOverlay) { entryOverlay.classList.remove('hidden'); hasEntered = false; crosshair?.classList.remove('visible'); } });

document.querySelectorAll('[data-goto]').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.dock-btn[data-goto]').forEach((b) => b.classList.remove('active'));
  document.querySelector(`.dock-btn[data-goto="${btn.dataset.goto}"]`)?.classList.add('active');
  const spot = DOCK_SPOTS[btn.dataset.goto];
  if (spot) { if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; if (sitBtn) sitBtn.textContent = 'Sit'; } player.position.copy(spot.pos); yaw = spot.yaw; setZoneLabel(spot.label); }
}));

function openCallModal(zoneName) {
  const slug = zoneName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  openModal('Voice & Video Call', `${zoneName} Live Room`, `<p>Join everyone currently in BOOKMARKED via Jitsi Meet.</p><a class="station-cta" href="https://meet.jit.si/bookmarked-tiu-${slug || 'main'}" target="_blank" rel="noopener noreferrer">Open Live Call Room &rarr;</a>`);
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

chatBtn?.addEventListener('click', () => { chatDrawer.hidden = !chatDrawer.hidden; if (!chatDrawer.hidden) { if (document.pointerLockElement) document.exitPointerLock?.(); chatInput?.focus(); } });
chatClose?.addEventListener('click', () => { chatDrawer.hidden = true; });
chatForm?.addEventListener('submit', (e) => { e.preventDefault(); const text = chatInput.value.trim(); if (!text) return; addChatMessage(`${playerName} (${currentZone})`, text, false); realtime.send('chat', { name: playerName, zone: currentZone, text }); chatInput.value = ''; });

let soundOn = false, audioCtx = null, musicTimer = null;
musicBtn?.addEventListener('click', () => {
  soundOn = !soundOn; musicBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
  if (soundOn) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!audioCtx) audioCtx = new Ctx();
      const notes = [261.63, 329.63, 392.0, 493.88]; let idx = 0;
      const playTone = () => {
        if (!soundOn) return;
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.value = notes[idx % notes.length];
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.025, audioCtx.currentTime + 0.12); gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.4);
        osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 1.5); idx++;
      };
      playTone(); musicTimer = setInterval(playTone, 2400);
    } catch {}
  } else clearInterval(musicTimer);
});

function openModal(tag, title, html, wide = false) {
  if (!modal) return;
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (modalCard) modalCard.classList.toggle('reader-wide', wide);
  modalTag.textContent = tag; modalTitle.textContent = title; modalBody.innerHTML = html; modal.hidden = false;
}
modalClose?.addEventListener('click', () => { modal.hidden = true; });
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) modal.hidden = true; });

/* -------------------------------------------------------------------------
   7. INPUT: FREE MOUSE-LOOK, POINTER LOCK, WASD, SPACE JUMP, RAYCAST
   ------------------------------------------------------------------------- */
const keys = { forward: false, backward: false, left: false, right: false };
let dragging = false, lastX = null, lastY = null, movedDist = 0;
function isTyping(t) { return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'); }

canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; movedDist = 0; });
window.addEventListener('pointermove', (e) => {
  if (!hasEntered) return;
  const uiOpen = (modal && !modal.hidden) || (chatDrawer && !chatDrawer.hidden);
  if (cameraMode === 'fp' && !uiOpen) {
    if (document.pointerLockElement === canvas) {
      yaw -= (e.movementX || 0) * 0.0028; pitch = Math.max(-0.72, Math.min(0.72, pitch - (e.movementY || 0) * 0.0024));
    } else if (e.target === canvas) {
      if (lastX === null || lastY === null) { lastX = e.clientX; lastY = e.clientY; }
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy); lastX = e.clientX; lastY = e.clientY;
      if (Math.abs(dx) < 120 && Math.abs(dy) < 120) { yaw -= dx * 0.0042; pitch = Math.max(-0.72, Math.min(0.72, pitch - dy * 0.0034)); }
    }
  }
  updateHover(e.clientX, e.clientY);
});
window.addEventListener('pointerup', (e) => {
  const wasClick = dragging && movedDist < 14; dragging = false;
  if (!wasClick || !hasEntered || (modal && !modal.hidden) || e.target !== canvas) return;
  const hit = pickInteractive(e.clientX, e.clientY);
  if (hit) { hit.userData.onActivate(); return; }
  if (cameraMode === 'fp' && document.pointerLockElement !== canvas) { try { canvas.requestPointerLock?.(); } catch {} }
});

const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pickInteractive(cx, cy) {
  if (cameraMode === 'fp') ndc.set(0, 0);
  else ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(interactives, false);
  return hits.length && hits[0].distance < (cameraMode === 'fp' ? 8.0 : 95) ? hits[0].object : null;
}

let lastHover = null;
function updateHover(cx, cy) {
  if (!tooltip) return;
  const hit = pickInteractive(cx, cy);
  if (lastHover && lastHover !== hit && lastHover.userData.baseX !== undefined) lastHover.position.x = lastHover.userData.baseX;
  lastHover = hit;
  if (hit && (!modal || modal.hidden)) {
    if (hit.userData.baseX !== undefined) hit.position.x = hit.userData.baseX + hit.userData.pullDir * 0.14;
    tooltip.textContent = hit.userData.label;
    tooltip.style.left = cameraMode === 'fp' ? '50%' : `${cx}px`;
    tooltip.style.top = cameraMode === 'fp' ? '55%' : `${cy}px`;
    tooltip.classList.add('visible');
  } else tooltip.classList.remove('visible');
}

window.addEventListener('keydown', (e) => {
  if ((modal && !modal.hidden) || !hasEntered || isTyping(e.target)) return;
  if (e.code === 'Space') { e.preventDefault(); if (isGrounded) { if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; if (sitBtn) sitBtn.textContent = 'Sit'; } jumpVel = JUMP_SPEED; isGrounded = false; } }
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
  if (e.code === 'KeyE') { const hit = pickInteractive(window.innerWidth / 2, window.innerHeight / 2); if (hit) hit.userData.onActivate(); }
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
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

/* -------------------------------------------------------------------------
   8. ANIMATION LOOP & MINIMAP
   ------------------------------------------------------------------------- */
function worldToMinimap(x, z) {
  const left = Math.max(4, Math.min(96, ((x + 48) / 76) * 100));
  return { left, top: Math.max(6, Math.min(94, ((z + 14) / 28) * 100)) };
}
function updateMinimap() {
  if (!minimapRooms || !mmMe) return;
  const me = worldToMinimap(player.position.x, player.position.z);
  mmMe.style.left = `${me.left}%`; mmMe.style.top = `${me.top}%`;
  minimapRooms.querySelectorAll('.mm-dot.peer, .mm-dot.book').forEach((d) => d.remove());
  peerMeshes.forEach((e) => { const d = document.createElement('span'); d.className = 'mm-dot peer'; const p = worldToMinimap(e.avatar.position.x, e.avatar.position.z); d.style.left = `${p.left}%`; d.style.top = `${p.top}%`; minimapRooms.appendChild(d); });
  tables.forEach((t) => { if (!t.placedBook) return; const d = document.createElement('span'); d.className = 'mm-dot book'; const p = worldToMinimap(t.pos.x, t.pos.z); d.style.left = `${p.left}%`; d.style.top = `${p.top}%`; minimapRooms.appendChild(d); });
}

const clock = new THREE.Clock(), moveVec = new THREE.Vector3(), projVec = new THREE.Vector3();
let lastSyncTime = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05), elapsed = clock.elapsedTime;
  let isWalking = false;

  if (!hasEntered) {
    ceilingGroup.visible = true; player.visible = false;
    camera.position.set(Math.sin(elapsed * 0.22) * 5.0, 2.6, 10.5);
    camera.lookAt(0, 2.0, -4.0);
  } else {
    if (keys.forward || keys.backward || keys.left || keys.right) {
      if (isSeated) { if (currentSeat) currentSeat.occupied = false; currentSeat = null; isSeated = false; if (sitBtn) sitBtn.textContent = 'Sit'; realtime.updateLocal({ seated: false }); }
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw), rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
      moveVec.set(0, 0, 0);
      if (keys.forward) { moveVec.x += fwdX; moveVec.z += fwdZ; }
      if (keys.backward) { moveVec.x -= fwdX; moveVec.z -= fwdZ; }
      if (keys.right) { moveVec.x += rgtX; moveVec.z += rgtZ; }
      if (keys.left) { moveVec.x -= rgtX; moveVec.z -= rgtZ; }
      if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(6.0 * dt);
        player.position.x = Math.max(-47.0, Math.min(27.0, player.position.x + moveVec.x));
        player.position.z = Math.max(-13.0, Math.min(13.1, player.position.z + moveVec.z));
        isWalking = true;
      }
    }
    if (!isGrounded || player.position.y > 0) {
      player.position.y += jumpVel * dt; jumpVel += GRAVITY * dt;
      if (player.position.y <= 0) { player.position.y = 0; jumpVel = 0; isGrounded = true; }
    }
    player.rotation.y = yaw + Math.PI;
    applyAvatarPose(player, isSeated ? 'sit' : (isWalking ? 'walk' : 'idle'), elapsed, Boolean(heldBook), Boolean(heldDrink));

    const px = player.position.x, pz = player.position.z;
    if (px < -9) setZoneLabel('Grand Library');
    else if (px > 9) setZoneLabel('Reading Cafe');
    else if (Math.hypot(px, pz - 3.0) < 2.8) { setZoneLabel('Reading Circle'); if (zoneCallBanner && zoneCallText) { zoneCallText.textContent = 'Reading Circle · Voice Zone'; zoneCallBanner.classList.add('visible'); } }
    else { zoneCallBanner?.classList.remove('visible'); if (pz < -7.5) setZoneLabel('Community Screen'); else setZoneLabel('Main Hall'); }

    if (cameraMode === 'fp') {
      camera.position.set(player.position.x, player.position.y + (isSeated ? 1.22 : 1.72), player.position.z);
      camera.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')));
      fpBookMesh.position.y = -0.32 + (isWalking ? Math.sin(elapsed * 11) * 0.018 : 0);
    } else controls.update();

    if ((isWalking || isSeated || !isGrounded) && elapsed - lastSyncTime > 0.085) {
      lastSyncTime = elapsed;
      const patch = { x: Number(player.position.x.toFixed(2)), y: Number(player.position.y.toFixed(2)), z: Number(player.position.z.toFixed(2)), yaw: Number((yaw + Math.PI).toFixed(2)), seated: isSeated, name: playerName, color: playerColor, style: playerStyle, bookId: heldBook?.id || null, bookColor: heldBook?.spineColor || null, drink: heldDrink || null };
      realtime.updateLocal(patch); realtime.send('move', patch);
    }
  }

  steamPuffs.forEach((p) => { const c = (elapsed * 0.65 + p.offset) % 1.4; p.mesh.position.y = 1.95 + c * 1.1; p.mesh.scale.setScalar(0.55 + c * 0.65); p.mesh.material.opacity = Math.max(0, 0.45 * (1 - c / 1.4)); });
  peerMeshes.forEach((e) => { const d = e.avatar.position.distanceTo(e.targetPos); e.avatar.position.lerp(e.targetPos, 0.16); e.avatar.rotation.y = e.yaw; applyAvatarPose(e.avatar, e.state === 'sit' ? 'sit' : (d > 0.08 ? 'walk' : 'idle'), elapsed, e.hasBook, e.hasDrink); });
  updateMinimap();
  floatingLabels.forEach(({ el, follow, offsetY }) => {
    if (!follow || !follow.visible) { el.style.display = 'none'; return; }
    projVec.set(follow.position.x, follow.position.y + offsetY, follow.position.z).project(camera);
    if (projVec.z > 1) { el.style.display = 'none'; return; }
    el.style.display = 'block'; el.style.left = `${(projVec.x * 0.5 + 0.5) * window.innerWidth}px`; el.style.top = `${(-projVec.y * 0.5 + 0.5) * window.innerHeight}px`;
  });
  renderer.render(scene, camera);
}

animate();
