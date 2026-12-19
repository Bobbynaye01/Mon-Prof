// La chambre d'étude, le soir : décor de l'écran de bienvenue, construit en code.
import * as THREE from 'three';
import { toon, part } from './world.js';

const plat = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

// Tableau : une parabole et f(x) = x², dessinés une fois sur un canvas.
function tableau() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const g = c.getContext('2d');
  g.fillStyle = '#173d3a'; g.fillRect(0, 0, 512, 340);
  g.strokeStyle = '#f4f7ff'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(40, 230); g.lineTo(290, 230); g.moveTo(165, 300); g.lineTo(165, 40); g.stroke();
  g.beginPath(); g.moveTo(290, 230); g.lineTo(278, 223); g.moveTo(290, 230); g.lineTo(278, 237); g.moveTo(165, 40); g.lineTo(158, 52); g.moveTo(165, 40); g.lineTo(172, 52); g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.beginPath(); for (let i = 0; i <= 40; i += 1) { const x = -1.6 + i * 0.08; const px = 165 + x * 70; const py = 230 - x * x * 70; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke();
  g.fillStyle = '#ffffff'; g.font = 'italic 600 46px Grandstander, "Trebuchet MS", serif'; g.fillText('f(x) = x', 300, 110); g.font = '600 28px Grandstander, "Trebuchet MS", serif'; g.fillText('2', 474, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Fenêtre : ciel du soir en dégradé, quelques immeubles et étoiles.
function fenetre() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d');
  const d = g.createLinearGradient(0, 0, 0, 384); d.addColorStop(0, '#0f2a66'); d.addColorStop(0.7, '#2f6fc4'); d.addColorStop(1, '#5aa0e8'); g.fillStyle = d; g.fillRect(0, 0, 256, 384);
  g.fillStyle = '#ffffffcc'; [[30, 40], [190, 70], [120, 30], [70, 110], [220, 20], [160, 130]].forEach(([x, y]) => { g.fillRect(x, y, 3, 3); });
  g.fillStyle = '#132a55'; [[0, 280, 60], [55, 250, 50], [110, 300, 45], [150, 230, 60], [205, 290, 51]].forEach(([x, y, w]) => { g.fillRect(x, y, w, 384 - y); });
  g.fillStyle = '#ffd36a'; [[15, 300], [70, 270], [75, 320], [165, 250], [180, 290], [215, 310]].forEach(([x, y]) => { g.fillRect(x, y, 8, 10); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeRoom() {
  const g = new THREE.Group(); const Z = -1.7;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), toon(0x22315e)); wall.position.set(0, 1.6, Z); g.add(wall);
  // fenêtre à gauche, avec ses montants
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.15), plat(0xffffff, { map: fenetre(), fog: false })); win.position.set(-1.05, 1.72, Z + 0.02); g.add(win);
  const bois = 0x2b2f4a; [[0, 0.6, 0.86, 0.05], [0, -0.6, 0.86, 0.05], [-0.41, 0, 0.05, 1.25], [0.41, 0, 0.05, 1.25], [0, 0, 0.03, 1.15], [0, 0.05, 0.78, 0.03]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), toon(bois)); m.position.set(-1.05 + x, 1.72 + y, Z + 0.04); g.add(m); });
  const glow = new THREE.PointLight(0x6aa8ff, 1.2, 3, 2); glow.position.set(-1.0, 1.7, Z + 0.6); g.add(glow);
  // étagère avec des livres
  const sx = -0.42; [1.25, 1.62, 1.99].forEach((y) => { g.add(part(new THREE.BoxGeometry(0.62, 0.035, 0.22), 0x8a5a36, sx, y, Z + 0.12, 0.008)); });
  [-0.31, 0.31].forEach((x) => { g.add(part(new THREE.BoxGeometry(0.035, 0.85, 0.22), 0x7a4c2c, sx + x, 1.62, Z + 0.12, 0.008)); });
  const COL = [0xd93a2b, 0x1673c4, 0xffc62e, 0x1f8a4c, 0x6b46d6, 0xf4f7ff, 0xb4560b];
  [1.25, 1.62].forEach((y, r) => { let x = sx - 0.27; for (let i = 0; i < 7 - r * 2; i += 1) { const w = 0.045 + ((i * 7 + r) % 3) * 0.012; const h = 0.22 + ((i * 5 + r) % 4) * 0.025; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), toon(COL[(i + r * 3) % COL.length])); b.position.set(x + w / 2, y + 0.018 + h / 2, Z + 0.12); if (i === 4) b.rotation.z = 0.12; g.add(b); x += w + 0.008; } });
  const pot = part(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 16), 0xc8673a, sx + 0.12, 2.06, Z + 0.12, 0.006); g.add(pot);
  for (let i = 0; i < 5; i += 1) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toon(0x3fa35a)); f.position.set(sx + 0.12 + Math.cos(i * 1.3) * 0.06, 2.15 + (i % 2) * 0.05, Z + 0.12 + Math.sin(i * 1.3) * 0.04); f.scale.set(1, 1.4, 1); g.add(f); }
  // tableau à droite
  const bx = 0.6; const by = 1.7;
  g.add(part(new THREE.BoxGeometry(1.1, 0.78, 0.04), 0x8a5a36, bx, by, Z + 0.04, 0.01));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.68), plat(0xffffff, { map: tableau(), fog: false })); face.position.set(bx, by, Z + 0.07); g.add(face);
  // bureau
  const desk = part(new THREE.BoxGeometry(3.6, 0.06, 0.7), 0x9a6a42, 0, 0.98, -0.75, 0.01); g.add(desk);
  const front = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 0.04), toon(0x6e4a2e)); front.position.set(0, 0.72, -0.42); g.add(front);
  // lampe allumée, à gauche
  const lx = -0.85; const lz = -0.6;
  g.add(part(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 20), 0x1b2340, lx, 1.025, lz, 0.008));
  const arm1 = part(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), 0x1b2340, lx + 0.06, 1.22, lz, 0.006); arm1.rotation.z = -0.3; g.add(arm1);
  const arm2 = part(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), 0x1b2340, lx + 0.22, 1.47, lz, 0.006); arm2.rotation.z = 1.1; g.add(arm2);
  const shade = part(new THREE.ConeGeometry(0.12, 0.17, 20, 1, true), 0x1b2340, lx + 0.4, 1.47, lz, 0.008); shade.rotation.z = -2.3; shade.children[0].material.side = THREE.DoubleSide; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), plat(0xfff1b8, { fog: false })); bulb.position.set(lx + 0.43, 1.43, lz); g.add(bulb);
  const lamp = new THREE.PointLight(0xffc26a, 4, 2.6, 1.6); lamp.position.set(lx + 0.45, 1.36, lz + 0.1); g.add(lamp);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), plat(0xffc66a, { transparent: true, opacity: 0.28, depthWrite: false, fog: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(lx + 0.5, 1.013, lz); g.add(pool);
  // livres et globe, à droite
  [[0xd93a2b, 0], [0xf4f7ff, 0.06], [0x1673c4, 0.12]].forEach(([c, y], i) => { const b = part(new THREE.BoxGeometry(0.42, 0.055, 0.28), c, 0.42 + i * 0.015, 1.04 + y, -0.62, 0.006); b.rotation.y = 0.15 - i * 0.12; g.add(b); });
  const gx = 0.78; const gz = -0.58;
  g.add(part(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 20), 0x5b3a22, gx, 1.025, gz, 0.006));
  g.add(part(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), 0x5b3a22, gx, 1.08, gz, 0.004));
  const globe = part(new THREE.SphereGeometry(0.17, 24, 18), 0x2f7fd0, gx, 1.3, gz, 0.008); globe.rotation.z = 0.4; g.add(globe);
  for (let i = 0; i < 5; i += 1) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.06 + (i % 2) * 0.03, 10, 8), toon(0x4caf50)); c.position.setFromSphericalCoords(0.155, 0.8 + i * 0.35, i * 1.4); c.scale.set(1, 0.6, 1); globe.add(c); }
  const ring = part(new THREE.TorusGeometry(0.2, 0.01, 6, 32), 0xc9a24a, gx, 1.3, gz, 0.003); ring.rotation.set(0, Math.PI / 2, 0.4); g.add(ring);
  g.userData.globe = globe;
  return g;
}
