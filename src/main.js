import * as THREE from 'three';
import './style.css';
import { INTERACTIVE_ITEMS, ZONES } from './data/studioData.js';
import { createMaterials } from './scene/materials.js';
import { buildArchitecture } from './scene/architecture.js';
import { buildReceptionZone } from './scene/zones/receptionZone.js';
import { buildStylingZone } from './scene/zones/stylingZone.js';
import { buildWashZone } from './scene/zones/washZone.js';
import { buildServicesZone } from './scene/zones/servicesZone.js';

const MIN_X = -15.5;
const MAX_X = 28.5;

const container = document.getElementById('canvas-container');
const tooltip = document.getElementById('hover-tooltip');
const tooltipTag = document.getElementById('tooltip-tag');
const tooltipTitle = document.getElementById('tooltip-title');
const detailCard = document.getElementById('detail-card');
const cardCategory = document.getElementById('card-category');
const cardTitle = document.getElementById('card-title');
const cardDescription = document.getElementById('card-description');
const cardList = document.getElementById('card-list');
const closeCardBtn = document.getElementById('close-card');
const progressFill = document.getElementById('progress-fill');
const zoneButtons = document.querySelectorAll('.zone-btn');
const btnOverview = document.getElementById('btn-overview');
const scrollHint = document.getElementById('scroll-hint');

// Scene & Renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfaf7f2);
scene.fog = new THREE.FogExp2(0xfaf7f2, 0.012);

const camera = new THREE.PerspectiveCamera(
  44,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

// Bright, Abundant Studio Lighting
const hemiLight = new THREE.HemisphereLight(0xfffdf9, 0xe8dfd3, 1.35);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff8ed, 1.45);
sunLight.position.set(6, 11, 10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 45;
sunLight.shadow.camera.left = -26;
sunLight.shadow.camera.right = 26;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -10;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Soft warm fill lights along the horizontal studio
[-10, 2, 14, 24].forEach((lx) => {
  const pt = new THREE.PointLight(0xfff4e2, 1.1, 16, 1.4);
  pt.position.set(lx, 4.1, 1.8);
  scene.add(pt);
});

// Build 3D World
const mats = createMaterials();
buildArchitecture(scene, mats);
const receptionAnims = buildReceptionZone(scene, mats);
const floatingSkills = buildStylingZone(scene, mats);
buildWashZone(scene, mats);
buildServicesZone(scene, mats);

// Camera State (Smooth Horizontal Glide)
let isOverview = false;
let targetCam = { ...ZONES.reception };
const currentCam = { ...ZONES.reception };
let dragOffsetYaw = 0;
let targetYaw = 0;

// Input: Wheel Horizontal Scroll
window.addEventListener(
  'wheel',
  (e) => {
    if (isOverview) exitOverview();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetCam.x = THREE.MathUtils.clamp(targetCam.x + delta * 0.012, MIN_X, MAX_X);
    targetCam.lookX = targetCam.x;
    hideScrollHint();
  },
  { passive: true }
);

// Input: Keyboard Arrows
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') {
    if (isOverview) exitOverview();
    targetCam.x = THREE.MathUtils.clamp(targetCam.x + 2.2, MIN_X, MAX_X);
    targetCam.lookX = targetCam.x;
    hideScrollHint();
  } else if (e.key === 'ArrowLeft') {
    if (isOverview) exitOverview();
    targetCam.x = THREE.MathUtils.clamp(targetCam.x - 2.2, MIN_X, MAX_X);
    targetCam.lookX = targetCam.x;
    hideScrollHint();
  } else if (e.key === 'Escape') {
    closeDetailCard();
  }
});

// Input: Pointer Drag & Raycast Click/Hover
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isDragging = false;
let pointerDownPos = { x: 0, y: 0 };
let prevPointerX = 0;
let hoveredKey = null;

container.addEventListener('pointerdown', (e) => {
  isDragging = true;
  pointerDownPos = { x: e.clientX, y: e.clientY };
  prevPointerX = e.clientX;
});

window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  if (isDragging) {
    const dx = e.clientX - prevPointerX;
    prevPointerX = e.clientX;
    if (isOverview) exitOverview();
    targetCam.x = THREE.MathUtils.clamp(targetCam.x - dx * 0.022, MIN_X, MAX_X);
    targetCam.lookX = targetCam.x;
    targetYaw = THREE.MathUtils.clamp(dx * 0.015, -0.35, 0.35);
    hideScrollHint();
  } else {
    updateHover(e.clientX, e.clientY);
  }
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  targetYaw = 0;

  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist < 6 && e.target === renderer.domElement) {
    handleSceneClick();
  }
});

function updateHover(clientX, clientY) {
  raycaster.setFromCamera(pointer, camera);
  const intersects = raycaster.intersectObjects(scene.children, true);
  const hit = intersects.find((item) => item.object.userData?.interactiveKey);

  if (hit) {
    const { interactiveKey, interactiveLabel, interactiveTag } = hit.object.userData;
    hoveredKey = interactiveKey;
    container.classList.add('pointer');
    tooltipTag.textContent = interactiveTag || 'Explorar';
    tooltipTitle.textContent = interactiveLabel || '';
    tooltip.style.left = `${clientX}px`;
    tooltip.style.top = `${clientY}px`;
    tooltip.classList.remove('hidden');
  } else {
    hoveredKey = null;
    container.classList.remove('pointer');
    tooltip.classList.add('hidden');
  }
}

function handleSceneClick() {
  if (!hoveredKey) return;
  const info = INTERACTIVE_ITEMS[hoveredKey];
  if (!info) return;

  cardCategory.textContent = info.category;
  cardTitle.textContent = info.title;
  cardDescription.textContent = info.description;
  cardList.innerHTML = '';
  info.list.forEach((entry) => {
    const li = document.createElement('li');
    li.textContent = entry;
    cardList.appendChild(li);
  });
  detailCard.classList.remove('hidden');
}

function closeDetailCard() {
  detailCard.classList.add('hidden');
}

closeCardBtn.addEventListener('click', closeDetailCard);

// Zone Navigation Buttons
zoneButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const zoneKey = btn.dataset.zone;
    isOverview = false;
    btnOverview.textContent = 'Vista General';
    targetCam = { ...ZONES[zoneKey] };
    closeDetailCard();
    hideScrollHint();
  });
});

btnOverview.addEventListener('click', () => {
  if (isOverview) {
    exitOverview();
    targetCam = { ...ZONES.reception };
  } else {
    isOverview = true;
    btnOverview.textContent = 'Volver al Recorrido';
    targetCam = { ...ZONES.overview };
  }
});

function exitOverview() {
  isOverview = false;
  btnOverview.textContent = 'Vista General';
}

function hideScrollHint() {
  if (scrollHint) {
    scrollHint.style.opacity = '0';
    scrollHint.style.pointerEvents = 'none';
  }
}

function updateActiveZoneUI() {
  const pct = ((currentCam.x - MIN_X) / (MAX_X - MIN_X)) * 100;
  progressFill.style.width = `${THREE.MathUtils.clamp(pct, 6, 100)}%`;

  let active = 'reception';
  if (currentCam.x > 20.5) active = 'services';
  else if (currentCam.x > 12.5) active = 'wash';
  else if (currentCam.x > 4.0) active = 'styling';
  else if (currentCam.x > -5.5) active = 'waiting';

  zoneButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.zone === active && !isOverview);
  });
}

// Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Smooth camera interpolation
  currentCam.x = THREE.MathUtils.lerp(currentCam.x, targetCam.x, 0.075);
  currentCam.y = THREE.MathUtils.lerp(currentCam.y, targetCam.y, 0.075);
  currentCam.z = THREE.MathUtils.lerp(currentCam.z, targetCam.z, 0.075);
  currentCam.lookX = THREE.MathUtils.lerp(currentCam.lookX, targetCam.lookX, 0.08);
  currentCam.lookY = THREE.MathUtils.lerp(currentCam.lookY, targetCam.lookY, 0.08);
  dragOffsetYaw = THREE.MathUtils.lerp(dragOffsetYaw, targetYaw, 0.08);

  camera.position.set(currentCam.x, currentCam.y, currentCam.z);
  camera.lookAt(currentCam.lookX + dragOffsetYaw * 3.0, currentCam.lookY, -1.2);

  // Subtle idle animations in the studio
  if (receptionAnims.dockyTail) {
    receptionAnims.dockyTail.rotation.z = Math.sin(t * 7.5) * 0.32;
  }
  if (receptionAnims.bobyTail) {
    receptionAnims.bobyTail.rotation.z = Math.sin(t * 5.2 + 1.2) * 0.25;
  }
  if (receptionAnims.brigetteHead) {
    receptionAnims.brigetteHead.rotation.y = Math.sin(t * 0.8) * 0.12;
  }
  if (receptionAnims.coffeeSteam) {
    receptionAnims.coffeeSteam.children.forEach((puff, i) => {
      const cycle = (t * 0.6 + i * 0.33) % 1;
      puff.position.y = 0.12 + cycle * 0.22;
      puff.position.x = Math.sin(t * 2 + i) * 0.015;
      puff.scale.setScalar(0.7 + cycle * 0.6);
    });
  }

  // Floating 3D Skill Sculptures
  floatingSkills.forEach((sk) => {
    sk.mesh.position.y = sk.baseY + Math.sin(t * 1.6 + sk.phase) * 0.07;
    sk.mesh.rotation.y = t * 0.45 + sk.phase;
  });

  updateActiveZoneUI();
  renderer.render(scene, camera);
}

animate();
