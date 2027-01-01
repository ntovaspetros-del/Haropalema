// Πρώτο βήμα για χαρακτήρες με υφές: απλοποιεί το σμίλεμα ΠΡΙΝ από το ξεδίπλωμα. Το χρώμα δεν μετρά πια, το κρατά η εικόνα, άρα φτάνουν πολύ λιγότερα τρίγωνα.
//   node aplo.mjs <φάκελος> <γράμματα> <ανοχή σε χιλιοστά>     k.raw -> k.s.raw (ίδια μορφή)
import fs from 'fs'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const rq = createRequire(process.cwd() + '/'), { MeshoptSimplifier: S } = await import(pathToFileURL(rq.resolve('meshoptimizer')).href); await S.ready; S.useExperimentalFeatures = true;
const [, , dir, keys, tol] = process.argv;
for (const k of keys) {
  const r = fs.readFileSync(`${dir}/${k}.raw`), dv = new DataView(r.buffer, r.byteOffset), n = dv.getInt32(0, true), ni = dv.getInt32(4, true), B = Array.from({ length: 6 }, (_, i) => dv.getFloat32(8 + i * 4, true)), O = r.subarray(32 + n * 6, 32 + n * 18);
  const pos = new Float32Array(n * 3), NA = 3 + 1 + 15, at = new Float32Array(n * NA), idx = new Uint32Array(ni); for (let i = 0; i < ni; i++) idx[i] = dv.getUint32(32 + n * 18 + i * 4, true);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) pos[i * 3 + j] = B[j] + dv.getUint16(32 + i * 6 + j * 2, true) / 65535 * (B[j + 3] - B[j]); const o = i * 12, a = i * NA; for (let j = 0; j < 3; j++) at[a + j] = (O[o + j] << 24 >> 24) / 127; at[a + 3] = O[o + 7]; at[a + 4 + O[o + 8]] += O[o + 10] / 255; at[a + 4 + O[o + 9]] += 1 - O[o + 10] / 255 }
  const sc = S.getScale(pos, 3), W = [...Array(3).fill(.0035 / sc), .004 / sc, ...Array(15).fill(.01 / sc)], [q, err] = S.simplifyWithAttributes(idx, pos, 3, at, NA, W, null, 300, +tol / 1000 / sc, ['LockBorder']);
  const map = new Int32Array(n).fill(-1), ord = [], X = new Uint32Array(q.length); q.forEach((v, i) => { if (map[v] < 0) { map[v] = ord.length; ord.push(v) } X[i] = map[v] }); const m = ord.length, h = Buffer.from(r.subarray(0, 32)); h.writeInt32LE(m, 0); h.writeInt32LE(X.length, 4);
  const Q = Buffer.alloc(m * 6), o = Buffer.alloc(m * 12); ord.forEach((v, i) => { r.copy(Q, i * 6, 32 + v * 6, 32 + v * 6 + 6); Buffer.from(O.buffer, O.byteOffset + v * 12, 12).copy(o, i * 12) }); fs.writeFileSync(`${dir}/${k}.s.raw`, Buffer.concat([h, Q, o, Buffer.from(X.buffer)])); console.log(k, ni / 3, '->', X.length / 3, 'τρίγωνα,', m, 'κορυφές, σφάλμα', (err * sc * 1000).toFixed(2), 'mm')
}
