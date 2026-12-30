// Το βέλος του δρόμου: μικρό χυτό κομμάτι από παλιό μπρούντζο, σαν πόρπη ή θηλύκι. Ζωγραφίζεται από ανάγλυφο, με το φως να πέφτει πάντα από πάνω αριστερά, όπου κι αν δείχνει.
const BEL = { S: 54, R: 2, N: 48, im: [] };
{
  // περίγραμμα: λεπίδα, δυο αυτιά, μέση, ουρά με σχισμή. +x η μύτη
  const PO = [[22, 0], [9, 6.2], [3.5, 11.2], [2.6, 5.6], [-7, 4.6], [-12.5, 8.6], [-18.5, 8.2], [-14.6, 0], [-18.5, -8.2], [-12.5, -8.6], [-7, -4.6], [2.6, -5.6], [3.5, -11.2], [9, -6.2]];
  const sd = (x, y) => { let d = 1e9, s = 1; for (let i = 0, j = PO.length - 1; i < PO.length; j = i++) { const [ax, ay] = PO[i], [bx, by] = PO[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), dx = wx - ex * k, dy = wy - ey * k; d = Math.min(d, dx * dx + dy * dy); if ((y >= ay) !== (y >= by) && x < (bx - ax) * (y - ay) / (by - ay) + ax) s = -s } return s * Math.sqrt(d) }, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
  // ύψος: στεφάνι γύρω γύρω, ράχη, χαραγμένο ψαροκόκαλο στη λεπίδα, ρόδακας στη μέση, κουκκίδες στην ουρά
  BEL.h = (x, y) => {
    const q = sd(x, y); if (q > 0) return [0, -q, 0]; const e = -q, ay = Math.abs(y); let h = 1.5 * sm(0, 1.1, e) - .75 * sm(1.7, 2.5, e), cut = 0; const g = (d, w) => sm(w, w * .35, d);
    if (x > 3 && e > 2.1) { h += .55 * sm(1.1, .1, ay); const c = Math.abs(((x + ay * 1.1) % 2.7) - 1.35); cut = g(c, .55) * sm(.6, 1.2, ay) }
    const r = Math.hypot(x + 2.4, y), th = Math.atan2(y, x + 2.4); if (r < 4.1) { const p = Math.abs(Math.cos(th * 3)); h = .75 + .8 * sm(1.3, .7, r) + .5 * sm(.45, .15, Math.abs(r - 3.5)); cut = r > 1.4 && r < 3.1 ? sm(.55, .25, Math.abs(r - 1.4 - p * 1.6)) : 0 }
    if (x < -7.5 && e > 1.7) { for (const [a, b] of [[-10.6, 0], [-12.6, 3.7], [-12.6, -3.7], [-15.4, 5.6], [-15.4, -5.6]]) h += .75 * sm(1.05, .3, Math.hypot(x - a, y - b)) }
    return [h - cut * .7, e, cut]
  }
}
function belCast(k) {
  const S = BEL.S * BEL.R, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), I = g.createImageData(S, S), D = I.data, a = k / BEL.N * TAU, ca = Math.cos(a), sa = Math.sin(a), L = [-.52, -.62, .59], u = 1 / BEL.R, at = (x, y) => BEL.h(x * ca + y * sa, -x * sa + y * ca);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + .5 - S / 2) * u, y = (j + .5 - S / 2) * u, [h, e, cut] = at(x, y), o = (j * S + i) * 4; if (e < -3.2) continue;
    if (e < 0) { D[o] = 10; D[o + 1] = 8; D[o + 2] = 6; D[o + 3] = e > -1.3 ? 245 : 245 * Math.max(0, (e + 3.2) / 1.9) ** 1.2; continue } // σκούρο χείλος, για να ξεχωρίζει και πάνω σε ανοιχτό χώμα
    const hx = (at(x + .35, y)[0] - at(x - .35, y)[0]) / .7, hy = (at(x, y + .35)[0] - at(x, y - .35)[0]) / .7, l = 1 / Math.hypot(hx * 1.15, hy * 1.15, 1), n = [-hx * 1.15 * l, -hy * 1.15 * l, l], df = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), hz = Math.max(0, n[0] * -.29 + n[1] * -.34 + n[2] * .89) ** 26, lx = x * ca + y * sa, ly = -x * sa + y * ca;
    const no = Math.sin(lx * 1.9 + Math.sin(ly * 1.3)) * .5 + Math.sin(ly * 2.7 + lx * .8) * .5, pa = clamp((.95 - h) * .75 + cut * .35 + no * .16, 0, .62), w = .42 + .78 * df; let R = 214, G = 158, B = 94; R = lerp(R, 84, pa); G = lerp(G, 116, pa); B = lerp(B, 97, pa); const sp = hz * 62 * (1 - pa * .7), dk = 1 - cut * .30, ed = e < .5 ? .72 : 1; D[o] = R * w * dk * ed + sp; D[o + 1] = G * w * dk * ed + sp * .86; D[o + 2] = B * w * dk * ed + sp * .6; D[o + 3] = 255
  }
  g.putImageData(I, 0, 0); return c
}
function belos7(x, y, a) { const k = ((Math.round(a / TAU * BEL.N) % BEL.N) + BEL.N) % BEL.N, im = BEL.im[k] || (BEL.im[k] = belCast(k)), b = Math.sin(time * 2.6) * 1.8, S = BEL.S * (W < 700 ? 1.15 : 1.35); cx.globalAlpha = .93 + Math.sin(time * 2.6) * .05; cx.drawImage(im, x + Math.cos(a) * b - S / 2, y + Math.sin(a) * b - S / 2, S, S) }
