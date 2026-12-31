// Οι εικόνες των αντικειμένων. Κάθε αντικείμενο του παιχνιδιού παίρνει sprite από εδώ.
// items.webp: πλέγμα 12 × 11, ένα τετράγωνο ανά εικόνα. Η σειρά στη λίστα είναι η θέση στο πλέγμα.
// [κλειδί, όνομα, θέση εξοπλισμού ή '', ελάχιστη σπανιότητα, μέγιστη σπανιότητα]
// Εκκλησιαστικά είδη: ποτέ με θέση εξοπλισμού, για να μην πέφτουν τυχαία. Δίνονται μόνο από πρόσωπα και τόπους (IERA στο dorvas.js). keno: άδεια θέση στο πλέγμα.
// Χωρίς θέση εξοπλισμού: δεν πέφτει ως λάφυρο, κρατιέται για αποστολές, δεξιότητες ή μελλοντική χρήση.
const ITEMS = [
  ['stavrothiki', 'Σταυροθήκη', '', 0, 0], ['potirio', 'Δισκοπότηρο', '', 0, 0], ['artoforio', 'Αρτοφόριο', '', 0, 0], ['triptycho', 'Τρίπτυχο', '', 0, 0], ['kampana', 'Σπασμένη καμπάνα', '', 0, 0], ['evangelio', 'Ευαγγέλιο', '', 0, 0],
  ['mitra', 'Μίτρα', '', 0, 0], ['kalymmafki', 'Καλυμμαύκι', '', 0, 0], ['petrachili', 'Πετραχήλι', '', 0, 0], ['pateritsa', 'Πατερίτσα', '', 0, 0], ['keno', '', '', 0, 0], ['sandalia', 'Σαντάλια', '', 0, 0],
  ['egkolpio', 'Εγκόλπιο', '', 0, 0], ['tama', 'Τάμα', '', 0, 0], ['cheri', 'Χρυσό χέρι', '', 0, 0], ['prosforo', 'Πρόσφορο', '', 0, 0], ['sfragida', 'Σφραγίδα', '', 0, 0], ['vasilikos', 'Βασιλικός', 'charm', 0, 0],
  ['thymiato', 'Θυμιατό', '', 0, 0], ['exapterygo', 'Εξαπτέρυγο', '', 0, 0], ['ladi', 'Αγιασμένο λάδι', '', 0, 0], ['dikeri', 'Δικέρι', '', 0, 0], ['asteriskos', 'Αστερίσκος', '', 0, 0], ['simantro', 'Σήμαντρο', '', 0, 0],
  ['kara', 'Κάρα', '', 0, 0], ['leipsano', 'Λείψανο', '', 0, 0], ['alysida', 'Σπασμένος κλοιός', 'charm', 0, 1], ['maska', 'Νεκρική μάσκα', '', 0, 0], ['raso', 'Ράσο', '', 0, 0], ['leipsanothiki', 'Λειψανοθήκη', '', 0, 0],
  ['voulokeri', 'Βουλοκέρι', '', 0, 0], ['katara', 'Καρφωμένη κατάρα', '', 0, 0], ['tefteri', 'Καμένο βιβλίο', '', 0, 0], ['klepsydra', 'Κλεψύδρα', 'charm', 1, 2], ['korakas', 'Κοράκι και μελανοδοχείο', '', 0, 0], ['zygaria', 'Ζυγαριά', '', 0, 0],
  ['fanari', 'Φανάρι', '', 0, 0], ['kathreftis', 'Καθρέφτης', 'charm', 1, 2], ['klidaria', 'Κλειδαριά με μάτι', '', 0, 0], ['klidi', 'Σιδερένιο κλειδί', '', 0, 0], ['karfia', 'Καρφιά', 'charm', 0, 1], ['mavrokeri', 'Μαύρο κερί', '', 0, 0],
  ['koukla', 'Κούκλα', '', 0, 0], ['nychi', 'Νύχι με μαργαριτάρι', '', 0, 0], ['kardia', 'Πέτρινη καρδιά', '', 0, 0], ['psifidoto', 'Ψηφιδωτό', '', 0, 0], ['pithari', 'Πιθάρι', '', 0, 0], ['feretro', 'Αλυσοδεμένο φέρετρο', '', 0, 0],
  ['diadima', 'Διάδημα', 'charm', 2, 2], ['fidi', 'Βραχιόλι φίδι', 'charm', 1, 2], ['lepi', 'Λέπι', 'charm', 1, 2], ['gorgona', 'Γοργόνειο', 'charm', 1, 2], ['rodi', 'Ρόδι', 'charm', 1, 2], ['milo', 'Χρυσό μήλο', '', 0, 0],
  ['dichty', 'Δίχτυ του πνιγμένου', '', 0, 0], ['agkistri', 'Αγκίστρι', 'charm', 0, 1], ['pyxida', 'Πυξίδα', 'charm', 0, 1], ['kampanaki', 'Καμπάνα του βυθού', '', 0, 0], ['ostrako', 'Όστρακο', 'charm', 0, 1], ['karavi', 'Ασημένιο καράβι', 'charm', 1, 2],
  ['fylachto', 'Φυλαχτό', 'charm', 0, 2], ['chaimali', 'Χαϊμαλί', 'charm', 0, 2], ['giorntani', 'Γιορντάνι', 'charm', 0, 2], ['dachtylidi', 'Δαχτυλίδι', 'charm', 1, 2], ['porpi', 'Πόρπη', 'charm', 0, 1], ['sakouli', 'Σακούλι με βότανα', '', 0, 0],
  ['mandragoras', 'Μανδραγόρας', 'charm', 0, 1], ['kastana', 'Κάστανα', '', 0, 0], ['stefani', 'Στεφάνι', 'charm', 1, 2], ['giatriko', 'Γιατρικό', '', 0, 0], ['lychnari', 'Λυχνάρι', 'charm', 0, 1], ['pygolampides', 'Πυγολαμπίδες', '', 0, 0],
  ['g1', 'Κουμπούρα', 'gun', 0, 1], ['g2', 'Πιστόλα', 'gun', 1, 2], ['g3', 'Τρομπόνι', '', 0, 0], ['g4', 'Πιστόλα', 'gun', 1, 2], ['g5', 'Κουμπούρα', 'gun', 0, 1], ['g6', 'Κουμπούρα', 'gun', 2, 2],
  ['k1', 'Καριοφίλι', 'gun', 0, 0], ['k2', 'Καριοφίλι', 'gun', 0, 1], ['k3', 'Καριοφίλι', 'gun', 1, 2], ['k4', 'Καριοφίλι', 'gun', 1, 2], ['k5', 'Καριοφίλι', 'gun', 1, 2], ['k6', 'Καριοφίλι', 'gun', 2, 2],
  ['b1', 'Χαντζάρι', 'blade', 1, 2], ['b2', 'Γιαταγάνι', 'blade', 0, 1], ['b3', 'Πάλα', 'blade', 0, 2], ['b4', 'Σπάθα', 'blade', 1, 2], ['b5', 'Χαντζάρι', 'blade', 0, 2], ['b6', 'Γιαταγάνι', '', 0, 0],
  ['keras', 'Μπαρουτοκέρατο', '', 0, 0], ['pougki', 'Πουγκί', '', 0, 0], ['sfentona', 'Σφεντόνα', '', 0, 0], ['kiali', 'Κιάλι', 'charm', 0, 1], ['agiorgis', 'Μενταγιόν του Αϊ-Γιώργη', '', 0, 0], ['roloi', 'Ρολόι', 'charm', 1, 2],
  ['f1', 'Φέρμελη', 'garb', 1, 2], ['f2', 'Καπότο', 'garb', 1, 2], ['f3', 'Φέρμελη', 'garb', 1, 2], ['f4', 'Αντερί', 'garb', 1, 2], ['f5', 'Φέρμελη', 'garb', 2, 2], ['f6', 'Χρυσή φέρμελη', 'garb', 2, 2],
  ['y1', 'Γιλέκι', 'garb', 0, 0], ['y2', 'Γιλέκι', 'garb', 0, 1], ['y3', 'Μεϊντάνι', 'garb', 1, 2], ['y4', 'Μεϊντάνι', 'garb', 1, 2], ['y5', 'Γιλέκι', 'garb', 1, 2], ['y6', 'Τσαπράζι', 'garb', 2, 2],
  ['p1', 'Φουστανέλα', 'garb', 0, 1], ['p2', 'Βράκα', 'garb', 0, 0], ['p3', 'Φουστανέλα', 'garb', 1, 2], ['p4', 'Βράκα', 'garb', 0, 1], ['p5', 'Βράκα', 'garb', 0, 1], ['p6', 'Φουστανέλα', 'garb', 1, 2],
  ['c1', 'Κάπα', 'garb', 0, 0], ['c2', 'Κάπα', 'garb', 0, 1], ['c3', 'Φλοκάτα', '', 0, 0], ['c4', 'Κάπα', 'garb', 0, 1], ['c5', 'Κάπα', 'garb', 1, 2], ['c6', 'Κάπα', 'garb', 2, 2],
  ...SPA.neo, ['lyra', 'Λύρα', '', 0, 0], ['talaro', 'Κολονάτο τάλαρο', '', 0, 0], ['avgo', 'Αυγοτάραχο', '', 0, 0], ['stafida', 'Σταφίδα', '', 0, 0] // ενδέκατη σειρά: σπαθιά από τα μοντέλα του spathia.js, και τέσσερα του istoria.js
].map((q, n) => ({ n, k: q[0], name: q[1], slot: q[2], lo: q[3], hi: q[4] })), ITEM = Object.fromEntries(ITEMS.map(q => [q.k, q]));
// Αντικείμενα με δικό τους όνομα: όνομα -> εικόνα. Κάθε νέο μοναδικό αντικείμενο μπαίνει εδώ.
const UNIQUE = { 'Δρακοντιά': 'b6', 'Η Γλώσσα της Λάμιας': 'g3', 'Κάπα του Αερικού': 'c3', 'Δόντι του Βρικόλακα': 'nychi', 'Το Φυλαχτό του Διβαρά': 'dichty', 'Η Πέννα του Σχολάρχη': 'korakas', 'Το γιαταγάνι του πατέρα': 'b2' };
const SKILLPIC = { blade: 'b2', gun: 'g1', dash: 'sandalia', keg: 'pithari', raki: 'giatriko' };
const lootPics = (slot, rar) => ITEMS.filter(q => q.slot === slot && rar >= q.lo && rar <= q.hi);
function picOf(it) { // και για λάφυρα από παλιές αποθηκεύσεις, που δεν έχουν ico
  if (it.ico && ITEM[it.ico]) return it.ico; if (UNIQUE[it.name]) return UNIQUE[it.name]; let h = 0; for (const c of it.name) h = (h * 31 + c.codePointAt(0)) >>> 0;
  const L = lootPics(it.slot, Math.min(2, it.rar)), M = L.filter(q => it.name.startsWith(q.name)), Q = M.length ? M : L; return Q[h % Q.length].k
}
const pic = (k, cls = '') => { const n = ITEM[k].n; return `<span class="ic ${cls}" style="background-position:${(n % 12) / 11 * 100}% ${(n / 12 | 0) / 10 * 100}%"></span>` };
const picHead = i => `<div class="ihead"><span class="frame" style="--rc:${RC[i.rar]}">${pic(picOf(i))}</span><div><h3 class="r${i.rar}">${i.name}</h3>${RAR[i.rar]}, ${SLOT[i.slot].toLowerCase()}</div></div>${i.slot === 'blade' ? `<p class="nota">${SPA.note(picOf(i))}</p>` : ''}`;
// Το ίδιο sprite όρθιο στον κόσμο, για λάφυρα στο έδαφος
const itemTex = new T.TextureLoader().load('items.webp'); itemTex.anisotropy = 4; itemTex.encoding = T.sRGBEncoding;
const itemMat = new T.MeshBasicMaterial({ map: itemTex, transparent: true, alphaTest: .35, side: T.DoubleSide, fog: false }), itemGeo = {};
function picMesh(k, size = 1.05) {
  if (!itemGeo[k]) { const n = ITEM[k].n, c = n % 12, r = n / 12 | 0, g = new T.PlaneGeometry(1, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (c + u.getX(i)) / 12, 1 - (r + 1 - u.getY(i)) / 11); itemGeo[k] = g }
  const m = new T.Mesh(itemGeo[k], itemMat); m.scale.setScalar(size); return m
}
