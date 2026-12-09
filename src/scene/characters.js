import * as THREE from 'three';
import { box, cyl, sph, cap, torus, lathe, at, std, phys, makeCanvas, toTexture, FONT_SERIF } from './kit.js';

// ---------- Brigette sentada en recepción ----------

export function createBrigette(mats) {
  const g = new THREE.Group();
  const skin = std('#E2B091', { roughness: 0.6 });
  const hair = phys({ color: '#3A251C', roughness: 0.42, sheen: 0.6, sheenColor: new THREE.Color('#8A5A44') });
  const blouse = phys({ color: '#F3D5DB', roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color('#FFFFFF') });
  const vest = std('#2A2424', { roughness: 0.55 });
  const dark = std('#1E1614', { roughness: 0.3 });
  const white = std('#FFFFFF', { roughness: 0.2 });
  const lips = std('#C46A78', { roughness: 0.45 });
  const cheek = new THREE.MeshBasicMaterial({ color: '#F09AA5', transparent: true, opacity: 0.35, depthWrite: false });

  // Silla negra giratoria con base dorada
  const chair = new THREE.Group();
  at(box(0.56, 0.1, 0.52, mats.leather, 0.05), 0, 0.52, 0, chair);
  at(box(0.52, 0.62, 0.09, mats.leather, 0.06), 0, 0.92, -0.25, chair).rotation.x = -0.08;
  at(cyl(0.035, 0.035, 0.36, mats.chrome, 12), 0, 0.3, 0, chair);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = box(0.3, 0.03, 0.05, mats.gold, 0.012);
    leg.position.set(Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15);
    leg.rotation.y = -a;
    chair.add(leg);
    at(sph(0.03, mats.blackMatte, 10, 8), Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, chair);
  }
  g.add(chair);

  // Cuerpo
  const body = new THREE.Group();
  body.position.set(0, 0.56, 0.02);
  body.userData.movil = true; // respira
  g.add(body);
  const torso = lathe(
    [
      [0.001, 0],
      [0.2, 0.0],
      [0.19, 0.12],
      [0.16, 0.3],
      [0.19, 0.48],
      [0.22, 0.6],
      [0.2, 0.66],
      [0.07, 0.72],
      [0.001, 0.73]
    ],
    blouse,
    28
  );
  torso.scale.set(1, 1, 0.78);
  body.add(torso);
  // chaleco negro tipo uniforme de salón
  const vestMesh = lathe(
    [
      [0.001, 0.05],
      [0.205, 0.05],
      [0.168, 0.3],
      [0.195, 0.48],
      [0.2, 0.55],
      [0.001, 0.56]
    ],
    vest,
    28,
  );
  vestMesh.scale.set(1.02, 1, 0.8);
  body.add(vestMesh);
  // insignia dorada con nombre
  at(box(0.09, 0.025, 0.01, mats.gold, 0.004), 0.1, 0.46, 0.158, body);
  // cuello
  at(cyl(0.05, 0.055, 0.12, skin, 14), 0, 0.76, 0, body);

  // Brazos (hombro → codo → manos sobre el escritorio)
  const arms = [];
  [-1, 1].forEach((s) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.21, 0.6, 0);
    shoulder.rotation.set(0.5, 0, s * 0.12);
    body.add(shoulder);
    at(cap(0.055, 0.22, blouse, 6, 12), 0, -0.14, 0, shoulder);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    elbow.rotation.set(-1.45, 0, 0);
    elbow.userData.movil = true; // teclea
    shoulder.add(elbow);
    at(cap(0.045, 0.2, skin, 6, 12), 0, -0.12, 0, elbow);
    const hand = sph(0.05, skin, 12, 10);
    hand.scale.set(1, 0.7, 1.25);
    at(hand, 0, -0.27, 0.0, elbow);
    arms.push(elbow);
  });

  // Cabeza
  const head = new THREE.Group();
  head.position.set(0, 0.98, 0.02);
  head.userData.movil = true; // mira a los lados
  body.add(head);
  const face = sph(0.165, skin, 32, 24);
  face.scale.set(1, 1.08, 0.98);
  head.add(face);
  // cabello: casquete, flequillo lateral, mechones y moño alto
  const capHair = new THREE.Mesh(new THREE.SphereGeometry(0.178, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hair);
  capHair.rotation.x = -0.32;
  capHair.position.set(0, 0.012, -0.012);
  head.add(capHair);
  const backHair = sph(0.172, hair, 24, 18);
  backHair.scale.set(1.02, 1.0, 0.9);
  at(backHair, 0, -0.01, -0.045, head);
  const fringe = sph(0.11, hair, 18, 12);
  fringe.scale.set(1.25, 0.42, 0.7);
  at(fringe, -0.06, 0.13, 0.1, head).rotation.z = 0.35;
  [-1, 1].forEach((s) => {
    const lock = cap(0.04, 0.17, hair, 6, 10);
    at(lock, s * 0.155, -0.07, 0.03, head).rotation.z = s * 0.12;
  });
  const bun = sph(0.095, hair, 20, 16);
  at(bun, 0, 0.17, -0.12, head);
  const bunRing = torus(0.06, 0.012, mats.gold, 8, 24);
  bunRing.rotation.x = 1.0;
  at(bunRing, 0, 0.12, -0.085, head);
  // ojos con brillo
  const eyes = [];
  [-1, 1].forEach((s) => {
    const eye = new THREE.Group();
    eye.position.set(s * 0.06, 0.015, 0.148);
    eye.userData.movil = true; // parpadea
    head.add(eye);
    const iris = sph(0.024, dark, 14, 12);
    iris.scale.set(1, 1.15, 0.6);
    eye.add(iris);
    at(sph(0.008, white, 8, 6), 0.008, 0.01, 0.014, eye);
    const lash = torus(0.026, 0.005, dark, 4, 12, Math.PI * 0.8);
    lash.rotation.z = Math.PI * 0.1;
    at(lash, 0, 0.004, 0.006, eye);
    eyes.push(eye);
    const brow = cap(0.006, 0.045, hair, 4, 6);
    brow.rotation.z = Math.PI / 2 + s * -0.15;
    at(brow, s * 0.062, 0.07, 0.15, head);
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), cheek);
    at(ch, s * 0.09, -0.04, 0.142, head).rotation.y = s * 0.45;
    // aretes dorados
    at(sph(0.014, mats.gold, 10, 8), s * 0.163, -0.06, 0.0, head);
  });
  const smile = torus(0.035, 0.008, lips, 6, 16, Math.PI * 0.8);
  smile.rotation.z = Math.PI + Math.PI * 0.1;
  at(smile, 0, -0.065, 0.152, head);
  const nose = sph(0.015, skin, 10, 8);
  at(nose, 0, -0.01, 0.165, head);

  g.userData.anima = true; // se mueve: no se junta con el resto
  // pero sus partes rígidas sí se juntan entre ellas (menos objetos que dibujar)
  g.userData.juntarDentro = [chair, body, head, ...eyes];
  g.userData.update = (t) => {
    // respira, mira a la pantalla y a quien llega, parpadea y teclea
    body.scale.y = 1 + Math.sin(t * 1.6) * 0.006;
    const look = Math.sin(t * 0.35);
    head.rotation.y = look > 0.55 ? -0.55 : Math.sin(t * 0.8) * 0.08;
    head.rotation.x = Math.sin(t * 0.6) * 0.03;
    head.rotation.z = Math.sin(t * 0.45) * 0.04;
    const blink = (t % 4.2) < 0.12 ? 0.15 : 1;
    eyes.forEach((e) => (e.scale.y = blink));
    arms[0].rotation.x = -1.45 + Math.max(0, Math.sin(t * 13)) * 0.06;
    arms[1].rotation.x = -1.45 + Math.max(0, Math.sin(t * 13 + 2)) * 0.06;
  };
  return g;
}

// ---------- Docky y Boby ----------

function nameTag(letter) {
  const [c, ctx] = makeCanvas(64, 64);
  ctx.fillStyle = '#D8B26A';
  ctx.beginPath();
  ctx.arc(32, 32, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5A3E14';
  ctx.font = `700 34px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 32, 34);
  return toTexture(c);
}

function dogParts({ coat, ears, belly, collar, letter }) {
  return {
    coat: std(coat, { roughness: 0.92 }),
    ears: std(ears, { roughness: 0.92 }),
    belly: std(belly, { roughness: 0.92 }),
    nose: std('#231B18', { roughness: 0.25 }),
    eye: std('#1C1412', { roughness: 0.15 }),
    shine: new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
    tongue: std('#EE8C9A', { roughness: 0.5 }),
    collar: std(collar, { roughness: 0.5 }),
    tag: new THREE.MeshStandardMaterial({ map: nameTag(letter), metalness: 0.6, roughness: 0.3 })
  };
}

function dogHead(m, { sleepy = false } = {}) {
  const head = new THREE.Group();
  const skull = sph(0.16, m.coat, 24, 18);
  skull.scale.set(1.05, 0.95, 0.98);
  head.add(skull);
  const muzzle = sph(0.085, m.belly, 18, 14);
  muzzle.scale.set(1.1, 0.8, 1.0);
  at(muzzle, 0, -0.05, 0.13, head);
  at(sph(0.028, m.nose, 12, 10), 0, -0.02, 0.215, head).scale.set(1.25, 0.9, 0.9);
  const eyes = [];
  [-1, 1].forEach((s) => {
    if (sleepy) {
      const lid = torus(0.024, 0.006, m.nose, 4, 12, Math.PI);
      lid.rotation.z = Math.PI;
      at(lid, s * 0.065, 0.035, 0.14, head);
    } else {
      const e = new THREE.Group();
      e.userData.movil = true; // parpadea
      at(e, s * 0.066, 0.03, 0.135, head);
      const ball = sph(0.032, m.eye, 14, 12);
      ball.scale.set(1, 1.08, 0.7);
      e.add(ball);
      at(sph(0.011, m.shine, 8, 6), 0.01, 0.013, 0.02, e);
      eyes.push(e);
    }
  });
  const earPivots = [];
  [-1, 1].forEach((s) => {
    const p = new THREE.Group();
    p.position.set(s * 0.125, 0.1, -0.01);
    p.rotation.z = s * 0.55;
    p.userData.movil = true; // mueve las orejas
    head.add(p);
    const ear = cap(0.05, 0.11, m.ears, 6, 10);
    ear.scale.set(1, 1, 0.42);
    at(ear, 0, -0.08, 0, p);
    earPivots.push(p);
  });
  return { head, eyes, earPivots };
}

// Perrito sentado, juguetón (Docky)
export function createSittingDog(colors) {
  const m = dogParts(colors);
  const g = new THREE.Group();
  const chest = sph(0.15, m.coat, 20, 16);
  chest.scale.set(0.95, 1.2, 0.9);
  at(chest, 0, 0.24, 0.02, g);
  const bellyPatch = sph(0.1, m.belly, 16, 12);
  bellyPatch.scale.set(0.8, 1.3, 0.5);
  at(bellyPatch, 0, 0.24, 0.1, g);
  [-1, 1].forEach((s) => {
    const haunch = sph(0.11, m.coat, 16, 12);
    haunch.scale.set(0.9, 0.85, 1.25);
    at(haunch, s * 0.1, 0.1, -0.06, g);
    at(cap(0.038, 0.16, m.coat, 6, 10), s * 0.065, 0.1, 0.1, g);
    const paw = sph(0.045, m.belly, 12, 10);
    paw.scale.set(1, 0.65, 1.3);
    at(paw, s * 0.065, 0.025, 0.13, g);
    const back = sph(0.05, m.coat, 12, 10);
    back.scale.set(1, 0.6, 1.5);
    at(back, s * 0.13, 0.03, 0.02, g);
  });
  const collar = torus(0.095, 0.017, m.collar, 8, 24);
  collar.rotation.x = Math.PI / 2 - 0.25;
  at(collar, 0, 0.39, 0.03, g);
  at(new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), m.tag), 0, 0.33, 0.125, g).rotation.x = -0.25;

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.52, 0.06);
  g.add(headPivot);
  const { head, eyes, earPivots } = dogHead(m);
  headPivot.add(head);
  const tongue = sph(0.03, m.tongue, 10, 8);
  tongue.userData.movil = true;
  tongue.scale.set(0.9, 0.4, 1);
  at(tongue, 0, -0.1, 0.17, head);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.08, -0.17);
  g.add(tailPivot);
  const tail = cap(0.03, 0.16, m.coat, 6, 10);
  tail.rotation.x = -0.7;
  at(tail, 0, 0.07, -0.05, tailPivot);

  // lo que no se mueve va a un grupo propio, que se junta en pocas mallas
  const fijo = new THREE.Group();
  [...g.children].forEach((c) => {
    if (c !== chest && c !== headPivot && c !== tailPivot) fijo.add(c);
  });
  g.add(fijo);
  g.userData.anima = true;
  g.userData.juntarDentro = [fijo, head];
  g.userData.update = (t) => {
    tailPivot.rotation.z = Math.sin(t * 11) * 0.55;
    headPivot.rotation.z = Math.sin(t * 0.9) * 0.22;
    headPivot.rotation.y = Math.sin(t * 0.55) * 0.25;
    earPivots[0].rotation.z = -0.55 - Math.sin(t * 2.2) * 0.08;
    earPivots[1].rotation.z = 0.55 + Math.sin(t * 2.2 + 1) * 0.08;
    tongue.position.y = -0.1 + Math.sin(t * 6) * 0.006;
    const blink = (t % 3.4) < 0.1 ? 0.15 : 1;
    eyes.forEach((e) => (e.scale.y = blink));
    chest.scale.y = 1.2 + Math.sin(t * 5) * 0.015;
  };
  return g;
}

// Perrito acostado, tranquilo (Boby), durmiendo en su camita
export function createLyingDog(colors) {
  const m = dogParts(colors);
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const torsoMesh = cap(0.13, 0.26, m.coat, 8, 16);
  torsoMesh.rotation.x = Math.PI / 2;
  at(torsoMesh, 0, 0.12, -0.04, body);
  [-1, 1].forEach((s) => {
    const paw = cap(0.04, 0.16, m.coat, 6, 10);
    paw.rotation.x = Math.PI / 2;
    at(paw, s * 0.06, 0.04, 0.2, body);
    const tip = sph(0.045, m.belly, 12, 10);
    tip.scale.set(1, 0.6, 1.2);
    at(tip, s * 0.06, 0.035, 0.3, body);
    const haunch = sph(0.1, m.coat, 14, 12);
    haunch.scale.set(0.8, 0.75, 1.2);
    at(haunch, s * 0.07, 0.1, -0.2, body);
  });
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.16, 0.22);
  body.add(headPivot);
  const { head, earPivots } = dogHead(m, { sleepy: true });
  head.scale.setScalar(0.92);
  headPivot.add(head);
  headPivot.rotation.set(0.35, 0.2, 0.15);
  const collar = torus(0.085, 0.016, m.collar, 8, 24);
  at(collar, 0, 0.13, 0.12, body);
  at(new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), m.tag), 0.02, 0.06, 0.2, body).rotation.x = -0.6;
  // cola enroscada
  const tail = torus(0.12, 0.028, m.coat, 8, 18, Math.PI * 0.9);
  tail.userData.movil = true;
  tail.rotation.set(Math.PI / 2, 0, 0.6);
  at(tail, 0.06, 0.05, -0.16, body);

  // "zzz" flotando
  const zzz = new THREE.Group();
  const zMat = new THREE.SpriteMaterial({ map: zTexture(), transparent: true, depthWrite: false, opacity: 0 });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Sprite(zMat.clone());
    s.scale.setScalar(0.09 + i * 0.03);
    zzz.add(s);
  }
  zzz.userData.extra = true;
  g.add(zzz);

  g.userData.anima = true;
  g.userData.juntarDentro = [body]; // respira entero: sus piezas se juntan por dentro
  g.userData.update = (t) => {
    body.scale.set(1 + Math.sin(t * 1.4) * 0.025, 1 + Math.sin(t * 1.4) * 0.035, 1);
    earPivots[1].rotation.z = 0.55 + (Math.sin(t * 0.7) > 0.97 ? 0.3 : 0);
    tail.rotation.z = 0.6 + Math.sin(t * 0.8) * 0.12;
    zzz.children.forEach((s, i) => {
      const c = (t * 0.35 + i / 3) % 1;
      s.position.set(0.12 + c * 0.12, 0.35 + c * 0.35, 0.25);
      s.material.opacity = Math.sin(c * Math.PI) * 0.85;
    });
  };
  return g;
}

function zTexture() {
  const [c, ctx] = makeCanvas(64, 64);
  ctx.fillStyle = '#9B7FA8';
  ctx.font = `700 46px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('z', 32, 34);
  return toTexture(c);
}

// Camita redonda acolchada
export function petBed(color, mats) {
  const g = new THREE.Group();
  const plush = phys({ color, roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color('#FFFFFF') });
  const rim = torus(0.36, 0.11, plush, 14, 36);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1, 1, 0.9);
  at(rim, 0, 0.1, 0, g);
  at(cyl(0.38, 0.4, 0.06, mats.taupe, 32), 0, 0.03, 0, g);
  const cushion = sph(0.33, plush, 28, 12);
  cushion.scale.set(1, 0.18, 1);
  at(cushion, 0, 0.07, 0, g);
  return g;
}
