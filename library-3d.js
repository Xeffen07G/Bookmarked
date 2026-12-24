/* =========================================================================
   BOOKMARKED — Walkable 3D Virtual Library (Three.js 0.160.0)
   Walk with WASD / Arrows or Mobile D-Pad, drag to look, click stations/books.
   ========================================================================= */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const BOOKS = (window.BOOKMARKED_DATA && window.BOOKMARKED_DATA.books) || [];

const canvas = document.getElementById('world-canvas');
const crosshair = document.getElementById('hud-crosshair');
const promptEl = document.getElementById('hud-prompt');
const modal = document.getElementById('station-modal');
const modalTag = document.getElementById('station-tag');
const modalTitle = document.getElementById('station-title');
const modalBody = document.getElementById('station-body');
const modalClose = document.getElementById('station-close');

/* -------------------------------------------------------------------------
   1. RENDERER, SCENE, CAMERA & LIGHTING
   ------------------------------------------------------------------------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0B3C49);
scene.fog = new THREE.Fog(0x0B3C49, 14, 28);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 45);
camera.position.set(0, 1.65, 6.2);

const hemiLight = new THREE.HemisphereLight(0xFFF6E8, 0x0B3C49, 0.85);
scene.add(hemiLight);

const mainLight = new THREE.DirectionalLight(0xFFF2DC, 1.6);
mainLight.position.set(4, 7, 5);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(1024, 1024);
mainLight.shadow.camera.near = 1;
mainLight.shadow.camera.far = 22;
mainLight.shadow.camera.left = -9;
mainLight.shadow.camera.right = 9;
mainLight.shadow.camera.top = 9;
mainLight.shadow.camera.bottom = -9;
scene.add(mainLight);

const deskLampLight = new THREE.PointLight(0xF2B544, 2.2, 8);
deskLampLight.position.set(0, 2.0, 0);
scene.add(deskLampLight);

/* -------------------------------------------------------------------------
   2. PROCEDURAL LIBRARY ROOM
   ------------------------------------------------------------------------- */
function makeSignTexture(title, subtitle, bg = '#C4161C', fg = '#F6F1E7', accent = '#F2B544') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 224);
  ctx.fillStyle = accent;
  ctx.font = '700 22px "Source Sans 3", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(subtitle, 256, 86);
  ctx.fillStyle = fg;
  ctx.font = '700 48px "Libre Baskerville", Georgia, serif';
  ctx.fillText(title, 256, 158);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Floor + Grid + Crimson Rug
const floorGeo = new THREE.PlaneGeometry(18, 18);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x1E1B18, roughness: 0.85 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(18, 18, 0x333333, 0x262320);
grid.position.y = 0.004;
scene.add(grid);

const rug = new THREE.Mesh(
  new THREE.BoxGeometry(6.5, 0.02, 5.0),
  new THREE.MeshStandardMaterial({ color: 0xC4161C, roughness: 0.9 })
);
rug.position.set(0, 0.01, 0);
rug.receiveShadow = true;
scene.add(rug);

// Walls (Cream upper + Teal wainscoting)
const wallMat = new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.92 });
const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x0B3C49, roughness: 0.85 });
const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.75 });
const marigoldMat = new THREE.MeshStandardMaterial({ color: 0xF2B544, roughness: 0.5, metalness: 0.25 });

function addWall(x, z, rotY) {
  const g = new THREE.Group();
  const upper = new THREE.Mesh(new THREE.BoxGeometry(18, 4.4, 0.25), wallMat);
  upper.position.y = 2.2;
  upper.receiveShadow = true;
  const lower = new THREE.Mesh(new THREE.BoxGeometry(18, 1.15, 0.29), wainscotMat);
  lower.position.y = 0.575;
  lower.receiveShadow = true;
  g.add(upper, lower);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  scene.add(g);
}

addWall(0, -8.8, 0);
addWall(0, 8.8, Math.PI);
addWall(-8.8, 0, Math.PI / 2);
addWall(8.8, 0, -Math.PI / 2);

/* -------------------------------------------------------------------------
   3. INTERACTIVE STATIONS
   ------------------------------------------------------------------------- */
const interactives = [];

function registerInteractive(mesh, label, onActivate) {
  mesh.userData.interactiveLabel = label;
  mesh.userData.onActivate = onActivate;
  interactives.push(mesh);
}

// A) Reception Easel (near entrance)
const easelGroup = new THREE.Group();
easelGroup.position.set(-3.4, 0, 3.8);
easelGroup.rotation.y = 0.5;
const easelStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), darkWoodMat);
easelStand.position.y = 0.95;
const easelBoard = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 1.1, 0.08),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('BOOKMARKED', 'SCHOOL OF THE FUTURE · TIU WB') })
);
easelBoard.position.set(0, 1.65, 0.08);
easelBoard.castShadow = true;
easelGroup.add(easelStand, easelBoard);
scene.add(easelGroup);

registerInteractive(easelBoard, 'Reception Easel (Click to read)', () => {
  openModal('Reception', 'BOOKMARKED', `
    <p><strong>Different Readers. Shared Stories.</strong></p>
    <p>Welcome to the 3D virtual library of School of the Future, Techno India University, West Bengal.</p>
    <p>Good Books. Better People. Brighter Conversations.</p>
    <a class="station-cta" href="index.html">Open Full Website</a>
  `);
});

// B) Central Reading Desk (Currently Reading)
const deskGroup = new THREE.Group();
deskGroup.position.set(0, 0, 0);
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.5), darkWoodMat);
tableTop.position.y = 0.85;
tableTop.castShadow = true;
tableTop.receiveShadow = true;
deskGroup.add(tableTop);

[[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]].forEach(([lx, lz]) => {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), darkWoodMat);
  leg.position.set(lx, 0.425, lz);
  leg.castShadow = true;
  deskGroup.add(leg);
});

// Open book on the desk
const deskBook = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.06, 0.46),
  new THREE.MeshStandardMaterial({ color: 0xF6F1E7, roughness: 0.85 })
);
deskBook.position.set(-0.2, 0.94, 0.15);
deskBook.castShadow = true;
deskGroup.add(deskBook);

const deskRibbon = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 0.07, 0.56),
  new THREE.MeshStandardMaterial({ color: 0xC4161C })
);
deskRibbon.position.set(-0.08, 0.945, 0.18);
deskGroup.add(deskRibbon);

// Brass/Marigold Lamp
const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.55, 12), marigoldMat);
lampStem.position.set(0.75, 1.18, -0.3);
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 16, 1, true), marigoldMat);
lampShade.position.set(0.75, 1.48, -0.3);
deskGroup.add(lampStem, lampShade);
scene.add(deskGroup);

registerInteractive(deskBook, 'Reading Desk: The Shadow Lines', () => {
  openModal('Currently Reading', 'The Shadow Lines by Amitav Ghosh', `
    <p><strong>Progress:</strong> 68% (Part II: Going Away, Page 174 of 256)</p>
    <p><strong>Next Discussion:</strong> Dec 20, 2026 at 4:30 PM, Room 302, TIU WB</p>
    <p>Spanning Calcutta, Dhaka, and London, Ghosh asks what borders mean when memory refuses to stay inside lines on a map.</p>
    <a class="station-cta" href="index.html#currently-reading">View Discussion Questions</a>
  `);
});

// C) 3D Bookshelf Wall (Back Wall z = -8.2) with 32 real books from data.js
const shelfGroup = new THREE.Group();
shelfGroup.position.set(0, 0, -8.2);
const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.4, 0.45), darkWoodMat);
shelfBack.position.set(0, 1.7, -0.15);
shelfBack.castShadow = true;
shelfGroup.add(shelfBack);

// 2 shelf planks
[0.85, 2.05].forEach((py) => {
  const plank = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.08, 0.55), marigoldMat);
  plank.position.set(0, py, 0.08);
  shelfGroup.add(plank);
});

const perRow = Math.ceil(BOOKS.length / 2);
BOOKS.forEach((book, i) => {
  const row = i < perRow ? 0 : 1;
  const col = row === 0 ? i : i - perRow;
  const baseY = row === 0 ? 0.9 : 2.1;
  const h = Math.max(0.55, Math.min(0.85, (book.height || 195) / 260));
  const w = Math.max(0.18, Math.min(0.28, (book.width || 38) / 160));

  const spineMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.36),
    new THREE.MeshStandardMaterial({ color: book.spineColor || '#C4161C', roughness: 0.72 })
  );
  const startX = -((perRow - 1) * 0.56) / 2;
  spineMesh.position.set(startX + col * 0.56, baseY + h / 2, 0.14);
  spineMesh.castShadow = true;
  spineMesh.userData.baseZ = 0.14;
  shelfGroup.add(spineMesh);

  registerInteractive(spineMesh, `Book: ${book.title}`, () => {
    openModal(book.genre, book.title, `
      <p><strong>Author:</strong> ${book.author} &nbsp;|&nbsp; <strong>Rating:</strong> ${book.rating} / 5</p>
      <p>“${book.review}”</p>
      <p><strong>Recommended by:</strong> ${book.recommendedBy}</p>
      <a class="station-cta" href="index.html#shelves">View on Main Shelf</a>
    `);
  });
});
scene.add(shelfGroup);

// D) Notice Board (Right Wall x = 8.4)
const boardMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.14, 1.8, 3.2),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('EVENTS', 'THE NOTICE BOARD', '#0B3C49', '#F6F1E7', '#F2B544') })
);
boardMesh.position.set(8.5, 1.9, -1.2);
scene.add(boardMesh);

registerInteractive(boardMesh, 'Notice Board: Upcoming Meetups', () => {
  openModal('Events', 'Meetups & Gatherings', `
    <p><strong>Dec 20, 2026 at 4:30 PM:</strong> Monthly Book Circle (Room 302, TIU WB)</p>
    <p><strong>Jan 12, 2027 at 3:30 PM:</strong> Blind Date With a Book, Winter Swap (TIU Courtyard)</p>
    <p><strong>Jan 28, 2027 at 5:00 PM:</strong> Verse & Chai Open-Mic Poetry Evening</p>
    <a class="station-cta" href="index.html#events">Add to Calendar on Site</a>
  `);
});

// E) Join Counter (Left Wall x = -8.2)
const joinDesk = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 1.1, 2.8),
  new THREE.MeshStandardMaterial({ map: makeSignTexture('JOIN CLUB', 'CLAIM YOUR LIBRARY CARD', '#C4161C', '#F6F1E7', '#F2B544') })
);
joinDesk.position.set(-8.0, 0.55, -1.2);
joinDesk.castShadow = true;
scene.add(joinDesk);

registerInteractive(joinDesk, 'Join Counter: Claim Library Card', () => {
  openModal('Membership', 'Claim Your Library Card', `
    <p>Open to all students of School of the Future and Techno India University, West Bengal.</p>
    <p>Free for every student. Bring a book, or just your curiosity.</p>
    <a class="station-cta" href="index.html#join">Fill Out Library Card</a>
  `);
});

/* -------------------------------------------------------------------------
   4. MODAL HELPERS
   ------------------------------------------------------------------------- */
function openModal(tag, title, html) {
  modalTag.textContent = tag;
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modal.hidden = false;
}

modalClose.addEventListener('click', () => { modal.hidden = true; });
modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) modal.hidden = true;
});

/* -------------------------------------------------------------------------
   5. WALKING, DRAG-TO-LOOK, TELEPORT & RAYCASTING
   ------------------------------------------------------------------------- */
let yaw = 0;
let pitch = -0.04;
let isDragging = false;
let dragMoved = false;
let lastX = 0;
let lastY = 0;
let teleportTarget = null;

const keys = { forward: false, backward: false, left: false, right: false };

const TELEPORTS = {
  reception: { pos: new THREE.Vector3(-1.2, 1.65, 5.6), yaw: 0.42 },
  shelf:     { pos: new THREE.Vector3(0, 1.65, -4.4), yaw: 0 },
  desk:      { pos: new THREE.Vector3(0, 1.65, 2.4), yaw: 0 },
  board:     { pos: new THREE.Vector3(4.8, 1.65, -1.2), yaw: -Math.PI / 2 },
  join:      { pos: new THREE.Vector3(-4.6, 1.65, -1.2), yaw: Math.PI / 2 }
};

document.querySelectorAll('.tp-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tp-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const t = TELEPORTS[btn.dataset.tp];
    if (t) teleportTarget = { pos: t.pos.clone(), yaw: t.yaw };
  });
});

// Keyboard
window.addEventListener('keydown', (e) => {
  if (!modal.hidden) return;
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = true;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
  if (e.code === 'KeyE' && hoveredMesh) hoveredMesh.userData.onActivate();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = false;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = false;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = false;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = false;
});

// Mobile D-pad
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.move;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[dir] = true; });
  btn.addEventListener('pointerup', () => { keys[dir] = false; });
  btn.addEventListener('pointerleave', () => { keys[dir] = false; });
});

// Drag to look around (mouse & touch)
canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragMoved = false;
  lastX = e.clientX;
  lastY = e.clientY;
  canvas.classList.add('looking');
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
  lastX = e.clientX;
  lastY = e.clientY;
  teleportTarget = null;
  yaw -= dx * 0.004;
  pitch = Math.max(-0.55, Math.min(0.55, pitch - dy * 0.0035));
});

window.addEventListener('pointerup', (e) => {
  if (isDragging && !dragMoved && modal.hidden) {
    // Raycast from click position
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactives, false);
    if (hits.length) hits[0].object.userData.onActivate();
  }
  isDragging = false;
  canvas.classList.remove('looking');
});

// Raycasting hover from center crosshair or pointer
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2(0, 0);
let hoveredMesh = null;

window.addEventListener('mousemove', (e) => {
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
}, { passive: true });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* -------------------------------------------------------------------------
   6. ANIMATION LOOP
   ------------------------------------------------------------------------- */
const clock = new THREE.Clock();
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // Teleport glide
  if (teleportTarget) {
    camera.position.lerp(teleportTarget.pos, 0.08);
    yaw += (teleportTarget.yaw - yaw) * 0.08;
    if (camera.position.distanceTo(teleportTarget.pos) < 0.05) teleportTarget = null;
  }

  // Movement
  const speed = 4.2 * dt;
  forwardVec.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  rightVec.set(Math.cos(yaw), 0, -Math.sin(yaw));

  if (keys.forward) { teleportTarget = null; camera.position.addScaledVector(forwardVec, speed); }
  if (keys.backward) { teleportTarget = null; camera.position.addScaledVector(forwardVec, -speed); }
  if (keys.left) { teleportTarget = null; camera.position.addScaledVector(rightVec, -speed); }
  if (keys.right) { teleportTarget = null; camera.position.addScaledVector(rightVec, speed); }

  // Room collision bounds
  camera.position.x = Math.max(-7.5, Math.min(7.5, camera.position.x));
  camera.position.z = Math.max(-7.2, Math.min(7.5, camera.position.z));

  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  // Hover raycast
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(interactives, false);
  const nextHover = hits.length ? hits[0].object : null;

  if (hoveredMesh && hoveredMesh !== nextHover && hoveredMesh.userData.baseZ !== undefined) {
    hoveredMesh.position.z = hoveredMesh.userData.baseZ;
  }
  hoveredMesh = nextHover;
  if (hoveredMesh) {
    if (hoveredMesh.userData.baseZ !== undefined) hoveredMesh.position.z = 0.28;
    crosshair.classList.add('active');
    promptEl.textContent = hoveredMesh.userData.interactiveLabel;
    promptEl.classList.add('visible');
    canvas.style.cursor = 'pointer';
  } else {
    crosshair.classList.remove('active');
    promptEl.classList.remove('visible');
    canvas.style.cursor = isDragging ? 'grabbing' : 'grab';
  }

  renderer.render(scene, camera);
}

animate();
