/* app.js — Shell (header, navigasi), layar publik (landing, login username, wajib ganti sandi), PWA, dan booting. */
(function (w) {
  'use strict';
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var MENU = { dashboard: 'dashboard', unit: 'unit', 'unit-detail': 'unit', 'unit-form': 'unit', commissioning: 'commissioning', 'com-form': 'commissioning', laporan: 'laporan', master: 'admin', pengguna: 'admin', audit: 'admin' };
  var ITEM = [['dashboard', 'Dashboard', 'layout-dashboard'], ['unit', 'Unit', 'archive'], ['commissioning', 'Commissioning', 'badge-check'], ['laporan', 'Laporan', 'bar-chart']];
  var ADM = [['master', 'Master Site & Type', 'map-pin'], ['pengguna', 'Kelola Pengguna', 'users'], ['audit', 'Log Audit', 'shield']];
  var pop = null;

  /* ---------- PWA ---------- */
  var PWA = { evt: null, standalone: function () { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
    ios: function () { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !w.MSStream; },
    bisa: function () { return !PWA.standalone() && (!!PWA.evt || PWA.ios()); },
    pasang: function () {
      if (PWA.evt) { PWA.evt.prompt(); PWA.evt.userChoice.then(function () { PWA.evt = null; Shell.refreshPwa(); }); return; }
      if (PWA.ios()) Modal.buka({ judul: 'Pasang di iPhone/iPad', simpan: false, batal: 'Mengerti', html: '<ol style="padding-left:20px;display:grid;gap:8px"><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol>' });
    } };
  w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.evt = e; Shell.refreshPwa(); });
  w.addEventListener('appinstalled', function () { PWA.evt = null; Shell.refreshPwa(); Toast.ok('Aplikasi terpasang'); });

  /* ---------- Shell ---------- */
  var Shell = {
    bangun: function (b) {
      var me = Sesi.me, adm = me.peran === 'Admin', pill = function (x) { return '<a class="pill" data-m="' + x[0] + '" href="#/' + x[0] + '">' + x[1] + '</a>'; };
      $('#hdr').innerHTML = '<div class="hdr-in"><div class="hdr-top"><a class="brand" href="#/dashboard" aria-label="Management SPIP — Dashboard"><span class="logo">' + ik('logo', 22) + '</span><span class="t">Management SPIP</span></a>' +
        '<nav class="pills" aria-label="Menu utama">' + ITEM.map(pill).join('') + (adm ? '<span class="rel"><button class="pill" data-m="admin" data-sh="admin" aria-haspopup="true">Admin' + ik('chevron-down', 14) + '</button></span>' : '') + '</nav>' +
        '<div class="acts"><a class="btn btn-g btn-s btn-ekspor" href="#/laporan">' + ik('download', 16) + 'Ekspor Laporan</a><span class="rel"><button class="ibtn" data-sh="bell" aria-label="Notifikasi" aria-haspopup="true">' + ik('bell', 20) + '<span class="dot" id="dot" hidden></span></button></span><span class="rel"><button class="ava" data-sh="avatar" aria-label="Menu akun ' + esc(me.nama) + '" aria-haspopup="true">' + esc(inisial(me.nama)) + '</button></span></div></div>' +
        '<div class="hero" id="hero" hidden><div class="tgl" id="h-tgl"></div><h1 id="h-sapa"></h1><p id="h-sub">Memuat ringkasan…</p></div></div>';
      $('#bnav').innerHTML = ITEM.map(function (x) { return '<a data-m="' + x[0] + '" href="#/' + x[0] + '">' + ik(x[2], 22) + x[1] + '</a>'; }).join('') + (adm ? '<a data-m="admin" href="#/master">' + ik('shield', 22) + 'Admin</a>' : '');
      this.badge(b.badge); this.dibangun = me.email;
    },
    pasang: function (b) { Sesi.terapkanBoot(b); this.bangun(b); },
    badge: function (b) { var d = $('#dot'); if (d) d.hidden = !(b && (b.breakdown + b.kedaluwarsa + b.akan)); },
    tampil: function (h) {
      $('#layar').hidden = true; $('#layar').innerHTML = ''; var app = $('#app'); app.hidden = false;
      if (this.dibangun !== Sesi.me.email) this.bangun(Sesi.boot || { badge: null });
      app.setAttribute('data-hero', h.hero ? '1' : '0'); $('#hero').hidden = !h.hero;
      var id = Router.cur ? Router.cur.id : '', aktif = MENU[id];
      $$('[data-m]').forEach(function (e) { if (e.getAttribute('data-m') === aktif) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current'); });
      if (h.hero) { var n = new Date(), j = n.getHours(); $('#h-tgl').textContent = HARI[n.getDay()] + ', ' + n.getDate() + ' ' + BL[n.getMonth()] + ' ' + n.getFullYear(); $('#h-sapa').textContent = 'Selamat ' + (j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam') + ', ' + Sesi.me.nama; }
      this.tutupPop();
    },
    sembunyi: function () { $('#app').hidden = true; $('#layar').hidden = false; this.tutupPop(); },
    hero: function (d) {
      var k = d.kpi, normal = k.total ? Math.round((d.op.Operasional || 0) / k.total * 1000) / 10 : 0, bd = d.op.Breakdown || 0;
      $('#h-sub').textContent = k.total ? String(normal).replace('.', ',') + '% unit beroperasi normal. ' + (bd ? 'Terdapat ' + bd + ' unit breakdown yang membutuhkan tindak lanjut segera.' : 'Tidak ada unit breakdown saat ini.') : 'Belum ada unit terdaftar. Mulai dengan menambahkan unit pertama.';
      this.badge({ breakdown: bd, kedaluwarsa: k.kedaluwarsa, akan: k.akan });
    },
    refreshPwa: function () { var b = $('#btn-pwa'); if (b) b.hidden = !PWA.bisa(); },
    tutupPop: function () { if (pop) { pop.remove(); pop = null; } },
    buka: function (anchor, html) {
      this.tutupPop(); var d = document.createElement('div'); d.className = 'menu-pop'; d.innerHTML = html; anchor.parentNode.appendChild(d); pop = d; return d;
    }
  };
  w.Shell = Shell;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sh]');
    if (!b) { if (pop && !e.target.closest('.menu-pop')) Shell.tutupPop(); var a = e.target.closest('.menu-pop a'); if (a) Shell.tutupPop(); return; }
    var j = b.getAttribute('data-sh'); if (pop && pop.parentNode === b.parentNode) return Shell.tutupPop(); var me = Sesi.me, bd = (Sesi.boot && Sesi.boot.badge) || {};
    if (j === 'admin') Shell.buka(b, ADM.map(function (x) { return '<a href="#/' + x[0] + '">' + ik(x[2], 18) + x[1] + '</a>'; }).join(''));
    if (j === 'bell') { var d = Shell.buka(b, '<div class="hd"><b>Perlu perhatian</b><span class="muted">Ringkasan unit prioritas</span></div><a href="#/unit?op=Breakdown">' + ik('alert-triangle', 18) + 'Breakdown: <b>' + (bd.breakdown || 0) + '</b></a><a href="#/unit?sc=Kedaluwarsa">' + ik('calendar-x', 18) + 'Kedaluwarsa: <b>' + (bd.kedaluwarsa || 0) + '</b></a><a href="#/unit?sc=Akan%20Jatuh%20Tempo">' + ik('clock', 18) + 'Akan jatuh tempo: <b>' + (bd.akan || 0) + '</b></a>'); d.style.right = '-50px'; }
    if (j === 'avatar') Shell.buka(b, '<div class="hd"><b>' + esc(me.nama) + '</b><span class="muted" style="word-break:break-all">@' + esc(me.user) + '</span><br><span class="badge ' + (me.peran === 'Admin' ? 'b-ok' : 'b-neu') + '" style="margin-top:6px">' + esc(me.peran) + '</span></div><button data-sh2="pwa" id="btn-pwa" ' + (PWA.bisa() ? '' : 'hidden') + '>' + ik('smartphone', 18) + 'Pasang aplikasi</button><button data-sh2="sandi">' + ik('key', 18) + 'Ubah kata sandi</button><button data-sh2="segar">' + ik('refresh', 18) + 'Segarkan data</button><button data-sh2="keluar">' + ik('log-out', 18) + 'Keluar</button><div class="muted" style="padding:6px 12px;font-size:12px">Versi ' + w.VERSI + '</div>');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sh2]'); if (!b) return; var j = b.getAttribute('data-sh2'); Shell.tutupPop();
    if (j === 'pwa') PWA.pasang();
    if (j === 'keluar') Sesi.keluar();
    if (j === 'sandi') Layar.dialogSandi();
    if (j === 'segar') { var p = Sesi.me.peran === 'Admin' ? T('sys.segarkan', {}, { diam: true }).catch(function () { }) : Promise.resolve(); p.then(function () { Data.hapusSemua(); Data.segarSekali = true; Router.muatUlang(); Toast.ok('Data disegarkan'); }); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') Shell.tutupPop(); });

  /* ---------- Layar publik ---------- */
  var Layar = {
    landing: function () {
      var L = $('#layar'); document.title = 'Management SPIP — Register & Commissioning Unit';
      var fitur = [['archive', 'i-teal', 'Register Unit Terpusat', 'Data identitas, lokasi Site, Type, dan status operasional unit dalam satu tempat.'], ['calendar-check', 'i-sand', 'Hitung Otomatis 12 Bulan', 'Status Berlaku, Akan Jatuh Tempo, dan Kedaluwarsa dihitung otomatis.'], ['upload-cloud', 'i-teal', 'Arsip Berkas Google Drive', 'Unggah berita acara, sertifikat, dan foto inspeksi langsung ke folder unit.'], ['shield-check', 'i-sand', 'Jejak Audit & Hak Akses', 'Kontrol peran Admin & Tamu serta pencatatan riwayat perubahan data.']];
      L.innerHTML = '<header class="lp-nav"><a class="brand" href="#/" style="color:var(--teal)"><span class="logo" style="background:var(--teal)">' + ik('logo', 22) + '</span>Management SPIP</a><nav aria-label="Navigasi halaman"><a href="#/" data-gulir="fitur">Fitur</a><a href="#/" data-gulir="alur">Alur Kerja</a><a href="#/" data-gulir="keamanan">Keamanan</a></nav><div style="display:flex;gap:8px"><button class="btn btn-o btn-s" data-aksi-pwa hidden id="pwa-l">' + ik('download', 15) + 'Pasang</button><a class="btn btn-r btn-s" href="#/masuk">Masuk' + ik('log-in', 16) + '</a></div></header>' +
        '<section class="lp-hero" aria-labelledby="jd"><span class="tag"><i style="width:8px;height:8px;border-radius:50%;background:var(--sand)"></i>Sistem Internal Pertambangan • Data Aman di Google Drive</span><h1 id="jd">Kelola Register & Commissioning Unit SPIP Secara Terpusat</h1><p>Pantau status operasional sarana prasarana instalasi pertambangan, masa berlaku commissioning 12 bulan otomatis, dan arsip berkas bukti di Google Drive dalam satu platform.</p><div class="cta"><a class="btn btn-r" href="#/masuk">Masuk ke Aplikasi' + ik('arrow-right', 18) + '</a><button class="btn btn-g" data-gulir="fitur">Lihat Fitur</button></div></section>' +
        '<section class="lp-sec" id="fitur"><div class="eb">Fitur Utama</div><h2>Dirancang untuk Keandalan Operasional Tambang</h2><p class="muted">Memudahkan teknisi lapangan dan tim manajemen dalam menjaga kepatuhan commissioning unit SPIP.</p><div class="fit">' + fitur.map(function (f) { return '<div class="card"><span class="ico ' + f[1] + '">' + ik(f[0], 24) + '</span><h3>' + f[2] + '</h3><p class="muted">' + f[3] + '</p></div>'; }).join('') + '</div></section>' +
        '<section class="lp-sec" id="alur"><div class="card" style="padding:28px 22px"><div class="eb">Alur Kerja</div><h2>Tiga Langkah Praktis Pengelolaan SPIP</h2><div class="stp">' + [['Masuk dengan Username', 'Cukup username dan kata sandi yang diberikan Admin. Tidak perlu email atau akun Google.'], ['Pantau Dashboard Prioritas', 'Identifikasi unit yang mengalami breakdown, akan jatuh tempo, atau kedaluwarsa secara langsung.'], ['Catat Commissioning & Ekspor Laporan', 'Perbarui hasil inspeksi, simpan bukti ke Google Drive, dan unduh laporan kepatuhan kapan saja.']].map(function (s, i) { return '<div class="s"><div class="n">' + (i + 1) + '</div><b>' + s[0] + '</b><p class="muted">' + s[1] + '</p></div>'; }).join('') + '</div></div></section>' +
        '<section class="lp-sec" id="keamanan"><div class="eb">Keamanan</div><h2>Hanya untuk Akun yang Terdaftar</h2><p class="muted">Kata sandi disimpan terenkripsi (hash + salt), akun terkunci sementara setelah 5 kali salah, dan peran Admin/Tamu diperiksa di server pada setiap permintaan — bukan sekadar menyembunyikan tombol. Setiap perubahan tercatat di log audit.</p></section>' +
        '<footer class="lp-ft"><span class="brand" style="font-size:15px;color:var(--text)"><span class="logo" style="background:var(--teal);width:30px;height:30px">' + ik('logo', 18) + '</span>Management SPIP</span><span>Hanya untuk pengguna terdaftar perusahaan.</span></footer>';
      $$('[data-gulir]', L).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('data-gulir')); if (t) t.scrollIntoView({ behavior: 'smooth' }); }; });
      var p = $('#pwa-l'); if (p) { p.hidden = !PWA.bisa(); p.onclick = PWA.pasang; }
    },
    login: function () {
      var L = $('#layar'); document.title = 'Masuk — Management SPIP';
      L.innerHTML = '<div class="login"><div class="kt"><div class="brand"><span class="logo">' + ik('logo', 22) + '</span>Management SPIP</div><h1>Masuk ke Management SPIP</h1><p>Masukkan username dan kata sandi Anda.</p>' +
        '<form id="fl" novalidate style="text-align:left;display:grid;gap:14px"><div class="f"><label for="lu">Username</label><input id="lu" name="username" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" data-fokus></div>' +
        '<div class="f"><label for="lp">Kata sandi</label><div class="pw"><input id="lp" name="password" type="password" autocomplete="current-password" maxlength="200"><button type="button" id="mata" class="mata" aria-label="Tampilkan kata sandi">' + ik('eye', 20) + '</button></div></div><div id="gerr" role="alert"></div>' +
        '<button class="btn btn-r" type="submit" id="lb" style="width:100%;min-height:52px">Masuk</button></form>' +
        '<p class="muted" style="margin:18px 0 0;font-size:13px">Lupa kata sandi? Hubungi Admin SPIP untuk mereset.</p><p style="margin:14px 0 0"><a class="lnk" href="#/">Kembali ke Beranda</a></p><p class="muted" style="margin:10px 0 0;font-size:12px">Versi ' + w.VERSI + '</p></div></div>';
      var err = function (m) { $('#gerr').innerHTML = '<div class="err-box">' + ik('alert-circle', 18) + '<span>' + esc(m) + '</span></div>'; var b = $('#lb'); b.disabled = false; b.innerHTML = 'Masuk'; };
      $('#mata').onclick = function () { var i = $('#lp'), t = i.type === 'password'; i.type = t ? 'text' : 'password'; this.innerHTML = ik(t ? 'eye-off' : 'eye', 20); this.setAttribute('aria-label', t ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); };
      $('#fl').onsubmit = function (e) {
        e.preventDefault(); var un = $('#lu').value.trim(), pw = $('#lp').value; $('#gerr').innerHTML = '';
        if (!un || !pw) return err('Isi username dan kata sandi.');
        var b = $('#lb'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Memeriksa…';
        T('auth.login', { username: un, password: pw }, { lengkap: true, sesudah: AWAL }).then(function (res) {
          Data.hapusSemua(); var me = res.data.me; me.wajibGanti = !!res.data.wajibGanti; Sesi.simpan(res.data.token, me);
          if (me.wajibGanti) { location.hash = '#/ganti-sandi'; return; }
          Layar.masukDenganData(res);
        }).catch(function (er) { err(er.message); });
      };
      API.hangatkan('login');
    },
    /** Sesudah login/ganti sandi: boot + data awal sudah ikut di respons yang sama → dashboard langsung tampil tanpa menunggu. */
    masukDenganData: function (res) {
      var kunci = AWAL.map(function (x) { return Data.kunci(x[0], x[1]); }), boot = null;
      (res.sesudah || []).forEach(function (r, i) { if (r && r.ok) { Data.c[kunci[i]] = { d: r.data, t: Date.now(), h: hashData(r.data) }; if (i === 0) boot = r.data; } });
      Data.simpanSesi();   // simpan data awal di perangkat → buka ulang aplikasi langsung tampil
      if (Sesi.me && Sesi.me.peran === 'Admin') setTimeout(function () { Data.prefetch([['audit.list', {}]], true); }, 1200);   // log audit siap sebelum dibuka
      var jalan = function (b) { Shell.pasang(b); if (location.hash === '#/dashboard') Router.tampilkan(); else location.hash = '#/dashboard'; };
      if (boot) jalan(boot); else Sesi.muatBoot().then(jalan);
    },
    ganti: function () {
      var L = $('#layar'); document.title = 'Ganti Kata Sandi — Management SPIP';
      L.innerHTML = '<div class="login"><div class="kt"><div class="brand"><span class="logo">' + ik('logo', 22) + '</span>Management SPIP</div><h1>Buat kata sandi baru</h1><p>Halo <b>' + esc(Sesi.me.nama) + '</b>. Kata sandi Anda masih sementara. Ganti sekarang agar akun aman.</p>' + formSandi(true) + '<p style="margin:14px 0 0"><button class="lnk" id="kel" type="button">Keluar</button></p></div></div>';
      $('#kel').onclick = function () { Sesi.keluar(); }; pasangFormSandi($('#fg'), function (res) { Sesi.me.wajibGanti = false; Sesi.simpan(res.data.token, Sesi.me); Layar.masukDenganData(res); }, true);
    },
    dialogSandi: function () {
      var d = Modal.buka({ judul: 'Ubah kata sandi', simpan: 'Simpan kata sandi', html: formSandi(false), onSimpan: function (m) { return new Promise(function (ok) { pasangFormSandi($('#fg', m), function (res) { API.token = res.data.token; Sesi.simpanToken(res.data.token); Toast.ok('Kata sandi diubah'); ok(true); }, false, ok)(); }); } });
    }
  };
  var AWAL = [['auth.boot', {}], ['dash.data', {}], ['unit.list', {}], ['master.list', {}], ['com.list', {}], ['user.list', {}]];
  function formSandi(wajib) {
    return '<form id="fg" novalidate style="text-align:left;display:grid;gap:14px"><div class="f" data-f="lama"><label for="g-l">' + (wajib ? 'Kata sandi sementara' : 'Kata sandi saat ini') + '</label><input id="g-l" type="password" autocomplete="current-password" maxlength="200"></div>' +
      '<div class="f" data-f="baru"><label for="g-b">Kata sandi baru</label><input id="g-b" type="password" autocomplete="new-password" maxlength="100"><span class="hint">Minimal 8 karakter, memuat huruf dan angka.</span></div><div class="f" data-f="ulang"><label for="g-u">Ulangi kata sandi baru</label><input id="g-u" type="password" autocomplete="new-password" maxlength="100"></div><div id="gerr" role="alert"></div>' +
      (wajib ? '<button class="btn btn-p" type="submit" id="gb" style="width:100%;min-height:52px">Simpan &amp; Masuk</button>' : '') + '</form>';
  }
  /** Mengikat form; mengembalikan fungsi kirim (dipakai tombol modal). */
  function pasangFormSandi(f, sukses, wajib, selesai) {
    var kirim = function () {
      $$('.err', f).forEach(function (e) { e.remove(); }); var l = $('#g-l', f).value, b = $('#g-b', f).value, u = $('#g-u', f).value, fld = function (k, m) { var c = $('[data-f="' + k + '"]', f), x = document.createElement('div'); x.className = 'err'; x.innerHTML = ik('alert-circle', 14) + esc(m); c.appendChild(x); };
      if (!l) { fld('lama', 'Wajib diisi.'); if (selesai) selesai(false); return; } if (b !== u) { fld('ulang', 'Kata sandi baru tidak sama.'); if (selesai) selesai(false); return; }
      var btn = $('#gb', f); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Menyimpan…'; }
      return T('auth.ganti', { lama: l, baru: b }, { lengkap: true, sesudah: wajib ? AWAL : null }).then(sukses, function (er) {
        if (btn) { btn.disabled = false; btn.innerHTML = 'Simpan &amp; Masuk'; } var fl = er.fields || {}; if (fl.lama) fld('lama', fl.lama); else if (fl.baru) fld('baru', fl.baru); else Toast.err(er.message); if (selesai) selesai(false); });
    };
    f.onsubmit = function (e) { e.preventDefault(); if (wajib) kirim(); };
    return kirim;
  }
  w.Layar = Layar;

  /* ---------- offline & booting ---------- */
  function statusJaringan() { var o = $('#offline'); if (o) o.hidden = navigator.onLine && !API.putus; }
  w.addEventListener('online', statusJaringan); w.addEventListener('offline', statusJaringan); w.addEventListener('spip-offline', statusJaringan); w.addEventListener('spip-online', statusJaringan);

  function mulai() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(function () { });
    API.hangatkan('app');
    if (!Sesi.muat()) { Router.mulai(); return; }
    if (Sesi.me.wajibGanti) { Router.mulai(); return; }
    Data.pulihkanSesi(); var b = Sesi.bootTersimpan();
    if (b) { Sesi.boot = b; Shell.bangun(b); Router.mulai(); Sesi.muatBoot().then(function (nb) { if (hashData(nb) !== hashData(b)) { Shell.badge(nb.badge); Shell.bangun(nb); Router.cur && Shell.tampil(Router.cur.h); } }).catch(function () { }); }
    else Sesi.muatBoot().then(function (nb) { Shell.bangun(nb); Router.mulai(); }).catch(function () { Router.mulai(); });
    Data.prefetch(AWAL.slice(1).filter(function (x) { return x[0] !== 'user.list' || Sesi.me.peran === 'Admin'; }).concat(Sesi.me.peran === 'Admin' ? [['audit.list', {}]] : []), true);   // semua menu utama dimuat sekaligus (1 batch) agar pindah menu tanpa menunggu
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})(window);
