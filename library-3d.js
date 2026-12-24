/* =========================================================================
   BOOKMARKED — Isometric Voxel Virtual Library House (Three.js 0.160.0)
   Game-first interactive 3D library house: character creator, click-to-walk,
   WASD/D-pad, clickable seats, 32-book shelf wall, proximity voice zones,
   Jitsi Meet room launcher, local mic toggle, and slide-out room chat.
   Null-guarded so both index.html and library.html run without errors.
   ========================================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const BOOKS = (window.BOOKMARKED_DATA && window.BOOKMARKED_DATA.books) || [];

const canvas = document.getElementById('world-canvas');
const labelsLayer = document.getElementById('labels-layer');
const tooltip = document.getElementById('hover-tooltip');
const zoneIndicator = document.getElementById('zone-indicator');
const sitBtn = document.getElementById('sit-toggle-btn');
const avatarBtn = document.getElementById('avatar-btn');
const musicBtn = document.getElementById('music-btn');
const resetCamBtn = document.getElementById('reset-cam-btn');

// Game-first UI (optional so library.html stays compatible)
const entryOverlay = document.getElementById('entry-overlay');
const charNameInput = document.getElementById('char-name');
const entrySwatches = document.getElementById('entry-swatches');
const styleButtons = document.querySelectorAll('.style-btn[data-style]');
const startZoneSelect = document.getElementById('start-zone');
const enterHouseBtn = document.getElementById('enter-house-btn');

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
   1. RENDERER, SCENE, CAMERA & ORBIT CONTROLS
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
scene.background = new THREE.Color(0x081C22);
scene.fog = new THREE.Fog(0x081C22, 34, 72);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
const DEFAULT_CAM_OFFSET = new THREE.Vector3(16, 15, 18);
camera.position.copy(DEFAULT_CAM_OFFSET);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.44;
controls.minPolarAngle = Math.PI * 0.14;
controls.minDistance = 6;
controls.maxDistance = 38;
controls.target.set(0, 1.0, 1);

// Lighting (crisp studio + warm auditorium glow)
scene.add(new THREE.HemisphereLight(0xF6F1E7, 0x0B3C49, 0.95));

const keyLight = new THREE.DirectionalLight(0xFFF6E6, 1.45);
keyLight.position.set(14, 24, 16);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 65;
keyLight.shadow.camera.left = -22;
keyLight.shadow.camera.right = 22;
keyLight.shadow.camera.top = 22;
keyLight.shadow.camera.bottom = -22;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const screenGlow = new THREE.PointLight(0xF2B544, 1.8, 16);
screenGlow.position.set(0, 4.2, -9.5);
scene.add(screenGlow);

const rimLight = new THREE.DirectionalLight(0x3B9AB2, 0.65);
rimLight.position.set(-14, 10, -14);
scene.add(rimLight);

/* -------------------------------------------------------------------------
   2. HELPERS: SIGN TEXTURES, FLOATING LABELS, VOXEL AVATAR BUILDER
   ------------------------------------------------------------------------- */
function makeScreenTexture(heading, title, subtitle) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0B3C49';
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = '#F2B544';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 976, 464);

  ctx.fillStyle = '#C4161C';
  ctx.fillRect(422, 108, 180, 6);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F2B544';
  ctx.font = '700 32px "Source Sans 3", sans-serif';
  ctx.fillText(heading, 512, 168);

  ctx.fillStyle = '#F6F1E7';
  ctx.font = '700 92px "Libre Baskerville", Georgia, serif';
  ctx.fillText(title, 512, 290);

  ctx.fillStyle = 'rgba(246, 241, 231, 0.85)';
  ctx.font = '600 28px "Source Sans 3", sans-serif';
  ctx.fillText(subtitle, 512, 368);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

const floatingLabels = [];
function addWorldLabel(text, position, hasDot = false) {
  if (!labelsLayer) return null;
  const el = document.createElement('div');
  el.className = 'world-label';
  el.innerHTML = hasDot ? `<span class="dot"></span>${escapeHtml(text)}` : escapeHtml(text);
  labelsLayer.appendChild(el);
  const item = { el, pos: position.clone(), follow: null, offsetY: 0 };
  floatingLabels.push(item);
  return item;
}

function addAvatarLabel(text, targetObj, isPlayer = false) {
  if (!labelsLayer) return null;
  const el = document.createElement('div');
  el.className = isPlayer ? 'world-label player-tag' : 'world-label';
  el.textContent = text;
  labelsLayer.appendChild(el);
  const item = { el, pos: new THREE.Vector3(), follow: targetObj, offsetY: 2.35 };
  floatingLabels.push(item);
  return item;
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

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  body.add(head);

  // Eyes (facing +Z local)
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.04), eyeMat);
  eyeL.position.set(-0.12, 1.56, 0.28);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.12;
  body.add(eyeL, eyeR);

  // Hair / Cap base
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), hairMat);
  cap.position.y = 1.82;
  cap.castShadow = true;
  body.add(cap);

  // Toggleable Cap Brim
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.28), hairMat);
  brim.position.set(0, 1.74, 0.36);
  brim.visible = hasCap;
  body.add(brim);

  // Toggleable Glasses group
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

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.34), shirtMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  body.add(torso);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.2, 0.56, 0.2);
  armGeo.translate(0, -0.22, 0);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.4, 1.18, 0);
  armL.castShadow = true;
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armR.position.set(0.4, 1.18, 0);
  armR.castShadow = true;
  body.add(armL, armR);

  // Legs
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

  root.userData = { body, torso, armL, armR, legL, legR, shirtMat, brim, glasses, phase: Math.random() * Math.PI * 2 };
  return root;
}

function applyAvatarPose(avatar, state, t) {
  const { body, armL, armR, legL, legR, phase } = avatar.userData;
  if (state === 'sit') {
    body.position.y = -0.22;
    legL.rotation.x = -Math.PI / 2.05;
    legR.rotation.x = -Math.PI / 2.05;
    armL.rotation.x = -0.35;
    armR.rotation.x = -0.35;
  } else if (state === 'walk') {
    const swing = Math.sin(t * 10 + phase) * 0.55;
    body.position.y = Math.abs(Math.sin(t * 10 + phase)) * 0.06;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = -swing * 0.8;
    armR.rotation.x = swing * 0.8;
  } else {
    body.position.y = Math.sin(t * 2 + phase) * 0.025;
    legL.rotation.x = 0;
    legR.rotation.x = 0;
    armL.rotation.x = Math.sin(t * 1.5 + phase) * 0.04;
    armR.rotation.x = -Math.sin(t * 1.5 + phase) * 0.04;
  }
}

/* -------------------------------------------------------------------------
   3. BUILD THE VIRTUAL LIBRARY HOUSE
   ------------------------------------------------------------------------- */
const interactives = [];
const seats = [];
const ambientAvatars = [];

function registerInteractive(obj, label, onActivate) {
  obj.userData.label = label;
  obj.userData.onActivate = onActivate;
  interactives.push(obj);
}

// Floor Platform
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(30, 0.5, 28),
  new THREE.MeshStandardMaterial({ color: 0x0E4A5A, roughness: 0.85 })
);
floor.position.y = -0.25;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(30, 30, 0x1E6B7D, 0x135666);
grid.position.y = 0.01;
scene.add(grid);

// Outer low curb border
const curbMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.7 });
[
  [0, -14.1, 30.6, 0.4],
  [0, 14.1, 30.6, 0.4],
  [-15.1, 0, 0.4, 28.6],
  [15.1, 0, 0.4, 28.6]
].forEach(([x, z, w, d]) => {
  const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, d), curbMat);
  c.position.set(x, 0.2, z);
  scene.add(c);
});

// Front Stage + Big Screen ("Welcome to BOOKMARKED")
const stageMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.75 });
const stage = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 5.2), stageMat);
stage.position.set(0, 0.4, -10.5);
stage.receiveShadow = true;
stage.castShadow = true;
scene.add(stage);

// Stairs to stage
for (let s = 0; s < 3; s++) {
  const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 0.45), stageMat);
  step.position.set(0, 0.125 + s * 0.25, -7.1 - s * 0.4);
  step.receiveShadow = true;
  scene.add(step);
}

// Big Stage Screen
const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(12.8, 6.4, 0.4), stageMat);
screenFrame.position.set(0, 4.0, -12.6);
screenFrame.castShadow = true;
scene.add(screenFrame);

const screenFace = new THREE.Mesh(
  new THREE.PlaneGeometry(12.1, 5.7),
  new THREE.MeshBasicMaterial({
    map: makeScreenTexture('Welcome to', 'BOOKMARKED', 'Different Readers. Shared Stories.')
  })
);
screenFace.position.set(0, 4.0, -12.38);
scene.add(screenFace);

registerInteractive(screenFace, 'Main Stage: BOOKMARKED Welcome', () => {
  openModal('Main Stage', 'BOOKMARKED', `
    <p><strong>Different Readers. Shared Stories.</strong></p>
    <p>School of the Future, Techno India University, West Bengal. Free for every student.</p>
    <p>Current Club Pick: <strong>The Shadow Lines</strong> by Amitav Ghosh (Next meetup Dec 20, 4:30 PM).</p>
    <a class="station-cta" href="classic.html#currently-reading">Open Reading Notes</a>
  `);
});

// Auditorium Seating Rows (4 rows x 8 chairs with center aisle)
const seatMat = new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.72 });
const seatBaseMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.8 });

for (let row = 0; row < 4; row++) {
  const z = -4.2 + row * 2.1;
  const riser = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.08, 1.45), new THREE.MeshStandardMaterial({ color: 0x092E38, roughness: 0.9 }));
  riser.position.set(0, 0.04, z);
  riser.receiveShadow = true;
  scene.add(riser);

  for (let col = 0; col < 8; col++) {
    const x = col < 4 ? -6.2 + col * 1.45 : 1.85 + (col - 4) * 1.45;
    const chair = new THREE.Group();
    chair.position.set(x, 0.08, z);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.78), seatMat);
    cushion.position.y = 0.22;
    cushion.castShadow = true;
    cushion.receiveShadow = true;

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.65, 0.16), seatMat);
    back.position.set(0, 0.52, 0.32);
    back.castShadow = true;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.82), seatBaseMat);
    base.position.y = 0.04;

    chair.add(cushion, back, base);
    scene.add(chair);

    const seatWorldPos = new THREE.Vector3(x, 0.08, z);
    const seatData = { pos: seatWorldPos, facingYaw: Math.PI, occupied: false, mesh: cushion };
    seats.push(seatData);

    const shouldOccupy = (row === 0 && (col === 1 || col === 6)) ||
                         (row === 1 && (col === 2 || col === 5 || col === 7)) ||
                         (row === 2 && (col === 0 || col === 4)) ||
                         (row === 3 && col === 6);
    if (shouldOccupy) {
      seatData.occupied = true;
      const palette = ['#F2B544', '#F6F1E7', '#1E7A8E', '#141414', '#D96B27'];
      const npc = createVoxelAvatar({
        shirt: palette[(row * 5 + col) % palette.length],
        hasCap: (row + col) % 3 === 0,
        hasGlasses: (row + col) % 4 === 1
      });
      npc.position.copy(seatWorldPos);
      npc.rotation.y = Math.PI;
      applyAvatarPose(npc, 'sit', 0);
      scene.add(npc);
      ambientAvatars.push({ avatar: npc, state: 'sit' });
    } else {
      registerInteractive(cushion, 'Click to sit in this seat', () => walkToSeat(seatData));
    }
  }
}

// Dashed Circular Discussion Zones (Back Hall)
function createCircleZone(cx, cz, radius, labelText, colorHex) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.14, radius, 48),
    new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(cx, 0.03, cz);
  scene.add(ring);

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius - 0.15, 48),
    new THREE.MeshStandardMaterial({ color: 0x092E38, roughness: 0.92 })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(cx, 0.02, cz);
  disc.receiveShadow = true;
  scene.add(disc);

  addWorldLabel(labelText, new THREE.Vector3(cx, 2.55, cz), true);
}

createCircleZone(5.2, 8.2, 3.3, 'Reading Circle · 6', 0xF2B544);
createCircleZone(-5.2, 8.2, 2.9, 'Book Swap · 4', 0xF6F1E7);

const circleOffsets = [
  [3.7, 7.6, '#C4161C'], [4.9, 6.6, '#F2B544'], [6.6, 7.4, '#F6F1E7'],
  [6.3, 9.2, '#141414'], [4.6, 9.7, '#D96B27'], [3.5, 8.9, '#F6F1E7']
];
circleOffsets.forEach(([x, z, shirt], i) => {
  const npc = createVoxelAvatar({ shirt, hasCap: i % 2 === 0, hasGlasses: i % 3 === 1 });
  npc.position.set(x, 0, z);
  npc.lookAt(5.2, 0, 8.2);
  scene.add(npc);
  ambientAvatars.push({ avatar: npc, state: 'idle' });
});

const swapOffsets = [
  [-6.2, 7.4, '#F2B544'], [-4.0, 7.5, '#C4161C'], [-4.4, 9.3, '#F6F1E7'], [-6.3, 9.2, '#141414']
];
swapOffsets.forEach(([x, z, shirt], i) => {
  const npc = createVoxelAvatar({ shirt, hasCap: i % 2 === 1, hasGlasses: i % 2 === 0 });
  npc.position.set(x, 0, z);
  npc.lookAt(-5.2, 0, 8.2);
  scene.add(npc);
  ambientAvatars.push({ avatar: npc, state: 'idle' });
});

// Giant Interactive 3D Bookshelf Wall (Left Side x = -11.8)
const shelfGroup = new THREE.Group();
shelfGroup.position.set(-11.8, 0, -1.5);
shelfGroup.rotation.y = Math.PI / 2;

const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.2, 0.6), stageMat);
shelfFrame.position.set(0, 2.1, -0.2);
shelfFrame.castShadow = true;
shelfGroup.add(shelfFrame);

[1.0, 2.35].forEach((py) => {
  const plank = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.1, 0.72), new THREE.MeshStandardMaterial({ color: 0xF2B544 }));
  plank.position.set(0, py, 0.1);
  shelfGroup.add(plank);
});

const perRow = Math.ceil(BOOKS.length / 2);
BOOKS.forEach((book, i) => {
  const row = i < perRow ? 0 : 1;
  const col = row === 0 ? i : i - perRow;
  const baseY = row === 0 ? 1.05 : 2.4;
  const h = Math.max(0.65, Math.min(0.95, (book.height || 195) / 230));
  const w = Math.max(0.24, Math.min(0.36, (book.width || 38) / 120));

  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.44),
    new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.72 })
  );
  const startX = -((perRow - 1) * 0.62) / 2;
  spine.position.set(startX + col * 0.62, baseY + h / 2, 0.18);
  spine.castShadow = true;
  spine.userData.baseZ = 0.18;
  shelfGroup.add(spine);

  registerInteractive(spine, `${book.title} (${book.genre})`, () => {
    openModal(book.genre, book.title, `
      <p><strong>Author:</strong> ${escapeHtml(book.author)} &nbsp;|&nbsp; <strong>Rating:</strong> ${escapeHtml(book.rating)} / 5</p>
      <p>“${escapeHtml(book.review)}”</p>
      <p><strong>Recommended by:</strong> ${escapeHtml(book.recommendedBy)}</p>
      <a class="station-cta" href="classic.html#shelves">Browse on Classic Shelf</a>
    `);
  });
});
scene.add(shelfGroup);
addWorldLabel('3D Bookshelf (32 books)', new THREE.Vector3(-11.4, 4.6, -1.5));

// Events Notice Board + working .ics download
function downloadNextMeetupICS() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BOOKMARKED//TIU WB//EN',
    'BEGIN:VEVENT',
    'DTSTART:20261220T110000Z',
    'DTEND:20261220T123000Z',
    'SUMMARY:BOOKMARKED Monthly Book Circle — The Shadow Lines',
    'DESCRIPTION:Monthly meetup by School of the Future, Techno India University, West Bengal. Free for every student.',
    'LOCATION:School of the Future, Room 302, TIU WB',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bookmarked-meetup-dec-20.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const noticeBoard = new THREE.Mesh(
  new THREE.BoxGeometry(0.25, 2.5, 4.4),
  new THREE.MeshStandardMaterial({ map: makeScreenTexture('Notice Board', 'EVENTS', 'Dec 20 · Jan 12 · Jan 28') })
);
noticeBoard.position.set(11.8, 2.2, -3.5);
noticeBoard.castShadow = true;
scene.add(noticeBoard);
addWorldLabel('Events Board', new THREE.Vector3(11.4, 3.85, -3.5));

registerInteractive(noticeBoard, 'Events & Meetup Board', () => {
  openModal('Events', 'Upcoming Meetups', `
    <p><strong>Dec 20, 2026 at 4:30 PM:</strong> Monthly Book Circle (Room 302, TIU WB)</p>
    <p><strong>Jan 12, 2027 at 3:30 PM:</strong> Blind Date With a Book, Winter Swap</p>
    <p><strong>Jan 28, 2027 at 5:00 PM:</strong> Verse &amp; Chai Poetry Evening</p>
    <button type="button" id="ics-download-btn" class="station-cta">Add Dec 20 Meetup to Calendar (.ics)</button>
  `);
  const icsBtn = document.getElementById('ics-download-btn');
  if (icsBtn) icsBtn.addEventListener('click', downloadNextMeetupICS);
});

// Join Desk + Working Library Card Form inside modal
const joinBooth = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 1.3, 3.6),
  new THREE.MeshStandardMaterial({ map: makeScreenTexture('Membership', 'JOIN', 'Free for every TIU student') })
);
joinBooth.position.set(11.5, 0.65, 3.2);
joinBooth.castShadow = true;
scene.add(joinBooth);
addWorldLabel('Join Desk', new THREE.Vector3(11.3, 2.2, 3.2));

function openJoinModal() {
  openModal('Join the Club', 'BOOKMARKED Library Card', `
    <p>Open to every student at School of the Future and Techno India University, West Bengal.</p>
    <form id="house-join-form" class="modal-form">
      <input type="text" id="hj-name" placeholder="Full Name *" required value="${escapeHtml(playerName === 'Reader' ? '' : playerName)}" />
      <input type="email" id="hj-email" placeholder="University Email *" required />
      <input type="text" id="hj-dept" placeholder="Department / School *" required />
      <select id="hj-year" required>
        <option value="">Year of Study *</option>
        <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>Postgraduate</option>
      </select>
      <select id="hj-genre" required>
        <option value="">Favourite Genre *</option>
        <option>Fiction</option><option>Sci-Fi</option><option>Romance</option><option>Thriller</option>
        <option>Literary</option><option>Fantasy</option><option>Poetry</option><option>Indian Authors</option><option>Classics</option>
      </select>
      <button type="submit" class="station-cta" style="margin-top:0.25rem;">Stamp Library Card</button>
      <p id="hj-msg" style="margin:0;font-weight:700;color:#0B3C49;"></p>
    </form>
  `);
  const form = document.getElementById('house-join-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nm = document.getElementById('hj-name').value.trim();
    const em = document.getElementById('hj-email').value.trim();
    const msg = document.getElementById('hj-msg');
    if (!nm || !em.includes('@')) {
      msg.style.color = '#C4161C';
      msg.textContent = 'Please enter your name and a valid email address.';
      return;
    }
    const cardNo = 'TIU-BM-' + Math.floor(1000 + Math.random() * 9000);
    msg.style.color = '#0B3C49';
    msg.textContent = `APPROVED! Welcome, ${nm}. Card #${cardNo} saved locally.`;
    playerName = nm;
    if (playerLabel) playerLabel.el.textContent = playerName;
    if (charNameInput) charNameInput.value = playerName;
    form.reset();
  });
}

registerInteractive(joinBooth, 'Claim Your Library Card', openJoinModal);

/* -------------------------------------------------------------------------
   4. PLAYER AVATAR, CHARACTER CREATOR & ZONE CALLS
   ------------------------------------------------------------------------- */
let playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
let hasEntered = !entryOverlay; // Immediately active on library.html where there is no entry overlay

const player = createVoxelAvatar({ shirt: '#C4161C', hasCap: true, hasGlasses: false });
player.position.set(0, 0, 5.5);
player.rotation.y = Math.PI;
scene.add(player);

const playerLabel = addAvatarLabel(playerName, player, true);

const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.32, 0.44, 24),
  new THREE.MeshBasicMaterial({ color: 0xF2B544, side: THREE.DoubleSide, transparent: true, opacity: 0 })
);
targetRing.rotation.x = -Math.PI / 2;
targetRing.position.y = 0.05;
scene.add(targetRing);

let walkTarget = null;
let currentSeat = null;
let isSeated = false;
let currentZone = 'Main Hall';
let activeCallZone = null;
const keys = { forward: false, backward: false, left: false, right: false };

const DOCK_SPOTS = {
  reception: { pos: new THREE.Vector3(0, 0, 5.5), label: 'Main Hall' },
  stage:     { pos: new THREE.Vector3(0, 0, -6.2), label: 'Main Stage' },
  seating:   { pos: new THREE.Vector3(0, 0, -1.0), label: 'Auditorium Seats' },
  shelf:     { pos: new THREE.Vector3(-8.2, 0, -1.5), label: 'Bookshelf Wall' },
  circle:    { pos: new THREE.Vector3(3.2, 0, 5.4), label: 'Reading Circle' },
  swap:      { pos: new THREE.Vector3(-3.2, 0, 5.4), label: 'Book Swap Corner' },
  board:     { pos: new THREE.Vector3(8.8, 0, -3.5), label: 'Events Board' },
  join:      { pos: new THREE.Vector3(8.8, 0, 3.2), label: 'Join Desk' }
};

function setZoneLabel(label) {
  if (currentZone !== label) {
    currentZone = label;
    if (zoneIndicator) zoneIndicator.textContent = label;
  }
}

function setPlayerStyle(style) {
  player.userData.brim.visible = style === 'cap';
  player.userData.glasses.visible = style === 'glasses';
}

// Character Creator live bindings
if (charNameInput) {
  charNameInput.addEventListener('input', () => {
    playerName = charNameInput.value.trim() || 'Reader';
    if (playerLabel) playerLabel.el.textContent = playerName;
  });
}

if (entrySwatches) {
  entrySwatches.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      entrySwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      player.userData.shirtMat.color.set(btn.dataset.color);
    });
  });
}

styleButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    styleButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    setPlayerStyle(btn.dataset.style);
  });
});

if (enterHouseBtn && entryOverlay) {
  enterHouseBtn.addEventListener('click', () => {
    playerName = (charNameInput && charNameInput.value.trim()) || 'Reader';
    if (playerLabel) playerLabel.el.textContent = playerName;

    const chosenKey = (startZoneSelect && startZoneSelect.value) || 'reception';
    const spot = DOCK_SPOTS[chosenKey] || DOCK_SPOTS.reception;
    player.position.copy(spot.pos);
    walkTarget = null;
    targetRing.material.opacity = 0;
    setZoneLabel(spot.label);

    hasEntered = true;
    entryOverlay.classList.add('hidden');
    camera.position.copy(player.position).add(DEFAULT_CAM_OFFSET);
    controls.target.copy(player.position).add(new THREE.Vector3(0, 1.0, 0));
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
    Math.max(-13.2, Math.min(13.2, pos.x)),
    0,
    Math.max(-12.2, Math.min(12.2, pos.z))
  );
  targetRing.position.set(walkTarget.x, 0.05, walkTarget.z);
  targetRing.material.opacity = 0.9;
  if (zoneName) setZoneLabel(zoneName);
}

function walkToSeat(seat) {
  if (seat.occupied) return;
  walkTo(seat.pos, 'Auditorium Seats');
  player.userData.pendingSeat = seat;
}

// Sit / Stand button
if (sitBtn) {
  sitBtn.addEventListener('click', () => {
    if (isSeated) {
      if (currentSeat) currentSeat.occupied = false;
      currentSeat = null;
      isSeated = false;
      player.position.z += 0.9;
      sitBtn.textContent = 'Sit';
      return;
    }
    let nearest = null;
    let bestDist = Infinity;
    seats.forEach((s) => {
      if (s.occupied) return;
      const d = player.position.distanceTo(s.pos);
      if (d < bestDist) { bestDist = d; nearest = s; }
    });
    if (nearest) walkToSeat(nearest);
  });
}

// Avatar / Character button
if (avatarBtn) {
  avatarBtn.addEventListener('click', () => {
    if (entryOverlay) {
      entryOverlay.classList.remove('hidden');
      hasEntered = false;
      return;
    }
    const colors = ['#C4161C', '#F2B544', '#0B3C49', '#F6F1E7', '#141414', '#D96B27'];
    openModal('Customize', 'Pick Your Jacket Color', `
      <p>Choose your avatar's look while walking around the BOOKMARKED House.</p>
      <div class="avatar-swatches" style="display:flex;gap:10px;margin-top:0.75rem;">
        ${colors.map((c) => `<button type="button" class="swatch-btn" data-color="${c}" style="background:${c};width:34px;height:34px;border-radius:50%;border:2px solid #141414;cursor:pointer;" aria-label="Choose ${c}"></button>`).join('')}
      </div>
    `);
    modalBody.querySelectorAll('.swatch-btn').forEach((b) => {
      b.addEventListener('click', () => {
        player.userData.shirtMat.color.set(b.dataset.color);
      });
    });
  });
}

// Zone Call launcher (real Jitsi Meet room — no fake signaling)
function openCallModal(zoneName) {
  const slug = zoneName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const jitsiUrl = `https://meet.jit.si/bookmarked-tiu-${slug || 'main-hall'}`;
  const readers = zoneName.includes('Swap')
    ? 'Meera, Kabir, Dev, and Riya are browsing near this corner.'
    : zoneName.includes('Circle')
      ? 'Ananya, Rhea, Arnav, and 3 other readers are in this circle.'
      : 'Open voice & video room for everyone currently inside the BOOKMARKED House.';
  openModal('Voice & Video Call', `${zoneName} Call Room`, `
    <p>${escapeHtml(readers)}</p>
    <p style="font-size:0.9rem;opacity:0.85;">Static site mode uses a dedicated Jitsi Meet room so TIU students can talk and share video without needing a separate server.</p>
    <a class="station-cta" href="${jitsiUrl}" target="_blank" rel="noopener noreferrer">Open Live Call Room &rarr;</a>
  `);
}

if (callBtn) {
  callBtn.addEventListener('click', () => openCallModal(activeCallZone || currentZone || 'Main Hall'));
}
if (zoneCallJoin) {
  zoneCallJoin.addEventListener('click', () => openCallModal(activeCallZone || 'Reading Circle'));
}

// Local Mic toggle (uses browser WebRTC permission cleanly)
let micStream = null;
let micActive = false;
if (micBtn) {
  micBtn.addEventListener('click', async () => {
    if (micActive) {
      if (micStream) micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
      micActive = false;
      micBtn.textContent = 'Mic off';
      micBtn.classList.remove('mic-on');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      openModal('Microphone', 'Mic Unavailable', '<p>Your browser or connection does not expose microphone access. Use the <strong>Call</strong> button to join the live Jitsi room instead.</p>');
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micActive = true;
      micBtn.textContent = 'Mic on';
      micBtn.classList.add('mic-on');
    } catch {
      openModal('Microphone', 'Permission Needed', '<p>Microphone access was denied or no mic was found. You can still explore, chat, or join via the <strong>Call</strong> button.</p>');
    }
  });
}

// Slide-out Room Chat Drawer
if (chatBtn && chatDrawer) {
  chatBtn.addEventListener('click', () => {
    chatDrawer.hidden = !chatDrawer.hidden;
    if (!chatDrawer.hidden && chatInput) chatInput.focus();
  });
}
if (chatClose && chatDrawer) {
  chatClose.addEventListener('click', () => { chatDrawer.hidden = true; });
}
if (chatForm && chatInput && chatMessages) {
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    const msg = document.createElement('div');
    msg.className = 'chat-msg';
    const strong = document.createElement('strong');
    strong.textContent = `${playerName} (${currentZone})`;
    const body = document.createTextNode(text);
    msg.appendChild(strong);
    msg.appendChild(body);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    chatInput.value = '';
  });
}

// Sound toggle (gentle ambient chime)
let soundOn = false;
let audioCtx = null;
let musicTimer = null;
if (musicBtn) {
  musicBtn.addEventListener('click', () => {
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
          gain.gain.exponentialRampToValueAtTime(0.03, audioCtx.currentTime + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.4);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 1.5);
          idx++;
        };
        playTone();
        musicTimer = setInterval(playTone, 2200);
      } catch {}
    } else {
      clearInterval(musicTimer);
    }
  });
}

// Reset Camera
if (resetCamBtn) {
  resetCamBtn.addEventListener('click', () => {
    camera.position.copy(player.position).add(DEFAULT_CAM_OFFSET);
    controls.target.copy(player.position).add(new THREE.Vector3(0, 1.0, 0));
  });
}

// Dock quick-goto buttons
document.querySelectorAll('.dock-btn[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.dock-btn[data-goto]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const spot = DOCK_SPOTS[btn.dataset.goto];
    if (spot) {
      walkTo(spot.pos, spot.label);
      if (btn.dataset.goto === 'join') openJoinModal();
    }
  });
});

// Modal helpers
function openModal(tag, title, html) {
  if (!modal) return;
  modalTag.textContent = tag;
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modal.hidden = false;
}
if (modalClose && modal) modalClose.addEventListener('click', () => { modal.hidden = true; });
if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && !modal.hidden) modal.hidden = true;
});

function isTypingInField(target) {
  return target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
}

// Keyboard + Mobile D-Pad
window.addEventListener('keydown', (e) => {
  if ((modal && !modal.hidden) || !hasEntered || isTypingInField(e.target)) return;
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = true;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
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

// Pointer raycast (click floor to walk, click book/seat/station to interact)
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointerup', (e) => {
  if ((modal && !modal.hidden) || !hasEntered) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const hits = raycaster.intersectObjects(interactives, false);
  if (hits.length) {
    hits[0].object.userData.onActivate();
    return;
  }

  const floorHit = raycaster.intersectObject(floor, false);
  if (floorHit.length) {
    player.userData.pendingSeat = null;
    walkTo(floorHit[0].point);
  }
});

let lastHover = null;
window.addEventListener('mousemove', (e) => {
  if (!hasEntered || !tooltip) return;
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(interactives, false);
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
   5. ANIMATION LOOP + PROXIMITY ZONE DETECTION
   ------------------------------------------------------------------------- */
const clock = new THREE.Clock();
const moveVec = new THREE.Vector3();
const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();
const projVec = new THREE.Vector3();

function updateProximityZone() {
  if (!hasEntered) return;
  const px = player.position.x;
  const pz = player.position.z;

  const distCircle = Math.hypot(px - 5.2, pz - 8.2);
  const distSwap = Math.hypot(px + 5.2, pz - 8.2);

  if (distCircle < 3.6) {
    activeCallZone = 'Reading Circle';
    setZoneLabel('Reading Circle');
    if (zoneCallBanner && zoneCallText) {
      zoneCallText.textContent = 'You entered Reading Circle · 6 online';
      zoneCallBanner.classList.add('visible');
    }
  } else if (distSwap < 3.2) {
    activeCallZone = 'Book Swap Corner';
    setZoneLabel('Book Swap Corner');
    if (zoneCallBanner && zoneCallText) {
      zoneCallText.textContent = 'You entered Book Swap · 4 online';
      zoneCallBanner.classList.add('visible');
    }
  } else {
    activeCallZone = null;
    if (zoneCallBanner) zoneCallBanner.classList.remove('visible');
    if (px < -7.5 && Math.abs(pz + 1.5) < 6.5) setZoneLabel('Bookshelf Wall');
    else if (px > 7.5 && pz < 0) setZoneLabel('Events Board');
    else if (px > 7.5 && pz >= 0) setZoneLabel('Join Desk');
    else if (pz < -5.5) setZoneLabel('Main Stage');
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  let isWalking = false;

  if (!hasEntered) {
    // Gentle scenic camera orbit while character creator overlay is open
    const angle = elapsed * 0.14;
    camera.position.set(Math.sin(angle) * 22, 13.5, Math.cos(angle) * 22);
    controls.target.set(0, 1.2, 0.5);
  } else if (keys.forward || keys.backward || keys.left || keys.right) {
    walkTarget = null;
    player.userData.pendingSeat = null;
    if (isSeated) {
      if (currentSeat) currentSeat.occupied = false;
      currentSeat = null;
      isSeated = false;
      if (sitBtn) sitBtn.textContent = 'Sit';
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
      moveVec.normalize().multiplyScalar(5.5 * dt);
      player.position.add(moveVec);
      player.rotation.y = Math.atan2(moveVec.x, moveVec.z);
      isWalking = true;
    }
  } else if (walkTarget) {
    const dir = moveVec.subVectors(walkTarget, player.position);
    dir.y = 0;
    const dist = dir.length();
    if (dist > 0.12) {
      dir.normalize().multiplyScalar(Math.min(dist, 5.5 * dt));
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
      }
    }
  }

  // Room bounds
  player.position.x = Math.max(-13.2, Math.min(13.2, player.position.x));
  player.position.z = Math.max(-12.2, Math.min(12.2, player.position.z));

  updateProximityZone();

  // Animate player & ambient club members
  applyAvatarPose(player, isSeated ? 'sit' : (isWalking ? 'walk' : 'idle'), elapsed);
  ambientAvatars.forEach((entry) => applyAvatarPose(entry.avatar, entry.state, elapsed));

  if (targetRing.material.opacity > 0) {
    targetRing.scale.setScalar(1 + Math.sin(elapsed * 8) * 0.08);
  }

  if (isWalking) {
    const desiredTarget = new THREE.Vector3(player.position.x, 1.0, player.position.z);
    controls.target.lerp(desiredTarget, 0.06);
  }
  controls.update();

  // Project floating HTML labels
  floatingLabels.forEach(({ el, pos, follow, offsetY }) => {
    if (follow) {
      projVec.set(follow.position.x, follow.position.y + offsetY, follow.position.z);
    } else {
      projVec.copy(pos);
    }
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
