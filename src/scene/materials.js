import * as THREE from 'three';

export const PALETTE = {
  ivory: 0xfbf8f3,
  warmWhite: 0xffffff,
  wallPink: 0xf2d4d9,
  palePink: 0xf7dce0,
  cream: 0xf5efe6,
  taupe: 0xd9cfc3,
  gold: 0xc9a96e,
  charcoal: 0x262322,
  chairBlack: 0x1a1919,
  darkBrown: 0x3b261d,
  blush: 0xe9c8ce,
  woodLight: 0xd4be9e
};

export function createMaterials() {
  const floorTex = createDarkBrownFloorTexture();
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(16, 5);

  return {
    floor: new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.32,
      metalness: 0.08
    }),
    wallPink: new THREE.MeshStandardMaterial({
      color: PALETTE.wallPink,
      roughness: 0.85,
      metalness: 0.02
    }),
    drywall: new THREE.MeshStandardMaterial({
      color: 0xf5dde1,
      roughness: 0.88,
      metalness: 0.01
    }),
    creamMatte: new THREE.MeshStandardMaterial({
      color: PALETTE.cream,
      roughness: 0.72,
      metalness: 0.02
    }),
    palePinkSofa: new THREE.MeshStandardMaterial({
      color: PALETTE.palePink,
      roughness: 0.9,
      metalness: 0.0
    }),
    chairBlack: new THREE.MeshStandardMaterial({
      color: PALETTE.chairBlack,
      roughness: 0.42,
      metalness: 0.15
    }),
    blushVelvet: new THREE.MeshStandardMaterial({
      color: PALETTE.blush,
      roughness: 0.82,
      metalness: 0.03
    }),
    taupe: new THREE.MeshStandardMaterial({
      color: PALETTE.taupe,
      roughness: 0.65,
      metalness: 0.04
    }),
    woodLight: new THREE.MeshStandardMaterial({
      color: PALETTE.woodLight,
      roughness: 0.6,
      metalness: 0.05
    }),
    gold: new THREE.MeshStandardMaterial({
      color: PALETTE.gold,
      roughness: 0.24,
      metalness: 0.86
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe6e6e6,
      roughness: 0.18,
      metalness: 0.9
    }),
    charcoal: new THREE.MeshStandardMaterial({
      color: PALETTE.charcoal,
      roughness: 0.55,
      metalness: 0.12
    }),
    marble: new THREE.MeshStandardMaterial({
      map: createMarbleTexture(),
      roughness: 0.22,
      metalness: 0.06
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0xeef3f7,
      roughness: 0.05,
      metalness: 0.95
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.35,
      transmission: 0.65,
      transparent: true,
      opacity: 0.72,
      thickness: 0.1
    }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xf9fcff,
      roughness: 0.06,
      transmission: 0.85,
      transparent: true,
      opacity: 0.45,
      thickness: 0.08
    }),
    ledThin: new THREE.MeshStandardMaterial({
      color: 0xfffcf7,
      emissive: 0xffe9cc,
      emissiveIntensity: 1.7,
      roughness: 0.15
    }),
    plantLeaf: new THREE.MeshStandardMaterial({
      color: 0x6f8769,
      roughness: 0.68
    })
  };
}

function createDarkBrownFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3b261d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dark wood / espresso porcelain grain & planks
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#3f2920' : '#36221a';
    ctx.fillRect(0, y, 512, 62);
    ctx.fillStyle = 'rgba(20, 10, 6, 0.45)';
    ctx.fillRect(0, y + 62, 512, 2);
  }

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(85, 58, 44, 0.28)' : 'rgba(28, 16, 11, 0.25)';
    const x = (Math.sin(i * 19.3) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 41.7) * 0.5 + 0.5) * 512;
    ctx.fillRect(x, y, 48, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fcfaf7';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(201, 169, 110, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    let x = (i * 47) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 1; s <= 8; s++) {
      x += Math.sin(i + s * 0.9) * 38;
      y = s * 64;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(title, subtitle, bg = '#fff7f8', accent = '#c9a96e') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 220);

  ctx.fillStyle = '#2d2926';
  ctx.font = '600 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 122);

  ctx.fillStyle = '#9a7b45';
  ctx.font = '500 28px Arial, sans-serif';
  ctx.fillText(subtitle.toUpperCase(), 512, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDiplomaTexture(title, subtitle, badge) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffdf9';
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = '#c9a96e';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 592);

  ctx.strokeStyle = 'rgba(201,169,110,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 432, 560);

  ctx.fillStyle = '#9a7b45';
  ctx.font = '600 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badge.toUpperCase(), 256, 115);

  ctx.fillStyle = '#2d2926';
  ctx.font = 'bold 36px Georgia, serif';
  wrapText(ctx, title, 256, 220, 380, 44);

  ctx.fillStyle = '#6e655f';
  ctx.font = '22px Arial, sans-serif';
  wrapText(ctx, subtitle, 256, 355, 360, 32);

  ctx.fillStyle = '#2d2926';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('Brigette Taipe', 256, 495);

  ctx.fillStyle = '#c9a96e';
  ctx.beginPath();
  ctx.arc(256, 550, 26, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

export function tagInteractive(object, key, label, tag) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactiveKey = key;
      child.userData.interactiveLabel = label;
      child.userData.interactiveTag = tag;
    }
  });
}
