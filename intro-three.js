/* =========================================================================
   BOOKMARKED — Three.js Cinematic 3D Book Intro (Pinned Three.js 0.160.0)
   Edit INTRO_CONFIG below to customize title, tagline, colours, or timings.
   ========================================================================= */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const INTRO_CONFIG = {
  coverTitle: 'BOOKMARKED',
  tagline: 'DIFFERENT READERS. SHARED STORIES.',
  kicker: 'SCHOOL OF THE FUTURE · TIU WB',
  colors: {
    cream: '#F6F1E7',
    crimson: '#9E1116',
    crimsonBright: '#C4161C',
    gold: '#E7B94B',
    ink: '#141414',
    paper: '#F6F1E7',
    paperShade: '#E6DEC8'
  },
  timings: {
    autoOpenDelay: 2.5,       // Seconds before auto-continuing if untouched
    fadeInDuration: 1.5,      // Step 1: 0.0s - 1.5s (Black-to-cream fade)
    dollyDuration: 1.5,       // Step 2: 1.5s - 3.0s (Book comes forward)
    thumbThroughDuration: 2.0,// Step 3: 3.0s - 5.0s (60/30 pages riffle)
    openBookDuration: 1.5,    // Step 4: 5.0s - 6.5s (Full 3D cover open)
    ribbonSettleDuration: 1.0,// Step 5: 6.5s - 7.5s (Ribbon lowers & sways)
    portalRevealDuration: 2.0 // Step 6: 7.5s - 9.5s (Ribbon expands into hero)
  }
};

function isWebGLAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------
   Procedural Textures (Cloth Weave, Cover Foil, Settled Page)
   ------------------------------------------------------------------------- */
function createClothBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const weave = ((x + y) % 4 === 0) ? 22 : -18;
      const noise = (Math.random() - 0.5) * 14;
      const v = Math.max(0, Math.min(255, 128 + weave + noise));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 5);
  return tex;
}

function createCoverTextures() {
  const w = 1024;
  const h = 1440;

  // Color map
  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const ctx = colCanvas.getContext('2d');

  ctx.fillStyle = INTRO_CONFIG.colors.crimson;
  ctx.fillRect(0, 0, w, h);

  // Subtle cloth grain
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  // Thin gold border
  ctx.strokeStyle = INTRO_CONFIG.colors.gold;
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 56, w - 112, h - 112);

  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, w - 144, h - 144);

  // Kicker
  ctx.fillStyle = INTRO_CONFIG.colors.gold;
  ctx.textAlign = 'center';
  ctx.font = '700 24px Inter, sans-serif';
  ctx.fillText(INTRO_CONFIG.kicker, w / 2, 165);

  // Gold-foil embossed title
  ctx.font = '900 112px "Playfair Display", Georgia, serif';
  ctx.fillText(INTRO_CONFIG.coverTitle, w / 2, h * 0.41);

  // Small bookmark emblem
  ctx.beginPath();
  ctx.moveTo(w / 2 - 42, h * 0.5);
  ctx.lineTo(w / 2 + 42, h * 0.5);
  ctx.lineTo(w / 2 + 42, h * 0.5 + 128);
  ctx.lineTo(w / 2, h * 0.5 + 96);
  ctx.lineTo(w / 2 - 42, h * 0.5 + 128);
  ctx.closePath();
  ctx.lineWidth = 6;
  ctx.stroke();

  // Tagline near bottom
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText(INTRO_CONFIG.tagline, w / 2, h - 140);

  // Roughness / Metalness mask (foil = shiny, cloth = matte)
  const metCanvas = document.createElement('canvas');
  metCanvas.width = w;
  metCanvas.height = h;
  const mctx = metCanvas.getContext('2d');
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, w, h);
  mctx.strokeStyle = '#FFFFFF';
  mctx.fillStyle = '#FFFFFF';
  mctx.lineWidth = 8;
  mctx.strokeRect(56, 56, w - 112, h - 112);
  mctx.textAlign = 'center';
  mctx.font = '700 24px Inter, sans-serif';
  mctx.fillText(INTRO_CONFIG.kicker, w / 2, 165);
  mctx.font = '900 112px "Playfair Display", Georgia, serif';
  mctx.fillText(INTRO_CONFIG.coverTitle, w / 2, h * 0.41);
  mctx.font = '700 26px Inter, sans-serif';
  mctx.fillText(INTRO_CONFIG.tagline, w / 2, h - 140);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const metalnessMap = new THREE.CanvasTexture(metCanvas);
  return { map, metalnessMap };
}

function createSettledPageTexture() {
  const w = 1024;
  const h = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = INTRO_CONFIG.colors.paper;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper grain & spine gutter shadow
  const grad = ctx.createLinearGradient(0, 0, 140, 0);
  grad.addColorStop(0, 'rgba(20,20,20,0.12)');
  grad.addColorStop(1, 'rgba(20,20,20,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 140, h);

  ctx.strokeStyle = 'rgba(20,20,20,0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(70, 70, w - 140, h - 140);

  // Small ornament + serif tagline
  ctx.fillStyle = INTRO_CONFIG.colors.crimsonBright;
  ctx.textAlign = 'center';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText('CHAPTER I', w / 2, h * 0.36);

  ctx.fillStyle = INTRO_CONFIG.colors.ink;
  ctx.font = 'italic 700 46px "Playfair Display", Georgia, serif';
  ctx.fillText('Different Readers.', w / 2, h * 0.46);
  ctx.fillText('Shared Stories.', w / 2, h * 0.52);

  ctx.fillStyle = INTRO_CONFIG.colors.crimsonBright;
  ctx.fillRect(w / 2 - 48, h * 0.57, 96, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPageEdgeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = INTRO_CONFIG.colors.paper;
  ctx.fillRect(0, 0, 128, 512);
  for (let x = 0; x < 128; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? 'rgba(20,20,20,0.09)' : 'rgba(255,255,255,0.25)';
    ctx.fillRect(x, 0, 1, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------------------------------------------------------------
   Main Three.js Intro Controller
   ------------------------------------------------------------------------- */
function initThreeIntro() {
  const overlay = document.getElementById('intro-overlay');
  const canvas = document.getElementById('intro-canvas');
  const blackFade = document.getElementById('intro-black-fade');
  const promptEl = document.getElementById('intro-prompt');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');
  const header = document.getElementById('site-header');
  const mainEl = document.getElementById('main-content');

  if (!overlay || !canvas || !window.gsap) return false;
  if (!isWebGLAvailable()) return false;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const alreadySeen = sessionStorage.getItem('bookmarked_intro_seen') === 'true';

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Scene & Camera
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 40);
  const startCamZ = isMobile ? 9.2 : 7.6;
  const dollyCamZ = isMobile ? 6.6 : 5.0;
  camera.position.set(0, 0.35, startCamZ);
  camera.lookAt(0, 0, 0);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xFFF6E8, 0x3D2E28, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xFFF3E0, 2.1);
  keyLight.position.set(3.5, 5.5, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -3.5;
  keyLight.shadow.camera.right = 3.5;
  keyLight.shadow.camera.top = 3.5;
  keyLight.shadow.camera.bottom = -3.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xFFE0B2, 1.05);
  rimLight.position.set(-4.0, 2.5, -3.5);
  scene.add(rimLight);

  const pageSpillLight = new THREE.PointLight(0xFFF1D6, 0, 6);
  pageSpillLight.position.set(0.5, 0.8, 2.2);
  scene.add(pageSpillLight);

  // Invisible shadow-catcher ground plane
  const groundGeo = new THREE.PlaneGeometry(16, 16);
  const groundMat = new THREE.ShadowMaterial({ opacity: 0.22 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.78;
  ground.receiveShadow = true;
  scene.add(ground);

  // Build Procedural 3D Book
  const bookRoot = new THREE.Group();
  scene.add(bookRoot);

  const coverW = 2.08;
  const coverH = 2.96;
  const boardThick = 0.055;
  const pageW = 1.94;
  const pageH = 2.82;
  const pageCount = isMobile ? 30 : 60;
  const spineThickness = 0.36;

  const clothBump = createClothBumpTexture();
  const { map: coverMap, metalnessMap: coverMetalMap } = createCoverTextures();
  const settledPageMap = createSettledPageTexture();
  const pageEdgeMap = createPageEdgeTexture();

  const clothMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: coverMap,
    bumpMap: clothBump,
    bumpScale: 0.015,
    metalnessMap: coverMetalMap,
    metalness: 0.72,
    roughness: 0.58
  });

  const plainClothMat = new THREE.MeshStandardMaterial({
    color: INTRO_CONFIG.colors.crimson,
    bumpMap: clothBump,
    bumpScale: 0.015,
    roughness: 0.86,
    metalness: 0.08
  });

  const endpaperMat = new THREE.MeshStandardMaterial({
    color: INTRO_CONFIG.colors.paperShade,
    roughness: 0.9,
    metalness: 0.02
  });

  // Back Board (pivots around spine x = 0)
  const backBoardGeo = new THREE.BoxGeometry(coverW, coverH, boardThick);
  backBoardGeo.translate(coverW / 2, 0, -spineThickness / 2);
  const backBoard = new THREE.Mesh(backBoardGeo, plainClothMat);
  backBoard.castShadow = true;
  backBoard.receiveShadow = true;
  bookRoot.add(backBoard);

  // Page-block base slab (visible edge thickness)
  const blockGeo = new THREE.BoxGeometry(pageW, pageH, spineThickness * 0.78);
  blockGeo.translate(pageW / 2 + 0.02, 0, 0);
  const blockMat = new THREE.MeshStandardMaterial({
    map: pageEdgeMap,
    roughness: 0.88
  });
  const pageBlock = new THREE.Mesh(blockGeo, blockMat);
  pageBlock.castShadow = true;
  pageBlock.receiveShadow = true;
  bookRoot.add(pageBlock);

  // Rounded Spine + Gold Bands + Headbands
  const spineGeo = new THREE.CylinderGeometry(spineThickness / 2, spineThickness / 2, coverH, 20, 1, false, Math.PI / 2, Math.PI);
  const spineMesh = new THREE.Mesh(spineGeo, plainClothMat);
  spineMesh.castShadow = true;
  bookRoot.add(spineMesh);

  const bandMat = new THREE.MeshStandardMaterial({ color: INTRO_CONFIG.colors.gold, metalness: 0.85, roughness: 0.25 });
  [-1.12, -0.82, 0.82, 1.12].forEach((yPos) => {
    const bandGeo = new THREE.CylinderGeometry(spineThickness / 2 + 0.005, spineThickness / 2 + 0.005, 0.03, 20, 1, false, Math.PI / 2, Math.PI);
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.position.y = yPos;
    bookRoot.add(band);
  });

  // Head-bands (top & bottom of spine)
  const headbandMat = new THREE.MeshStandardMaterial({ color: INTRO_CONFIG.colors.crimsonBright, roughness: 0.7 });
  [-pageH / 2 + 0.02, pageH / 2 - 0.02].forEach((yPos) => {
    const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), headbandMat);
    hb.position.set(0.06, yPos, 0);
    bookRoot.add(hb);
  });

  // Bottom peeking ribbon marker
  const bottomRibbonShape = new THREE.Shape();
  bottomRibbonShape.moveTo(-0.07, 0);
  bottomRibbonShape.lineTo(0.07, 0);
  bottomRibbonShape.lineTo(0.07, -0.34);
  bottomRibbonShape.lineTo(0, -0.24);
  bottomRibbonShape.lineTo(-0.07, -0.34);
  bottomRibbonShape.closePath();
  const bottomRibbonMat = new THREE.MeshStandardMaterial({
    color: INTRO_CONFIG.colors.crimsonBright,
    roughness: 0.65,
    side: THREE.DoubleSide
  });
  const bottomRibbon = new THREE.Mesh(new THREE.ShapeGeometry(bottomRibbonShape), bottomRibbonMat);
  bottomRibbon.position.set(coverW * 0.68, -coverH / 2 + 0.04, 0.02);
  bookRoot.add(bottomRibbon);

  // Settled Right-Hand Page (Chapter I + Tagline)
  const settledPageGeo = new THREE.PlaneGeometry(pageW, pageH);
  settledPageGeo.translate(pageW / 2 + 0.02, 0, spineThickness * 0.41);
  const settledPageMat = new THREE.MeshStandardMaterial({
    map: settledPageMap,
    roughness: 0.88
  });
  const settledPage = new THREE.Mesh(settledPageGeo, settledPageMat);
  settledPage.receiveShadow = true;
  bookRoot.add(settledPage);

  // 60 (or 30) Individual Vertex-Bending Pages
  const pageMeshes = [];
  const basePageMat = new THREE.MeshStandardMaterial({
    color: INTRO_CONFIG.colors.paper,
    roughness: 0.9,
    side: THREE.DoubleSide
  });

  for (let i = 0; i < pageCount; i++) {
    const geo = new THREE.PlaneGeometry(pageW, pageH, 12, 1);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      pos.setX(v, pos.getX(v) + pageW / 2 + 0.02);
    }
    const origX = Float32Array.from(pos.array);

    const mesh = new THREE.Mesh(geo, basePageMat);
    mesh.position.z = spineThickness * 0.415 + (pageCount - i) * 0.0012;
    mesh.castShadow = i % 4 === 0;
    mesh.receiveShadow = true;
    mesh.userData = { origX, bend: 0 };
    bookRoot.add(mesh);
    pageMeshes.push(mesh);
  }

  function applyPageBend(mesh, progress) {
    const { origX } = mesh.userData;
    const pos = mesh.geometry.attributes.position;
    const curl = Math.sin(progress * Math.PI) * 0.28;
    for (let v = 0; v < pos.count; v++) {
      const x = origX[v * 3];
      const u = x / pageW;
      pos.setZ(v, Math.sin(u * Math.PI) * curl);
    }
    pos.needsUpdate = true;
  }

  // Front Cover Pivot Group
  const frontCoverPivot = new THREE.Group();
  frontCoverPivot.position.set(0, 0, spineThickness / 2);
  bookRoot.add(frontCoverPivot);

  const frontCoverGeo = new THREE.BoxGeometry(coverW, coverH, boardThick);
  frontCoverGeo.translate(coverW / 2, 0, 0);
  const frontCover = new THREE.Mesh(frontCoverGeo, [
    plainClothMat, plainClothMat, plainClothMat, plainClothMat, clothMat, endpaperMat
  ]);
  frontCover.castShadow = true;
  frontCover.receiveShadow = true;
  frontCoverPivot.add(frontCover);

  // 3D Hanging Red Ribbon Bookmark (lowers into gutter)
  const ribbonShape = new THREE.Shape();
  ribbonShape.moveTo(-0.1, 0);
  ribbonShape.lineTo(0.1, 0);
  ribbonShape.lineTo(0.1, -1.65);
  ribbonShape.lineTo(0, -1.42);
  ribbonShape.lineTo(-0.1, -1.65);
  ribbonShape.closePath();

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: INTRO_CONFIG.colors.crimsonBright,
    emissive: new THREE.Color(INTRO_CONFIG.colors.crimsonBright),
    emissiveIntensity: 0.05,
    roughness: 0.55,
    side: THREE.DoubleSide
  });
  const ribbonPivot = new THREE.Group();
  ribbonPivot.position.set(0.14, pageH / 2 + 0.02, spineThickness * 0.45);
  const ribbonMesh = new THREE.Mesh(new THREE.ShapeGeometry(ribbonShape), ribbonMat);
  ribbonMesh.position.y = 1.75; // Starts hidden above top of page
  ribbonPivot.add(ribbonMesh);
  bookRoot.add(ribbonPivot);

  // State & Animation Loop
  let floatTween = null;
  let autoOpenTimer = null;
  let introTl = null;
  let hasStarted = false;
  let isAlive = true;
  let rafId = null;

  const renderLoop = () => {
    if (!isAlive) return;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderLoop);
  };
  renderLoop();

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  const unlockAndHide = () => {
    overlay.hidden = true;
    document.body.classList.remove('intro-locked');
    if (mainEl) {
      mainEl.classList.remove('portal-revealing');
      gsap.set(mainEl, { clearProps: 'clipPath,visibility' });
    }
    if (header) gsap.set(header, { clearProps: 'transform,opacity,visibility' });
    sessionStorage.setItem('bookmarked_intro_seen', 'true');
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };

  const resetScene = () => {
    hasStarted = false;
    if (introTl) introTl.kill();
    if (floatTween) floatTween.kill();
    clearTimeout(autoOpenTimer);

    if (mainEl) {
      mainEl.classList.remove('portal-revealing');
      gsap.set(mainEl, { visibility: 'hidden', clearProps: 'clipPath' });
    }
    if (header) gsap.set(header, { y: -110, opacity: 0, visibility: 'hidden' });

    gsap.set(blackFade, { opacity: 1 });
    gsap.set(canvas, { opacity: 1 });
    gsap.set(promptEl, { opacity: 1 });

    camera.position.set(0, 0.35, startCamZ);
    camera.lookAt(0, 0, 0);
    bookRoot.position.set(-coverW / 2, 0.1, 0);
    bookRoot.rotation.set(0.14, -0.35, 0); // ~20 deg tilt
    frontCoverPivot.rotation.y = 0;
    bottomRibbon.visible = true;
    pageSpillLight.intensity = 0;
    ribbonMesh.position.y = 1.75;
    ribbonPivot.rotation.z = 0;
    ribbonMat.emissiveIntensity = 0.05;

    pageMeshes.forEach((m, i) => {
      m.rotation.y = 0;
      m.position.z = spineThickness * 0.415 + (pageCount - i) * 0.0012;
      applyPageBend(m, 0);
    });
  };

  // Subtle parallax on mousemove
  overlay.addEventListener('mousemove', (e) => {
    if (hasStarted || isCoarse || prefersReduced) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    gsap.to(bookRoot.rotation, {
      y: -0.35 + nx * 0.12,
      x: 0.14 - ny * 0.08,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }, { passive: true });

  const runSequence = () => {
    if (hasStarted) return;
    hasStarted = true;
    clearTimeout(autoOpenTimer);
    if (floatTween) floatTween.kill();

    if (prefersReduced) {
      if (mainEl) mainEl.style.visibility = 'visible';
      if (header) header.style.visibility = 'visible';
      gsap.to(overlay, { opacity: 0, duration: 0.5, onComplete: unlockAndHide });
      return;
    }

    const t = INTRO_CONFIG.timings;
    introTl = gsap.timeline({ onComplete: unlockAndHide });

    // Step 2 (1.5s - 3.0s relative to sequence start -> starts immediately on trigger)
    introTl
      .to(promptEl, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0)
      .to(camera.position, { z: dollyCamZ, y: 0.1, duration: t.dollyDuration, ease: 'power2.inOut' }, 0)
      .to(bookRoot.rotation, { x: 0.05, y: 0, z: 0, duration: t.dollyDuration, ease: 'power2.inOut' }, 0)
      .to(bookRoot.position, { y: 0, duration: t.dollyDuration, ease: 'power2.inOut' }, 0);

    // Step 3 (Thumb-through: cover opens slightly, 60/30 pages riffle rapidly with vertex curl)
    const thumbStart = t.dollyDuration;
    introTl
      .to(frontCoverPivot.rotation, { y: -0.45, duration: 0.45, ease: 'power2.out' }, thumbStart)
      .to(camera.position, { z: dollyCamZ - 0.45, duration: t.thumbThroughDuration, ease: 'power1.inOut' }, thumbStart);

    const stagger = (t.thumbThroughDuration - 0.5) / pageCount;
    pageMeshes.forEach((mesh, idx) => {
      const startAt = thumbStart + 0.15 + idx * stagger;
      const pObj = { p: 0 };
      introTl.to(pObj, {
        p: 1,
        duration: 0.42,
        ease: 'power2.inOut',
        onUpdate: () => {
          mesh.rotation.y = -pObj.p * Math.PI * 0.88;
          applyPageBend(mesh, pObj.p);
        }
      }, startAt);
    });

    // Step 4 (Book Opens Fully + Warm Spill Light)
    const openStart = thumbStart + t.thumbThroughDuration;
    introTl
      .set(bottomRibbon, { visible: false }, openStart)
      .to(frontCoverPivot.rotation, { y: -Math.PI * 0.92, duration: t.openBookDuration, ease: 'power3.inOut' }, openStart)
      .to(bookRoot.position, { x: 0, duration: t.openBookDuration, ease: 'power3.inOut' }, openStart)
      .to(pageSpillLight, { intensity: 1.6, duration: t.openBookDuration, ease: 'power2.out' }, openStart);

    // Step 5 (Bookmark Ribbon lowers into gutter & sways once + glow pulse)
    const ribbonStart = openStart + t.openBookDuration;
    introTl
      .to(ribbonMesh.position, { y: 0, duration: 0.55, ease: 'power2.out' }, ribbonStart)
      .to(ribbonPivot.rotation, { z: 0.1, duration: 0.18, ease: 'sine.inOut' }, ribbonStart + 0.35)
      .to(ribbonPivot.rotation, { z: -0.06, duration: 0.18, ease: 'sine.inOut' }, ribbonStart + 0.53)
      .to(ribbonPivot.rotation, { z: 0, duration: 0.22, ease: 'sine.out' }, ribbonStart + 0.71)
      .to(ribbonMat, { emissiveIntensity: 0.35, duration: 0.4, yoyo: true, repeat: 1 }, ribbonStart + 0.3);

    // Step 6 (Project 3D ribbon to 2D screen coords & expand notched-ribbon clip-path portal)
    const portalStart = ribbonStart + t.ribbonSettleDuration;
    introTl
      .add(() => {
        if (!mainEl) return;
        const worldPos = new THREE.Vector3();
        ribbonMesh.getWorldPosition(worldPos);
        worldPos.y -= 0.7;
        worldPos.project(camera);
        const sx = Math.round(((worldPos.x + 1) / 2) * 100);
        const sy = Math.round(((-worldPos.y + 1) / 2) * 100);

        mainEl.style.visibility = 'visible';
        mainEl.classList.add('portal-revealing');
        gsap.fromTo(
          mainEl,
          { clipPath: `polygon(${sx - 1}% ${sy - 6}%, ${sx + 1}% ${sy - 6}%, ${sx + 1}% ${sy + 6}%, ${sx}% ${sy + 4}%, ${sx - 1}% ${sy + 6}%)` },
          {
            clipPath: 'polygon(-5% -5%, 105% -5%, 105% 115%, 50% 100%, -5% 115%)',
            duration: 1.25,
            ease: 'power3.inOut'
          }
        );
      }, portalStart)
      .to(canvas, { opacity: 0, duration: 0.85, ease: 'power2.out' }, portalStart + 0.55)
      .set(header, { visibility: 'visible' }, portalStart + 1.05)
      .to(header, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }, portalStart + 1.08)
      .from('.hero-copy > *, .hero-visual', {
        y: 22,
        opacity: 0,
        stagger: 0.08,
        duration: 0.75,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }, portalStart + 1.15);
  };

  const startIntro = () => {
    resetScene();
    overlay.hidden = false;
    document.body.classList.add('intro-locked');

    if (prefersReduced) {
      gsap.set(blackFade, { opacity: 0 });
      autoOpenTimer = setTimeout(runSequence, 400);
      return;
    }

    // Step 1 (0.0s - 1.5s): Black-to-cream fade in + gentle float
    gsap.to(blackFade, { opacity: 0, duration: INTRO_CONFIG.timings.fadeInDuration, ease: 'power2.out' });
    floatTween = gsap.to(bookRoot.position, {
      y: 0.22,
      duration: 1.8,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });

    autoOpenTimer = setTimeout(runSequence, INTRO_CONFIG.timings.autoOpenDelay * 1000);
  };

  // Click/tap canvas to open or jump to end if already playing
  canvas.addEventListener('click', () => {
    if (!hasStarted) {
      runSequence();
    } else if (introTl) {
      introTl.progress(1);
    }
  });

  skipBtn.addEventListener('click', () => {
    clearTimeout(autoOpenTimer);
    if (floatTween) floatTween.kill();
    if (introTl) introTl.kill();
    unlockAndHide();
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      startIntro();
    });
  }

  if (alreadySeen) {
    overlay.hidden = true;
    document.body.classList.remove('intro-locked');
  } else {
    startIntro();
  }

  return true;
}

// Signal to main.js whether Three.js intro took over
window.__THREE_INTRO_ACTIVE__ = initThreeIntro();
