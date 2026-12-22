// Convert an animated FBX skeleton (for example an OptiTrack Motive export) to BVH.
// Usage: node fbx_to_bvh.mjs <in.fbx> <out.bvh> [scale]   (needs the npm package "three")
// scale multiplies positions; Motive FBX exports read in Three.js at twice human size in metres,
// so the default 50 gives centimetres at human size, like the Motive BVH exports.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import fs from 'fs';
globalThis.self = globalThis; globalThis.window = globalThis;
globalThis.document = { createElementNS: () => ({ style: {}, addEventListener() {}, removeEventListener() {} }) };

const [inp, out, scaleArg] = process.argv.slice(2);
const SCALE = scaleArg ? +scaleArg : 50;
const buf = fs.readFileSync(inp);
const obj = new FBXLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), '');
const clip = obj.animations[0];
if (!clip) throw new Error('No animation in ' + inp);

// Bind each track to its node, in performer order (bone names repeat when there are two performers).
const tops = []; obj.traverse(o => { if (o.isBone && !o.parent?.isBone) tops.push(o); });
const seen = {}, binds = [];
for (const t of clip.tracks) {
  const dot = t.name.lastIndexOf('.'), nodeName = t.name.slice(0, dot), prop = t.name.slice(dot + 1);
  if (!['position', 'quaternion', 'scale'].includes(prop)) continue;
  const k = seen[t.name] = (seen[t.name] ?? -1) + 1, top = tops[Math.min(k, tops.length - 1)] || obj;
  const node = top.name === nodeName ? top : top.getObjectByName(nodeName);
  if (node) binds.push({ node, prop, interp: t.createInterpolant() });
}
const setTime = time => { for (const b of binds) { const v = b.interp.evaluate(time); b.prop === 'quaternion' ? b.node.quaternion.fromArray(v) : b.node[b.prop].fromArray(v); } obj.updateMatrixWorld(true); };

// Joints: every bone except a scene root ("Root"/"Reference") and nested copies with the parent's name.
const helper = o => /^(root|reference|ref|world|armature)$/i.test(o.name) && !o.parent?.isBone;
const keep = o => o.isBone && !helper(o) && !(o.parent?.isBone && o.parent.name === o.name);
const joints = []; obj.traverse(o => { if (keep(o)) joints.push(o); });
const idx = new Map(joints.map((j, i) => [j, i]));
const parentOf = j => { let p = j.parent; while (p && !idx.has(p)) p = p.parent; return p ? idx.get(p) : -1; };
const parents = joints.map(parentOf), kids = joints.map((_, i) => parents.map((p, c) => p === i ? c : -1).filter(c => c >= 0));

let frames = 0; for (const t of clip.tracks) frames = Math.max(frames, t.times.length);
const ft = clip.duration / (frames - 1);
const wp = joints.map(() => new THREE.Vector3()), wq = joints.map(() => new THREE.Quaternion()), sc = new THREE.Vector3();
const sample = t => { setTime(Math.min(t, clip.duration - 1e-6)); joints.forEach((j, i) => j.matrixWorld.decompose(wp[i], wq[i], sc)); };
const localOffset = i => { const p = parents[i]; const v = wp[i].clone(); if (p >= 0) v.sub(wp[p]).applyQuaternion(wq[p].clone().invert()); return v.multiplyScalar(SCALE); };

sample(0);
const offsets = joints.map((_, i) => localOffset(i));
const f = x => (Math.abs(x) < 5e-5 ? 0 : x).toFixed(4);
const lines = ['HIERARCHY'];
const write = (i, depth) => {
  const pad = '  '.repeat(depth), j = joints[i], o = parents[i] < 0 ? [0, 0, 0] : offsets[i].toArray();
  if (parents[i] >= 0 && !kids[i].length) { lines.push(`${pad}End Site`, `${pad}{`, `${pad}  OFFSET ${o.map(f).join(' ')}`, `${pad}}`); return; }
  lines.push(`${pad}${parents[i] < 0 ? 'ROOT' : 'JOINT'} ${j.name}`, `${pad}{`, `${pad}  OFFSET ${o.map(f).join(' ')}`,
    `${pad}  CHANNELS ${parents[i] < 0 ? '6 Xposition Yposition Zposition ' : '3 '}Zrotation Xrotation Yrotation`);
  for (const c of kids[i]) write(c, depth + 1);
  lines.push(`${pad}}`);
};
const roots = joints.map((_, i) => i).filter(i => parents[i] < 0);
if (roots.length !== 1) throw new Error(`Found ${roots.length} skeletons; write one BVH per performer.`);
const order = [];
const walk = i => { if (parents[i] >= 0 && !kids[i].length) return; order.push(i); kids[i].forEach(walk); };
write(roots[0], 0); walk(roots[0]);
lines.push('MOTION', `Frames: ${frames}`, `Frame Time: ${ft.toFixed(6)}`);
const e = new THREE.Euler(), q = new THREE.Quaternion(), D = 180 / Math.PI;
let maxDrift = 0;
for (let fr = 0; fr < frames; fr++) {
  sample(fr * ft); const vals = [];
  for (const i of order) {
    const p = parents[i];
    if (p < 0) vals.push(...wp[i].clone().multiplyScalar(SCALE).toArray());
    else maxDrift = Math.max(maxDrift, localOffset(i).distanceTo(offsets[i]));
    q.copy(p < 0 ? wq[i] : wq[p].clone().invert().multiply(wq[i]));
    e.setFromQuaternion(q, 'ZXY'); vals.push(e.z * D, e.x * D, e.y * D);
  }
  lines.push(vals.map(f).join(' '));
}
fs.writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}: ${order.length} joints, ${frames} frames at ${Math.round(1 / ft)} fps; largest bone-length drift ${maxDrift.toFixed(3)} (file units)`);
