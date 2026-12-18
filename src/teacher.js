// The teacher: loads the VRM character and drives body, face and lips.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

// Bone angles [x, y, z] for each pose. Missing bones go back to rest.
// Left arm: +z lowers it, -z raises it, -y brings it forward. The right arm mirrors it.
const D = 1.2;
const both = (upper, lower = [0, -0.2, 0]) => ({ leftUpperArm: upper, leftLowerArm: lower, ...right(upper, lower) });
function right([x, y, z], [a, b, c] = [0, -0.2, 0]) { return { rightUpperArm: [x, -y, -z], rightLowerArm: [a, -b, -c] }; }
const REST = both([0, 0, D]);
export const POSES = {
  idle: {},
  wave: right([0, -0.2, -0.25], [0, 0, -1.15]),
  explain: both([0, -0.35, 0.95], [0, -1.35, -0.55]),
  show: { leftUpperArm: [0, -0.3, 0.1], leftLowerArm: [0, -0.15, -0.1] },
  cheer: both([0, 0, -0.95], [0, 0, -0.25]),
  fly: both([0, -1.0, 0.75], [0, -0.75, 0]),
  flyPoint: { ...both([0, -1.0, 0.75], [0, -0.75, 0]), leftUpperArm: [0, -0.7, -0.5], leftLowerArm: [0, 0, -0.1] },
  shy: both([0, -0.6, 1.05], [0, -1.9, 0.2]),
  sad: { ...both([0, -0.1, 1.3]), head: [0.35, 0, 0.05] },
  shock: both([0, -0.5, 0.7], [0, -1.9, -0.75]),
  board: { ...right([0, 0.1, 0.05], [0, 0, -0.35]), leftUpperArm: [0, -0.35, 0.95], leftLowerArm: [0, -1.35, -0.35] },
  flyCheer: both([0, 0, -1.0], [0, 0, -0.2]),
};
const VOWEL = { a: 'aa', à: 'aa', â: 'aa', e: 'ee', é: 'ee', è: 'ee', ê: 'ee', i: 'ih', y: 'ih', o: 'oh', ô: 'oh', u: 'ou', ù: 'ou' };

export class Teacher {
  static async load(url, onProgress) {
    const loader = new GLTFLoader();
    loader.register((p) => new VRMLoaderPlugin(p));
    let gltf;
    if (url.endsWith('.json')) { // same model as text, for hosts that do not serve .glb
      const res = await fetch(url); const total = 6300000; const parts = []; let loaded = 0;
      for (const reader = res.body.getReader(); ;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); loaded += value.length; onProgress({ loaded, total }); }
      const [{ base64 }] = JSON.parse(await new Blob(parts).text());
      gltf = await loader.parseAsync(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer, '');
    } else gltf = await loader.loadAsync(url, onProgress);
    const { vrm } = gltf.userData;
    VRMUtils.rotateVRM0(vrm);
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    vrm.scene.traverse((o) => { o.frustumCulled = false; });
    return new Teacher(vrm);
  }

  constructor(vrm) {
    this.poses = POSES;
    this.vrm = vrm;
    // Scene lights are tuned for the scenery; tone the character down so skin keeps its colour.
    for (const m of vrm.materials || []) for (const c of ['litFactor', 'shadeColorFactor']) m.uniforms?.[c]?.value.multiplyScalar(0.62);
    const sb = vrm.springBoneManager; this.skirt = false; // skirts stay in place; only hair and ribbons swing
    if (sb) for (const j of [...sb.joints]) if (/skirt|onepiece/i.test(j.bone.name)) { sb.deleteJoint(j); this.skirt = true; }
    this.root = new THREE.Group();
    this.root.add(vrm.scene);
    this.pose = 'idle';
    this.mood = { relaxed: 0.8 };
    this.turn = 0; // where the chest and head look, in radians
    this.sit = 0; this.run = 0;
    this.speaking = false; this.mouth = ''; this.t = 0; this.nextBlink = 2; this.face = {};
    this.spin = 0; this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
    this.look = new THREE.Object3D();
    if (vrm.lookAt) vrm.lookAt.target = this.look;
  }

  say(letter) { this.mouth = VOWEL[letter] || ''; }

  bone(name, x, y, z, k) {
    const b = this.vrm.humanoid.getNormalizedBoneNode(name);
    if (b) b.quaternion.slerp(this.q.setFromEuler(this.e.set(x, y, z)), k);
  }

  update(dt, cameraPosition) {
    this.t += dt;
    const { t } = this;
    const k = 1 - Math.exp(-dt * 9);
    const p = { ...REST, ...POSES[this.pose] };
    const talk = this.speaking ? 1 : 0;
    const s = Math.sin(t * 1.7) * 0.02;
    const beat = Math.sin(t * 4.1) * 0.07 * talk;
    for (const [name, [x, y, z]] of Object.entries(p)) {
      if (name === 'head') continue;
      const side = name.startsWith('left') ? 1 : -1;
      let zz = z - (s + beat * 0.8) * side;
      if (this.pose === 'wave' && name === 'rightLowerArm') zz += Math.sin(t * 9) * 0.35;
      const swing = name.endsWith('UpperArm') && this.run ? Math.sin(t * 13) * 0.7 * side * this.run : 0;
      this.bone(name, x + swing, y, zz, k);
    }
    const [hx, hy, hz] = p.head || [0, 0, 0];
    this.bone('spine', 0.02 + s, this.turn * 0.3, 0, k);
    this.bone('chest', s, this.turn * 0.3, beat * 0.3, k);
    this.bone('neck', 0, this.turn * 0.15, 0, k);
    this.bone('head', hx + beat * 0.7 + s, hy + this.turn * 0.25 + Math.sin(t * 0.9) * 0.05, hz + Math.sin(t * 1.3) * 0.04, k);
    for (const side of ['left', 'right']) {
      const g = side === 'left' ? 1 : -1;
      const stride = Math.sin(t * 13) * g * this.run * (this.skirt ? 0.4 : 1);
      this.bone(`${side}UpperLeg`, this.sit * 1.5 + stride * 0.8, 0, 0, k);
      this.bone(`${side}LowerLeg`, -this.sit * 0.5 - Math.max(0, -stride) * 1.3, 0, 0, k);
      for (const f of ['Index', 'Middle', 'Ring', 'Little']) this.bone(`${side}${f}Proximal`, 0, 0, -g * 0.25, k);
    }
    const want = { ...this.mood };
    if (this.speaking && this.mouth) want[this.mouth] = 0.75;
    if (t > this.nextBlink) { want.blink = 1; if (t > this.nextBlink + 0.11) this.nextBlink = t + 1.5 + Math.random() * 3; }
    for (const n of ['happy', 'surprised', 'relaxed', 'aa', 'ih', 'ou', 'ee', 'oh', 'blink']) {
      const speed = n === 'blink' ? 40 : 18;
      this.face[n] = THREE.MathUtils.lerp(this.face[n] || 0, want[n] || 0, 1 - Math.exp(-dt * speed));
      this.vrm.expressionManager.setValue(n, this.face[n]);
    }
    this.look.position.copy(cameraPosition); this.look.updateMatrixWorld();
    this.vrm.update(Math.min(dt, 1 / 30));
  }
}
