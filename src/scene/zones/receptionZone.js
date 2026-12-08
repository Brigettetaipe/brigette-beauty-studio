import * as THREE from 'three';
import { createDiplomaTexture, createSignTexture, tagInteractive } from '../materials.js';

export function buildReceptionZone(scene, mats) {
  const zone = new THREE.Group();
  const animTargets = {};

  // =========================================================================
  // 1. TROFEOS — A la izquierda de la Recepción (X = -15.0)
  // =========================================================================
  const trophyCase = createTrophyVitrine(mats);
  trophyCase.position.set(-15.0, 0, -2.5);
  tagInteractive(trophyCase, 'trophies', 'Sección de Trofeos', 'Logros & Distinciones');
  zone.add(trophyCase);

  // =========================================================================
  // 2. RECEPCIÓN CENTRAL — Brigette en la computadora con café (X = -11.6)
  // =========================================================================
  const receptionGroup = new THREE.Group();
  receptionGroup.position.set(-11.6, 0, -0.5);

  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.02, 0.86), mats.creamMatte);
  deskBody.position.y = 0.51;
  deskBody.castShadow = true;
  deskBody.receiveShadow = true;
  receptionGroup.add(deskBody);

  for (let i = -11; i <= 11; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.88, 0.04), mats.gold);
    slat.position.set(i * 0.1, 0.5, 0.44);
    receptionGroup.add(slat);
  }

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.94), mats.marble);
  deskTop.position.y = 1.06;
  deskTop.castShadow = true;
  receptionGroup.add(deskTop);

  // Laptop
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.2, 1.1, 0.05);
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.28), mats.chrome);
  laptopBase.position.y = 0.01;
  const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.015), mats.chrome);
  laptopScreen.position.set(0, 0.15, -0.13);
  laptopScreen.rotation.x = -0.2;
  const screenGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xf7f2ea })
  );
  screenGlow.position.set(0, 0.15, -0.14);
  screenGlow.rotation.y = Math.PI;
  screenGlow.rotation.x = 0.2;
  laptopGroup.add(laptopBase, laptopScreen, screenGlow);
  receptionGroup.add(laptopGroup);

  // Coffee cup + steam
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(0.32, 1.1, 0.12);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.015, 16), mats.creamMatte);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.095, 16), mats.creamMatte);
  mug.position.y = 0.055;
  const coffeeSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(0.043, 0.043, 0.005, 16),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.2 })
  );
  coffeeSurface.position.y = 0.098;
  coffeeGroup.add(saucer, mug, coffeeSurface);

  const steamGroup = new THREE.Group();
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.48 });
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), steamMat);
    puff.position.set(0, 0.14 + s * 0.05, 0);
    steamGroup.add(puff);
  }
  coffeeGroup.add(steamGroup);
  animTargets.coffeeSteam = steamGroup;
  receptionGroup.add(coffeeGroup);

  // Brigette Taipe seated on a BLACK chair
  const brigette = createBrigetteAvatar(mats);
  brigette.group.position.set(-0.08, 0, -0.62);
  receptionGroup.add(brigette.group);
  animTargets.brigetteHead = brigette.head;

  tagInteractive(receptionGroup, 'brigette', 'Brigette Taipe en Recepción', 'Anfitriona & Fundadora');
  zone.add(receptionGroup);

  // Backlit wall sign behind reception
  const signTex = createSignTexture('BRIGETTE TAIPE', 'Estudio de Belleza Integral');
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.86, 0.08),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  signBoard.position.set(-11.6, 2.85, -4.02);
  signBoard.castShadow = true;
  zone.add(signBoard);

  // =========================================================================
  // 3. ESTUDIOS — A la derecha de la Recepción (X = -8.2)
  // =========================================================================
  const studiesGroup = createStudiesCorner(mats);
  studiesGroup.position.set(-8.2, 0, 0);
  zone.add(studiesGroup);

  // Retail Product Display Shelf between Studies & Waiting Room (X = -5.6)
  const retailShelf = createRetailShelf(mats);
  retailShelf.position.set(-5.6, 0, -3.55);
  tagInteractive(retailShelf, 'retail', 'Estante de Productos', 'Venta & Cuidado en Casa');
  zone.add(retailShelf);

  // =========================================================================
  // 4. SALA DE ESPERA — Sillones Rosa Pálido, TV, Comida & Perritos en Camitas
  // =========================================================================
  const rug = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.02, 3.8), mats.taupe);
  rug.position.set(-0.6, 0.01, 0.2);
  rug.receiveShadow = true;
  zone.add(rug);

  // Pale Pink Sofas (Sillones color rosa pálido)
  const mainSofa = createPalePinkSofa(2.4, mats);
  mainSofa.position.set(-1.6, 0, 1.35);
  mainSofa.rotation.y = Math.PI; // facing TV on back wall
  zone.add(mainSofa);

  const armChair = createPalePinkSofa(1.05, mats);
  armChair.position.set(-3.3, 0, -0.1);
  armChair.rotation.y = Math.PI / 2.2;
  zone.add(armChair);

  // Coffee table with reading books
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-1.6, 0, -0.15);
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 28), mats.marble);
  tableTop.position.y = 0.42;
  tableTop.castShadow = true;
  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.4, 20), mats.creamMatte);
  tableBase.position.y = 0.2;
  coffeeTable.add(tableTop, tableBase);

  [0xe9c8ce, 0xc9a96e, 0xf5efe6].forEach((col, i) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.3 - i * 0.03, 0.045, 0.22 - i * 0.02),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })
    );
    book.position.set(-0.08, 0.47 + i * 0.048, 0.02);
    book.rotation.y = i * 0.22;
    coffeeTable.add(book);
  });
  tagInteractive(coffeeTable, 'reading', 'Rincón de Lectura', 'Pasión por los Libros');
  zone.add(coffeeTable);

  // Televisor (TV) on the pink back wall facing the pale pink sofas
  const tvGroup = createWallTV(mats);
  tvGroup.position.set(-1.6, 1.85, -3.98);
  tagInteractive(tvGroup, 'tv', 'Televisor en Sala de Espera', 'Entretenimiento & Lookbooks');
  zone.add(tvGroup);

  // Zona de Comida (Snack, Pastry & Beverage Bar at X = +1.7)
  const foodZone = createFoodZone(mats);
  foodZone.position.set(1.75, 0, -2.9);
  tagInteractive(foodZone, 'foodZone', 'Zona de Comida & Snacks', 'Café, Postres y Bebidas');
  zone.add(foodZone);

  // Docky & Boby en sus camitas (two cozy pet beds!)
  const dogsGroup = new THREE.Group();
  const dockyBed = createPetBed(0xe8c4c9, mats);
  dockyBed.position.set(0.55, 0, 1.35);
  const bobyBed = createPetBed(0xd9cfc3, mats);
  bobyBed.position.set(1.55, 0, 1.45);

  const docky = createStylizedDog({
    coatColor: 0xd4a36a,
    earColor: 0xa6733c,
    position: [0.55, 0.07, 1.35],
    rotationY: -0.35,
    scale: 0.92
  });
  const boby = createStylizedDog({
    coatColor: 0xf4eee6,
    earColor: 0x7c6858,
    position: [1.55, 0.07, 1.45],
    rotationY: -0.65,
    scale: 0.86
  });

  dogsGroup.add(dockyBed, bobyBed, docky.group, boby.group);
  tagInteractive(dogsGroup, 'dogs', 'Docky & Boby en sus Camitas', 'Mascotas del Estudio');
  zone.add(dogsGroup);
  animTargets.dockyTail = docky.tail;
  animTargets.bobyTail = boby.tail;

  scene.add(zone);
  return animTargets;
}

function createTrophyVitrine(mats) {
  const trophyCase = new THREE.Group();

  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 0.7), mats.creamMatte);
  ped.position.y = 0.425;
  ped.castShadow = true;
  trophyCase.add(ped);

  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 0.76), mats.marble);
  pedTop.position.y = 0.88;
  trophyCase.add(pedTop);

  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.48, 0.6), mats.clearGlass);
  glassBox.position.y = 1.65;
  trophyCase.add(glassBox);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 0.68), mats.gold);
  crown.position.y = 2.42;
  const ledTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.025, 0.35), mats.ledThin);
  ledTop.position.y = 2.37;
  trophyCase.add(crown, ledTop);

  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.03, 0.54), mats.frostedGlass);
  midShelf.position.y = 1.62;
  trophyCase.add(midShelf);

  [-0.52, 0, 0.52].forEach((tx, idx) => {
    const t1 = createTrophy3D(mats, 0.95 + (idx === 1 ? 0.18 : 0));
    t1.position.set(tx, 0.91, 0);
    const t2 = createTrophy3D(mats, 0.78);
    t2.position.set(tx, 1.64, 0);
    trophyCase.add(t1, t2);
  });

  const signTex = createSignTexture('TROFEOS', 'Reconocimientos');
  const trophySign = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.46, 0.05),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  trophySign.position.set(0, 2.9, -0.2);
  trophyCase.add(trophySign);

  return trophyCase;
}

function createTrophy3D(mats, scale = 1) {
  const t = new THREE.Group();
  t.scale.setScalar(scale);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.15), mats.charcoal);
  base.position.y = 0.04;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.042, 0.16, 12), mats.gold);
  stem.position.y = 0.16;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.04, 0.17, 16), mats.gold);
  cup.position.y = 0.31;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 8, 20), mats.gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.4;
  t.add(base, stem, cup, ring);
  return t;
}

function createStudiesCorner(mats) {
  const group = new THREE.Group();

  const scienceTex = createDiplomaTexture(
    'Bachiller en Ciencias',
    'Formación científica aplicada a la cosmética y cuidado integral.',
    'Título Académico'
  );
  const diploma1 = createFramedDiploma(scienceTex, mats);
  diploma1.position.set(-0.72, 2.25, -3.96);
  tagInteractive(diploma1, 'studiesScience', 'Bachiller en Ciencias', 'Sección de Estudios');
  group.add(diploma1);

  const beautyTex = createDiplomaTexture(
    'Belleza Integral',
    'Titulación completa en todas las secciones: Estilismo, Color, Facial, Uñas, Depilación y Maquillaje.',
    'Certificación Profesional'
  );
  const diploma2 = createFramedDiploma(beautyTex, mats);
  diploma2.position.set(0.72, 2.25, -3.96);
  tagInteractive(diploma2, 'studiesBeauty', 'Títulos en Belleza Integral', 'Todas las Secciones');
  group.add(diploma2);

  // Study console with books
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, 0, -3.35);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 0.52), mats.marble);
  top.position.y = 0.85;
  top.castShadow = true;
  consoleGroup.add(top);

  [-1.08, 1.08].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.44), mats.gold);
    leg.position.set(lx, 0.42, 0);
    consoleGroup.add(leg);
  });

  const spineColors = [0xc9a96e, 0xe9c8ce, 0xd9cfc3, 0x262322, 0xf5efe6];
  spineColors.forEach((col, i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.26 + (i % 2) * 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
    );
    b.position.set(-0.82 + i * 0.06, 1.01, -0.05);
    consoleGroup.add(b);
  });

  tagInteractive(consoleGroup, 'reading', 'Biblioteca & Estudio', 'Lectura y Formación');
  group.add(consoleGroup);

  return group;
}

function createFramedDiploma(tex, mats) {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.42, 0.05), mats.gold);
  frame.castShadow = true;
  const matBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 1.3),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 })
  );
  matBoard.position.z = 0.028;
  group.add(frame, matBoard);
  return group;
}

function createPalePinkSofa(width, mats) {
  const sofa = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(width, 0.36, 0.9), mats.palePinkSofa);
  seat.position.y = 0.28;
  seat.castShadow = true;
  sofa.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(width, 0.56, 0.22), mats.palePinkSofa);
  backrest.position.set(0, 0.64, -0.34);
  backrest.castShadow = true;
  sofa.add(backrest);

  [-width / 2 + 0.11, width / 2 - 0.11].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.9), mats.palePinkSofa);
    arm.position.set(ax, 0.4, 0);
    arm.castShadow = true;
    sofa.add(arm);
  });

  // Black minimalist legs
  [-width / 2 + 0.15, width / 2 - 0.15].forEach((lx) => {
    [-0.35, 0.35].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.1, 8), mats.chairBlack);
      leg.position.set(lx, 0.05, lz);
      sofa.add(leg);
    });
  });

  return sofa;
}

function createWallTV(mats) {
  const tv = new THREE.Group();

  // Sleek black bezel
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.22, 0.06), mats.chairBlack);
  frame.castShadow = true;
  tv.add(frame);

  // Subtle glowing screen with studio lookbook gradient
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 288);
  grad.addColorStop(0, '#f7dce0');
  grad.addColorStop(1, '#fffaf5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 288);
  ctx.fillStyle = '#2d2926';
  ctx.font = '600 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BRIGETTE TAIPE STUDIO', 256, 138);
  ctx.fillStyle = '#9a7b45';
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('BELLEZA INTEGRAL • BIENVENIDA', 256, 174);

  const screenTex = new THREE.CanvasTexture(canvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.98, 1.1),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.z = 0.032;
  tv.add(screen);

  // Thin LED backlight halo behind TV
  const backLed = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.26, 0.02), mats.ledThin);
  backLed.position.z = -0.025;
  tv.add(backLed);

  return tv;
}

function createFoodZone(mats) {
  const food = new THREE.Group();

  // Marble & cream snack bar counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.92, 0.65), mats.creamMatte);
  counter.position.y = 0.46;
  counter.castShadow = true;
  food.add(counter);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.72), mats.marble);
  top.position.y = 0.95;
  top.castShadow = true;
  food.add(top);

  // Glass pastry dome with mini cupcakes/macarons
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.02, 18), mats.gold);
  plate.position.set(-0.38, 0.99, 0.05);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.clearGlass
  );
  dome.position.set(-0.38, 1.0, 0.05);
  food.add(plate, dome);

  [0xf2a7b3, 0xe8c488, 0xd8b4a0].forEach((col, i) => {
    const pastry = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
    );
    pastry.position.set(-0.44 + i * 0.06, 1.03, 0.05 + (i % 2) * 0.04);
    food.add(pastry);
  });

  // Coffee / Tea Dispenser & Cups
  const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.26), mats.chairBlack);
  dispenser.position.set(0.42, 1.16, -0.05);
  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.08, 12), mats.palePinkSofa);
  cup1.position.set(0.12, 1.02, 0.12);
  const cup2 = cup1.clone();
  cup2.position.set(0.22, 1.02, 0.12);
  food.add(dispenser, cup1, cup2);

  // Sign above food zone
  const signTex = createSignTexture('ZONA DE COMIDA', 'Snacks, Café & Bebidas');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.42, 0.04),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  sign.position.set(0, 2.05, -0.9);
  food.add(sign);

  return food;
}

function createPetBed(cushionColor, mats) {
  const bed = new THREE.Group();
  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.1, 12, 24),
    mats.taupe
  );
  outerRim.rotation.x = Math.PI / 2;
  outerRim.position.y = 0.09;
  outerRim.castShadow = true;

  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: cushionColor, roughness: 0.9 })
  );
  cushion.position.y = 0.05;
  bed.add(outerRim, cushion);
  return bed;
}

function createStylizedDog({ coatColor, earColor, position, rotationY, scale }) {
  const group = new THREE.Group();
  group.position.set(...position);
  group.rotation.y = rotationY;
  group.scale.setScalar(scale);

  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.85 });
  const earMat = new THREE.MeshStandardMaterial({ color: earColor, roughness: 0.85 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x2a2421, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.28, 6, 12), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.2, 0);
  body.castShadow = true;
  group.add(body);

  [
    [-0.09, 0.14],
    [0.09, 0.14],
    [-0.09, -0.14],
    [0.09, -0.14]
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.16, 8), coatMat);
    leg.position.set(lx, 0.08, lz);
    group.add(leg);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), coatMat);
  head.position.set(0, 0.35, 0.22);
  head.castShadow = true;
  group.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), coatMat);
  snout.position.set(0, 0.32, 0.34);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), noseMat);
  nose.position.set(0, 0.34, 0.4);
  group.add(snout, nose);

  [-0.055, 0.055].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), noseMat);
    eye.position.set(ex, 0.38, 0.33);
    group.add(eye);
  });

  [-0.12, 0.12].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.09, 4, 8), earMat);
    ear.position.set(ex, 0.33, 0.2);
    ear.rotation.z = i === 0 ? 0.35 : -0.35;
    group.add(ear);
  });

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.24, -0.2);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.14, 4, 8), earMat);
  tail.position.set(0, 0.08, -0.04);
  tail.rotation.x = -0.6;
  tailPivot.add(tail);
  group.add(tailPivot);

  return { group, tail: tailPivot };
}

function createBrigetteAvatar(mats) {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6bca2, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.55 });

  // Black swivel chair
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.08), mats.chairBlack);
  chairBack.position.set(0, 0.92, -0.24);
  group.add(chairBack);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.54, 14), mats.creamMatte);
  torso.position.set(0, 0.96, 0);
  torso.castShadow = true;
  group.add(torso);

  [-0.2, 0.2].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 10), mats.creamMatte);
    arm.position.set(ax, 1.0, 0.16);
    arm.rotation.x = Math.PI / 2.6;
    group.add(arm);
  });

  const head = new THREE.Group();
  head.position.set(0, 1.38, 0.02);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), skinMat);
  face.castShadow = true;
  head.add(face);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.158, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.rotation.x = -0.25;
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), hairMat);
  hairBun.position.set(0, -0.02, -0.17);
  head.add(hairCap, hairBun);

  group.add(head);
  return { group, head };
}

function createRetailShelf(mats) {
  const shelfGroup = new THREE.Group();
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.3, 0.08), mats.creamMatte);
  backPanel.position.y = 1.15;
  backPanel.castShadow = true;
  shelfGroup.add(backPanel);

  const bottleColors = [0xf5efe6, 0xe9c8ce, 0xc9a96e, 0xd8dfd5];
  for (let s = 0; s < 4; s++) {
    const sy = 0.45 + s * 0.52;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.34), mats.marble);
    plank.position.set(0, sy, 0.17);
    shelfGroup.add(plank);

    for (let b = -2; b <= 2; b++) {
      const mat = new THREE.MeshStandardMaterial({
        color: bottleColors[(s + b + 4) % bottleColors.length],
        roughness: 0.25,
        metalness: 0.1
      });
      const isJar = (s + b) % 2 === 0;
      const item = isJar
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.085, 12), mat)
        : new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.17, 12), mat);
      item.position.set(b * 0.26, sy + (isJar ? 0.06 : 0.1), 0.18);
      shelfGroup.add(item);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10), mats.gold);
      cap.position.set(b * 0.26, sy + (isJar ? 0.11 : 0.195), 0.18);
      shelfGroup.add(cap);
    }
  }

  return shelfGroup;
}
