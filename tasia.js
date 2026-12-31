/* Τα δύο τάσια: γρανάτης για τη ζωή, κεχριμπάρι για τα φυσέκια. Η στάθμη ζωγραφίζεται σε μικρό καμβά, και μόνο όσο κουνιέται. Το hud() το καλεί σε κάθε καρέ, δικό του βρόχο δεν έχει. */
{
  const N = 192, R = N / 2, CALM = matchMedia('(prefers-reduced-motion:reduce)');
  const vessel = (id, gem, top, lost, got) => {
    const el = $(id), cv = el.querySelector('canvas'), g = cv.getContext('2d'), im = new Image(), txt = el.querySelector('span').firstChild; cv.width = cv.height = N;
    // v: στάθμη που φαίνεται, to: η αληθινή, a/w: κλίση και η ταχύτητά της, r: κυματάκι, f: λάμψη (αρνητική ζημιά, θετική γιατρειά)
    const s = { v: -1, to: 0, a: 0, w: 0, r: 0, p: 0, f: 0, n: null, side: 1, on: 1 };
    const paint = () => {
      g.clearRect(0, 0, N, N); if (!im.complete || !im.naturalWidth) return;
      const lv = clamp(s.v, 0, 1); if (lv > .004) {
        const y0 = N * (.965 - .90 * lv), c = Math.sqrt(Math.max(1, R * R - (y0 - R) * (y0 - R))), e = c * .085, F = [], B = [];
        for (let i = 0; i <= 24; i++) { const u = i / 12 - 1, y = y0 + s.a * u * c * .16 + Math.sin(u * 6.5 + s.p) * s.r * 2.6 * (1 - u * u * .5), k = Math.sqrt(1 - u * u) * e; F.push([R + u * c, y + k]); B.push([R + u * c, y - k]) }
        const line = (L, go) => L.forEach(([x, y], i) => i || !go ? g.lineTo(x, y) : g.moveTo(x, y));
        g.save(); g.beginPath(); line(F, 1); g.lineTo(N + 4, F[24][1]); g.lineTo(N + 4, N); g.lineTo(-4, N); g.lineTo(-4, F[0][1]); g.closePath(); g.clip(); g.drawImage(im, 0, 0, N, N); g.restore();
        g.beginPath(); line(F, 1); line(B.reverse()); g.closePath(); g.fillStyle = top; g.fill(); // η επιφάνεια, όπως τη βλέπεις λίγο από πάνω
        g.beginPath(); line(F.slice(2, 23), 1); g.strokeStyle = '#f0d9b855'; g.lineWidth = 1.4; g.stroke()
      }
      if (Math.abs(s.f) > .01) { const q = g.createRadialGradient(R, R * 1.15, 0, R, R, R); q.addColorStop(0, (s.f < 0 ? lost : got) + '00'); q.addColorStop(.45, (s.f < 0 ? lost : got) + '30'); q.addColorStop(1, s.f < 0 ? lost : got); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = Math.min(.75, Math.abs(s.f)); g.fillStyle = q; g.fillRect(0, 0, N, N); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' } // φωτίζεται μόνο το υγρό
    };
    im.onload = paint; im.src = 'ui/' + gem + '.webp';
    return (val, max, dt) => {
      const to = clamp(val / max, 0, 1), n = Math.max(0, Math.ceil(val)); if (n !== s.n) { txt.data = n; s.n = n }
      if (s.v < 0 || CALM.matches) { if (s.v !== to) { s.v = s.to = to; paint() } return to }
      const d = to - s.to; s.to = to;
      if (d < -.004) { s.side = -s.side; s.w += s.side * clamp(-d * 26, 1.6, 7); s.r = Math.min(1, s.r + .25 - d * 2); s.f = -clamp(.45 - d * 2, 0, .9); s.on = 1 } else if (d > .02) { s.r = Math.min(1, s.r + .35); s.f = clamp(.4 + d, 0, .75); s.on = 1 } else if (d) s.on = 1;
      if (!s.on) return to;
      s.v += (to - s.v) * (1 - Math.exp(-dt * (to < s.v ? 7 : 3.6))); s.w += (-88 * s.a - 5 * s.w) * dt; s.a += s.w * dt; s.r *= Math.exp(-dt * 2.6); s.p += dt * 9; s.f *= Math.exp(-dt * (s.f < 0 ? 6 : 2.4));
      if (Math.abs(to - s.v) < .002 && Math.abs(s.a) + Math.abs(s.w) * .1 < .012 && s.r < .02 && Math.abs(s.f) < .02) { s.v = to; s.a = s.w = s.r = s.f = 0; s.on = 0 }
      paint(); return to
    }
  };
  const life = vessel('#hp', 'garnet', '#8e2f30', '#c8463a', '#f0cf9a'), shot = vessel('#pw', 'amber', '#b98544', '#2a1608', '#f0d9a8'), hpE = $('#hp'), pwE = $('#pw'); let t0 = 0, low = null, dry7 = null;
  const old = hud; hud = () => {
    old(); const t = performance.now(), dt = Math.min(.04, (t - t0) / 1000); t0 = t; const h = life(P.hp, S.hp, dt), l = h > 0 && h < .3, e = !P.fys; shot(P.fys, fysMax(), dt);
    if (l !== low) hpE.classList.toggle('low', low = l); if (e !== dry7) pwE.classList.toggle('dry', dry7 = e)
  }
}

/* Πυγολαμπίδες στον ντορβά, στην παύση και στο σώσιμο: τέσσερις στο καθένα, κινούνται μόνο με CSS και μόνο όσο το παράθυρο είναι ανοιχτό. */
for (const b of document.querySelectorAll('#inv .box, #pm .box, #sl .box')) { const d = document.createElement('div'); d.className = 'pyg'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = [[5, 78, 31, 9, -5], [91, 60, 39, 11, -8], [47, 93, 44, 10, -3], [60, 34, 35, 12, -31]].map(([x, y, m, f, w]) => `<i style="--x:${x}%;--y:${y}%;--d:${m}s;--b:${f}s;--w:${w}s"></i>`).join(''); b.prepend(d) }
