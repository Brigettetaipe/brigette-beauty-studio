import * as THREE from 'three';
import { box, cyl, sph, torus, lathe, tube, at, std, toTexture, softDot } from '../kit.js';
import { labelCanvas } from '../materials.js';
import { ROOM } from '../architecture.js';

// Zona 04: dos lavacabezas, tablero eléctrico, ventilación y estante de insumos
export function buildWashZone(ctx) {
  const { scene, mats, register, updaters, apoyos } = ctx;
  const zone = new THREE.Group();
  scene.add(zone);
  const wallZ = ROOM.back + 0.06;

  // ---- Área de lavado ----
  const wash = new THREE.Group();
  at(wash, 15.95, 0, wallZ, zone);
  [-0.95, 0.95].forEach((x, i) => {
    const unit = shampooStation(mats, i, apoyos);
    at(unit, x, 0, 0, wash);
    updaters.push(unit.userData.update);
  });
  // repisa de champús y tratamientos
  at(box(2.6, 0.05, 0.26, mats.marble, 0.015), 0, 1.72, 0.14, wash);
  const pumpCols = ['#FFFFFF', '#F2D2D8', '#E6CDA0', '#D8E2D3', '#2B2420', '#FFFFFF', '#F2D2D8', '#E6CDA0'];
  pumpCols.forEach((c, i) => {
    const x = -1.12 + i * 0.32;
    at(lathe([[0.001, 0], [0.045, 0], [0.048, 0.2], [0.02, 0.23], [0.001, 0.23]], std(c, { roughness: 0.25 }), 18), x, 1.745, 0.14, wash);
    at(cyl(0.012, 0.012, 0.05, mats.blackMatte, 8), x, 2.0, 0.14, wash);
    at(box(0.06, 0.012, 0.014, mats.blackMatte), x + 0.025, 2.025, 0.14, wash);
  });
  // toallas enrolladas
  for (let i = 0; i < 4; i++) {
    const roll = cyl(0.06, 0.06, 0.24, i % 2 ? mats.towelBlush : mats.towel, 18);
    roll.rotation.x = Math.PI / 2;
    at(roll, -0.5 + i * 0.12 + (i > 1 ? 0.75 : 0), 2.32 + (i % 2) * 0.0, 0.14, wash);
  }
  at(box(2.6, 0.05, 0.26, mats.marble, 0.015), 0, 2.22, 0.14, wash);
  register(wash, 'washArea', 'Área de Lavado (2 Lavacabezas)', 'Agua Caliente, Desagüe & Champús', { y: 2.8 });

  // ---- Tablero eléctrico y tomacorrientes ----
  const panel = new THREE.Group();
  at(panel, 13.95, 1.75, wallZ + 0.03, zone);
  at(box(0.66, 0.92, 0.1, mats.ivory, 0.02), 0, 0, 0, panel);
  at(box(0.58, 0.82, 0.02, std('#EDE7E1', { roughness: 0.4 }), 0.015), 0, 0, 0.055, panel);
  // 12 luces verdes en una sola malla instanciada: cada una parpadea con su propio color
  const leds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.01, 6, 4), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), 12);
  const ledM = new THREE.Matrix4();
  const verde = new THREE.Color('#4ADE80');
  const ledC = new THREE.Color();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      at(box(0.12, 0.1, 0.03, mats.blackMatte, 0.01), -0.17 + c * 0.17, 0.25 - r * 0.17, 0.07, panel);
      at(box(0.04, 0.05, 0.02, mats.ivory, 0.005), -0.17 + c * 0.17, 0.25 - r * 0.17, 0.09, panel);
      ledM.makeTranslation(-0.17 + c * 0.17 + 0.05, 0.29 - r * 0.17, 0.08);
      leds.setMatrixAt(r * 3 + c, ledM);
      leds.setColorAt(r * 3 + c, ledC.copy(verde).multiplyScalar(1.8));
    }
  }
  panel.add(leds);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1), new THREE.MeshStandardMaterial({ map: toTexture(labelCanvas('Tablero eléctrico')), roughness: 0.6 }));
  at(tag, 0, 0.56, 0.02, panel);
  // tomacorrientes junto al tablero
  [[0.55, -0.55], [0.75, -0.55]].forEach(([x, y]) => {
    at(box(0.12, 0.14, 0.015, mats.ivory, 0.01), x, y, 0, panel);
    [-0.03, 0.03].forEach((yy) => at(cyl(0.018, 0.018, 0.01, mats.blackMatte, 12), x, y + yy, 0.01, panel).rotation.x = Math.PI / 2);
  });
  // conducto que sube al techo
  at(box(0.07, 2.7, 0.05, mats.ivory, 0.01), 0, 1.86, -0.02, panel);
  updaters.push((t) => {
    for (let i = 0; i < 12; i++) leds.setColorAt(i, ledC.copy(verde).multiplyScalar(1.4 + (Math.sin(t * 2 + i * 1.7) > 0.92 ? 1.4 : 0)));
    leds.instanceColor.needsUpdate = true;
  });

  // ---- Extractor de aire con aspas que giran ----
  const vent = new THREE.Group();
  at(vent, 15.95, 3.98, wallZ + 0.05, zone);
  at(cyl(0.42, 0.42, 0.08, mats.ivory, 40), 0, 0, 0, vent).rotation.x = Math.PI / 2;
  at(torus(0.42, 0.025, mats.gold, 8, 48), 0, 0, 0.04, vent);
  at(cyl(0.38, 0.38, 0.02, mats.blackMatte, 40), 0, 0, 0.03, vent).rotation.x = Math.PI / 2;
  const blades = new THREE.Group();
  blades.userData.movil = true; // gira
  vent.userData.juntarDentro = [blades];
  at(blades, 0, 0, 0.05, vent);
  for (let i = 0; i < 5; i++) {
    const b = box(0.08, 0.32, 0.012, mats.chrome, 0.01);
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / 5) * Math.PI * 2;
    b.position.y = 0.17;
    b.rotation.y = 0.4;
    pivot.add(b);
    blades.add(pivot);
  }
  at(sph(0.06, mats.gold, 14, 10), 0, 0, 0.06, vent);
  for (let i = 0; i < 6; i++) at(box(0.78 - Math.abs(i - 2.5) * 0.12, 0.012, 0.012, mats.chrome), 0, -0.3 + i * 0.12, 0.08, vent);
  updaters.push((t) => (blades.rotation.z = -t * 5));
  const infra = new THREE.Group();
  zone.add(infra);
  infra.add(panel);
  infra.add(vent);
  register(infra, 'electricalPanel', 'Tablero Eléctrico & Ventilación', 'Alta Capacidad + Extracción de Aire', { y: 2.55, x: 13.95, z: -4.0 });

  // ---- Estante de insumos ----
  const supply = supplyShelf(mats);
  at(supply, 18.45, 0, -3.83, zone);
  apoyos.push(supply);
  register(supply, 'supplyShelf', 'Estante Técnico de Insumos', 'Tintes, Peróxidos, Capas, Guantes y Más', { y: 2.7 });

  return zone;
}

function shampooStation(mats, idx, apoyos = []) {
  const g = new THREE.Group();
  // mueble con lavacabezas de cerámica negra
  at(box(0.78, 0.82, 0.5, mats.lacquer, 0.03), 0, 0.41, 0.25, g);
  at(box(0.7, 0.7, 0.01, mats.lacquerBlush, 0.01), 0, 0.42, 0.505, g);
  const basin = lathe(
    [
      [0.001, -0.14],
      [0.12, -0.14],
      [0.26, -0.06],
      [0.3, 0.06],
      [0.32, 0.08],
      [0.31, 0.09],
      [0.27, 0.06],
      [0.22, -0.04],
      [0.06, -0.1],
      [0.001, -0.1]
    ],
    mats.ceramicBlack,
    40
  );
  basin.scale.set(1, 1, 0.82);
  at(basin, 0, 1.02, 0.3, g).rotation.x = 0.28;
  // cuello curvo para la nuca
  const neck = torus(0.1, 0.035, mats.ceramicBlack, 10, 20, Math.PI);
  at(neck, 0, 1.03, 0.6, g).rotation.x = 0.18;
  // grifería mezcladora (agua caliente y fría) y ducha de mano
  const faucet = new THREE.Group();
  at(faucet, 0, 1.08, 0.05, g);
  at(cyl(0.02, 0.025, 0.08, mats.chrome, 12), 0, 0.04, 0, faucet);
  at(tube([[0, 0.08, 0], [0, 0.2, 0.02], [0, 0.22, 0.12], [0, 0.16, 0.2]], 0.014, mats.chrome, 20, 8), 0, 0, 0, faucet);
  [[-0.12, '#E0525F'], [0.12, '#4F8FD8']].forEach(([x, c]) => {
    at(cyl(0.018, 0.022, 0.05, mats.chrome, 12), x, 0.025, 0, faucet);
    const lever = box(0.06, 0.012, 0.018, mats.chrome, 0.004);
    at(lever, x, 0.06, 0.02, faucet);
    at(sph(0.009, std(c, { roughness: 0.3 }), 8, 6), x, 0.072, 0.02, faucet);
  });
  // agua: chorrito y vapor caliente
  const water = cyl(0.008, 0.006, 0.16, new THREE.MeshStandardMaterial({ color: '#CDE8F2', roughness: 0.05, transparent: true, opacity: 0.55 }), 8);
  at(water, 0, 1.16, 0.25, g);
  water.userData.noShadow = true;
  const steam = new THREE.Group();
  at(steam, 0, 1.02, 0.32, g);
  const sm = new THREE.SpriteMaterial({ map: softDot(), transparent: true, opacity: 0.25, depthWrite: false });
  for (let i = 0; i < 4; i++) steam.add(new THREE.Sprite(sm.clone()));
  steam.userData.extra = true;
  // sillón negro reclinable mirando al frente
  const chair = new THREE.Group();
  at(chair, 0, 0, 1.15, g);
  apoyos.push(chair);
  at(box(0.6, 0.36, 0.7, mats.blackMatte, 0.04), 0, 0.18, 0, chair);
  at(box(0.62, 0.14, 0.66, mats.leather, 0.06), 0, 0.43, 0.02, chair);
  const back = box(0.58, 0.62, 0.13, mats.leather, 0.06);
  back.rotation.x = -0.85;
  at(back, 0, 0.66, -0.42, chair);
  // reposapiernas extendido
  const leg = box(0.56, 0.1, 0.5, mats.leather, 0.04);
  leg.rotation.x = 0.35;
  at(leg, 0, 0.34, 0.55, chair);
  [-1, 1].forEach((s) => {
    at(box(0.07, 0.05, 0.5, mats.leather, 0.02), s * 0.33, 0.64, 0.0, chair);
    at(box(0.03, 0.18, 0.03, mats.chrome), s * 0.33, 0.53, 0.16, chair);
  });
  // toalla doblada en el respaldo
  const towel = box(0.4, 0.04, 0.24, idx ? mats.towelBlush : mats.towel, 0.015);
  towel.rotation.x = -0.85;
  at(towel, 0, 0.9, -0.6, chair);
  g.userData.update = (t) => {
    steam.children.forEach((s, i) => {
      const c = (t * 0.3 + i / 4 + idx * 0.13) % 1;
      s.position.set(Math.sin(t + i * 2) * 0.05, c * 0.45, 0);
      s.scale.setScalar(0.08 + c * 0.16);
      s.material.opacity = Math.sin(c * Math.PI) * 0.22;
    });
    water.scale.y = 1 + Math.sin(t * 20 + idx) * 0.04;
  };
  return g;
}

function supplyShelf(mats) {
  const g = new THREE.Group();
  const W = 1.75;
  const H = 2.4;
  [-W / 2, W / 2].forEach((x) => at(box(0.05, H, 0.42, mats.oak, 0.01), x, H / 2, 0, g));
  at(box(W, H, 0.02, mats.wainscot), 0, H / 2, -0.2, g);
  const shelves = [0.1, 0.62, 1.14, 1.66, 2.18];
  shelves.forEach((y) => at(box(W - 0.04, 0.04, 0.4, mats.oak, 0.01), 0, y, 0, g));
  at(box(W + 0.06, 0.06, 0.44, mats.oak, 0.01), 0, H, 0, g);
  // fila 1: toallas apiladas y capas negras
  const towelKeys = ['towel', 'towelBlush', 'towelTaupe', 'towel'];
  towelKeys.forEach((k, i) => {
    for (let s = 0; s < 4; s++) at(box(0.34, 0.075, 0.3, mats[k], 0.025), -0.62 + i * 0.41, 0.16 + s * 0.08, 0.02, g);
  });
  // fila 2: champús y tratamientos en galón
  for (let i = 0; i < 6; i++) {
    const x = -0.68 + i * 0.27;
    at(box(0.16, 0.3, 0.12, std(i % 2 ? '#F2D2D8' : '#FFFFFF', { roughness: 0.3 }), 0.03), x, 0.79, 0.02, g);
    at(cyl(0.025, 0.025, 0.04, mats.blackMatte, 10), x + 0.04, 0.96, 0.02, g);
  }
  // fila 3: cajas de tinte con muestras de color
  const tint = ['#2B1B14', '#5A3A28', '#8A5A3C', '#B5643F', '#D9A066', '#E8C48A', '#C8364E', '#9B7FA8'];
  tint.forEach((c, i) => {
    const x = -0.72 + i * 0.205;
    at(box(0.17, 0.22, 0.14, std('#FBF6F1', { roughness: 0.6 }), 0.01), x, 1.27, 0.03, g);
    at(box(0.12, 0.08, 0.005, std(c, { roughness: 0.5 }), 0.003), x, 1.3, 0.103, g);
  });
  // fila 4: decolorante y peróxidos
  for (let i = 0; i < 5; i++) {
    const x = -0.66 + i * 0.33;
    if (i % 2) {
      at(cyl(0.09, 0.09, 0.2, std('#EAF0F6', { roughness: 0.3 }), 20), x, 1.78, 0.02, g);
      at(cyl(0.092, 0.092, 0.04, std('#4F8FD8', { roughness: 0.4 }), 20), x, 1.9, 0.02, g);
    } else {
      at(lathe([[0.001, 0], [0.06, 0], [0.065, 0.2], [0.025, 0.25], [0.025, 0.28], [0.001, 0.28]], std('#FFFFFF', { roughness: 0.3 }), 18), x, 1.68, 0.02, g);
      at(cyl(0.028, 0.028, 0.03, std('#D84B6A'), 12), x, 1.97, 0.02, g);
    }
  }
  // fila 5: cajas de guantes y gorros
  [['#F2D2D8', 'Guantes'], ['#D8E2D3', 'Guantes'], ['#FFFFFF', 'Gorros'], ['#2B2420', 'Capas']].forEach(([c, t], i) => {
    const bx = box(0.34, 0.16, 0.22, std(c, { roughness: 0.6 }), 0.01);
    at(bx, -0.6 + i * 0.4, 2.28, 0.03, g);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.06), new THREE.MeshStandardMaterial({ map: toTexture(labelCanvas(t)), roughness: 0.6 }));
    at(lbl, -0.6 + i * 0.4, 2.28, 0.145, g);
  });
  return g;
}
