import * as THREE from 'three';
import { createSignTexture, tagInteractive } from '../materials.js';

export function buildWashZone(scene, mats) {
  const zone = new THREE.Group();

  // =========================================================================
  // 1. ÁREA DE LAVADO — 2 Lavacabezas con agua caliente, desagüe y champús
  // =========================================================================
  const washGroup = new THREE.Group();
  washGroup.position.set(15.2, 0, -1.6);

  [-1.05, 1.05].forEach((wx) => {
    const unit = createShampooStation(mats);
    unit.position.set(wx, 0, 0);
    washGroup.add(unit);
  });

  // Floating Shampoo & Treatment Shelf between/behind the two wash basins
  const washShelf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.3), mats.marble);
  washShelf.position.set(0, 1.25, -2.3);
  washGroup.add(washShelf);

  const shampooColors = [0xf5efe6, 0xe9c8ce, 0xc9a96e, 0xd8dfd5, 0x262322];
  shampooColors.forEach((col, i) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.045, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 })
    );
    bottle.position.set(-0.56 + i * 0.28, 1.38, -2.3);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), mats.gold);
    pump.position.set(-0.56 + i * 0.28, 1.5, -2.3);
    washGroup.add(bottle, pump);
  });

  tagInteractive(
    washGroup,
    'washArea',
    'Área de Lavado (2 Lavacabezas)',
    'Agua Caliente, Desagüe & Champús'
  );
  zone.add(washGroup);

  // =========================================================================
  // 2. VENTILACIÓN, TABLERO ELÉCTRICO Y TOMACORRIENTES (X = 14.0 - 16.5)
  // =========================================================================
  const infraGroup = new THREE.Group();

  // Wall Ventilation / Extractor Grille (Buena ventilación)
  const ventBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.55, 0.08), mats.creamMatte);
  ventBox.position.set(15.2, 4.15, -4.02);
  infraGroup.add(ventBox);

  for (let l = -2; l <= 2; l++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.025, 0.09), mats.chrome);
    louver.position.set(15.2, 4.15 + l * 0.08, -4.0);
    louver.rotation.x = 0.25;
    infraGroup.add(louver);
  }

  // Heavy-Duty Electrical Panel (Tablero eléctrico para secadoras, planchas y lámparas)
  const panel = new THREE.Group();
  panel.position.set(13.65, 1.75, -4.01);

  const panelBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.1), mats.chrome);
  panelBody.castShadow = true;
  panel.add(panelBody);

  const panelDoor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.82, 0.03), mats.charcoal);
  panelDoor.position.z = 0.05;
  panel.add(panelDoor);

  // Breaker switches & green indicator LEDs
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const breaker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.03), mats.creamMatte);
      breaker.position.set(-0.12 + c * 0.24, 0.16 - r * 0.16, 0.07);
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x4ade80 })
      );
      led.position.set(-0.12 + c * 0.24, 0.23 - r * 0.16, 0.075);
      panel.add(breaker, led);
    }
  }

  // Nearby accessible power outlets (tomacorrientes)
  const outletPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.03), mats.creamMatte);
  outletPlate.position.set(0.65, -0.45, 0.02);
  panel.add(outletPlate);

  tagInteractive(
    panel,
    'electricalPanel',
    'Tablero Eléctrico & Ventilación',
    'Alta Capacidad + Extracción de Aire'
  );
  infraGroup.add(panel);
  zone.add(infraGroup);

  // =========================================================================
  // 3. ESTANTE DE INSUMOS COMPLETO (X = 18.2)
  // Tintes, decolorantes, peróxidos, champús, tratamientos, capas, toallas, guantes, gorros
  // =========================================================================
  const supplyShelf = createSupplyShelf(mats);
  supplyShelf.position.set(18.2, 0, -3.55);
  tagInteractive(
    supplyShelf,
    'supplyShelf',
    'Estante Técnico de Insumos',
    'Tintes, Peróxidos, Capas, Guantes y Más'
  );
  zone.add(supplyShelf);

  scene.add(zone);
}

function createShampooStation(mats) {
  const unit = new THREE.Group();

  // Reclined BLACK chair (silla color negro)
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 1.05), mats.chairBlack);
  base.position.set(0, 0.12, 0.25);
  base.castShadow = true;
  unit.add(base);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.68), mats.chairBlack);
  seat.position.set(0, 0.42, 0.42);
  seat.rotation.x = -0.18;
  unit.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.52, 0.14), mats.chairBlack);
  backrest.position.set(0, 0.62, -0.02);
  backrest.rotation.x = -0.58;
  unit.add(backrest);

  // Ceramic Wash Basin + Pedestal + Visible Drain Pipe (buen desagüe)
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 16), mats.creamMatte);
  pedestal.position.set(0, 0.36, -0.52);
  pedestal.castShadow = true;
  unit.add(pedestal);

  const drainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 10), mats.chrome);
  drainPipe.position.set(0, 0.22, -0.68);
  unit.add(drainPipe);

  const basin = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    mats.chairBlack
  );
  basin.position.set(0, 0.82, -0.45);
  unit.add(basin);

  // Hot/Cold Mixer Faucet & Shower Hose (agua caliente)
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), mats.chrome);
  faucet.position.set(0, 0.88, -0.65);
  const hotKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.3 })
  );
  hotKnob.position.set(-0.06, 0.9, -0.65);
  const coldKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x5bc0de, roughness: 0.3 })
  );
  coldKnob.position.set(0.06, 0.9, -0.65);
  unit.add(faucet, hotKnob, coldKnob);

  return unit;
}

function createSupplyShelf(mats) {
  const shelf = new THREE.Group();

  // Tall frame
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.55, 0.08), mats.creamMatte);
  back.position.y = 1.275;
  back.castShadow = true;
  shelf.add(back);

  const signTex = createSignTexture('INSUMOS TÉCNICOS', 'Color, Lavado & Protección');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.42, 0.05),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  sign.position.set(0, 2.82, 0);
  shelf.add(sign);

  // 4 Shelves
  const shelfYs = [0.45, 1.0, 1.55, 2.1];
  shelfYs.forEach((sy) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.04, 0.42), mats.marble);
    plank.position.set(0, sy, 0.21);
    shelf.add(plank);
  });

  // Shelf 4 (top, y=2.1): Tintes (small color boxes) + Decolorantes (tubs)
  for (let i = 0; i < 6; i++) {
    const dyeBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.18, 0.08),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xe9c8ce : 0xc9a96e, roughness: 0.4 })
    );
    dyeBox.position.set(-0.82 + i * 0.14, 2.21, 0.22);
    shelf.add(dyeBox);
  }
  for (let i = 0; i < 3; i++) {
    const bleachTub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b6ea5, roughness: 0.35 })
    );
    bleachTub.position.set(0.32 + i * 0.22, 2.2, 0.22);
    shelf.add(bleachTub);
  }

  // Shelf 3 (y=1.55): Peróxidos + Champús + Tratamientos
  for (let i = 0; i < 4; i++) {
    const peroxide = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.05, 0.24, 12),
      mats.creamMatte
    );
    peroxide.position.set(-0.78 + i * 0.16, 1.69, 0.22);
    shelf.add(peroxide);
  }
  for (let i = 0; i < 4; i++) {
    const treatment = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xc9a96e : 0x9aa896, roughness: 0.3 })
    );
    treatment.position.set(0.15 + i * 0.18, 1.64, 0.22);
    shelf.add(treatment);
  }

  // Shelf 2 (y=1.0): Capas negras/rosas + Toallas dobladas
  for (let i = 0; i < 3; i++) {
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.26), mats.palePinkSofa);
    towel.position.set(-0.62, 1.06 + i * 0.085, 0.22);
    shelf.add(towel);
  }
  for (let i = 0; i < 3; i++) {
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.28), mats.chairBlack);
    cape.position.set(0.45, 1.05 + i * 0.065, 0.22);
    shelf.add(cape);
  }

  // Shelf 1 (bottom, y=0.45): Guantes (dispenser boxes) + Gorros (caps)
  for (let i = 0; i < 3; i++) {
    const gloveBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x262322, roughness: 0.5 })
    );
    gloveBox.position.set(-0.65 + i * 0.3, 0.53, 0.22);
    shelf.add(gloveBox);
  }
  for (let i = 0; i < 3; i++) {
    const capStack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.1, 0.1, 14),
      mats.frostedGlass
    );
    capStack.position.set(0.38 + i * 0.24, 0.52, 0.22);
    shelf.add(capStack);
  }

  return shelf;
}
