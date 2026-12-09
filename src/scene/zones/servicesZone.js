import * as THREE from 'three';
import { box, cyl, sph, torus, lathe, tube, at, std, phys, toTexture, softDot } from '../kit.js';
import { signCanvas } from '../materials.js';
import { ROOM } from '../architecture.js';
import { roseVase } from './receptionZone.js';

// Zona 05: manicura y pedicura con exhibidor de esmaltes, y cabina facial y de depilación
export function buildServicesZone(ctx) {
  const { scene, mats, register, updaters, apoyos } = ctx;
  const zone = new THREE.Group();
  scene.add(zone);
  const wallZ = ROOM.back + 0.06;

  // ---- Manicura, pedicura y esmaltes ----
  const mani = new THREE.Group();
  zone.add(mani);
  mani.add(polishWall(mats, 22.15, wallZ));
  const counter = manicureTable(mats, updaters);
  at(counter, 22.15, 0, -1.55, mani);
  apoyos.push(counter);
  const pedi = pedicureThrone(mats, updaters);
  at(pedi, 24.35, 0, -3.0, mani);
  apoyos.push(pedi);
  register(mani, 'manicureZone', 'Manicura, Pedicura & Esmaltes', 'Sillas Negras & Exhibidor de Pared', { y: 3.35, x: 22.15, z: -3.9 });

  // ---- Cabina facial y de depilación ----
  const cabin = facialCabin(mats, updaters, apoyos);
  at(cabin, 27.95, 0, 0, zone);
  register(cabin, 'facialCabin', 'Cabina Facial & Depilación', 'Privacidad con Tabiques Drywall', { y: 3.55, x: 27.95, z: -1.0 });

  return zone;
}

function polishWall(mats, x, wallZ) {
  const g = new THREE.Group();
  g.position.set(x, 2.1, wallZ + 0.02);
  const W = 2.2;
  const H = 1.5;
  at(box(W + 0.1, H + 0.1, 0.06, mats.gold, 0.02), 0, 0, 0, g);
  at(box(W, H, 0.04, mats.lacquer, 0.01), 0, 0, 0.02, g);
  at(box(W - 0.1, 0.015, 0.02, mats.led), 0, H / 2 - 0.05, 0.05, g).userData.noShadow = true;
  const rows = 6;
  const cols = 14;
  const palette = ['#F4A9B8', '#E87B92', '#D84B6A', '#B8364F', '#F7DCE0', '#C9A15E', '#EAD6CD', '#B88B7D', '#FAF3EB', '#9AAE8F', '#9B7FA8', '#2B2420', '#E6CDA0', '#F2B3C1'];
  const bodyGeo = new THREE.CylinderGeometry(0.03, 0.033, 0.085, 5);
  const capGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.05, 4);
  const bodies = new THREE.InstancedMesh(bodyGeo, phys({ roughness: 0.08, clearcoat: 1 }), rows * cols);
  const caps = new THREE.InstancedMesh(capGeo, mats.blackMatte, rows * cols);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  let k = 0;
  for (let r = 0; r < rows; r++) {
    const y = -H / 2 + 0.12 + r * 0.225;
    at(box(W - 0.08, 0.02, 0.1, mats.goldSoft, 0.005), 0, y - 0.01, 0.07, g);
    for (let c = 0; c < cols; c++) {
      const xx = -W / 2 + 0.12 + c * ((W - 0.24) / (cols - 1));
      m.makeTranslation(xx, y + 0.045, 0.08);
      bodies.setMatrixAt(k, m);
      m.makeTranslation(xx, y + 0.112, 0.08);
      caps.setMatrixAt(k, m);
      col.set(palette[(r * 5 + c) % palette.length]);
      bodies.setColorAt(k, col);
      k++;
    }
  }
  bodies.castShadow = true;
  g.add(bodies, caps);
  const tex = toTexture(signCanvas('Esmaltes', 'Manicura · Pedicura', { w: 800, h: 220 }));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.33), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  at(sign, 0, H / 2 + 0.35, 0.0, g);
  at(box(1.26, 0.39, 0.02, mats.gold, 0.008), 0, H / 2 + 0.35, -0.015, g);
  return g;
}

function blackChair(mats) {
  const g = new THREE.Group();
  at(cyl(0.22, 0.24, 0.03, mats.gold, 28), 0, 0.015, 0, g);
  at(cyl(0.03, 0.035, 0.42, mats.gold, 12), 0, 0.23, 0, g);
  at(box(0.48, 0.09, 0.46, mats.leather, 0.04), 0, 0.48, 0, g);
  const back = box(0.46, 0.4, 0.07, mats.leather, 0.035);
  back.rotation.x = -0.1;
  at(back, 0, 0.75, -0.22, g);
  return g;
}

function manicureTable(mats, updaters) {
  const g = new THREE.Group();
  at(box(1.5, 0.06, 0.62, mats.marble, 0.02), 0, 0.78, 0, g);
  at(box(1.38, 0.18, 0.5, mats.lacquer, 0.02), 0, 0.66, 0, g);
  at(box(0.5, 0.012, 0.012, mats.gold), 0, 0.66, 0.255, g);
  [-0.62, 0.62].forEach((x) => at(box(0.07, 0.6, 0.5, mats.lacquer, 0.02), x, 0.3, 0, g));
  // lámpara UV/LED con brillo violeta
  const lamp = new THREE.Group();
  at(lamp, 0.05, 0.81, -0.05, g);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8, 0, Math.PI, 0, Math.PI / 2), mats.ivory);
  shell.scale.set(1.15, 0.7, 1);
  shell.rotation.y = -Math.PI / 2;
  lamp.add(shell);
  at(box(0.3, 0.012, 0.22, mats.ivory, 0.005), 0, 0.006, 0, lamp);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), mats.uv);
  glow.rotation.x = -Math.PI / 2;
  at(glow, 0, 0.014, 0.0, lamp);
  glow.userData.noShadow = true;
  // apoyamanos
  const rest = cyl(0.06, 0.06, 0.26, mats.towelBlush, 18);
  rest.rotation.z = Math.PI / 2;
  at(rest, -0.4, 0.86, 0.05, g);
  // esmaltes, lima y algodón
  ['#D84B6A', '#F4A9B8', '#C9A15E', '#9B7FA8', '#FAF3EB'].forEach((c, i) => {
    at(cyl(0.022, 0.025, 0.07, phys({ color: c, roughness: 0.08, clearcoat: 1 }), 12), 0.45 + (i % 3) * 0.06, 0.845, -0.18 + Math.floor(i / 3) * 0.07, g);
    at(cyl(0.01, 0.01, 0.04, mats.blackMatte, 8), 0.45 + (i % 3) * 0.06, 0.9, -0.18 + Math.floor(i / 3) * 0.07, g);
  });
  const file = box(0.16, 0.006, 0.025, std('#E9C3CB', { roughness: 0.9 }), 0.003);
  file.rotation.y = 0.5;
  at(file, -0.12, 0.815, 0.2, g);
  at(cyl(0.05, 0.05, 0.06, mats.glass, 16), 0.5, 0.84, 0.15, g).userData.noShadow = true;
  for (let i = 0; i < 3; i++) at(sph(0.018, std('#FFFFFF', { roughness: 1 }), 8, 6), 0.49 + (i - 1) * 0.015, 0.83 + i * 0.01, 0.15, g);
  at(roseVase(mats, { petals: '#F2B3C1', count: 3 }), -0.62, 0.81, -0.2, g);
  // sillas negras a cada lado
  const c1 = blackChair(mats);
  at(c1, -1.0, 0, 0, g).rotation.y = Math.PI / 2;
  const c2 = blackChair(mats);
  at(c2, 1.0, 0, 0, g).rotation.y = -Math.PI / 2;
  mats.uv.userData.sinCompartir = true; // late: no se mezcla con otros
  updaters.push((t) => (mats.uv.emissiveIntensity = 1.9 + Math.sin(t * 2.2) * 0.35));
  return g;
}

function pedicureThrone(mats, updaters) {
  const g = new THREE.Group();
  // plataforma con escalón
  at(box(1.25, 0.42, 1.5, mats.lacquer, 0.04), 0, 0.21, 0, g);
  at(box(1.27, 0.03, 1.52, mats.gold, 0.01), 0, 0.42, 0, g);
  at(box(0.012, 0.3, 1.48, mats.led), 0.63, 0.22, 0, g).userData.noShadow = true;
  // tina de pies de cerámica con agua y burbujas
  const tub = lathe([[0.001, 0], [0.2, 0], [0.26, 0.16], [0.27, 0.18], [0.24, 0.18], [0.19, 0.03], [0.001, 0.03]], mats.ceramic, 36);
  at(tub, 0, 0.0, 0.9, g);
  const water = cyl(0.245, 0.245, 0.01, phys({ color: '#BFE0EC', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.85 }), 32);
  at(water, 0, 0.15, 0.9, g);
  const petals = new THREE.Group();
  petals.userData.movil = true; // giran despacio en el agua
  g.userData.juntarDentro = [petals];
  at(petals, 0, 0.158, 0.9, g);
  for (let i = 0; i < 7; i++) {
    const p = sph(0.025, std('#E87B92', { roughness: 0.6 }), 8, 6);
    p.scale.set(1, 0.25, 0.7);
    at(p, Math.cos(i * 2.1) * 0.14, 0, Math.sin(i * 2.1) * 0.12, petals);
  }
  const bubbles = new THREE.Group();
  at(bubbles, 0, 0.16, 0.9, g);
  const bm = new THREE.SpriteMaterial({ map: softDot(), transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 8; i++) bubbles.add(new THREE.Sprite(bm.clone()));
  bubbles.userData.extra = true;
  // sillón negro tipo trono sobre la plataforma
  const chair = new THREE.Group();
  at(chair, 0, 0.43, -0.15, g);
  at(box(0.86, 0.2, 0.72, mats.leather, 0.07), 0, 0.12, 0, chair);
  at(box(0.86, 0.78, 0.18, mats.leather, 0.08), 0, 0.55, -0.32, chair).rotation.x = -0.15;
  [-1, 1].forEach((s) => at(box(0.15, 0.38, 0.72, mats.leather, 0.07), s * 0.4, 0.32, 0.0, chair));
  at(box(0.6, 0.06, 0.3, mats.towel, 0.02), 0, 0.92, -0.38, chair).rotation.x = -0.15;
  // banquito para la técnica
  const stool = new THREE.Group();
  at(stool, 0.65, 0, 1.25, g);
  at(cyl(0.18, 0.18, 0.08, mats.leather, 24), 0, 0.42, 0, stool);
  at(cyl(0.025, 0.03, 0.38, mats.gold, 10), 0, 0.19, 0, stool);
  at(cyl(0.16, 0.17, 0.02, mats.gold, 24), 0, 0.01, 0, stool);
  updaters.push((t) => {
    bubbles.children.forEach((b, i) => {
      const c = (t * 0.5 + i / 8) % 1;
      b.position.set(Math.cos(i * 1.7) * 0.15, c * 0.12, Math.sin(i * 1.7) * 0.13);
      b.scale.setScalar(0.02 + (i % 3) * 0.01);
      b.material.opacity = (1 - c) * 0.7;
    });
    petals.rotation.y = t * 0.08;
  });
  return g;
}

function facialCabin(mats, updaters, apoyos = []) {
  const g = new THREE.Group();
  const x0 = -2.05;
  const x1 = 1.95;
  const zBack = ROOM.back;
  const zFront = -0.65;
  const depth = zFront - zBack;
  const H = 3.15;
  // tabiques de drywall
  [x0, x1].forEach((x) => at(box(0.12, H, depth, mats.drywall, 0.02), x, H / 2, zBack + depth / 2, g));
  // dintel con letrero
  at(box(x1 - x0 + 0.12, 0.42, 0.12, mats.drywall, 0.02), (x0 + x1) / 2, H - 0.21, zFront, g);
  const tex = toTexture(signCanvas('Cabina Facial', 'Facial · Depilación', { w: 900, h: 230 }));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  at(sign, (x0 + x1) / 2, H - 0.21, zFront + 0.065, g);
  at(box(x1 - x0, 0.012, 0.02, mats.ledPink), (x0 + x1) / 2, H - 0.44, zFront, g).userData.noShadow = true;
  // panel frontal de vidrio esmerilado con listones de roble
  const glass = box(1.15, 2.2, 0.04, mats.frosted, 0.01);
  at(glass, x0 + 0.65, 1.15, zFront, g);
  glass.userData.noShadow = true;
  for (let i = 0; i < 6; i++) at(box(0.04, 2.73, 0.06, mats.oak, 0.01), x0 + 0.12 + i * 0.2, 1.37, zFront + 0.05, g);
  // camilla spa
  const bed = new THREE.Group();
  at(bed, 0.05, 0, -2.55, g);
  apoyos.push(bed);
  at(box(1.4, 0.55, 0.55, mats.lacquer, 0.04), 0, 0.3, 0, bed);
  at(box(1.95, 0.16, 0.76, mats.velvet, 0.07), 0, 0.66, 0, bed);
  const headRest = box(0.45, 0.14, 0.74, mats.velvet, 0.06);
  headRest.rotation.z = 0.2;
  at(headRest, -0.92, 0.76, 0, bed);
  at(box(0.9, 0.04, 0.8, mats.towel, 0.02), 0.35, 0.76, 0, bed);
  const roll = cyl(0.08, 0.08, 0.6, mats.towelBlush, 18);
  roll.rotation.x = Math.PI / 2;
  at(roll, 0.82, 0.82, 0, bed);
  // lupa LED con aro de luz
  const lamp = new THREE.Group();
  at(lamp, -1.2, 0, -1.6, g);
  at(cyl(0.22, 0.24, 0.04, mats.chrome, 24), 0, 0.02, 0, lamp);
  at(cyl(0.018, 0.022, 1.35, mats.chrome, 10), 0, 0.7, 0, lamp);
  at(tube([[0, 1.35, 0], [0.12, 1.55, 0], [0.38, 1.6, -0.12], [0.55, 1.5, -0.3]], 0.014, mats.chrome, 20, 6), 0, 0, 0, lamp);
  const ringGroup = new THREE.Group();
  at(ringGroup, 0.62, 1.45, -0.38, lamp);
  ringGroup.rotation.set(-1.0, -0.5, 0);
  ringGroup.add(torus(0.17, 0.03, mats.ivory, 10, 40));
  ringGroup.add(torus(0.155, 0.01, mats.ledCool, 8, 40));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), mats.glass);
  ringGroup.add(lens);
  // carrito auxiliar con difusor de aromaterapia
  const cart = new THREE.Group();
  at(cart, 1.35, 0, -3.3, g);
  apoyos.push(cart);
  [0.2, 0.55, 0.9].forEach((y) => at(box(0.5, 0.03, 0.4, mats.lacquer, 0.015), 0, y, 0, cart));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => at(cyl(0.012, 0.012, 0.9, mats.gold, 8), sx * 0.23, 0.48, sz * 0.18, cart));
  const diffuser = lathe([[0.001, 0], [0.08, 0], [0.09, 0.06], [0.06, 0.16], [0.02, 0.19], [0.001, 0.19]], mats.oak, 24);
  at(diffuser, -0.08, 0.915, 0, cart);
  const mist = new THREE.Group();
  at(mist, -0.08, 1.12, 0, cart);
  const mm = new THREE.SpriteMaterial({ map: softDot(), transparent: true, opacity: 0.3, depthWrite: false, color: '#FFF3F6' });
  for (let i = 0; i < 6; i++) mist.add(new THREE.Sprite(mm.clone()));
  mist.userData.extra = true;
  ['#E9C3CB', '#FFFFFF'].forEach((c, i) => at(cyl(0.05, 0.05, 0.12, std(c, { roughness: 0.4 }), 16), 0.12 + i * 0.1, 0.975, 0.05, cart));
  for (let i = 0; i < 3; i++) at(box(0.36, 0.06, 0.24, i % 2 ? mats.towelBlush : mats.towel, 0.02), 0, 0.25 + i * 0.065, 0, cart);
  // repisa con velas
  at(box(1.1, 0.04, 0.2, mats.oak, 0.01), -0.3, 1.9, zBack + 0.16, g);
  [[-0.65, 0.12], [-0.45, 0.18], [0.05, 0.1]].forEach(([x, h]) => {
    at(cyl(0.045, 0.045, h, std('#FFF8EE', { roughness: 0.8 }), 16), x, 1.92 + h / 2, zBack + 0.16, g);
    at(sph(0.013, mats.led, 8, 6), x, 1.94 + h, zBack + 0.16, g).scale.set(1, 1.8, 1);
  });
  updaters.push((t) => {
    mist.children.forEach((s, i) => {
      const c = (t * 0.25 + i / 6) % 1;
      s.position.set(Math.sin(t * 0.8 + i) * 0.05 * c, c * 0.55, 0);
      s.scale.setScalar(0.06 + c * 0.22);
      s.material.opacity = Math.sin(c * Math.PI) * 0.3;
    });
  });
  return g;
}
