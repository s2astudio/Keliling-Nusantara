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
    $('orang').innerHTML = s.pemain.map((p, i) => `<div style="--w:${TOKOH[p.tokoh].w}" class="${s.giliran === i && s.fase !== 'tamat' ? 'g' : ''} ${p.keluar ? 'x' : ''}"><img src="${potret[p.tokoh]}" alt=""><b>${i === SAYA ? 'Kamu' : p.bot ? p.nama.split(' ')[1] : p.nama}</b><span>${p.keluar ? 'Bangkrut' : rp(p.uang)}</span></div>`).join('');
    $('kabar').innerHTML = `<span>Ronde ${s.ronde}${s.batas ? ' dari ' + s.batas : ''}</span><span>Kas ${rp(s.kas)}</span>` + (s.pesta >= 0 ? `<span style="background:var(--cabai)">Pesta di ${PETAK[s.pesta].n}, sewa ×2</span>` : '') + '<span id="waktu" hidden></span>';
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
      if (R?.batal) return;
      const j = await lembar(`<h2>Asetku</h2><p>Uang <b>${rp(saya().uang)}</b> · total kekayaan <b>${rp(KN.kaya(s, SAYA))}</b></p>${p.length ? p.map(t => {
        const m = s.milik[t], x = PETAK[t], kota = x.j === 'kota', b = KN.bolehBangun(s, t), adaBangunan = kota && KN.kumpulan(t).some(i => s.milik[i].l), jual = m.l || (!m.g && !adaBangunan);
        return `<div class="aset"><div><b><i style="background:${WILAYAH[x.w][1]}"></i>${x.n}</b><small>${m.g ? 'Digadai' : (kota ? TINGKAT[m.l] + ', ' : '') + 'sewa ' + U(KN.sewa(s, t))}${kota && KN.lengkap(s, t) && s.dibangun.includes(t) && m.l < 4 ? '. Bisa naik lagi giliran depan' : ''}</small></div><div class="a">${bisa ? (b ? `<button class="t k" data-j="bangun:${t}">Bangun<small>${U(KN.biaya(t))}</small></button>` : '') + (m.g ? (utang ? '' : `<button class="t" data-j="tebus:${t}" ${saya().uang < KN.tebus(t) ? 'disabled' : ''}>Tebus<small>${U(KN.tebus(t))}</small></button>`) : jual ? `<button class="t" data-j="jual:${t}">${m.l ? 'Bongkar' : 'Gadai'}<small>+${U(m.l ? KN.biaya(t) / 2 : KN.gadai(t))}</small></button>` : '') : ''}</div></div>`;
      }).join('') : '<p>Belum ada. Berhenti di petak yang belum dimiliki untuk membelinya.</p>'}<div class="tb"><button class="t" data-j="">Tutup</button></div>`);
      if (!j) return; const [a, t] = j.split(':'), g = $('lembar').scrollTop; await jalankan({ t: a, petak: +t }, true); kepala(); setTimeout(() => $('lembar').scrollTop = g); if (utang && saya().uang >= 0) return;
    }
  }
  const bantuan = () => lembar(`<h2>Cara main</h2><ul><li><b>Lempar dadu</b>, lalu beli kota, kawasan, atau pulau tempatmu berhenti. Lawan yang singgah membayar sewa.</li><li>Punya <b>dua kota satu wilayah</b>? Bangun warung, toko, pasar, lalu hotel. Satu tingkat per kota tiap giliran.</li><li>Kota lawan yang masih kosong bisa <b>ditawar</b> dua kali harga, setelah kamu membayar sewanya.</li><li><b>Dadu kembar</b> berarti main lagi. Tiga kali beruntun, kamu ikut Ronda Malam.</li><li><b>Kas Gotong Royong</b> berisi pajak dan iuran. Tiap 5 ronde cair untuk pemain termiskin.</li><li><b>Pesta Rakyat</b> membuat sewa satu kota jadi dua kali lipat, pindah tiap 4 ronde.</li><li><b>Main bareng teman</b> 2 sampai 4 orang dengan kode room. Kalau giliran terlalu lama, komputer menggantikan sampai pemainnya kembali.</li><li>Uang kurang? <b>Gadai</b> tanah atau bongkar bangunan. Kalau tetap kurang, kamu bangkrut.</li></ul><p class="catat">Geser papan untuk melihat-lihat, ketuk petak untuk rinciannya.</p><div class="tb"><button class="t u" data-j="1">Mengerti</button></div>`);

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
    for (const e of ev) { if (id !== sesi) return; if (senyapkan) { D.segarkan(s); if (e.t === 'bangun') bunyi.bangun(); else if (e.t === 'jual') bunyi.dapat(); else if (e.t === 'tebus') bunyi.beli(); if (R && !R.tunda.includes(a)) R.tunda.push(a); } else { await mainkan(e); if (id !== sesi) return; } }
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
    if (!R) simpan.tulis('gim', null); kepala(); const id = sesi, u = s.pemain.map((p, i) => i).sort((a, b) => KN.kaya(s, b) - KN.kaya(s, a)), m = u[0]; bunyi.menang(); pesan('Permainan selesai'); D.giliran(m); D.lompat(m);
    const j = await lembar(`<h2>${m === SAYA ? 'Kamu juara Nusantara!' : s.pemain[m].nama + ' juara Nusantara'}</h2><p>Dihitung dari uang, tanah, dan bangunan.</p>${u.map((i, k) => `<div class="baris"><img src="${potret[s.pemain[i].tokoh]}" alt=""><span>${k + 1}. ${nama(i)}</span><b>${s.pemain[i].keluar ? 'Bangkrut' : rp(KN.kaya(s, i))}</b></div>`).join('')}<div class="tb"><button class="t" data-j="menu">Ke menu</button><button class="t u" data-j="lagi">${R ? 'Main lagi bareng' : 'Main lagi'}</button></div>`, true);
    if (id !== sesi || !j) return; if (R) return selesaiDaring(j);
    j === 'lagi' ? baru() : keMenu();
  }

  // ---------- main bareng: room, lobi, dan sinkron ----------
  let R = null; // { kode, doc, n, dasar, antre, tunda, bangun, tenggat, batal, berhenti }
  const ALAMAT = 'https://s2astudio.github.io/Keliling-Nusantara/', bulat = (v, a = -1e9, b = 1e9) => Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v * 100) / 100)) : 0;
  // Data dari HP orang lain selalu dirapikan: hanya angka dan pilihan yang dikenal yang lolos.
  function bersih(t) {
    const o = typeof t === 'string' ? JSON.parse(t) : t, satu = (v, a) => a.includes(v) ? v : a[0], F = ['lempar', 'beli', 'tawar', 'mudik', 'utang', 'akhir', 'tamat'], np = Math.max(2, Math.min(4, o.pemain.length));
    return {
      v: 1, benih: o.benih | 0, mode: satu(o.mode, ['cepat', 'tuntas']), batas: bulat(o.batas, 0, 99), ronde: bulat(o.ronde, 1, 9999), giliran: bulat(o.giliran, 0, np - 1), fase: satu(o.fase, F), lagi: !!o.lagi, kembar: bulat(o.kembar, 0, 3), dadu: [0, 1].map(i => bulat(o.dadu?.[i], 1, 6)),
      kas: bulat(o.kas), pesta: bulat(o.pesta, -1, 31), lanjut: satu(o.lanjut, ['', ...F]), tujuan: -1, dibangun: (o.dibangun || []).slice(0, 32).map(q => bulat(q, 0, 31)), tumpuk: Object.fromEntries(['kabar', 'gotong'].map(j => [j, (o.tumpuk?.[j] || []).slice(0, 20).map(q => bulat(q, 0, KARTU[j].length - 1))])), juara: bulat(o.juara, -1, np - 1),
      pemain: o.pemain.slice(0, np).map(p => ({ nama: DARING.nama(p.nama) || 'Pemain', tokoh: bulat(p.tokoh, 0, 3), bot: !!p.bot, uang: bulat(p.uang), pos: bulat(p.pos, 0, 31), tahan: bulat(p.tahan, 0, 2), bebas: bulat(p.bebas, 0, 99), keluar: !!p.keluar })),
      milik: PETAK.map((_, i) => { const m = o.milik[i] || {}; return { o: bulat(m.o, -1, np - 1), l: bulat(m.l, 0, 4), g: !!m.g }; }),
    };
  }
  const AKSI = ['lempar', 'tebusronda', 'beli', 'tawar', 'lewat', 'mudik', 'bangun', 'jual', 'jualotomatis', 'tebus', 'lunas', 'akhiri'];
  const aksiSah = a => ({ t: AKSI.includes(a?.t) ? a.t : '', ...(a?.petak === undefined ? {} : { petak: bulat(a.petak, 0, 31) }) });
  const tampilMenu = v => { for (const i of ['siapkan', 'pintu', 'lobi']) $(i).hidden = i !== v; $('menu').classList.toggle('room', v === 'lobi'); $('mode').hidden = false; $(v === 'lobi' ? 'lobi' : 'siapkan').insertBefore($('mode'), v === 'lobi' ? $('undang') : $('mulai')); $('mode').style.marginBottom = v === 'lobi' ? '12px' : ''; ruang(); };
  const galat = e => { console.warn(e); return e?.pesan || (e?.code === 'resource-exhausted' ? 'Kuota main online hari ini habis. Coba lagi besok.' : e?.code === 'permission-denied' ? 'Ditolak server. Coba buat room baru.' : 'Tidak bisa tersambung. Periksa internetmu, lalu coba lagi.'); };
  const gagalDaring = e => { $('pesanlobi').textContent = galat(e); };
  function lepasRoom() { R?.berhenti?.(); R?.bangun?.(); R = null; }
  function bukaPintu(kode = '') { tampilMenu('pintu'); $('nama').value = simpan.baca('nama') || ''; $('kode').value = kode; $('galat').textContent = ''; DARING.mulai().catch(tutupPintu); if (kode && !$('nama').value) $('nama').focus(); }
  const tutupPintu = e => { $('galat').innerHTML = location.hostname.endsWith('github.io') || location.hostname === 'localhost' ? '' : `Main bareng hanya bisa di website: <a href="https://is.gd/kelilingnusantara" target="_blank" rel="noopener">is.gd/kelilingnusantara</a>`; if (!$('galat').textContent) $('galat').textContent = galat(e); };
  async function masukRoom(cari) {
    const n = DARING.nama($('nama').value); if (n.length < 2) { $('galat').textContent = 'Isi nama dulu, minimal 2 huruf atau angka.'; return $('nama').focus(); }
    simpan.tulis('nama', n); $('nama').value = n; $('galat').textContent = ''; $('buatroom').disabled = $('gabung').disabled = true; $('galat').textContent = 'Menyambung…';
    try { await DARING.mulai(); const k = await cari(n); $('galat').textContent = ''; dengarRoom(k); } catch (e) { tutupPintu(e); } finally { $('buatroom').disabled = $('gabung').disabled = false; }
  }
  $('bareng').onclick = async () => {
    nyala(); bunyi.tekan(); const r = simpan.baca('room'); if (!r) return bukaPintu();
    $('bareng').disabled = true; $('bareng').textContent = 'Menyambung…'; try { await DARING.mulai(); await DARING.gabung(r, DARING.nama(simpan.baca('nama')) || 'Pemain', pilih); dengarRoom(r); } catch (e) { if (e.pesan) simpan.tulis('room', null); bukaPintu(); tutupPintu(e); } finally { $('bareng').disabled = false; gambarMenu(); }
  };
  $('buatroom').onclick = () => { bunyi.tekan(); masukRoom(n => DARING.buat(n, pilih, mode)); };
  $('gabung').onclick = () => { bunyi.tekan(); const k = DARING.kodeRapi($('kode').value); $('kode').value = k; if (!DARING.kodeSah(k)) { $('galat').textContent = 'Kodenya berupa kata dan 3 angka, misalnya BAKSO123.'; return; } masukRoom(async n => { await DARING.gabung(k, n, pilih); return k; }); };
  $('kode').onkeydown = e => { if (e.key === 'Enter') $('gabung').click(); };
  $('mundur').onclick = () => { bunyi.tekan(); tampilMenu('siapkan'); gambarMenu(); };
  $('salin').onclick = async () => { const l = ALAMAT + '?room=' + R.kode; try { await navigator.clipboard.writeText(l); $('salin').textContent = 'Tersalin'; } catch { $('pesanlobi').textContent = l; } setTimeout(() => $('salin').textContent = 'Salin tautan', 1800); };
  $('keluarroom').onclick = () => { bunyi.tekan(); const k = R.kode; simpan.tulis('room', null); lepasRoom(); DARING.keluarkan(k, DARING.uid).catch(() => { }); keMenu(); };
  $('kursi').onclick = e => { const b = e.target.closest('button'); if (b) DARING.keluarkan(R.kode, R.doc.uids[+b.dataset.k]).catch(gagalDaring); };
  $('mulairoom').onclick = async () => {
    bunyi.beli(); $('mulairoom').disabled = true;
    try { await DARING.main(R.kode, d => { const p = d.kursi.map(q => ({ nama: q.nama, tokoh: q.tokoh, bot: false })); for (const i of [0, 1, 2, 3]) if (p.length < 4 && !p.some(q => q.tokoh === i)) p.push({ nama: TOKOH[i].nama, tokoh: i, bot: true }); return { s: JSON.stringify(KN.buat({ benih: Math.random() * 2 ** 31, mode: d.mode, pemain: p })), ekor: '[]', giliran: d.uids[0], batas: 60 }; }); } catch (e) { gagalDaring(e); $('mulairoom').disabled = false; }
  };
  function undangan() { const k = DARING.kodeRapi(new URLSearchParams(location.search).get('room')); if (!DARING.kodeSah(k)) return; try { history.replaceState(null, '', location.pathname); } catch { } bukaPintu(k); }
  function dengarRoom(k) { lepasRoom(); simpan.tulis('room', k); const r = R = { kode: k, doc: null, n: -1, dasar: '', antre: [], tunda: [], tenggat: 0, batal: false, gen: 0, rantai: Promise.resolve() }; r.berhenti = DARING.dengar(k, d => { if (R === r) kabarRoom(d); }, e => { if (R === r) { const p = galat(e); keMenu(); bukaPintu(k); $('galat').textContent = p; } }); }
  function gambarLobi() {
    const d = R.doc, tuan = d.tuan === DARING.uid; if ($('menu').hidden || $('lobi').hidden) { const r = R; R = null; keMenu(); R = r; tampilMenu('lobi'); }
    $('kodeku').textContent = R.kode; mode = d.mode; for (const q of $('mode').children) { q.setAttribute('aria-pressed', q.dataset.m === mode); q.disabled = !tuan; }
    const aku = d.kursi.find(q => q.uid === DARING.uid); pilih = bulat(aku.tokoh, 0, 3); [...$('tokoh').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === pilih); b.disabled = d.kursi.some(q => q.uid !== DARING.uid && q.tokoh === i); b.style.opacity = b.disabled ? .4 : 1; }); $('kerja').textContent = TOKOH[pilih].kerja;
    $('kursi').innerHTML = [0, 1, 2, 3].map(i => { const q = d.kursi[i]; return q ? `<div><img src="${potret[bulat(q.tokoh, 0, 3)]}" alt=""><span>${DARING.nama(q.nama)}${q.uid === DARING.uid ? ' (kamu)' : ''}</span>${q.uid === d.tuan ? '<small>Tuan rumah</small>' : tuan ? `<button data-k="${i}">Keluarkan</button>` : ''}</div>` : ''; }).join('') + (d.kursi.length < 4 ? `<div class="k"><i></i><span>${4 - d.kursi.length} kursi kosong, diisi komputer</span></div>` : '');
    $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(`Main Keliling Nusantara bareng yuk! Kode room: ${R.kode}\n${ALAMAT}?room=${R.kode}`);
    $('mulairoom').hidden = !tuan; $('mulairoom').disabled = d.uids.length < 2; $('mulairoom').textContent = d.uids.length < 2 ? 'Menunggu teman…' : `Mulai, ${d.uids.length} orang`; $('pesanlobi').textContent = tuan ? '' : 'Menunggu tuan rumah memulai…'; ruang();
  }
  const wakilku = () => R.doc.wakil.includes(DARING.uid), rapi = t => JSON.stringify(bersih(t));
  function kabarRoom(d) {
    if (!d || !d.uids.includes(DARING.uid)) { const p = d ? 'Kamu sudah tidak ada di room ini.' : 'Room ini sudah ditutup.'; simpan.tulis('room', null); keMenu(); bukaPintu(); $('galat').textContent = p; return; }
    if (d.status === 'lobi') { R.doc = d; R.n = -1; return gambarLobi(); }
    if (R.n < 0) return lompat(d); // baru masuk atau baru mulai
    if (d.n < R.n) { R.doc.wakil = d.wakil; return; } // langkahku sendiri sedang dikirim
    if (d.n === R.n) { const beda = d.s !== R.dasar; R.doc = d; if (beda) return lompat(d); R.bangun?.(); return; }
    let baru = []; try { baru = JSON.parse(d.ekor).filter(q => q.n > R.n); } catch { }
    if (baru.length !== d.n - R.n) return lompat(d);
    if (jawab || tutupLembar || R.tunda.length) batalkan();
    R.antre.push(...baru.flatMap(q => q.a.map(aksiSah))); R.n = d.n; R.dasar = d.s; R.doc = d; R.tenggat = performance.now() + d.batas * 1000; R.bangun?.();
  }
  // Giliranku diambil alih: buang pilihan yang belum terkirim.
  function batalkan() { if (jawab) { const j = jawab; jawab = null; j({ t: 'batal' }); } if (R.tunda.length) { s = bersih(R.dasar); R.tunda = []; D.segarkan(s); } if (tutupLembar && !tutupLembar.wajib) { R.batal = true; tutupLembar(null); setTimeout(() => { if (R) R.batal = false; }, 50); } }
  function lompat(d) {
    s = bersih(d.s); SAYA = d.uids.indexOf(DARING.uid); Object.assign(R, { doc: d, n: d.n, dasar: d.s, antre: [], tunda: [], tenggat: performance.now() + d.batas * 1000 }); jawab = null; if (tutupLembar) tutupLembar(null); $('efek').innerHTML = '';
    if (wakilku()) DARING.wakil(R.kode, false).catch(() => { }); masuk(putarDaring);
  }
  // Lanjutkan giliran komputer dan pemain yang digantikan sampai tiba di orang yang aktif.
  function lanjutkan(z, out, wakil) {
    const u = R.doc.uids, aktif = u.filter((q, i) => !wakil.includes(q)); let detik = 45;
    const jalan = a => { KN.aksi(z, a); out.push(a); }; if (!aktif.length) return;
    for (let i = 0; i < 80 && z.fase !== 'tamat'; i++) {
      const g = z.giliran, p = z.pemain[g];
      if (!p.bot && !p.keluar && !wakil.includes(u[g])) { const akhir = out.at(-1)?.t; if (z.fase !== 'akhir' || !out.length || ['bangun', 'jual', 'tebus'].includes(akhir) || (KN.punya(z, g).some(q => KN.bolehBangun(z, q)) && !(z.lagi && !p.tahan))) break; jalan({ t: 'akhiri' }); }
      else jalan(KN.bot(z));
    }
  }
  async function kirim(aksi, tambahWakil = []) {
    const r = R, w = [...r.doc.wakil, ...tambahWakil], z = JSON.parse(JSON.stringify(s)), out = []; for (const a of aksi) { KN.aksi(z, a); out.push(a); } if (aksi.length || !r.tunda.length) lanjutkan(z, out, w);
    const semua = [...r.tunda, ...out]; r.tunda = []; if (!semua.length) { await D.tunggu(800); return; }
    const u = r.doc.uids, g = z.giliran, orang = !z.pemain[g].bot && !z.pemain[g].keluar, isi = { s: JSON.stringify(z), aksi: semua, tambahWakil, giliran: z.fase === 'tamat' ? '' : orang ? u[g] : DARING.uid, batas: Math.min(280, Math.round(45 + out.reduce((q, a) => q + (a.t === 'lempar' ? 7 : 1.5), 0))) };
    const n = r.n; r.n = n + 1; r.dasar = isi.s; r.doc = { ...r.doc, n: n + 1, s: isi.s, giliran: isi.giliran, batas: isi.batas, wakil: w }; r.antre.push(...out); r.tenggat = performance.now() + isi.batas * 1000;
    // Dikirim satu per satu: langkah berikutnya menunggu yang sebelumnya benar-benar tersimpan.
    const g0 = r.gen; r.rantai = r.rantai.then(async () => {
      for (let c = 0; R === r && r.gen === g0; c++) try { await DARING.langkah(r.kode, n, isi); r.putus = false; return; } catch (e) {
        if (R !== r || r.gen !== g0) return;
        if (e.basi || e.pesan || (e.code === 'permission-denied' && c > 1)) { r.gen++; r.putus = false; r.n = -1; r.berhenti(); r.berhenti = DARING.dengar(r.kode, d => { if (R === r) kabarRoom(d); }, gagalDaring); return; }
        r.putus = true; await new Promise(q => setTimeout(q, Math.min(8000, 700 * 2 ** c)));
      }
    });
  }
  const tunggu = () => new Promise(r => { R.bangun = () => { R && (R.bangun = null); r(); }; });
  async function putarDaring() {
    const id = ++sesi, r = R; let gil = -1; const sah = () => id === sesi && R === r;
    while (sah()) {
      kepala(); if (!D.kam.seret || gil !== s.giliran) { D.kam.seret = false; D.giliran(s.giliran); } gil = s.giliran;
      if (r.antre.length) { D.cepat = Math.max(laju, r.antre.length > 45 ? 3 : r.antre.length > 24 ? 2 : 1); await jalankan(r.antre.shift()); continue; }
      D.cepat = laju; if (!r.tunda.length && JSON.stringify(s) !== rapi(r.dasar)) { s = bersih(r.dasar); D.pasang(s); kepala(); }
      if (s.fase === 'tamat') return selesai();
      const g = s.giliran, pemain = s.pemain[g];
      if (r.doc.giliran === DARING.uid && !wakilku()) {
        if (g !== SAYA || pemain.keluar) { await kirim([]); continue; }
        const a = await tanya(); if (!sah()) return; if (a.t === 'batal') continue;
        if (a.t === 'aset') { const n = r.n; await aset(); if (!sah()) return; if (r.n !== n) continue; if (s.fase === 'utang' && saya().uang >= 0) { const l = { t: 'lunas' }; KN.aksi(s, l); r.tunda.push(l); } if (r.tunda.length) await kirim([]); }
        else await kirim([a]);
      } else {
        if (wakilku()) { panel('<p class="pesan">Komputer sedang menggantikanmu</p><div class="tb"><button class="t u" data-a="kembali">Aku kembali</button></div>'); jawab = () => { DARING.wakil(r.kode, false).catch(gagalDaring); pesan('Menyambung lagi…'); }; }
        else if (saya().keluar) pesan(`Kamu bangkrut. Sekarang giliran ${pemain.nama}`); else pesan(`Menunggu <b>${pemain.nama}</b>…`);
        await tunggu(); if (sah() && wakilku() === false) jawab = null;
      }
    }
  }
  // Batas waktu giliran. Kalau lewat, pemain lain yang aktif meminta komputer menggantikan.
  setInterval(() => {
    if (!R || !s || !R.doc || R.doc.status !== 'main' || R.n < 0) return; const e = $('waktu'), sisa = Math.ceil((R.tenggat - performance.now()) / 1000), g = R.doc.giliran, aktif = R.doc.uids.filter(u => !R.doc.wakil.includes(u) && u !== g);
    if (e) { e.hidden = !R.putus && (!g || R.antre.length > 0 || sisa > 30 || !R.doc.uids.some(u => u !== g && !R.doc.wakil.includes(u))); e.textContent = R.putus ? 'Menyambung lagi…' : g === DARING.uid ? `Waktumu ${Math.max(0, sisa)} dtk` : `Sisa ${Math.max(0, sisa)} dtk`; }
    if (g && g !== DARING.uid && !wakilku() && !R.antre.length && !R.putus && sisa < -(2 + aktif.indexOf(DARING.uid) * 5)) kirim([], [g]).then(() => R?.bangun?.());
  }, 1000);
  async function selesaiDaring(j) { if (j === 'lagi') { pesan('Membuka lobi lagi…'); try { await DARING.ulang(R.kode); } catch (e) { pesan(galat(e)); } } else { const k = R.kode; simpan.tulis('room', null); DARING.wakil(k, true).catch(() => { }); keMenu(); } }

  // ---------- menu ----------
  function gambarMenu() { $('tokoh').innerHTML = TOKOH.map((t, i) => `<button data-i="${i}" aria-pressed="${i === pilih}"><img src="${potret[i]}" alt="">${t.nama}</button>`).join(''); $('kerja').textContent = TOKOH[pilih].kerja; $('lanjut').hidden = !simpan.baca('gim'); const r = simpan.baca('room'); $('bareng').textContent = r ? 'Kembali ke room ' + DARING.kodeRapi(r) : 'Main bareng teman'; }
  $('tokoh').onclick = e => { const b = e.target.closest('button'); if (!b) return; const mau = +b.dataset.i; bunyi.tekan(); if (R) { if (!R.doc?.kursi.some(q => q.uid !== DARING.uid && q.tokoh === mau)) DARING.ganti(R.kode, mau).catch(gagalDaring); return; } pilih = mau; simpan.tulis('tokoh', pilih); gambarMenu(); $('tokoh').children[pilih].focus(); };
  $('mode').onclick = e => { const b = e.target.closest('button'); if (!b || (R && R.doc?.tuan !== DARING.uid)) return; mode = b.dataset.m; bunyi.tekan(); if (R) DARING.mode(R.kode, mode).catch(gagalDaring); for (const q of $('mode').children) q.setAttribute('aria-pressed', q === b); };
  function keMenu() { lepasRoom(); tampilMenu('siapkan'); sesi++; jawab = null; tutupLembar = null; s = null; $('tirai').hidden = true; $('gim').hidden = true; $('menu').hidden = false; $('efek').innerHTML = ''; D.kosong(); D.sembunyiDadu(); D.sorot([]); D.kam.menu = true; Object.assign(D.kam, { sx: 0, sz: 0, sl: 11.2, seret: false }); gambarMenu(); ruang(); }
  let kameraDekat = true;
  const ikonKamera = () => { $('kamera').innerHTML = kameraDekat ? '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg>'; $('kamera').setAttribute('aria-label', kameraDekat ? 'Lihat seluruh papan' : 'Ikuti dari dekat'); };
  function masuk(alur = putar) { $('menu').hidden = true; $('gim').hidden = false; D.kam.menu = false; D.kam.putar = 0; D.kam.dekat = kameraDekat; D.cepat = laju; tonton = false; modeMudik = false; $('laju').textContent = laju + '×'; ikonKamera(); D.pasang(s); alur(); }
  function baru() { const u = [pilih, ...[0, 1, 2, 3].filter(i => i !== pilih)]; SAYA = 0; s = KN.buat({ benih: Math.random() * 2 ** 31, mode, pemain: u.map((t, i) => ({ nama: TOKOH[t].nama, tokoh: t, bot: i > 0 })) }); masuk(); }
  $('main').onclick = async () => { nyala(); bunyi.beli(); if (!simpan.baca('tahu')) { simpan.tulis('tahu', 1); await bantuan(); } baru(); };
  $('lanjut').onclick = () => { const d = simpan.baca('gim'); if (d?.s?.v !== 1) return gambarMenu(); nyala(); s = d.s; SAYA = d.SAYA; masuk(); };
  $('kamera').onclick = () => { bunyi.tekan(); kameraDekat = !kameraDekat; D.kam.dekat = kameraDekat; D.kam.seret = false; ikonKamera(); D.fokusPetak(s.pemain[s.giliran].pos); };
  $('laju').onclick = () => { bunyi.tekan(); laju = laju === 1 ? 2 : laju === 2 ? 4 : 1; D.cepat = laju; simpan.tulis('laju', laju); $('laju').textContent = laju + '×'; };
  $('pilihan').onclick = async () => { if (tutupLembar) return; bunyi.tekan(); const j = await lembar(`<h2>Pilihan</h2><div class="tumpuk"><button class="t" data-j="aset">Asetku</button><button class="t" data-j="bantuan">Cara main</button><button class="t" data-j="suara">Suara: ${senyap ? 'mati' : 'nyala'}</button><button class="t" data-j="menu">${R ? 'Keluar, digantikan komputer' : 'Simpan dan ke menu'}</button><button class="t u" data-j="">Kembali bermain</button></div>`); if (j === 'aset') aset(); if (j === 'bantuan') bantuan(); if (j === 'suara') { senyap = !senyap; simpan.tulis('senyap', senyap); bunyi.tekan(); } if (j === 'menu') { if (R) DARING.wakil(R.kode, true).catch(() => { }); keMenu(); } };

  // geser dan ketuk papan
  let sen = null; const kv = $('dunia');
  kv.addEventListener('pointerdown', e => { if (!s || !e.isPrimary) return; sen = { x: e.clientX, y: e.clientY, g: false }; try { kv.setPointerCapture(e.pointerId); } catch { } });
  kv.addEventListener('pointermove', e => { if (!sen || !e.isPrimary) return; if (!sen.g && Math.hypot(e.clientX - sen.x, e.clientY - sen.y) < 9) return; if (sen.g) D.geser(e.clientX - sen.x, e.clientY - sen.y); sen = { x: e.clientX, y: e.clientY, g: true }; });
  kv.addEventListener('pointercancel', () => sen = null);
  kv.addEventListener('pointerup', e => { if (!sen) return; const g = sen.g; sen = null; if (g || !s || tutupLembar) return; const t = D.sentuh(e.clientX, e.clientY); if (t < 0) return; if (modeMudik && jawab) { if (t === 24) return; const j = jawab; jawab = null; bunyi.tekan(); return j({ t: 'mudik', petak: t }); } bunyi.tekan(); infoPetak(t); });
  document.addEventListener('visibilitychange', () => D.hidup = !document.hidden);

  keMenu(); $('main').textContent = 'Main sendiri'; $('main').disabled = $('bareng').disabled = false; undangan();
  const mulai = d => { if (d?.s?.v === 1 && !s) { s = d.s; SAYA = d.SAYA; masuk(); } }, hot = window.claude?.hot;
  hot?.snapshot(() => simpan.baca('gim') && s && !R ? simpan.baca('gim') : {}); hot?.ready ? hot.ready(mulai) : mulai(hot?.data);
  if (window.__uji) window.__uji({ D, get R() { return R; }, get s() { return s; }, set s(v) { s = v; }, masuk, KN }); else D.mulaiGambar();
})();
