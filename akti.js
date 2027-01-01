/* Η ακτή: ένας μικρός χάρτης με το ύψος του βυθού για κάθε τόπο, βγαλμένος από τα ίδια τα σχήματα της στεριάς.
   Το νερό (world.js) διαβάζει από εκεί πόσο βαθύ είναι και γίνεται διάφανο στα ρηχά, ώστε να μη φαίνεται γραμμή. */
const HGT7 = {};
function bake8(k) {
  if (HGT7[k]) return HGT7[k]; const N = COARSE ? 256 : 384, T0 = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  const DK = DOCK7[k] || { b: [], p: [] }; for (const [x, z, , w, l] of DK.b) { const r = Math.max(w, l); x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r) }
  for (const m of LAND7[k] || []) { const p = m.geometry.attributes.position, ix = m.geometry.index; T0.push([p, ix, m.position.x, m.position.z]); for (let i = 0; i < p.count; i++) { const x = p.getX(i) + m.position.x, z = p.getZ(i) + m.position.z; if (p.getY(i) < -1.3) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) } }
  const S = Math.max(x1 - x0, z1 - z0) + 22, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = new Float32Array(N * N).fill(-9), q = N / S, U = x => (x - cx) * q + N / 2 - .5, W = z => (z - cz) * q + N / 2 - .5;
  for (const [p, ix, ox, oz] of T0) for (let t = 0; t < ix.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map(j => ix.getX(t + j)), ax = U(p.getX(a) + ox), az = W(p.getZ(a) + oz), bx = U(p.getX(b) + ox), bz = W(p.getZ(b) + oz), dx = U(p.getX(c) + ox), dz = W(p.getZ(c) + oz), ya = p.getY(a), yb = p.getY(b), yc = p.getY(c), D = (bz - dz) * (ax - dx) + (dx - bx) * (az - dz); if (Math.abs(D) < 1e-9) continue;
    for (let j = Math.max(0, Math.ceil(Math.min(az, bz, dz))); j <= Math.min(N - 1, Math.max(az, bz, dz)); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, dx))); i <= Math.min(N - 1, Math.max(ax, bx, dx)); i++) { const u = ((bz - dz) * (i - dx) + (dx - bx) * (j - dz)) / D, v = ((dz - az) * (i - dx) + (ax - dx) * (j - dz)) / D, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue; const y = u * ya + v * yb + w * yc, o = j * N + i; if (y > H[o]) H[o] = y }
  }
  // πιο έξω βαθαίνει σιγά σιγά με την απόσταση
  const F = new Float32Array(N * N), L = 1 / q; for (let o = 0; o < N * N; o++) F[o] = H[o] > -1 ? 0 : 1e6;
  const re = (o, i, j, di, dj) => { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N) return; const v = F[b * N + a] + (di && dj ? 1.414 : 1) * L; if (v < F[o]) F[o] = v };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i; re(o, i, j, -1, 0); re(o, i, j, 0, -1); re(o, i, j, -1, -1); re(o, i, j, 1, -1) }
  for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const o = j * N + i; re(o, i, j, 1, 0); re(o, i, j, 0, 1); re(o, i, j, 1, 1); re(o, i, j, -1, 1) }
  const A = new Uint8Array(N * N * 4); for (let o = 0; o < N * N; o++) { const y = F[o] ? Math.max(-3, -1 - F[o] * .24) : H[o]; A[o * 4] = Math.round(clamp((y + 3) / 3.5, 0, 1) * 255); A[o * 4 + 2] = 255; A[o * 4 + 3] = 255 }
  // πράσινο: σκιά κάτω από σανίδες, με μαλακή άκρη και λίγο μετατοπισμένη από το φεγγάρι. Μπλε: πόσο κοντά είναι πάσσαλος ή σκαρί (ως 2,5 μέτρα)
  for (const [x, z, a, w, l] of DK.b) { const s = Math.sin(a), c = Math.cos(a), r = (hyp(w, l) + .9) * q, I = U(x), J = W(z); for (let j = Math.max(0, J - r | 0); j <= Math.min(N - 1, J + r); j++) for (let i = Math.max(0, I - r | 0); i <= Math.min(N - 1, I + r); i++) { const X = (i - I) / q - .22, Z = (j - J) / q - .30, v = c * X - s * Z, u = s * X + c * Z, e = Math.max(Math.abs(v) - w, Math.abs(u) - l), o = (j * N + i) * 4 + 1, k9 = Math.round(255 * ezo(clamp(.5 - e / 1.1, 0, 1))); if (k9 > A[o]) A[o] = k9 } }
  const near = (x, z, f) => { const r = 2.7 * q + 3, I = U(x), J = W(z), R = r + (f ? 3 * q : 0); for (let j = Math.max(0, J - R | 0); j <= Math.min(N - 1, J + R); j++) for (let i = Math.max(0, I - R | 0); i <= Math.min(N - 1, I + R); i++) { const X = (i - I) / q, Z = (j - J) / q, e = f ? f(X, Z) : hyp(X, Z) - .14, o = (j * N + i) * 4 + 2, v = Math.round(clamp(e / 2.5, 0, 1) * 255); if (v < A[o]) A[o] = v } };
  for (const [x, z] of DK.p) near(x, z); for (const [x, z, a] of HULL7(k)) { const s = Math.sin(a), c = Math.cos(a); near(x, z, (X, Z) => { const v = c * X - s * Z, u = s * X + c * Z; return Math.max(0, (hyp(v / .62, u / 2.5) - 1) * (Math.abs(u) > 2 ? 1 : .62)) }) }
  const t = new T.DataTexture(A, N, N, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return HGT7[k] = { t, b: [cx, cz, 1 / S, 1] }
}
const HULL7 = k => k === 'town' ? BOATS.slice(0, 8).map(b => [b.position.x, b.position.z, b.rotation.y]) : [];
function akti7(k) { if (k === 'pelada') k = 'town'; const h = LAND7[k] && LAND7[k].length || k === 'prol' ? bake8(k) : null; if (h) { waterU.uH.value = h.t; waterU.hb.value.set(...h.b) } else waterU.hb.value.w = 0 }
{ const old = enter; enter = (...a) => { old(...a); akti7(a[0]) } }
