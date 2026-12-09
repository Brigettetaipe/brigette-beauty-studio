import * as THREE from 'three';
import { calidad } from '../calidad/calidad.js';

// ---------- Primitivas ----------
// Presupuesto de polígonos (ver AGENTS.md → Rendimiento): toda la escena en 50.000 o menos.
// Las funciones de abajo recortan solas los segmentos según el tamaño de la pieza, aunque
// se pidan más: una esfera de 2 cm no necesita 24 lados.

export function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...opts });
}

// Material "físico" (barniz, terciopelo) solo en calidad alta; en el resto, uno estándar parecido.
const SOLO_FISICO = ['clearcoat', 'clearcoatRoughness', 'sheen', 'sheenRoughness', 'sheenColor', 'transmission', 'thickness', 'ior', 'iridescence', 'specularIntensity', 'specularColor'];
export function phys(opts = {}) {
  if (calidad.ajustes.efectosCaros) return new THREE.MeshPhysicalMaterial(opts);
  const o = { ...opts };
  SOLO_FISICO.forEach((k) => delete o[k]);
  // el barniz da brillo: en estándar se compensa con un poco menos de rugosidad
  if (opts.clearcoat && o.roughness != null) o.roughness = Math.max(0.05, o.roughness * 0.8);
  return new THREE.MeshStandardMaterial(o);
}

const seg = {
  // lados de una esfera según su radio
  sph: (r) => (r < 0.02 ? [4, 3] : r < 0.05 ? [6, 4] : r < 0.1 ? [8, 6] : r < 0.25 ? [12, 8] : r < 0.5 ? [16, 12] : [24, 16]),
  // lados de un cilindro según su radio
  round: (r) => (r < 0.02 ? 4 : r < 0.06 ? 6 : r < 0.12 ? 8 : r < 0.25 ? 12 : r < 0.35 ? 16 : 24),
  // segmentos de un torno según su radio mayor
  lathe: (r) => (r < 0.06 ? 8 : r < 0.12 ? 12 : 16),
};

// Caja biselada de 44 triángulos (la RoundedBoxGeometry de 1 segmento usa 108 y se ve igual):
// 6 caras, 12 biseles y 8 esquinas, con normales suaves en el bisel.
const _chaflanes = new Map();
function chamferBox(w, h, d, r) {
  const key = [w, h, d, r].map((n) => n.toFixed(4)).join('|');
  if (_chaflanes.has(key)) return _chaflanes.get(key);
  const half = [w / 2, h / 2, d / 2];
  const pos = [];
  const nor = [];
  const uv = [];
  const idx = [];
  const vid = {}; // vid[`${eje}${signo}|${sx}${sy}${sz}`] = índice
  const ejes = [0, 1, 2];
  for (const a of ejes) {
    for (const sa of [-1, 1]) {
      const [b, c] = ejes.filter((e) => e !== a);
      for (const sb of [-1, 1]) {
        for (const sc of [-1, 1]) {
          const p = [0, 0, 0];
          p[a] = sa * half[a];
          p[b] = sb * (half[b] - r);
          p[c] = sc * (half[c] - r);
          const n = [0, 0, 0];
          n[a] = sa;
          const sg = [0, 0, 0];
          sg[a] = sa;
          sg[b] = sb;
          sg[c] = sc;
          vid[`${a}${sa}|${sg.join(',')}`] = pos.length / 3;
          pos.push(...p);
          nor.push(...n);
          uv.push((p[b] / (2 * half[b]) + 0.5), (p[c] / (2 * half[c]) + 0.5));
        }
      }
    }
  }
  const P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  // agrega un polígono (3 o 4 vértices) mirando hacia afuera
  const poly = (vs) => {
    const [a, b, c] = vs.map(P);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const m = vs.map(P).reduce((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]], [0, 0, 0]);
    const out = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0;
    const o = out ? vs : [...vs].reverse();
    idx.push(o[0], o[1], o[2]);
    if (o.length === 4) idx.push(o[0], o[2], o[3]);
  };
  const corner = (sg) => sg.join(',');
  // caras
  for (const a of ejes) {
    for (const sa of [-1, 1]) {
      const [b, c] = ejes.filter((e) => e !== a);
      const v = (sb, sc) => {
        const sg = [0, 0, 0];
        sg[a] = sa;
        sg[b] = sb;
        sg[c] = sc;
        return vid[`${a}${sa}|${corner(sg)}`];
      };
      poly([v(-1, -1), v(1, -1), v(1, 1), v(-1, 1)]);
    }
  }
  // biseles de las 12 aristas
  for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
    const c = 3 - a - b;
    for (const sa of [-1, 1]) {
      for (const sb of [-1, 1]) {
        const v = (eje, signo, sc) => {
          const sg = [0, 0, 0];
          sg[a] = sa;
          sg[b] = sb;
          sg[c] = sc;
          return vid[`${eje}${signo}|${corner(sg)}`];
        };
        poly([v(a, sa, -1), v(a, sa, 1), v(b, sb, 1), v(b, sb, -1)]);
      }
    }
  }
  // esquinas
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const k = corner([sx, sy, sz]);
        poly([vid[`0${sx}|${k}`], vid[`1${sy}|${k}`], vid[`2${sz}|${k}`]]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  _chaflanes.set(key, g);
  return g;
}

// Caja: biselada solo si el redondeo se nota (2,5 cm o más); si no, caja simple de 12 triángulos.
export function box(w, h, d, material, r = 0) {
  const rad = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const geo = rad >= 0.025 ? chamferBox(w, h, d, rad) : new THREE.BoxGeometry(w, h, d);
  return new THREE.Mesh(geo, material);
}

export function cyl(rt, rb, h, material, n = 24) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, Math.min(n, seg.round(Math.max(rt, rb)))), material);
}

export function sph(r, material, ws = 24, hs = 18) {
  const [mw, mh] = seg.sph(r);
  return new THREE.Mesh(new THREE.SphereGeometry(r, Math.min(ws, mw), Math.min(hs, mh)), material);
}

export function cap(r, len, material, cs = 6, rs = 16) {
  const [mc, mr] = r < 0.05 ? [2, 6] : r < 0.1 ? [2, 8] : [3, 10];
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, Math.min(cs, mc), Math.min(rs, mr)), material);
}

export function torus(r, tube, material, rs = 12, ts = 32, arc = Math.PI * 2) {
  const vuelta = arc / (Math.PI * 2);
  const maxTs = Math.max(6, Math.round((r >= 0.3 ? 24 : r >= 0.1 ? 20 : r >= 0.05 ? 12 : 8) * vuelta));
  const maxRs = tube >= 0.02 ? 6 : 4;
  return new THREE.Mesh(new THREE.TorusGeometry(r, tube, Math.min(rs, maxRs), Math.min(ts, maxTs), arc), material);
}

// Sólido de revolución a partir de un perfil [radio, altura]
export function lathe(points, material, n = 32) {
  const pts = points.map(([r, y]) => new THREE.Vector2(r, y));
  const rMax = Math.max(...points.map(([r]) => r));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, Math.min(n, seg.lathe(rMax))), material);
}

// Tubo que sigue una curva suave
export function tube(points, radius, material, n = 32, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(n, 24), radius, Math.min(radial, radius < 0.01 ? 4 : 6), false), material);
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

// k < 1 dibuja lo mismo en un canvas más chico (texturas livianas en calidad baja).
// No usarlo con getImageData/putImageData, que trabajan en píxeles reales.
export function makeCanvas(w, h, k = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const ctx = c.getContext('2d');
  if (k !== 1) ctx.scale(c.width / w, c.height / h);
  return [c, ctx];
}

// Escala de las texturas dibujadas según la calidad (1 o 0,5)
export const texK = () => calidad.ajustes.texturas;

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

// Sombras: todo recibe, pero solo lo grande (radio de 0,2 o más) proyecta.
// Las piezas chicas no aportan a la sombra y duplican el trabajo de dibujarla.
const _s = new THREE.Vector3();
export function enableShadows(root) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.noShadow) return;
    const m = o.material;
    if (!m || m.transparent || m.isMeshBasicMaterial || m.isShaderMaterial) return;
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    o.getWorldScale(_s);
    const radio = g.boundingSphere.radius * Math.max(_s.x, _s.y, _s.z);
    o.castShadow = !o.userData.noCast && !o.userData.anima && radio >= 0.2;
    o.receiveShadow = true;
  });
}
