// DARING: room online di Cloud Firestore, nusantara/{kode}. Firebase baru dimuat saat dipakai.
// Yang dikirim hanya aksi (lempar, beli, ...) dan keadaan terakhir; tiap HP menghitung hasilnya dengan aturan yang sama.
window.DARING = (() => {
  const CDN = 'https://www.gstatic.com/firebasejs/13.5.1/', KATA = ['BAKSO', 'SATE', 'RENDANG', 'GUDEG', 'PEMPEK', 'RAWON', 'SOTO', 'PECEL', 'KETAN', 'KOPI', 'DAWET', 'KERIS', 'BATIK', 'WAYANG', 'ANGKLUNG', 'BECAK', 'PERAHU', 'PINISI', 'KOMODO', 'RUSA', 'ELANG', 'RINJANI', 'BROMO', 'MERAPI', 'TOBA', 'PADI', 'KELAPA', 'CENGKIH', 'MELATI', 'SAWAH'].filter(k => k.length >= 4 && k.length <= 7);
  let fb = null, muat = null, uid = null;
  const mulai = () => muat ||= (async () => {
    const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${CDN}firebase-${n}.js`)));
    const app = A.initializeApp(window.__emu ? { ...FIREBASE, projectId: 'demo-kn', apiKey: 'demo' } : FIREBASE), auth = U.getAuth(app), db = F.getFirestore(app);
    if (window.__emu) { U.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8180); }
    await auth.authStateReady(); uid = (auth.currentUser || (await U.signInAnonymously(auth)).user).uid; fb = { F, db };
  })().catch(e => { muat = null; throw e; });
  const dok = k => fb.F.doc(fb.db, 'nusantara', k), nama = n => String(n ?? '').normalize('NFKD').replace(/[^A-Za-z0-9_. -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  const kodeRapi = k => String(k ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10), kodeSah = k => /^[A-Z]{4,7}[0-9]{3}$/.test(k);
  const salah = p => Object.assign(new Error(p), { pesan: p });
  const kini = () => fb.F.serverTimestamp();
  // Baca lalu ubah dalam satu transaksi, supaya dua orang tidak saling menimpa.
  const ubah = (k, f) => fb.F.runTransaction(fb.db, async t => { const q = await t.get(dok(k)); if (!q.exists()) throw salah('Room ini sudah tidak ada.'); const r = f(q.data(), t); if (r === 'hapus') t.delete(dok(k)); else if (r) t.update(dok(k), r); return q.data(); }, { maxAttempts: 4 });
  const bebas = (kursi, mau) => { const p = kursi.filter(q => q.uid !== uid).map(q => q.tokoh); return p.includes(mau) ? [0, 1, 2, 3].find(i => !p.includes(i)) : mau; };
  return {
    mulai, nama, kodeRapi, kodeSah, get uid() { return uid; },
    async buat(n, tokoh, mode) {
      await mulai();
      for (let i = 0; i < 6; i++) {
        const k = KATA[Math.floor(Math.random() * KATA.length)] + (100 + Math.floor(Math.random() * 900));
        try { await fb.F.setDoc(dok(k), { v: 1, status: 'lobi', tuan: uid, uids: [uid], kursi: [{ uid, nama: n, tokoh }], mode, n: 0, kapan: kini(), batas: 60, giliran: '', wakil: [], s: '', ekor: '' }); return k; }
        catch (e) { if (e.code !== 'permission-denied' || i === 5) throw e; } // kode sudah dipakai: coba kode lain
      }
    },
    async gabung(k, n, tokoh) {
      await mulai();
      await ubah(k, d => {
        if (d.uids.includes(uid)) return d.status === 'main' && d.wakil.includes(uid) ? { wakil: d.wakil.filter(u => u !== uid) } : null;
        if (d.status !== 'lobi') throw salah('Permainan di room ini sudah mulai.'); if (d.uids.length > 3) throw salah('Room ini sudah penuh.');
        return { uids: [...d.uids, uid], kursi: [...d.kursi, { uid, nama: n, tokoh: bebas(d.kursi, tokoh) }], kapan: kini() };
      });
    },
    dengar: (k, f, g) => fb.F.onSnapshot(dok(k), q => { if (!q.metadata.hasPendingWrites) f(q.exists() ? q.data() : null, q.metadata.fromCache); }, g),
    ganti: (k, tokoh) => ubah(k, d => { if (d.status !== 'lobi' || d.kursi.some(q => q.uid !== uid && q.tokoh === tokoh)) return null; return { kursi: d.kursi.map(q => q.uid === uid ? { ...q, tokoh } : q), kapan: kini() }; }),
    mode: (k, mode) => ubah(k, d => d.status === 'lobi' && d.tuan === uid ? { mode, kapan: kini() } : null),
    keluarkan: (k, u) => ubah(k, d => d.status === 'lobi' && d.uids.includes(u) ? d.uids.length === 1 ? 'hapus' : { uids: d.uids.filter(q => q !== u), kursi: d.kursi.filter(q => q.uid !== u), kapan: kini(), ...(d.tuan === u ? { tuan: d.uids.find(q => q !== u) } : {}) } : null),
    main: (k, f) => ubah(k, d => d.status === 'lobi' && d.tuan === uid ? { status: 'main', n: d.n + 1, kapan: kini(), ...f(d) } : null),
    langkah: (k, n, isi) => ubah(k, d => { if (d.status !== 'main' || d.n !== n) { if (d.n === n + 1 && d.s === isi.s) return null; throw Object.assign(new Error('basi'), { basi: true }); } const e = d.ekor ? JSON.parse(d.ekor) : []; return { n: n + 1, s: isi.s, giliran: isi.giliran, batas: isi.batas, kapan: kini(), wakil: [...new Set([...d.wakil, ...isi.tambahWakil])], ekor: JSON.stringify([...e, { n: n + 1, a: isi.aksi }].slice(-5)) }; }),
    wakil: (k, ya) => ubah(k, d => d.status === 'main' && d.uids.includes(uid) && d.wakil.includes(uid) !== ya ? { wakil: ya ? [...d.wakil, uid] : d.wakil.filter(u => u !== uid) } : null),
    ulang: k => ubah(k, d => { if (d.status !== 'main' || d.giliran !== '') return null; const w = d.wakil.filter(u => u !== uid), uids = d.uids.filter(u => !w.includes(u)); return { status: 'lobi', n: d.n + 1, s: '', ekor: '', kapan: kini(), wakil: [], uids, kursi: d.kursi.filter(q => uids.includes(q.uid)), tuan: uid }; }),
  };
})();
