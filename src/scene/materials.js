import * as THREE from 'three';
import { makeCanvas, toTexture, rand, rrect, wrapText, fitFont, phys, texK, FONT_SERIF, FONT_SANS } from './kit.js';
import { calidad } from '../calidad/calidad.js';

// Paleta del estudio: paredes rosa, piso café oscuro, sillas negras, sillones rosa pálido y dorado
export const PALETTE = {
  wallPink: '#EFCFD5',
  wainscot: '#F8EEEE',
  blush: '#E9C3CB',
  palePink: '#F2D2D8',
  rose: '#C97F8E',
  roseDeep: '#A64B5E',
  cream: '#F6EFE6',
  ivory: '#FBF8F3',
  taupe: '#D8CBBE',
  gold: '#C9A15E',
  walnut: '#5A3A28',
  black: '#1B1A1A',
  sage: '#9AAE8F'
};

export function createMaterials() {
  const brillo = calidad.ajustes.brillo;
  const floorTex = toTexture(herringboneCanvas(), { repeat: [16, 3.5] });
  const marbleTex = toTexture(marbleCanvas(), { repeat: [1, 1] });
  const plasterTex = toTexture(plasterCanvas(PALETTE.wallPink), { repeat: [10, 2] });
  const terryTex = toTexture(noiseCanvas('#FFFFFF', 128, 26, 4), { repeat: [3, 3] });

  const physical = phys;

  return {
    floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.34, metalness: 0, envMapIntensity: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.92 }),
    wainscot: new THREE.MeshStandardMaterial({ color: PALETTE.wainscot, roughness: 0.6 }),
    ceiling: new THREE.MeshStandardMaterial({ color: '#FBF7F2', roughness: 0.95, emissive: '#FBF5EE', emissiveIntensity: 0.55 }),
    drywall: new THREE.MeshStandardMaterial({ color: '#F6E3E6', roughness: 0.9 }),
    marble: new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.14, metalness: 0, envMapIntensity: 1.1 }),
    cream: new THREE.MeshStandardMaterial({ color: PALETTE.cream, roughness: 0.55 }),
    ivory: new THREE.MeshStandardMaterial({ color: PALETTE.ivory, roughness: 0.42 }),
    lacquer: physical({ color: '#FAF4EE', roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    lacquerBlush: physical({ color: PALETTE.blush, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    velvet: physical({
      color: PALETTE.palePink,
      roughness: 0.88,
      sheen: 1,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#FFF1F4')
    }),
    velvetRose: physical({
      color: '#DFA5B1',
      roughness: 0.86,
      sheen: 1,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color('#FFE6EC')
    }),
    leather: physical({ color: PALETTE.black, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.35 }),
    blackMatte: new THREE.MeshStandardMaterial({ color: '#232121', roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.26, metalness: 1 }),
    goldSoft: new THREE.MeshStandardMaterial({ color: '#D4B47C', roughness: 0.4, metalness: 0.85 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#F2F2F2', roughness: 0.1, metalness: 1 }),
    mirror: new THREE.MeshStandardMaterial({ map: toTexture(mirrorCanvas()), roughness: 0.08, metalness: 0.15, envMapIntensity: 0.6 }),
    ceramic: physical({ color: '#FFFFFF', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }),
    ceramicBlack: physical({ color: '#202020', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 }),
    glass: physical({
      color: '#FFFFFF',
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1,
      depthWrite: false
    }),
    frosted: physical({ color: '#FFFFFF', roughness: 0.55, transparent: true, opacity: 0.62, depthWrite: false }),
    oak: new THREE.MeshStandardMaterial({ color: '#D9BD94', roughness: 0.55 }),
    walnut: new THREE.MeshStandardMaterial({ color: '#6B452F', roughness: 0.45 }),
    taupe: new THREE.MeshStandardMaterial({ color: PALETTE.taupe, roughness: 0.85 }),
    rug: new THREE.MeshStandardMaterial({ map: toTexture(rugCanvas()), roughness: 1 }),
    towel: new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: terryTex, roughness: 1 }),
    towelBlush: new THREE.MeshStandardMaterial({ color: '#F3D3D9', map: terryTex, roughness: 1 }),
    towelTaupe: new THREE.MeshStandardMaterial({ color: '#E3D5C6', map: terryTex, roughness: 1 }),
    leaf: new THREE.MeshStandardMaterial({ color: '#5E8A5A', roughness: 0.55, side: THREE.DoubleSide }),
    leafLight: new THREE.MeshStandardMaterial({ color: '#7FA472', roughness: 0.55, side: THREE.DoubleSide }),
    soil: new THREE.MeshStandardMaterial({ color: '#4A3426', roughness: 1 }),
    led: new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#FFF3E2', emissiveIntensity: brillo ? 2.6 : 1.6 }),
    ledCool: new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#FFFFFF', emissiveIntensity: brillo ? 2.4 : 1.5 }),
    ledPink: new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#FFC9D4', emissiveIntensity: brillo ? 2.4 : 1.5 }),
    uv: new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#B69CFF', emissiveIntensity: brillo ? 2.2 : 1.4 }),
    screenOff: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.15, metalness: 0.4 })
  };
}

// ---------- Texturas ----------

// Parquet en espiga (herringbone) de nogal oscuro
function herringboneCanvas() {
  const S = 1024;
  const W = S / 16;
  const L = W * 4;
  const [c, ctx] = makeCanvas(S, S, texK());
  const r = rand(17);
  ctx.fillStyle = '#3E271B';
  ctx.fillRect(0, 0, S, S);
  const base = new THREE.Color(PALETTE.walnut);
  const plank = (x, y, w, h) => {
    const col = base.clone().offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.09);
    ctx.fillStyle = `#${col.getHexString()}`;
    ctx.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
    // veta a lo largo de la tabla
    const horizontal = w > h;
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = r() > 0.5 ? '#2A1910' : '#8A5E43';
      ctx.lineWidth = 0.8 + r() * 1.4;
      ctx.beginPath();
      if (horizontal) {
        const yy = y + 4 + r() * (h - 8);
        ctx.moveTo(x + 2, yy);
        ctx.bezierCurveTo(x + w * 0.3, yy + (r() - 0.5) * 6, x + w * 0.7, yy + (r() - 0.5) * 6, x + w - 2, yy);
      } else {
        const xx = x + 4 + r() * (w - 8);
        ctx.moveTo(xx, y + 2);
        ctx.bezierCurveTo(xx + (r() - 0.5) * 6, y + h * 0.3, xx + (r() - 0.5) * 6, y + h * 0.7, xx, y + h - 2);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // brillo del barniz
    const g = horizontal ? ctx.createLinearGradient(x, y, x, y + h) : ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, 'rgba(255,230,200,0.07)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
  };
  // Patrón: tablas horizontales en (k + 8j, k) y verticales en (k + 4 + 8j, k - 3), en unidades de W
  for (let j = -3; j <= 3; j++) {
    for (let k = -12; k <= 28; k++) {
      plank((k + 8 * j) * W, k * W, L, W);
      plank((k + 4 + 8 * j) * W, (k - 3) * W, W, L);
    }
  }
  return c;
}

// Reflejo suave del salón para los espejos (más bonito que un espejo real a oscuras)
function mirrorCanvas() {
  const [c, ctx] = makeCanvas(256, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#F7F3EE');
  g.addColorStop(0.45, '#F1DCE0');
  g.addColorStop(0.62, '#F6EEEA');
  g.addColorStop(0.68, '#8E6A55');
  g.addColorStop(1, '#6E4C3A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = 'rgba(214,232,240,0.55)';
  ctx.fillRect(150, 70, 70, 190);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(10, 300);
  ctx.lineTo(-60, 300);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(120, 0);
  ctx.lineTo(150, 0);
  ctx.lineTo(60, 360);
  ctx.lineTo(30, 360);
  ctx.fill();
  return c;
}

function marbleCanvas() {
  const S = 1024;
  const [c, ctx] = makeCanvas(S, S, texK());
  const r = rand(5);
  ctx.fillStyle = '#F7F4EF';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) {
    let x = r() * S;
    let y = r() * S;
    const gold = r() > 0.82;
    ctx.strokeStyle = gold ? 'rgba(201,161,94,0.5)' : `rgba(120,112,108,${0.08 + r() * 0.16})`;
    ctx.lineWidth = gold ? 1.6 : 0.6 + r() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const ang = r() * Math.PI;
    for (let s = 0; s < 18; s++) {
      x += Math.cos(ang + (r() - 0.5) * 1.4) * 40;
      y += Math.sin(ang + (r() - 0.5) * 1.4) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = r() > 0.5 ? '#B8AEA6' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(r() * S, r() * S, 20 + r() * 80, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

function plasterCanvas(color) {
  return noiseCanvas(color, 256, 7, 23);
}

function noiseCanvas(color, size, amount, seed) {
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  const r = rand(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// Alfombra redonda crema con borde dorado
function rugCanvas() {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#F4EADF';
  ctx.fillRect(0, 0, S, S);
  const img = ctx.getImageData(0, 0, S, S);
  const r = rand(31);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 14;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = '#D9B98A';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#E8C5CC';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 50, 0, Math.PI * 2);
  ctx.stroke();
  return c;
}

// ---------- Letreros, diplomas y pantallas ----------

export function signCanvas(title, subtitle, { w = 1024, h = 260, bg = '#FBF6F1', accent = '#B08D57', ink = '#2B2420' } = {}) {
  const [c, ctx] = makeCanvas(w, h, texK());
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, w - 60, h - 60);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  fitFont(ctx, title, 600, FONT_SERIF, h * 0.36, w - 140);
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, w / 2, h * 0.56);
  if (subtitle) {
    ctx.fillStyle = accent;
    fitFont(ctx, subtitle.toUpperCase(), 500, FONT_SANS, h * 0.11, w - 200);
    ctx.letterSpacing = '6px';
    ctx.fillText(subtitle.toUpperCase(), w / 2, h * 0.78);
  }
  return c;
}

export function diplomaCanvas(title, subtitle, badge) {
  const W = 640;
  const H = 800;
  const [c, ctx] = makeCanvas(W, H, texK());
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FFFDF8');
  g.addColorStop(1, '#F6EEE2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#C9A15E';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, W - 52, H - 52);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  // esquinas decoradas
  [[42, 42], [W - 42, 42], [42, H - 42], [W - 42, H - 42]].forEach(([x, y]) => {
    ctx.fillStyle = '#C9A15E';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#A64B5E';
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText(badge.toUpperCase(), W / 2, 130);
  ctx.fillStyle = '#2B2420';
  fitFont(ctx, title, 700, FONT_SERIF, 64, W - 140);
  ctx.fillText(title, W / 2, 230);
  ctx.strokeStyle = '#C9A15E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 110, 262);
  ctx.lineTo(W / 2 + 110, 262);
  ctx.stroke();
  ctx.fillStyle = '#5E5D59';
  ctx.font = `400 24px ${FONT_SANS}`;
  wrapText(ctx, subtitle, W / 2, 320, W - 170, 36);
  ctx.fillStyle = '#2B2420';
  ctx.font = `600 40px ${FONT_SERIF}`;
  ctx.fillText('Brigette Taipe', W / 2, 560);
  ctx.strokeStyle = 'rgba(43,36,32,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 660);
  ctx.lineTo(260, 660);
  ctx.moveTo(W - 260, 660);
  ctx.lineTo(W - 110, 660);
  ctx.stroke();
  // sello dorado
  const sx = W / 2;
  const sy = 670;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.fillStyle = '#C9A15E';
    ctx.beginPath();
    ctx.arc(sx + Math.cos(a) * 46, sy + Math.sin(a) * 46, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const sg = ctx.createRadialGradient(sx - 12, sy - 12, 4, sx, sy, 48);
  sg.addColorStop(0, '#F2DCA8');
  sg.addColorStop(1, '#B8873F');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sx, sy, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF6E2';
  ctx.font = `700 30px ${FONT_SERIF}`;
  ctx.fillText('BT', sx, sy + 10);
  return c;
}

// Diapositivas del televisor (lookbook)
export function tvSlides() {
  const slides = [
    { kicker: 'Bienvenida', title: 'Brigette Taipe Studio', sub: 'Belleza integral · Música ambiental', a: '#F7DCE2', b: '#FFF8F2', shape: 'arch' },
    { kicker: 'Inspiración', title: 'Balayage & Color', sub: 'Iluminaciones a la medida', a: '#F3DFC6', b: '#FBEFE6', shape: 'waves' },
    { kicker: 'Manicura', title: 'Tonos de temporada', sub: 'Semipermanente · Rusa · Spa', a: '#F4D3D9', b: '#FFF3F3', shape: 'dots' },
    { kicker: 'Cuidado', title: 'Rutina facial', sub: 'Limpieza · Hidratación · Luz', a: '#E3EADD', b: '#FAF7F0', shape: 'leaf' }
  ];
  return slides.map((s) => {
    const [c, ctx] = makeCanvas(1024, 576, texK());
    const g = ctx.createLinearGradient(0, 0, 1024, 576);
    g.addColorStop(0, s.a);
    g.addColorStop(1, s.b);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 576);
    ctx.save();
    ctx.globalAlpha = 0.55;
    if (s.shape === 'arch') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(700, 576);
      ctx.lineTo(700, 300);
      ctx.arc(820, 300, 120, Math.PI, 0);
      ctx.lineTo(940, 576);
      ctx.fill();
      ctx.fillStyle = '#E8B9C3';
      ctx.beginPath();
      ctx.arc(820, 250, 46, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'waves') {
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = i % 2 ? '#C9A15E' : '#8F5B3C';
        ctx.lineWidth = 16;
        ctx.beginPath();
        for (let x = 640; x <= 1000; x += 8) {
          const y = 120 + i * 60 + Math.sin((x + i * 40) / 46) * 22;
          if (x === 640) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (s.shape === 'dots') {
      const cols = ['#E87B92', '#D84B6A', '#F4A9B8', '#C9A15E', '#B88B7D', '#9AAE8F'];
      cols.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(700 + (i % 3) * 110, 200 + Math.floor(i / 3) * 140, 44, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = '#9AAE8F';
      ctx.beginPath();
      ctx.ellipse(830, 300, 90, 190, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#A64B5E';
    ctx.font = `600 26px ${FONT_SANS}`;
    ctx.fillText(s.kicker.toUpperCase(), 80, 210);
    ctx.fillStyle = '#2B2420';
    fitFont(ctx, s.title, 700, FONT_SERIF, 76, 560);
    ctx.fillText(s.title, 80, 300);
    ctx.fillStyle = '#5E5D59';
    ctx.font = `400 30px ${FONT_SANS}`;
    ctx.fillText(s.sub, 80, 360);
    ctx.fillStyle = 'rgba(43,36,32,0.25)';
    rrect(ctx, 80, 470, 220, 6, 3);
    ctx.fill();
    return toTexture(c);
  });
}

// Vista exterior de las ventanas: cielo claro, jardín y árboles suaves
export function windowViewCanvas() {
  const [c, ctx] = makeCanvas(256, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#CFE3F1');
  g.addColorStop(0.55, '#F4F1EA');
  g.addColorStop(0.62, '#D9E4CC');
  g.addColorStop(1, '#B9CDA8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  const r = rand(9);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = `rgba(${120 + r() * 30},${150 + r() * 30},${110 + r() * 20},0.75)`;
    ctx.beginPath();
    ctx.arc(r() * 256, 300 + r() * 50, 40 + r() * 40, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(r() * 256, 60 + r() * 120, 50 + r() * 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

export function labelCanvas(text, { w = 512, h = 128, bg = '#FBF6F1', ink = '#2B2420', accent = '#B08D57' } = {}) {
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = bg;
  rrect(ctx, 0, 0, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  rrect(ctx, 8, 8, w - 16, h - 16, 12);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFont(ctx, text, 600, FONT_SERIF, h * 0.5, w - 50);
  ctx.fillText(text, w / 2, h / 2 + 3);
  return c;
}

// Las luces LED brillan más cuando hay brillo (bloom), que las hace resplandecer.
export function ajustarLeds(mats, brillo) {
  mats.led.emissiveIntensity = brillo ? 2.6 : 1.6;
  mats.ledCool.emissiveIntensity = brillo ? 2.4 : 1.5;
  mats.ledPink.emissiveIntensity = brillo ? 2.4 : 1.5;
}
