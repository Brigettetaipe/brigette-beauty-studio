import * as THREE from 'three';
import { createSignTexture, tagInteractive } from '../materials.js';

export function buildStylingZone(scene, mats) {
  const zone = new THREE.Group();
  const floatingSkills = [];

  // Two complete styling & cutting stations at X = 6.4 and X = 11.0
  [6.4, 11.0].forEach((sx, idx) => {
    const station = createStylingStation(mats);
    station.position.set(sx, 0, -2.5);
    tagInteractive(
      station,
      'stylingStation',
      `Estación de Estilismo 0${idx + 1}`,
      'Silla Negra, Carrito & Tomacorrientes'
    );
    zone.add(station);
  });

  // Wall header for Integrated 3D Skills Section
  const skillsSignTex = createSignTexture(
    'HABILIDADES INTEGRALES',
    'Técnica, Ciencia y Estética'
  );
  const skillsHeader = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.72, 0.06),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: skillsSignTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  skillsHeader.position.set(8.7, 3.65, -4.02);
  zone.add(skillsHeader);

  // 6 Integrated 3D Skill Sculptures floating above the styling zone
  const skillsConfig = [
    { key: 'skillHair', label: 'Estilismo & Corte', x: 5.0, y: 2.55, z: -0.4, color: 0xc9a96e },
    { key: 'skillColor', label: 'Colorimetría', x: 6.5, y: 2.8, z: -0.1, color: 0xe8d5ce },
    { key: 'skillNails', label: 'Manicura & Pedicura', x: 8.0, y: 2.55, z: -0.35, color: 0xd9cfc3 },
    { key: 'skillFacial', label: 'Estética Facial', x: 9.5, y: 2.8, z: -0.1, color: 0x9aa896 },
    { key: 'skillWax', label: 'Depilación', x: 11.0, y: 2.55, z: -0.35, color: 0xcabca9 },
    { key: 'skillMakeup', label: 'Maquillaje', x: 12.5, y: 2.8, z: -0.1, color: 0xdfc28d }
  ];

  skillsConfig.forEach((sk, i) => {
    const node = createSkill3DNode(sk, mats, i);
    node.position.set(sk.x, sk.y, sk.z);
    tagInteractive(node, sk.key, sk.label, 'Habilidad 3D (Clic para ver)');
    zone.add(node);
    floatingSkills.push({ mesh: node, baseY: sk.y, phase: i * 1.1 });
  });

  scene.add(zone);
  return floatingSkills;
}

function createStylingStation(mats) {
  const st = new THREE.Group();

  // Illuminated thin LED Mirror (Tocador)
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.9, 0.06), mats.gold);
  mirrorFrame.position.set(0, 1.75, -1.45);
  mirrorFrame.castShadow = true;
  st.add(mirrorFrame);

  const ledHalo = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.85, 0.04), mats.ledThin);
  ledHalo.position.set(0, 1.75, -1.42);
  st.add(ledHalo);

  const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.76, 0.03), mats.mirror);
  mirrorGlass.position.set(0, 1.75, -1.39);
  st.add(mirrorGlass);

  // Floating marble vanity counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.48), mats.marble);
  counter.position.set(0, 0.85, -1.18);
  counter.castShadow = true;
  st.add(counter);

  // Accessible Wall Power Outlets (Tomacorrientes accesibles)
  const outletPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.03), mats.creamMatte);
  outletPlate.position.set(0.62, 1.05, -1.43);
  const socket1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.035, 10), mats.charcoal);
  socket1.rotation.x = Math.PI / 2;
  socket1.position.set(0.59, 1.05, -1.42);
  const socket2 = socket1.clone();
  socket2.position.x = 0.65;
  st.add(outletPlate, socket1, socket2);

  // Hair Dryer (Secador)
  const dryerGroup = new THREE.Group();
  dryerGroup.position.set(-0.42, 0.94, -1.15);
  dryerGroup.rotation.y = 0.4;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 12), mats.chairBlack);
  barrel.rotation.z = Math.PI / 2;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.15, 10), mats.gold);
  handle.position.set(0.02, -0.08, 0);
  handle.rotation.z = -0.25;
  dryerGroup.add(barrel, handle);
  st.add(dryerGroup);

  // Flat Iron (Plancha)
  const ironGroup = new THREE.Group();
  ironGroup.position.set(0.32, 0.92, -1.12);
  ironGroup.rotation.y = -0.35;
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.035), mats.chairBlack);
  const blade2 = blade1.clone();
  blade2.position.y = 0.022;
  blade2.rotation.z = 0.08;
  ironGroup.add(blade1, blade2);
  st.add(ironGroup);

  // Modern BLACK Styling Chair (Silla color negro)
  const chair = new THREE.Group();
  chair.position.set(0, 0, -0.25);

  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.04, 24), mats.chrome);
  basePlate.position.y = 0.02;
  const hydraulic = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 14), mats.chrome);
  hydraulic.position.y = 0.23;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.54), mats.chairBlack);
  seat.position.y = 0.48;
  seat.castShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.1), mats.chairBlack);
  back.position.set(0, 0.72, 0.22);
  back.castShadow = true;

  [-0.28, 0.28].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.42), mats.gold);
    arm.position.set(ax, 0.58, 0.02);
    chair.add(arm);
  });

  chair.add(basePlate, hydraulic, seat, back);
  st.add(chair);

  // Auxiliary Rolling Cart (Carrito Auxiliar)
  const cart = new THREE.Group();
  cart.position.set(0.95, 0, -0.3);

  [
    [-0.18, -0.14],
    [0.18, -0.14],
    [-0.18, 0.14],
    [0.18, 0.14]
  ].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.82, 8), mats.gold);
    pole.position.set(px, 0.45, pz);
    const wheel = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mats.chairBlack);
    wheel.position.set(px, 0.03, pz);
    cart.add(pole, wheel);
  });

  [0.2, 0.5, 0.8].forEach((ty) => {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.34), mats.creamMatte);
    tray.position.y = ty;
    tray.castShadow = true;
    cart.add(tray);
  });

  const spray = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.16, 10), mats.palePinkSofa);
  spray.position.set(-0.08, 0.9, 0);
  const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 10), mats.gold);
  brush.rotation.z = Math.PI / 2;
  brush.position.set(0.08, 0.84, 0.04);
  cart.add(spray, brush);

  st.add(cart);
  return st;
}

function createSkill3DNode(sk, mats, index) {
  const group = new THREE.Group();
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 12, 32), mats.gold);
  group.add(halo);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), mats.clearGlass);
  group.add(orb);

  const coreMat = new THREE.MeshStandardMaterial({
    color: sk.color,
    roughness: 0.28,
    metalness: 0.65
  });

  let emblem;
  if (index === 0) {
    emblem = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.03), coreMat);
    b1.rotation.z = 0.55;
    const b2 = b1.clone();
    b2.rotation.z = -0.55;
    emblem.add(b1, b2);
  } else if (index === 1) {
    emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), coreMat);
  } else if (index === 2) {
    emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 12), coreMat);
  } else if (index === 3) {
    emblem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), coreMat);
  } else if (index === 4) {
    emblem = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 12), coreMat);
  } else {
    emblem = new THREE.Mesh(new THREE.TorusKnotGeometry(0.08, 0.025, 40, 8), coreMat);
  }

  group.add(emblem);
  return group;
}
