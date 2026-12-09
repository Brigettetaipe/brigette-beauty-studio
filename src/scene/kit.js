import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- Primitivas ----------

export function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...opts });
}

export function box(w, h, d, material, r = 0, seg = 3) {
  const rad = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const geo = rad > 0.002 ? new RoundedBoxGeometry(w, h, d, seg, rad) : new THREE.BoxGeometry(w, h, d);
  return new THREE.Mesh(geo, material);
}

export function cyl(rt, rb, h, material, seg = 24) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
}

export function sph(r, material, ws = 24, hs = 18) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), material);
}

export function cap(r, len, material, cs = 6, rs = 16) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, cs, rs), material);
}

export function torus(r, tube, material, rs = 12, ts = 32, arc = Math.PI * 2) {
  return new THREE.Mesh(new THREE.TorusGeometry(r, tube, rs, ts, arc), material);
}

// Sólido de revolución a partir de un perfil [radio, altura]
export function lathe(points, material, seg = 32) {
  const pts = points.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, seg), material);
}

// Tubo que sigue una curva suave
export function tube(points, radius, material, seg = 32, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, radial, false), material);
}

export function at(obj, x, y, z, parent) {
  obj.position.set(x, y, z);
  if (parent) parent.add(obj);
  return obj;
}

export function rot(obj, x = 0, y = 0, z = 0) {
  obj.rotation.set(x, y, z);
  return obj;
}

// ---------- Canvas ----------

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

export function toTexture(canvas, { repeat = null, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function fitFont(ctx, text, weight, family, maxSize, maxW) {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxW && size > 10) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

export function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let dotTex = null;
export function softDot() {
  if (dotTex) return dotTex;
  const [c, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  dotTex = new THREE.CanvasTexture(c);
  return dotTex;
}

export const FONT_SERIF = "'Cormorant Garamond', Georgia, serif";
export const FONT_SANS = "'Plus Jakarta Sans', system-ui, sans-serif";

// Etiqueta flotante (sprite) con texto, para nombres de habilidades
export function labelSprite(text, { width = 1.1, color = '#141413', bg = 'rgba(250,249,245,0.94)', accent = '#B0485F' } = {}) {
  const [c, ctx] = makeCanvas(512, 128);
  rrect(ctx, 6, 14, 500, 100, 50);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(176,141,87,0.55)';
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(52, 64, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  fitFont(ctx, text, 600, FONT_SANS, 40, 400);
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 78, 66);
  const tex = toTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const s = new THREE.Sprite(mat);
  s.scale.set(width, width / 4, 1);
  return s;
}

export function enableShadows(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.noShadow) return;
    const m = o.material;
    if (!m || m.transparent || m.isMeshBasicMaterial || m.isShaderMaterial) return;
    o.castShadow = !o.userData.noCast;
    o.receiveShadow = true;
  });
}
