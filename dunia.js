// DUNIA 3D: papan, pulau di tengah, tokoh, bangunan, dadu, dan kamera.
(function () {
  const T = window.THREE, { PETAK, WILAYAH } = window.KN;
  const TOKOH = [
    { nama: 'Kang Asep', kerja: 'Pedagang bakso', w: '#d8352a' }, { nama: 'Daeng Tika', kerja: 'Nelayan', w: '#1f7fd1' },
    { nama: 'Mbok Sri', kerja: 'Petani', w: '#2f9e44' }, { nama: 'Mas Bayu', kerja: 'Pengrajin batik', w: '#8a4fc7' },
  ];
  const bahan = {}, M = (w, o) => bahan[w + JSON.stringify(o || 0)] ||= new T.MeshLambertMaterial({ color: w, ...o });
  const bentuk = {}, G = (n, ...a) => bentuk[n + a] ||= new T[n + 'Geometry'](...a);
  const jala = (g, w, x = 0, y = 0, z = 0, s) => { const m = new T.Mesh(g, typeof w === 'string' ? M(w) : w); m.position.set(x, y, z); if (s) m.scale.set(...s); m.castShadow = m.receiveShadow = true; return m; };
  const kotak = (l, t, d, w, x, y, z) => jala(G('Box', l, t, d), w, x, y, z), tabung = (a, b, t, w, x, y, z, n = 14) => jala(G('Cylinder', a, b, t, n), w, x, y, z), bola = (r, w, x, y, z, s) => jala(G('Sphere', r, 16, 12), w, x, y, z, s), kerucut = (r, t, w, x, y, z, n = 14) => jala(G('Cone', r, t, n), w, x, y, z);
  const grup = (...a) => { const g = new T.Group(); a.forEach(x => g.add(x)); return g; };

  // ---------- Gambar petak ----------
  const L = 1, D = 1.35, S = 230;
  function ikon(c, t, w, h) { // gambar kecil khas tiap tempat, w x h
    const R = (f, x, y, a, b) => { c.fillStyle = f; c.fillRect(x * w, y * h, a * w, b * h); }, P = (f, ...q) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i] * w, q[i + 1] * h); c.fill(); }, O = (f, x, y, r, r2 = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * w, y * h, r * w, r2 * w, 0, 0, 7); c.fill(); };
    const Z = (f, l, ...q) => { c.strokeStyle = f; c.lineWidth = l * w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i] * w, q[i + 1] * h); c.stroke(); };
    const langit = (a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); }, laut = (y, f = '#1597ad') => { R(f, 0, y, 1, 1 - y); R('#6fd0d8', .1, y + .08, .25, .02); R('#6fd0d8', .6, y + .14, .28, .02); }, palem = (x, y) => { Z('#7a4a22', .035, x, y, x + .03, y - .32); for (const a of [-2.7, -2, -1.2, -.5, .1]) Z('#1f8a3f', .035, x + .03, y - .32, x + .03 + Math.cos(a) * .14, y - .32 + Math.sin(a) * .1 + .05); };
    const G = {
      Medan() { langit('#ffd98a', '#fff3cf'); R('#4aa34a', 0, .85, 1, .15); R('#f5c52e', .1, .5, .8, .35); R('#e0a21a', .38, .4, .24, .45); O('#26323f', .5, .4, .12); O('#26323f', .2, .5, .07); O('#26323f', .8, .5, .07); for (let i = 0; i < 7; i++) i !== 3 && P('#8a4a12', .14 + i * .11, .85, .14 + i * .11, .64, .175 + i * .11, .58, .21 + i * .11, .64, .21 + i * .11, .85); R('#5a2d0c', .46, .6, .08, .25); },
      Palembang() { langit('#8fd8ea', '#e2f6f4'); laut(.72, '#a5784a'); for (const x of [.24, .68]) { R('#d02c22', x, .15, .035, .62); R('#d02c22', x + .09, .15, .035, .62); R('#a81f18', x, .2, .12, .06); } R('#d02c22', 0, .55, 1, .06); Z('#a81f18', .015, 0, .5, .28, .2, .5, .48, .74, .2, 1, .5); },
      Belitung() { langit('#7fd6ee', '#dff7f5'); laut(.62); R('#fff', .68, .15, .12, .5); R('#d8352a', .68, .27, .12, .1); R('#d8352a', .68, .47, .12, .08); P('#26323f', .65, .15, .74, .05, .83, .15); O('#b9b1a4', .28, .68, .23, .2); O('#d3cbbd', .24, .62, .13, .1); O('#a39a8c', .74, .76, .2, .13); },
      'Kota Tua'() { langit('#bfe3ee', '#f6f3e6'); R('#c9b28e', 0, .84, 1, .16); R('#fdfaf0', .08, .42, .84, .43); P('#b8472c', .04, .42, .15, .26, .85, .26, .96, .42); R('#fdfaf0', .44, .12, .12, .16); P('#b8472c', .42, .13, .5, .03, .58, .13); for (let i = 0; i < 6; i++) { R('#2f6b52', .13 + i * .13, .48, .07, .12); R('#2f6b52', .13 + i * .13, .66, .07, .12); } R('#5a2d0c', .45, .66, .1, .19); },
      Bandung() { langit('#a7dcf0', '#eef8ea'); O('#6fae6b', .2, .84, .35, .28); O('#5c9c5a', .85, .86, .35, .25); R('#fbf6e6', .12, .52, .76, .33); P('#6a4a30', .06, .52, .18, .38, .82, .38, .94, .52); P('#8a6240', .32, .38, .4, .24, .6, .24, .68, .38); Z('#26323f', .02, .5, .24, .5, .06); for (const y of [.09, .13, .17]) O('#d8a31a', .5, y, .025); for (let i = 0; i < 7; i++) R('#7fb6c6', .16 + i * .1, .58, .06, .2); },
      Braga() { langit('#29335e', '#e98f5a'); R('#e8c89a', 0, .3, .36, .7); R('#c9694c', .66, .24, .34, .76); for (const y of [.38, .56, .74]) { R('#ffe9a3', .06, y, .09, .1); R('#ffe9a3', .21, y, .09, .1); R('#ffe9a3', .74, y, .08, .1); R('#ffe9a3', .87, y, .08, .1); } P('#5b5a66', .4, 1, .47, .62, .55, .62, .66, 1); Z('#1b1f2e', .025, .5, .95, .5, .32); O('#ffd84a', .5, .28, .07); O('#fff7cf', .5, .28, .035); },
      Malioboro() { langit('#ffc98a', '#fff0cf'); R('#8a8578', 0, .84, 1, .16); R('#fbfaf2', .4, .5, .2, .35); R('#d8a31a', .37, .47, .26, .04); P('#fbfaf2', .43, .47, .47, .16, .53, .16, .57, .47); P('#d8a31a', .47, .16, .5, .04, .53, .16); R('#d8a31a', .34, .8, .32, .05); R('#1f7a4d', .06, .36, .22, .1); R('#26323f', .16, .46, .02, .38); R('#1f7a4d', .72, .36, .22, .1); R('#26323f', .82, .46, .02, .38); },
      Surabaya() { langit('#8fd0ea', '#f2f8ee'); R('#6aa84f', 0, .82, 1, .18); P('#f4efe2', .42, .84, .46, .16, .5, .06, .54, .16, .58, .84); P('#cfc7b4', .5, .06, .54, .16, .58, .84, .5, .84); for (let i = 0; i < 6; i++) R('#b3aa94', .44, .3 + i * .08, .12, .012); R('#c9502f', .1, .72, .2, .12); R('#c9502f', .7, .72, .2, .12); },
      Denpasar() { langit('#ffb27a', '#ffe7bd'); R('#5a9e4b', 0, .86, 1, .14); for (const d of [-1, 1]) { P('#a8502e', .5 + d * .08, .86, .5 + d * .08, .12, .5 + d * .16, .3, .5 + d * .22, .36, .5 + d * .26, .56, .5 + d * .34, .62, .5 + d * .38, .86); for (const [x, y] of [[.12, .36], [.17, .5], [.22, .64]]) R('#e8b46a', .5 + (d > 0 ? x - .03 : -x - .07), y, .1, .03); } palem(.9, .88); },
      Mataram() { langit('#9adcf0', '#eef7e4'); P('#58788f', .02, .8, .42, .16, .52, .22, .6, .15, 1, .8); P('#fff', .33, .3, .42, .16, .52, .22, .6, .15, .69, .29, .58, .27, .5, .33, .42, .27); O('#1597ad', .5, .82, .34, .09); R('#4f9a49', 0, .88, 1, .12); P('#7a4a22', .62, .84, .66, .68, .82, .68, .86, .84); P('#a87a3a', .58, .7, .74, .52, .9, .7); },
      Komodo() { langit('#8fdcf0', '#e8f8f4'); laut(.6); P('#8aa64a', 0, .62, .2, .3, .38, .5, .6, .22, .84, .46, 1, .36, 1, .64, 0, .64); P('#f2a5ae', 0, .64, .4, .62, .7, .7, .35, .76, 0, .8); Z('#5d6b3a', .09, .25, .84, .62, .84); Z('#5d6b3a', .05, .25, .84, .08, .9); O('#5d6b3a', .72, .8, .08, .05); Z('#5d6b3a', .04, .35, .86, .32, .94); Z('#5d6b3a', .04, .57, .86, .6, .94); O('#fff', .73, .78, .012); },
      Pontianak() { langit('#ffd48a', '#fff5d6'); R('#4aa34a', 0, .84, 1, .16); R('#26323f', .4, .42, .04, .44); R('#26323f', .56, .42, .04, .44); R('#26323f', .485, .3, .03, .56); c.strokeStyle = '#26323f'; c.lineWidth = .035 * w; c.beginPath(); c.arc(.5 * w, .27 * h, .15 * w, 0, 7); c.stroke(); c.beginPath(); c.ellipse(.5 * w, .27 * h, .15 * w, .05 * w, 0, 0, 7); c.stroke(); Z('#d8352a', .03, .22, .27, .78, .27); P('#d8352a', .78, .2, .9, .27, .78, .34); },
      Balikpapan() { langit('#f7a072', '#ffe3bd'); laut(.76, '#20708a'); for (const x of [.14, .4]) { R('#e9edf0', x, .5, .22, .28); O('#cfd6db', x + .11, .5, .11, .04); R('#d8352a', x, .6, .22, .05); } R('#5b6470', .7, .22, .05, .56); R('#5b6470', .82, .34, .05, .44); O('#ffb01f', .725, .15, .05, .08); O('#fff1a8', .725, .17, .025, .04); },
      Derawan() { langit('#22b3c1', '#0a7f96'); P('#f2d9a0', 0, 1, .25, .84, .7, .88, 1, .8, 1, 1); O('#2f8f4e', .5, .5, .24, .2); O('#7bc46a', .42, .44, .07); O('#7bc46a', .57, .42, .07); O('#7bc46a', .5, .57, .08); O('#9ad27c', .8, .42, .08, .07); O('#26323f', .82, .4, .012); for (const [x, y] of [[.27, .3], [.68, .27], [.3, .72], [.68, .72]]) O('#9ad27c', x, y, .1, .045); },
      Manado() { langit('#1ea7d0', '#0d5f94'); P('#0a4a78', 0, 1, 0, .8, .4, .88, 1, .76, 1, 1); Z('#ff6b6b', .05, .2, .9, .2, .68, .12, .58); Z('#ff6b6b', .05, .2, .72, .3, .6); Z('#ffb01f', .05, .8, .9, .8, .7, .9, .6); O('#ffc93c', .5, .42, .2, .15); P('#ffc93c', .32, .42, .16, .28, .16, .56); R('#fff', .52, .28, .05, .28); R('#26323f', .42, .29, .05, .26); O('#26323f', .62, .38, .02); },
      Makassar() { langit('#ffb36b', '#ffe9c2'); laut(.72); P('#6a3a1c', .12, .7, .9, .66, .78, .84, .24, .84); Z('#4a2712', .025, .38, .7, .38, .14); Z('#4a2712', .025, .62, .7, .62, .2); for (const [x, y] of [[.38, .14], [.62, .2]]) { P('#fffaf0', x + .02, y, x + .02, .62, x + .2, .62); } P('#fffaf0', .35, .18, .35, .62, .14, .64); P('#f0dcc0', .1, .66, .33, .3, .33, .64); },
      Losari() { langit('#e8553a', '#ffd27a'); O('#fff2b0', .5, .56, .2); laut(.58, '#b2482f'); R('#ffd27a', .36, .62, .28, .025); R('#ffd27a', .4, .7, .2, .025); R('#3a2430', 0, .86, 1, .14); for (let i = 0; i < 9; i++) R('#3a2430', .04 + i * .115, .78, .02, .1); R('#3a2430', 0, .77, 1, .02); },
      Ambon() { langit('#8fd8d0', '#eefaf0'); R('#5a9e4b', 0, .86, 1, .14); Z('#8a2f1f', .05, .18, .88, .18, .2, .82, .2, .82, .88); O('#c98a12', .5, .5, .24); O('#f2c23a', .5, .5, .2); O('#c98a12', .5, .5, .09); O('#ffe08a', .5, .5, .06); Z('#5a2d0c', .012, .38, .22, .38, .34); Z('#5a2d0c', .012, .62, .22, .62, .34); },
      Ternate() { langit('#9adcf0', '#e8f7f2'); P('#4d6f58', .04, .72, .44, .16, .56, .16, .96, .72); P('#7d5a48', .34, .3, .44, .16, .56, .16, .66, .3, .5, .36); O('#f3f3f3', .52, .11, .08, .05); O('#f3f3f3', .62, .07, .06, .04); laut(.72); Z('#6a3a1c', .02, .2, .98, .24, .8); for (const [x, y] of [[.18, .8], [.25, .76], [.31, .82]]) O('#b8321f', x, y, .035); },
      'Raja Ampat'() { langit('#7fdcee', '#d9f7f4'); laut(.5, '#0fb2b8'); for (const [x, y, r] of [[.2, .55, .15], [.52, .5, .2], [.84, .58, .14], [.34, .78, .15], [.72, .82, .17]]) { O('#0a8d95', x, y + .07, r * 1.15, r * .35); O('#8a8f7a', x, y + .02, r, r * .5); O('#2f8a45', x, y - .06, r * .96, r * .75); O('#58b05c', x - r * .25, y - .12, r * .45, r * .3); } },
      Merauke() { langit('#ffc27a', '#fff1cc'); R('#c9a24a', 0, .76, 1, .24); O('#9a5a34', .3, .6, .13, .3); O('#b56f43', .27, .5, .07, .2); O('#9a5a34', .46, .72, .09, .18); Z('#7a4a26', .1, .66, .74, .82, .72); Z('#7a4a26', .03, .66, .78, .65, .92); Z('#7a4a26', .03, .82, .76, .83, .92); Z('#7a4a26', .05, .83, .7, .88, .55); O('#7a4a26', .89, .53, .045); Z('#5a3216', .016, .88, .48, .82, .34, .8, .26); Z('#5a3216', .016, .9, .48, .95, .34, .93, .26); },
      Jayapura() { langit('#8fd8ee', '#e9f8ee'); O('#4f9a49', .1, .66, .3, .22); O('#3f8a42', .92, .66, .32, .26); laut(.68); c.strokeStyle = '#d8352a'; c.lineWidth = .045 * w; for (const x of [.32, .68]) { c.beginPath(); c.arc(x * w, .68 * h, .18 * w, Math.PI, 0); c.stroke(); for (let i = -2; i < 3; i++) R('#d8352a', x + i * .06 - .006, .5, .012, .14); } R('#5b6470', 0, .62, 1, .045); },
    };
    const J = {
      mulai() { langit('#ffd24a', '#ff9a3c'); P('#d8352a', .2, .16, .74, .16, .9, .32, .74, .48, .2, .48); R('#7a4a22', .16, .1, .06, .82); },
      ronda() { langit('#17224d', '#3a4a86'); O('#fff2b0', .8, .2, .1); O('#1b2856', .76, .17, .09); R('#6a3a1c', .24, .45, .05, .47); R('#6a3a1c', .71, .45, .05, .47); P('#b8472c', .12, .48, .5, .2, .88, .48); R('#8a5a2b', .2, .72, .6, .08); Z('#d9a75a', .09, .5, .52, .5, .66); R('#5a2d0c', .485, .54, .03, .1); },
      kopi() { langit('#7a4a2a', '#c98a4a'); O('#fff', .46, .8, .34, .07); P('#fff', .22, .45, .7, .45, .62, .78, .3, .78); c.strokeStyle = '#fff'; c.lineWidth = .05 * w; c.beginPath(); c.arc(.7 * w, .57 * h, .09 * w, 0, 7); c.stroke(); O('#3a1f10', .46, .45, .24, .05); Z('#fff8', .03, .38, .36, .42, .28, .36, .2, .4, .12); Z('#fff8', .03, .54, .36, .58, .28, .52, .2, .56, .12); },
      mudik() { langit('#8fd8ee', '#e9f8d8'); R('#5b6470', 0, .8, 1, .2); R('#d8352a', .08, .34, .84, .4); R('#fff', .08, .56, .84, .05); for (let i = 0; i < 4; i++) R('#bfe9f5', .14 + i * .19, .4, .14, .13); R('#c9a24a', .16, .22, .3, .12); R('#2f7fb8', .5, .24, .2, .1); O('#26323f', .27, .77, .08); O('#26323f', .73, .77, .08); },
      kabar() { langit('#1f7fd1', '#5ab4ee'); P('#fff', .2, .42, .62, .2, .62, .74, .2, .54); R('#ffd24a', .12, .4, .1, .16); Z('#fff', .045, .3, .56, .34, .76); Z('#ffd24a', .04, .72, .36, .84, .28); Z('#ffd24a', .04, .74, .48, .88, .48); Z('#ffd24a', .04, .72, .6, .84, .68); },
      gotong() { langit('#f08a24', '#ffc04a'); R('#7a4a22', .1, .5, .8, .07); for (const [x, f] of [[.2, '#d8352a'], [.5, '#1f7fd1'], [.8, '#2f9e44']]) { O('#8a5230', x, .3, .08); P(f, x - .1, .9, x - .08, .46, x + .08, .46, x + .1, .9); Z('#8a5230', .04, x - .08, .5, x - .06, .38); } P('#b8472c', .3, .14, .5, .02, .7, .14); },
    };
    (G[PETAK[t].n] || J[PETAK[t].j])();
  }
  const uangPendek = n => n >= 1000 ? (n / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt' : n + ' rb';
  function kanvasPetak(t, w, h) {
    const e = document.createElement('canvas'), c = e.getContext('2d'), x = PETAK[t], W = e.width = w * S, H = e.height = h * S, sudut = t % 8 === 0;
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); const kepala = sudut ? 0 : 52, kaki = x.h ? 50 : 0;
    const tulis = (s, y, u, f) => { do c.font = `800 ${u}px Grandstander,"Trebuchet MS",sans-serif`; while (c.measureText(s).width > W - 16 && u-- > 12); c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, W / 2, y); };
    c.save(); c.translate(0, kepala); c.beginPath(); c.rect(0, 0, W, H - kepala - kaki); c.clip(); ikon(c, t, W, H - kepala - kaki); c.restore();
    if (sudut) { c.fillStyle = '#fffaf0'; c.fillRect(0, H - 66, W, 66); tulis(x.n, H - 31, 50, '#1b2450'); }
    else { c.fillStyle = x.w ? WILAYAH[x.w][1] : x.j === 'kabar' ? '#155fa0' : '#b85c0c'; c.fillRect(0, 0, W, kepala); tulis(x.w ? x.n : x.j === 'kabar' ? 'Kabar' : 'Gotong', 28, 42, '#fff'); if (kaki) tulis(uangPendek(x.h), H - 23, 36, '#1b2450'); }
    c.strokeStyle = '#1b2450'; c.lineWidth = 6; c.strokeRect(0, 0, W, H); return e;
  }
  const posisi = t => { const s = t >> 3, k = t % 8, a = 4.175, q = k ? k - 4 : -a; return [[k ? q : -a, a], [a, k ? -q : a], [k ? -q : a, -a], [-a, k ? q : -a]][s]; };
  const kedalam = t => [[0, -1], [-1, 0], [0, 1], [1, 0]][t >> 3];

  // ---------- Tokoh ----------
  function tokoh(i) {
    const kulit = ['#c98a5b', '#a8683f', '#b97a4c', '#c4875a'][i], w = TOKOH[i].w, g = new T.Group();
    g.add(tabung(.2, .23, .07, '#1b2450', 0, .035, 0, 24), tabung(.19, .21, .05, w, 0, .09, 0, 24));
    const b = new T.Group(); b.position.y = .11; g.add(b); g.badan = b;
    b.add(tabung(.045, .05, .14, '#2c3350', -.06, .07, 0), tabung(.045, .05, .14, '#2c3350', .06, .07, 0), jala(G('Capsule', .12, .12, 6, 14), i === 3 ? batik() : w, 0, .26, 0));
    b.add(jala(G('Capsule', .036, .12, 4, 8), kulit, -.15, .27, .03), jala(G('Capsule', .036, .12, 4, 8), kulit, .15, .27, .03));
    const k = new T.Group(); k.position.y = .52; b.add(k); k.add(bola(.165, kulit, 0, 0, 0, [1, .95, .95]));
    for (const d of [-1, 1]) k.add(bola(.022, '#1c1320', d * .06, .01, .148, [1, 1.35, .6]), bola(.02, '#e8785a', d * .1, -.05, .125, [1.2, .7, .5]));
    const senyum = jala(G('Torus', .036, .009, 6, 12, Math.PI), '#6a2418', 0, -.045, .148); senyum.rotation.z = Math.PI; k.add(senyum);
    if (i === 0) { k.add(tabung(.15, .165, .1, '#fff', 0, .13, 0, 20), bola(.15, '#fff', 0, .17, 0, [1, .5, 1])); const h = jala(G('Torus', .11, .03, 8, 18), '#fff6d8', 0, .385, 0); h.rotation.x = Math.PI / 2; b.add(h, tabung(.085, .05, .06, '#f7f3ea', 0, .25, .17), bola(.028, '#8a5a3a', -.025, .29, .17), bola(.028, '#8a5a3a', .03, .29, .18), kotak(.17, .2, .02, '#fff6d8', 0, .17, .115)); }
    if (i === 1) { k.add(jala(G('Sphere', .178, 16, 12, 0, 6.3, 0, 1.75), '#2a1a1e', 0, .015, -.02), jala(G('Torus', .165, .024, 8, 20), '#ffd24a', 0, .06, -.01)); k.children.at(-1).rotation.x = 1.45; k.add(bola(.07, '#2a1a1e', 0, .02, -.19)); const d = tabung(.012, .016, .62, '#7a4a22', .19, .36, .05); d.rotation.z = -.15; b.add(d, bola(.05, '#5ab4ee', -.17, .16, .08, [.6, 1.5, 1])); }
    if (i === 2) { k.add(jala(G('Sphere', .176, 16, 12, 0, 6.3, 0, 1.6), '#8f8a92', 0, .01, -.02), kerucut(.27, .17, '#e2bd6a', 0, .17, 0, 24), kerucut(.12, .08, '#c99a3f', 0, .225, 0, 24)); const p = grup(); for (let q = 0; q < 6; q++) { const r = tabung(.007, .007, .26, '#8fb83a', (q - 2.5) * .012, 0, 0, 5); r.rotation.z = (2.5 - q) * .1; p.add(r, bola(.018, '#f2c23a', (q - 2.5) * .035, .14, 0, [1, 1.8, 1])); } p.position.set(-.19, .3, .08); b.add(p); }
    if (i === 3) { k.add(jala(G('Sphere', .18, 16, 12, 0, 6.3, 0, 1.45), batik(), 0, .025, -.01), bola(.045, '#5a3216', 0, .04, -.18)); const f = kerucut(.06, .09, '#e9b949', 0, .15, .1, 4); f.rotation.x = .3; k.add(f); b.add(kotak(.2, .15, .015, batik(), .17, .2, .11), tabung(.008, .012, .16, '#7a4a22', -.16, .34, .09)); }
    return g;
  }
  let _b; const batik = () => _b ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 64; const c = e.getContext('2d'); c.fillStyle = '#6a35a8'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#ffd98a'; c.lineWidth = 4; for (const [x, y] of [[16, 16], [48, 48]]) { c.beginPath(); c.ellipse(x, y, 11, 6, .8, 0, 7); c.stroke(); c.beginPath(); c.ellipse(x, y, 11, 6, -.8, 0, 7); c.stroke(); } c.fillStyle = '#ff9a5a'; c.fillRect(45, 13, 6, 6); c.fillRect(13, 45, 6, 6); const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 2); return new T.MeshLambertMaterial({ map: t }); })();

  // ---------- Bangunan: warung, toko, pasar, hotel ----------
  const limas = (l, t, d, w, x, y, z) => { const m = jala(G('Cone', .7071, 1, 4, 1), M(w, { flatShading: true }), x, y + t / 2, z, [l, t, d]); m.geometry = bentuk.limas ||= (() => { const g = new T.ConeGeometry(.7071, 1, 4, 1).toNonIndexed(); g.rotateY(Math.PI / 4); g.computeVertexNormals(); return g; })(); return m; };
  function bangunan(l, w) {
    const g = new T.Group();
    if (l === 1) { g.add(kotak(.44, .16, .2, '#a8703a', 0, .08, 0), kotak(.48, .03, .26, '#e2bd6a', 0, .17, .02)); for (const x of [-.22, .22]) g.add(kotak(.025, .42, .025, '#6a3a1c', x, .21, .12), kotak(.025, .46, .025, '#6a3a1c', x, .23, -.1)); for (let i = 0; i < 6; i++) { const k = kotak(.09, .025, .36, i % 2 ? '#fff' : w, -.225 + i * .09, .44, .02); k.rotation.x = .2; g.add(k); } g.add(bola(.035, '#d8352a', -.1, .21, .04), bola(.035, '#ffb01f', 0, .21, .04), bola(.035, '#2f9e44', .1, .21, .04)); }
    if (l === 2) g.add(kotak(.52, .32, .34, '#fff3dc', 0, .16, 0), limas(.64, .24, .46, '#b8472c', 0, .32, 0), kotak(.11, .2, .02, '#6a3a1c', -.12, .1, .175), kotak(.17, .12, .02, '#7fc8dc', .1, .17, .175), kotak(.54, .07, .04, w, 0, .3, .18));
    if (l === 3) { g.add(kotak(.8, .06, .44, '#c9b28e', 0, .03, 0)); for (const x of [-.34, -.11, .11, .34]) for (const z of [-.15, .15]) g.add(tabung(.022, .022, .3, '#fff', x, .2, z, 8)); g.add(limas(.92, .18, .56, w, 0, .34, 0), limas(.5, .18, .32, '#fff3dc', 0, .46, 0)); ['#d8352a', '#ffb01f', '#2f9e44', '#1f7fd1'].forEach((f, i) => g.add(kotak(.14, .09, .13, f, -.27 + i * .18, .105, .1))); }
    if (l === 4) { g.add(kotak(.76, .14, .46, '#e8dcc4', 0, .07, 0), kotak(.5, .92, .34, '#fffaf0', 0, .5, 0)); for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) g.add(kotak(.075, .08, .01, (x + y) % 3 ? '#4aa6c4' : '#ffd977', -.165 + x * .11, .24 + y * .145, .175)); g.add(kotak(.56, .05, .4, w, 0, .97, 0), limas(.5, .24, .36, '#b8472c', 0, .99, 0), kotak(.24, .02, .14, w, 0, .17, .24), bola(.035, '#ffd24a', 0, 1.25, 0)); }
    return g;
  }
  const bendera = w => { const k = bentuk['b' + w] ||= (() => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.26, -.08); s.lineTo(0, -.18); return new T.ShapeGeometry(s); })(); return grup(tabung(.014, .014, .5, '#5a3216', 0, .25, 0, 6), jala(k, M(w, { side: T.DoubleSide }), .01, .49, 0)); };

  // ---------- Pulau di tengah papan ----------
  function palem(x, z, s = 1) { const g = new T.Group(); for (let i = 0; i < 4; i++) g.add(tabung(.03, .036, .16, '#8a5a30', i * i * .012, .08 + i * .15, 0, 7)); for (let i = 0; i < 7; i++) { const d = jala(G('Sphere', .5, 8, 5), i % 2 ? '#2f9e44' : '#268a3a', 0, 0, 0, [.52, .035, .13]); const p = new T.Group(); d.position.x = .22; d.rotation.z = -.4; p.add(d); p.position.set(.1, .64, 0); p.rotation.y = i * .9; g.add(p); } g.add(bola(.035, '#7a4a22', .12, .58, .03), bola(.035, '#7a4a22', .07, .58, -.03)); g.position.set(x, .2, z); g.scale.setScalar(s); g.rotation.y = x * 7; return g; }
  function perahu(w) { const s = new T.Shape(); s.moveTo(-.34, .12); s.quadraticCurveTo(0, -.02, .38, .15); s.lineTo(.24, -.06); s.lineTo(-.24, -.06); const b = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .16, bevelEnabled: false }), M('#7a3f1e')); b.position.z = -.08; b.castShadow = true; const l = new T.Shape(); l.moveTo(0, 0); l.lineTo(0, .5); l.quadraticCurveTo(.16, .22, .28, 0); return grup(b, tabung(.012, .014, .6, '#4a2712', 0, .32, 0, 6), jala(new T.ShapeGeometry(l), M(w, { side: T.DoubleSide }), .02, .09, 0), jala(new T.ShapeGeometry(l), M('#fffaf0', { side: T.DoubleSide }), -.02, .12, 0, [-.75, .8, 1])); }
  function gumpal(jari, tepi, y, tinggi, w, acak) { const s = new T.Shape(), n = 64; const q = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = jari * (1 + Math.sin(a * 3 + acak) * tepi + Math.sin(a * 5 + acak * 2) * tepi * .6); q.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r)); } s.setFromPoints(q); const g = new T.ExtrudeGeometry(s, { depth: tinggi, bevelEnabled: true, bevelSize: .06, bevelThickness: .04, bevelSegments: 2, steps: 1 }); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, M(w)); m.position.y = y; m.receiveShadow = m.castShadow = true; return m; }

  window.Dunia = { TOKOH, uangPendek, kanvasPetak, posisi, buat };
  function buat(kanvas, rendahGerak) {
    const R = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }), hp = Math.min(devicePixelRatio || 1, 2);
    R.setPixelRatio(hp); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const A = new T.Scene(); A.background = new T.Color('#35bfc4'); A.fog = new T.Fog('#7fdcdc', 26, 60);
    A.add(new T.HemisphereLight('#fff8e6', '#5aa6a0', 2.1)); const mata = new T.DirectionalLight('#fff0cf', 2.6); mata.position.set(-6, 11, 5); mata.castShadow = true; mata.shadow.mapSize.set(2048, 2048); Object.assign(mata.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, far: 30 }); mata.shadow.bias = -.0008; mata.shadow.normalBias = .02; A.add(mata);
    const K = new T.PerspectiveCamera(34, 1, .5, 90);
    // laut
    const le = document.createElement('canvas'); le.width = le.height = 256; { const c = le.getContext('2d'); c.fillStyle = '#23adb8'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#4cc7cc'; c.lineWidth = 5; c.lineCap = 'round'; for (const [x, y] of [[30, 40], [150, 80], [70, 150], [190, 200], [110, 230]]) { c.beginPath(); c.arc(x, y, 18, .5, 2.6); c.stroke(); c.beginPath(); c.arc(x + 32, y, 18, .5, 2.6); c.stroke(); } }
    const lt = new T.CanvasTexture(le); lt.colorSpace = T.SRGBColorSpace; lt.wrapS = lt.wrapT = T.RepeatWrapping; lt.repeat.set(26, 26); const laut = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshLambertMaterial({ map: lt })); laut.rotation.x = -Math.PI / 2; laut.position.y = -.5; A.add(laut);
    const lt2 = lt.clone(); lt2.repeat.set(3, 3);
    // alas papan bertepi motif
    const te = document.createElement('canvas'); te.width = 128; te.height = 32; { const c = te.getContext('2d'); c.fillStyle = '#b5301f'; c.fillRect(0, 0, 128, 32); c.fillStyle = '#ffd24a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 32, 30); c.lineTo(i * 32 + 16, 5); c.lineTo(i * 32 + 32, 30); c.fill(); } c.fillStyle = '#1b2450'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 32 + 8, 30); c.lineTo(i * 32 + 16, 16); c.lineTo(i * 32 + 24, 30); c.fill(); } }
    const tt = new T.CanvasTexture(te); tt.colorSpace = T.SRGBColorSpace; tt.wrapS = T.RepeatWrapping; tt.repeat.x = 9; const tepi = new T.MeshLambertMaterial({ map: tt }), alas = new T.Mesh(new T.BoxGeometry(10.1, .5, 10.1), [tepi, tepi, M('#f2d28c'), M('#8a4a22'), tepi, tepi]); alas.position.y = -.26; alas.receiveShadow = true; A.add(alas);
    const pasir = gumpal(7.3, .05, -.62, .1, '#f6dfa6', 1); A.add(pasir); for (const [x, z, s] of [[-6, 4.9, 1.3], [6.2, -4.6, 1.4], [5.7, 5.2, 1.1], [-6.1, -4.7, 1.2]]) { const q = palem(x, z, s); q.position.y = -.5; A.add(q); }
    for (const [x, z, r] of [[-13, -12, 2.2], [11, -15, 3], [14, 4, 1.7], [-14, 5, 1.8], [0, -19, 3.4]]) { const g = grup(gumpal(r, .09, -.55, .2, '#f6dfa6', x), gumpal(r * .8, .09, -.35, .4, '#58b05c', x), palem(r * .3, r * .2, 1.6), palem(-r * .4, 0, 1.4)); g.position.set(x, 0, z); A.add(g); }
    // petak
    const petakJala = [], garis = [], tanda = [], bangun = [];
    PETAK.forEach((x, t) => {
      const [px, pz] = posisi(t), s = t >> 3, sudut = t % 8 === 0, w = sudut ? D : s % 2 ? D : L, d = sudut ? D : s % 2 ? L : D;
      const tx = new T.CanvasTexture(kanvasPetak(t, w, d)); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
      const sisi = M('#e8d3a4'), m = new T.Mesh(G('Box', w - .03, .1, d - .03), [sisi, sisi, new T.MeshLambertMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .12 }), sisi, sisi, sisi]); m.position.set(px, .04, pz); m.receiveShadow = true; m.userData.t = t; A.add(m); petakJala[t] = m;
      if (x.h) { const [ix, iz] = kedalam(t), g = new T.Group(); g.position.set(px + ix * 1.02, 0, pz + iz * 1.02); const r = jala(G('Box', ix ? .62 : .92, .06, ix ? .92 : .62), M('#9ccc5a'), 0, .02, 0); g.add(r); A.add(g); garis[t] = r; const b = new T.Group(); b.position.y = .05; g.add(b); bangun[t] = b; const n = new T.Group(); g.add(n); n.position.set(ix ? 0 : .36, .05, ix ? .34 : .16); tanda[t] = n; }
    });
    // pulau tengah
    const air = new T.Mesh(new T.BoxGeometry(5.5, .05, 5.5), new T.MeshLambertMaterial({ map: lt2 })); air.position.y = 0; air.receiveShadow = true; A.add(air);
    const P = new T.Group(); A.add(P); P.add(gumpal(1.95, .07, .02, .05, '#f6dfa6', 2), gumpal(1.68, .08, .08, .07, '#79bd4f', 2));
    const gunung = jala(new T.LatheGeometry([[1.08, 0], [.8, .35], [.55, .85], [.36, 1.35], [.25, 1.6], [.2, 1.62], [.12, 1.46], [0, 1.44]].map(q => new T.Vector2(...q)), 18), M('#4f7f58', { flatShading: true }), -.55, .16, -.85); P.add(gunung, tabung(.19, .19, .03, new T.MeshBasicMaterial({ color: '#ff7a2f' }), -.55, 1.62, -.85), jala(new T.LatheGeometry([[.58, .83], [.38, 1.36], [.27, 1.62], [.2, 1.65]].map(q => new T.Vector2(...q)), 9), M('#8a6a52', { flatShading: true }), -.55, .17, -.85));
    const asap = [0, 1, 2].map(i => { const a = bola(.16, new T.MeshLambertMaterial({ color: '#fff', transparent: true, opacity: .8 }), -.55, 1.9, -.85); a.castShadow = false; P.add(a); return a; });
    ['#4f9f3a', '#7cc24a', '#a4d65a', '#c9e36a'].forEach((f, i) => { const q = gumpal(.68 - i * .15, .07, .14 + i * .1, .06, f, 5); q.position.x = .85 + i * .05; q.position.z = -.75 - i * .06; P.add(q); });
    { const r = grup(kotak(.62, .26, .46, '#a8662f', 0, .19, 0), kotak(.74, .06, .58, '#d9c39a', 0, .03, 0), limas(1, .22, .8, '#8a3f22', 0, .32, 0), limas(.5, .34, .36, '#a24c2a', 0, .46, 0), kotak(.12, .2, .02, '#4a2712', 0, .16, .235)); r.position.set(-1.05, .17, .25); r.rotation.y = .5; P.add(r); }
    P.add(tabung(.8, .84, .05, '#e9c98e', .35, .19, .75, 36), tabung(.68, .68, .055, '#d8352a', .35, .192, .75, 36), tabung(.62, .62, .06, '#fff3dc', .35, .194, .75, 36));
    for (const [x, z, s] of [[-1.5, -.25, .9], [1.5, .1, 1], [-.75, 1.25, .9], [1.45, 1.05, .8], [.25, -1.5, .9], [-1.5, .95, .75]]) P.add(palem(x, z, s));
    const kapal = ['#d8352a', '#ffb01f', '#1f7fd1'].map((f, i) => { const q = perahu(f); A.add(q); q.sudut = i * 2.1; return q; }), jauh = ['#d8352a', '#ffb01f'].map((f, i) => { const q = perahu(f); q.scale.setScalar(2.2); A.add(q); q.sudut = 1 + i * 3; return q; });
    const awan = [[-7, 5, -9], [8, 6, -12], [1, 6.5, -16]].map(([x, y, z]) => { const m = new T.MeshLambertMaterial({ color: '#fff', emissive: '#bfe9ea', emissiveIntensity: .3 }), g = grup(bola(.9, m, 0, 0, 0, [1.3, .7, 1]), bola(.7, m, 1.1, -.1, 0, [1.2, .7, 1]), bola(.6, m, -1.1, -.1, 0, [1.2, .7, 1])); g.children.forEach(q => q.castShadow = false); g.position.set(x, y, z); A.add(g); return g; });
    // dadu
    const muka = n => { const e = document.createElement('canvas'); e.width = e.height = 128; const c = e.getContext('2d'); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 128, 128); c.fillStyle = n === 1 ? '#d8352a' : '#1b2450'; const q = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n]; q.forEach(([x, y]) => { c.beginPath(); c.arc(64 + x * 34, 64 + y * 34, n === 1 ? 20 : 13, 0, 7); c.fill(); }); const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .15 }); };
    const mk = [1, 6, 2, 5, 3, 4].map(muka), dadu = [0, 1].map(() => { const m = new T.Mesh(G('Box', .36, .36, .36), mk); m.castShadow = true; m.visible = false; A.add(m); return m; }); // +x1 -x6 +y2 -y5 +z3 -z4
    const hadap = { 1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] };
    const cincin = new T.Mesh(new T.RingGeometry(.27, .36, 32), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9 })); cincin.rotation.x = -Math.PI / 2; A.add(cincin);
    const sorot = [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(.5, .035, 6, 4), new T.MeshBasicMaterial({ color: '#ffd24a' })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 4; m.visible = false; A.add(m); return m; });
    const umbul = grup(); for (let i = 0; i < 4; i++) { const u = grup(tabung(.012, .012, .8, '#5a3216', 0, .4, 0, 6), kotak(.1, .5, .01, ['#d8352a', '#ffd24a', '#2f9e44', '#1f7fd1'][i], .06, .52, 0)); u.position.set(i % 2 ? .42 : -.42, .05, i > 1 ? .26 : -.26); umbul.add(u); } umbul.visible = false; A.add(umbul);

    // ---------- gerak ----------
    let cepat = 1; const gerak = new Set(), tunggu = (ms, f, e = x => x) => new Promise(r => { if (rendahGerak && !f) ms *= .5; const g = { t: 0, ms: Math.max(1, ms), f, e, r }; gerak.add(g); });
    const halus = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, pantul = x => { const a = 7.5625, b = 2.75; return x < 1 / b ? a * x * x : x < 2 / b ? a * (x -= 1.5 / b) * x + .75 : x < 2.5 / b ? a * (x -= 2.25 / b) * x + .9375 : a * (x -= 2.625 / b) * x + .984375; };
    let orang = [];
    const tempat = (i, t, n = 4) => { const [x, z] = posisi(t), a = n < 2 ? 0 : .23; return [x + (i % 2 ? a : -a), z + (i > 1 ? a : -a) + .08]; };
    const letak = i => { const o = orang[i], [x, z] = tempat(i, o.pos); o.g.position.set(x, .09, z); };
    // kamera
    const kam = { dekat: true, x: 0, z: 0, lebar: 11, sx: 0, sz: 0, sl: 11, seret: false, atas: 0, bawah: 0, kiri: 0, putar: 0, menu: true, e: 1 };
    const fokus = (x, z, l = 5.2) => { if (kam.seret) return; if (kam.dekat) { kam.sx = x * .86; kam.sz = z * (z > 0 ? .64 : .86); kam.sl = l; } else { kam.sx = 0; kam.sz = 0; kam.sl = 11.2; } };
    let W = 0, H = 0;
    function ukur() { const w = kanvas.clientWidth, h = kanvas.clientHeight; if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); } }
    function aturKamera(dt) {
      const q = 1 - Math.exp(-dt * 4.2); kam.x += (kam.sx - kam.x) * q; kam.z += (kam.sz - kam.z) * q; kam.lebar += (kam.sl - kam.lebar) * q;
      const tb = Math.max(200, H - kam.atas - kam.bawah), asp = (W - kam.kiri) / tb, tn = Math.tan(17 * Math.PI / 180), jw = kam.lebar / 2 / (tn * asp), jh = kam.lebar * .47 / tn, j = Math.max(jw, jh) * H / tb * (kam.menu ? .92 : 1);
      kam.e += ((kam.dekat && !kam.menu ? .93 : W < H ? 1.12 : .98) - kam.e) * q; A.fog.near = j * 1.35; A.fog.far = j * 3.2; const e = kam.e, p = kam.putar; K.aspect = W / H; K.position.set(kam.x + Math.sin(p) * Math.cos(e) * j, Math.sin(e) * j, kam.z + Math.cos(p) * Math.cos(e) * j); K.lookAt(kam.x, 0, kam.z); K.setViewOffset(W, H, -kam.kiri / 2, (kam.bawah - kam.atas) / 2, W, H); K.updateProjectionMatrix();
    }
    let waktu = 0, akhir = 0, hidup = true;
    function gambar(now) {
      const dt = Math.min(.05, (now - akhir) / 1000 || .016); akhir = now; waktu += dt; ukur();
      for (const g of [...gerak]) { g.t += dt * 1000 * cepat; const x = Math.min(1, g.t / g.ms); g.f && g.f(g.e(x)); if (x >= 1) { gerak.delete(g); g.r(); } }
      if (!rendahGerak) { lt.offset.y = waktu * .02; lt2.offset.x = waktu * .02; asap.forEach((a, i) => { const x = (waktu * .22 + i / 3) % 1; a.position.set(-.55 + x * .5, 1.75 + x * 1.1, -.85); a.scale.setScalar(.5 + x * 1.3); a.material.opacity = .8 * (1 - x); }); awan.forEach((a, i) => a.position.x += Math.sin(waktu * .1 + i) * .002); orang.forEach((o, i) => { if (o.g.visible) o.g.badan.scale.y = 1 + Math.sin(waktu * 3 + i) * .015; }); umbul.children.forEach((u, i) => u.rotation.y = Math.sin(waktu * 2 + i) * .3); if (kam.menu) kam.putar = Math.sin(waktu * .12) * .35; }
      kapal.forEach((q, i) => { const a = q.sudut + waktu * .06; q.position.set(Math.cos(a) * 2.35, .07 + Math.sin(waktu * 1.6 + i) * .015, Math.sin(a) * 2.35); q.rotation.y = -a - Math.PI / 2; }); jauh.forEach((q, i) => { const a = q.sudut + waktu * .02; q.position.set(Math.cos(a) * 9.5, -.35, Math.sin(a) * 9.5); q.rotation.y = -a - Math.PI / 2; });
      cincin.scale.setScalar(1 + Math.sin(waktu * 5) * .07); sorot.forEach(m => m.scale.setScalar(1 + Math.sin(waktu * 5) * .06)); aturKamera(dt); if (!D3.tanpaGambar) R.render(A, K);
    }
    const putaran = n => { if (hidup) gambar(n); requestAnimationFrame(putaran); };

    const D3 = {
      kam, gambar, tunggu: ms => tunggu(ms), mulaiGambar() { requestAnimationFrame(putaran); }, set hidup(v) { hidup = v; }, set cepat(v) { cepat = v; }, fokus,
      fokusPetak(t, l) { const [x, z] = posisi(t); fokus(x, z, l); },
      pasang(s) { orang.forEach(o => A.remove(o.g)); orang = s.pemain.map((p, i) => { const g = tokoh(p.tokoh); A.add(g); g.visible = !p.keluar; return { g, pos: p.pos, w: TOKOH[p.tokoh].w }; }); orang.forEach((o, i) => letak(i)); this.segarkan(s); },
      kosong() { orang.forEach(o => A.remove(o.g)); orang = []; cincin.visible = false; },
      segarkan(s) { PETAK.forEach((x, t) => { if (!x.h) return; const m = s.milik[t], kunci = m.o + '|' + m.l + '|' + m.g; if (bangun[t].kunci === kunci) return; bangun[t].kunci = kunci; bangun[t].clear(); tanda[t].clear(); const w = m.o < 0 ? '#9ccc5a' : TOKOH[s.pemain[m.o].tokoh].w; garis[t].material = M(m.g ? '#8d8f94' : w); if (m.o >= 0) { tanda[t].add(bendera(m.g ? '#c9ccd1' : w)); if (m.l) { const b = bangunan(m.l, w); bangun[t].add(b); b.scale.setScalar(.92); tanda[t].visible = false; } else tanda[t].visible = true; } }); umbul.visible = s.pesta >= 0; if (s.pesta >= 0) { const [x, z] = posisi(s.pesta), [a, b] = kedalam(s.pesta); umbul.position.set(x + a * 1.02, 0, z + b * 1.02); umbul.rotation.y = a ? Math.PI / 2 : 0; } },
      giliran(i) { cincin.visible = true; const o = orang[i]; cincin.material.color.set(o.w); cincin.position.set(o.g.position.x, .1, o.g.position.z); fokus(o.g.position.x, o.g.position.z); },
      async lempar(d) {
        const ax = kam.sx * 1.0, az = kam.sz * 1.0, tx = kam.dekat ? ax * .62 : .35, tz = kam.dekat ? az * .62 : .75, yb = kam.dekat ? .75 : .42;
        await Promise.all(dadu.map((m, i) => { m.visible = true; const akhirQ = new T.Quaternion().setFromEuler(new T.Euler(...hadap[d[i]])), y = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (i ? -.3 : .35)); akhirQ.premultiply(y); const sumbu = new T.Vector3(1, .4 + i * .5, i ? -.8 : .6).normalize(), s = kam.dekat ? 1.15 : 1.7; m.scale.setScalar(s); return tunggu(rendahGerak ? 250 : 950 + i * 130, x => { const b = pantul(x); m.position.set(tx + (i ? .32 : -.32) * s / 1.15 + (1 - x) * (i ? 1.4 : 2), yb + (1 - b) * 2.6, tz + (1 - x) * 1.8); m.quaternion.copy(akhirQ).premultiply(new T.Quaternion().setFromAxisAngle(sumbu, (1 - x) ** 2 * 14)); }); })); await tunggu(420);
      },
      sembunyiDadu() { dadu.forEach(m => m.visible = false); },
      async jalan(i, jalur, langkah) { const o = orang[i]; for (const t of jalur) { const [x0, , z0] = o.g.position.toArray(), [x, z] = tempat(i, t); o.pos = t; langkah && langkah(t); fokus(x, z, 4.8); const a = Math.atan2(x - x0, z - z0); await tunggu(rendahGerak ? 70 : jalur.length > 12 ? 110 : 190, q => { o.g.position.set(x0 + (x - x0) * q, .09 + Math.sin(q * Math.PI) * .32, z0 + (z - z0) * q); o.g.badan.rotation.y = a * .6; cincin.position.set(o.g.position.x, .1, o.g.position.z); }); } o.g.badan.rotation.y = 0; },
      async terbang(i, t) { const o = orang[i], [x0, , z0] = o.g.position.toArray(), [x, z] = tempat(i, t); o.pos = t; fokus(x, z); await tunggu(700, q => { o.g.position.set(x0 + (x - x0) * q, .09 + Math.sin(q * Math.PI) * 1.8, z0 + (z - z0) * q); cincin.position.set(o.g.position.x, .1, o.g.position.z); }, halus); },
      async tumbuh(t) { const b = bangun[t].children[0] || tanda[t].children[0]; if (b) { const s = bangun[t].children[0] ? .92 : 1; await tunggu(520, q => b.scale.setScalar(Math.max(.01, s * (1 + Math.sin(q * Math.PI) * .35 * (1 - q)) * q)), halus); } },
      async lompat(i) { const o = orang[i]; await tunggu(560, q => { o.g.position.y = .09 + Math.abs(Math.sin(q * Math.PI * 2)) * .28; o.g.badan.rotation.y = q * Math.PI * 2; }); o.g.badan.rotation.y = 0; },
      async pergi(i) { const g = orang[i].g; await tunggu(700, q => { g.scale.setScalar(1 - q * .99); g.rotation.y = q * 8; }); g.visible = false; },
      sorot(a) { sorot.forEach((m, i) => { m.visible = i < a.length; if (m.visible) { const [x, z] = posisi(a[i]); m.position.set(x, .13, z); } }); },
      layar(i) { const v = orang[i].g.position.clone(); v.y += .9; v.project(K); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
      sentuh(x, y) { const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), K); const h = r.intersectObjects([...petakJala, ...garis.filter(Boolean)])[0]; if (!h) return -1; return h.object.userData.t ?? garis.indexOf(h.object); },
      geser(dx, dy) { const s = kam.lebar / W; kam.seret = true; kam.sx = Math.max(-4.6, Math.min(4.6, kam.sx - dx * s)); kam.sz = Math.max(-4.6, Math.min(4.6, kam.sz - dy * s * 1.2)); kam.x = kam.sx; kam.z = kam.sz; },
      potret() { return TOKOH.map((_, i) => { const a = new T.Scene(); a.add(new T.HemisphereLight('#fff', '#c9b08a', 2.6)); const l = new T.DirectionalLight('#fff', 2); l.position.set(-1, 2, 3); a.add(l); a.add(tokoh(i)); const k = new T.PerspectiveCamera(26, 1, .1, 10); k.position.set(.25, .75, 1.75); k.lookAt(0, .55, 0); const e = document.createElement('canvas'); e.width = e.height = 200; const bg = new T.Color(['#ffd9a8', '#c3e6ff', '#d3f0b8', '#e6d3ff'][i]); a.background = bg; R.setPixelRatio(1); R.setSize(200, 200, false); R.render(a, k); e.getContext('2d').drawImage(kanvas, 0, 0, 200, 200); R.setPixelRatio(hp); W = 0; return e.toDataURL('image/png'); }); },
      get info() { return R.info.render; },
    };
    return D3;
  }
})();
