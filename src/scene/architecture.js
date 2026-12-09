import * as THREE from 'three';
import { box, cyl, sph, torus, lathe, at, rand, toTexture, softDot } from './kit.js';
import { windowViewCanvas } from './materials.js';

// Medidas del salón (todo el recorrido va de izquierda a derecha en X)
export const ROOM = { x0: -17.8, x1: 31.6, back: -4.2, front: 6.5, height: 5.0 };
export const WINDOWS_X = [-4.1, 4.4, 12.45, 20.0, 30.25];

export function buildArchitecture(scene, mats) {
  const g = new THREE.Group();
  const W = ROOM.x1 - ROOM.x0;
  const cx = (ROOM.x0 + ROOM.x1) / 2;

  // Piso de nogal en espiga
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, ROOM.front - ROOM.back), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0, (ROOM.front + ROOM.back) / 2);
  floor.receiveShadow = true;
  floor.userData.noCast = true;
  g.add(floor);

  // Pared rosa del fondo (no proyecta sombra para no oscurecer el salón)
  const back = box(W, ROOM.height, 0.3, mats.wall);
  at(back, cx, ROOM.height / 2, ROOM.back - 0.15, g);
  back.userData.noCast = true;

  // Paredes laterales
  [ROOM.x0 - 0.15, ROOM.x1 + 0.15].forEach((x) => {
    const side = box(0.3, ROOM.height, ROOM.front - ROOM.back + 0.3, mats.wall);
    at(side, x, ROOM.height / 2, (ROOM.front + ROOM.back) / 2, g);
    side.userData.noCast = true;
  });

  // Zócalo y friso blanco con paneles (instanciados)
  const wainH = 1.02;
  at(box(W, wainH, 0.05, mats.wainscot), cx, wainH / 2, ROOM.back + 0.025, g).userData.noCast = true;
  at(box(W, 0.045, 0.08, mats.gold), cx, wainH + 0.01, ROOM.back + 0.04, g);
  at(box(W, 0.14, 0.07, mats.cream), cx, 0.07, ROOM.back + 0.04, g);
  const panelGeo = new THREE.BoxGeometry(1.0, 0.62, 0.025);
  const panels = [];
  for (let x = ROOM.x0 + 0.8; x < ROOM.x1 - 0.5; x += 1.25) panels.push(x);
  const panelMesh = new THREE.InstancedMesh(panelGeo, mats.lacquer, panels.length);
  const m4 = new THREE.Matrix4();
  panels.forEach((x, i) => {
    m4.makeTranslation(x, 0.56, ROOM.back + 0.06);
    panelMesh.setMatrixAt(i, m4);
  });
  panelMesh.receiveShadow = true;
  g.add(panelMesh);

  // Moldura superior
  at(box(W, 0.16, 0.12, mats.cream), cx, ROOM.height - 0.08, ROOM.back + 0.06, g);
  at(box(W, 0.02, 0.03, mats.led), cx, ROOM.height - 0.19, ROOM.back + 0.06, g);

  // Techo con tiras LED finas
  const ceilD = 7.6;
  const ceiling = [];
  const ceil = box(W, 0.16, ceilD, mats.ceiling);
  at(ceil, cx, ROOM.height + 0.08, ROOM.back + ceilD / 2, g);
  ceil.userData.noShadow = true;
  ceiling.push(ceil);
  [-2.7, -0.9, 0.9, 2.6].forEach((z) => {
    const strip = at(box(W - 1, 0.02, 0.035, mats.led), cx, ROOM.height - 0.005, z, g);
    strip.userData.noShadow = true;
    ceiling.push(strip);
  });
  g.userData.ceiling = ceiling;
  // el techo se oculta en la vista general: no se junta con el resto

  // Ventanas en arco con vista al jardín
  const viewTex = toTexture(windowViewCanvas());
  const viewMat = new THREE.MeshBasicMaterial({ map: viewTex });
  WINDOWS_X.forEach((x) => g.add(archWindow(x, mats, viewMat)));

  // Lámparas colgantes
  [pendantDome(-11.6, -0.3, mats, 0.5), pendantDome(-1.4, 0.2, mats, 1.2), pendantGlobes(24.3, -0.5, mats)].forEach((p) => {
    g.add(p);
    ceiling.push(p);
  });
  ceiling.forEach((o) => (o.userData.noJuntar = true));

  // Plantas
  [
    [-17.05, -3.3, 'fig', 1.0],
    [-6.95, -3.45, 'pampas', 0.95],
    [3.6, -3.5, 'monstera', 1.0],
    [12.0, -3.4, 'fig', 0.82],
    [19.2, -3.5, 'monstera', 0.9],
    [31.0, -3.2, 'fig', 1.05]
  ].forEach(([x, z, type, s], i) => {
    const p = plant(type, mats, 40 + i);
    p.scale.setScalar(s);
    at(p, x, 0, z, g);
  });

  // Motas de polvo en la luz (solo en calidad alta: main.js la registra como extra)
  g.add(dust());

  scene.add(g);
  return g;
}

function archWindow(x, mats, viewMat) {
  const w = new THREE.Group();
  w.position.set(x, 0, ROOM.back + 0.02);
  const width = 1.5;
  const sill = 1.12;
  const rectH = 2.1;
  const r = width / 2;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(width, rectH + r), viewMat);
  // recorte en arco: usamos una forma
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(r, 0);
  shape.lineTo(r, rectH);
  shape.absarc(0, rectH, r, 0, Math.PI, false);
  shape.lineTo(-r, 0);
  const geo = new THREE.ShapeGeometry(shape, 24);
  // UV de 0 a 1
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
  }
  view.geometry = geo;
  view.position.set(0, sill, 0.01);
  view.userData.noShadow = true;
  w.add(view);
  // marco dorado
  const fm = mats.gold;
  at(box(0.05, rectH, 0.06, fm), -r, sill + rectH / 2, 0.04, w);
  at(box(0.05, rectH, 0.06, fm), r, sill + rectH / 2, 0.04, w);
  const arch = torus(r, 0.028, fm, 8, 40, Math.PI);
  at(arch, 0, sill + rectH, 0.04, w);
  // parteluces
  at(box(0.025, rectH + r - 0.02, 0.04, fm), 0, sill + (rectH + r) / 2, 0.045, w);
  at(box(width, 0.025, 0.04, fm), 0, sill + rectH, 0.045, w);
  at(box(width, 0.025, 0.04, fm), 0, sill + rectH * 0.45, 0.045, w);
  // alféizar de mármol
  at(box(width + 0.26, 0.06, 0.24, mats.marble, 0.02), 0, sill - 0.03, 0.1, w);
  // cortinas de gasa recogidas
  [-1, 1].forEach((s) => {
    const curtain = lathe(
      [
        [0.001, 0],
        [0.12, 0.05],
        [0.09, 0.9],
        [0.05, 1.5],
        [0.1, 2.6],
        [0.14, 3.2],
        [0.001, 3.25]
      ],
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.9, transparent: true, opacity: 0.72 }),
      10
    );
    curtain.scale.set(1, 1, 0.45);
    at(curtain, s * (r + 0.22), 0.15, 0.12, w);
    curtain.userData.noShadow = true;
    const tie = torus(0.075, 0.012, mats.gold, 6, 16);
    tie.rotation.x = Math.PI / 2;
    at(tie, s * (r + 0.22), 1.6, 0.12, w);
  });
  // barra de la cortina
  at(cyl(0.018, 0.018, width + 0.9, mats.gold, 10), 0, sill + rectH + r + 0.18, 0.14, w).rotation.z = Math.PI / 2;
  return w;
}

function pendantDome(x, z, mats, cord = 1.25) {
  const p = new THREE.Group();
  p.position.set(x, ROOM.height, z);
  at(cyl(0.004, 0.004, cord, mats.blackMatte, 6), 0, -cord / 2, 0, p);
  const shade = lathe(
    [
      [0.02, 0],
      [0.06, -0.02],
      [0.2, -0.12],
      [0.32, -0.3],
      [0.34, -0.36],
      [0.335, -0.37]
    ],
    new THREE.MeshStandardMaterial({ color: '#C9A15E', metalness: 1, roughness: 0.3, side: THREE.DoubleSide }),
    40
  );
  at(shade, 0, -cord, 0, p);
  const bulb = sph(0.09, mats.led, 16, 12);
  at(bulb, 0, -cord - 0.33, 0, p);
  bulb.userData.noShadow = true;
  p.traverse((o) => (o.userData.noCast = true));
  return p;
}

function pendantGlobes(x, z, mats) {
  const p = new THREE.Group();
  p.position.set(x, ROOM.height, z);
  const glow = new THREE.MeshStandardMaterial({ color: '#FFF8EE', emissive: '#FFEBD2', emissiveIntensity: 0.9, roughness: 0.3 });
  [[-0.45, 1.25, 0.05], [0, 1.55, -0.1], [0.45, 1.3, 0.08]].forEach(([dx, len, dz]) => {
    at(cyl(0.004, 0.004, len, mats.blackMatte, 6), dx, -len / 2, dz, p);
    at(cyl(0.03, 0.03, 0.05, mats.gold, 12), dx, -len - 0.02, dz, p);
    const globe = sph(0.15, glow, 20, 16);
    at(globe, dx, -len - 0.17, dz, p);
  });
  p.traverse((o) => {
    o.userData.noCast = true;
  });
  return p;
}

// Plantas: ficus lyrata, monstera y pampas en jarrón
export function plant(type, mats, seed = 1) {
  const r = rand(seed);
  const g = new THREE.Group();
  const potMat = type === 'pampas' ? mats.ceramic : mats.lacquer;
  if (type === 'pampas') {
    const vase = lathe(
      [
        [0.001, 0],
        [0.16, 0.01],
        [0.22, 0.22],
        [0.2, 0.48],
        [0.09, 0.66],
        [0.08, 0.78],
        [0.1, 0.8]
      ],
      potMat,
      28
    );
    g.add(vase);
    at(torus(0.205, 0.012, mats.gold, 6, 28), 0, 0.22, 0, g).rotation.x = Math.PI / 2;
    const plumeMat = new THREE.MeshStandardMaterial({ color: '#EADCC6', roughness: 1 });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#C8B48F', roughness: 0.8 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r() * 0.4;
      const tilt = 0.12 + r() * 0.22;
      const len = 1.0 + r() * 0.5;
      const stem = new THREE.Group();
      stem.position.set(0, 0.76, 0);
      stem.rotation.set(Math.sin(a) * tilt, 0, Math.cos(a) * tilt);
      at(cyl(0.006, 0.008, len, stemMat, 5), 0, len / 2, 0, stem);
      const plume = sph(0.09, plumeMat, 10, 8);
      plume.scale.set(0.8, 3.2, 0.8);
      at(plume, 0, len + 0.18, 0, stem);
      g.add(stem);
    }
    return g;
  }
  const pot = lathe(
    [
      [0.001, 0],
      [0.2, 0],
      [0.25, 0.08],
      [0.28, 0.5],
      [0.3, 0.52],
      [0.27, 0.53]
    ],
    potMat,
    32
  );
  g.add(pot);
  at(torus(0.285, 0.014, mats.gold, 6, 32), 0, 0.5, 0, g).rotation.x = Math.PI / 2;
  at(cyl(0.26, 0.26, 0.03, mats.soil, 20), 0, 0.49, 0, g);

  const leafShape = new THREE.Shape();
  if (type === 'monstera') {
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.22, 0.05, 0.3, 0.32, 0.18, 0.5);
    leafShape.bezierCurveTo(0.1, 0.6, -0.1, 0.6, -0.18, 0.5);
    leafShape.bezierCurveTo(-0.3, 0.32, -0.22, 0.05, 0, 0);
  } else {
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.12, 0.04, 0.17, 0.24, 0.12, 0.36);
    leafShape.bezierCurveTo(0.07, 0.44, -0.07, 0.44, -0.12, 0.36);
    leafShape.bezierCurveTo(-0.17, 0.24, -0.12, 0.04, 0, 0);
  }
  const leafGeo = new THREE.ShapeGeometry(leafShape, 4);
  // un poco de curvatura en la hoja
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const xx = pos.getX(i);
    pos.setZ(i, -xx * xx * 1.6);
  }
  leafGeo.computeVertexNormals();
  const stemMat = new THREE.MeshStandardMaterial({ color: '#6E5A40', roughness: 0.8 });
  const count = type === 'monstera' ? 11 : 26;
  const leaves = new THREE.InstancedMesh(leafGeo, r() > 0.5 ? mats.leaf : mats.leafLight, count);
  const dummy = new THREE.Object3D();
  if (type === 'fig') {
    at(cyl(0.025, 0.035, 1.5, stemMat, 8), 0, 1.25, 0, g);
  }
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + r() * 0.5;
    if (type === 'monstera') {
      const h = 0.55 + r() * 0.65;
      const rad = 0.15 + r() * 0.3;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, h, 5), mats.leaf);
      stem.position.set(Math.cos(a) * rad * 0.5, 0.5 + h / 2, Math.sin(a) * rad * 0.5);
      stem.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      g.add(stem);
      dummy.position.set(Math.cos(a) * rad * 1.3, 0.5 + h, Math.sin(a) * rad * 1.3);
      dummy.rotation.set(-0.9 + r() * 0.4, -a + Math.PI / 2, 0, 'YXZ');
      dummy.scale.setScalar(1.1 + r() * 0.5);
    } else {
      const t = i / count;
      const y = 1.0 + t * 1.0 + r() * 0.08;
      const rad = 0.08 + Math.sin(t * Math.PI) * 0.22;
      dummy.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      dummy.rotation.set(-0.5 - r() * 0.5, -a + Math.PI / 2, (r() - 0.5) * 0.4, 'YXZ');
      dummy.scale.setScalar(0.9 + r() * 0.35);
    }
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  leaves.castShadow = true;
  g.add(leaves);
  return g;
}

function dust() {
  const n = 220;
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(n * 3);
  const r = rand(77);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = ROOM.x0 + r() * (ROOM.x1 - ROOM.x0);
    arr[i * 3 + 1] = 0.6 + r() * 3.6;
    arr[i * 3 + 2] = -3.6 + r() * 6;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.035,
    map: softDot(),
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    color: '#FFF4E4'
  });
  const pts = new THREE.Points(geo, mat);
  pts.name = 'polvo';
  pts.userData.update = (t) => {
    if (!pts.visible) return;
    const p = geo.attributes.position;
    for (let i = 0; i < n; i++) {
      let y = p.getY(i) + Math.sin(t * 0.3 + i) * 0.0006 + 0.0007;
      if (y > 4.3) y = 0.6;
      p.setY(i, y);
    }
    p.needsUpdate = true;
  };
  pts.userData.noShadow = true;
  return pts;
}
