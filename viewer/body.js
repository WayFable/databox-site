// Clay body for the MI-RA:Datasets viewer.
// Builds a smooth, faceless mannequin around any BVH skeleton in its rest pose, then bends it with the
// joint rotations of each frame (linear blend skinning). The shape is made here from the skeleton itself:
// rounded limbs and egg-shaped torso and head, blended together and turned into a mesh with surface nets.
// No third-party body model or artwork is used, so there is nothing to license, and every performer gets a
// body that matches their own bone lengths.

// ---------------------------------------------------------------- distance functions
function roundCone(px, py, pz, a, b, r1, r2) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const y = pax * bax + pay * bay + paz * baz, z = y - l2;
  const qx = pax * l2 - bax * y, qy = pay * l2 - bay * y, qz = paz * l2 - baz * y;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
function ellipsoid(px, py, pz, c, r) {
  const x = px - c[0], y = py - c[1], z = pz - c[2];
  const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]), k1 = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(r[0], r[1], r[2]);
}
const dist = (p, x, y, z) => p.t === 'c' ? roundCone(x, y, z, p.a, p.b, p.r1, p.r2) : ellipsoid(x, y, z, p.c, p.r);
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }

// ---------------------------------------------------------------- body plan from the skeleton
const lerpTab = (tab, f) => { f = Math.min(Math.max(f, 0), 1); for (let i = 1; i < tab.length; i++) if (f <= tab[i][0]) { const [f0, v0] = tab[i - 1], [f1, v1] = tab[i]; return v0 + (v1 - v0) * (f - f0) / (f1 - f0); } return tab[tab.length - 1][1]; };
const WIDTH = [[0, .150], [.3, .126], [.55, .134], [.8, .165], [1, .142]];
const DEPTH = [[0, .106], [.3, .094], [.55, .100], [.8, .112], [1, .088]];
const LIMB = { thigh: [.082, .052], shank: [.050, .034], foot: [.036, .029], toe: [.027, .02], clavicle: [.046, .046], upperarm: [.047, .036], forearm: [.036, .026], neck: [.060, .054] };

// rest: Float32Array of point positions (metres, Y up); kinds: body part per point; members: point indices of one person
export function bodyPlan(rest, names, parents, kinds, members) {
  const P = i => [rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]];
  const set = new Set(members), kid = i => members.filter(j => parents[j] === i);
  const hips = members.find(i => parents[i] < 0 || !set.has(parents[i])) ?? members[0];
  let root = hips; while (kinds[root] !== 'trunk' && kid(root).length === 1) root = kid(root)[0]; // skip a reference bone
  const lo = Math.min(...members.map(i => rest[i * 3 + 1])), hi = Math.max(...members.map(i => rest[i * 3 + 1]));
  const s = Math.min(Math.max((hi - lo + 0.02) / 1.75, 0.5), 1.4);
  const neckI = members.find(i => kinds[i] === 'neck') ?? members.find(i => kinds[i] === 'head');
  const hipY = rest[root * 3 + 1], neckY = neckI != null ? rest[neckI * 3 + 1] : hipY + 0.5 * s;
  const prims = [];
  const add = (p, owner) => { p.owner = owner; prims.push(p); };
  add({ t: 'e', c: P(root), r: [.150 * s, .100 * s, .105 * s] }, root); // pelvis
  for (const b of members) {
    const a = parents[b]; if (a < 0 || !set.has(a)) continue;
    const ka = kinds[a], kb = kinds[b], A = P(a), B = P(b), len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    if (len < 1e-4 || ka === 'finger' || ka === 'face' || kb === 'face') continue;
    if (ka === 'trunk') {
      if (kb === 'trunk' || kb === 'neck' || kb === 'head') { // torso, one egg per spine bone
        const c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], f = (c[1] - hipY) / Math.max(neckY - hipY, .1);
        add({ t: 'e', c, r: [lerpTab(WIDTH, f) * s, len * .5 + .085 * s, lerpTab(DEPTH, f) * s] }, a);
      } else if (kb === 'clavicle') add({ t: 'c', a: A, b: B, r1: .05 * s, r2: .048 * s }, a);
      continue; // hips to thigh: the pelvis covers it
    }
    if (ka === 'head') continue;
    if (ka === 'hand') continue; // the hand is one paddle, below
    const r = LIMB[ka] || [Math.min(.04, len * .2), Math.min(.035, len * .18)];
    add({ t: 'c', a: A, b: B, r1: r[0] * s, r2: r[1] * s }, a);
  }
  for (const i of members) {
    const k = kinds[i], A = P(i);
    if (k === 'head' && kinds[parents[i]] !== 'head') {
      const end = kid(i)[0], E = end != null ? P(end) : [A[0], A[1] + .2 * s, A[2]];
      add({ t: 'e', c: [A[0] + (E[0] - A[0]) * .42, A[1] + (E[1] - A[1]) * .42, A[2] + (E[2] - A[2]) * .42 + .012 * s], r: [.081 * s, .104 * s, .094 * s] }, i);
    }
    if (k === 'hand') {
      const p = parents[i], d = [A[0] - rest[p * 3], A[1] - rest[p * 3 + 1], A[2] - rest[p * 3 + 2]], L = Math.hypot(...d) || 1;
      const u = d.map(v => v / L), c = A.map((v, j) => v + u[j] * .05 * s);
      // paddle along the forearm; in the rest pose the arm lies along X with the palm down
      const along = Math.abs(u[0]) > .7 ? 0 : Math.abs(u[1]) > .7 ? 1 : 2, r = [.042 * s, .042 * s, .042 * s]; r[along] = .058 * s; r[along === 1 ? 2 : 1] = .02 * s;
      add({ t: 'e', c, r }, i);
    }
    if (k === 'upperarm') add({ t: 'e', c: [A[0], A[1] + .004 * s, A[2]], r: [.056 * s, .054 * s, .054 * s] }, i); // shoulder
    if (k === 'foot') add({ t: 'e', c: [A[0], A[1] - .03 * s, A[2] - .012 * s], r: [.034 * s, .034 * s, .045 * s] }, i); // heel
  }
  return { prims, s };
}

// ---------------------------------------------------------------- surface nets
export function buildBody(rest, names, parents, kinds, members, opts = {}) {
  const { prims, s } = bodyPlan(rest, names, parents, kinds, members);
  const h = (opts.h || 0.012) * s, k = 0.032 * s;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims) {
    const pts = p.t === 'c' ? [[p.a, p.r1], [p.b, p.r2]] : [[p.c, Math.max(...p.r)]];
    for (const [c, r] of pts) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], c[j] - r); hi[j] = Math.max(hi[j], c[j] + r); }
  }
  for (let j = 0; j < 3; j++) { lo[j] -= 3 * h + k; hi[j] += 3 * h + k; }
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const F = new Float32Array(nx * ny * nz).fill(1);
  const id = (x, y, z) => x + nx * (y + ny * z);
  for (const p of prims) {
    const bl = [1e9, 1e9, 1e9], bh = [-1e9, -1e9, -1e9];
    const pts = p.t === 'c' ? [[p.a, p.r1], [p.b, p.r2]] : [[p.c, Math.max(...p.r)]];
    for (const [c, r] of pts) for (let j = 0; j < 3; j++) { bl[j] = Math.min(bl[j], c[j] - r - k - 2 * h); bh[j] = Math.max(bh[j], c[j] + r + k + 2 * h); }
    const x0 = Math.max(0, Math.floor((bl[0] - lo[0]) / h)), x1 = Math.min(nx - 1, Math.ceil((bh[0] - lo[0]) / h));
    const y0 = Math.max(0, Math.floor((bl[1] - lo[1]) / h)), y1 = Math.min(ny - 1, Math.ceil((bh[1] - lo[1]) / h));
    const z0 = Math.max(0, Math.floor((bl[2] - lo[2]) / h)), z1 = Math.min(nz - 1, Math.ceil((bh[2] - lo[2]) / h));
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = id(x, y, z), d = dist(p, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
      F[i] = F[i] >= 1 ? d : smin(F[i], d, k);
    }
  }
  // one vertex per cell that the surface passes through
  const cellV = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cid = (x, y, z) => x + (nx - 1) * (y + (ny - 1) * z);
  const pos = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0;
    for (let c = 0; c < 8; c++) { cv[c] = F[id(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))]; if (cv[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      sx += (a & 1) + (((b & 1) - (a & 1)) * t); sy += ((a >> 1) & 1) + ((((b >> 1) & 1) - ((a >> 1) & 1)) * t); sz += (a >> 2) + (((b >> 2) - (a >> 2)) * t); n++;
    }
    cellV[cid(x, y, z)] = pos.length / 3;
    pos.push(lo[0] + (x + sx / n) * h, lo[1] + (y + sy / n) * h, lo[2] + (z + sz / n) * h);
  }
  // quads across grid edges where the sign changes
  const idx = [];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const f0 = F[id(x, y, z)] < 0;
    if (x < nx - 1 && (F[id(x + 1, y, z)] < 0) !== f0) quad(cellV[cid(x, y - 1, z - 1)], cellV[cid(x, y, z - 1)], cellV[cid(x, y, z)], cellV[cid(x, y - 1, z)], !f0);
    if (y < ny - 1 && (F[id(x, y + 1, z)] < 0) !== f0) quad(cellV[cid(x - 1, y, z - 1)], cellV[cid(x - 1, y, z)], cellV[cid(x, y, z)], cellV[cid(x, y, z - 1)], !f0);
    if (z < nz - 1 && (F[id(x, y, z + 1)] < 0) !== f0) quad(cellV[cid(x - 1, y - 1, z)], cellV[cid(x, y - 1, z)], cellV[cid(x, y, z)], cellV[cid(x - 1, y, z)], !f0);
  }
  const nv = pos.length / 3, P = new Float32Array(pos), I = nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
  // gentle smoothing (Taubin: smooth then inflate, so the body does not shrink)
  const nb = Array.from({ length: nv }, () => []);
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; nb[a].push(b); nb[b].push(a); }
  const tmp = new Float32Array(P.length);
  for (let it = 0; it < 4; it++) {
    const lam = it % 2 ? -0.53 : 0.5;
    for (let v = 0; v < nv; v++) { const L = nb[v]; if (!L.length) { tmp.set(P.subarray(v * 3, v * 3 + 3), v * 3); continue; }
      let x = 0, y = 0, z = 0; for (const u of L) { x += P[u * 3]; y += P[u * 3 + 1]; z += P[u * 3 + 2]; }
      const n = L.length; for (let j = 0; j < 3; j++) tmp[v * 3 + j] = P[v * 3 + j] + lam * ([x, y, z][j] / n - P[v * 3 + j]); }
    P.set(tmp);
  }
  const N = vertexNormals(P, I);
  // skin weights: each part pulls the skin near it, joints share
  const owners = [...new Set(prims.map(p => p.owner))], tau = 0.011 * s;
  const SI = new Uint16Array(nv * 4), SW = new Float32Array(nv * 4), acc = new Float32Array(owners.length);
  const oi = new Map(owners.map((o, j) => [o, j]));
  for (let v = 0; v < nv; v++) {
    acc.fill(0);
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    for (const p of prims) { const d = Math.max(dist(p, x, y, z), 0); acc[oi.get(p.owner)] += Math.exp(-d / tau); }
    const order = [...acc.keys()].sort((a, b) => acc[b] - acc[a]).slice(0, 4);
    let sum = 0; for (const j of order) sum += acc[j];
    order.forEach((j, q) => { SI[v * 4 + q] = owners[j]; SW[v * 4 + q] = sum > 0 ? acc[j] / sum : (q ? 0 : 1); });
  }
  return { position: P, normal: N, index: I, skinIndex: SI, skinWeight: SW, scale: s, vertices: nv, triangles: I.length / 3, grid: [nx, ny, nz] };
}

export function vertexNormals(P, I, N = new Float32Array(P.length)) {
  N.fill(0);
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const o of [a, b, c]) { N[o] += nx; N[o + 1] += ny; N[o + 2] += nz; }
  }
  for (let o = 0; o < N.length; o += 3) { const l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1; N[o] /= l; N[o + 1] /= l; N[o + 2] /= l; }
  return N;
}

// Pose the body: R holds one world rotation per point as a quaternion (x, y, z, w), at the point's world position.
export function skin(body, rest, pts, Q, outP, outN) {
  const { position: P, normal: N, skinIndex: SI, skinWeight: SW } = body, nv = P.length / 3;
  const mats = skin.cache || (skin.cache = new Map());
  let M = mats.get(Q.length); if (!M) { M = new Float32Array(Q.length / 4 * 12); mats.set(Q.length, M); }
  for (let j = 0, nj = Q.length / 4; j < nj; j++) {
    const x = Q[j * 4], y = Q[j * 4 + 1], z = Q[j * 4 + 2], w = Q[j * 4 + 3], o = j * 12;
    const m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
    for (let k = 0; k < 9; k++) M[o + k] = m[k];
    const rx = rest[j * 3], ry = rest[j * 3 + 1], rz = rest[j * 3 + 2];
    M[o + 9] = pts[j * 3] - (m[0] * rx + m[1] * ry + m[2] * rz);
    M[o + 10] = pts[j * 3 + 1] - (m[3] * rx + m[4] * ry + m[5] * rz);
    M[o + 11] = pts[j * 3 + 2] - (m[6] * rx + m[7] * ry + m[8] * rz);
  }
  for (let v = 0; v < nv; v++) {
    const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], qx = N[v * 3], qy = N[v * 3 + 1], qz = N[v * 3 + 2];
    let X = 0, Y = 0, Z = 0, A = 0, B = 0, C = 0;
    for (let q = 0; q < 4; q++) {
      const w = SW[v * 4 + q]; if (!w) continue;
      const o = SI[v * 4 + q] * 12;
      X += w * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 9]);
      Y += w * (M[o + 3] * px + M[o + 4] * py + M[o + 5] * pz + M[o + 10]);
      Z += w * (M[o + 6] * px + M[o + 7] * py + M[o + 8] * pz + M[o + 11]);
      A += w * (M[o] * qx + M[o + 1] * qy + M[o + 2] * qz);
      B += w * (M[o + 3] * qx + M[o + 4] * qy + M[o + 5] * qz);
      C += w * (M[o + 6] * qx + M[o + 7] * qy + M[o + 8] * qz);
    }
    outP[v * 3] = X; outP[v * 3 + 1] = Y; outP[v * 3 + 2] = Z;
    const l = Math.hypot(A, B, C) || 1; outN[v * 3] = A / l; outN[v * 3 + 1] = B / l; outN[v * 3 + 2] = C / l;
  }
}
