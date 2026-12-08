import * as THREE from 'three';

export function buildArchitecture(scene, mats) {
  const group = new THREE.Group();

  // Dark brown floor spanning X: -20.8 to +34.5
  const floorGeo = new THREE.PlaneGeometry(58, 12);
  const floor = new THREE.Mesh(floorGeo, mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(7.0, 0, 1);
  floor.receiveShadow = true;
  group.add(floor);

  // Pink back wall (Z = -4.2)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(58, 5.2, 0.25), mats.wallPink);
  backWall.position.set(7.0, 2.6, -4.2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Baseboard & thin top LED strip
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(58, 0.12, 0.06), mats.charcoal);
  baseboard.position.set(7.0, 0.06, -4.05);
  group.add(baseboard);

  const wallTopLed = new THREE.Mesh(new THREE.BoxGeometry(55, 0.025, 0.03), mats.ledThin);
  wallTopLed.position.set(7.0, 4.88, -4.04);
  group.add(wallTopLed);

  // Left & Right pink end walls
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.2, 12), mats.wallPink);
  leftWall.position.set(-20.8, 2.6, 1);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.2, 12), mats.wallPink);
  rightWall.position.set(34.8, 2.6, 1);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Bright arched daylight windows
  const windowPositionsX = [-18.2, -5.0, 5.5, 19.2, 32.2];
  const windowGlassMat = new THREE.MeshBasicMaterial({ color: 0xfffcf7 });

  windowPositionsX.forEach((wx) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, 0, -4.04);

    const rectPane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.0), windowGlassMat);
    rectPane.position.set(0, 1.95, 0);
    winGroup.add(rectPane);

    const archPane = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32, 0, Math.PI), windowGlassMat);
    archPane.position.set(0, 3.45, 0);
    winGroup.add(archPane);

    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.0, 0.05), mats.gold);
    frameLeft.position.set(-0.95, 1.95, 0.02);
    const frameRight = frameLeft.clone();
    frameRight.position.x = 0.95;
    const frameBottom = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.07), mats.gold);
    frameBottom.position.set(0, 0.45, 0.02);
    winGroup.add(frameLeft, frameRight, frameBottom);

    group.add(winGroup);
  });

  // Ceiling with thin LED linear light strips (luces de tiras finas)
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(58, 0.2, 12), mats.creamMatte);
  ceiling.position.set(7.0, 5.2, 1);
  group.add(ceiling);

  [-2.2, 0.2, 2.6].forEach((lz) => {
    const longLed = new THREE.Mesh(new THREE.BoxGeometry(54, 0.022, 0.028), mats.ledThin);
    longLed.position.set(7.0, 5.08, lz);
    group.add(longLed);
  });

  for (let x = -17; x <= 32; x += 4.2) {
    const crossLed = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.022, 8.6), mats.ledThin);
    crossLed.position.set(x, 5.06, 0.4);
    group.add(crossLed);

    const wallVertLed = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.8, 0.022), mats.ledThin);
    wallVertLed.position.set(x, 2.6, -4.04);
    group.add(wallVertLed);
  }

  // Minimalist indoor plants
  const plantCoords = [
    [-19.2, -2.8],
    [-6.6, -3.2],
    [3.8, -3.2],
    [13.0, -3.2],
    [33.0, -2.8]
  ];
  plantCoords.forEach(([px, pz]) => {
    group.add(createMinimalistPlant(px, pz, mats));
  });

  scene.add(group);
  return group;
}

export function createMinimalistPlant(x, z, mats) {
  const plant = new THREE.Group();
  plant.position.set(x, 0, z);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.5, 20), mats.creamMatte);
  pot.position.y = 0.25;
  pot.castShadow = true;
  plant.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 10, 24), mats.gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.5;
  plant.add(rim);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.05, 8), mats.woodLight);
  stem.position.y = 0.82;
  plant.add(stem);

  const leafOffsets = [
    [0, 1.4, 0, 0.22],
    [0.17, 1.2, 0.11, 0.19],
    [-0.18, 1.15, -0.08, 0.19],
    [0.1, 1.02, -0.17, 0.17]
  ];
  leafOffsets.forEach(([lx, ly, lz, r]) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mats.plantLeaf);
    leaf.scale.set(1, 0.65, 1.25);
    leaf.position.set(lx, ly, lz);
    leaf.castShadow = true;
    plant.add(leaf);
  });

  return plant;
}
