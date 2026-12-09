import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './style.css';
import { INTERACTIVE_ITEMS, ZONES, ZONE_INFO, PROFILE } from './data/studioData.js';
import { createMaterials } from './scene/materials.js';
import { buildArchitecture, ROOM } from './scene/architecture.js';
import { enableShadows } from './scene/kit.js';
import { buildReceptionZone } from './scene/zones/receptionZone.js';
import { buildWaitingZone } from './scene/zones/waitingZone.js';
import { buildStylingZone } from './scene/zones/stylingZone.js';
import { buildWashZone } from './scene/zones/washZone.js';
import { buildServicesZone } from './scene/zones/servicesZone.js';

const $ = (id) => document.getElementById(id);
const mobile = window.matchMedia('(pointer: coarse)').matches || Math.min(window.innerWidth, window.innerHeight) < 600;
const MIN_X = -13.2;
const MAX_X = 28.3;
const TOTAL = Object.keys(INTERACTIVE_ITEMS).length;

// ---------- Textos de la portada ----------
$('intro-role').textContent = PROFILE.role;
$('intro-text').textContent = PROFILE.intro;
PROFILE.tags.forEach((t) => {
  const li = document.createElement('li');
  li.textContent = t;
  $('intro-tags').appendChild(li);
});
$('found-total').textContent = `/${TOTAL}`;

function setLoad(p) {
  $('load-bar').style.width = `${Math.round(p * 100)}%`;
}
const tick = () => new Promise((r) => setTimeout(r, 16));

async function loadFonts() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load("600 40px 'Cormorant Garamond'"),
        document.fonts.load("700 40px 'Cormorant Garamond'"),
        document.fonts.load("400 20px 'Plus Jakarta Sans'"),
        document.fonts.load("600 20px 'Plus Jakarta Sans'")
      ]),
      new Promise((r) => setTimeout(r, 2500))
    ]);
  } catch {
    /* si las fuentes fallan, seguimos con las del sistema */
  }
}

async function boot() {
  await loadFonts();
  setLoad(0.08);

  const canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio, mobile ? 1.6 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#F5F1EC');
  scene.fog = new THREE.Fog('#F5F1EC', 45, 130);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);

  // Luces: cielo cálido, luz principal desde el frente y luces cálidas por zona
  const hemi = new THREE.HemisphereLight('#FFF6EE', '#D9C3B6', 0.6);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFF0DF', 1.75);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  key.shadow.camera.left = -13;
  key.shadow.camera.right = 13;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  scene.add(key, key.target);
  [-11, -1, 8.6, 16, 25].forEach((x) => {
    const p = new THREE.PointLight('#FFE3C8', mobile ? 4 : 4.5, 10, 1.6);
    p.position.set(x, 3.9, 0.6);
    scene.add(p);
  });

  // ---------- Objetos interactivos ----------
  const interactables = [];
  const hotspots = [];
  const tmpBox = new THREE.Box3();
  const tmpV = new THREE.Vector3();
  function register(obj, key, label, tag, opts = {}) {
    obj.userData.interactiveKey = key;
    obj.userData.label = label;
    obj.userData.tag = tag;
    obj.userData.opts = opts;
    interactables.push(obj);
  }
  const updaters = [];
  const mats = createMaterials({ mobile });
  const ctx = { scene, mats, register, updaters, mobile };

  const arch = buildArchitecture(scene, mats, { mobile });
  arch.traverse((o) => o.userData.update && updaters.push(o.userData.update));
  setLoad(0.22);
  await tick();
  buildReceptionZone(ctx);
  setLoad(0.38);
  await tick();
  buildWaitingZone(ctx);
  setLoad(0.52);
  await tick();
  buildStylingZone(ctx);
  setLoad(0.66);
  await tick();
  buildWashZone(ctx);
  setLoad(0.78);
  await tick();
  buildServicesZone(ctx);
  setLoad(0.88);
  await tick();
  enableShadows(scene);

  // Resaltado al pasar el mouse: clonamos materiales (salvo los que ya brillan)
  interactables.forEach((obj) => {
    const list = [];
    obj.traverse((o) => {
      if (!o.isMesh || !o.material || o.isSprite) return;
      const swap = (m) => {
        if (!m.emissive || m.emissiveIntensity > 0.01 && m.emissive.getHex() !== 0) return m;
        const c = m.clone();
        list.push(c);
        return c;
      };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
    obj.userData.hl = list;
    // punto de anclaje del hotspot
    scene.updateMatrixWorld(true);
    tmpBox.setFromObject(obj);
    tmpBox.getCenter(tmpV);
    const o = obj.userData.opts;
    obj.userData.anchor = new THREE.Vector3(o.x ?? tmpV.x, o.y ?? tmpBox.max.y + 0.25, o.z ?? tmpBox.max.z - 0.1);
    if (o.hotspot !== false) {
      const b = document.createElement('button');
      b.className = 'hotspot hidden';
      b.setAttribute('aria-label', obj.userData.label);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        openDetail(obj);
      });
      b.addEventListener('pointerenter', () => showTooltip(obj, b.getBoundingClientRect()));
      b.addEventListener('pointerleave', hideTooltip);
      $('hotspots').appendChild(b);
      hotspots.push({ el: b, obj });
    }
  });
  const hlColor = new THREE.Color('#F4B9C6');
  let hovered = null;
  function setHighlight(obj, on) {
    if (!obj) return;
    obj.userData.hl.forEach((m) => {
      m.emissive.copy(on ? hlColor : new THREE.Color(0, 0, 0));
      m.emissiveIntensity = on ? 0.16 : 0;
    });
  }

  // Postproceso: bloom suave solo en escritorio
  let composer = null;
  if (!mobile) {
    const rt = new THREE.WebGLRenderTarget(window.innerWidth * dpr, window.innerHeight * dpr, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.22, 0.45, 1.45));
    composer.addPass(new OutputPass());
  }
  renderer.compile(scene, camera);
  setLoad(1);

  // ---------- Interfaz ----------
  const discovered = new Set();
  const panel = $('panel');
  function openDetail(obj) {
    const key = obj.userData.interactiveKey;
    const info = INTERACTIVE_ITEMS[key];
    if (!info) return;
    $('panel-badge').textContent = info.category;
    $('panel-title').textContent = info.title;
    $('panel-body').textContent = info.description;
    const ul = $('panel-list');
    ul.innerHTML = '';
    info.list.forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    const isNew = !discovered.has(key);
    discovered.add(key);
    const left = TOTAL - discovered.size;
    $('panel-hint').textContent = left > 0 ? `Te faltan ${left} rincones por descubrir.` : '¡Descubriste todo el estudio! Gracias por la visita.';
    panel.classList.add('open');
    document.body.classList.add('panel-open');
    panel.setAttribute('aria-hidden', 'false');
    if (isNew) updateFound();
    hotspots.forEach((h) => h.el.classList.toggle('seen', discovered.has(h.obj.userData.interactiveKey)));
    // en celular, centramos lo que se tocó
    if (portrait()) {
      target.x = THREE.MathUtils.clamp(obj.userData.anchor.x, MIN_X, MAX_X);
    }
    hideHint();
  }
  function closeDetail() {
    panel.classList.remove('open');
    document.body.classList.remove('panel-open');
    panel.setAttribute('aria-hidden', 'true');
  }
  $('panel-close').addEventListener('click', closeDetail);
  function updateFound() {
    $('found-n').textContent = String(discovered.size);
    $('found-arc').style.strokeDashoffset = String(94.2 * (1 - discovered.size / TOTAL));
  }

  const tooltip = $('tooltip');
  function showTooltip(obj, rect) {
    $('tt-tag').textContent = obj.userData.tag;
    $('tt-title').textContent = obj.userData.label;
    tooltip.style.left = `${rect.left + rect.width / 2}px`;
    tooltip.style.top = `${rect.top + rect.height / 2}px`;
    tooltip.classList.add('show');
  }
  function hideTooltip() {
    tooltip.classList.remove('show');
  }

  let hintGone = false;
  function hideHint() {
    if (hintGone) return;
    hintGone = true;
    $('hint').classList.add('gone');
  }

  // Dock de zonas
  const dockItems = ZONE_INFO.map((z, i) => {
    const b = document.createElement('button');
    b.className = 'dock-item';
    b.innerHTML = `<b>0${i + 1}</b><span class="dock-name">${z.name.replace(/&/g, '&amp;')}</span><span class="dock-short">${z.short}</span>`;
    b.addEventListener('click', () => goZone(i));
    $('dock-items').appendChild(b);
    return b;
  });
  $('btn-prev').addEventListener('click', () => goZone(Math.max(0, activeZone - 1)));
  $('btn-next').addEventListener('click', () => goZone(Math.min(ZONE_INFO.length - 1, activeZone + 1)));

  let activeZone = -1;
  function setActiveZone(i) {
    if (i === activeZone) return;
    activeZone = i;
    dockItems.forEach((b, k) => b.classList.toggle('active', k === i));
    const st = $('station');
    st.classList.add('swap');
    setTimeout(() => {
      const z = ZONE_INFO[i];
      $('station-num').textContent = `0${i + 1}`;
      $('station-title').textContent = z.name;
      $('station-desc').textContent = z.desc;
      st.classList.remove('swap');
    }, 180);
    history.replaceState(null, '', `#zona-${i + 1}`);
  }

  // ---------- Cámara ----------
  const target = { x: ZONES.reception.x };
  const cur = { px: ZONES.reception.x, py: 2.45, pz: 6.9, lx: ZONES.reception.x, ly: 1.72, lz: -1.6, fov: 44 };
  let overview = false;
  const portrait = () => window.innerWidth / window.innerHeight < 0.8;
  function framing() {
    const a = window.innerWidth / window.innerHeight;
    if (overview) {
      if (a < 0.8) return { px: -14.5, py: 5.4, pz: 8, lx: 10, ly: 1.7, lz: -2.2, fov: 60 };
      if (a < 1.25) return { px: 6.9, py: 26, pz: 37, lx: 6.9, ly: 0, lz: -1.2, fov: 50 };
      return { px: 6.9, py: 18.6, pz: 29.5, lx: 6.9, ly: 0.3, lz: -1.2, fov: 42 };
    }
    const x = target.x;
    const ppx = mobile ? 0 : parallax.x * 0.35;
    const ppy = mobile ? 0 : parallax.y * 0.15;
    let b;
    if (a < 0.8) b = { y: 2.45, z: 9.6, ly: 1.95, fov: 56 };
    else if (a < 1.25) b = { y: 2.6, z: 8.6, ly: 1.65, fov: 48 };
    else b = { y: 2.45, z: 6.9, ly: 1.72, fov: 44 };
    return { px: x + ppx, py: b.y + ppy, pz: b.z, lx: x + ppx * 0.4, ly: b.ly, lz: -1.6, fov: b.fov };
  }
  const ceilingParts = arch.userData.ceiling || [];
  function setOverview(on) {
    overview = on;
    ceilingParts.forEach((o) => (o.visible = !on));
    document.body.classList.toggle('overview', on);
    $('btn-overview').classList.toggle('active', on);
    $('overview-label').textContent = on ? 'Volver al recorrido' : 'Vista general';
  }
  function goZone(i) {
    setOverview(false);
    target.x = ZONES[ZONE_INFO[i].key].x;
    closeDetail();
    hideHint();
  }
  $('btn-overview').addEventListener('click', () => {
    setOverview(!overview);
    if (overview) closeDetail();
    else target.x = ZONES[ZONE_INFO[Math.max(activeZone, 0)].key].x;
  });
  function leaveOverview() {
    if (overview) setOverview(false);
  }
  function pan(dx) {
    leaveOverview();
    target.x = THREE.MathUtils.clamp(target.x + dx, MIN_X, MAX_X);
    hideHint();
  }

  // Entrada: rueda, arrastre, teclado y toques
  window.addEventListener(
    'wheel',
    (e) => {
      if (panel.contains(e.target)) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      pan(d * 0.011);
    },
    { passive: true }
  );
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') pan(1.6);
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') pan(-1.6);
    else if (e.key === 'Escape') closeDetail();
    else if (/^[1-5]$/.test(e.key)) goZone(Number(e.key) - 1);
  });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null;
  let lastX = 0;
  let needsPick = false;
  let pointerClient = { x: 0, y: 0 };
  const parallax = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    pointerClient = { x: e.clientX, y: e.clientY };
    ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    if (e.pointerType === 'mouse') {
      parallax.x = ndc.x;
      parallax.y = ndc.y;
    }
    if (down) {
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      if (Math.abs(e.clientX - down.x) > 6) {
        document.body.classList.add('dragging');
        pan(-dx * (portrait() ? 0.018 : 0.02));
      }
    } else if (e.pointerType === 'mouse') {
      needsPick = true;
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    document.body.classList.remove('dragging');
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved < 7) {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      const hit = pick();
      if (hit) openDetail(hit);
      else if (e.pointerType !== 'mouse') closeDetail();
    }
  });
  canvas.addEventListener('pointerleave', () => {
    parallax.x = parallax.y = 0;
    setHighlight(hovered, false);
    hovered = null;
    document.body.classList.remove('pointer');
    hideTooltip();
  });

  function pick() {
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.interactiveKey) o = o.parent;
      if (o) return o;
    }
    return null;
  }

  // ---------- Bucle ----------
  const clock = new THREE.Clock();
  let viewShift = 0;
  const proj = new THREE.Vector3();
  function frameLoop() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const f = framing();
    const k = 1 - Math.pow(0.0025, dt);
    for (const c of ['px', 'py', 'pz', 'lx', 'ly', 'lz', 'fov']) cur[c] += (f[c] - cur[c]) * k;
    camera.position.set(cur.px, cur.py, cur.pz);
    camera.lookAt(cur.lx, cur.ly, cur.lz);
    if (Math.abs(camera.fov - cur.fov) > 0.01) {
      camera.fov = cur.fov;
      camera.updateProjectionMatrix();
    }
    // en celular vertical, con el panel abierto la escena sube para que se vea lo elegido
    const wantShift = portrait() && panel.classList.contains('open') ? 0.27 : 0;
    viewShift += (wantShift - viewShift) * k;
    if (viewShift > 0.002) camera.setViewOffset(window.innerWidth, window.innerHeight, 0, viewShift * window.innerHeight, window.innerWidth, window.innerHeight);
    else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    // la luz principal y su sombra siguen a la cámara
    const sx = overview ? 6.9 : cur.lx;
    key.position.set(sx - 5, 10.5, 8);
    key.target.position.set(sx, 0, -1.2);
    const wide = overview ? 2.3 : 1;
    key.shadow.camera.left = -13 * wide;
    key.shadow.camera.right = 13 * wide;
    key.shadow.camera.updateProjectionMatrix();

    // zona activa según la posición
    if (!overview) {
      let best = 0;
      let bestD = Infinity;
      ZONE_INFO.forEach((z, i) => {
        const d = Math.abs(ZONES[z.key].x - cur.lx);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setActiveZone(best);
    }
    $('dock-progress').style.width = `${THREE.MathUtils.clamp(((cur.lx - MIN_X) / (MAX_X - MIN_X)) * 100, 3, 100)}%`;

    updaters.forEach((u) => u(t));

    // hover con el mouse
    if (needsPick && !down) {
      needsPick = false;
      const hit = pick();
      if (hit !== hovered) {
        setHighlight(hovered, false);
        hovered = hit;
        setHighlight(hovered, true);
      }
      document.body.classList.toggle('pointer', !!hit);
      if (hit) {
        $('tt-tag').textContent = hit.userData.tag;
        $('tt-title').textContent = hit.userData.label;
        tooltip.style.left = `${pointerClient.x}px`;
        tooltip.style.top = `${pointerClient.y}px`;
        tooltip.classList.add('show');
      } else hideTooltip();
    }

    // hotspots en pantalla
    const W = window.innerWidth;
    const H = window.innerHeight;
    hotspots.forEach((h) => {
      proj.copy(h.obj.userData.anchor).project(camera);
      const visible = !overview && proj.z < 1 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05;
      h.el.classList.toggle('hidden', !visible);
      if (visible) h.el.style.transform = `translate(${((proj.x + 1) / 2) * W}px, ${((1 - proj.y) / 2) * H}px)`;
    });

    if (composer) composer.render();
    else renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frameLoop);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
  });

  // Arranque: zona desde la dirección (#zona-3) o la recepción
  const m = location.hash.match(/zona-(\d)/);
  const start = m ? THREE.MathUtils.clamp(Number(m[1]) - 1, 0, 4) : 0;
  target.x = cur.px = cur.lx = ZONES[ZONE_INFO[start].key].x;
  setActiveZone(start);

  const intro = $('intro');
  const enter = $('btn-enter');
  enter.disabled = false;
  enter.querySelector('.btn-label').textContent = 'Entrar al estudio';
  enter.addEventListener('click', () => intro.classList.add('gone'));
  if (m) intro.classList.add('gone');

  // Para pruebas y depuración
  window.__estudio = { scene, camera, renderer, interactables, openDetail, goZone, discovered };
}

boot().catch((err) => {
  console.error(err);
  const label = document.querySelector('#btn-enter .btn-label');
  if (label) label.textContent = 'No se pudo cargar el estudio 3D';
});
