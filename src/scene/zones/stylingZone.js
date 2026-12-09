import * as THREE from 'three';
import { box, cyl, sph, cap, torus, lathe, tube, at, std, phys, toTexture, labelSprite, makeCanvas } from '../kit.js';
import { signCanvas } from '../materials.js';
import { ROOM } from '../architecture.js';

// Zona 03: dos estaciones de estilismo con sillas negras y las 6 habilidades en 3D
export function buildStylingZone(ctx) {
  const { scene, mats, register, updaters, apoyos } = ctx;
  const zone = new THREE.Group();
  scene.add(zone);
  const wallZ = ROOM.back + 0.06;

  [6.35, 10.95].forEach((x, i) => {
    const st = stylingStation(mats, i, apoyos);
    at(st, x, 0, wallZ, zone);
    register(st, 'stylingStation', `Estación de Estilismo 0${i + 1}`, 'Silla Negra, Carrito & Tomacorrientes', { y: 3.55, x: x });
  });

  // Encabezado de habilidades
  const tex = toTexture(signCanvas('Habilidades Integrales', 'Técnica, ciencia y estética', { w: 1200, h: 280 }));
  const head = new THREE.Group();
  at(head, 8.65, 3.75, wallZ + 0.02, zone);
  at(box(2.9, 0.72, 0.04, mats.gold, 0.01), 0, 0, 0, head);
  at(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.65), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })), 0, 0, 0.025, head);

  // Seis esculturas de habilidades flotando
  const skills = [
    { key: 'skillHair', label: 'Estilismo & Corte', make: scissors },
    { key: 'skillColor', label: 'Colorimetría', make: colorBowl },
    { key: 'skillNails', label: 'Manicura & Pedicura', make: polishBottle },
    { key: 'skillFacial', label: 'Estética Facial', make: serumDropper },
    { key: 'skillWax', label: 'Depilación', make: waxPot },
    { key: 'skillMakeup', label: 'Maquillaje', make: lipstick }
  ];
  const ringMat = mats.gold;
  const haloMat = new THREE.SpriteMaterial({ map: haloTexture(), transparent: true, depthWrite: false, opacity: 0.9 });
  const discMat = new THREE.MeshStandardMaterial({ color: '#FBF3F0', roughness: 0.35, transparent: true, opacity: 0.92 });
  skills.forEach((s, i) => {
    const node = new THREE.Group();
    node.userData.movil = true; // flota y gira: no se junta con el resto
    const baseY = i % 2 ? 2.7 : 2.48;
    at(node, 5.55 + i * 1.24, baseY, -0.3, zone);
    const spin = new THREE.Group();
    spin.userData.movil = true;
    node.add(spin);
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(0.9);
    halo.position.z = -0.12;
    spin.add(halo);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.29, 32), discMat);
    disc.position.z = -0.08;
    spin.add(disc);
    const ring = torus(0.3, 0.016, ringMat, 8, 64);
    spin.add(ring);
    const emblem = s.make(mats);
    emblem.scale.setScalar(1.35);
    emblem.userData.movil = true;
    node.userData.juntarDentro = [emblem]; // sus piezas sí se juntan entre ellas
    spin.add(emblem);
    const label = labelSprite(s.label, { width: 0.95 });
    label.position.set(0, -0.45, 0);
    node.add(label);
    register(node, s.key, s.label, 'Habilidad 3D · clic para ver', { hotspot: false });
    const phase = i * 1.1;
    updaters.push((t) => {
      node.position.y = baseY + Math.sin(t * 1.4 + phase) * 0.06;
      emblem.rotation.y = t * 0.6 + phase;
      spin.rotation.y = Math.sin(t * 0.7 + phase) * 0.35;
    });
  });

  return zone;
}

function stylingStation(mats, idx, apoyos = []) {
  const g = new THREE.Group();
  // espejo alto con tiras LED finas
  const mirror = new THREE.Group();
  at(mirror, 0, 2.15, 0.03, g);
  at(box(1.18, 1.95, 0.05, mats.gold, 0.06), 0, 0, 0, mirror);
  at(box(1.08, 1.85, 0.02, mats.mirror, 0.05), 0, 0, 0.03, mirror);
  [-0.6, 0.6].forEach((x) => at(box(0.018, 1.75, 0.02, mats.led), x, 0, 0.05, mirror).userData.noShadow = true);
  at(box(1.12, 0.018, 0.02, mats.led), 0, 0.99, 0.05, mirror).userData.noShadow = true;
  // tocador flotante
  at(box(1.5, 0.06, 0.5, mats.marble, 0.02), 0, 0.98, 0.27, g);
  at(box(1.4, 0.22, 0.45, mats.lacquer, 0.03), 0, 0.84, 0.25, g);
  at(box(0.5, 0.015, 0.015, mats.gold), 0, 0.84, 0.48, g);
  // tomacorrientes accesibles
  [-0.6, 0.6].forEach((x) => {
    const plate = new THREE.Group();
    at(plate, x, 1.22, 0.01, g);
    at(box(0.1, 0.13, 0.015, mats.ivory, 0.01), 0, 0, 0, plate);
    [-0.025, 0.025].forEach((y) => at(cyl(0.017, 0.017, 0.01, mats.blackMatte, 12), 0, y, 0.008, plate).rotation.x = Math.PI / 2);
  });
  // productos y herramientas sobre el tocador
  const top = 1.01;
  at(lathe([[0.001, 0], [0.04, 0], [0.045, 0.14], [0.02, 0.17], [0.001, 0.17]], std('#2B2420', { roughness: 0.3 }), 16), -0.5, top, 0.3, g);
  at(cyl(0.012, 0.012, 0.05, mats.gold, 8), -0.5, top + 0.19, 0.3, g);
  at(lathe([[0.001, 0], [0.04, 0], [0.04, 0.12], [0.001, 0.12]], mats.lacquerBlush, 16), -0.35, top, 0.32, g);
  // vaso con peines y brochas
  at(cyl(0.05, 0.045, 0.12, mats.ceramic, 18), 0.42, top + 0.06, 0.3, g);
  [-0.02, 0.02, 0].forEach((dx, k) => {
    const b = cyl(0.006, 0.006, 0.18, k ? mats.blackMatte : mats.gold, 6);
    b.rotation.z = dx * 6;
    at(b, 0.42 + dx, top + 0.15, 0.3 + (k - 1) * 0.015, g);
  });
  // silla negra hidráulica
  const chair = stylingChair(mats);
  at(chair, 0.05, 0, 1.35, g).rotation.y = Math.PI + (idx ? -0.35 : 0.35);
  apoyos.push(chair);
  // carrito auxiliar rodante
  const cart = toolCart(mats);
  at(cart, idx ? -0.98 : 0.98, 0, 0.75, g);
  apoyos.push(cart);
  return g;
}

export function stylingChair(mats) {
  const g = new THREE.Group();
  // base redonda cromada y pistón
  at(cyl(0.3, 0.32, 0.05, mats.chrome, 36), 0, 0.025, 0, g);
  at(cyl(0.06, 0.08, 0.36, mats.chrome, 18), 0, 0.23, 0, g);
  at(cyl(0.09, 0.07, 0.06, mats.blackMatte, 18), 0, 0.42, 0, g);
  // asiento acolchado
  at(box(0.56, 0.14, 0.54, mats.leather, 0.06), 0, 0.52, 0, g);
  // respaldo
  const back = box(0.52, 0.62, 0.12, mats.leather, 0.06);
  at(back, 0, 0.9, -0.26, g).rotation.x = -0.12;
  at(box(0.32, 0.12, 0.1, mats.leather, 0.04), 0, 1.25, -0.3, g);
  // brazos con detalle cromado
  [-1, 1].forEach((s) => {
    at(box(0.08, 0.06, 0.46, mats.leather, 0.03), s * 0.31, 0.74, 0.01, g);
    at(box(0.03, 0.2, 0.03, mats.chrome, 0.01), s * 0.31, 0.62, 0.15, g);
    at(box(0.03, 0.2, 0.03, mats.chrome, 0.01), s * 0.31, 0.62, -0.15, g);
  });
  // reposapiés
  at(box(0.4, 0.03, 0.14, mats.chrome, 0.01), 0, 0.25, 0.42, g).rotation.x = 0.3;
  at(cyl(0.012, 0.012, 0.3, mats.chrome, 8), 0, 0.37, 0.33, g).rotation.x = 0.7;
  return g;
}

function toolCart(mats) {
  const g = new THREE.Group();
  [0.18, 0.5, 0.82].forEach((y) => {
    at(box(0.46, 0.03, 0.36, mats.lacquer, 0.015), 0, y, 0, g);
    at(box(0.47, 0.04, 0.37, mats.gold, 0.01), 0, y - 0.015, 0, g).scale.set(1, 0.3, 1);
  });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    at(cyl(0.012, 0.012, 0.8, mats.gold, 8), sx * 0.21, 0.48, sz * 0.16, g);
    at(sph(0.03, mats.blackMatte, 10, 8), sx * 0.21, 0.05, sz * 0.16, g);
  });
  // secador
  const dryer = new THREE.Group();
  at(dryer, -0.06, 0.88, 0.02, g).rotation.y = 0.5;
  const body = cyl(0.055, 0.06, 0.22, std('#F2D2D8', { roughness: 0.35 }), 18);
  body.rotation.z = Math.PI / 2;
  at(body, 0, 0.06, 0, dryer);
  at(cyl(0.04, 0.03, 0.06, mats.blackMatte, 14), -0.14, 0.06, 0, dryer).rotation.z = Math.PI / 2;
  at(cap(0.025, 0.12, std('#F2D2D8', { roughness: 0.35 }), 6, 10), 0.03, -0.04, 0, dryer).rotation.z = 0.15;
  // plancha
  const iron = new THREE.Group();
  at(iron, 0.12, 0.84, -0.02, g).rotation.y = -0.3;
  [-0.012, 0.012].forEach((z) => at(box(0.26, 0.016, 0.03, mats.blackMatte, 0.006), 0, 0.01, z, iron));
  at(box(0.09, 0.02, 0.06, mats.gold, 0.006), -0.1, 0.012, 0, iron);
  // cepillos redondos en la repisa del medio
  for (let i = 0; i < 3; i++) {
    const br = new THREE.Group();
    at(br, -0.12 + i * 0.12, 0.54, 0.05, g).rotation.y = 0.3 * i;
    const bristle = cyl(0.025, 0.025, 0.12, std(i % 2 ? '#2B2420' : '#E9C3CB', { roughness: 0.9 }), 10);
    bristle.rotation.z = Math.PI / 2;
    at(bristle, 0, 0.025, 0, br);
    const handle = cyl(0.009, 0.009, 0.12, mats.blackMatte, 8);
    handle.rotation.z = Math.PI / 2;
    at(handle, 0.12, 0.025, 0, br);
  }
  // toallas dobladas abajo
  ['towel', 'towelBlush'].forEach((k, i) => at(box(0.36, 0.06, 0.26, mats[k], 0.02), 0, 0.225 + i * 0.062, 0, g));
  // cable en espiral del secador
  at(tube([[-0.2, 0.9, 0.0], [-0.26, 0.7, 0.05], [-0.24, 0.55, 0.12], [-0.2, 0.4, 0.15]], 0.006, mats.blackMatte, 24, 6), 0, 0, 0, g);
  return g;
}

// ---------- Emblemas de habilidades ----------

function scissors(mats) {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => {
    const half = new THREE.Group();
    half.rotation.z = s * 0.32;
    g.add(half);
    const blade = box(0.03, 0.24, 0.012, mats.chrome, 0.006);
    at(blade, 0, 0.09, 0, half);
    const handle = torus(0.045, 0.011, mats.gold, 8, 20);
    at(handle, 0, -0.08, 0, half);
  });
  at(sph(0.016, mats.gold, 10, 8), 0, 0, 0.01, g);
  return g;
}

function colorBowl(mats) {
  const g = new THREE.Group();
  const bowl = lathe([[0.001, -0.04], [0.08, -0.04], [0.11, 0.04], [0.1, 0.045], [0.07, -0.025], [0.001, -0.03]], std('#2B2420', { roughness: 0.3 }), 28);
  g.add(bowl);
  at(cyl(0.085, 0.085, 0.01, std('#B5643F', { roughness: 0.6 }), 24), 0, 0.02, 0, g);
  const brush = new THREE.Group();
  brush.rotation.z = -0.7;
  at(brush, 0.05, 0.08, 0, g);
  at(box(0.025, 0.2, 0.012, mats.blackMatte, 0.004), 0, 0.06, 0, brush);
  at(box(0.04, 0.05, 0.018, std('#F7F2EA', { roughness: 0.9 }), 0.006), 0, -0.06, 0, brush);
  return g;
}

function polishBottle(mats) {
  const g = new THREE.Group();
  at(box(0.12, 0.12, 0.08, phys({ color: '#D84B6A', roughness: 0.05, clearcoat: 1 }), 0.03), 0, -0.04, 0, g);
  at(cyl(0.025, 0.03, 0.03, mats.gold, 14), 0, 0.035, 0, g);
  at(cyl(0.022, 0.022, 0.11, mats.blackMatte, 14), 0, 0.105, 0, g);
  return g;
}

function serumDropper(mats) {
  const g = new THREE.Group();
  at(lathe([[0.001, -0.12], [0.06, -0.12], [0.065, -0.1], [0.065, 0.03], [0.03, 0.06], [0.001, 0.06]], phys({ color: '#E8C48A', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), 24), 0, 0, 0, g);
  at(cyl(0.03, 0.03, 0.04, mats.gold, 14), 0, 0.08, 0, g);
  at(cap(0.022, 0.05, std('#F7F2EA', { roughness: 0.6 }), 6, 10), 0, 0.14, 0, g);
  const leaf = sph(0.05, std('#7FA472', { roughness: 0.5 }), 12, 8);
  leaf.scale.set(0.5, 1.4, 0.18);
  at(leaf, 0.08, -0.05, 0.05, g).rotation.z = -0.6;
  return g;
}

function waxPot(mats) {
  const g = new THREE.Group();
  at(cyl(0.09, 0.08, 0.13, mats.lacquerBlush, 24), 0, -0.04, 0, g);
  at(cyl(0.075, 0.075, 0.01, std('#E3A85B', { roughness: 0.25 }), 24), 0, 0.03, 0, g);
  at(torus(0.09, 0.01, mats.gold, 6, 28), 0, 0.03, 0, g).rotation.x = Math.PI / 2;
  const spatula = box(0.03, 0.22, 0.008, mats.oak, 0.006);
  spatula.rotation.z = 0.35;
  at(spatula, 0.03, 0.1, 0, g);
  return g;
}

function lipstick(mats) {
  const g = new THREE.Group();
  at(cyl(0.035, 0.035, 0.1, mats.gold, 20), 0, -0.07, 0, g);
  at(cyl(0.03, 0.03, 0.05, mats.goldSoft, 20), 0, 0.005, 0, g);
  const bullet = cyl(0.024, 0.026, 0.08, std('#B8364F', { roughness: 0.25 }), 20);
  at(bullet, 0, 0.07, 0, g);
  const tip = cyl(0.001, 0.024, 0.04, std('#B8364F', { roughness: 0.25 }), 20);
  tip.rotation.z = 0.5;
  at(tip, 0.005, 0.12, 0, g);
  return g;
}

function haloTexture() {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,224,0.9)');
  g.addColorStop(0.5, 'rgba(246,196,210,0.45)');
  g.addColorStop(1, 'rgba(246,196,210,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(c);
}
