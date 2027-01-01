// Ποια ελληνικά κείμενα του κώδικα δεν έχουν ακόμα αγγλικά. Χρήση: node tools/leipei.js [αρχείο.js ...]   (θέλει: npm i acorn acorn-walk)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), A = require('acorn'), W = require('acorn-walk');
const GR = /[\u0370-\u03ff\u1f00-\u1fff]{2}/, ix = fs.readFileSync(R + '/index.html', 'utf8'), order = [...ix.matchAll(/src="([\w]+\.js)"/g)].map(m => m[1]).filter(f => !['en.js', 'glossa.js', 'models.js'].includes(f));
const EN = new Function(fs.readFileSync(R + '/en.js', 'utf8') + ';return EN')(), g = fs.readFileSync(R + '/glossa.js', 'utf8'), a = g.indexOf('const KEYL'), b = g.indexOf('function T(s)');
const one = new Function('EN', 'localStorage', g.slice(a, b) + ';return one')(EN, { getItem: () => 'en' });
const want = process.argv.slice(2), all = {}; let tot = 0, mis = 0, chars = 0;
for (const f of want.length ? want : order) {
  const src = fs.readFileSync(R + '/' + f, 'utf8'), t = A.parse(src, { ecmaVersion: 'latest' }), L = [];
  const put = (s, p) => { if (!GR.test(s) || /\bvec3\b|gl_/.test(s)) return; for (let q of s.split(/<[^>]*>/)) { q = q.trim(); if (GR.test(q)) L.push([p, q]) } };
  W.ancestor(t, { Literal(n, anc) { if (typeof n.value !== 'string') return; const p = anc[anc.length - 2]; if (p.type === 'Property' && p.key === n && !p.computed) return; if (p.type === 'BinaryExpression' && /^[!=]==?$/.test(p.operator)) return; put(n.value, n.start) }, TemplateLiteral(n) { put(n.quasis.map(q => q.value.cooked).join('{}'), n.start) } });
  L.sort((x, y) => x[0] - y[0]); const seen = new Set; for (const [p, q] of L) { if (seen.has(q)) continue; seen.add(q); tot++; if (one(q.replace(/\{\}/g, 'x'), 0) === null && !(q in EN) && !(q.replace(/\d+/g, '#') in EN)) { mis++; chars += q.length; (all[f] = all[f] || []).push(q) } }
}
if (want.length) for (const f in all) { console.log('// ' + f); for (const q of all[f]) console.log(JSON.stringify(q)) } else for (const f in all) console.log(f, all[f].length, all[f].join('').length);
console.error('σύνολο', tot, 'λείπουν', mis, 'χαρακτήρες', chars);
