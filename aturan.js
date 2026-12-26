// ATURAN permainan. Murni data: tanpa layar, supaya nanti bisa dipakai juga untuk main online.
// Uang dihitung dalam ribuan rupiah (1500 = 1,5 jt).
(function (root) {
  const WILAYAH = {
    sumatra: ['Sumatra', '#d8452e'], jawa: ['Jawa', '#e59a1c'], bali: ['Bali & Nusa Tenggara', '#d6408a'],
    kalimantan: ['Kalimantan', '#2e9e4f'], sulawesi: ['Sulawesi', '#2476c9'], maluku: ['Maluku', '#7a4fc4'],
    papua: ['Papua', '#8a5a2b'], kawasan: ['Kawasan', '#3c4a63'], pulau: ['Pulau', '#0a9aa6'],
  };
  const k = (n, w, h) => ({ j: 'kota', n, w, h }), w = n => ({ j: 'kawasan', n, w: 'kawasan', h: 1500 }), p = (n, h) => ({ j: 'pulau', n, w: 'pulau', h });
  const kabar = { j: 'kabar', n: 'Kabar Kampung' }, gotong = { j: 'gotong', n: 'Gotong Royong' };
  const PETAK = [
    { j: 'mulai', n: 'Mulai' }, k('Medan', 'sumatra', 800), kabar, k('Palembang', 'sumatra', 900), p('Belitung', 3000), w('Kota Tua'), k('Bandung', 'jawa', 1100), w('Braga'),
    { j: 'ronda', n: 'Ronda Malam' }, w('Malioboro'), gotong, k('Surabaya', 'jawa', 1200), k('Denpasar', 'bali', 1400), kabar, k('Mataram', 'bali', 1500), p('Komodo', 3400),
    { j: 'kopi', n: 'Warung Kopi' }, k('Pontianak', 'kalimantan', 1700), gotong, k('Balikpapan', 'kalimantan', 1800), p('Derawan', 3200), k('Manado', 'sulawesi', 2000), k('Makassar', 'sulawesi', 2100), w('Losari'),
    { j: 'mudik', n: 'Mudik' }, k('Ambon', 'maluku', 2300), kabar, k('Ternate', 'maluku', 2400), p('Raja Ampat', 3800), gotong, k('Merauke', 'papua', 2600), k('Jayapura', 'papua', 2800),
  ];
  const TINGKAT = ['Tanah kosong', 'Warung', 'Toko', 'Pasar', 'Hotel'];
  const MODAL = 12000, GAJI = 1500, TEBUSAN = 500;
  const KARTU = {
    kabar: [
      ['Dagangan laris', 'Antrean pembeli sampai ke jalan.', { u: 500 }], ['Motor mogok', 'Harus didorong sampai ke bengkel.', { u: -300 }],
      ['Menang jalan sehat', 'Nomor undianmu dipanggil panitia.', { u: 800 }], ['Hujan seharian', 'Jualan sepi, gorengan dimakan sendiri.', { u: -400 }],
      ['Kapal ke Derawan', 'Ada kursi kosong, langsung berangkat.', { ke: 20 }], ['Kereta ke Surabaya', 'Tiketnya sudah dibelikan saudara.', { ke: 11 }],
      ['Giliran jaga malam', 'Namamu ada di jadwal ronda.', { ronda: 1 }], ['Panen raya', 'Lumbung penuh, tetangga ikut senang.', { u: 600 }],
      ['Harga cabai naik', 'Sambal tetap harus ada.', { u: -250 }], ['Pulang ke awal', 'Rindu rumah, kembali ke Mulai.', { ke: 0 }],
      ['Hajatan tetangga', 'Isi amplop dan bawa pulang kue.', { u: -200 }], ['Jalan ditutup', 'Ada panggung dangdut. Mundur 3 petak.', { mundur: 3 }],
    ],
    gotong: [
      ['Arisan jatuh padamu', 'Setiap pemain menyetor 200 rb.', { tiap: 200 }], ['Iuran kampung', 'Untuk lampu jalan dan pos ronda.', { u: -300 }],
      ['Kerja bakti', 'Bayar 100 rb untuk tiap tingkat bangunanmu.', { tingkat: -100 }], ['Dibantu warga', 'Separuh Kas Gotong Royong untukmu.', { kas: .5 }],
      ['Bangun bersama', 'Satu bangunanmu naik tingkat gratis.', { bangun: 1 }], ['Traktir tetangga', 'Beri setiap pemain 100 rb.', { tiap: -100 }],
      ['Koperasi bagi hasil', 'Simpananmu berbuah.', { u: 400 }], ['Juara tujuh belasan', 'Menang balap karung.', { u: 350 }],
      ['Perbaiki jembatan', 'Semua ikut menyumbang, kamu duluan.', { u: -400 }], ['Surat bebas ronda', 'Simpan untuk dipakai nanti.', { bebas: 1 }],
    ],
  };
  const acak = s => { s.benih = (s.benih + 0x6D2B79F5) | 0; let t = Math.imul(s.benih ^ (s.benih >>> 15), 1 | s.benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kocok = (s, n) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(acak(s) * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

  const buat = o => ({
    v: 1, benih: o.benih | 0, mode: o.mode, batas: o.mode === 'cepat' ? 20 : 0, ronde: 1, giliran: 0, fase: 'lempar', lagi: false, kembar: 0, dadu: [1, 1],
    kas: 1000, pesta: -1, lanjut: '', tujuan: -1, dibangun: [], tumpuk: { kabar: [], gotong: [] }, juara: -1,
    pemain: o.pemain.map(x => ({ nama: x.nama, tokoh: x.tokoh, bot: !!x.bot, uang: MODAL, pos: 0, tahan: 0, bebas: 0, keluar: false })),
    milik: PETAK.map(() => ({ o: -1, l: 0, g: false })),
  });
  const bisaDibeli = t => PETAK[t].h > 0;
  const kumpulan = t => PETAK.map((x, i) => i).filter(i => PETAK[i].w && PETAK[i].w === PETAK[t].w);
  const lengkap = (s, t) => PETAK[t].j === 'kota' && s.milik[t].o >= 0 && kumpulan(t).every(i => s.milik[i].o === s.milik[t].o);
  const biaya = t => Math.round(PETAK[t].h * .5 / 50) * 50;
  const gadai = t => PETAK[t].h / 2, tebus = t => Math.round(PETAK[t].h * .6 / 10) * 10;
  const naik = s => s.ronde > 25 ? 1 + (s.ronde - 25) * .1 : 1;
  function sewa(s, t, l = s.milik[t].l) {
    const m = s.milik[t], x = PETAK[t]; if (m.g) return 0; let r;
    if (x.j === 'kota') { r = x.h * [.12, .4, 1, 1.8, 2.8][l]; if (!l && lengkap(s, t)) r *= 2; if (s.pesta === t) r *= 2; }
    else if (x.j === 'pulau') r = x.h * .2;
    else r = [250, 250, 500, 1000, 2000][m.o < 0 ? 1 : kumpulan(t).filter(i => s.milik[i].o === m.o && !s.milik[i].g).length];
    return Math.round(r * naik(s) / 10) * 10;
  }
  const punya = (s, p) => PETAK.map((x, i) => i).filter(i => s.milik[i].o === p);
  const cair = (s, p) => punya(s, p).reduce((a, t) => a + s.milik[t].l * biaya(t) / 2 + (s.milik[t].g ? 0 : gadai(t)), 0);
  const kaya = (s, p) => s.pemain[p].keluar ? -1 : s.pemain[p].uang + punya(s, p).reduce((a, t) => a + s.milik[t].l * biaya(t) + (s.milik[t].g ? gadai(t) : PETAK[t].h), 0);
  const bolehBangun = (s, t) => { const m = s.milik[t]; return m.o === s.giliran && ['lempar', 'akhir'].includes(s.fase) && lengkap(s, t) && !kumpulan(t).some(i => s.milik[i].g) && m.l < 4 && !s.dibangun.includes(t) && s.pemain[m.o].uang >= biaya(t); };
  const hidup = s => s.pemain.map((x, i) => i).filter(i => !s.pemain[i].keluar);

  function aksi(s, a) {
    const E = [], P = s.giliran, me = s.pemain[P], ev = (t, o) => E.push({ t, p: P, ...o });
    const beri = (ke, n) => { if (ke === 'kas') s.kas += n; else if (ke >= 0) s.pemain[ke].uang += n; };
    const jual = t => { const m = s.milik[t]; let n; if (m.l) { m.l--; n = biaya(t) / 2; } else { m.g = true; n = gadai(t); } me.uang += n; ev('jual', { petak: t, n }); };
    const jualOtomatis = () => { while (me.uang < 0) { const q = punya(s, P).filter(t => s.milik[t].l || !s.milik[t].g); if (!q.length) break; q.sort((x, y) => (s.milik[x].l > 0) - (s.milik[y].l > 0) || lengkap(s, x) - lengkap(s, y) || PETAK[x].h - PETAK[y].h); jual(q[0]); } };
    const fase = f => { if (me.keluar) return; if (me.uang < 0) { s.lanjut = f; s.fase = 'utang'; } else s.fase = f; };
    function bayar(n, ke, untuk, petak) {
      const ada = me.uang + cair(s, P);
      if (ada < n) {
        beri(ke, Math.max(0, ada)); ev('bayar', { n: Math.max(0, ada), ke, untuk, petak });
        punya(s, P).forEach(t => s.milik[t] = { o: -1, l: 0, g: false }); me.uang = 0; me.keluar = true; ev('bangkrut', {}); 
        if (hidup(s).length < 2) tamat(); else s.fase = 'akhir', s.lagi = false; return false;
      }
      me.uang -= n; beri(ke, n); ev('bayar', { n, ke, untuk, petak }); if (me.uang < 0 && me.bot) jualOtomatis(); return true;
    }
    const tamat = () => { s.fase = 'tamat'; s.juara = hidup(s).sort((x, y) => kaya(s, y) - kaya(s, x))[0]; ev('tamat', { p: s.juara }); };
    function keRonda() { const dari = me.pos; me.pos = 8; me.tahan = 2; s.lagi = false; ev('ronda', { dari }); fase('akhir'); }
    function maju(n, mundur) {
      const dari = me.pos, jalur = []; for (let i = 1; i <= n; i++) jalur.push((dari + (mundur ? -i : i) + 32) % 32);
      me.pos = jalur[jalur.length - 1]; ev('jalan', { dari, jalur });
      if (!mundur && jalur.includes(0)) {
        const pajak = Math.round(punya(s, P).reduce((q, t) => q + (s.milik[t].g ? 0 : PETAK[t].h + s.milik[t].l * biaya(t)), 0) * .04 / 10) * 10, b = Math.min(pajak, GAJI);
        me.uang += GAJI - b; s.kas += b; ev('gaji', { n: GAJI, pajak: b });
      }
      tiba();
    }
    function tiba() {
      const t = me.pos, x = PETAK[t], m = s.milik[t]; ev('tiba', { petak: t });
      if (x.h) {
        if (m.o < 0) return fase(me.uang >= x.h ? 'beli' : 'akhir');
        if (m.o === P || m.g) return fase('akhir');
        const pemilik = m.o; if (!bayar(sewa(s, t), pemilik, 'sewa', t)) return;
        return fase(m.l === 0 && !kumpulan(t).some(i => s.milik[i].l) && me.uang >= x.h * 2 ? 'tawar' : 'akhir');
      }
      if (x.j === 'kabar' || x.j === 'gotong') return kartu(x.j);
      if (x.j === 'ronda') return keRonda();
      if (x.j === 'mudik') return fase('mudik');
      fase('akhir');
    }
    function kartu(j) {
      if (!s.tumpuk[j].length) s.tumpuk[j] = kocok(s, KARTU[j].length);
      const i = s.tumpuk[j].pop(), c = KARTU[j][i][2]; let n = 0;
      const lain = hidup(s).filter(q => q !== P);
      if (c.u) n = c.u; if (c.tingkat) n = c.tingkat * punya(s, P).reduce((q, t) => q + s.milik[t].l, 0);
      if (c.kas) n = Math.round(s.kas * c.kas / 10) * 10;
      if (c.tiap > 0) n = lain.reduce((q, o) => q + Math.min(c.tiap, Math.max(0, s.pemain[o].uang)), 0);
      if (c.tiap < 0) n = c.tiap * lain.length;
      let naikkan = -1; if (c.bangun) { naikkan = punya(s, P).filter(t => lengkap(s, t) && s.milik[t].l < 4 && !s.milik[t].g).sort((x, y) => s.milik[x].l - s.milik[y].l || PETAK[y].h - PETAK[x].h)[0] ?? -1; if (naikkan < 0) n = 300; }
      ev('kartu', { j, i, n, petak: naikkan });
      if (c.ke !== undefined) return maju((c.ke - me.pos + 32) % 32);
      if (c.mundur) return maju(c.mundur, true);
      if (c.ronda) return keRonda();
      if (c.bebas) me.bebas++;
      if (naikkan >= 0) { s.milik[naikkan].l++; ev('bangun', { petak: naikkan, l: s.milik[naikkan].l, n: 0 }); }
      else if (c.tiap > 0) { lain.forEach(o => s.pemain[o].uang -= Math.min(c.tiap, Math.max(0, s.pemain[o].uang))); me.uang += n; }
      else if (c.tiap < 0) { if (!bayar(-n, -1, 'kartu')) return; lain.forEach(o => s.pemain[o].uang -= c.tiap); }
      else if (n > 0) { me.uang += n; if (c.kas) s.kas -= n; }
      else if (n < 0 && !bayar(-n, 'kas', 'kartu')) return;
      fase('akhir');
    }
    function rondeBaru() {
      s.ronde++;
      if (s.batas && s.ronde > s.batas) { s.ronde = s.batas; return tamat(); }
      if (s.ronde % 5 === 0 && s.kas > 0) { const q = hidup(s).sort((x, y) => kaya(s, x) - kaya(s, y))[0], n = s.kas; s.pemain[q].uang += n; s.kas = 0; ev('kas', { p: q, n }); }
      if (s.ronde % 4 === 3) { const kota = PETAK.map((x, i) => i).filter(i => PETAK[i].j === 'kota' && i !== s.pesta), ada = kota.filter(i => s.milik[i].o >= 0), q = ada.length ? ada : kota; s.pesta = q[Math.floor(acak(s) * q.length)]; ev('pesta', { petak: s.pesta }); }
      if (s.ronde === 26) ev('naik', {});
    }
    function berikut() {
      if (s.lagi && !me.tahan && !me.keluar) { s.lagi = false; s.fase = 'lempar'; ev('lagi', {}); return; }
      s.lagi = false; s.kembar = 0; s.dibangun = [];
      let n = P; do { n = (n + 1) % s.pemain.length; if (n === 0) { rondeBaru(); if (s.fase === 'tamat') return; } } while (s.pemain[n].keluar);
      s.giliran = n; s.fase = 'lempar'; ev('giliran', { p: n });
    }

    const f = s.fase, t = a.petak;
    switch (a.t) {
      case 'lempar': {
        if (f !== 'lempar') break;
        const d = s.dadu = [1 + Math.floor(acak(s) * 6), 1 + Math.floor(acak(s) * 6)], sama = d[0] === d[1]; ev('dadu', { d });
        if (me.tahan) { if (sama) { me.tahan = 0; ev('lepas', { cara: 'kembar' }); maju(d[0] + d[1]); } else { me.tahan--; ev('tertahan', { sisa: me.tahan }); s.fase = 'akhir'; s.lagi = false; } break; }
        if (sama && ++s.kembar === 3) { ev('tigakembar', {}); keRonda(); break; }
        s.lagi = sama; maju(d[0] + d[1]); break;
      }
      case 'tebusronda': if (f === 'lempar' && me.tahan) { if (me.bebas) { me.bebas--; me.tahan = 0; ev('lepas', { cara: 'surat' }); } else if (me.uang >= TEBUSAN) { me.uang -= TEBUSAN; s.kas += TEBUSAN; me.tahan = 0; ev('lepas', { cara: 'bayar' }); } } break;
      case 'beli': if (f === 'beli') { me.uang -= PETAK[me.pos].h; s.milik[me.pos].o = P; ev('beli', { petak: me.pos, n: PETAK[me.pos].h, lengkap: lengkap(s, me.pos) }); s.fase = 'akhir'; } break;
      case 'tawar': if (f === 'tawar') { const m = s.milik[me.pos], n = PETAK[me.pos].h * 2, dari = m.o; me.uang -= n; s.pemain[dari].uang += n; m.o = P; ev('tawar', { petak: me.pos, n, dari, lengkap: lengkap(s, me.pos) }); s.fase = 'akhir'; } break;
      case 'lewat': if (f === 'beli' || f === 'tawar') { s.fase = 'akhir'; ev('lewat', {}); } break;
      case 'mudik': if (f === 'mudik' && t >= 0 && t < 32 && t !== 24) maju((t - 24 + 32) % 32); break;
      case 'bangun': if (bolehBangun(s, t)) { me.uang -= biaya(t); s.milik[t].l++; s.dibangun.push(t); ev('bangun', { petak: t, l: s.milik[t].l, n: biaya(t) }); } break;
      case 'jual': if (['lempar', 'akhir', 'utang'].includes(f) && s.milik[t].o === P && (s.milik[t].l || (!s.milik[t].g && !kumpulan(t).some(i => s.milik[i].l && PETAK[t].j === 'kota')))) jual(t); break;
      case 'jualotomatis': if (f === 'utang') { jualOtomatis(); s.fase = s.lanjut; } break;
      case 'tebus': if (['lempar', 'akhir'].includes(f) && s.milik[t].o === P && s.milik[t].g && me.uang >= tebus(t)) { me.uang -= tebus(t); s.milik[t].g = false; ev('tebus', { petak: t, n: tebus(t) }); } break;
      case 'lunas': if (f === 'utang' && me.uang >= 0) s.fase = s.lanjut; break;
      case 'akhiri': if (f === 'akhir') berikut(); break;
    }
    return E;
  }

  // Pilihan komputer: satu aksi setiap kali dipanggil.
  function bot(s) {
    const P = s.giliran, me = s.pemain[P], sisa = 700 + Math.min(s.ronde, 20) * 60, akanLengkap = t => PETAK[t].j === 'kota' && kumpulan(t).every(i => i === t || s.milik[i].o === P);
    if (me.keluar) return { t: 'akhiri' };
    if (s.fase === 'lempar' || s.fase === 'akhir') {
      const b = punya(s, P).filter(t => bolehBangun(s, t) && me.uang - biaya(t) >= sisa).sort((x, y) => (s.pesta === y) - (s.pesta === x) || s.milik[x].l - s.milik[y].l || PETAK[y].h - PETAK[x].h); if (b.length) return { t: 'bangun', petak: b[0] };
      const g = punya(s, P).filter(t => s.milik[t].g && me.uang - tebus(t) >= sisa * 1.5).sort((x, y) => PETAK[y].h - PETAK[x].h); if (g.length) return { t: 'tebus', petak: g[0] };
      if (s.fase === 'akhir') return { t: 'akhiri' };
      if (me.tahan && (me.bebas || (me.uang > 4000 && s.ronde < 12))) return { t: 'tebusronda' };
      return { t: 'lempar' };
    }
    if (s.fase === 'beli') { const h = PETAK[me.pos].h; return { t: me.uang - h >= (akanLengkap(me.pos) ? 200 : sisa) ? 'beli' : 'lewat' }; }
    if (s.fase === 'tawar') return { t: akanLengkap(me.pos) && me.uang - PETAK[me.pos].h * 2 >= sisa ? 'tawar' : 'lewat' };
    if (s.fase === 'mudik') {
      const nilai = t => { const x = PETAK[t], m = s.milik[t]; if (t === 24 || t === 8) return -9e9; if (!x.h) return x.j === 'mulai' ? 1500 : x.j === 'kopi' ? 0 : 100; if (m.o === P) return 10; if (m.o >= 0) return -sewa(s, t); if (me.uang - x.h < sisa) return 0; return x.h * (akanLengkap(t) ? 3 : .6) + (t < 24 ? GAJI : 0); };
      return { t: 'mudik', petak: PETAK.map((x, i) => i).sort((a, b) => nilai(b) - nilai(a))[0] };
    }
    return { t: 'jualotomatis' };
  }
  root.KN = { WILAYAH, PETAK, TINGKAT, KARTU, MODAL, GAJI, TEBUSAN, buat, aksi, bot, sewa, biaya, gadai, tebus, lengkap, kumpulan, punya, kaya, cair, bolehBangun, bisaDibeli, hidup };
})(typeof module === 'object' ? module.exports : window);
