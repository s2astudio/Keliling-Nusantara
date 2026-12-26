// ALUR permainan: menghubungkan aturan, dunia 3D, tombol, dan suara.
(async function () {
  const $ = i => document.getElementById(i), { PETAK, WILAYAH, TINGKAT, KARTU, TEBUSAN } = KN, { TOKOH, uangPendek: U } = window.Dunia || {};
  const rp = n => (n < 0 ? '−' : '') + U(Math.abs(n)), diam = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const simpan = { baca(k) { try { return JSON.parse(localStorage.getItem('kn-' + k)); } catch { return null; } }, tulis(k, v) { try { v == null ? localStorage.removeItem('kn-' + k) : localStorage.setItem('kn-' + k, JSON.stringify(v)); } catch { } } };
  try { await Promise.race([Promise.all([document.fonts.load('800 40px Grandstander'), document.fonts.load('700 16px Figtree')]), new Promise(r => setTimeout(r, 2500))]); } catch { }
  let D; try { D = window.Dunia.buat($('dunia'), diam); } catch (e) { $('main').textContent = 'Perangkat ini tidak bisa menampilkan 3D'; return; }
  const potret = D.potret();

  // ---------- suara ----------
  let ac, senyap = !!simpan.baca('senyap'), master;
  const nyala = () => { if (!ac) try { ac = new AudioContext(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } catch { } ac && ac.state === 'suspended' && ac.resume(); };
  addEventListener('pointerdown', nyala, true);
  const nada = (f, w = 0, l = .18, v = .2, t = 'triangle') => { if (!ac || senyap) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + w; o.type = t; o.frequency.value = f; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + l); o.connect(g).connect(master); o.start(s); o.stop(s + l + .02); };
  // tangga nada pentatonik supaya terasa seperti kulintang
  const nd = [392, 440, 523, 587, 659, 784, 880, 1047], bunyi = {
    langkah: t => nada(nd[t % 5] * 1.5, 0, .12, .12), dadu() { for (let i = 0; i < 6; i++) nada(180 + Math.random() * 160, i * .13 + .1, .05, .2, 'square'); }, dapat() { [2, 4, 5, 7].forEach((n, i) => nada(nd[n], i * .07, .3)); },
    keluar() { [4, 2, 0].forEach((n, i) => nada(nd[n], i * .1, .25)); }, beli() { [0, 2, 4, 5, 7].forEach((n, i) => nada(nd[n], i * .06, .4)); }, bangun() { [0, .14, .28].forEach(w => nada(240, w, .07, .3, 'square')); [4, 7].forEach((n, i) => nada(nd[n], .42 + i * .08, .4)); }, kartu() { nada(700, 0, .1); nada(1050, .07, .2); }, tekan() { nada(620, 0, .06, .12); }, menang() { [0, 2, 4, 5, 4, 5, 7, 7].forEach((n, i) => nada(nd[n], i * .15, .5, .25)); },
  };

  // ---------- keadaan ----------
  let s = null, pilih = simpan.baca('tokoh') ?? 0, mode = 'cepat', SAYA = 0, laju = simpan.baca('laju') || 1, sesi = 0, jawab = null, modeMudik = false, tonton = false;
  const saya = () => s.pemain[SAYA], giliranku = () => s && s.giliran === SAYA && !saya().keluar, nama = i => i === SAYA ? 'Kamu' : s.pemain[i].nama;

  // ---------- gambar kepala papan ----------
  function kepala() {
    $('orang').innerHTML = s.pemain.map((p, i) => `<div style="--w:${TOKOH[p.tokoh].w}" class="${s.giliran === i && s.fase !== 'tamat' ? 'g' : ''} ${p.keluar ? 'x' : ''}"><img src="${potret[p.tokoh]}" alt=""><b>${i === SAYA ? 'Kamu' : p.nama.split(' ')[1]}</b><span>${p.keluar ? 'Bangkrut' : rp(p.uang)}</span></div>`).join('');
    $('kabar').innerHTML = `<span>Ronde ${s.ronde}${s.batas ? ' dari ' + s.batas : ''}</span><span>Kas ${rp(s.kas)}</span>` + (s.pesta >= 0 ? `<span style="background:var(--cabai)">Pesta di ${PETAK[s.pesta].n}, sewa ×2</span>` : '');
    D.segarkan(s);
  }
  function ruang() { D.kam.atas = $('gim').hidden ? $('menu').firstElementChild.getBoundingClientRect().bottom : $('atas').getBoundingClientRect().bottom; const e = $('gim').hidden ? $('menu').lastElementChild : $('panel'), r = e.getBoundingClientRect(), lebar = innerWidth > innerHeight && innerHeight < 560; if (lebar) { D.kam.atas = $('gim').hidden ? 0 : 60; D.kam.bawah = 0; D.kam.kiri = $('gim').hidden ? 0 : r.right; } else D.kam.kiri = 0, D.kam.bawah = Math.max(0, innerHeight - r.top); }
  const amati = new ResizeObserver(ruang); amati.observe($('panel')); amati.observe($('menu').lastElementChild); amati.observe($('menu').firstElementChild); addEventListener('resize', ruang);
  function panel(html) { $('panel').innerHTML = html; ruang(); }
  const pesan = t => panel(`<p class="pesan">${t}</p>`);
  const apung = (i, n) => { if (!n) return; const [x, y] = D.layar(i), e = document.createElement('div'); e.className = 'apung ' + (n < 0 ? 'r' : 'h'); e.textContent = (n > 0 ? '+' : '') + rp(n); e.style.left = Math.max(60, Math.min(innerWidth - 60, x)) + 'px'; e.style.top = Math.max(150, Math.min(innerHeight - 170, y)) + 'px'; $('efek').append(e); setTimeout(() => e.remove(), 1500); };
  async function pita(a, b, ms = 1300) { const e = document.createElement('div'); e.className = 'pita'; e.append(a); if (b) { const q = document.createElement('small'); q.textContent = b; e.append(q); } $('efek').append(e); await D.tunggu(ms); e.remove(); }

  // ---------- lembar (jendela) ----------
  let tutupLembar = null, asal = null;
  function lembar(html, wajib) { return new Promise(r => { asal = document.activeElement; $('lembar').innerHTML = html; $('tirai').hidden = false; $('lembar').scrollTop = 0; $('lembar').focus({ preventScroll: true }); tutupLembar = v => { $('tirai').hidden = true; tutupLembar = null; asal?.isConnected && asal.focus(); r(v); }; tutupLembar.wajib = wajib; }); }
  $('tirai').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (b && tutupLembar) { bunyi.tekan(); return tutupLembar(b.dataset.j); } if (e.target === $('tirai') && tutupLembar && !tutupLembar.wajib) tutupLembar(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && tutupLembar && !tutupLembar.wajib) tutupLembar(null); });

  const jenis = x => x.w ? `<span class="lencana" style="background:${WILAYAH[x.w][1]}">${x.j === 'kota' ? 'Kota · ' : ''}${WILAYAH[x.w][0]}</span>` : '';
  function rincian(t) {
    const x = PETAK[t], m = s.milik[t]; if (!x.h) return '';
    const sel = (a, b, c) => `<div class="${c ? 'a' : ''}">${a}<b>${b}</b></div>`, kl = KN.lengkap(s, t);
    if (x.j === 'kota') return `<div class="tarif">${['Tanah', ...TINGKAT.slice(1)].map((n, i) => sel(n, U(i ? KN.sewa({ ...s, milik: s.milik.map((q, k) => k === t ? { ...q, g: false } : q) }, t, i) : Math.round(KN.sewa({ ...s, milik: s.milik.map((q, k) => k === t ? { ...q, g: false } : q) }, t, 0))), m.o >= 0 && m.l === i)).join('')}</div><p class="catat">Pasangannya ${KN.kumpulan(t).filter(i => i !== t).map(i => PETAK[i].n + (s.milik[i].o >= 0 ? ` (milik ${s.milik[i].o === SAYA ? 'kamu' : s.pemain[s.milik[i].o].nama})` : ' (belum dimiliki)')).join(', ')}. ${kl ? `Biaya bangun ${U(KN.biaya(t))} per tingkat.` : 'Punya keduanya: sewa tanah ×2 dan boleh membangun.'}</p>`;
    if (x.j === 'pulau') return `<p class="catat">Sewa selalu tinggi: <b>${U(KN.sewa({ ...s, milik: s.milik.map(q => ({ ...q, g: false })) }, t))}</b>. Tidak perlu bangunan.</p>`;
    return `<div class="tarif" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[250, 500, 1000, 2000].map((n, i) => sel(i + 1 + ' kawasan', U(n), m.o >= 0 && KN.kumpulan(t).filter(q => s.milik[q].o === m.o).length === i + 1)).join('')}</div><p class="catat">Makin banyak kawasan kamu punya, makin mahal sewanya.</p>`;
  }
  const kepalaPetak = (t, teks) => `<div class="kepala"><canvas data-petak="${t}"></canvas><div><h2>${PETAK[t].n}</h2>${jenis(PETAK[t])}<p>${teks}</p></div></div>`;
  const lukis = akar => akar.querySelectorAll('canvas[data-petak]').forEach(c => { const k = Dunia.kanvasPetak(+c.dataset.petak, +c.dataset.petak % 8 ? 1 : 1.35, 1.35); c.width = k.width; c.height = k.height; c.getContext('2d').drawImage(k, 0, 0); });
  const terang = { mulai: 'Lewat sini dapat gaji 1,5 jt, dipotong pajak 4% dari nilai asetmu.', ronda: 'Berhenti di sini berarti tertahan sampai dadu kembar, bayar 500 rb, atau dua kali giliran.', kopi: 'Istirahat. Tidak ada yang perlu dibayar.', mudik: 'Pilih petak mana saja, lalu langsung berangkat ke sana.', kabar: 'Ambil satu kartu Kabar Kampung.', gotong: 'Ambil satu kartu Gotong Royong.' };
  function infoPetak(t) { const x = PETAK[t], m = s.milik[t]; const a = lembar(kepalaPetak(t, x.h ? m.o < 0 ? 'Dijual ' + U(x.h) : `Milik ${m.o === SAYA ? 'kamu' : s.pemain[m.o].nama}${m.g ? ', sedang digadai' : ''}` : terang[x.j]) + rincian(t) + '<div class="tb"><button class="t" data-j="0">Tutup</button></div>'); lukis($('lembar')); return a; }

  async function aset() {
    for (; ;) {
      const p = KN.punya(s, SAYA).sort((a, b) => a - b), bisa = giliranku() && ['lempar', 'akhir', 'utang'].includes(s.fase), utang = s.fase === 'utang';
      const j = await lembar(`<h2>Asetku</h2><p>Uang <b>${rp(saya().uang)}</b> · total kekayaan <b>${rp(KN.kaya(s, SAYA))}</b></p>${p.length ? p.map(t => {
        const m = s.milik[t], x = PETAK[t], kota = x.j === 'kota', b = KN.bolehBangun(s, t), adaBangunan = kota && KN.kumpulan(t).some(i => s.milik[i].l), jual = m.l || (!m.g && !adaBangunan);
        return `<div class="aset"><div><b><i style="background:${WILAYAH[x.w][1]}"></i>${x.n}</b><small>${m.g ? 'Digadai' : (kota ? TINGKAT[m.l] + ', ' : '') + 'sewa ' + U(KN.sewa(s, t))}${kota && KN.lengkap(s, t) && s.dibangun.includes(t) && m.l < 4 ? '. Bisa naik lagi giliran depan' : ''}</small></div><div class="a">${bisa ? (b ? `<button class="t k" data-j="bangun:${t}">Bangun<small>${U(KN.biaya(t))}</small></button>` : '') + (m.g ? (utang ? '' : `<button class="t" data-j="tebus:${t}" ${saya().uang < KN.tebus(t) ? 'disabled' : ''}>Tebus<small>${U(KN.tebus(t))}</small></button>`) : jual ? `<button class="t" data-j="jual:${t}">${m.l ? 'Bongkar' : 'Gadai'}<small>+${U(m.l ? KN.biaya(t) / 2 : KN.gadai(t))}</small></button>` : '') : ''}</div></div>`;
      }).join('') : '<p>Belum ada. Berhenti di petak yang belum dimiliki untuk membelinya.</p>'}<div class="tb"><button class="t" data-j="">Tutup</button></div>`);
      if (!j) return; const [a, t] = j.split(':'), g = $('lembar').scrollTop; await jalankan({ t: a, petak: +t }, true); kepala(); setTimeout(() => $('lembar').scrollTop = g); if (utang && saya().uang >= 0) return;
    }
  }
  const bantuan = () => lembar(`<h2>Cara main</h2><ul><li><b>Lempar dadu</b>, lalu beli kota, kawasan, atau pulau tempatmu berhenti. Lawan yang singgah membayar sewa.</li><li>Punya <b>dua kota satu wilayah</b>? Bangun warung, toko, pasar, lalu hotel. Satu tingkat per kota tiap giliran.</li><li>Kota lawan yang masih kosong bisa <b>ditawar</b> dua kali harga, setelah kamu membayar sewanya.</li><li><b>Dadu kembar</b> berarti main lagi. Tiga kali beruntun, kamu ikut Ronda Malam.</li><li><b>Kas Gotong Royong</b> berisi pajak dan iuran. Tiap 5 ronde cair untuk pemain termiskin.</li><li><b>Pesta Rakyat</b> membuat sewa satu kota jadi dua kali lipat, pindah tiap 4 ronde.</li><li>Uang kurang? <b>Gadai</b> tanah atau bongkar bangunan. Kalau tetap kurang, kamu bangkrut.</li></ul><p class="catat">Geser papan untuk melihat-lihat, ketuk petak untuk rinciannya.</p><div class="tb"><button class="t u" data-j="1">Mengerti</button></div>`);

  // ---------- animasi tiap kejadian ----------
  async function mainkan(e) {
    const me = e.p === SAYA, n = nama(e.p);
    switch (e.t) {
      case 'dadu': bunyi.dadu(); if (!me) pesan(`${n} melempar dadu`); await D.lempar(e.d); pesan(`${n} dapat <b>${e.d[0] + e.d[1]}</b>${e.d[0] === e.d[1] ? ', dadu kembar!' : ''}`); D.sembunyiDadu(); break;
      case 'jalan': await D.jalan(e.p, e.jalur, bunyi.langkah); break;
      case 'gaji': bunyi.dapat(); apung(e.p, e.n - e.pajak); pesan(`${n} terima gaji ${U(e.n)}${e.pajak ? `, pajak ${U(e.pajak)} masuk kas` : ''}`); await D.tunggu(650); break;
      case 'tiba': pesan(`${n} tiba di <b>${PETAK[e.petak].n}</b>`); await D.tunggu(me ? 250 : 450); break;
      case 'beli': bunyi.beli(); D.segarkan(s); apung(e.p, -e.n); pesan(`${n} membeli <b>${PETAK[e.petak].n}</b>`); await Promise.all([D.tumbuh(e.petak), D.lompat(e.p)]); if (e.lengkap) await pita(WILAYAH[PETAK[e.petak].w][0] + ' lengkap!', me ? 'Sekarang kamu boleh membangun di sana' : `${n} sekarang boleh membangun`); break;
      case 'tawar': bunyi.beli(); D.segarkan(s); apung(e.p, -e.n); apung(e.dari, e.n); await Promise.all([D.tumbuh(e.petak), pita(`${PETAK[e.petak].n} berpindah tangan`, `${n} membayar ${U(e.n)} kepada ${nama(e.dari).toLowerCase() === 'kamu' ? 'kamu' : nama(e.dari)}`, 1700)]); if (e.lengkap) await pita(WILAYAH[PETAK[e.petak].w][0] + ' lengkap!', ''); break;
      case 'bangun': { const [x, z] = Dunia.posisi(e.petak); D.fokus(x, z, 4.4); D.segarkan(s); bunyi.bangun(); if (e.n) apung(e.p, -e.n); pesan(`${n} membangun <b>${TINGKAT[e.l].toLowerCase()}</b> di ${PETAK[e.petak].n}`); await D.tunggu(150); await D.tumbuh(e.petak); await D.tunggu(350); break; }
      case 'bayar': if (e.untuk === 'sewa') { bunyi.keluar(); apung(e.p, -e.n); apung(e.ke, e.n); const besar = e.n >= 1500; pesan(`${n} membayar sewa ${PETAK[e.petak].n} ${U(e.n)} ke ${e.ke === SAYA ? 'kamu' : nama(e.ke)}`); if (besar) await pita('Sewa ' + U(e.n), `${n} singgah di ${PETAK[e.petak].n}`); else await D.tunggu(900); } else { apung(e.p, -e.n); await D.tunggu(400); } break;
      case 'kartu': {
        const [jd, isi] = KARTU[e.j][e.i], nm = e.j === 'kabar' ? 'Kabar Kampung' : 'Gotong Royong'; bunyi.kartu(); const tambah = e.petak >= 0 ? PETAK[e.petak].n + ' naik jadi ' + TINGKAT[s.milik[e.petak].l].toLowerCase() : '';
        const tampil = `<div class="kartu"><canvas class="gb"></canvas><p>${nm}${me ? '' : ' untuk ' + n}</p><h2>${jd}</h2><p style="margin-top:8px">${isi}</p>${e.n ? `<div class="n ${e.n > 0 ? 'h' : ''}">${e.n > 0 ? '+' : ''}${rp(e.n)}</div>` : ''}${tambah ? `<div class="n h" style="font-size:23px">${tambah}</div>` : ''}${me ? '<div class="tb"><button class="t u" data-j="1">Oke</button></div>' : ''}</div>`;
        const j = lembar(tampil, true), c = $('lembar').querySelector('.gb'), k = Dunia.kanvasPetak(e.j === 'kabar' ? 2 : 10, 1, 1.35); c.width = 460; c.height = 180; { const x = c.getContext('2d'); x.fillStyle = e.j === 'kabar' ? '#3a99e0' : '#f8a637'; x.fillRect(0, 0, 460, 180); x.drawImage(k, 4, 54, k.width - 8, k.height - 60, 140, 0, 180, 180 * (k.height - 60) / (k.width - 8)); }
        if (!me) { const milik = tutupLembar; D.tunggu(1700).then(() => { if (tutupLembar === milik) milik(1); }); } await j; if (e.n > 0) { apung(e.p, e.n); bunyi.dapat(); await D.tunggu(400); } else if (e.n < 0) bunyi.keluar(); break;
      }
      case 'ronda': pesan(`${n} ikut Ronda Malam`); bunyi.keluar(); if (e.dari !== 8) await D.terbang(e.p, 8); await pita('Ronda Malam', me ? 'Kamu berjaga dulu' : n + ' berjaga dulu', 1100); break;
      case 'tertahan': await pita('Masih ronda', e.sisa ? 'Belum dapat dadu kembar' : 'Giliran depan sudah bebas', 1000); break;
      case 'lepas': pesan(`${n} selesai ronda`); bunyi.dapat(); await D.tunggu(600); break;
      case 'tigakembar': await pita('Tiga kali kembar!', 'Terlalu beruntung, giliran ronda', 1200); break;
      case 'jual': D.segarkan(s); apung(e.p, e.n); if (!me) { pesan(`${n} ${s.milik[e.petak].g ? 'menggadaikan' : 'membongkar bangunan di'} ${PETAK[e.petak].n}`); await D.tunggu(450); } else bunyi.dapat(); break;
      case 'tebus': D.segarkan(s); bunyi.beli(); if (!me) { pesan(`${n} menebus ${PETAK[e.petak].n}`); await D.tunggu(450); } break;
      case 'bangkrut': kepala(); bunyi.keluar(); await Promise.all([D.pergi(e.p), pita(me ? 'Kamu bangkrut' : n + ' bangkrut', 'Semua tanahnya dijual lagi', 2000)]); break;
      case 'kas': bunyi.dapat(); apung(e.p, e.n); await pita('Kas Gotong Royong cair', `${n} menerima ${U(e.n)}`, 1800); break;
      case 'pesta': { kepala(); const a = D.kam.sl; D.fokusPetak(e.petak, 5); bunyi.menang(); await pita('Pesta Rakyat di ' + PETAK[e.petak].n, 'Sewa kota ini dua kali lipat', 1900); break; }
      case 'naik': await pita('Harga-harga naik', 'Mulai sekarang sewa naik 10% tiap ronde', 1900); break;
      case 'lagi': await pita('Main lagi!', 'Dadu tadi kembar', 700); break;
    }
  }
  async function jalankan(a, senyapkan) {
    const id = sesi, uang = s.pemain.map(p => p.uang), ev = KN.aksi(s, a);
    if (!senyapkan) $('orang').inert = true;
    for (const e of ev) { if (id !== sesi) return; if (senyapkan) { D.segarkan(s); if (e.t === 'bangun') bunyi.bangun(); else if (e.t === 'jual') bunyi.dapat(); else if (e.t === 'tebus') bunyi.beli(); } else { await mainkan(e); if (id !== sesi) return; } }
    kepala();
  }

  // ---------- giliran manusia ----------
  const minta = html => new Promise(r => { panel(html); lukis($('panel')); jawab = r; });
  $('panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !jawab) return; bunyi.tekan(); const j = jawab; jawab = null; if (b.dataset.a === 'lempar') pesan('Dadu dilempar…'); else for (const q of $('panel').querySelectorAll('button')) q.inert = true; j({ t: b.dataset.a, petak: b.dataset.p ? +b.dataset.p : undefined }); });
  const asetBtn = () => { const n = KN.punya(s, SAYA).filter(t => KN.bolehBangun(s, t)).length; return `<button class="t ${n ? 'k' : ''}" data-a="aset">${n ? 'Bangun' : 'Asetku'}<small>${n ? n + ' kota siap' : KN.punya(s, SAYA).length + ' petak'}</small></button>`; };
  async function tanya() {
    const p = saya(), t = p.pos, x = PETAK[t];
    switch (s.fase) {
      case 'lempar': if (p.tahan) return minta(`<p class="pesan">Kamu sedang ronda. Dadu kembar langsung bebas.</p><div class="tb">${p.bebas || p.uang >= TEBUSAN ? `<button class="t" data-a="tebusronda">${p.bebas ? 'Pakai surat<small>Bebas ronda</small>' : 'Titip jaga<small>Bayar 500 rb</small>'}</button>` : ''}<button class="t u" data-a="lempar">Lempar dadu</button></div>`);
        return minta(`<p class="pesan">Giliranmu</p><div class="tb">${asetBtn()}<button class="t u" data-a="lempar">Lempar dadu</button></div>`);
      case 'beli': return minta(kepalaPetak(t, `Uangmu ${rp(p.uang)}`) + rincian(t) + `<div class="tb"><button class="t" data-a="lewat">Lewati</button><button class="t u" data-a="beli">Beli<small>${U(x.h)}</small></button></div>`);
      case 'tawar': return minta(kepalaPetak(t, `Milik ${s.pemain[s.milik[t].o].nama}, masih kosong`) + rincian(t) + `<div class="tb"><button class="t" data-a="lewat">Lewati</button><button class="t k" data-a="tawar">Tawar<small>${U(x.h * 2)}</small></button></div>`);
      case 'mudik': { D.kam.dekat = false; D.kam.seret = false; D.fokus(0, 0); modeMudik = true; const usul = [...PETAK.keys()].filter(i => PETAK[i].h && s.milik[i].o < 0 && PETAK[i].h <= p.uang + (i < 24 ? KN.GAJI * .8 : 0)).sort((a, b) => nilaiku(b) - nilaiku(a)).slice(0, 3); D.sorot(usul); const j = await minta(`<h2 style="text-align:center">Mudik ke mana?</h2><p class="pesan" style="margin-top:6px">Ketuk petak mana saja di papan${usul.length ? ', atau pilih yang belum dimiliki:' : '.'}</p><div class="tb">${(usul.length ? usul : [0, 16]).map(i => `<button class="t k" data-a="mudik" data-p="${i}" style="padding-inline:6px">${PETAK[i].n}${PETAK[i].h ? `<small>${U(PETAK[i].h)}</small>` : ''}</button>`).join('')}</div>`); modeMudik = false; D.sorot([]); D.kam.dekat = kameraDekat; return j; }
      case 'utang': return minta(`<h2 style="text-align:center">Uangmu kurang ${U(-p.uang)}</h2><p class="pesan" style="margin-top:6px">Gadai tanah atau bongkar bangunan untuk melunasi.</p><div class="tb"><button class="t" data-a="jualotomatis">Pilihkan<small>Yang termurah dulu</small></button><button class="t u" data-a="aset">Pilih sendiri</button></div>`);
      case 'akhir': { const ada = KN.punya(s, SAYA).some(q => KN.bolehBangun(s, q)); if (!ada || (s.lagi && !p.tahan)) return { t: 'akhiri' }; return minta(`<p class="pesan">Ada kota yang bisa dibangun</p><div class="tb">${asetBtn()}<button class="t u" data-a="akhiri">Selesai</button></div>`); }
    }
  }
  const nilaiku = t => PETAK[t].h * (KN.kumpulan(t).some(i => i !== t && s.milik[i].o === SAYA) && PETAK[t].j === 'kota' ? 5 : 1);

  async function putar() {
    const id = ++sesi; let gil = -1;
    while (id === sesi && s.fase !== 'tamat') {
      kepala(); if (!D.kam.seret || gil !== s.giliran) { D.kam.seret = false; D.giliran(s.giliran); } gil = s.giliran;
      const p = s.pemain[s.giliran];
      if (saya().keluar && !tonton) { panel('<h2 style="text-align:center">Kamu bangkrut</h2><p class="pesan" style="margin-top:6px">Yang lain masih bermain.</p><div class="tb"><button class="t" data-a="tonton">Tonton sampai akhir</button><button class="t u" data-a="ulang">Main lagi</button></div>'); const j = await new Promise(r => jawab = r); if (id !== sesi) return; if (j.t === 'ulang') { simpan.tulis('gim', null); return keMenu(); } tonton = true; }
      if (p.bot || p.keluar) { if (s.fase === 'lempar') await D.tunggu(350); if (id !== sesi) return; await jalankan(KN.bot(s)); }
      else {
        if (s.fase === 'lempar') simpan.tulis('gim', { s, SAYA });
        const a = await tanya(); if (id !== sesi) return;
        if (a.t === 'aset') { await aset(); if (id === sesi && s.fase === 'utang' && saya().uang >= 0) KN.aksi(s, { t: 'lunas' }); } else await jalankan(a);
      }
    }
    if (id === sesi) selesai();
  }
  async function selesai() {
    simpan.tulis('gim', null); kepala(); const u = s.pemain.map((p, i) => i).sort((a, b) => KN.kaya(s, b) - KN.kaya(s, a)), m = u[0]; bunyi.menang(); pesan('Permainan selesai'); D.giliran(m); D.lompat(m);
    const j = await lembar(`<h2>${m === SAYA ? 'Kamu juara Nusantara!' : s.pemain[m].nama + ' juara Nusantara'}</h2><p>Dihitung dari uang, tanah, dan bangunan.</p>${u.map((i, k) => `<div class="baris"><img src="${potret[s.pemain[i].tokoh]}" alt=""><span>${k + 1}. ${nama(i)}</span><b>${s.pemain[i].keluar ? 'Bangkrut' : rp(KN.kaya(s, i))}</b></div>`).join('')}<div class="tb"><button class="t" data-j="menu">Ke menu</button><button class="t u" data-j="lagi">Main lagi</button></div>`, true);
    j === 'lagi' ? baru() : keMenu();
  }

  // ---------- menu ----------
  function gambarMenu() { $('tokoh').innerHTML = TOKOH.map((t, i) => `<button data-i="${i}" aria-pressed="${i === pilih}"><img src="${potret[i]}" alt="">${t.nama}</button>`).join(''); $('kerja').textContent = TOKOH[pilih].kerja; $('lanjut').hidden = !simpan.baca('gim'); }
  $('tokoh').onclick = e => { const b = e.target.closest('button'); if (!b) return; pilih = +b.dataset.i; simpan.tulis('tokoh', pilih); bunyi.tekan(); gambarMenu(); $('tokoh').children[pilih].focus(); };
  $('mode').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; bunyi.tekan(); for (const q of $('mode').children) q.setAttribute('aria-pressed', q === b); };
  function keMenu() { sesi++; jawab = null; tutupLembar = null; s = null; $('tirai').hidden = true; $('gim').hidden = true; $('menu').hidden = false; $('efek').innerHTML = ''; D.kosong(); D.sembunyiDadu(); D.sorot([]); D.kam.menu = true; Object.assign(D.kam, { sx: 0, sz: 0, sl: 11.2, seret: false }); gambarMenu(); ruang(); }
  let kameraDekat = true;
  const ikonKamera = () => { $('kamera').innerHTML = kameraDekat ? '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg>'; $('kamera').setAttribute('aria-label', kameraDekat ? 'Lihat seluruh papan' : 'Ikuti dari dekat'); };
  function masuk() { $('menu').hidden = true; $('gim').hidden = false; D.kam.menu = false; D.kam.putar = 0; D.kam.dekat = kameraDekat; D.cepat = laju; tonton = false; modeMudik = false; $('laju').textContent = laju + '×'; ikonKamera(); D.pasang(s); putar(); }
  function baru() { const u = [pilih, ...[0, 1, 2, 3].filter(i => i !== pilih)]; SAYA = 0; s = KN.buat({ benih: Math.random() * 2 ** 31, mode, pemain: u.map((t, i) => ({ nama: TOKOH[t].nama, tokoh: t, bot: i > 0 })) }); masuk(); }
  $('main').onclick = async () => { nyala(); bunyi.beli(); if (!simpan.baca('tahu')) { simpan.tulis('tahu', 1); await bantuan(); } baru(); };
  $('lanjut').onclick = () => { const d = simpan.baca('gim'); if (d?.s?.v !== 1) return gambarMenu(); nyala(); s = d.s; SAYA = d.SAYA; masuk(); };
  $('kamera').onclick = () => { bunyi.tekan(); kameraDekat = !kameraDekat; D.kam.dekat = kameraDekat; D.kam.seret = false; ikonKamera(); D.fokusPetak(s.pemain[s.giliran].pos); };
  $('laju').onclick = () => { bunyi.tekan(); laju = laju === 1 ? 2 : laju === 2 ? 4 : 1; D.cepat = laju; simpan.tulis('laju', laju); $('laju').textContent = laju + '×'; };
  $('pilihan').onclick = async () => { if (tutupLembar) return; bunyi.tekan(); const j = await lembar(`<h2>Pilihan</h2><div class="tumpuk"><button class="t" data-j="aset">Asetku</button><button class="t" data-j="bantuan">Cara main</button><button class="t" data-j="suara">Suara: ${senyap ? 'mati' : 'nyala'}</button><button class="t" data-j="menu">Simpan dan ke menu</button><button class="t u" data-j="">Kembali bermain</button></div>`); if (j === 'aset') aset(); if (j === 'bantuan') bantuan(); if (j === 'suara') { senyap = !senyap; simpan.tulis('senyap', senyap); bunyi.tekan(); } if (j === 'menu') keMenu(); };

  // geser dan ketuk papan
  let sen = null; const kv = $('dunia');
  kv.addEventListener('pointerdown', e => { if (!s || !e.isPrimary) return; sen = { x: e.clientX, y: e.clientY, g: false }; try { kv.setPointerCapture(e.pointerId); } catch { } });
  kv.addEventListener('pointermove', e => { if (!sen || !e.isPrimary) return; if (!sen.g && Math.hypot(e.clientX - sen.x, e.clientY - sen.y) < 9) return; if (sen.g) D.geser(e.clientX - sen.x, e.clientY - sen.y); sen = { x: e.clientX, y: e.clientY, g: true }; });
  kv.addEventListener('pointercancel', () => sen = null);
  kv.addEventListener('pointerup', e => { if (!sen) return; const g = sen.g; sen = null; if (g || !s || tutupLembar) return; const t = D.sentuh(e.clientX, e.clientY); if (t < 0) return; if (modeMudik && jawab) { if (t === 24) return; const j = jawab; jawab = null; bunyi.tekan(); return j({ t: 'mudik', petak: t }); } bunyi.tekan(); infoPetak(t); });
  document.addEventListener('visibilitychange', () => D.hidup = !document.hidden);

  keMenu(); $('main').textContent = 'Main'; $('main').disabled = false;
  const mulai = d => { if (d?.s?.v === 1 && !s) { s = d.s; SAYA = d.SAYA; masuk(); } }, hot = window.claude?.hot;
  hot?.snapshot(() => simpan.baca('gim') && s ? simpan.baca('gim') : {}); hot?.ready ? hot.ready(mulai) : mulai(hot?.data);
  if (window.__uji) window.__uji({ D, get s() { return s; }, set s(v) { s = v; }, masuk, KN }); else D.mulaiGambar();
})();
