import * as THREE from 'three';
import { tagInteractive } from '../materials.js';

export function buildServicesZone(scene, mats) {
  const zone = new THREE.Group();

  // 1. MANICURE & PEDICURE AREA (X = 20.5 to 24.0)
  const maniGroup = new THREE.Group();
  maniGroup.position.set(22.0, 0, -0.6);

  // Manicure counter/desk
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.68), mats.marble);
  tableTop.position.y = 0.76;
  tableTop.castShadow = true;
  maniGroup.add(tableTop);

  [-0.66, 0.66].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.74, 10), mats.gold);
    leg.position.set(lx, 0.37, 0);
    maniGroup.add(leg);
  });

  // UV/LED Nail Lamp on counter
  const uvLamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.1, 16, 1, false, 0, Math.PI),
    mats.creamMatte
  );
  uvLamp.rotation.z = Math.PI / 2;
  uvLamp.rotation.y = Math.PI / 2;
  uvLamp.position.set(0, 0.82, 0.05);
  maniGroup.add(uvLamp);

  // Nail polish bottles on the counter (mostrador)
  const counterPolishes = [0xe89ca8, 0xf2d5ce, 0xc9a96e, 0xd46a7e, 0xfaf3eb];
  counterPolishes.forEach((col, i) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.075, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.2 })
    );
    bottle.position.set(-0.55 + i * 0.08, 0.83, -0.18);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.035, 8), mats.chairBlack);
    cap.position.set(-0.55 + i * 0.08, 0.88, -0.18);
    maniGroup.add(bottle, cap);
  });

  // Two BLACK chairs at the manicure counter (sillas color negro)
  [-0.56, 0.56].forEach((cz, idx) => {
    const chair = new THREE.Group();
    chair.position.set(0, 0, cz);
    if (idx === 1) chair.rotation.y = Math.PI;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), mats.chairBlack);
    seat.position.y = 0.46;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.06), mats.chairBlack);
    back.position.set(0, 0.64, -0.2);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.44, 10), mats.gold);
    stem.position.y = 0.22;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 16), mats.gold);
    base.position.y = 0.015;
    chair.add(seat, back, stem, base);
    maniGroup.add(chair);
  });

  // WALL-MOUNTED NAIL POLISH RACK ON THE PINK WALL BEHIND THE COUNTER (Esmaltes en la pared)
  const wallRack = new THREE.Group();
  wallRack.position.set(0, 1.85, -3.35);

  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.35, 0.06), mats.gold);
  wallRack.add(rackFrame);
  const rackBack = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.27, 0.05), mats.creamMatte);
  rackBack.position.z = 0.015;
  wallRack.add(rackBack);

  const wallColors = [
    0xf4a9b8, 0xe87b92, 0xd84b6a, 0xf7dce0, 0xc9a96e,
    0xead6cd, 0xb88b7d, 0xfaf3eb, 0x9aa896, 0x262322
  ];
  for (let row = 0; row < 4; row++) {
    const ry = -0.42 + row * 0.3;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.025, 0.12), mats.marble);
    ledge.position.set(0, ry, 0.08);
    wallRack.add(ledge);

    for (let colIdx = 0; colIdx < 10; colIdx++) {
      const bx = -0.76 + colIdx * 0.168;
      const bMat = new THREE.MeshStandardMaterial({
        color: wallColors[(row * 3 + colIdx) % wallColors.length],
        roughness: 0.2
      });
      const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.075, 10), bMat);
      bBody.position.set(bx, ry + 0.05, 0.09);
      const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.038, 8), mats.chairBlack);
      bCap.position.set(bx, ry + 0.105, 0.09);
      wallRack.add(bBody, bCap);
    }
  }
  maniGroup.add(wallRack);

  // Pedicure Spa Lounge Chair
  const pedi = new THREE.Group();
  pedi.position.set(0.2, 0, -2.05);
  const pediBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.34, 1.25), mats.creamMatte);
  pediBase.position.y = 0.17;
  pediBase.castShadow = true;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.16, 18), mats.marble);
  basin.position.set(0, 0.35, 0.42);
  const pediChair = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, 0.65), mats.chairBlack);
  pediChair.position.set(0, 0.62, -0.25);
  pediChair.castShadow = true;
  pedi.add(pediBase, basin, pediChair);
  maniGroup.add(pedi);

  tagInteractive(
    maniGroup,
    'manicureZone',
    'Manicura, Pedicura & Esmaltes',
    'Sillas Negras & Exhibidor de Pared'
  );
  zone.add(maniGroup);

  // 2. FACIAL & DEPILATION CABIN WITH DRYWALL PARTITIONS (X = 25.0 to 30.2)
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(27.6, 0, -1.6);

  const drywallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 3.4), mats.drywall);
  drywallLeft.position.set(-2.3, 1.55, 0);
  drywallLeft.castShadow = true;
  cabinGroup.add(drywallLeft);

  const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.06), mats.frostedGlass);
  glassPanel.position.set(-1.55, 1.5, 1.65);
  cabinGroup.add(glassPanel);

  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.0, 0.08), mats.woodLight);
    slat.position.set(-2.15 + s * 0.14, 1.5, 1.68);
    cabinGroup.add(slat);
  }

  const drywallRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 3.4), mats.drywall);
  drywallRight.position.set(2.3, 1.55, 0);
  drywallRight.castShadow = true;
  cabinGroup.add(drywallRight);

  // Spa Treatment Bed
  const bed = new THREE.Group();
  bed.position.set(0.1, 0, -0.2);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.18, 0.8), mats.palePinkSofa);
  mattress.position.y = 0.68;
  mattress.castShadow = true;
  bed.add(mattress);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.78), mats.chairBlack);
  headrest.position.set(-0.7, 0.74, 0);
  headrest.rotation.z = 0.18;
  bed.add(headrest);

  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.56, 0.6), mats.creamMatte);
  bedBase.position.y = 0.28;
  bedBase.castShadow = true;
  bed.add(bedBase);

  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.45), mats.taupe);
  towel.position.set(0.6, 0.81, 0);
  bed.add(towel);
  cabinGroup.add(bed);

  // Magnifying Ring Lamp
  const lamp = new THREE.Group();
  lamp.position.set(-1.05, 0, -0.85);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), mats.chrome);
  lBase.position.y = 0.02;
  const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.35, 10), mats.chrome);
  lPole.position.y = 0.7;
  const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 8), mats.chrome);
  lArm.rotation.z = Math.PI / 3;
  lArm.position.set(0.2, 1.48, 0);
  const ringLight = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 10, 24), mats.ledThin);
  ringLight.rotation.x = Math.PI / 2.4;
  ringLight.position.set(0.42, 1.56, 0.05);
  lamp.add(lBase, lPole, lArm, ringLight);
  cabinGroup.add(lamp);

  const skCart = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.35), mats.creamMatte);
  skCart.position.set(1.35, 0.375, -0.9);
  skCart.castShadow = true;
  cabinGroup.add(skCart);

  tagInteractive(cabinGroup, 'facialCabin', 'Cabina Facial & Depilación', 'Privacidad con Tabiques Drywall');
  zone.add(cabinGroup);

  scene.add(zone);
}
