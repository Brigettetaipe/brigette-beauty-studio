import * as THREE from 'three';
import { box, cyl, sph, torus, lathe, tube, at, std, toTexture } from '../kit.js';
import { signCanvas, tvSlides } from '../materials.js';
import { createSittingDog, createLyingDog, petBed } from '../characters.js';
import { roseVase } from './receptionZone.js';
import { ROOM } from '../architecture.js';

// Zona 02: Sala de espera con sillones rosa pálido, TV, zona de comida y los perritos
export function buildWaitingZone(ctx) {
  const { scene, mats, register, updaters, apoyos } = ctx;
  const zone = new THREE.Group();
  scene.add(zone);
  const wallZ = ROOM.back + 0.06;

  // ---- Televisor con lookbook ----
  const tv = new THREE.Group();
  at(tv, -1.4, 2.25, wallZ + 0.04, zone);
  at(box(2.12, 1.22, 0.05, mats.blackMatte, 0.015), 0, 0, 0, tv);
  const slides = tvSlides();
  const screenA = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.15), new THREE.MeshBasicMaterial({ map: slides[0], toneMapped: false }));
  const screenB = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.15), new THREE.MeshBasicMaterial({ map: slides[1], toneMapped: false, transparent: true, opacity: 0 }));
  at(screenA, 0, 0, 0.027, tv);
  at(screenB, 0, 0, 0.028, tv);
  [screenA, screenB].forEach((s) => {
    s.userData.noShadow = true;
    s.userData.noJuntar = true; // cambian de imagen: quedan sueltas
    s.material.userData.sinCompartir = true;
  });
  at(box(2.2, 1.3, 0.01, mats.ledPink), 0, 0, -0.03, tv).userData.noShadow = true;
  // consola bajo el TV
  const media = new THREE.Group();
  at(media, -1.4, 0, -3.92, zone);
  apoyos.push(media);
  at(box(2.2, 0.5, 0.42, mats.lacquer, 0.03), 0, 0.3, 0, media);
  [-0.55, 0, 0.55].forEach((x) => {
    at(box(0.66, 0.4, 0.01, mats.lacquerBlush, 0.01), x, 0.3, 0.212, media);
    at(cyl(0.01, 0.01, 0.12, mats.gold, 8), x + 0.25, 0.3, 0.225, media);
  });
  [-0.95, 0.95].forEach((x) => at(cyl(0.02, 0.012, 0.05, mats.gold, 10), x, 0.025, 0, media));
  // velas y jarrón sobre la consola
  const candleMat = std('#FFF8EE', { roughness: 0.8 });
  [[-0.8, 0.14], [-0.68, 0.1]].forEach(([x, h]) => {
    at(cyl(0.04, 0.04, h, candleMat, 16), x, 0.55 + h / 2, 0.02, media);
    at(sph(0.012, mats.led, 8, 6), x, 0.57 + h, 0.02, media).scale.set(1, 1.8, 1);
  });
  at(roseVase(mats, { petals: '#F2B3C1', count: 4 }), 0.75, 0.55, 0, media);
  let slideIdx = 0;
  let lastSwap = 0;
  updaters.push((t) => {
    const period = 4.5;
    const k = Math.floor(t / period);
    if (k !== lastSwap) {
      lastSwap = k;
      slideIdx = (slideIdx + 1) % slides.length;
      screenA.material.map = screenB.material.map;
      screenB.material.map = slides[(slideIdx + 1) % slides.length];
      screenA.material.needsUpdate = screenB.material.needsUpdate = true;
    }
    const f = (t % period) / period;
    screenB.material.opacity = f > 0.82 ? (f - 0.82) / 0.18 : 0;
  });
  screenA.material.map = slides[0];
  screenB.material.map = slides[1];
  register(tv, 'tv', 'Televisor en Sala de Espera', 'Entretenimiento & Lookbooks', { y: 3.1 });

  // ---- Alfombra, sillones y mesa de centro ----
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), mats.rug);
  rug.rotation.x = -Math.PI / 2;
  at(rug, -1.4, 0.008, -0.55, zone);
  rug.receiveShadow = true;
  rug.userData.noCast = true;

  const sofaL = curvedSofa(mats, 2.0);
  at(sofaL, -3.55, 0, -0.75, zone).rotation.y = Math.PI / 2 - 0.25;
  const sofaR = curvedSofa(mats, 1.15);
  at(sofaR, 0.75, 0, -0.85, zone).rotation.y = -Math.PI / 2 + 0.3;
  apoyos.push(sofaL, sofaR);
  // cojines
  [[-3.4, 0.62, -1.25], [-3.42, 0.62, -0.15]].forEach(([x, y, z], i) => {
    const c = sph(0.17, i ? mats.velvetRose : mats.cream, 16, 12);
    c.scale.set(0.45, 1, 1);
    at(c, x, y, z, zone).rotation.y = 0.2;
  });

  const table = coffeeTable(mats);
  at(table, -1.4, 0, -0.6, zone);
  apoyos.push(table);
  register(table, 'reading', 'Rincón de Lectura', 'Pasión por los Libros', { y: 1.0 });

  // lámpara de arco dorada junto al sillón
  const arc = new THREE.Group();
  at(arc, -4.5, 0, -2.4, zone);
  at(cyl(0.18, 0.2, 0.05, mats.marble, 28), 0, 0.025, 0, arc);
  at(tube([[0, 0.05, 0], [0, 1.6, 0], [0.4, 2.35, 0.3], [1.1, 2.45, 0.75], [1.45, 2.2, 0.95]], 0.016, mats.gold, 40, 8), 0, 0, 0, arc);
  const shade = lathe([[0.03, 0], [0.14, -0.12], [0.2, -0.2], [0.195, -0.21]], new THREE.MeshStandardMaterial({ color: '#C9A15E', metalness: 1, roughness: 0.3, side: THREE.DoubleSide }), 28);
  at(shade, 1.45, 2.2, 0.95, arc);
  at(sph(0.06, mats.led, 12, 10), 1.45, 2.06, 0.95, arc);
  arc.traverse((o) => (o.userData.noCast = true));

  // ---- Zona de comida ----
  const food = foodBar(mats);
  at(food, 2.55, 0, -3.72, zone);
  apoyos.push(food);
  register(food, 'foodZone', 'Zona de Comida & Snacks', 'Café, Postres y Bebidas', { y: 1.55, z: -3.3 });

  // ---- Docky y Boby en sus camitas ----
  const dogs = new THREE.Group();
  zone.add(dogs);
  const bedD = petBed('#EFC3CC', mats);
  at(bedD, 1.45, 0, 0.45, dogs);
  const docky = createSittingDog({ coat: '#D29A5E', ears: '#9C6434', belly: '#F2D9B8', collar: '#D86C86', letter: 'D' });
  at(docky, 1.45, 0.1, 0.42, dogs).rotation.y = -0.35;
  docky.scale.setScalar(1.05);
  const bedB = petBed('#C9D6C2', mats);
  at(bedB, 2.8, 0, 0.7, dogs);
  const boby = createLyingDog({ coat: '#F1E6D6', ears: '#9A6E4E', belly: '#FBF6EE', collar: '#D86C86', letter: 'B' });
  at(boby, 2.8, 0.09, 0.67, dogs).rotation.y = -0.7;
  updaters.push(docky.userData.update, boby.userData.update);
  apoyos.push(bedD, bedB);
  // hueso de juguete y platito de agua
  const bone = new THREE.Group();
  at(bone, 0.75, 0.03, 1.05, dogs).rotation.y = 0.6;
  const boneMat = std('#FFFFFF', { roughness: 0.7 });
  at(cyl(0.022, 0.022, 0.16, boneMat, 10), 0, 0, 0, bone).rotation.z = Math.PI / 2;
  [-0.085, 0.085].forEach((x) => {
    at(sph(0.03, boneMat, 10, 8), x, 0, 0.02, bone);
    at(sph(0.03, boneMat, 10, 8), x, 0, -0.02, bone);
  });
  const bowl = lathe([[0.001, 0], [0.1, 0], [0.12, 0.06], [0.1, 0.065], [0.08, 0.02], [0.001, 0.02]], mats.lacquerBlush, 28);
  at(bowl, 3.55, 0, 0.1, dogs);
  at(cyl(0.085, 0.085, 0.004, new THREE.MeshStandardMaterial({ color: '#BFE0EC', roughness: 0.05, transparent: true, opacity: 0.8 }), 24), 3.55, 0.045, 0.1, dogs);
  register(dogs, 'dogs', 'Docky & Boby en sus Camitas', 'Mascotas del Estudio', { y: 1.0, x: 2.1, z: 0.6 });

  return zone;
}

// Sillón curvo de terciopelo rosa pálido, mirando a +Z
function curvedSofa(mats, width) {
  const g = new THREE.Group();
  const depth = 0.85;
  at(box(width, 0.2, depth, mats.taupe, 0.05), 0, 0.17, 0, g);
  at(box(width - 0.06, 0.2, depth - 0.08, mats.velvet, 0.09), 0, 0.37, 0.03, g);
  // respaldo redondeado y capitoné con canales
  const backH = 0.58;
  const channels = Math.max(3, Math.round(width / 0.28));
  for (let i = 0; i < channels; i++) {
    const w = (width - 0.1) / channels;
    const x = -width / 2 + 0.05 + w * (i + 0.5);
    at(box(w - 0.015, backH, 0.22, mats.velvet, 0.09), x, 0.5 + backH / 2 - 0.08, -depth / 2 + 0.11, g).rotation.x = -0.08;
  }
  // brazos curvos
  [-1, 1].forEach((s) => {
    const arm = box(0.2, 0.44, depth, mats.velvet, 0.09);
    at(arm, s * (width / 2 - 0.06), 0.42, 0, g);
  });
  // patas doradas
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => at(cyl(0.022, 0.014, 0.08, mats.gold, 10), sx * (width / 2 - 0.12), 0.04, sz * (depth / 2 - 0.1), g)));
  return g;
}

function coffeeTable(mats) {
  const g = new THREE.Group();
  at(cyl(0.62, 0.62, 0.05, mats.marble, 48), 0, 0.44, 0, g);
  at(torus(0.62, 0.012, mats.gold, 6, 48), 0, 0.44, 0, g).rotation.x = Math.PI / 2;
  at(lathe([[0.001, 0], [0.32, 0], [0.3, 0.03], [0.14, 0.2], [0.12, 0.42], [0.001, 0.42]], mats.gold, 32), 0, 0, 0, g);
  // libros de cuidado personal, ciencia cosmética y literatura
  [['#E9C3CB', 0.34, 0.24], ['#F6EFE6', 0.3, 0.22], ['#C9A15E', 0.27, 0.2]].forEach(([c, w, d], i) => {
    at(box(w, 0.045, d, std(c, { roughness: 0.6 }), 0.008), -0.18, 0.49 + i * 0.047, 0.05, g).rotation.y = 0.25 * i - 0.1;
  });
  const open = new THREE.Group();
  at(open, 0.2, 0.47, 0.12, g).rotation.y = -0.4;
  [-1, 1].forEach((s) => {
    const page = box(0.16, 0.012, 0.22, std('#FFFDF8', { roughness: 0.9 }), 0.004);
    page.rotation.z = s * 0.08;
    at(page, s * 0.08, 0.01, 0, open);
  });
  at(roseVase(mats, { petals: '#E58FA4', count: 3 }), 0.25, 0.465, -0.25, g);
  return g;
}

function foodBar(mats) {
  const g = new THREE.Group();
  const W = 1.9;
  at(box(W, 0.92, 0.6, mats.lacquer, 0.03), 0, 0.46, 0, g);
  const n = 18;
  const flutes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 6), mats.lacquerBlush, n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    m.makeTranslation(-W / 2 + 0.1 + i * ((W - 0.2) / (n - 1)), 0.48, 0.3);
    flutes.setMatrixAt(i, m);
  }
  g.add(flutes);
  at(box(W + 0.12, 0.05, 0.7, mats.marble, 0.02), 0, 0.945, 0.02, g);
  const top = 0.97;
  // cúpula de vidrio con macarons y cupcakes
  at(lathe([[0.001, 0], [0.22, 0], [0.22, 0.015], [0.04, 0.03], [0.03, 0.1], [0.001, 0.1]], mats.gold, 32), -0.55, top, 0.05, g);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.glass);
  dome.scale.set(1, 1.25, 1);
  at(dome, -0.55, top + 0.115, 0.05, g);
  at(sph(0.02, mats.gold, 10, 8), -0.55, top + 0.385, 0.05, g);
  const macColors = ['#F4A9B8', '#E6CDA0', '#C5D6BC', '#F7E3A8', '#D9B4E0'];
  macColors.forEach((c, i) => {
    const a = (i / macColors.length) * Math.PI * 2;
    const mac = new THREE.Group();
    at(mac, -0.55 + Math.cos(a) * 0.1, top + 0.13, 0.05 + Math.sin(a) * 0.1, g);
    const shell = std(c, { roughness: 0.55 });
    at(cyl(0.032, 0.03, 0.016, shell, 16), 0, 0, 0, mac);
    at(cyl(0.028, 0.028, 0.01, std('#FFF6EE'), 16), 0, 0.012, 0, mac);
    at(cyl(0.03, 0.032, 0.016, shell, 16), 0, 0.024, 0, mac);
  });
  // cupcakes
  [[-0.12, 0.18], [0.02, 0.2]].forEach(([x, z], i) => {
    const cc = new THREE.Group();
    at(cc, x, top, z, g);
    at(lathe([[0.001, 0], [0.035, 0], [0.045, 0.05], [0.001, 0.05]], std(i ? '#F2D2D8' : '#E6CDA0'), 16), 0, 0, 0, cc);
    const frost = sph(0.045, std(i ? '#FFFFFF' : '#F4A9B8', { roughness: 0.5 }), 14, 10);
    frost.scale.set(1, 0.75, 1);
    at(frost, 0, 0.065, 0, cc);
    at(sph(0.012, std('#C8364E', { roughness: 0.3 }), 8, 6), 0, 0.1, 0, cc);
  });
  // cafetera espresso cromada
  const esp = new THREE.Group();
  at(esp, 0.55, top, -0.08, g);
  at(box(0.36, 0.34, 0.3, mats.chrome, 0.04), 0, 0.17, 0, esp);
  at(box(0.3, 0.05, 0.26, mats.blackMatte, 0.01), 0, 0.37, 0, esp);
  at(box(0.28, 0.02, 0.12, mats.blackMatte), 0, 0.02, 0.16, esp);
  at(cyl(0.04, 0.04, 0.05, mats.blackMatte, 14), 0, 0.2, 0.17, esp);
  at(cyl(0.035, 0.03, 0.06, mats.ceramic, 14), 0, 0.06, 0.18, esp);
  at(sph(0.012, mats.led, 8, 6), 0.12, 0.28, 0.152, esp);
  // tazas apiladas y frascos de té
  for (let i = 0; i < 3; i++) at(lathe([[0.001, 0], [0.03, 0], [0.042, 0.06], [0.038, 0.06], [0.001, 0.02]], mats.lacquerBlush, 16), 0.15, top + i * 0.045, 0.12, g);
  ['#C9A15E', '#9AAE8F', '#D86C86'].forEach((c, i) => {
    at(cyl(0.045, 0.045, 0.14, mats.glass, 16), 0.88 - i * 0.0, top + 0.07, 0.17 - i * 0.12, g).userData.noShadow = true;
    at(cyl(0.04, 0.04, 0.09, std(c, { roughness: 0.9 }), 16), 0.88, top + 0.045, 0.17 - i * 0.12, g);
    at(cyl(0.047, 0.047, 0.025, mats.gold, 16), 0.88, top + 0.15, 0.17 - i * 0.12, g);
  });
  // repisas flotantes y letrero
  [1.7, 2.15].forEach((y, i) => {
    at(box(1.5, 0.04, 0.24, mats.oak, 0.01), 0, y, -0.15, g);
    for (let k = 0; k < 4; k++) {
      const x = -0.55 + k * 0.36;
      if ((k + i) % 2) at(lathe([[0.001, 0], [0.05, 0], [0.06, 0.1], [0.055, 0.1], [0.001, 0.03]], mats.ceramic, 18), x, y + 0.02, -0.15, g);
      else {
        at(cyl(0.05, 0.05, 0.16, mats.glass, 16), x, y + 0.1, -0.15, g).userData.noShadow = true;
        at(cyl(0.045, 0.045, 0.1, std(['#E6CDA0', '#F4A9B8'][i]), 16), x, y + 0.07, -0.15, g);
      }
    }
  });
  const tex = toTexture(signCanvas('Zona de Comida', 'Snacks, café & bebidas', { w: 1000, h: 260 }));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.39), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  at(sign, 0, 2.7, -0.17, g);
  at(box(1.58, 0.46, 0.03, mats.gold, 0.01), 0, 2.7, -0.19, g);
  return g;
}
