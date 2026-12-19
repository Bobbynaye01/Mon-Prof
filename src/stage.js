// The 3D set: teacher, blackboard, one object at a time, and the place around them.
import * as THREE from 'three';
import { makeSky, makeLandscape, makeClouds, makePlane, Confetti, toon } from './world.js';
import { Board, BW, BH } from './board.js';
import { PROPS } from './props.js';
import { makeRoom } from './chambre.js';

const ENV = {
  campus: { top: 0x2fa8ec, low: 0xd4f4ff, ground: 0x7ed36b }, desert: { top: 0x58b7e8, low: 0xffe3ae, ground: 0xf0c274, trees: false },
  sea: { top: 0x1f8fe0, low: 0xc9f3ff, ground: 0x2f9be8, trees: false }, night: { top: 0x1a1f55, low: 0x5a4d9c, ground: 0x2c5a4c, stars: 0.8 },
  space: { top: 0x0a0d33, low: 0x3a2a80, ground: 0x4a4570, stars: 1, trees: false, clouds: false }, lab: { top: 0xbfe3f5, low: 0xffffff, ground: 0xcfd8e8, trees: false, clouds: false },
  chambre: { top: 0x0d1a33, low: 0x22315e, ground: 0x22315e, trees: false, clouds: false, room: true },
  past: { top: 0xc99f62, low: 0xf7e3bd, ground: 0xb9a36a }, storm: { top: 0x47516b, low: 0xa9b0bf, ground: 0x66785a }, sunset: { top: 0x5b62c4, low: 0xffb98a, ground: 0x6fae5f },
};
export const ENV_NAMES = Object.keys(ENV).filter((n) => !ENV[n].room); // la chambre reste à l'écran de bienvenue
export const ACTS = ['wave', 'explain', 'point', 'think', 'cheer', 'jump', 'run', 'spin', 'shock', 'sad', 'fly', 'show'];
const POSE = { wave: 'wave', explain: 'explain', point: 'board', think: 'think', cheer: 'cheer', jump: 'cheer', run: 'idle', spin: 'explain', shock: 'shock', sad: 'sad', show: 'show', idle: 'idle' };
const MOOD = { cheer: { happy: 1 }, jump: { happy: 1 }, shock: { oh: 0.6 }, sad: { sad: 0.7 }, think: {}, spin: { happy: 1 } };
export const SEAT = 1.52; // head height the cockpit was made for
const damp = (a, b, k, dt) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-dt * k));

export class Stage {
  constructor(camera) {
    this.camera = camera; const s = new THREE.Scene(); this.scene = s; s.fog = new THREE.Fog(0xd4f4ff, 45, 150);
    const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(4, 9, 8);
    this.sky = makeSky(); this.land = makeLandscape(); this.clouds = makeClouds(); this.confetti = new Confetti(180);
    this.land.children.slice(1, 16).forEach((o) => { o.visible = false; }); this.ground = this.land.children[0]; this.land.position.y = -0.14;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.5, 0.14, 64), toon(0xf3d7a6)); deck.position.y = -0.07; const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.55, 0.1, 64), toon(0x1b2340)); rim.position.y = -0.1;
    this.board = new Board(); this.bg = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.25), new THREE.MeshBasicMaterial({ map: this.board.tex, fog: false })); face.position.z = 0.07;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.42, 2.47, 0.1), toon(0xb9773f)); const line = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.55, 0.06), toon(0x1b2340)); line.position.z = -0.03;
    this.legs = [-1.3, 1.3].map((x) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1, 0.1), toon(0x8a5633)); l.position.x = x; return l; });
    this.bg.add(line, frame, face, ...this.legs); this.plane = makePlane(); this.plane.scale.setScalar(0.37); this.plane.visible = false;
    this.sun = sun; this.hemi = new THREE.HemisphereLight(0xffffff, 0xbfe8c8, 1.5); this.room = makeRoom(); this.room.visible = false; this.deck = [rim, deck];
    s.add(this.room, sun, this.hemi, this.sky, this.land, this.clouds, rim, deck, this.bg, this.plane, this.confetti.m);
    this.holder = new THREE.Group(); s.add(this.holder); this.prop = null; this.gone = []; this.mode = 'home'; this.act = 'idle'; this.actT = 0; this.t = 0; this.cam = new THREE.Vector3(0, 1.4, 4); this.aim = new THREE.Vector3(0, 1.2, 0); this.col = { top: new THREE.Color(), low: new THREE.Color(), ground: new THREE.Color() }; this.setEnv('campus'); this.snap = true;
  }
  setTeacher(t) { if (this.teacher) this.scene.remove(this.teacher.root); this.teacher = t; this.scene.add(t.root); t.root.scale.setScalar(1); t.sit = 0; t.turn = 0; t.run = 0; t.root.position.set(0, 0, 0); t.root.updateMatrixWorld(true); t.tall ||= t.vrm.humanoid.getNormalizedBoneNode('head').getWorldPosition(new THREE.Vector3()).y; }
  setEnv(name) { const e = ENV[name] || ENV.campus; this.env = e; this.col.top.set(e.top); this.col.low.set(e.low); this.col.ground.set(e.ground); }
  setProp(name) { if (name === this.propName) return; this.propName = name; if (this.prop) { this.prop.leaving = true; this.gone.push(this.prop); } this.prop = null; if (name && PROPS[name]) { const p = PROPS[name](); p.t = 0; p.box = new THREE.Group(); p.box.add(p.g); p.box.scale.setScalar(0.01); this.holder.add(p.box); this.prop = p; } }
  setAct(a) { this.act = ACTS.includes(a) ? a : 'explain'; this.actT = 0; }
  apply(step) { if (step.env) this.setEnv(step.env); if (step.prop !== undefined) this.setProp(step.prop); if (step.board || step.clear) this.board.add(step.board, { clear: step.clear }); this.setAct(step.act || 'explain'); }
  celebrate() { this.confetti.burst(new THREE.Vector3(this.home?.x || 0, 2, 0.6)); this.setAct('jump'); }
  clear() { this.board.clear(); this.setProp(null); this.gone.forEach((p) => this.holder.remove(p.box)); this.gone = []; this.confetti.burst(new THREE.Vector3(0, -900, 0)); this.setEnv('campus'); this.setAct('idle'); }

  update(dt, aspect) {
    this.t += dt; this.actT += dt; const T = this.teacher; const tall = aspect < 1; const lesson = this.mode === 'lesson';
    this.bg.visible = lesson; this.bg.position.set(tall ? 0 : -1.5, tall ? 3.05 : 1.95, tall ? -0.6 : -0.5); const gap = this.bg.position.y - 1.2; this.legs.forEach((l) => { l.scale.y = gap; l.position.y = -1.2 - gap / 2; });
    this.home = lesson ? new THREE.Vector3(tall ? -0.82 : 1.2, 0, tall ? 0.6 : 0.45) : new THREE.Vector3(0, 0, 0);
    this.holder.position.set(lesson ? (tall ? 0.86 : 2.75) : 1.5, 0, lesson ? (tall ? 0.3 : 0) : -0.6); this.holder.visible = lesson;
    for (const p of [this.prop, ...this.gone]) if (p) { p.t += dt; p.g && PROPS && p.tick?.(p.t); const k = p.leaving ? 0 : (tall ? 0.9 : 1); p.box.scale.setScalar(Math.max(0.001, damp(p.box.scale.x, k, 9, dt))); if (p.leaving && p.box.scale.x < 0.02) { this.holder.remove(p.box); this.gone = this.gone.filter((x) => x !== p); } }
    this.board.update(dt);

    if (T) {
      const R = T.root; let a = this.act; const a0 = this.actT; if (a !== 'fly' && a0 > 3.4) a = T.speaking ? (Math.floor(a0 / 3.2) % 2 && lesson ? 'point' : 'explain') : 'idle';
      const fly = a === 'fly' && lesson; this.plane.visible = fly; T.run = 0; let yaw = lesson ? (tall ? 0.1 : -0.12) : 0.08; const pos = this.home.clone();
      if (!fly) {
        T.sit = 0; T.turn = 0; R.scale.setScalar(damp(R.scale.x, lesson && tall ? Math.min(1.32, 1.95 / (T.tall + 0.2)) : 1, 8, dt)); T.pose = POSE[a] || 'explain'; if (a === 'point' && tall) { T.pose = 'board'; } T.mood = MOOD[a] || { relaxed: 0.8 };
        if (a === 'jump') pos.y = Math.abs(Math.sin(a0 * 5.2)) * (T.skirt ? 0.12 : 0.42); if (a === 'spin') yaw += Math.min(1, a0 / 0.9) * Math.PI * 2;
        if (a === 'run') { const u = a0 * 2; T.run = 1; const r = tall ? 0.75 : 1.15; pos.x += (1 - Math.cos(u)) * r * 0.75; pos.z += Math.sin(u) * 0.5; yaw = Math.atan2(Math.sin(u) * r * 0.75, Math.cos(u) * 0.5); }
        if (a === 'point' && !tall) yaw = -0.25; R.rotation.set(0, R.rotation.y + Math.atan2(Math.sin(yaw - R.rotation.y), Math.cos(yaw - R.rotation.y)) * (1 - Math.exp(-dt * (a === 'spin' ? 30 : 8))), 0);
        const k = this.snap ? 1 : 1 - Math.exp(-dt * (a === 'jump' ? 25 : 9)); R.position.lerp(pos, k);
      } else {
        T.sit = 1; T.turn = -0.95; T.pose = Math.floor(a0 / 2) % 2 ? 'flyCheer' : 'fly'; T.mood = { happy: 1 }; const u = (a0 % 7) / 6; const c = this.board.curvePoint(Math.min(1, u)); const P = this.plane; let x; let y; let tilt;
        if (c) { x = this.bg.position.x + (c[0] / BW - 0.5) * 3.2; y = this.bg.position.y + (0.5 - c[1] / BH) * 2.25; tilt = THREE.MathUtils.clamp(c[2], -1.35, 1.35); } else { x = this.bg.position.x - 1.5 + Math.min(1, u) * 3.4; y = this.bg.position.y - 0.6 + Math.sin(u * 5) * 0.5; tilt = Math.cos(u * 5) * 0.45; }
        const k = a0 < 0.1 ? 1 : 1 - Math.exp(-dt * 12); P.position.lerp(new THREE.Vector3(x, y, this.bg.position.z + 0.75), k); P.rotation.z = damp(P.rotation.z, tilt, 10, dt); P.userData.prop.rotation.x += dt * 30; P.userData.blur.material.opacity = 0.25;
        R.scale.setScalar(0.5 * SEAT / T.tall); R.position.copy(new THREE.Vector3(-0.05, -0.39, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), P.rotation.z).add(P.position)); R.rotation.set(0, 1.4, 0); R.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), P.rotation.z);
      }
    }
    const U = this.sky.userData; const e = 1 - Math.exp(-dt * 3); U.top.value.lerp(this.col.top, e); U.low.value.lerp(this.col.low, e); U.space.value = damp(U.space.value, this.env.stars || 0, 3, dt); this.ground.material.color.lerp(this.col.ground, e); this.scene.fog.color.copy(U.low.value); if (this.env.stars) this.scene.fog.color.lerp(new THREE.Color(0x3b2f80), U.space.value * 0.6);
    const room = !!this.env.room; this.room.visible = room; this.land.visible = !room; this.deck.forEach((d) => { d.visible = !room; }); this.sun.intensity = room ? 1.1 : 2.6; this.hemi.intensity = room ? 0.85 : 1.5; if (room) this.room.userData.globe.rotation.y += dt * 0.3;
    this.land.children.slice(16).forEach((o) => { o.visible = this.env.trees !== false; }); this.clouds.visible = this.env.clouds !== false; this.clouds.position.x = Math.sin(this.t * 0.03) * 8; this.confetti.update(dt);

    const cam = new THREE.Vector3(); const aim = new THREE.Vector3(); const tan = Math.tan(this.camera.fov * Math.PI / 360);
    if (lesson) { const w = tall ? 3.75 : 7.7; const vis = Math.max(tall ? 6.6 : 4.7, w / aspect); const top = tall ? 4.95 : 3.62; const y = top - vis / 2; const x = tall ? 0 : 0.3; cam.set(x + Math.sin(this.t * 0.25) * 0.12, y + 0.35, vis / 2 / tan); aim.set(x, y, 0); } else if (this.mode === 'pick') { const vis = Math.max(2.15, 1.5 / aspect); cam.set(0, 1.05, vis / 2 / tan); aim.set(0, 0.93, 0); } else if (this.mode === 'bust') { const vis = Math.max(1.08, 1.25 / aspect); const y = (T?.tall || 1.45) - 0.08; cam.set(0, y + 0.08, vis / 2 / tan); aim.set(0, y, 0); } else { const vis = aspect < 1 ? 1.9 : Math.max(1.5, 1.15 / aspect); const y = (T?.tall || 1.45) - 0.28; const x = aspect > 1 ? Math.min(0.6, 0.22 + (aspect - 1) * 0.4) : 0; cam.set(x + 0.1, y + 0.1, vis / 2 / tan); aim.set(x, y, 0); }
    const k = this.snap ? 1 : 1 - Math.exp(-dt * 4); this.snap = false; this.cam.lerp(cam, k); this.aim.lerp(aim, k); this.camera.position.copy(this.cam); this.camera.lookAt(this.aim); this.sky.position.copy(this.camera.position);
  }
}
