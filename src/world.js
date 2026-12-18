// Scenery and props for the flight lesson. Everything is built in code, toon shaded.
import * as THREE from 'three';

const ramp = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
const INK = 0x1b2340;

// Cartoon outline: the same shape, slightly bigger, seen from the inside.
function outline(mesh, width = 0.035) {
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${width.toFixed(4)};`); };
  m.customProgramCacheKey = () => `o${width}`;
  mesh.add(new THREE.Mesh(mesh.geometry, m));
  return mesh;
}
export const part = (geo, color, x = 0, y = 0, z = 0, w) => { const m = outline(new THREE.Mesh(geo, toon(color)), w); m.position.set(x, y, z); return m; };

export function label(text, { color = '#1b2340', bg = null, size = 1, weight = 700 } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const font = `${weight} 96px Grandstander, "Trebuchet MS", sans-serif`;
  g.font = font; const w = Math.ceil(g.measureText(text).width) + 72; c.width = w; c.height = 144;
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, 132, 60); g.fill(); } else { g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.strokeText(text, w / 2, 78); }
  g.fillStyle = color; g.fillText(text, w / 2, 78);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(size * w / 144, size, 1); s.userData.base = s.scale.clone();
  return s;
}

export function makePlane() {
  const g = new THREE.Group();
  const prof = [[0, -2.35], [0.16, -2.3], [0.3, -1.6], [0.52, -0.6], [0.62, 0.3], [0.6, 1.1], [0.46, 1.55], [0, 1.6]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = part(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y)), 32), 0xe8402f);
  body.rotation.z = -Math.PI / 2; body.scale.set(1.08, 1, 1);
  const nose = part(new THREE.CylinderGeometry(0.4, 0.56, 0.35, 32), 0xffc62e, 1.5); nose.rotation.z = -Math.PI / 2;
  const wingShape = new THREE.Shape(); const L = 2.5; const W = 0.48;
  wingShape.moveTo(-W, -L); wingShape.quadraticCurveTo(0, -L - 0.45, W, -L); wingShape.lineTo(W, L); wingShape.quadraticCurveTo(0, L + 0.45, -W, L); wingShape.closePath();
  const wing = part(new THREE.ExtrudeGeometry(wingShape, { depth: 0.09, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), 0xffc62e, 0.5, -0.28, 0);
  wing.rotation.x = -Math.PI / 2;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.645, 0.63, 0.14, 32, 1, true), toon(0xffffff, { side: THREE.DoubleSide })); stripe.rotation.z = -Math.PI / 2; stripe.position.x = -0.02;
  const fin = new THREE.Shape(); fin.moveTo(0.35, 0); fin.quadraticCurveTo(0.0, 0.2, -0.15, 0.85); fin.lineTo(-0.5, 0.85); fin.lineTo(-0.45, 0); fin.closePath();
  const ext = { depth: 0.07, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 };
  const tail = part(new THREE.ExtrudeGeometry(fin, ext), 0xffc62e, -1.85, 0.1, -0.035);
  const elevL = part(new THREE.ExtrudeGeometry(fin, ext), 0xe8402f, -1.85, 0.05, 0.1); elevL.rotation.x = Math.PI / 2;
  const elevR = part(new THREE.ExtrudeGeometry(fin, ext), 0xe8402f, -1.85, 0.05, -0.1); elevR.rotation.x = -Math.PI / 2;
  const rim = part(new THREE.TorusGeometry(0.36, 0.06, 12, 32), 0x7a3b20, -0.1, 0.6, 0, 0.02); rim.rotation.x = Math.PI / 2; rim.scale.set(1.25, 1, 1);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcdf3ff, transparent: true, opacity: 0.42, depthWrite: false })); glass.scale.set(0.5, 0.75, 0.9); glass.position.set(0.5, 0.52, 0);
  const prop = new THREE.Group(); prop.position.x = 1.75;
  for (let i = 0; i < 3; i += 1) { const b = part(new THREE.SphereGeometry(0.5, 12, 8), 0x6b4327, 0, 0, 0, 0.03); b.scale.set(0.07, 1, 0.2); const h = new THREE.Group(); b.position.y = 0.5; h.add(b); h.rotation.x = i * Math.PI * 2 / 3; prop.add(h); }
  prop.add(part(new THREE.SphereGeometry(0.17, 20, 14), 0xffffff));
  const blur = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); blur.rotation.y = Math.PI / 2; blur.position.x = 1.77;
  g.add(body, nose, wing, stripe, tail, elevL, elevR, rim, glass, prop, blur);
  for (const z of [-0.55, 0.55]) { const w = part(new THREE.TorusGeometry(0.17, 0.1, 12, 24), 0x2b3050, 0.65, -0.82, z, 0.025); const leg = part(new THREE.CylinderGeometry(0.05, 0.05, 0.55), 0xffffff, 0.65, -0.55, z * 0.85, 0.02); g.add(w, leg); }
  g.userData = { prop, blur };
  return g;
}

export function makeLandscape() {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 64), toon(0x7ed36b)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
  const way = new THREE.Mesh(new THREE.PlaneGeometry(60, 5.5), toon(0x58617d)); way.rotation.x = -Math.PI / 2; way.position.set(12, 0, 0); g.add(way);
  for (let i = 0; i < 14; i += 1) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.22), toon(0xffffff)); d.rotation.x = -Math.PI / 2; d.position.set(-15 + i * 4.1, 0.01, 0); g.add(d); }
  let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 26; i += 1) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), toon([0x5fbf5a, 0x4cad5e, 0x8fdc74][i % 3])); h.position.set(-70 + i * 9 + r() * 5, -2, -38 - r() * 30); h.scale.set(9 + r() * 10, 5 + r() * 9, 9); g.add(h); }
  for (let i = 0; i < 46; i += 1) {
    const t = new THREE.Group(); const x = -45 + i * 3.1 + r() * 2; const near = i % 6 === 0;
    const trunk = part(new THREE.CylinderGeometry(0.16, 0.24, 1.2, 8), 0x8a5633, 0, 0.6, 0, 0.04); t.add(trunk);
    const leaf = [0x2f9e55, 0x3fb765, 0x58c46a][i % 3];
    [[0, 2, 0, 1.1], [0.6, 1.6, 0.2, 0.75], [-0.6, 1.65, -0.1, 0.8]].forEach(([a, b, c, s]) => t.add(part(new THREE.SphereGeometry(s, 16, 12), leaf, a, b, c, 0.05)));
    t.position.set(x, 0, near ? -6 - r() * 2 : -9 - r() * 18); t.scale.setScalar(0.8 + r() * 0.8); g.add(t);
  }
  const tower = new THREE.Group();
  tower.add(part(new THREE.CylinderGeometry(0.9, 1.2, 6, 16), 0xffffff, 0, 3, 0, 0.06), part(new THREE.CylinderGeometry(1.7, 1.3, 1.4, 16), 0x69c9f0, 0, 6.6, 0, 0.06), part(new THREE.CylinderGeometry(0.3, 1.9, 0.8, 16), 0xe8402f, 0, 7.7, 0, 0.06));
  tower.position.set(-8, 0, -9); g.add(tower);
  return g;
}

export function makeClouds() {
  const g = new THREE.Group(); let seed = 11; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const geo = new THREE.SphereGeometry(1, 18, 12); const mat = toon(0xffffff, { emissive: 0x8fb4c8, emissiveIntensity: 0.35 });
  for (let i = 0; i < 34; i += 1) {
    const c = new THREE.Group();
    for (let j = 0; j < 5; j += 1) { const m = new THREE.Mesh(geo, mat); m.position.set((j - 2) * 1.1, Math.sin(j * 1.6) * 0.4, r() * 0.8); m.scale.set(1 + r() * 0.6, 0.8 + r() * 0.5, 0.9); c.add(m); }
    c.position.set(-25 + r() * 85, 9 + r() * 24, -9 - r() * 26); c.scale.setScalar(0.8 + r() * 1.1); g.add(c);
  }
  return g;
}

export function makeSky() {
  const u = { top: { value: new THREE.Color(0x2fa8ec) }, low: { value: new THREE.Color(0xd4f4ff) }, space: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 p; void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p; uniform vec3 top,low; uniform float space;
      float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
      void main(){float k=smoothstep(-.05,.55,p.y); vec3 c=mix(low,top,k); vec3 s=mix(vec3(.23,.16,.5),vec3(.04,.05,.2),smoothstep(-.4,.7,p.y));
      vec2 q=vec2(atan(p.z,p.x)*60.,asin(p.y)*60.); vec2 f=fract(q)-.5; float r=h(floor(q)); float st=step(.93,r)*smoothstep(.11*r,.02,length(f));
      c=mix(c,s+st,space); gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
      }`.replace(' #include', '\n#include') }));
  sky.userData = u; return sky;
}

export function makePlanet() {
  const g = new THREE.Group(); g.add(part(new THREE.SphereGeometry(5, 40, 28), 0xff9a5a, 0, 0, 0, 0.12));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(8, 0.6, 2, 70), toon(0xffe08a)); ring.rotation.x = 1.25; ring.scale.z = 0.1; g.add(ring);
  return g;
}
export function makeBalloon(text) {
  const g = new THREE.Group(); const b = part(new THREE.SphereGeometry(1.1, 28, 20), 0x7b5be6, 0, 1.7, 0, 0.05); b.scale.y = 1.12;
  g.add(b, part(new THREE.BoxGeometry(0.6, 0.42, 0.6), 0xb97a45, 0, -0.2, 0, 0.04));
  for (const x of [-0.25, 0.25]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9), toon(INK)); l.position.set(x, 0.4, 0); g.add(l); }
  const t = label(text, { size: 0.75 }); t.position.set(0, 1.75, 1.6); g.add(t); return g;
}
export function makeRing(text, color) {
  const g = new THREE.Group(); const r = part(new THREE.TorusGeometry(1.5, 0.19, 14, 48), color, 0, 0, 0, 0.05); r.rotation.y = Math.PI / 2 - 0.75; g.add(r);
  const t = label(text, { size: 1.5, bg: '#fff' }); t.position.set(0, 0, 0.4); g.add(t); g.userData = { r, t }; return g;
}
export class Confetti {
  constructor(n = 260) {
    this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
    this.p = Array.from({ length: n }, () => ({ p: new THREE.Vector3(0, -999, 0), v: new THREE.Vector3(), r: Math.random() * 6 })); this.m.frustumCulled = false;
    const c = [0xffc62e, 0xe8402f, 0x2fa8ec, 0x7b5be6, 0xffffff, 0x3fb765]; this.p.forEach((_, i) => this.m.setColorAt(i, new THREE.Color(c[i % 6]))); this.o = new THREE.Object3D();
  }
  burst(at) { this.p.forEach((q) => { q.p.copy(at); q.v.set(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.3).multiplyScalar(13); }); }
  update(dt) { this.p.forEach((q, i) => { q.v.y -= 9 * dt; q.v.multiplyScalar(1 - dt * 0.9); q.p.addScaledVector(q.v, dt); this.o.position.copy(q.p); this.o.rotation.set(q.r += dt * 6, q.r, 0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
}
