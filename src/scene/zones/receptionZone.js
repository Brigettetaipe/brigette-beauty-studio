import * as THREE from 'three';
import { box, cyl, sph, torus, lathe, at, std, phys, toTexture, softDot } from '../kit.js';
import { signCanvas, diplomaCanvas, PALETTE } from '../materials.js';
import { createBrigette } from '../characters.js';
import { ROOM } from '../architecture.js';

// Zona 01: Trofeos, Recepción con Brigette, Estudios y estante de productos
export function buildReceptionZone(ctx) {
  const { scene, mats, register, updaters, apoyos } = ctx;
  const zone = new THREE.Group();
  scene.add(zone);
  const wallZ = ROOM.back + 0.06;

  // ---- Vitrina de trofeos ----
  const vitrine = trophyVitrine(mats);
  at(vitrine, -15.05, 0, -3.45, zone);
  apoyos.push(vitrine);
  register(vitrine, 'trophies', 'Vitrina de Reconocimientos', 'Sección de Trofeos', { y: 2.62 });

  // ---- Recepción ----
  const reception = new THREE.Group();
  reception.position.set(-11.6, 0, -1.0);
  zone.add(reception);
  const desk = receptionDesk(mats);
  reception.add(desk);
  apoyos.push(desk);
  const brigette = createBrigette(mats);
  at(brigette, 0, 0, -0.78, reception);
  updaters.push(brigette.userData.update);
  // escritorio: monitor, café con vapor, rosas, agenda de citas
  const monitor = new THREE.Group();
  at(monitor, -0.78, 1.1, -0.12, reception).rotation.y = 0.55;
  at(box(0.62, 0.38, 0.025, mats.ivory, 0.02), 0, 0.33, 0, monitor);
  at(box(0.58, 0.33, 0.005, mats.screenOff), 0, 0.34, -0.014, monitor);
  at(cyl(0.012, 0.016, 0.16, mats.chrome, 10), 0, 0.08, 0.03, monitor);
  at(box(0.18, 0.012, 0.13, mats.chrome, 0.004), 0, 0.006, 0.03, monitor);
  const coffee = coffeeCup(mats);
  at(coffee, 0.55, 1.1, 0.12, reception);
  updaters.push(coffee.userData.update);
  at(roseVase(mats), 1.05, 1.1, -0.05, reception);
  at(appointmentBook(mats), 0.18, 1.1, 0.16, reception).rotation.y = -0.12;
  register(reception, 'brigette', 'Brigette Taipe en Recepción', 'Anfitriona & Fundadora', { y: 2.05 });

  // Letrero retroiluminado sobre la recepción
  const sign = new THREE.Group();
  at(sign, -11.6, 3.05, wallZ, zone);
  const signTex = toTexture(signCanvas('BRIGETTE TAIPE', 'Estudio de Belleza Integral', { w: 1400, h: 340 }));
  at(box(3.9, 1.0, 0.06, mats.lacquerBlush, 0.04), 0, 0, 0.0, sign);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(3.7, 0.9),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4, emissive: '#FFFFFF', emissiveMap: signTex, emissiveIntensity: 0.06 })
  );
  at(face, 0, 0, 0.035, sign);
  at(box(3.98, 0.035, 0.05, mats.gold), 0, 0.52, 0.03, sign);
  at(box(3.98, 0.035, 0.05, mats.gold), 0, -0.52, 0.03, sign);
  at(box(4.1, 1.12, 0.01, mats.ledPink), 0, 0, -0.03, sign).userData.noShadow = true;

  // ---- Estudios: diplomas, consola con libros y microscopio ----
  const sciTex = toTexture(diplomaCanvas('Bachiller en Ciencias', 'Formación científica aplicada a la cosmética y al cuidado integral.', 'Título académico'));
  const beautyTex = toTexture(diplomaCanvas('Belleza Integral', 'Titulación completa en Estilismo, Color, Facial, Uñas, Depilación y Maquillaje.', 'Certificación profesional'));
  const d1 = framedDiploma(sciTex, mats);
  at(d1, -8.95, 2.3, wallZ + 0.02, zone);
  register(d1, 'studiesScience', 'Bachiller en Ciencias', 'Sección de Estudios', { y: 3.15 });
  const d2 = framedDiploma(beautyTex, mats);
  at(d2, -7.45, 2.3, wallZ + 0.02, zone);
  register(d2, 'studiesBeauty', 'Títulos en Belleza Integral', 'Sección de Estudios', { y: 3.15 });
  const consoleT = studyConsole(mats);
  at(consoleT, -8.2, 0, -3.72, zone);
  apoyos.push(consoleT);
  register(consoleT, 'reading', 'Biblioteca & Estudio', 'Lectura y Formación', { y: 1.55 });

  // ---- Estante de productos ----
  const retail = retailShelf(mats);
  at(retail, -5.85, 0, -3.78, zone);
  apoyos.push(retail);
  register(retail, 'retail', 'Estante de Productos', 'Venta & Cuidado en Casa', { y: 2.75 });

  return zone;
}

// ---------- Piezas ----------

function trophyVitrine(mats) {
  const g = new THREE.Group();
  at(box(1.9, 0.9, 0.62, mats.lacquer, 0.03), 0, 0.45, 0, g);
  [-0.47, 0.47].forEach((x) => at(box(0.82, 0.7, 0.01, mats.lacquerBlush, 0.01), x, 0.47, 0.315, g));
  [-0.12, 0.12].forEach((x) => at(cyl(0.012, 0.012, 0.16, mats.gold, 8), x, 0.55, 0.33, g));
  at(box(1.98, 0.05, 0.7, mats.marble, 0.02), 0, 0.925, 0, g);
  // vitrina de vidrio con perfiles dorados
  const gh = 1.6;
  const glass = box(1.84, gh, 0.56, mats.glass);
  at(glass, 0, 0.95 + gh / 2, 0, g);
  glass.userData.noShadow = true;
  [[-0.92, -0.28], [0.92, -0.28], [-0.92, 0.28], [0.92, 0.28]].forEach(([x, z]) => at(box(0.03, gh, 0.03, mats.gold), x, 0.95 + gh / 2, z, g));
  at(box(1.9, 0.06, 0.62, mats.gold, 0.01), 0, 0.95 + gh + 0.03, 0, g);
  at(box(1.75, 0.012, 0.3, mats.led), 0, 0.95 + gh - 0.02, 0, g).userData.noShadow = true;
  const shelfY = 0.95 + gh * 0.5;
  at(box(1.8, 0.018, 0.52, mats.glass), 0, shelfY, 0, g).userData.noShadow = true;
  // trofeos variados
  const cupA = trophyCup(mats, 1.05);
  at(cupA, -0.55, 0.95, 0, g);
  const star = starAward(mats);
  at(star, 0, 0.95, 0.02, g);
  const cupB = trophyCup(mats, 0.92);
  at(cupB, 0.55, 0.95, 0, g);
  const crystal = crystalAward(mats);
  at(crystal, -0.5, shelfY + 0.01, 0, g);
  const medal = medalStand(mats);
  at(medal, 0.05, shelfY + 0.01, 0, g);
  const cupC = trophyCup(mats, 0.72);
  at(cupC, 0.55, shelfY + 0.01, 0, g);
  // letrero
  const tex = toTexture(signCanvas('TROFEOS', 'Reconocimientos', { w: 900, h: 260 }));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.43), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  at(sign, 0, 3.0, -0.22, g);
  at(box(1.58, 0.5, 0.03, mats.gold, 0.01), 0, 3.0, -0.24, g);
  return g;
}

function trophyCup(mats, s = 1) {
  const g = new THREE.Group();
  g.scale.setScalar(s);
  at(box(0.17, 0.08, 0.17, mats.blackMatte, 0.01), 0, 0.04, 0, g);
  at(box(0.13, 0.03, 0.13, mats.gold, 0.008), 0, 0.095, 0, g);
  const body = lathe(
    [
      [0.001, 0.11],
      [0.05, 0.11],
      [0.022, 0.15],
      [0.018, 0.24],
      [0.045, 0.27],
      [0.09, 0.33],
      [0.105, 0.43],
      [0.1, 0.44],
      [0.08, 0.36],
      [0.001, 0.32]
    ],
    mats.gold,
    32
  );
  g.add(body);
  [-1, 1].forEach((s2) => {
    const h = torus(0.045, 0.009, mats.gold, 8, 16, Math.PI * 1.2);
    h.rotation.z = s2 > 0 ? -Math.PI * 0.6 : Math.PI * 0.4;
    at(h, s2 * 0.1, 0.375, 0, g);
  });
  return g;
}

function starAward(mats) {
  const g = new THREE.Group();
  at(cyl(0.09, 0.1, 0.07, mats.blackMatte, 24), 0, 0.035, 0, g);
  at(cyl(0.014, 0.02, 0.32, mats.gold, 10), 0, 0.23, 0, g);
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.07 : 0.16;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 4 });
  starGeo.center();
  const s = new THREE.Mesh(starGeo, mats.gold);
  at(s, 0, 0.53, 0, g);
  return g;
}

function crystalAward(mats) {
  const g = new THREE.Group();
  at(box(0.14, 0.05, 0.1, mats.blackMatte, 0.01), 0, 0.025, 0, g);
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    phys({ color: '#F8E9F0', roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7 })
  );
  crystal.scale.set(0.7, 1.6, 0.4);
  at(crystal, 0, 0.23, 0, g);
  return g;
}

function medalStand(mats) {
  const g = new THREE.Group();
  at(box(0.22, 0.03, 0.1, mats.walnut, 0.008), 0, 0.015, 0, g);
  at(box(0.02, 0.36, 0.02, mats.gold), -0.09, 0.2, 0, g);
  at(box(0.02, 0.36, 0.02, mats.gold), 0.09, 0.2, 0, g);
  at(box(0.2, 0.02, 0.02, mats.gold), 0, 0.38, 0, g);
  const ribbon = box(0.05, 0.16, 0.008, std('#D86C86', { roughness: 0.6 }));
  at(ribbon, 0, 0.3, 0.01, g);
  const disc = cyl(0.055, 0.055, 0.012, mats.gold, 28);
  disc.rotation.x = Math.PI / 2;
  at(disc, 0, 0.19, 0.015, g);
  return g;
}

function receptionDesk(mats) {
  const g = new THREE.Group();
  // frente curvo acanalado (lacado crema con estrías doradas)
  const W = 2.8;
  const H = 1.04;
  at(box(W, H, 0.8, mats.lacquer, 0.06), 0, H / 2, 0, g);
  const fluteGeo = new THREE.CylinderGeometry(0.035, 0.035, H - 0.18, 6);
  const n = 30;
  const flutes = new THREE.InstancedMesh(fluteGeo, mats.lacquerBlush, n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    m.makeTranslation(-W / 2 + 0.12 + i * ((W - 0.24) / (n - 1)), H / 2 + 0.02, 0.405);
    flutes.setMatrixAt(i, m);
  }
  flutes.castShadow = true;
  g.add(flutes);
  at(box(W + 0.02, 0.04, 0.04, mats.gold), 0, 0.1, 0.41, g);
  at(box(W + 0.02, 0.04, 0.04, mats.gold), 0, H - 0.05, 0.41, g);
  // cubierta de mármol con canto dorado
  at(box(W + 0.16, 0.06, 0.94, mats.marble, 0.02), 0, H + 0.03, 0, g);
  at(box(W + 0.17, 0.012, 0.95, mats.gold), 0, H, 0, g);
  // monograma BT
  const mono = lathe([[0.001, 0], [0.2, 0], [0.2, 0.02], [0.001, 0.02]], mats.gold, 40);
  mono.rotation.x = Math.PI / 2;
  at(mono, 0, 0.58, 0.44, g);
  const tex = toTexture(monogramCanvas());
  const plate = new THREE.Mesh(new THREE.CircleGeometry(0.185, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }));
  at(plate, 0, 0.58, 0.462, g);
  return g;
}

function monogramCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FBF6F1';
  ctx.beginPath();
  ctx.arc(128, 128, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C9A15E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#A64B5E';
  ctx.font = "600 112px 'Cormorant Garamond', Georgia, serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BT', 128, 136);
  return c;
}

function coffeeCup(mats) {
  const g = new THREE.Group();
  const saucer = lathe([[0.001, 0], [0.07, 0], [0.085, 0.012], [0.08, 0.016], [0.001, 0.01]], mats.ceramic, 28);
  g.add(saucer);
  const cup = lathe([[0.001, 0.012], [0.03, 0.012], [0.045, 0.04], [0.05, 0.09], [0.046, 0.09], [0.04, 0.045], [0.001, 0.03]], mats.ceramic, 28);
  g.add(cup);
  at(cyl(0.044, 0.044, 0.004, std('#5C3A21', { roughness: 0.15 }), 24), 0, 0.08, 0, g);
  const handle = torus(0.022, 0.006, mats.ceramic, 8, 16, Math.PI * 1.3);
  handle.rotation.z = -Math.PI * 0.65;
  at(handle, 0.055, 0.058, 0, g);
  // vapor
  const steam = new THREE.Group();
  const mat = new THREE.SpriteMaterial({ map: softDot(), transparent: true, opacity: 0.4, depthWrite: false, color: '#FFFFFF' });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Sprite(mat.clone());
    steam.add(s);
  }
  g.add(steam);
  steam.userData.extra = true; // vapor: se oculta en calidad baja
  g.userData.update = (t) => {
    steam.children.forEach((s, i) => {
      const c = (t * 0.45 + i / 5) % 1;
      s.position.set(Math.sin(t * 1.7 + i * 2) * 0.02 * c, 0.11 + c * 0.32, 0);
      s.scale.setScalar(0.05 + c * 0.1);
      s.material.opacity = Math.sin(c * Math.PI) * 0.42;
    });
  };
  return g;
}

export function roseVase(mats, { petals = '#E07C93', count = 5 } = {}) {
  const g = new THREE.Group();
  const vase = lathe([[0.001, 0], [0.05, 0], [0.07, 0.06], [0.05, 0.16], [0.035, 0.2], [0.042, 0.22], [0.001, 0.2]], mats.glass, 24);
  g.add(vase);
  const stemMat = std('#5E8A5A', { roughness: 0.6 });
  const roseMat = std(petals, { roughness: 0.6 });
  const roseLight = std('#F4B6C3', { roughness: 0.6 });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const lean = 0.18;
    const stem = new THREE.Group();
    stem.position.set(0, 0.04, 0);
    stem.rotation.set(Math.sin(a) * lean, 0, Math.cos(a) * lean);
    at(cyl(0.004, 0.004, 0.3, stemMat, 5), 0, 0.15, 0, stem);
    const bloom = sph(0.032, i % 2 ? roseLight : roseMat, 12, 10);
    bloom.scale.set(1, 0.85, 1);
    at(bloom, 0, 0.31, 0, stem);
    at(torus(0.024, 0.009, i % 2 ? roseLight : roseMat, 6, 12), 0, 0.322, 0, stem).rotation.x = Math.PI / 2;
    g.add(stem);
  }
  return g;
}

function appointmentBook(mats) {
  const g = new THREE.Group();
  const cover = box(0.34, 0.012, 0.24, std('#E5B7C1', { roughness: 0.6 }), 0.004);
  at(cover, 0, 0.006, 0, g);
  const pages = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), new THREE.MeshStandardMaterial({ map: toTexture(agendaCanvas()), roughness: 0.8 }));
  pages.rotation.x = -Math.PI / 2;
  at(pages, 0, 0.0135, 0, g);
  const pen = cyl(0.005, 0.005, 0.15, mats.gold, 8);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.4;
  at(pen, 0.05, 0.02, 0.07, g);
  return g;
}

function agendaCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 352;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, 512, 352);
  ctx.fillStyle = '#E9D9C6';
  ctx.fillRect(254, 0, 4, 352);
  ctx.strokeStyle = 'rgba(94,93,89,0.25)';
  for (let y = 60; y < 340; y += 30) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(236, y);
    ctx.moveTo(276, y);
    ctx.lineTo(492, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#A64B5E';
  ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText('Citas', 24, 40);
  const cols = ['#E8B9C3', '#D9C29A', '#C5D6BC', '#E8B9C3', '#D9C29A'];
  cols.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(24 + (i % 2) * 260, 68 + i * 52, 140 + (i % 3) * 30, 18);
  });
  return c;
}

function framedDiploma(tex, mats) {
  const g = new THREE.Group();
  at(box(1.12, 1.4, 0.06, mats.gold, 0.015), 0, 0, 0, g);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  at(paper, 0, 0, 0.032, g);
  // luz de cuadro
  at(box(0.5, 0.035, 0.05, mats.gold, 0.01), 0, 0.78, 0.12, g);
  at(box(0.06, 0.04, 0.1, mats.gold), 0, 0.76, 0.06, g);
  at(box(0.44, 0.012, 0.02, mats.led), 0, 0.76, 0.13, g).userData.noShadow = true;
  return g;
}

function studyConsole(mats) {
  const g = new THREE.Group();
  at(box(2.4, 0.06, 0.46, mats.marble, 0.02), 0, 0.86, 0, g);
  [-1.1, 1.1].forEach((x) => {
    at(box(0.05, 0.84, 0.05, mats.gold), x, 0.42, -0.17, g);
    at(box(0.05, 0.84, 0.05, mats.gold), x, 0.42, 0.17, g);
    at(box(0.05, 0.04, 0.4, mats.gold), x, 0.04, 0, g);
  });
  at(box(2.2, 0.03, 0.36, mats.walnut, 0.01), 0, 0.3, 0, g);
  // libros de pie
  const spines = ['#C9A15E', '#E9C3CB', '#D8CBBE', '#2B2420', '#F6EFE6', '#A64B5E', '#9AAE8F'];
  spines.forEach((c, i) => {
    const h = 0.24 + (i % 3) * 0.04;
    at(box(0.045, h, 0.2, std(c, { roughness: 0.65 }), 0.004), -0.95 + i * 0.052, 0.89 + h / 2, 0, g).rotation.z = i === 6 ? -0.25 : 0;
  });
  // libros apilados abajo
  ['#E9C3CB', '#F6EFE6', '#C9A15E'].forEach((c, i) => at(box(0.34 - i * 0.03, 0.05, 0.24, std(c), 0.006), 0.7, 0.34 + i * 0.05, 0, g));
  // microscopio (Bachiller en Ciencias)
  const mic = new THREE.Group();
  at(mic, 0.55, 0.89, 0, g);
  at(box(0.16, 0.025, 0.2, mats.ivory, 0.01), 0, 0.0125, 0, mic);
  const arm = box(0.04, 0.26, 0.06, mats.ivory, 0.015);
  arm.rotation.x = 0.3;
  at(arm, 0, 0.14, -0.06, mic);
  at(box(0.12, 0.015, 0.1, mats.blackMatte), 0, 0.1, 0.02, mic);
  const tubeM = cyl(0.022, 0.026, 0.18, mats.chrome, 16);
  tubeM.rotation.x = -0.35;
  at(tubeM, 0, 0.28, 0.0, mic);
  at(cyl(0.016, 0.016, 0.05, mats.blackMatte, 12), 0, 0.38, -0.035, mic).rotation.x = -0.35;
  // lámpara de lectura
  const lamp = new THREE.Group();
  at(lamp, 0.0, 0.89, -0.05, g);
  at(cyl(0.07, 0.08, 0.02, mats.gold, 20), 0, 0.01, 0, lamp);
  at(cyl(0.008, 0.008, 0.4, mats.gold, 8), 0, 0.21, 0, lamp);
  const shade = lathe([[0.04, 0], [0.11, -0.12], [0.1, -0.13]], new THREE.MeshStandardMaterial({ color: PALETTE.blush, roughness: 0.6, side: THREE.DoubleSide }), 24);
  at(shade, 0, 0.5, 0, lamp);
  at(sph(0.03, mats.led, 10, 8), 0, 0.4, 0, lamp);
  return g;
}

function retailShelf(mats) {
  const g = new THREE.Group();
  const W = 1.6;
  const H = 2.45;
  // marco en arco lacado rosa
  at(box(W, 0.12, 0.36, mats.lacquerBlush, 0.02), 0, 0.06, 0, g);
  at(box(0.08, H, 0.36, mats.lacquerBlush, 0.02), -W / 2 + 0.04, H / 2, 0, g);
  at(box(0.08, H, 0.36, mats.lacquerBlush, 0.02), W / 2 - 0.04, H / 2, 0, g);
  const arch = torus(W / 2 - 0.04, 0.05, mats.lacquerBlush, 10, 40, Math.PI);
  arch.scale.set(1, 1, 3.4);
  at(arch, 0, H, 0, g);
  at(box(W - 0.1, H + 0.5, 0.02, mats.wainscot), 0, (H + 0.5) / 2, -0.17, g);
  at(box(0.012, H - 0.2, 0.012, mats.led), -W / 2 + 0.1, H / 2, 0.12, g).userData.noShadow = true;
  // repisas de vidrio con productos
  const colors = ['#FFFFFF', '#F2D2D8', '#E6CDA0', '#D8E2D3', '#2B2420', '#F6EFE6'];
  const r = (i) => ((i * 9301 + 49297) % 233280) / 233280;
  for (let s = 0; s < 4; s++) {
    const y = 0.42 + s * 0.52;
    at(box(W - 0.18, 0.02, 0.3, mats.glass), 0, y, 0, g).userData.noShadow = true;
    at(box(W - 0.18, 0.012, 0.012, mats.gold), 0, y, 0.15, g);
    for (let b = 0; b < 5; b++) {
      const x = -0.52 + b * 0.26;
      const mat = std(colors[(s * 2 + b) % colors.length], { roughness: 0.22 });
      const kind = (s + b) % 3;
      if (kind === 0) {
        at(lathe([[0.001, 0], [0.04, 0], [0.042, 0.15], [0.018, 0.17], [0.012, 0.2], [0.001, 0.2]], mat, 16), x, y + 0.01, 0, g);
        at(cyl(0.008, 0.008, 0.04, mats.gold, 8), x, y + 0.23, 0, g);
      } else if (kind === 1) {
        at(cyl(0.055, 0.055, 0.075, mat, 20), x, y + 0.048, 0, g);
        at(cyl(0.057, 0.057, 0.025, mats.gold, 20), x, y + 0.098, 0, g);
      } else {
        at(box(0.07, 0.17 + r(s + b) * 0.04, 0.05, mat, 0.012), x, y + 0.1, 0, g);
        at(cyl(0.012, 0.016, 0.03, mats.blackMatte, 10), x, y + 0.2 + r(s + b) * 0.04, 0, g);
      }
    }
  }
  return g;
}
