/* =========================================================
   ESCENA 3D: objetos "clay" flotando (como un render de Blender).
   Cada objeto es una puerta a una parte del portafolio.
   ========================================================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const C = {
  cream: 0xfff3e4, paper: 0xfffbf5, pink: 0xf4b3c6, rose: 0xe97898, satin: 0xf7c9d4,
  cherry: 0xc8143a, matcha: 0xa7c487, matchaDeep: 0x6c8c4f, butter: 0xf4d46a,
  ink: 0x2a2622, stem: 0x6f7f35,
};

const clay = (color, o = {}) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.5, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, ...o,
});

/* ---------- geometry helpers ---------- */

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// a rounded slab (phone, watch body…) centred on the origin; front face at z = +depth/2 + bevel
function slab(w, h, r, depth, bevel = 0.03) {
  const g = new THREE.ExtrudeGeometry(
    roundedRect(w - 2 * bevel, h - 2 * bevel, Math.max(0.01, r - bevel)),
    { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 20 },
  );
  g.center();
  return g;
}

// flat rounded rectangle with 0–1 UVs (for screens)
function screenGeo(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 20);
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  return g;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const screenMat = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false });

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function starShape(outer, inner, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i <= points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  return s;
}

function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
}

/* ---------- objects ---------- */

function laptop() {
  const g = new THREE.Group();
  const shell = clay(C.cream);
  g.add(new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.1, 1.5, 4, 0.045), shell));
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.72), clay(C.pink, { roughness: 0.8, clearcoat: 0 }));
  keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.052, -0.2); g.add(keys);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.36), clay(C.matcha, { roughness: 0.8, clearcoat: 0 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.052, 0.43); g.add(pad);

  const lid = new THREE.Group();
  lid.position.set(0, 0.05, -0.74);
  const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.45, 0.07, 4, 0.03), shell);
  lidMesh.position.y = 0.725; lid.add(lidMesh);
  const ui = canvasTex(640, 400, (x, w, h) => {
    x.fillStyle = '#fff8f1'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f4b3c6'; x.fillRect(0, 0, w, 44);
    ['#e97898', '#f4d46a', '#a7c487'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(26 + i * 24, 22, 7, 0, 7); x.fill(); });
    x.fillStyle = '#2a2622'; x.font = 'italic 500 46px Fraunces, Georgia, serif'; x.fillText('Hola, soy Mariana', 36, 118);
    x.fillStyle = 'rgba(42,38,34,.25)'; rr(x, 36, 140, 300, 12, 6); x.fill(); rr(x, 36, 162, 220, 12, 6); x.fill();
    [['#a7c487', 36], ['#f4b3c6', 236], ['#f4d46a', 436]].forEach(([c, cx]) => { x.fillStyle = c; rr(x, cx, 210, 168, 150, 18); x.fill(); });
    x.fillStyle = '#c8143a'; x.beginPath(); x.arc(120, 285, 26, 0, 7); x.fill();
    x.fillStyle = '#fff'; rr(x, 262, 250, 116, 14, 7); x.fill(); rr(x, 262, 274, 80, 14, 7); x.fill();
  });
  const screen = new THREE.Mesh(screenGeo(2.0, 1.25, 0.04), screenMat(ui));
  screen.position.set(0, 0.725, 0.037); lid.add(screen);
  lid.rotation.x = -0.28;
  g.add(lid);
  g.position.y = -0.35;
  const w = new THREE.Group(); w.add(g);
  return w;
}

function poster(img) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(slab(1.4, 1.92, 0.08, 0.06, 0.03), clay(C.matchaDeep)));
  const tex = new THREE.TextureLoader().load(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.7), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
  art.position.z = 0.062; g.add(art);
  // a cherry pin holding it
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16), clay(C.cherry, { roughness: 0.25, clearcoat: 1 }));
  pin.position.set(0, 0.86, 0.12); g.add(pin);
  return g;
}

function phone() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(slab(0.86, 1.72, 0.16, 0.05, 0.035), clay(C.matchaDeep)));
  const reel = canvasTex(360, 720, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f8c7d6'); gr.addColorStop(1, '#e05a82');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '700 30px Manrope, sans-serif'; x.fillText('Reels', 28, 70);
    x.beginPath(); x.moveTo(150, 300); x.lineTo(150, 420); x.lineTo(250, 360); x.closePath(); x.fill();
    [[310, 430], [310, 510], [310, 590]].forEach(([cx, cy], i) => {
      x.fillStyle = 'rgba(255,255,255,.85)';
      if (i === 0) { heartPath(x, cx, cy - 18, 38); x.fillStyle = '#c8143a'; x.fill(); }
      else { x.beginPath(); x.arc(cx, cy, 18, 0, 7); x.fill(); }
    });
    x.fillStyle = 'rgba(255,255,255,.4)'; rr(x, 28, 660, 304, 8, 4); x.fill();
    x.fillStyle = '#fff'; rr(x, 28, 660, 190, 8, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,.9)'; rr(x, 28, 600, 180, 16, 8); x.fill(); rr(x, 28, 626, 120, 14, 7); x.fill();
  });
  const screen = new THREE.Mesh(screenGeo(0.76, 1.6, 0.12), screenMat(reel));
  screen.position.z = 0.062; g.add(screen);
  const notch = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.12, 6, 12), new THREE.MeshBasicMaterial({ color: 0x111111 }));
  notch.rotation.z = Math.PI / 2; notch.position.set(0, 0.7, 0.066); g.add(notch);
  return g;
}

function photoCamera() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.98, 0.62, 5, 0.16), clay(C.pink)));
  const top = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.22, 0.44, 4, 0.08), clay(C.cream));
  top.position.set(-0.38, 0.55, 0); g.add(top);
  const shutter = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 32), clay(C.cherry, { roughness: 0.3, clearcoat: 1 }));
  shutter.position.set(0.5, 0.53, 0); g.add(shutter);
  const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.3, 48), clay(C.cream));
  lensBarrel.rotation.x = Math.PI / 2; lensBarrel.position.set(0.05, -0.04, 0.42); g.add(lensBarrel);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 16, 48), clay(C.matcha));
  ring.position.set(0.05, -0.04, 0.57); g.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.29, 48), new THREE.MeshPhysicalMaterial({ color: 0x1e2430, roughness: 0.08, metalness: 0.2, clearcoat: 1 }));
  glass.position.set(0.05, -0.04, 0.575); g.add(glass);
  const glint = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
  glint.position.set(-0.04, 0.06, 0.58); g.add(glint);
  const flash = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.14, 0.04, 3, 0.02), clay(C.paper, { roughness: 0.2 }));
  flash.position.set(0.5, 0.28, 0.32); g.add(flash);
  return g;
}

function star(color = C.butter, size = 0.85) {
  const geo = new THREE.ExtrudeGeometry(starShape(size, size * 0.46), {
    depth: size * 0.22, bevelEnabled: true, bevelThickness: size * 0.16, bevelSize: size * 0.12, bevelSegments: 6, curveSegments: 8,
  });
  geo.center();
  return new THREE.Mesh(geo, clay(color, { roughness: 0.35, clearcoat: 0.8 }));
}

function watch() {
  const g = new THREE.Group();
  const band = clay(C.matcha, { roughness: 0.7, clearcoat: 0.1 });
  [1, -1].forEach((s) => {
    const strap = new THREE.Mesh(slab(0.62, 1.05, 0.22, 0.05, 0.03), band);
    strap.position.set(0, s * 0.86, -0.12);
    strap.rotation.x = s * -0.38;
    g.add(strap);
  });
  g.add(new THREE.Mesh(slab(0.92, 1.1, 0.26, 0.16, 0.06), clay(C.pink, { metalness: 0.35, roughness: 0.32, clearcoat: 0.6 })));
  const face = canvasTex(320, 384, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    const now = new Date();
    x.fillStyle = '#fff'; x.font = '600 34px Manrope, sans-serif'; x.textAlign = 'center';
    x.fillText(`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, w / 2, 48);
    [[112, '#f27aa0', 0.82], [86, '#a7d37e', 0.66], [60, '#ff4d6d', 0.9]].forEach(([r, c, p]) => {
      x.lineWidth = 22; x.lineCap = 'round';
      x.strokeStyle = c; x.globalAlpha = 0.22; x.beginPath(); x.arc(w / 2, 214, r, 0, Math.PI * 2); x.stroke();
      x.globalAlpha = 1; x.beginPath(); x.arc(w / 2, 214, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); x.stroke();
    });
  });
  const screen = new THREE.Mesh(screenGeo(0.78, 0.96, 0.2), screenMat(face));
  screen.position.z = 0.145; g.add(screen);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 24), clay(C.rose, { metalness: 0.3, roughness: 0.35 }));
  crown.rotation.z = Math.PI / 2; crown.position.set(0.5, 0.2, 0); g.add(crown);
  const btn = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.24, 0.08, 2, 0.02), clay(C.rose));
  btn.position.set(0.47, -0.12, 0); g.add(btn);
  return g;
}

function cherries() {
  const g = new THREE.Group();
  const fruit = clay(C.cherry, { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
  const stemMat = clay(C.stem, { roughness: 0.7, clearcoat: 0 });
  const tip = new THREE.Vector3(0.12, 1.05, 0);
  [[-0.38, -0.45, 0.05, 0.42], [0.4, -0.6, -0.05, 0.4]].forEach(([x, y, z, r]) => {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), fruit);
    c.scale.set(1.04, 0.94, 1);
    c.position.set(x, y, z); g.add(c);
    const from = new THREE.Vector3(x, y + r * 0.85, z);
    const curve = new THREE.QuadraticBezierCurve3(from, new THREE.Vector3(x * 0.6, 0.6, z), tip);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 8), stemMat));
  });
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.28, 0.2, 0.62, 0);
  leafShape.quadraticCurveTo(0.28, -0.2, 0, 0);
  const leaf = new THREE.Mesh(
    new THREE.ExtrudeGeometry(leafShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 16 }),
    clay(C.matcha, { roughness: 0.55 }),
  );
  leaf.position.copy(tip); leaf.rotation.set(0.4, 0, 0.35); g.add(leaf);
  return g;
}

function balletShoes() {
  const g = new THREE.Group();
  // two pointe shoes hanging from their ribbons, tied in a bow
  const satin = new THREE.MeshPhysicalMaterial({ color: 0xf2a7ba, roughness: 0.4, sheen: 1, sheenColor: new THREE.Color(0xffe3ea), sheenRoughness: 0.35, clearcoat: 0.3 });
  const inside = clay(0xd9839c, { roughness: 0.9, clearcoat: 0 });
  const ribbon = clay(C.rose, { roughness: 0.4 });
  const shoe = () => {
    const s = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), satin);
    body.scale.set(0.56, 0.44, 1.3); s.add(body);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), inside);
    hole.scale.set(0.4, 0.62, 1); hole.rotation.x = -Math.PI / 2; hole.position.set(0, 0.205, -0.16); s.add(hole);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 10, 48), satin);
    rim.scale.set(0.4, 0.62, 1); rim.rotation.x = -Math.PI / 2; rim.position.set(0, 0.21, -0.16); s.add(rim);
    s.rotation.x = Math.PI / 2 - 0.25; // toe down, opening towards the viewer
    return s;
  };
  [-1, 1].forEach((k) => {
    const s = shoe();
    s.position.set(k * 0.36, -0.55 + (k > 0 ? -0.18 : 0), 0);
    s.rotation.z = k * 0.22;
    g.add(s);
    // two ribbons from the heel up to the knot
    [-1, 1].forEach((j) => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(k * 0.36 + j * 0.16, 0.05 + (k > 0 ? -0.18 : 0), 0.12),
        new THREE.Vector3(k * 0.42 + j * 0.12, 0.5, 0.1),
        new THREE.Vector3(k * 0.18, 0.95, 0.04),
        new THREE.Vector3(0, 1.2, 0),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 48, 0.026, 8), ribbon));
    });
  });
  // the bow
  [-1, 1].forEach((k) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 32), ribbon);
    loop.scale.set(1.3, 0.75, 1); loop.position.set(k * 0.2, 1.24, 0); loop.rotation.z = k * 0.35;
    g.add(loop);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 12), ribbon);
  knot.position.set(0, 1.22, 0.02); g.add(knot);
  g.position.y = -0.25;
  const w = new THREE.Group(); w.add(g);
  return w;
}

function discoBall() {
  const g = new THREE.Group();
  const R = 0.78, tile = 0.13;
  const dummy = new THREE.Object3D();
  const spots = [];
  const rows = Math.round((Math.PI * R) / tile);
  for (let i = 1; i < rows; i++) {
    const lat = -Math.PI / 2 + (i / rows) * Math.PI;
    const ring = Math.max(1, Math.round((2 * Math.PI * R * Math.cos(lat)) / tile));
    for (let j = 0; j < ring; j++) {
      const lon = (j / ring) * Math.PI * 2 + (i % 2) * 0.1;
      spots.push(new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)).multiplyScalar(R));
    }
  }
  const tiles = new THREE.InstancedMesh(
    new THREE.BoxGeometry(tile * 0.9, tile * 0.9, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.85, roughness: 0.18 }),
    spots.length,
  );
  const tints = [0xffffff, 0xffffff, 0xffd9e4, 0xe6f2d6, 0xfff1c4];
  const col = new THREE.Color();
  spots.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.lookAt(p.clone().multiplyScalar(2));
    dummy.updateMatrix();
    tiles.setMatrixAt(i, dummy.matrix);
    tiles.setColorAt(i, col.setHex(tints[(Math.random() * tints.length) | 0]));
  });
  g.add(tiles);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R - 0.02, 32, 24), new THREE.MeshStandardMaterial({ color: 0x8a8088, roughness: 0.5 })));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.12, 20), clay(C.butter, { metalness: 0.6, roughness: 0.3 }));
  cap.position.y = R + 0.04; g.add(cap);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 6, 6), clay(C.ink));
  string.position.y = R + 3.08; string.name = 'string'; g.add(string);
  g.userData.spinner = true;
  return g;
}

function donut() {
  const g = new THREE.Group();
  const Rr = 0.56, tube = 0.27;
  const dough = new THREE.Mesh(new THREE.TorusGeometry(Rr, tube, 32, 64), clay(0xe7b375, { roughness: 0.75, clearcoat: 0 }));
  dough.rotation.x = Math.PI / 2; g.add(dough);
  const glaze = new THREE.Mesh(new THREE.TorusGeometry(Rr, tube + 0.025, 32, 64), clay(0xf59bb8, { roughness: 0.25, clearcoat: 1 }));
  glaze.rotation.x = Math.PI / 2; glaze.scale.set(1, 1, 0.72); glaze.position.y = 0.06; g.add(glaze);
  // sprinkles on the glaze
  const n = 90;
  const sprinkles = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.018, 0.07, 3, 6), clay(0xffffff, { roughness: 0.4 }), n);
  const dummy = new THREE.Object3D();
  const cols = [0xa7c487, 0xf4d46a, 0xffffff, 0xc8143a, 0x6c8c4f];
  const col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = (Math.random() - 0.5) * 2.2; // around the top of the tube
    const nx = Math.cos(th) * Math.sin(ph), nz = Math.sin(th) * Math.sin(ph), ny = Math.cos(ph);
    dummy.position.set(Math.cos(th) * Rr + nx * (tube + 0.03), 0.06 + ny * (tube + 0.03) * 0.72, Math.sin(th) * Rr + nz * (tube + 0.03));
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    dummy.updateMatrix();
    sprinkles.setMatrixAt(i, dummy.matrix);
    sprinkles.setColorAt(i, col.setHex(cols[i % cols.length]));
  }
  g.add(sprinkles);
  const w = new THREE.Group(); w.add(g);
  return w;
}

/* ---------- layout ---------- */

// [x, y, z, scale, rotX, rotY, rotZ] in a design box of 16.4 × 10.6 (wide) or 5.4 × 13.4 (tall)
const WIDE = {
  web:          [-5.9, 2.5, 0, 0.9, 0.42, 0.45, 0],
  '3d':         [-2.9, 3.1, -0.6, 0.72, 0, 0.3, 0.2],
  disco:        [0, 3.55, -1.2, 0.72, 0, 0, 0],
  contenido:    [2.9, 3.0, -0.4, 0.85, 0, -0.35, -0.12],
  posters:      [5.9, 2.4, -0.3, 0.88, 0, -0.3, 0.05],
  'foto-video': [-5.8, -2.5, 0, 0.88, 0.1, 0.5, 0.05],
  about:        [-3.0, -2.8, 0.2, 0.8, 0, 0, -0.15],
  donut:        [0, -3.05, -0.6, 0.85, 0.9, 0, 0.15],
  dance:        [3.0, -2.6, 0, 0.8, 0.1, 0.25, 0],
  contact:      [5.8, -2.5, 0, 0.8, 0, -0.35, 0.12],
};
const TALL = {
  web:          [-1.55, 5.5, 0, 0.62, 0.42, 0.45, 0],
  posters:      [1.65, 5.4, -0.3, 0.6, 0, -0.3, 0.05],
  '3d':         [-1.85, 3.6, -0.6, 0.5, 0, 0.3, 0.2],
  disco:        [0, 3.9, -1, 0.48, 0, 0, 0],
  contenido:    [1.85, 3.5, -0.4, 0.56, 0, -0.35, -0.12],
  'foto-video': [-1.8, -3.4, 0, 0.56, 0.1, 0.5, 0.05],
  donut:        [0, -3.3, -0.4, 0.52, 0.9, 0, 0.15],
  about:        [1.85, -3.5, 0.2, 0.55, 0, 0, -0.15],
  dance:        [-1.4, -5.3, 0, 0.55, 0.1, 0.25, 0],
  contact:      [1.5, -5.3, 0, 0.6, 0, -0.35, 0.12],
};

const X_AXIS = new THREE.Vector3(1, 0, 0);
const RING_TILT = -0.32;
const easeOutBack = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ---------- scene ---------- */

export function initScene({ canvas, host, track, label, labels, onPick, posterImage, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xfff1f5, 0xdfeccf, 0.9));
  const key = new THREE.DirectionalLight(0xfff4ea, 1.5);
  key.position.set(-4, 6, 8); scene.add(key);
  // party lights (off until the disco ball is clicked)
  const partyLights = [0xff5c8a, 0xa7d37e, 0xf4d46a].map((c) => {
    const l = new THREE.PointLight(c, 0, 14, 1.5);
    scene.add(l);
    return l;
  });

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const world = new THREE.Group();
  scene.add(world);

  const makers = {
    web: laptop, posters: () => poster(posterImage), contenido: phone, 'foto-video': photoCamera,
    '3d': () => star(), about: cherries, dance: balletShoes, contact: watch, disco: discoBall, donut,
  };
  const items = Object.entries(makers).map(([k, make], i) => {
    const holder = new THREE.Group();
    holder.add(make());
    holder.userData = { key: k, phase: i * 1.3, hover: 0, intro: reduced ? 1 : 0, spin: 0, spinV: 0, depth: (i % 3) * 1.4 + 1 };
    holder.traverse((o) => { if (o.isMesh) o.userData.key = k; });
    const box = new THREE.Box3().setFromObject(holder);
    holder.userData.top = Math.min(box.max.y, 1.3) + 0.15;
    world.add(holder);
    return holder;
  });
  const byKey = Object.fromEntries(items.map((it) => [it.userData.key, it]));
  const stringMesh = byKey.disco.getObjectByName('string');

  // the planet ring for "mi mundo": a solid line plus a dotted one, both tilted
  const orbit = new THREE.Group();
  [[4.7, 0.03, C.rose, 1], [5.25, 0.016, C.matchaDeep, 0.7], [4.2, 0.012, C.butter, 0.8]].forEach(([r, tube, c, alpha]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 220), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 }));
    m.rotation.x = Math.PI / 2 + RING_TILT;
    m.userData.alpha = alpha;
    orbit.add(m);
  });
  scene.add(orbit);

  // little decorative stars
  const decor = [];
  [[-4.4, 1.5, -2, 0.26, C.pink], [4.5, -1.4, -2, 0.22, C.butter], [-1.4, 4.6, -3, 0.2, C.matcha],
   [1.5, -4.6, -2.5, 0.22, C.rose], [-7.3, 0, -3, 0.2, C.butter], [7.4, 0.2, -3, 0.24, C.matcha]].forEach(([x, y, z, s, c], i) => {
    const st = star(c, s);
    st.userData = { base: new THREE.Vector3(x, y, z), phase: i };
    world.add(st); decor.push(st);
  });

  // a field of tiny stars and cherry-red beads you fly through when scrolling
  const field = [];
  const fieldColors = [C.pink, C.butter, C.matcha, C.rose, C.cherry];
  for (let i = 0; i < 46; i++) {
    const s = 0.1 + Math.random() * 0.14;
    const m = i % 4 === 0
      ? new THREE.Mesh(new THREE.SphereGeometry(s * 0.7, 16, 12), clay(C.cherry, { roughness: 0.25, clearcoat: 1 }))
      : star(fieldColors[i % fieldColors.length], s);
    const a = Math.random() * Math.PI * 2, rad = 2.2 + Math.random() * 6.5;
    m.userData = { base: new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad * 0.65, -6 + Math.random() * 18), phase: Math.random() * 6 };
    world.add(m); field.push(m);
  }

  let layout = WIDE;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tall = w / h < 0.85;
    layout = tall ? TALL : WIDE;
    const box = tall ? { w: 5.4, h: 13.6 } : { w: 16.6, h: 10.8 };
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.userData.z = Math.max(box.h / 2 / t, box.w / 2 / (t * camera.aspect));
    decor.forEach((d) => { d.visible = !tall || Math.abs(d.userData.base.x) < 4; });
    camera.updateProjectionMatrix();
  }
  resize();
  camera.position.set(0, 0, camera.userData.z);
  addEventListener('resize', resize);

  /* ---------- pointer: hover, drag to spin, click to fly in ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const mouse = { x: 0, y: 0 };
  let hovered = null, drag = null, focus = null;
  const pick = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(items, true)[0];
    return hit ? hit.object.userData.key : null;
  };
  canvas.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    if (drag) {
      const dx = e.clientX - drag.x;
      drag.x = e.clientX;
      drag.moved += Math.abs(dx);
      const u = byKey[drag.key].userData;
      u.spinV = dx * 0.012;
      u.spin += u.spinV;
      return;
    }
    if (e.pointerType === 'mouse') setHover(pick(e.clientX, e.clientY));
  });
  canvas.addEventListener('pointerleave', () => { if (!drag) setHover(null); });
  canvas.addEventListener('pointerdown', (e) => {
    const k = pick(e.clientX, e.clientY);
    drag = { key: k, x: e.clientX, y0: e.clientY, x0: e.clientX, moved: 0 };
    if (k && e.pointerType === 'mouse') { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
  });
  const end = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    canvas.style.cursor = hovered ? 'grab' : '';
    if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) return;
    const k = pick(e.clientX, e.clientY);
    if (!k) return;
    if (k === 'disco') { party(); onPick(k); return; }
    focus = { key: k, t0: clock.getElapsedTime(), fired: false };
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', () => { drag = null; });

  function setHover(k) {
    if (k === hovered) return;
    hovered = k;
    canvas.style.cursor = k ? 'grab' : '';
    label.classList.toggle('show', !!k);
    if (k) label.textContent = labels[k] || '';
  }

  let partyUntil = 0;
  function party() { partyUntil = clock.getElapsedTime() + 6; }

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let visible = true, started = false, startT = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  const v = new THREE.Vector3();
  const camGoal = new THREE.Vector3();
  const look = new THREE.Vector3();
  const lookGoal = new THREE.Vector3();

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();

    // scroll progress through the tall hero: the camera flies into the studio
    const r = track.getBoundingClientRect();
    const p = reduced ? 0 : clamp01(-r.top / Math.max(1, r.height - innerHeight));
    const fly = easeInOut(p);
    const baseZ = camera.userData.z;

    camGoal.set(mouse.x * 0.8, -mouse.y * 0.5, baseZ * (1 - 0.7 * fly));
    lookGoal.set(0, 0, 0);

    // click on an object: fly to it, open its page, come back
    if (focus) {
      const ft = t - focus.t0;
      const it = byKey[focus.key];
      const k = easeInOut(clamp01(ft / 0.65)) * (1 - easeInOut(clamp01((ft - 1.3) / 0.8)));
      it.getWorldPosition(v);
      camGoal.lerp(v.clone().add(new THREE.Vector3(0, 0.1, 3.6)), k);
      lookGoal.lerp(v, k);
      if (!focus.fired && ft > 0.55) { focus.fired = true; onPick(focus.key); }
      if (ft > 2.2) focus = null;
    }
    camera.position.lerp(camGoal, focus ? 0.14 : 0.06);
    look.lerp(lookGoal, 0.12);
    camera.lookAt(look);

    // "mi mundo": at the end of the flight every object joins a ring that orbits the title, like a planet
    const ring = easeInOut(clamp01((p - 0.58) / 0.32));
    const tall = camera.aspect < 0.85;
    const ringR = tall ? 2.1 : 4.1;
    const ringZ = baseZ * 0.3 - (tall ? 14 : 12.5);
    orbit.position.set(0, -0.15, ringZ);
    orbit.scale.setScalar(ringR / 4.7);
    orbit.children.forEach((m) => { m.material.opacity = ring * m.userData.alpha; });
    orbit.visible = ring > 0.01;
    world.rotation.z = fly * 0.18 * (1 - ring);
    world.rotation.y = fly * 0.25 * (1 - ring);
    stringMesh.visible = ring < 0.3;

    const partying = t < partyUntil;
    items.forEach((it, idx) => {
      const [x, y, z, s, rx, ry, rz] = layout[it.userData.key];
      const u = it.userData;
      if (started && u.intro < 1) u.intro = Math.min(1, (t - startT - u.phase * 0.06) / 0.9);
      const intro = easeOutBack(Math.max(0, u.intro));
      u.hover += ((hovered === u.key ? 1 : 0) - u.hover) * 0.12;
      if (!drag || drag.key !== u.key) { u.spin += u.spinV; u.spinV *= 0.94; }
      const bob = reduced ? 0 : Math.sin(t * 0.9 + u.phase) * 0.12;
      const spread = 1 + fly * 0.45;
      const dance = partying ? Math.sin(t * 6 + u.phase) * 0.25 : 0;
      it.position.set(x * spread, y * spread + bob + u.hover * 0.15 + Math.abs(dance) * 0.4, z + u.hover * 0.8 + fly * u.depth);
      if (ring > 0) {
        const a = (idx / items.length) * Math.PI * 2 + t * 0.32;
        v.set(Math.cos(a) * ringR, 0, Math.sin(a) * ringR).applyAxisAngle(X_AXIS, RING_TILT);
        v.y += -0.15 + bob * 0.6;
        v.z += ringZ;
        it.position.lerp(v, ring);
      }
      it.scale.setScalar(Math.max(0.0001, s * intro * (1 + u.hover * 0.14) * (1 - ring * (tall ? 0.35 : 0.2))));
      const sway = reduced ? 0 : Math.sin(t * 0.5 + u.phase) * 0.16;
      // objects lean towards the cursor
      it.rotation.set(
        rx + mouse.y * 0.22 + fly * 0.5,
        ry + sway + mouse.x * 0.35 + u.spin + (u.key === 'disco' ? t * (partying ? 3 : 0.4) : 0),
        rz + u.hover * Math.sin(t * 7) * 0.04 + dance * 0.4,
      );
    });

    partyLights.forEach((l, i) => {
      const a = t * 2.2 + (i * Math.PI * 2) / 3;
      l.position.set(Math.cos(a) * 6, Math.sin(a * 1.3) * 3, 4);
      l.intensity += ((partying ? 60 : 0) - l.intensity) * 0.08;
    });

    decor.forEach((d) => {
      const b = d.userData.base;
      d.position.set(b.x * (1 + fly * 0.45), b.y * (1 + fly * 0.45) + (reduced ? 0 : Math.sin(t * 0.7 + d.userData.phase) * 0.2), b.z + fly * 3);
      d.rotation.z = reduced ? 0 : t * (partying ? 2 : 0.3) + d.userData.phase;
      d.rotation.y = reduced ? 0 : Math.sin(t * 0.6 + d.userData.phase) * 0.6;
      d.scale.setScalar(Math.max(0.0001, started ? Math.min(1, (t - startT) / 1.2) : 0));
    });

    // the star field only appears once you start scrolling in
    const show = clamp01((p - 0.04) / 0.25);
    field.forEach((f) => {
      const b = f.userData.base;
      f.visible = show > 0;
      f.position.set(b.x, b.y + (reduced ? 0 : Math.sin(t * 0.8 + f.userData.phase) * 0.15), b.z);
      f.rotation.set(t * 0.4 + f.userData.phase, t * 0.6, f.userData.phase);
      f.scale.setScalar(Math.max(0.0001, show));
    });

    if (hovered && !drag) {
      const it = byKey[hovered];
      v.set(0, it.userData.top * it.scale.x, 0).add(it.position).applyMatrix4(world.matrixWorld).project(camera);
      label.style.transform = `translate(${(v.x * 0.5 + 0.5) * host.clientWidth}px, ${(-v.y * 0.5 + 0.5) * host.clientHeight}px) translate(-50%, -100%)`;
    }
    renderer.render(scene, camera);
  }
  frame();

  return {
    start() { started = true; startT = clock.getElapsedTime(); },
  };
}
