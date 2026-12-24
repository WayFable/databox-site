// MI-RA:Datasets motion viewer. Plain ES module, no build step.
// Reads window.DATABOX_DATA (data.js) and loads each take's motion file from motions/<key>.js on demand.
// Works with any BVH skeleton (any joint count, channel order and units) and with FBX through Three.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildBody, skin } from './body.js';

{
const D = window.DATABOX_DATA || { catalogue: [], takes: [] };
const MOTION = (window.DATABOX_MOTION = window.DATABOX_MOTION || {});
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yes = v => /^(true|yes|1)$/i.test(String(v ?? '').trim());
const store = {
  get(k, d) { try { const v = localStorage.getItem('dbxv:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('dbxv:' + k, JSON.stringify(v)); } catch {} },
};
const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();

// ---------------------------------------------------------------- catalogue
const takesBy = {};
for (const t of D.takes) (takesBy[t.motion_id] ||= []).push(t);
const rows = D.catalogue.map(r => ({ ...r }));
for (const t of D.takes) if (!rows.some(r => r.motion_id === t.motion_id)) {
  rows.push({ motion_id: t.motion_id, type: /-YG-/.test(t.motion_id) ? 'yoga' : /-EX-/.test(t.motion_id) ? 'exercise' : 'other',
    name_en: t.name_en || t.take_id, name_sanskrit: t.name_sanskrit || '', family_or_group: t.family || t.group || '',
    sides: '', prop: t.props || '', in_pilot: '', takes_per_side_planned: '' });
}
const hasSynth = D.takes.some(t => yes(t.is_synthetic));

const S = {
  q: '', ty: 'all', gr: 'all', st: 'all', pg: 0, sel: null, take: null, src: null,
  t: 0, spd: 1, loop: 'take', segi: -1, a: null, b: null,
  body: true, skel: false, mesh: false, subs: true, follow: false, trails: false, ghosts: false, com: false,
  inplace: false, mirror: false, figure: 'capsule', style: 'solid', op: 1, grid: true, angles: false, fi: 0.85, ri: 0.7, li: store.get('li', 2.2), la: store.get('la', 35), bg: 'studio', chart: store.get('chart', ['kneeL', 'kneeR', 'hipL', 'hipR']),
};
const PER = 12;
const pretty = s => String(s || '').replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

function filtered() {
  const q = S.q.trim().toLowerCase();
  return rows.filter(r =>
    (S.ty === 'all' || r.type === S.ty) &&
    (S.gr === 'all' || r.family_or_group === S.gr) &&
    (S.st === 'all' || (S.st === 'sample' ? !!takesBy[r.motion_id] : yes(r.in_pilot))) &&
    (!q || [r.motion_id, r.name_en, r.name_sanskrit, r.family_or_group].join(' ').toLowerCase().includes(q))
  ).sort((a, b) => (!!takesBy[b.motion_id]) - (!!takesBy[a.motion_id]));
}
function fillSelects() {
  const types = [...new Set(rows.map(r => r.type).filter(Boolean))];
  $('ty').innerHTML = '<option value="all">All types</option>' + types.map(t => `<option value="${esc(t)}">${esc(pretty(t))}</option>`).join('');
  $('ty').value = S.ty;
  fillGroups();
}
function fillGroups() {
  const gs = [...new Set(rows.filter(r => S.ty === 'all' || r.type === S.ty).map(r => r.family_or_group).filter(Boolean))];
  if (!gs.includes(S.gr)) S.gr = 'all';
  $('gr').innerHTML = '<option value="all">All groups</option>' + gs.map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
  $('gr').value = S.gr;
}
function badge(r) {
  const tk = takesBy[r.motion_id];
  if (tk) return `<i class="dot s" title="${tk.some(t => yes(t.is_synthetic)) ? 'Playable, synthetic sample' : 'Playable'}"></i>`;
  return yes(r.in_pilot) ? '<i class="dot p" title="In the pilot, not captured yet"></i>' : '<i class="dot" title="Planned, not captured yet"></i>';
}
function renderList() {
  const f = filtered(), pages = Math.max(1, Math.ceil(f.length / PER));
  S.pg = Math.min(S.pg, pages - 1);
  const playable = f.filter(r => takesBy[r.motion_id]).length;
  $('count').textContent = `${f.length} motion${f.length === 1 ? '' : 's'} · ${playable} playable`;
  $('rows').innerHTML = f.slice(S.pg * PER, S.pg * PER + PER).map(r => `<li><button class="row" data-id="${esc(r.motion_id)}" aria-current="${r.motion_id === S.sel}">
    <span class="g">${badge(r)}${esc(r.family_or_group || pretty(r.type))}</span><span><span class="nm">${esc(r.name_en)}</span>${r.name_sanskrit ? `<span class="sk">${esc(r.name_sanskrit)}</span>` : ''}</span></button></li>`).join('') ||
    '<li class="keys" style="padding:10px">No motion matches. Clear the search or a filter.</li>';
  $('pg').textContent = `${S.pg + 1} / ${pages}`;
  $('prev').disabled = S.pg === 0; $('next').disabled = S.pg >= pages - 1;
}
addEventListener('claude:export', e => e.detail.setRows('#rows', filtered().map(r => ({
  ID: r.motion_id, Name: r.name_en, Sanskrit: r.name_sanskrit || '', Type: r.type, Group: r.family_or_group,
  Sides: r.sides, Prop: r.prop, Pilot: r.in_pilot, Playable: takesBy[r.motion_id] ? 'yes' : 'no' }))));

// ---------------------------------------------------------------- motion parsing
function parseBVH(txt) {
  const lines = txt.split(/\r?\n/), joints = [], stack = [];
  let pending = null, i = 0;
  for (; i < lines.length; i++) {
    const p = lines[i].trim().split(/\s+/);
    if (!p[0]) continue;
    const w = p[0].toUpperCase();
    if (w === 'ROOT' || w === 'JOINT') {
      joints.push({ name: p.slice(1).join(' ') || 'joint' + joints.length, parent: stack.length ? stack[stack.length - 1] : -1, offset: [0, 0, 0], channels: [], end: null });
      pending = joints.length - 1;
    } else if (w === 'END') pending = 'end';
    else if (w === '{') stack.push(pending);
    else if (w === '}') stack.pop();
    else if (w === 'OFFSET') {
      const o = p.slice(1, 4).map(Number), top = stack[stack.length - 1];
      if (top === 'end') joints[stack[stack.length - 2]].end = o; else joints[top].offset = o;
    } else if (w === 'CHANNELS') joints[stack[stack.length - 1]].channels = p.slice(2, 2 + +p[1]);
    else if (w === 'MOTION') { i++; break; }
  }
  if (!joints.length) throw new Error('This BVH file has no skeleton.');
  let frames = 0, ft = 1 / 30;
  for (; i < lines.length; i++) {
    const l = lines[i].trim();
    if (/^frames:/i.test(l)) frames = parseInt(l.split(/\s+/)[1], 10);
    else if (/^frame time:/i.test(l)) { ft = parseFloat(l.split(/\s+/)[2]); i++; break; }
  }
  let nch = 0; for (const j of joints) { j.ch0 = nch; nch += j.channels.length; }
  const vals = new Float32Array(frames * nch); let n = 0;
  for (; i < lines.length && n < vals.length; i++) {
    const l = lines[i].trim(); if (!l) continue;
    for (const v of l.split(/\s+/)) if (n < vals.length) vals[n++] = +v;
  }
  frames = Math.floor(n / Math.max(nch, 1));
  if (!frames) throw new Error('This BVH file has no motion frames.');
  // points: joints, then end sites
  const names = joints.map(j => j.name), parents = joints.map(j => j.parent), endOf = [];
  joints.forEach((j, k) => { if (j.end) { endOf[k] = names.length; names.push(j.name + ' end'); parents.push(k); } });
  const np = names.length, P = new Float32Array(frames * np * 3), Q = new Float32Array(frames * np * 4), rest = new Float32Array(np * 3);
  joints.forEach((j, k) => { for (let a = 0; a < 3; a++) { rest[k * 3 + a] = (j.parent < 0 ? 0 : rest[j.parent * 3 + a]) + j.offset[a]; if (j.end) rest[endOf[k] * 3 + a] = rest[k * 3 + a] + j.end[a]; } });
  const AX = { X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, 1, 0), Z: new THREE.Vector3(0, 0, 1) };
  const q = new THREE.Quaternion(), qa = new THREE.Quaternion(), v = new THREE.Vector3();
  const wq = joints.map(() => new THREE.Quaternion()), wp = joints.map(() => new THREE.Vector3());
  for (let f = 0; f < frames; f++) {
    const base = f * nch;
    for (let k = 0; k < joints.length; k++) {
      const j = joints[k]; q.identity(); let px = 0, py = 0, pz = 0;
      for (let c = 0; c < j.channels.length; c++) {
        const ch = j.channels[c], val = vals[base + j.ch0 + c], ax = ch[0].toUpperCase();
        if (/position/i.test(ch)) { if (ax === 'X') px = val; else if (ax === 'Y') py = val; else pz = val; }
        else if (AX[ax]) { qa.setFromAxisAngle(AX[ax], val * Math.PI / 180); q.multiply(qa); }
      }
      v.set(j.offset[0] + px, j.offset[1] + py, j.offset[2] + pz);
      if (j.parent < 0) { wp[k].copy(v); wq[k].copy(q); }
      else { wp[k].copy(v.applyQuaternion(wq[j.parent])).add(wp[j.parent]); wq[k].copy(wq[j.parent]).multiply(q); }
      wp[k].toArray(P, (f * np + k) * 3); wq[k].toArray(Q, (f * np + k) * 4);
      if (j.end) { v.fromArray(j.end).applyQuaternion(wq[k]).add(wp[k]); v.toArray(P, (f * np + endOf[k]) * 3); wq[k].toArray(Q, (f * np + endOf[k]) * 4); }
    }
  }
  return { fmt: 'BVH', names, parents, frames, ft, P, Q, rest, joints: joints.length, people: 1, members: [names.map((_, i) => i)] };
}

async function parseFBX(b64) {
  const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
  const bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
  const obj = new FBXLoader().parse(u8.buffer, '');
  const clip = obj.animations && obj.animations[0];
  if (!clip) throw new Error('This FBX file has no animation.');
  let nodes = [];
  obj.traverse(o => { if (o.isBone && !(o.parent?.isBone && o.parent.name === o.name && o.position.lengthSq() < 1e-8)) nodes.push(o); });
  if (!nodes.length) { // skeletons exported as plain nodes: use the animated ones
    const tracked = new Set(clip.tracks.map(t => t.name.split('.')[0]));
    obj.traverse(o => { if (tracked.has(o.name) && o !== obj) nodes.push(o); });
  }
  if (!nodes.length) throw new Error('No skeleton found in this FBX file.');
  const idx = new Map(nodes.map((n, k) => [n, k]));
  const parents = nodes.map(n => { let p = n.parent; while (p && !idx.has(p)) p = p.parent; return p ? idx.get(p) : -1; });
  const names = nodes.map(n => n.name || 'joint');
  const holder = new THREE.Group(); holder.add(obj);
  // Bind tracks ourselves: with two performers the file repeats every bone name, and a plain
  // AnimationMixer would drive the first performer twice and leave the second one still.
  const tops = []; obj.traverse(o => { if ((o.isBone || nodes.includes(o)) && !(o.parent && (o.parent.isBone || nodes.includes(o.parent)))) tops.push(o); });
  const seen = {}, binds = [];
  for (const t of clip.tracks) {
    const dot = t.name.lastIndexOf('.'), nodeName = t.name.slice(0, dot), prop = t.name.slice(dot + 1);
    if (!['position', 'quaternion', 'scale'].includes(prop)) continue;
    const k = seen[t.name] = (seen[t.name] ?? -1) + 1;
    const top = tops[Math.min(k, tops.length - 1)] || obj;
    const node = top.name === nodeName ? top : top.getObjectByName(nodeName) || obj.getObjectByName(nodeName);
    if (node) binds.push({ node, prop, interp: t.createInterpolant() });
  }
  const mixer = { setTime(time) { for (const b of binds) { const v = b.interp.evaluate(time); if (b.prop === 'quaternion') b.node.quaternion.fromArray(v); else b.node[b.prop].fromArray(v); } } };
  let frames = 0; for (const t of clip.tracks) frames = Math.max(frames, t.times.length);
  frames = Math.max(2, frames);
  const ft = clip.duration / (frames - 1) || 1 / 30;
  const np = names.length, P = new Float32Array(frames * np * 3), v = new THREE.Vector3();
  for (let f = 0; f < frames; f++) {
    mixer.setTime(Math.min(f * ft, clip.duration - 1e-4)); holder.updateMatrixWorld(true);
    nodes.forEach((n, k) => n.getWorldPosition(v).toArray(P, (f * np + k) * 3));
  }
  let hasMesh = false;
  obj.traverse(o => { if (o.isMesh) { hasMesh = true; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.material = bodyMat; } });
  return { fmt: 'FBX', names, parents, frames, ft, P, joints: np, holder, mixer, clipDur: clip.duration, hasMesh, people: parents.filter(p => p < 0).length };
}

// Several performers in one take: one BVH each, played together as one multi-root skeleton.
function mergeBVH(list) {
  const ms = list.map(parseBVH), frames = Math.min(...ms.map(m => m.frames)), ft = ms[0].ft;
  const names = [], parents = [], tags = 'ABCDEFGH';
  ms.forEach((m, k) => { const o = names.length; m.names.forEach((n, i) => { names.push(tags[k] + ':' + n); parents.push(m.parents[i] < 0 ? -1 : m.parents[i] + o); }); });
  const np = names.length, P = new Float32Array(frames * np * 3), Q = new Float32Array(frames * np * 4), rest = new Float32Array(np * 3), members = [];
  { let o = 0; for (const m of ms) { rest.set(m.rest, o * 3); members.push(m.names.map((_, i) => o + i)); o += m.names.length; } }
  for (let f = 0; f < frames; f++) { let o = 0; for (const m of ms) { const n = m.names.length; P.set(m.P.subarray(f * n * 3, (f + 1) * n * 3), (f * np + o) * 3); Q.set(m.Q.subarray(f * n * 4, (f + 1) * n * 4), (f * np + o) * 4); o += n; } }
  return { fmt: 'BVH', names, parents, frames, ft, P, Q, rest, members, joints: ms.reduce((a, m) => a + m.joints, 0), people: ms.length };
}

// Scale to metres, turn Z-up files to Y-up and put the lowest point on the floor.
function normalise(m) {
  const { P, frames } = m, np = m.names.length, n = np * 3;
  const ext = f => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let k = 0; k < n; k++) { const a = k % 3, x = P[f * n + k]; if (x < lo[a]) lo[a] = x; if (x > hi[a]) hi[a] = x; }
    return hi.map((h, a) => h - lo[a]); };
  const e0 = ext(0);
  const zUp = e0[2] > 1.6 * e0[1] && e0[2] > e0[0];
  const tall = Math.max(...e0); // longest side, so a crouched or lying first frame still reads right
  let scale = tall > 250 ? 0.001 : tall > 25 ? 0.01 : tall > 8 ? 0.0254 : 1;
  // Some FBX exports (seen in some studio mocap files) come out at twice human size: bring them back.
  if (m.fmt === 'FBX') {
    const find = re => m.names.findIndex(n => re.test(roleOf(n).part) && roleOf(n).side === 'L');
    const a = find(/^(upleg|thigh|upperleg)$/), b = find(/^(leg|shin|knee|lowerleg|calf)$/), c = find(/^(foot|ankle)$/);
    const d = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]);
    const leg = a >= 0 && b >= 0 && c >= 0 ? (d(a, b) + d(b, c)) * scale : 0;
    if (leg > 1.3 && leg < 2.6) { scale *= 0.5; m.halved = true; } // leg bones twice human length
  }
  m.units = m.halved ? 'm, halved to human size' : scale === 0.001 ? 'mm' : scale === 0.01 ? 'cm' : scale === 0.0254 ? 'inches' : 'm';
  m.zUp = zUp;
  for (let k = 0; k < P.length; k += 3) {
    let x = P[k], y = P[k + 1], z = P[k + 2];
    if (zUp) { const t = y; y = z; z = -t; }
    P[k] = x * scale; P[k + 1] = y * scale; P[k + 2] = z * scale;
  }
  if (m.rest) for (let k = 0; k < m.rest.length; k += 3) { let x = m.rest[k], y = m.rest[k + 1], z = m.rest[k + 2]; if (zUp) { const t = y; y = z; z = -t; } m.rest[k] = x * scale; m.rest[k + 1] = y * scale; m.rest[k + 2] = z * scale; }
  if (m.Q && zUp) { const c = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), ci = c.clone().invert(), q = new THREE.Quaternion();
    for (let k = 0; k < m.Q.length; k += 4) { q.fromArray(m.Q, k); q.premultiply(c).multiply(ci); q.toArray(m.Q, k); } }
  let minY = 1e9; for (let k = 1; k < P.length; k += 3) if (P[k] < minY) minY = P[k];
  const shift = (minY < -0.03 || minY > 0.12) ? -minY + 0.01 : 0;
  if (shift) for (let k = 1; k < P.length; k += 3) P[k] += shift;
  if (m.holder) { m.holder.scale.setScalar(scale); if (zUp) m.holder.rotation.x = -Math.PI / 2; m.holder.position.y = shift; }
  const e = ext(0); m.height = Math.max(e[1], 0.3);
  m.duration = (frames - 1) * m.ft;
  m.at = (t, out) => {
    const fi = Math.min(Math.max(t / m.ft, 0), frames - 1), f0 = Math.floor(fi), f1 = Math.min(f0 + 1, frames - 1), a = fi - f0;
    const o0 = f0 * n, o1 = f1 * n;
    for (let k = 0; k < n; k++) out[k] = P[o0 + k] + (P[o1 + k] - P[o0 + k]) * a;
    return out;
  };
  if (m.Q) m.atQ = (t, out) => { // rotations at time t, blended between frames
    const fi = Math.min(Math.max(t / m.ft, 0), frames - 1), f0 = Math.floor(fi), f1 = Math.min(f0 + 1, frames - 1), a = fi - f0, Q = m.Q, q0 = f0 * np * 4, q1 = f1 * np * 4;
    for (let j = 0; j < np; j++) { let x = Q[q0 + j * 4], y = Q[q0 + j * 4 + 1], z = Q[q0 + j * 4 + 2], w = Q[q0 + j * 4 + 3], bx = Q[q1 + j * 4], by = Q[q1 + j * 4 + 1], bz = Q[q1 + j * 4 + 2], bw = Q[q1 + j * 4 + 3];
      if (x * bx + y * by + z * bz + w * bw < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; }
      x += (bx - x) * a; y += (by - y) * a; z += (bz - z) * a; w += (bw - w) * a; const l = Math.hypot(x, y, z, w) || 1;
      out[j * 4] = x / l; out[j * 4 + 1] = y / l; out[j * 4 + 2] = z / l; out[j * 4 + 3] = w / l; }
    return out;
  };
  return m;
}

// ---------------------------------------------------------------- joint roles (any naming)
function roleOf(name) {
  let b = String(name).replace(/ end$/, '');
  b = b.split(/[:|]/).pop().replace(/_end$/i, ''); b = b.includes('_') ? b.split('_').pop() || b : b;
  b = b.replace(/^(mixamorig\d*|bip\d*|skeleton\d*|character\d*|cc_base)/i, '') || b;
  let side = '', part = b;
  const m = b.match(/^(.*?)(left|right)(.*)$/i) || b.match(/^()([lr])([A-Z].*)$/) || b.match(/^()([LR])([a-z].*)$/);
  if (m) { side = m[2][0].toUpperCase(); part = m[3] || m[1]; }
  return { side, part: part.toLowerCase() };
}
const KIND = [
  [/thumb|index|middle|mid\d|ring|pinky|finger|little/, 'finger'], [/eye|jaw|nose|^ears?$/, 'face'], [/forearm|lowerarm|farm|elbow/, 'forearm'],
  [/upperarm|uparm|uarm|shldr|^arm$/, 'upperarm'], [/hand|wrist|palm/, 'hand'], [/head/, 'head'], [/neck/, 'neck'],
  [/shoulder|clavicle|collar/, 'clavicle'], [/upleg|thigh|upperleg|buttock/, 'thigh'], [/toe/, 'toe'], [/foot|ankle/, 'foot'],
  [/leg|shin|calf|knee/, 'shank'], [/spine|chest|abdomen|torso|back|^ab$|hip|pelvis|root|waist/, 'trunk'],
];
const kindOf = name => { const { part } = roleOf(name); for (const [re, k] of KIND) if (re.test(part)) return k; return ''; };
const RADIUS = { finger: .009, forearm: .038, upperarm: .046, hand: .03, neck: .045, clavicle: .042, thigh: .066, toe: .03, foot: .04, shank: .05, trunk: .088 };
const MASS = { trunk: .497, head: .081, neck: 0, upperarm: .028, forearm: .016, hand: .006, finger: 0, clavicle: 0, thigh: .1, shank: .0465, foot: .0145, toe: 0 };

// ---------------------------------------------------------------- 3D scene
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.03, 200);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.target.set(0, 0.9, 0); camera.position.set(1.8, 1.5, 3.4);
const hemi = new THREE.HemisphereLight('#c3d7f2', '#04142a', 0.85); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffffff', 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 25 }); key.shadow.bias = -0.0004;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#fe6601', 0.7); rim.position.set(-3, 2.5, -4); scene.add(rim);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#082142', roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(30, 60, '#255699', '#0f3260'); grid.position.y = 0.002;
grid.material.transparent = true; grid.material.opacity = .55; scene.add(grid);
const yogaMat = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.006, 1.83), new THREE.MeshStandardMaterial({ color: '#1b4d86', roughness: .9 }));
yogaMat.position.y = 0.003; yogaMat.receiveShadow = true; scene.add(yogaMat);
const gridLight = new THREE.GridHelper(30, 60, '#b9c4d3', '#d9e0ea'); gridLight.position.y = 0.002; scene.add(gridLight);
const BG = { studio: '#04142a', light: '#eef1f5', green: '#00b140', black: '#000000', white: '#ffffff' };

const figure = new THREE.Group(), skel = new THREE.Group(), extras = new THREE.Group(), clay = new THREE.Group();
scene.add(figure, skel, extras, clay);
const LITE = !!window.matchMedia?.('(pointer: coarse)').matches; // phones and tablets build a lighter clay body
const bodyMat = new THREE.MeshStandardMaterial({ color: '#c9d6e8', roughness: .55, metalness: .05, side: THREE.DoubleSide });
const stickMat = new THREE.MeshBasicMaterial({ color: '#eef3fa', depthTest: false, transparent: true, opacity: .9 });
const dotMat = new THREE.MeshBasicMaterial({ color: '#fe6601', depthTest: false });
const UP = new THREE.Vector3(0, 1, 0), va = new THREE.Vector3(), vb = new THREE.Vector3(), vd = new THREE.Vector3();
let cur = null, pts = null, segs = [], dots = [], rootPrev = null, bodies = [], rawP = null, rawQ = null;

function clearGroup(g) { while (g.children.length) { const c = g.children.pop(); c.traverse(o => { o.geometry?.dispose?.(); }); } }
function buildRig(m) {
  clearGroup(figure); clearGroup(skel); clearGroup(extras);
  pts = new Float32Array(m.names.length * 3); m.at(0, pts);
  const s = Math.min(Math.max(m.height / 1.75, 0.4), 1.4);
  const kids = m.names.map(() => 0); m.parents.forEach(p => { if (p >= 0) kids[p]++; });
  segs = []; dots = []; const headDone = new Set();
  const helper = i => i >= 0 && /^(root|reference|ref|world|armature)$/.test(roleOf(m.names[i]).part) && m.parents[i] < 0;
  m.parents.forEach((p, i) => {
    if (p < 0 || helper(p)) return; // no limb from a scene root or reference bone to the hips
    va.fromArray(pts, p * 3); vb.fromArray(pts, i * 3); const len = va.distanceTo(vb);
    if (len < 1e-4 * s) return;
    const k = kindOf(m.names[p]);
    let mesh;
    if (k === 'head' && headDone.has(p)) mesh = null;
    else if (k === 'head') (headDone.add(p), mesh = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.1 * s, Math.min(len * 0.55, 0.13 * s)), 20, 14), bodyMat));
    else if (k === 'face') mesh = null;
    else { const r = RADIUS[k] ? RADIUS[k] * s : Math.min(Math.max(len * 0.15, 0.01 * s), 0.06 * s);
      mesh = new THREE.Mesh(new THREE.CapsuleGeometry(Math.min(r, len * 0.9), len, 4, 12), bodyMat); }
    if (mesh) { mesh.castShadow = true; figure.add(mesh); }
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0065 * s, 0.0065 * s, 1, 6), stickMat); stick.renderOrder = 10; skel.add(stick);
    segs.push({ a: p, b: i, mesh: mesh || new THREE.Object3D(), stick, kind: k });
  });
  m.names.forEach((nm, i) => { // heads with nothing after them
    if (kindOf(nm) === 'head' && !kids[i] && kindOf(m.names[m.parents[i]] || '') !== 'head') { const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 20, 14), bodyMat); mesh.castShadow = true; figure.add(mesh); segs.push({ a: i, b: i, mesh, kind: 'head', solo: true }); }
    const d = new THREE.Mesh(new THREE.SphereGeometry((/ end$/.test(nm) ? 0.011 : 0.017) * s, 10, 8), dotMat); d.renderOrder = 11; d.visible = !helper(i); skel.add(d); dots.push(d);
  });
  if (m.holder) scene.add(m.holder);
  buildClay(m);
  buildExtras(m, s);
}
// Clay body: made from the take's own skeleton (body.js), only for BVH takes, which carry joint rotations.
function buildClay(m) {
  clearGroup(clay); bodies = [];
  if (!m.Q || !m.rest || !m.members || S.figure !== 'clay') return; // built only when someone picks the clay body
  if (!m.bodies) { const kinds = m.names.map(kindOf); m.bodies = m.members.map(mem => buildBody(m.rest, m.names, m.parents, kinds, mem, { h: LITE ? .015 : .012 })); }
  rawP = new Float32Array(m.names.length * 3); rawQ = new Float32Array(m.names.length * 4);
  for (const b of m.bodies) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.position), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.normal), 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(b.index, 1));
    const mesh = new THREE.Mesh(g, bodyMat); mesh.castShadow = true; mesh.frustumCulled = false; clay.add(mesh); bodies.push({ b, mesh });
  }
}
function poseClay() {
  if (!bodies.length || !clay.visible) return;
  cur.at(S.t, rawP); cur.atQ(S.t, rawQ);
  let dx = 0, dz = 0, cx = 0;
  if (S.inplace || S.mirror) { const ri = Math.max(0, cur.parents.indexOf(-1)); if (!r0) { r0 = tmp(); cur.at(0, r0); }
    if (S.inplace) { dx = rawP[ri * 3] - r0[ri * 3]; dz = rawP[ri * 3 + 2] - r0[ri * 3 + 2]; } cx = r0[ri * 3]; }
  for (const { b, mesh } of bodies) {
    const pa = mesh.geometry.attributes.position, na = mesh.geometry.attributes.normal, P = pa.array, N = na.array;
    skin(b, cur.rest, rawP, rawQ, P, N);
    if (dx || dz || S.mirror) for (let k = 0; k < P.length; k += 3) { P[k] -= dx; P[k + 2] -= dz; if (S.mirror) { P[k] = 2 * cx - P[k]; N[k] = -N[k]; } }
    pa.needsUpdate = true; na.needsUpdate = true;
  }
}
function poseRig() {
  for (const g of segs) {
    va.fromArray(pts, g.a * 3); vb.fromArray(pts, g.b * 3);
    if (g.solo) { g.mesh.position.copy(va); g.mesh.position.y += 0.06; continue; }
    vd.subVectors(vb, va); const L = vd.length();
    g.mesh.position.addVectors(va, vb).multiplyScalar(.5);
    if (L > 1e-6) { vd.divideScalar(L); g.mesh.quaternion.setFromUnitVectors(UP, vd); }
    if (g.stick) { g.stick.position.copy(g.mesh.position); g.stick.quaternion.copy(g.mesh.quaternion); g.stick.scale.y = L; }
  }
  dots.forEach((d, i) => d.position.fromArray(pts, i * 3));
}

// ---------------------------------------------------------------- showcase layers: trails, ghosts, centre of mass, contacts
let trailLines = [], ghostLines = null, comDot, comDisc, comLine, contactRings = [], footIdx = [], trailIdx = [];
function buildExtras(m, s) {
  const pick = re => m.names.map((n, i) => [n, i]).filter(([n]) => re.test(roleOf(n).part) && !/ end$/.test(n) && roleOf(n).side).map(([, i]) => i);
  const head = m.names.findIndex(n => kindOf(n) === 'head');
  trailIdx = [...pick(/^(hand|wrist)$/), ...pick(/^(foot|ankle)$/), ...(head >= 0 ? [head] : [])].slice(0, 6);
  const TC = ['#fe6601', '#ffb27f', '#4fb3e8', '#9fd3ff', '#eef3fa', '#c9d6e8'];
  trailLines = trailIdx.map((_, k) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(240 * 3), 3));
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: TC[k], transparent: true, opacity: .85 })); l.frustumCulled = false; extras.add(l); return l;
  });
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * segs.length * 6), 3));
  ghostLines = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: '#9fb6d3', transparent: true, opacity: .35 })); ghostLines.frustumCulled = false; extras.add(ghostLines);
  comDot = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 16, 12), new THREE.MeshBasicMaterial({ color: '#fe6601', depthTest: false })); comDot.renderOrder = 12;
  comDisc = new THREE.Mesh(new THREE.RingGeometry(0.035 * s, 0.06 * s, 32), new THREE.MeshBasicMaterial({ color: '#fe6601', side: THREE.DoubleSide })); comDisc.rotation.x = -Math.PI / 2;
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  comLine = new THREE.Line(lg, new THREE.LineDashedMaterial({ color: '#fe6601', dashSize: .03, gapSize: .02 })); comLine.frustumCulled = false;
  extras.add(comDot, comDisc, comLine);
  footIdx = m.names.map((n, i) => i).filter(i => /^(foot|ankle|toe|toebase)$/.test(roleOf(m.names[i]).part) || (/ end$/.test(m.names[i]) && /toe/.test(roleOf(m.names[i]).part)));
  contactRings = footIdx.map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.03 * s, 0.045 * s, 24), new THREE.MeshBasicMaterial({ color: '#4fb3e8', side: THREE.DoubleSide, transparent: true, opacity: .9 })); r.rotation.x = -Math.PI / 2; extras.add(r); return r; });
}
const tmp = () => new Float32Array(cur.names.length * 3);
// Pose at time t with the view options applied: move in place and mirror.
let r0 = null;
function sample(t, out) {
  cur.at(t, out);
  if (S.inplace || S.mirror) {
    const ri = Math.max(0, cur.parents.indexOf(-1));
    if (!r0) { r0 = tmp(); cur.at(0, r0); }
    const dx = S.inplace ? out[ri * 3] - r0[ri * 3] : 0, dz = S.inplace ? out[ri * 3 + 2] - r0[ri * 3 + 2] : 0;
    const cx = r0[ri * 3];
    for (let k = 0; k < out.length; k += 3) { out[k] -= dx; out[k + 2] -= dz; if (S.mirror) out[k] = 2 * cx - out[k]; }
  }
  return out;
}
let tbuf = null;
function updateExtras() {
  extras.visible = true;
  trailLines.forEach(l => (l.visible = S.trails));
  if (S.trails) {
    const N = 240, span = Math.min(2, cur.duration);
    tbuf ||= tmp();
    const arrs = trailLines.map(l => l.geometry.attributes.position.array);
    for (let k = 0; k < N; k++) {
      const t = Math.max(0, S.t - span + span * k / (N - 1)); sample(t, tbuf);
      trailIdx.forEach((pi, j) => { arrs[j][k * 3] = tbuf[pi * 3]; arrs[j][k * 3 + 1] = tbuf[pi * 3 + 1]; arrs[j][k * 3 + 2] = tbuf[pi * 3 + 2]; });
    }
    trailLines.forEach(l => (l.geometry.attributes.position.needsUpdate = true));
  }
  ghostLines.visible = S.ghosts;
  if (S.ghosts && ghostLines.userData.key !== ghostKey()) {
    const [lo, hi] = range(), arr = ghostLines.geometry.attributes.position.array; let w = 0;
    tbuf ||= tmp();
    for (let g = 0; g < 10; g++) {
      sample(lo + (hi - lo) * g / 9, tbuf);
      for (const s of segs) { if (s.solo) continue; for (const pi of [s.a, s.b]) { arr[w++] = tbuf[pi * 3]; arr[w++] = tbuf[pi * 3 + 1]; arr[w++] = tbuf[pi * 3 + 2]; } }
    }
    ghostLines.geometry.setDrawRange(0, w / 3); ghostLines.geometry.attributes.position.needsUpdate = true; ghostLines.userData.key = ghostKey();
  }
  for (const o of [comDot, comDisc, comLine]) o.visible = S.com;
  contactRings.forEach(r => (r.visible = false));
  if (S.com) {
    const c = centreOfMass(pts); comDot.position.copy(c); comDisc.position.set(c.x, 0.004, c.z);
    const a = comLine.geometry.attributes.position.array; c.toArray(a, 0); a[3] = c.x; a[4] = 0.004; a[5] = c.z;
    comLine.geometry.attributes.position.needsUpdate = true; comLine.computeLineDistances();
    tbuf ||= tmp(); sample(Math.max(0, S.t - 1 / 30), tbuf);
    const lim = 0.06 * cur.height / 1.75 + 0.03;
    footIdx.forEach((pi, k) => {
      const y = pts[pi * 3 + 1], dx = pts[pi * 3] - tbuf[pi * 3], dz = pts[pi * 3 + 2] - tbuf[pi * 3 + 2];
      const on = y < lim && Math.hypot(dx, dz) * 30 < 0.25;
      contactRings[k].visible = on; contactRings[k].position.set(pts[pi * 3], 0.005, pts[pi * 3 + 2]);
    });
  }
}
const ghostKey = () => [S.take?.take_id, S.src, S.loop, S.segi, S.a, S.b, S.inplace, S.mirror].join('|');
function centreOfMass(p) {
  const c = new THREE.Vector3(); let w = 0;
  for (const s of segs) { const m = MASS[s.kind] ?? 0.01; if (!m) continue;
    va.fromArray(p, s.a * 3); vb.fromArray(p, s.b * 3); c.addScaledVector(va.add(vb).multiplyScalar(.5), m); w += m; }
  return w ? c.divideScalar(w) : c.fromArray(p, 0);
}

// ---------------------------------------------------------------- joint-angle chart
let angleDefs = [], angleData = null;
function findJoint(re, side) { return cur.names.findIndex(n => { const r = roleOf(n); return re.test(r.part) && r.side === side && !/ end$/.test(n); }); }
function firstChild(i) { return cur.parents.findIndex(p => p === i); }
function buildAngles() {
  const neck = cur.names.findIndex(n => kindOf(n) === 'neck'), root = cur.parents.indexOf(-1);
  const top = neck >= 0 ? neck : cur.names.findIndex(n => kindOf(n) === 'head');
  angleDefs = [];
  for (const side of ['L', 'R']) {
    const hip = findJoint(/^(upleg|thigh|upperleg)$/, side), knee = findJoint(/^(leg|shin|knee|lowerleg|calf)$/, side), ank = findJoint(/^(foot|ankle)$/, side);
    const sh = findJoint(/^(arm|shldr|uarm|upperarm)$/, side), el = findJoint(/^(forearm|farm|lowerarm|elbow)$/, side), wr = findJoint(/^(hand|wrist)$/, side);
    const nm = side === 'L' ? 'left' : 'right';
    if (hip >= 0 && knee >= 0 && ank >= 0) angleDefs.push({ id: 'knee' + side, label: `Knee, ${nm}`, f: p => 180 - ang(p, hip, knee, ank) });
    if (hip >= 0 && knee >= 0 && top >= 0 && root >= 0) angleDefs.push({ id: 'hip' + side, label: `Hip flexion, ${nm}`, f: p => dirAng(p, top, root, hip, knee) });
    if (sh >= 0 && el >= 0 && wr >= 0) angleDefs.push({ id: 'elbow' + side, label: `Elbow, ${nm}`, f: p => 180 - ang(p, sh, el, wr) });
    if (sh >= 0 && el >= 0 && top >= 0 && root >= 0) angleDefs.push({ id: 'arm' + side, label: `Arm raise, ${nm}`, f: p => dirAng(p, top, root, sh, el) });
  }
  const N = Math.min(cur.frames, 600), buf = tmp();
  angleData = angleDefs.map(() => new Float32Array(N));
  for (let k = 0; k < N; k++) { cur.at(cur.duration * k / (N - 1 || 1), buf); angleDefs.forEach((d, j) => (angleData[j][k] = d.f(buf))); }
  $('chartKeys').innerHTML = angleDefs.length ? angleDefs.map((d, j) => `<label><input type="checkbox" data-a="${d.id}" ${S.chart.includes(d.id) ? 'checked' : ''}><i style="background:${COLS[j % COLS.length]}"></i>${esc(d.label)} <b id="av-${d.id}"></b></label>`).join('')
    : '<span class="k">No knee, hip, elbow or shoulder joints were recognised in this skeleton.</span>';
  drawChart();
}
const COLS = ['#fe6601', '#ffb27f', '#4fb3e8', '#9fd3ff', '#e9d36b', '#f2a3c4', '#8fe0b0', '#c9d6e8'];
function ang(p, a, b, c) { va.set(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); vb.set(p[c * 3] - p[b * 3], p[c * 3 + 1] - p[b * 3 + 1], p[c * 3 + 2] - p[b * 3 + 2]); return va.angleTo(vb) * 180 / Math.PI; }
function dirAng(p, a0, a1, b0, b1) { va.set(p[a1 * 3] - p[a0 * 3], p[a1 * 3 + 1] - p[a0 * 3 + 1], p[a1 * 3 + 2] - p[a0 * 3 + 2]); vb.set(p[b1 * 3] - p[b0 * 3], p[b1 * 3 + 1] - p[b0 * 3 + 1], p[b1 * 3 + 2] - p[b0 * 3 + 2]); return va.angleTo(vb) * 180 / Math.PI; }
function drawChart() {
  const cv = $('chart'), w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
  if (!w || !h) return;
  cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
  if (!cur || !angleData) return;
  const L = 34, R = 6, T = 6, B = 18, pw = w - L - R, ph = h - T - B, x = t => L + pw * t / (cur.duration || 1), y = v => T + ph * (1 - v / 180);
  g.font = '11px JetBrains Mono, monospace'; g.fillStyle = '#93a8c4'; g.strokeStyle = 'rgba(160,190,230,.16)';
  for (const v of [0, 45, 90, 135, 180]) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(w - R, y(v)); g.stroke(); g.fillText(v + '°', 2, y(v) + 4); }
  const segsL = cur.take?.labels?.segments || [];
  for (const s of segsL) { g.fillStyle = 'rgba(11,87,162,.18)'; g.fillRect(x(s.start_s), T, x(s.end_s) - x(s.start_s), ph); g.fillStyle = '#93a8c4'; g.fillText(pretty(s.label), x(s.start_s) + 3, h - 5); }
  angleDefs.forEach((d, j) => {
    if (!S.chart.includes(d.id)) return; const a = angleData[j], N = a.length;
    g.strokeStyle = COLS[j % COLS.length]; g.lineWidth = 1.6; g.beginPath();
    for (let k = 0; k < N; k++) { const px = L + pw * k / (N - 1 || 1), py = y(Math.max(0, Math.min(180, a[k]))); k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
  });
  g.strokeStyle = '#eef3fa'; g.lineWidth = 1; g.beginPath(); g.moveTo(x(S.t), T); g.lineTo(x(S.t), T + ph); g.stroke();
}
function chartValues() { angleDefs.forEach(d => { const el = $('av-' + d.id); if (el) el.textContent = Math.round(d.f(pts)) + '°'; }); }

// ---------------------------------------------------------------- camera, lights, background
function rootXZ(p) {
  let rs = cur.names.map((n, i) => /^(hips?|pelvis)$/.test(roleOf(n).part) ? i : -1).filter(i => i >= 0);
  rs = rs.filter(i => !rs.includes(cur.parents[i])); // outermost hip node per performer
  if (!rs.length) rs = [Math.max(0, cur.parents.indexOf(-1))];
  let x = 0, z = 0; for (const r of rs) { x += p[r * 3]; z += p[r * 3 + 2]; } return [x / rs.length, z / rs.length];
}
function setView(v) {
  if (!cur) return;
  const [x, z] = rootXZ(pts), h = cur.height, d = h * 1.75 + 1.1, t = new THREE.Vector3(x, h * 0.5, z);
  const dir = { front: [0, .18, 1], side: [1, .15, 0], back: [0, .18, -1], top: [0, 1, .02], q: [.62, .3, .8] }[v] || [.62, .3, .8];
  controls.target.copy(t); camera.position.set(x + dir[0] * d, h * 0.5 + dir[1] * d, z + dir[2] * d); controls.update();
  rootPrev = [x, z];
}
function setLight() {
  const a = S.la * Math.PI / 180, t = controls.target;
  key.intensity = S.li; hemi.intensity = S.fi; rim.intensity = S.ri; key.position.set(t.x + Math.sin(a) * 4, 5.5, t.z + Math.cos(a) * 4); key.target.position.set(t.x, 0, t.z);
}
function setStyle() {
  const sil = S.style === 'silhouette';
  bodyMat.wireframe = S.style === 'wire';
  bodyMat.color.set(sil ? (S.bg === 'black' || S.bg === 'studio' ? '#ffffff' : '#000000') : S.figure === 'clay' ? '#c4beb6' : (S.bg === 'light' ? '#f4f6f9' : '#c9d6e8'));
  bodyMat.emissive.set(sil ? bodyMat.color : '#000000');
  bodyMat.roughness = sil ? 1 : .55;
  bodyMat.opacity = S.op; bodyMat.transparent = S.op < 1; bodyMat.depthWrite = S.op >= 1; bodyMat.needsUpdate = true;
}
function setBg() {
  scene.background = new THREE.Color(BG[S.bg] || BG.studio);
  const studio = S.bg === 'studio' || S.bg === 'light', light = S.bg === 'light';
  ground.visible = studio; ground.material.color.set(light ? '#e6ebf1' : '#082142');
  grid.visible = studio && !light && S.grid; gridLight.visible = light && S.grid;
  yogaMat.visible = studio && /mat/i.test(String(S.take?.props || ''));
  scene.fog = studio ? new THREE.Fog(BG[S.bg], 9, 26) : null;
  $('gridBtn').setAttribute('aria-pressed', S.grid);
  setStyle();
}
new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); drawChart(); }).observe(stage);
new ResizeObserver(drawChart).observe($('chart'));

// ---------------------------------------------------------------- loading
const loaded = {};
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.appendChild(s); });
function msg(title, text) { $('msg').hidden = !title; if (title) $('msg').innerHTML = `<div><b>${esc(title)}</b>${text ? `<p>${esc(text)}</p>` : ''}</div>`; }
let token = 0;
async function loadTake(take, srcId, keepView) {
  const my = ++token, src = take.sources.find(s => s.id === srcId) || take.sources[0];
  if (!src) { msg('No motion file yet', 'This take has a row in motions.csv but no motion file in the folder.'); return; }
  msg('Loading the motion…', `${src.label}, ${(src.bytes / 1e6).toFixed(1)} MB`);
  const was = playing; setPlay(false);
  try {
    if (!(src.key in MOTION)) await loadScript('motions/' + encodeURIComponent(src.key) + '.js');
    if (my !== token) return;
    let m = loaded[src.key];
    if (!m) { const raw = MOTION[src.key]; m = normalise(src.format === 'fbx' ? await parseFBX(raw) : Array.isArray(raw) ? mergeBVH(raw) : parseBVH(raw)); loaded[src.key] = m; }
    if (my !== token) return;
    if (cur?.holder && cur !== m) scene.remove(cur.holder);
    m.take = take; cur = m; S.take = take; S.src = src.id; tbuf = null; r0 = null;
    buildRig(m);
    S.t = Math.min(S.t, m.duration); if (!keepView) { S.t = 0; S.loop = 'take'; S.a = S.b = null; }
    $('scrub').max = m.duration.toFixed(3);
    fillLoop(); renderBands(); buildAngles(); setBg();
    $('meshL').hidden = !m.hasMesh; $('tag').hidden = !yes(take.is_synthetic);
    if (!keepView) setView('q'); setLight();
    renderInfo(); msg(null); sync();
    setPlay(keepView ? was : true);
  } catch (e) { if (my === token) msg('This motion could not be shown', e.message); }
}
function selectMotion(id, opts = {}) {
  const r = rows.find(x => x.motion_id === id) || rows[0]; if (!r) return;
  S.sel = r.motion_id; renderList();
  if (location.hash.slice(1) !== r.motion_id.toLowerCase()) history.replaceState(null, '', '#' + r.motion_id.toLowerCase());
  const tk = takesBy[r.motion_id];
  if (!tk) {
    token++; cur = null; clearGroup(figure); clearGroup(skel); clearGroup(extras); setPlay(false); $('tag').hidden = true; $('sub').innerHTML = ''; $('hud').innerHTML = '';
    msg(`${r.name_en} is not captured yet`, yes(r.in_pilot) ? 'It is in the pilot set, so it is one of the first motions to be recorded.' : 'It is planned for a later session.');
    renderInfo(); renderBands(); drawChart(); sync(); $('chartKeys').innerHTML = ''; return;
  }
  const take = tk.find(t => t.take_id === opts.take) || tk[0];
  loadTake(take, opts.src || take.sources[0]?.id, !!opts.keep);
}

// ---------------------------------------------------------------- details panel
function renderInfo() {
  const r = rows.find(x => x.motion_id === S.sel); if (!r) { $('info').innerHTML = ''; return; }
  const tk = takesBy[r.motion_id] || [], t = cur && S.take && S.take.motion_id === r.motion_id ? S.take : null;
  const per = t?.performer, lab = t?.labels;
  const fact = (k, v) => v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : '';
  let h = `<div><h2>${esc(r.name_en)}</h2>${r.name_sanskrit ? `<div class="sk">${esc(r.name_sanskrit)}</div>` : ''}</div>`;
  if (t && String(t.is_synthetic).toLowerCase() === 'false') h += `<p class="keys">Recorded at the MI-RA Lab studio.</p>`;
  if (t && yes(t.is_synthetic)) h += `<p class="note">Synthetic sample, made by a script to show the delivery format. Not motion capture${per ? `; performer ${esc(t.performer_id)} is fictional` : ''}.</p>`;
  if (t && t.unlisted) h += `<p class="note">This file has no row in motions.csv yet, so its details are missing.</p>`;
  if (tk.length > 1) h += `<label class="f">Take<select id="takeSel">${tk.map(x => `<option value="${esc(x.take_id)}" ${x === t ? 'selected' : ''}>${esc(x.take_id)}</option>`).join('')}</select></label>`;
  if (t && t.sources.length > 1) h += `<label class="f">File<select id="srcSel">${t.sources.map(s => `<option value="${esc(s.id)}" ${s.id === S.src ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select></label>`;
  h += `<dl>${fact('Motion ID', r.motion_id)}${fact('Type', pretty(r.type))}${fact('Group', r.family_or_group)}`;
  if (t) {
    h += fact('Take', t.take_id) + fact('Side', t.side) + fact('Duration', cur.duration.toFixed(2) + ' s') +
      fact('Frames', `${cur.frames} at ${Math.round(1 / cur.ft)} fps`) + fact('Skeleton', `${t.skeleton ? t.skeleton + ', ' : ''}${cur.joints} joints (${cur.fmt})`) + (cur.people > 1 ? fact('Performers', cur.people + ' in this take') : '') +
      fact('Units', cur.units + (cur.zUp ? ', Z up' : ', Y up') + (cur.units !== 'm' ? ', shown in metres' : '')) +
      fact('Note', t.notes) + fact('Reps', t.rep_count) + fact('Level', pretty(t.difficulty)) + fact('Props', t.props) + fact('Form', pretty(t.form));
    if (per) h += fact('Performer', [t.performer_id, per.sex, per.age_band, per.height_cm && per.height_cm + ' cm', per.weight_kg && per.weight_kg + ' kg'].filter(Boolean).join(', ')) + fact('Skill', per.skill_level);
  } else h += fact('Sides', r.sides) + fact('Prop', r.prop) + fact('In the pilot', r.in_pilot) + fact('Takes planned', r.takes_per_side_planned && r.takes_per_side_planned + ' per side');
  h += '</dl>';
  if (lab?.segments?.length) {
    h += '<div class="segs"><h3>Labelled phases</h3>' + flatSegs().map((s, i) => `<div class="seg"><span>${esc(s.name)} <span class="k">${s.start_s.toFixed(2)}–${s.end_s.toFixed(2)} s</span></span><button class="btn" data-go="${i}">Go</button><button class="btn" data-lp="${i}" aria-pressed="${S.loop === 'seg' && S.segi === i}">Loop</button></div>`).join('') + '</div>';
  }
  if (lab?.descriptions) h += '<div class="desc"><h3>Text descriptions</h3>' + Object.entries(lab.descriptions).map(([k, v]) => `<p><b>${esc(pretty(k))}.</b> ${esc(v)}</p>`).join('') + '</div>';
  if (lab?.reviewed_by) h += `<p class="keys">Label review: ${esc(lab.reviewed_by)}</p>`;
  if (t) {
    const files = t.sources.map(s => s.file).concat(['file_fbx', 'file_c3d', 'file_video_views', 'file_preview'].map(k => t[k]).filter(v => v && !t.sources.some(s => s.file === v)));
    h += '<div><h3>In the delivery</h3><ul class="files">' + files.map(f => `<li>${esc(f)}</li>`).join('') + '</ul></div>';
  }
  if (!tk.length) h += `<p class="keys">Not captured yet. When its files and a motions.csv row are added to a sample folder, it plays here with no code change.</p>`;
  $('info').innerHTML = h;
}
function flatSegs() {
  const out = []; for (const s of S.take?.labels?.segments || []) { out.push({ ...s, name: pretty(s.label) }); for (const u of s.sub || []) out.push({ ...u, name: pretty(s.label) + ' · ' + String(u.label).replace(/_/g, ' ') }); } return out;
}

// ---------------------------------------------------------------- timeline, loop, subtitles
function renderBands() {
  const b = $('bands'); b.querySelectorAll('.br').forEach(x => x.remove());
  if (!cur) return;
  const top = S.take?.labels?.segments || [], dur = cur.duration || 1, fs = flatSegs();
  const band = (s, i) => `<button class="band" data-bi="${i}" title="${esc(s.name)}: click to go, double-click to loop" style="left:${s.start_s / dur * 100}%;width:${(Math.min(s.end_s, dur) - s.start_s) / dur * 100}%"><span>${esc(s.name)}</span></button>`;
  const rowTop = fs.map((s, i) => [s, i]).filter(([s]) => !s.name.includes(' · ')), rowSub = fs.map((s, i) => [s, i]).filter(([s]) => s.name.includes(' · '));
  if (!top.length) { b.insertAdjacentHTML('afterbegin', '<div class="br"><span class="k" style="font-size:12.5px;color:var(--mute)">No labelled phases for this take.</span></div>'); return; }
  b.insertAdjacentHTML('afterbegin', `<div class="br">${rowTop.map(([s, i]) => band(s, i)).join('')}</div>` + (rowSub.length ? `<div class="br sub">${rowSub.map(([s, i]) => band({ ...s, name: s.name.split(' · ')[1] }, i)).join('')}</div>` : ''));
  markBands();
}
function markBands() { document.querySelectorAll('.band').forEach(x => x.setAttribute('aria-pressed', S.loop === 'seg' && +x.dataset.bi === S.segi)); }
function fillLoop() {
  const fs = flatSegs();
  $('loop').innerHTML = '<option value="take">Loop the take</option><option value="off">Play once</option><option value="ab">Loop A to B</option>' +
    fs.map((s, i) => `<option value="seg:${i}">Loop ${esc(s.name)}</option>`).join('');
  $('loop').value = S.loop === 'seg' ? 'seg:' + S.segi : S.loop;
}
function range() {
  const end = cur ? cur.duration : 0, fs = flatSegs();
  if (S.loop === 'seg' && fs[S.segi]) return [fs[S.segi].start_s, Math.min(fs[S.segi].end_s, end), true];
  if (S.loop === 'ab' && S.a != null && S.b != null && S.b > S.a) return [S.a, S.b, true];
  return [0, end, S.loop !== 'off'];
}
function setLoop(v) {
  if (v.startsWith('seg:')) { S.loop = 'seg'; S.segi = +v.slice(4); const s = flatSegs()[S.segi]; if (s) S.t = s.start_s; }
  else { S.loop = v; S.segi = -1; }
  fillLoop(); markBands(); renderInfo(); drawAB(); sync();
}
function drawAB() {
  const el = $('ab'); if (!cur || S.loop !== 'ab' || S.a == null || S.b == null || S.b <= S.a) { el.hidden = true; return; }
  el.hidden = false; el.style.left = S.a / cur.duration * 100 + '%'; el.style.width = (S.b - S.a) / cur.duration * 100 + '%';
}
function subtitle() {
  const el = $('sub'); if (!S.subs || !S.take?.labels?.segments) { el.innerHTML = ''; return; }
  const top = S.take.labels.segments.find(s => S.t >= s.start_s && S.t < s.end_s);
  const sub = top?.sub?.find(s => S.t >= s.start_s && S.t < s.end_s);
  const shortTxt = S.take.labels.descriptions?.short;
  el.innerHTML = top ? `<div class="box"><span class="t">Labelled phase</span><div class="a">${esc(pretty(top.label))}${sub ? ' · ' + esc(String(sub.label).replace(/_/g, ' ')) : ''}</div>${shortTxt ? `<div class="b">${esc(shortTxt)}</div>` : ''}</div>` : '';
}
function sync() {
  if (!cur) { $('time').textContent = '0.00 / 0.00 s'; return; }
  $('scrub').value = S.t.toFixed(3);
  $('time').textContent = `${S.t.toFixed(2)} / ${cur.duration.toFixed(2)} s`;
  $('head').style.left = S.t / (cur.duration || 1) * 100 + '%';
}

// ---------------------------------------------------------------- playback
let playing = false;
const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>', ICON_PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
function setPlay(p) { playing = p && !!cur; $('play').innerHTML = playing ? ICON_PAUSE : ICON_PLAY; $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
function step(d) { if (!cur) return; setPlay(false); S.t = Math.min(Math.max(S.t + d, 0), cur.duration); sync(); }
function advance(d) {
  const [lo, hi, lp] = range(); let t = S.t + d;
  if (t >= hi) { if (lp) t = lo + ((t - hi) % Math.max(hi - lo, 1e-3)); else { t = hi; setPlay(false); } }
  if (lp && t < lo) t = lo;
  S.t = t; sync();
}
let last = performance.now(), frameN = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min((now - last) / 1000, 0.1); last = now;
  if (cur) {
    if (playing) advance(dt * S.spd);
    sample(S.t, pts); poseRig();
    if (cur.holder) { cur.holder.visible = S.mesh && cur.hasMesh && !S.mirror && !S.inplace; if (cur.holder.visible) cur.mixer.setTime(Math.min(S.t, cur.clipDur - 1e-4)); }
    const fbxOn = !!(cur.holder && cur.holder.visible), clayOn = S.figure === 'clay' && bodies.length > 0;
    figure.visible = S.body && !fbxOn && !clayOn; clay.visible = S.body && !fbxOn && clayOn; skel.visible = S.skel;
    poseClay();
    updateExtras();
    if (S.follow && rootPrev) { const [x, z] = rootXZ(pts), dx = x - rootPrev[0], dz = z - rootPrev[1]; camera.position.x += dx; camera.position.z += dz; controls.target.x += dx; controls.target.z += dz; rootPrev = [x, z]; setLight(); }
    else if (rootPrev) rootPrev = rootXZ(pts);
    subtitle();
    const f = Math.round(S.t / cur.ft) + 1;
    $('hud').innerHTML = `<b>${esc(S.take.take_id)}</b><br>frame ${f} / ${cur.frames} · ${Math.round(1 / cur.ft)} fps · ${cur.fmt}`;
    if ((frameN++ & 3) === 0) { drawChart(); chartValues(); }
  }
  controls.update(); renderer.render(scene, camera);
  if (rec) recTick();
});

// ---------------------------------------------------------------- creator tools: stills and driving clips
let rec = null;
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
function baseName() { return (S.take?.take_id || 'databox') + '_' + S.bg; }
function still() { if (!cur) return; renderer.render(scene, camera); renderer.domElement.toBlob(b => b && download(b, baseName() + `_${S.t.toFixed(2)}s.png`), 'image/png'); note('Still saved as a PNG.'); }
function record() {
  if (!cur) return;
  if (rec) { rec.r.stop(); return; }
  if (!window.MediaRecorder || !renderer.domElement.captureStream) { note('This browser cannot record clips.'); return; }
  const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  const [lo, hi] = range(); const stream = renderer.domElement.captureStream(30);
  const r = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 8e6 } : undefined), chunks = [];
  r.ondataavailable = e => e.data.size && chunks.push(e.data);
  r.onstop = () => { const ext = (r.mimeType || type).includes('mp4') ? 'mp4' : 'webm'; download(new Blob(chunks, { type: r.mimeType || 'video/webm' }), baseName() + '.' + ext); rec = null; $('rec').textContent = 'Record clip'; note(`Clip saved as ${ext.toUpperCase()}.`); };
  S.t = lo; rec = { r, hi, lo, wasLoop: S.loop }; if (S.loop === 'take' || S.loop === 'off') S.loop = 'off';
  setPlay(true); r.start(); $('rec').textContent = 'Stop recording'; note(`Recording ${(hi - lo).toFixed(1)} s at ${S.spd}× speed…`);
}
function recTick() { if (S.t >= rec.hi - 1e-3 || !playing) { S.loop = rec.wasLoop; fillLoop(); rec.r.stop(); } }
function note(t) { $('cnote').textContent = t + (inFrame ? ' If nothing downloads, this preview window blocks downloads; on the MI-RA:Datasets website it works.' : ''); }
function setFrame(v) {
  if (!cur) return;
  const [x, z] = rootXZ(pts), h = cur.height, d = { full: h * 1.85 + 0.9, half: h * 1.05 + 0.5, wide: h * 3 + 1.4 }[v] || h * 1.85 + 0.9;
  const cy = v === 'half' ? h * 0.68 : h * 0.5;
  controls.target.set(x, cy, z); camera.position.set(x, cy + 0.05, z + d); controls.update(); rootPrev = [x, z];
}

// ---------------------------------------------------------------- events
$('q').addEventListener('input', e => { S.q = e.target.value; S.pg = 0; renderList(); });
$('ty').addEventListener('change', e => { S.ty = e.target.value; S.pg = 0; fillGroups(); renderList(); });
$('gr').addEventListener('change', e => { S.gr = e.target.value; S.pg = 0; renderList(); });
$('st').addEventListener('change', e => { S.st = e.target.value; S.pg = 0; renderList(); });
$('prev').addEventListener('click', () => { S.pg--; renderList(); });
$('next').addEventListener('click', () => { S.pg++; renderList(); });
$('rows').addEventListener('click', e => { const b = e.target.closest('.row'); if (b) selectMotion(b.dataset.id); });
$('info').addEventListener('change', e => {
  if (e.target.id === 'takeSel') { const t = takesBy[S.sel].find(x => x.take_id === e.target.value); loadTake(t, t.sources[0]?.id, false); }
  if (e.target.id === 'srcSel') loadTake(S.take, e.target.value, true);
});
$('info').addEventListener('click', e => {
  const g = e.target.closest('[data-go]'), l = e.target.closest('[data-lp]');
  if (g) { const s = flatSegs()[+g.dataset.go]; S.t = s.start_s; sync(); setPlay(true); }
  if (l) setLoop(S.loop === 'seg' && S.segi === +l.dataset.lp ? 'take' : 'seg:' + l.dataset.lp);
});
$('bands').addEventListener('click', e => { const b = e.target.closest('.band'); if (b) { S.t = flatSegs()[+b.dataset.bi].start_s; sync(); } });
$('bands').addEventListener('dblclick', e => { const b = e.target.closest('.band'); if (b) setLoop('seg:' + b.dataset.bi); });
$('scrub').addEventListener('input', e => { S.t = +e.target.value; sync(); });
$('play').addEventListener('click', () => { if (cur && !playing && S.loop === 'off' && S.t >= cur.duration - 1e-3) S.t = 0; setPlay(!playing); });
$('start').addEventListener('click', () => { S.t = range()[0]; sync(); });
$('back').addEventListener('click', () => step(-(cur?.ft || 1 / 30)));
$('fwd').addEventListener('click', () => step(cur?.ft || 1 / 30));
$('spd').addEventListener('change', e => (S.spd = +e.target.value));
$('loop').addEventListener('change', e => setLoop(e.target.value));
$('setA').addEventListener('click', () => { S.a = S.t; if (S.b != null && S.b <= S.a) S.b = null; if (S.b != null) setLoop('ab'); else drawAB(); });
$('setB').addEventListener('click', () => { S.b = S.t; if (S.a == null || S.a >= S.b) S.a = 0; setLoop('ab'); });
for (const id of ['body', 'skel', 'mesh', 'subs', 'follow', 'trails', 'ghosts', 'com', 'inplace', 'mirror']) $(id).addEventListener('change', e => { S[id] = e.target.checked; if (id === 'follow' && cur) rootPrev = rootXZ(pts); });
$('li').addEventListener('input', e => { S.li = +e.target.value; store.set('li', S.li); setLight(); });
$('la').addEventListener('input', e => { S.la = +e.target.value; store.set('la', S.la); setLight(); });
$('li').value = S.li; $('la').value = S.la;
document.querySelector('.views').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v); });
$('chartKeys').addEventListener('change', e => { const id = e.target.dataset.a; if (!id) return; S.chart = e.target.checked ? [...new Set([...S.chart, id])] : S.chart.filter(x => x !== id); store.set('chart', S.chart); drawChart(); });
$('bg').addEventListener('change', e => { S.bg = e.target.value; setBg(); });
$('frame').addEventListener('change', e => setFrame(e.target.value));
$('still').addEventListener('click', still);
const DEFAULTS = { body: true, figure: 'capsule', skel: false, subs: true, follow: false, trails: false, ghosts: false, com: false, inplace: false, mirror: false, angles: false, style: 'solid', op: 1, bg: 'studio', li: 2.2, la: 35, fi: 0.85, ri: 0.7, grid: true };
function applyControls() {
  for (const id of ['body', 'skel', 'subs', 'follow', 'trails', 'ghosts', 'com', 'inplace', 'mirror', 'angles']) $(id).checked = !!S[id];
  for (const id of ['figure', 'style', 'op', 'bg', 'li', 'la', 'fi', 'ri']) $(id).value = S[id];
  $('mesh').checked = !!S.mesh; $('chartBox').hidden = !S.angles; setStyle(); setBg(); setLight(); drawChart();
}
function openSettings(o) { $('settings').hidden = !o; $('gear').setAttribute('aria-expanded', o); }
$('gear').addEventListener('click', () => openSettings($('settings').hidden));
$('closeSet').addEventListener('click', () => openSettings(false));
addEventListener('keydown', e => { if (e.key === 'Escape') openSettings(false); });
$('reset').addEventListener('click', () => { Object.assign(S, DEFAULTS); store.set('li', S.li); store.set('la', S.la); applyControls(); });
$('gridBtn').addEventListener('click', () => { S.grid = !S.grid; setBg(); });
$('angles').addEventListener('change', e => { S.angles = e.target.checked; $('chartBox').hidden = !S.angles; drawChart(); });
$('fi').addEventListener('input', e => { S.fi = +e.target.value; setLight(); });
$('ri').addEventListener('input', e => { S.ri = +e.target.value; setLight(); });
$('style').addEventListener('change', e => { S.style = e.target.value; setStyle(); });
$('figure').addEventListener('change', e => { S.figure = e.target.value; if (cur && S.figure === 'clay' && !bodies.length) buildClay(cur); setStyle(); });
$('op').addEventListener('input', e => { S.op = +e.target.value; setStyle(); });
$('share').addEventListener('click', async () => {
  const url = location.href.split('#')[0] + '#' + (S.sel || '').toLowerCase();
  try { if (inFrame && /claudeusercontent|claude\.ai/.test(location.host)) throw 0; await navigator.clipboard.writeText(url); $('share').textContent = 'Link copied'; }
  catch { $('share').textContent = inFrame ? 'Works on the website' : 'Copy failed'; }
  setTimeout(() => ($('share').textContent = 'Copy link'), 2200);
});
$('rec').addEventListener('click', record);
addEventListener('keydown', e => {
  if (e.target.closest('input[type=search],select,textarea') || e.metaKey || e.ctrlKey) return;
  if (e.key === ' ') { e.preventDefault(); $('play').click(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); step(e.shiftKey ? 1 : cur?.ft || 1 / 30); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); step(e.shiftKey ? -1 : -(cur?.ft || 1 / 30)); }
  else if (e.key === 'Home') { S.t = range()[0]; sync(); }
});
addEventListener('hashchange', () => { const id = rows.find(r => r.motion_id.toLowerCase() === location.hash.slice(1).toLowerCase())?.motion_id; if (id && id !== S.sel) selectMotion(id); });

// ---------------------------------------------------------------- start
function start(saved) {
  Object.assign(S, saved && typeof saved === 'object' ? saved : {}); S.take = null;
  $('q').value = S.q; $('st').value = S.st; $('spd').value = String(S.spd);
  fillSelects(); renderList(); applyControls();
  const fromHash = rows.find(r => r.motion_id.toLowerCase() === location.hash.slice(1).toLowerCase())?.motion_id;
  const first = rows.find(r => takesBy[r.motion_id])?.motion_id;
  if (!rows.length) { msg('No samples yet', 'Add a sample folder and run tools/build_data.py.'); return; }
  selectMotion(fromHash || S.sel || first || rows[0].motion_id);
}
window.claude?.hot?.snapshot?.(() => ({ q: S.q, ty: S.ty, gr: S.gr, st: S.st, pg: S.pg, sel: S.sel, spd: S.spd, bg: S.bg,
  body: S.body, figure: S.figure, skel: S.skel, inplace: S.inplace, mirror: S.mirror, style: S.style, op: S.op, grid: S.grid, angles: S.angles, fi: S.fi, ri: S.ri, subs: S.subs, follow: S.follow, trails: S.trails, ghosts: S.ghosts, com: S.com }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
