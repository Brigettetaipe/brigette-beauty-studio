import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import './style.css';
import { INTERACTIVE_ITEMS, ZONES, ZONE_INFO, PROFILE } from './data/studioData.js';
import { createMaterials, ajustarLeds } from './scene/materials.js';
import { buildArchitecture, ROOM } from './scene/architecture.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { calidad, compartirMateriales, juntarEstaticos, sombrasDeContacto } from './calidad/calidad.js';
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
  setLoad(0.04);
  // Nivel de calidad (alto, medio o bajo) según el aparato: ver src/calidad/calidad.js
  await calidad.iniciar();
  setLoad(0.08);

  const canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: calidad.ajustes.antialias, powerPreference: 'high-performance' });
  renderer.setPixelRatio(calidad.pixelRatio());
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
  scene.environmentIntensity = 0.46;

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);

  // Luces: solo 3 reales (cielo, sol con sombra y relleno cálido desde el frente).
  // Lo que brilla (LEDs, lámparas, pantallas) usa materiales emisivos, no luces.
  const HEMI = 0.7;
  const hemi = new THREE.HemisphereLight('#FFF6EE', '#D9C3B6', HEMI);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFF0DF', 1.75);
  key.castShadow = true;
  // La sombra cubre todo el salón de una vez y se calcula una sola vez (sombras congeladas)
  const cx = (ROOM.x0 + ROOM.x1) / 2;
  key.position.set(cx - 5, 10.5, 8);
  key.target.position.set(cx, 0, -1.2);
  key.shadow.camera.left = -24.5;
  key.shadow.camera.right = 26;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  key.shadow.mapSize.set(2048, 1024);
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#FFE3C8', 0.7);
  fill.position.set(2, 3, 10);
  scene.add(fill);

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
  const mats = createMaterials();
  const apoyos = []; // muebles y personajes que llevan sombra falsa en calidad baja
  const ctx = { scene, mats, register, updaters, mobile, apoyos };

  const arch = buildArchitecture(scene, mats);
  arch.traverse((o) => o.userData.update && updaters.push(o.userData.update));
  setLoad(0.22);
  await tick();
  const zonas = [];
  zonas.push(buildReceptionZone(ctx));
  setLoad(0.38);
  await tick();
  zonas.push(buildWaitingZone(ctx));
  setLoad(0.52);
  await tick();
  zonas.push(buildStylingZone(ctx));
  setLoad(0.66);
  await tick();
  zonas.push(buildWashZone(ctx));
  setLoad(0.78);
  await tick();
  zonas.push(buildServicesZone(ctx));
  setLoad(0.88);
  await tick();
  enableShadows(scene);
  const polvo = arch.getObjectByName('polvo');
  if (polvo) calidad.registrarExtra(polvo, 'alto');
  scene.traverse((o) => o.userData.extra && calidad.registrarExtra(o, 'medio'));

  // ---------- Optimización (ver AGENTS.md → Rendimiento) ----------
  // Sombras falsas bajo muebles y personajes (solo se ven en calidad baja, sin sombras reales)
  const manchas = sombrasDeContacto(apoyos, { opacidad: 0.3 });
  optimizarEscena(scene, arch, zonas, interactables);
  scene.add(calidad.registrarSoloBajo(manchas));

  // Resaltado al pasar el mouse: clonamos materiales (salvo los que ya brillan),
  // uno por material dentro de cada objeto
  interactables.forEach((obj) => {
    const list = [];
    const clones = new Map();
    obj.traverse((o) => {
      if (!o.isMesh || !o.material || o.isSprite) return;
      const swap = (m) => {
        if (!m.emissive || m.emissiveIntensity > 0.01 && m.emissive.getHex() !== 0) return m;
        if (clones.has(m)) return clones.get(m);
        const c = m.clone();
        clones.set(m, c);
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
    if (obj.userData.silueta) obj.userData.silueta.visible = on;
    obj.userData.hl.forEach((m) => {
      m.emissive.copy(on ? hlColor : new THREE.Color(0, 0, 0));
      m.emissiveIntensity = on ? 0.16 : 0;
    });
  }

  // Postproceso: brillo suave (bloom) solo en calidad alta
  let composer = null;
  function crearComposer() {
    const pr = calidad.pixelRatio();
    const rt = new THREE.WebGLRenderTarget(window.innerWidth * pr, window.innerHeight * pr, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.22, 0.45, 1.45));
    composer.addPass(new OutputPass());
  }
  const maxTex = renderer.capabilities.maxTextureSize;
  function aplicarCalidad(a) {
    if (a.brillo && !composer) crearComposer();
    if (composer) composer.setPixelRatio(calidad.pixelRatio());
    ajustarLeds(mats, a.brillo);
    // sin el entorno (calidad baja usa materiales simples) el salón necesita más luz de cielo
    hemi.intensity = a.materialesBaratos ? HEMI + 0.9 : HEMI;
    // sombra del sol: alto 4096×2048 para todo el salón (igual nitidez que antes), medio la mitad
    if (a.sombras === 'reales') {
      const [w, h] = calidad.nivel === 'alto' && maxTex >= 4096 ? [4096, 2048] : [2048, 1024];
      if (key.shadow.mapSize.x !== w || key.shadow.mapSize.y !== h) {
        key.shadow.mapSize.set(w, h);
        if (key.shadow.map) {
          key.shadow.map.dispose();
          key.shadow.map = null;
        }
      }
    }
    renderer.shadowMap.needsUpdate = true;
  }
  calidad.conectar({ renderer, scene, alCambiar: aplicarCalidad, luzBaja: 0 });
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
  function frameLoop(time) {
    if (!calidad.cuadro(time)) return; // respeta el límite de cuadros por segundo del nivel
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

    if (composer && calidad.ajustes.brillo) composer.render();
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

  // Modo ligero: menos detalle para que vaya fluido en celulares sencillos (se recuerda)
  const btnLigero = $('btn-ligero');
  const pintarLigero = () => {
    btnLigero.classList.toggle('on', calidad.modoLigero);
    btnLigero.setAttribute('aria-pressed', String(calidad.modoLigero));
  };
  btnLigero.addEventListener('click', () => {
    calidad.ponerModoLigero(!calidad.modoLigero);
    pintarLigero();
  });
  pintarLigero();

  // Para pruebas y depuración
  window.__estudio = { scene, camera, renderer, interactables, openDetail, goZone, discovered, calidad };
}

// Junta las piezas fijas para dibujar menos objetos por cuadro, sin cambiar cómo se ve.
// - movil: grupos que se mueven enteros (aspas, emblemas, pétalos): se juntan solo por dentro.
// - anima (Brigette, Docky, Boby): tienen partes que se mueven; solo sus partes rígidas se
//   juntan entre ellas (userData.juntarDentro).
// - los objetos que se pueden tocar reciben una silueta invisible con su forma exacta: con ella
//   se detecta el toque y, al pasar el mouse, se enciende como velo rosa. Así sus piezas pueden
//   juntarse con el resto de la zona.
// - todo lo fijo se junta por tramos del salón (uno por zona), para que lo que queda fuera de
//   la cámara no se dibuje.
const CORTES = [-5.6, 4.05, 12.4, 20.75]; // entre las 5 zonas
const _c = new THREE.Vector3();
function tramoDe(o) {
  if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
  _c.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
  return CORTES.filter((c) => _c.x >= c).length;
}
const movil = (o) => !!o.userData.movil;

function optimizarEscena(scene, arch, zonas, interactables) {
  compartirMateriales(scene);
  colorEnVertices(scene);
  scene.traverse((o) => (o.userData.juntarDentro || []).forEach((g) => juntarEstaticos(g, { excluir: (p) => p !== g && movil(p) })));
  interactables.forEach(crearSilueta);
  for (const raiz of [arch, ...zonas]) {
    for (let t = 0; t <= CORTES.length; t++) {
      juntarEstaticos(raiz, { excluir: (p) => movil(p) || (p.isMesh && tramoDe(p) !== t) });
    }
    juntarTransparentes(raiz);
  }
}

const resalte = new THREE.MeshBasicMaterial({
  color: '#F4B9C6',
  transparent: true,
  opacity: 0.2,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
  toneMapped: false
});
function crearSilueta(obj) {
  obj.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert();
  const m4 = new THREE.Matrix4();
  const geos = [];
  obj.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    for (let p = o; p && p !== obj; p = p.parent) if (p.userData.movil || p.userData.anima) return;
    const g = o.geometry;
    const pos = g.index ? g.toNonIndexed().getAttribute('position') : g.getAttribute('position').clone();
    const solo = new THREE.BufferGeometry();
    solo.setAttribute('position', pos);
    solo.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
    geos.push(solo);
  });
  if (!geos.length) return;
  const geo = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  const sil = new THREE.Mesh(geo, resalte);
  sil.visible = false;
  sil.renderOrder = 2;
  sil.userData.noJuntar = true;
  sil.userData.sinAbaratar = true;
  obj.add(sil);
  obj.userData.silueta = sil;
}

// Igual que juntarEstaticos, pero para piezas transparentes con el mismo material
// (cortinas, repisas de vidrio), por tramo.
function juntarTransparentes(raiz) {
  raiz.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert();
  const m4 = new THREE.Matrix4();
  const lotes = new Map();
  raiz.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.material.transparent) return;
    for (let p = o; p && p !== raiz.parent; p = p.parent) if (p.userData.movil || p.userData.anima || p.userData.noJuntar) return;
    if (o.matrixWorld.determinant() < 0 || o.renderOrder !== 0) return;
    const g = o.geometry;
    const attrs = Object.keys(g.attributes).sort().join(',');
    const k = [o.material.uuid, tramoDe(o), !!g.index, attrs].join('|');
    if (!lotes.has(k)) lotes.set(k, []);
    lotes.get(k).push(o);
  });
  for (const piezas of lotes.values()) {
    if (piezas.length < 2) continue;
    const geos = piezas.map((o) => o.geometry.clone().applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)));
    const geo = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!geo) continue;
    const malla = new THREE.Mesh(geo, piezas[0].material);
    malla.userData.__juntado = true;
    raiz.add(malla);
    piezas.forEach((o) => o.parent.remove(o));
  }
}

// Piezas del mismo material salvo el color pasan a compartir un material con el color
// guardado en cada vértice: así se pueden juntar en una sola malla. Se ve igual.
// No toca materiales con textura, transparentes, que brillan o marcados sinCompartir.
function colorEnVertices(scene) {
  const bases = new Map();
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
    for (let p = o; p; p = p.parent) if (p.userData.noJuntar) return;
    const m = o.material;
    if (!m.isMeshStandardMaterial || m.emissiveMap || m.alphaMap || m.normalMap || m.vertexColors || m.transparent) return;
    if (m.userData.sinCompartir || m.emissive.getHex() !== 0 || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return;
    // rugosidad redondeada a décimas: 0,6 y 0,65 no se distinguen
    const key = [m.type, m.map ? m.map.uuid : '', Math.round(m.roughness * 10), m.metalness, m.side, m.flatShading, m.envMapIntensity, m.clearcoat, m.clearcoatRoughness, m.sheen, m.sheenRoughness, m.sheenColor && m.sheenColor.getHexString(), m.depthWrite, m.toneMapped, m.polygonOffset].join('|');
    let base = bases.get(key);
    if (!base) {
      base = m.clone();
      base.color.set('#ffffff');
      base.vertexColors = true;
      base.userData = {};
      bases.set(key, base);
    }
    const g = o.geometry.clone();
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      c[i * 3] = m.color.r;
      c[i * 3 + 1] = m.color.g;
      c[i * 3 + 2] = m.color.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    o.geometry = g;
    o.material = base;
  });
}

boot().catch((err) => {
  console.error(err);
  const label = document.querySelector('#btn-enter .btn-label');
  if (label) label.textContent = 'No se pudo cargar el estudio 3D';
});
