// The exponential lesson: one action for every sentence.
import * as THREE from 'three';
import * as W from './world.js';

export const STEP = 7; // metres for one unit of x
export const H = 0.8; // metres for one unit of y
export const wx = (x) => x * STEP;
export const wy = (x) => H * 2 ** x;

export const TEXT = {
  fr: [
    'Salut ! Aujourd’hui, la fonction exponentielle. Et on ne va pas la lire, on va la piloter !',
    'Regarde ce petit cube. À chaque pas, je double. Un, deux, quatre, huit, seize, trente-deux !',
    'Doubler, encore et encore : c’est ça, une exponentielle. Allez, en avion !',
    'Au début, on roule. On monte à peine. On se dit : il ne se passe rien !',
    'Mais à chaque pas, la hauteur double. Et là… on décolle !',
    'Regarde le ballon : lui, il ajoute toujours deux. Nous, on multiplie par deux. Au revoir, le ballon !',
    'Plus on est haut, plus ça grimpe vite ! Accroche-toi !',
    'On est déjà dans l’espace ! Au trentième doublement, on dépasse un milliard.',
    'À toi de piloter ! Deux puissance trois, ça fait combien ? Choisis l’anneau.',
  ],
  en: [
    'Hi! Today, the exponential function. And we are not going to read it, we are going to fly it!',
    'Look at this little cube. At each step, I double. One, two, four, eight, sixteen, thirty-two!',
    'Doubling, again and again: that is an exponential. Come on, to the plane!',
    'At first, we roll. We barely climb. You think: nothing is happening!',
    'But at every step, the height doubles. And now… we take off!',
    'See the balloon: it always adds two. We multiply by two. Goodbye, balloon!',
    'The higher we are, the faster we climb! Hold on tight!',
    'We are already in space! At the thirtieth doubling, we pass one billion.',
    'Your turn to fly! Two to the power of three, how much is it? Choose the ring.',
  ],
};
export const ANSWERS = {
  fr: { 6: 'Raté ! Six, c’est deux fois trois. Ici on double trois fois : deux, quatre, huit. Réessaie !', 9: 'Presque ! Neuf, c’est trois au carré. On part de un et on double trois fois. Réessaie !', 8: 'Oui ! Deux, quatre, huit. Trois doublements. Tu sais piloter une exponentielle !' },
  en: { 6: 'Missed! Six is two times three. Here we double three times: two, four, eight. Try again!', 9: 'Close! Nine is three squared. Start from one and double three times. Try again!', 8: 'Yes! Two, four, eight. Three doublings. You can fly an exponential!' },
};

// The curve itself, sampled evenly in x so the trail always ends at the plane.
class Exponential extends THREE.Curve {
  getPoint(u, v = new THREE.Vector3()) { return v.set(wx(u * 6), wy(u * 6), 0); }
  getPointAt(u, v) { return this.getPoint(u, v); }
  getTangentAt(u, v) { return this.getTangent(u, v); }
}
const PLANE = 0.74; // plane scale: small enough for the teacher to stay the star
const GROUND = 0.8; // plane height when its wheels touch the runway
const ease = (p) => p * p * (3 - 2 * p);
const clamp = THREE.MathUtils.clamp;

export class ExponentialLesson {
  constructor(scene, teacher, camera) {
    Object.assign(this, { scene, teacher, camera });
    scene.fog = new THREE.Fog(0xd4f4ff, 60, 190);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.6); this.sun.position.set(4, 9, 8);
    this.sky = W.makeSky(); this.land = W.makeLandscape(); this.clouds = W.makeClouds(); this.plane = W.makePlane(); this.confetti = new W.Confetti();
    this.planet = W.makePlanet(); this.planet.position.set(wx(6.4), wy(5.7), -26);
    this.balloon = W.makeBalloon('+ 2');
    scene.add(this.sun, new THREE.HemisphereLight(0xffffff, 0xbfe8c8, 1.5), this.sky, this.land, this.clouds, this.plane, this.confetti.m, this.planet, this.balloon, teacher.root);

    this.plane.scale.setScalar(PLANE);
    this.trailGeo = new THREE.TubeGeometry(new Exponential(), 520, 0.1, 8);
    this.trail = new THREE.Mesh(this.trailGeo, new THREE.MeshBasicMaterial({ color: 0xff3d7f, fog: false })); scene.add(this.trail);
    this.posts = [0, 1, 2, 3, 4, 5].map((x) => {
      const g = new THREE.Group(); const h = wy(x);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, h), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); bar.position.y = h / 2;
      const t = W.label(String(2 ** x), { size: 1.25, color: '#fff', bg: '#ff3d7f' }); t.position.set(0.1, h + 1.7, 0.3); g.add(bar, t); g.position.set(wx(x), 0, -0.9); g.userData.t = t; scene.add(g); return g;
    });
    this.cubes = []; const cs = 0.27; const colors = [0xffc62e, 0xff8a3c, 0xe8402f, 0xd23a8f, 0x7b5be6, 0x2f7fec];
    for (let c = 0; c < 6; c += 1) for (let i = 0; i < 2 ** c; i += 1) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(cs * 0.93, cs * 0.93, cs * 0.93), W.toon(colors[c]));
      const wide = c > 3 ? 2 : 1; m.userData = { c, home: new THREE.Vector3(0.85 + c * 0.62 + (i % wide) * cs, cs / 2 + Math.floor(i / wide) * cs, 0.3), d: i / 2 ** c * 0.35 }; scene.add(m); this.cubes.push(m);
    }
    this.nums = [0, 1, 2, 3, 4, 5].map((c) => { const t = W.label(String(2 ** c), { size: 0.42 }); t.position.set(0.85 + c * 0.62 + (c > 3 ? 0.13 : 0), (c > 3 ? 2 ** c / 2 : 2 ** c) * cs + 0.27, 0.35); scene.add(t); return t; });
    this.rings = [[6, 2.5], [8, 0], [9, -2.5]].map(([n, dy], i) => { const r = W.makeRing(String(n), [0x2fa8ec, 0xffc62e, 0x7b5be6][i]); r.userData.n = n; r.userData.dy = dy; scene.add(r); return r; });
    this.cam = new THREE.Vector3(); this.aim = new THREE.Vector3(); this.reset();
  }

  reset() {
    this.beat = -1; this.x = 0; this.vx = 0; this.trailX = -1; this.space = 0; this.inPlane = false; this.snap = true; this.guess = null; this.time = 0; this.shake = 0; this.bal = 0;
    this.base = new THREE.Vector3(-0.2, 0, 0.4); this.plane.position.set(-7, GROUND, -1.2);
    this.rings.forEach((r) => { r.visible = false; }); this.confetti.burst(new THREE.Vector3(0, -900, 0));
  }
  start(i) { this.beat = i; this.time = 0; if (i === 0) this.reset(), this.beat = 0; this.from = { x: this.x, plane: this.plane.position.clone(), t: this.teacher.root.position.clone() }; if (i === 8) this.placeRings(); }
  placeRings() { this.ringX = this.x + 1.5; this.rings.forEach((r) => { r.visible = true; r.scale.setScalar(0.01); }); this.guess = null; this.hover = this.plane.position.clone(); }
  choose(n) { this.guess = n; this.time = 0; this.hover = this.plane.position.clone(); this.burst = false; }
  // Shortest time each sentence needs for its action to finish.
  get minTime() { return [3.6, 6.2, 4.6, 4.2, 4.6, 5.4, 4, 4.6, 3][this.beat] || 3; }

  update(dt, portrait, voiceProgress) {
    this.time += dt; const t = this.time; const T = this.teacher; const b = this.beat; const p = clamp(t / this.minTime, 0, 1);
    const P = this.plane; const { prop, blur } = P.userData; let engine = 0; let tilt = 0;
    T.run = 0; T.sit = 0; T.mood = { relaxed: 0.8 }; T.turn = 0; let face = 0.15;
    const camTo = new THREE.Vector3(); const aimTo = new THREE.Vector3(); const far = portrait ? 1.55 : 1;

    if (b <= 0) { T.pose = t < 2 ? 'wave' : 'explain'; T.mood = { relaxed: 1 }; T.root.position.copy(this.base); camTo.set(0.15, 1.35, 3.1 * (portrait ? 1.15 : 1)); aimTo.set(-0.2, portrait ? 1.05 : 1.2, 0); }
    if (b === 1) { T.pose = 'show'; face = 0.35; T.root.position.copy(this.base); if (portrait) { T.root.position.set(0.75, 0, -0.75); T.pose = t > 4.6 ? 'cheer' : 'explain'; face = 0.1; camTo.set(2.5, 2.4, 10); aimTo.set(2.45, 1.5, 0); } else { camTo.set(1.6, 2.3, 10.2); aimTo.set(1.9, 1.75, 0); } if (t > 4) T.mood = { oh: 0.55 }; }
    if (b === 2) {
      const q = clamp(t / 1.6, 0, 1); P.position.set(THREE.MathUtils.lerp(-7, 0, ease(q)), GROUND, -1.2 * (1 - clamp((t - 3.4) / 0.8, 0, 1)));
      engine = 0.5; const j = clamp((t - 2) / 1.0, 0, 1);
      if (t < 1.9) { T.pose = 'cheer'; T.root.position.copy(this.base); if (t > 1.2) { T.run = 1; T.pose = 'idle'; T.root.position.z = THREE.MathUtils.lerp(0.4, 0.9, (t - 1.2) / 0.7); } } else if (j < 1) { const s = this.seat(); T.root.position.lerpVectors(new THREE.Vector3(-0.2, 0, 0.9), s, j); T.root.position.y += Math.sin(j * Math.PI) * 1.7; T.pose = 'cheer'; T.sit = j > 0.6 ? 1 : 0; face = j * 1.2; } else { this.inPlane = true; T.pose = 'flyCheer'; }
      camTo.set(0.7, 1.9, portrait ? 8 : 7.2); aimTo.set(0, portrait ? 1.25 : 1.35, 0);
    }
    if (b >= 3 && b <= 7) {
      this.inPlane = true; engine = 1;
      const goal = [0, 0, 0, 1.35, 2.7, 3.6, 4.6, 5.6][b]; const e = b === 3 ? ease(p) : p;
      this.x = THREE.MathUtils.lerp(this.from.x, goal, e); this.trailX = this.x;
      P.position.set(wx(this.x), wy(this.x) - H + GROUND, 0); tilt = Math.atan2(wy(this.x) * Math.LN2, STEP) * (b === 3 ? 0.9 : 1);
      T.pose = ['', '', '', 'fly', 'fly', 'flyPoint', 'fly', 'flyCheer'][b]; T.mood = [{}, {}, {}, { relaxed: 1 }, { oh: 0.55 }, { happy: 1 }, { oh: 0.55 }, { happy: 1 }][b];
      const back = [0, 0, 0, 4.6, 5.6, 8.2, 7, 7.4][b] * (portrait ? 1.22 : 1.12); const c = P.position; camTo.set(c.x + (portrait ? 0.7 : 1.1), c.y + 1 + (b === 5 ? -0.8 : 0), back); aimTo.set(c.x + (portrait ? 0.15 : 0.5), c.y + (b === 5 ? -1 : 0.25), 0);
      if (b === 6) this.shake = 0.05;
    }
    if (b === 8) {
      this.inPlane = true; engine = 1; T.pose = this.guess ? 'fly' : (t < 1.5 ? 'flyPoint' : 'fly'); this.rings.forEach((r) => { const s = clamp((t - (this.guess ? -9 : 0.3)) * 2.5, 0.01, 1); r.scale.setScalar(s); r.position.set(this.hover0().x + (portrait ? 4 : 6.6), this.hover0().y + r.userData.dy * 1.5, 0);  });
      if (!this.guess) { P.position.lerp(this.hover0(), 1 - Math.exp(-dt * 3)); P.position.y += Math.sin(t * 2.4) * 0.006; tilt = 0.08; } else {
        const r = this.rings.find((q) => q.userData.n === this.guess); const q = clamp(t / 1.5, 0, 1); const good = this.guess === 8;
        if (q < 1) { const k = ease(q); P.position.set(THREE.MathUtils.lerp(this.hover.x, r.position.x + (good ? 1 : -2.2), k), THREE.MathUtils.lerp(this.hover.y, r.position.y - 0.3, Math.min(1, k * 1.5)), 0); tilt = (r.position.y - this.hover.y) * 0.1 * (1 - k); } else if (good) {
          if (!this.burst) { this.burst = true; this.confetti.burst(r.position); } const a = Math.min(t - 1.5, 2.2) / 2.2 * Math.PI * 2; const R = 1.7; const cx = r.position.x + 1; P.position.set(cx + Math.sin(a) * R, r.position.y - 0.3 + (1 - Math.cos(a)) * R, 0); tilt = a; T.pose = 'flyCheer'; T.mood = { happy: 1 };
        } else { P.position.lerp(this.hover0(), 1 - Math.exp(-dt * 2)); T.mood = { oh: 0.55 }; tilt = Math.sin(t * 14) * 0.12 * Math.max(0, 2.4 - t); }
      }
      const h = this.hover0(); const win = this.guess === 8 && t > 1.2; const ox = win ? (portrait ? 4.6 : 6.4) : (portrait ? 1.9 : 3); camTo.set(h.x + ox + 0.3, h.y + 0.6 + (win ? 1.4 : 0), portrait ? (win ? 13.5 : 16) : 16.5); aimTo.set(h.x + ox, h.y - (portrait ? 1.2 : 0.6) + (win ? 1.9 : 0), 0);
    }

    T.root.scale.setScalar(1.52 / (T.tall || 1.52)); if (this.inPlane) { T.sit = 1; T.root.position.copy(this.seat(tilt)); face = 1.5; T.turn = -0.95; if (b >= 3) { P.rotation.y = -0.22 * Math.max(0, 1 - Math.abs(P.rotation.z) * 1.3); } }
    P.rotation.z = b === 8 && this.guess === 8 ? tilt : THREE.MathUtils.lerp(P.rotation.z, tilt, 1 - Math.exp(-dt * 8)); if (b < 3) { P.rotation.y = 0; P.rotation.z = 0; }
    if (this.inPlane) { T.root.position.copy(this.seat(P.rotation.z)); T.root.rotation.set(0, face - 0.1, 0); const lean = P.rotation.z; T.root.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), lean); } else { T.root.rotation.set(0, face, 0); }
    P.visible = b >= 2; prop.rotation.x += dt * 32 * engine; blur.material.opacity = engine * 0.2;

    this.cubes.forEach((m) => { const { c, home, d } = m.userData; const on = b === 1 ? clamp((t - 1.5 - c * 0.62 - d) * 4, 0, 1) : (b === 2 ? clamp(1 - t * 2, 0, 1) : 0); m.visible = on > 0; const prev = c ? home.x - 0.62 : home.x; m.position.set(THREE.MathUtils.lerp(prev, home.x, ease(on)), home.y + Math.sin(on * Math.PI) * 0.35, home.z); m.scale.setScalar(Math.max(0.01, on)); });
    this.nums.forEach((n, c) => { const on = b === 1 ? clamp((t - 1.8 - c * 0.62) * 4, 0, 1) : 0; n.visible = on > 0; n.scale.copy(n.userData.base).multiplyScalar(on); });
    const frac = clamp(this.trailX / 6, 0, 1); this.trail.visible = this.trailX > 0.01; this.trailGeo.setDrawRange(0, Math.floor(520 * frac) * 8 * 6);
    this.posts.forEach((g, x) => { const on = b >= 3 ? clamp((this.trailX - x + 0.06) * 7, 0, 1) : 0; g.visible = on > 0; const k = on < 1 ? on * (2.4 - 1.4 * on) : 1; g.userData.t.scale.copy(g.userData.t.userData.base).multiplyScalar(k * (x > 3 ? 1.35 : 1)); });
    this.balloon.visible = b >= 4 && b <= 6; if (this.balloon.visible) { const bx = b === 4 ? this.x + 0.25 : THREE.MathUtils.lerp(2.6, 2.6 + 1.0 * Math.min(1, (b === 5 ? t : 9) / 5.4), 1); this.balloon.position.set(wx(bx) + (b === 4 ? 0 : 1), H * (2 * bx + 1) * 0.9 - 0.4, -2.6); }
    const wantSpace = b >= 8 ? 1 : (b === 7 ? clamp(t / 1.6, 0, 1) : 0); this.space = THREE.MathUtils.lerp(this.space, wantSpace, 1 - Math.exp(-dt * 3));
    this.sky.userData.space.value = this.space; this.sky.position.copy(this.camera.position); this.scene.fog.color.set(0xd4f4ff).lerp(new THREE.Color(0x241a55), this.space); this.clouds.visible = this.space < 0.9; this.land.visible = this.space < 0.95; this.planet.visible = this.space > 0.2; this.planet.rotation.y += dt * 0.1;
    this.confetti.update(dt);

    const k = this.snap ? 1 : 1 - Math.exp(-dt * (b >= 3 && b < 8 ? 5 : 3)); this.snap = false; this.cam.lerp(camTo, k); this.aim.lerp(aimTo, k);
    this.camera.position.copy(this.cam); if (this.shake > 0.001) { this.camera.position.x += Math.sin(t * 47) * this.shake; this.camera.position.y += Math.sin(t * 53) * this.shake; this.shake *= 0.95; }
    this.camera.lookAt(this.aim);
  }
  hover0() { return new THREE.Vector3(wx(6), wy(5.6), 0); }
  seat(tilt = this.plane.rotation.z) { return new THREE.Vector3(-0.1, -0.78, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), tilt).add(this.plane.position); }
  hud() { if (this.beat < 3 || this.beat > 7) return null; return { x: this.x.toFixed(1), y: (2 ** this.x).toFixed(1) }; }
}
