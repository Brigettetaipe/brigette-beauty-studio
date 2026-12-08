import * as THREE from 'three';
import { createDiplomaTexture, createSignTexture, tagInteractive } from '../materials.js';

export function buildAchievementsZone(scene, mats) {
  const zone = new THREE.Group();

  // 1. TROPHIES SHOWCASE VITRINE (X = 21.8)
  const trophyCase = new THREE.Group();
  trophyCase.position.set(21.8, 0, -2.8);

  // Marble & cream pedestal base
  const ped = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.72), mats.creamMatte);
  ped.position.y = 0.425;
  ped.castShadow = true;
  ped.receiveShadow = true;
  trophyCase.add(ped);

  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.06, 0.78), mats.marble);
  pedTop.position.y = 0.88;
  trophyCase.add(pedTop);

  // Glass vitrine enclosure
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.55, 0.62), mats.clearGlass);
  glassBox.position.y = 1.68;
  trophyCase.add(glassBox);

  // Top gold crown with warm LED strip
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.7), mats.gold);
  crown.position.y = 2.48;
  const ledTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 0.4), mats.ledWarm);
  ledTop.position.y = 2.42;
  trophyCase.add(crown, ledTop);

  // Middle glass shelf
  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.03, 0.56), mats.frostedGlass);
  midShelf.position.y = 1.65;
  trophyCase.add(midShelf);

  // 3D Sculpted Gold Trophies (bottom & top shelf)
  [-0.58, 0, 0.58].forEach((tx, idx) => {
    const t1 = createTrophy3D(mats, 1 + (idx === 1 ? 0.2 : 0));
    t1.position.set(tx, 0.91, 0);
    trophyCase.add(t1);

    const t2 = createTrophy3D(mats, 0.82);
    t2.position.set(tx, 1.67, 0);
    trophyCase.add(t2);
  });

  // Backlit sign above vitrine
  const trophySignTex = createSignTexture('TROFEOS', 'Reconocimientos & Excelencia');
  const trophySign = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.55, 0.05),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: trophySignTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  trophySign.position.set(0, 3.05, -0.25);
  trophyCase.add(trophySign);

  tagInteractive(trophyCase, 'trophies', 'Sección de Trofeos', 'Logros & Distinciones');
  zone.add(trophyCase);

  // 2. STUDIES & DIPLOMAS GALLERY (X = 25.4 to 27.8)
  const studiesWallTex = createSignTexture('ESTUDIOS', 'Formación Científica y Estética');
  const studiesSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.62, 0.05),
    [
      mats.gold,
      mats.gold,
      mats.gold,
      mats.gold,
      new THREE.MeshStandardMaterial({ map: studiesWallTex, roughness: 0.35 }),
      mats.gold
    ]
  );
  studiesSign.position.set(26.1, 3.45, -4.02);
  zone.add(studiesSign);

  // Diploma 1: Bachiller en Ciencias
  const scienceTex = createDiplomaTexture(
    'Bachiller en Ciencias',
    'Formación científica aplicada a la química cosmética y cuidado integral.',
    'Título Académico'
  );
  const diploma1 = createFramedDiploma(scienceTex, mats);
  diploma1.position.set(24.9, 2.25, -3.98);
  tagInteractive(diploma1, 'studiesScience', 'Bachiller en Ciencias', 'Sección de Estudios');
  zone.add(diploma1);

  // Diploma 2: Títulos en Belleza Integral (Todas las secciones)
  const beautyTex = createDiplomaTexture(
    'Belleza Integral',
    'Titulación completa en todas las secciones: Estilismo, Color, Facial, Uñas, Depilación y Maquillaje.',
    'Certificación Profesional'
  );
  const diploma2 = createFramedDiploma(beautyTex, mats);
  diploma2.position.set(27.2, 2.25, -3.98);
  tagInteractive(
    diploma2,
    'studiesBeauty',
    'Títulos en Belleza Integral',
    'Todas las Secciones'
  );
  zone.add(diploma2);

  // Study & Reading Console below diplomas (books + open book on stand)
  const studyConsole = new THREE.Group();
  studyConsole.position.set(26.05, 0, -3.35);

  const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.07, 0.55), mats.marble);
  consoleTop.position.y = 0.85;
  consoleTop.castShadow = true;
  studyConsole.add(consoleTop);

  [-1.25, 1.25].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.48), mats.gold);
    leg.position.set(lx, 0.42, 0);
    studyConsole.add(leg);
  });

  // 3D Open Book on gold stand
  const bookStand = new THREE.Group();
  bookStand.position.set(0, 0.9, 0);
  const pageLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.3), mats.wallIvory);
  pageLeft.position.set(-0.12, 0.1, 0);
  pageLeft.rotation.z = 0.2;
  pageLeft.rotation.x = 0.25;
  const pageRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.3), mats.wallIvory);
  pageRight.position.set(0.12, 0.1, 0);
  pageRight.rotation.z = -0.2;
  pageRight.rotation.x = 0.25;
  bookStand.add(pageLeft, pageRight);
  studyConsole.add(bookStand);

  // Vertical book collection on console
  const spineColors = [0xc9a96e, 0xe8d5ce, 0xd9cfc3, 0x9aa896, 0xf2ebe1];
  spineColors.forEach((col, i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.28 + (i % 2) * 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
    );
    b.position.set(-1.05 + i * 0.06, 1.02, -0.05);
    b.castShadow = true;
    studyConsole.add(b);
  });

  tagInteractive(studyConsole, 'reading', 'Biblioteca & Estudio', 'Lectura y Formación Continua');
  zone.add(studyConsole);

  scene.add(zone);
}

function createTrophy3D(mats, scale = 1) {
  const t = new THREE.Group();
  t.scale.setScalar(scale);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), mats.charcoal);
  base.position.y = 0.04;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.16, 12), mats.gold);
  stem.position.y = 0.16;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.04, 0.18, 16), mats.gold);
  cup.position.y = 0.32;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 20), mats.gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.41;

  t.add(base, stem, cup, ring);
  return t;
}

function createFramedDiploma(tex, mats) {
  const group = new THREE.Group();

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.68, 0.05), mats.gold);
  frame.castShadow = true;

  const matBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.54),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 })
  );
  matBoard.position.z = 0.028;

  group.add(frame, matBoard);
  return group;
}
