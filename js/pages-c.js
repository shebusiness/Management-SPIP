/* pages-c.js — Kelola Master Site & Type, Kelola Pengguna, Log Audit (khusus Admin) */
(function (w) {
  'use strict';
  var SESUDAH_M = [['master.list', {}], ['unit.list', {}], ['dash.data', {}]];

  /* ======================= MASTER ======================= */
  function tabelMaster(j, judul, ikon, sub, arr) {
    return '<div class="card"><div class="card-h"><div><h2>' + ik(ikon, 20) + ' ' + judul + '</h2><div class="sub">' + sub + '</div></div><button class="btn btn-p btn-s" data-aksi="tambah" data-j="' + j + '">' + ik('plus', 15) + 'Tambah</button></div>' +
      (arr.length ? '<div class="tw"><table class="tbl-k"><thead><tr><th>Nama</th><th>Dipakai</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + arr.map(function (x) {
        return '<tr><td class="id full" data-l="Nama" style="font-weight:600">' + esc(x.nama) + '</td><td data-l="Dipakai">' + x.dipakai + ' unit</td><td data-l="Status">' + badge(x.aktif ? 'Aktif' : 'Nonaktif') + '</td><td class="act-c"><button class="btn btn-o btn-s btn-ic" data-aksi="edit" data-j="' + j + '" data-id="' + esc(x.id) + '" data-n="' + esc(x.nama) + '" aria-label="Ubah ' + esc(x.nama) + '">' + ik('pencil', 16) + '</button><button class="btn btn-o btn-s btn-ic" data-aksi="aktif" data-j="' + j + '" data-id="' + esc(x.id) + '" data-n="' + esc(x.nama) + '" data-a="' + (x.aktif ? 0 : 1) + '" aria-label="' + (x.aktif ? 'Nonaktifkan ' : 'Aktifkan ') + esc(x.nama) + '">' + ik(x.aktif ? 'ban' : 'check-circle', 16) + '</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="kosong">' + ik(ikon) + '<b>Belum ada data</b>Klik “Tambah” untuk membuat ' + judul.toLowerCase() + '.</div>') + '</div>';
  }
  Router.daftar('master', {
    judul: 'Master Site & Type', peran: ['Admin'], kerangka: 'tabel', muat: function () { return [['master.list', {}]]; },
    render: function (ctx) {
      return Q('master.list', {}).then(function (m) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = '<div class="ph"><div><span class="badge b-ok">' + ik('shield', 14) + 'Panel Administrasi</span><h1 style="margin-top:8px">Kelola Master Site & Type</h1><p>Atur daftar lokasi site dan tipe unit yang digunakan pada formulir.</p></div></div><div class="grid two">' +
          tabelMaster('site', 'Master Site', 'map-pin', 'Daftar lokasi operasional tambang', m.site) + tabelMaster('type', 'Master Type', 'archive', 'Kategori unit sarana & prasarana', m.type) + '</div>' +
          '<div class="banner" style="background:var(--ok-bg);color:var(--ok);margin-top:16px">' + ik('shield-check', 18) + 'Catatan Integritas Data: data yang sudah dipakai tidak dapat dihapus permanen, hanya dapat dinonaktifkan. Mengubah nama otomatis memperbarui unit terkait.</div>';
        var dlg = function (j, id, nama0) {
          var label = j === 'site' ? 'Site' : 'Type';
          Modal.buka({ judul: (id ? 'Ubah ' : 'Tambah ') + label, html: '<div class="f" data-f="nama"><label for="m-n">Nama ' + label + '</label><input id="m-n" type="text" maxlength="80" value="' + esc(nama0 || '') + '" autocomplete="off"></div>',
            onSimpan: function (d) { var v = $('#m-n', d).value.trim(); $$('.err', d).forEach(function (e) { e.remove(); });
              return T('master.simpan', { jenis: j, id: id || '', nama: v }, { sesudah: SESUDAH_M }).then(function () { Toast.ok(label + ' tersimpan'); Router.muatUlang(); }, function (e) { var x = document.createElement('div'); x.className = 'err'; x.setAttribute('role', 'alert'); x.innerHTML = ik('alert-circle', 14) + esc((e.fields && e.fields.nama) || e.message); $('.f', d).appendChild(x); return false; }); } });
        };
        ctx.aksi.tambah = function (b) { dlg(b.getAttribute('data-j')); };
        ctx.aksi.edit = function (b) { dlg(b.getAttribute('data-j'), b.getAttribute('data-id'), b.getAttribute('data-n')); };
        ctx.aksi.aktif = function (b) {
          var j = b.getAttribute('data-j'), a = b.getAttribute('data-a') === '1', n = b.getAttribute('data-n');
          Modal.buka({ judul: (a ? 'Aktifkan ' : 'Nonaktifkan ') + n + '?', html: '<p>' + (a ? 'Data akan muncul kembali di pilihan formulir.' : 'Data tidak lagi muncul di pilihan formulir baru. Unit yang sudah memakainya tetap utuh.') + '</p>', simpan: a ? 'Aktifkan' : 'Nonaktifkan', bahaya: !a,
            onSimpan: function () { return T('master.aktif', { jenis: j, id: b.getAttribute('data-id'), aktif: a }, { sesudah: SESUDAH_M }).then(function () { Toast.ok('Status diperbarui'); Router.muatUlang(); }, function (e) { Toast.err(e.message); return false; }); } });
        };
      });
    }
  });

  /* ======================= PENGGUNA ======================= */
  var SES_U = [['user.list', {}], ['dash.data', {}]];
  function kotakSandi(username, sandi, judul) {
    var d = Modal.buka({ judul: judul, simpan: false, batal: 'Selesai', html: '<p class="muted" style="margin-bottom:12px">Berikan ke pengguna secara langsung. <b>Sandi ini hanya ditampilkan sekali</b> dan wajib diganti saat login pertama.</p><div class="card" style="box-shadow:none;border:1px solid var(--line);background:var(--bg)"><div class="muted" style="font-size:12px">Username</div><div style="font-weight:700;font-size:18px;word-break:break-all">' + esc(username) + '</div><div class="muted" style="font-size:12px;margin-top:10px">Sandi sementara</div><div style="font-weight:700;font-size:22px;letter-spacing:.04em;font-family:ui-monospace,Menlo,Consolas,monospace" id="sdi">' + esc(sandi) + '</div></div><button type="button" class="btn btn-p" style="margin-top:12px;width:100%" id="salin">' + ik('copy', 16) + 'Salin username &amp; sandi</button>' });
    $('#salin', d).onclick = function () { var t = 'Username: ' + username + '\nSandi sementara: ' + sandi; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { Toast.ok('Tersalin'); }, function () { Toast.err('Tidak dapat menyalin otomatis. Catat secara manual.'); }); };
  }
  Router.daftar('pengguna', {
    judul: 'Kelola Pengguna', peran: ['Admin'], kerangka: 'tabel', muat: function () { return [['user.list', {}]]; },
    render: function (ctx) {
      return Q('user.list', {}).then(function (d) {
        if (ctx.basi()) return; var us = d.pengguna;
        ctx.el.innerHTML = '<div class="ph"><div><span class="badge b-ok">' + ik('shield', 14) + 'Akses Khusus Admin</span><h1 style="margin-top:8px">Kelola Pengguna</h1><p>Atur akun login (username &amp; kata sandi) dan peran Admin atau Tamu.</p></div><button class="btn btn-p" data-aksi="tambah">' + ik('plus', 16) + 'Tambah Pengguna</button></div>' +
          '<div class="card"><div class="card-h"><div><h2>Daftar Akun</h2><div class="sub">' + us.length + ' pengguna (aktif &amp; nonaktif)</div></div></div><div class="tw"><table class="tbl-k"><thead><tr><th>Username</th><th>Nama</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + us.map(function (u) {
            return '<tr><td class="id full" data-l="Username" style="font-weight:700;word-break:break-all">' + esc(u.username) + (u.username === Sesi.me.user ? ' <span class="badge b-neu">Anda</span>' : '') + '</td><td data-l="Nama">' + esc(u.nama) + (u.email ? '<div class="muted" style="font-size:12px;word-break:break-all">' + esc(u.email) + '</div>' : '') + '</td><td data-l="Peran"><span class="badge ' + (u.peran === 'Admin' ? 'b-ok' : 'b-neu') + '">' + ik(u.peran === 'Admin' ? 'shield' : 'eye', 14) + esc(u.peran) + '</span></td><td data-l="Status">' + badge(u.aktif ? 'Aktif' : 'Nonaktif') + (u.sementara ? ' <span class="badge b-warn">' + ik('key', 13) + 'Sandi sementara</span>' : '') + '</td><td class="act-c"><button class="btn btn-o btn-s btn-ic" data-aksi="edit" data-e="' + esc(u.username) + '" aria-label="Ubah ' + esc(u.username) + '">' + ik('pencil', 16) + '</button>' + (u.username === Sesi.me.user ? '' : '<button class="btn btn-o btn-s btn-ic" data-aksi="reset" data-e="' + esc(u.username) + '" aria-label="Reset sandi ' + esc(u.username) + '">' + ik('key', 16) + '</button>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
        var galatField = function (dlg, e) { var f = e.fields || {}; if (!Object.keys(f).length) { Toast.err(e.message); return false; } Object.keys(f).forEach(function (k) { var c = $('[data-f="' + k + '"]', dlg); if (c) { var x = document.createElement('div'); x.className = 'err'; x.innerHTML = ik('alert-circle', 14) + esc(f[k]); c.appendChild(x); } }); return false; };
        var dlg = function (u) {
          var baru = !u; u = u || { username: '', nama: '', peran: 'Tamu', aktif: true, email: '' };
          Modal.buka({ judul: baru ? 'Tambah Pengguna' : 'Ubah Pengguna', html: '<div class="fg"><div class="f" data-f="username"><label for="p-u">Username</label><input id="p-u" type="text" value="' + esc(u.username) + '" ' + (baru ? '' : 'readonly') + ' autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="mis. budi.santoso"><span class="hint">' + (baru ? 'Huruf kecil, angka, titik, minus (3–30). Tidak dapat diubah nanti.' : 'Username tidak dapat diubah.') + '</span></div><div class="f" data-f="nama"><label for="p-n">Nama Lengkap</label><input id="p-n" type="text" maxlength="100" value="' + esc(u.nama) + '"></div><div class="f" data-f="peran"><label for="p-p">Peran</label><select id="p-p"><option ' + (u.peran === 'Admin' ? 'selected' : '') + '>Admin</option><option ' + (u.peran === 'Tamu' ? 'selected' : '') + '>Tamu</option></select><span class="hint">Admin: kelola data. Tamu: hanya melihat dan mengunduh.</span></div><div class="f" data-f="email"><label for="p-e">Email <span class="muted" style="font-weight:500">(opsional)</span></label><input id="p-e" type="email" value="' + esc(u.email) + '" autocomplete="off" placeholder="hanya untuk pengingat jatuh tempo (Admin)"></div>' + (baru ? '<div class="f" data-f="sandi"><label for="p-s">Sandi awal <span class="muted" style="font-weight:500">(opsional)</span></label><input id="p-s" type="text" autocomplete="off" placeholder="Kosongkan: dibuatkan otomatis"><span class="hint">Pengguna wajib menggantinya saat login pertama.</span></div>' : '<label class="opt" style="width:fit-content"><input type="checkbox" id="p-a" ' + (u.aktif ? 'checked' : '') + '><span>Akun aktif</span></label>') + '</div>',
            onSimpan: function (m) { $$('.err', m).forEach(function (e) { e.remove(); });
              return T('user.simpan', { baru: baru, username: $('#p-u', m).value, nama: $('#p-n', m).value, peran: $('#p-p', m).value, email: $('#p-e', m).value, sandi: baru ? $('#p-s', m).value : '', aktif: baru ? true : $('#p-a', m).checked }, { sesudah: SES_U }).then(function (r) {
                Router.muatUlang(); if (baru) setTimeout(function () { kotakSandi(r.username, r.sandiSementara, 'Akun berhasil dibuat'); }, 150); else Toast.ok('Pengguna tersimpan'); }, function (e) { return galatField(m, e); }); } });
        };
        ctx.aksi.tambah = function () { dlg(); }; ctx.aksi.edit = function (b) { dlg(us.filter(function (u) { return u.username === b.getAttribute('data-e'); })[0]); };
        ctx.aksi.reset = function (b) { var un = b.getAttribute('data-e');
          Modal.buka({ judul: 'Reset kata sandi ' + un + '?', simpan: 'Reset sandi', bahaya: true, html: '<p>Sandi lama langsung tidak berlaku dan semua sesi login pengguna ini berakhir. Sistem membuat sandi sementara baru yang wajib diganti saat login berikutnya.</p>',
            onSimpan: function () { return T('user.reset', { username: un }, { sesudah: SES_U }).then(function (r) { Router.muatUlang(); setTimeout(function () { kotakSandi(r.username, r.sandiSementara, 'Sandi berhasil direset'); }, 150); }, function (e) { Toast.err(e.message); return false; }); } }); };
      });
    }
  });

  /* ======================= LOG AUDIT ======================= */
  function waktu(s) { var m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + BL[+m[2] - 1] + ' ' + m[1] + ', ' + m[4] + ':' + m[5] : esc(s); }
  var AK = { Tambah: ['b-ok', 'circle-plus'], Ubah: ['b-warn', 'pencil'], Nonaktif: ['b-exp', 'ban'], Hapus: ['b-exp', 'trash'] };
  Router.daftar('audit', {
    judul: 'Log Audit', peran: ['Admin'], kerangka: 'tabel', muat: function () { return [['audit.list', {}]]; },
    render: function (ctx) {
      return Q('audit.list', {}).then(function (d) {
        if (ctx.basi()) return; var log = d.log, s = HST('audit', { q: '', aksi: '', sheet: '', dari: '', sampai: '', maks: 40 }), buka = {}, sheets = {}; log.forEach(function (a) { sheets[a.sheet] = 1; });
        ctx.el.innerHTML = '<div class="ph"><div><span class="badge b-neu">' + ik('lock', 14) + 'Khusus Admin · Hanya Baca</span><h1 style="margin-top:8px">Log Audit Sistem</h1><p>Jejak audit baca-saja untuk seluruh penambahan, perubahan, dan penonaktifan data.</p></div></div>' +
          '<div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div class="f"><label for="a-q">Pencarian</label><div class="iw">' + ik('search', 18) + '<input id="a-q" class="input" type="search" placeholder="Email atau ID data" value="' + esc(s.q) + '" data-input="q" autocomplete="off"></div></div>' +
          '<div class="f"><label for="a-a">Jenis Aksi</label><select id="a-a" data-input="aksi"><option value="">Semua Aksi</option>' + ['Tambah', 'Ubah', 'Nonaktif', 'Hapus'].map(function (x) { return '<option ' + (x === s.aksi ? 'selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
          '<div class="f"><label for="a-s">Sheet</label><select id="a-s" data-input="sheet"><option value="">Semua Sheet</option>' + Object.keys(sheets).sort().map(function (x) { return '<option ' + (x === s.sheet ? 'selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
          '<div class="f"><label for="a-d">Dari tanggal</label><input id="a-d" type="date" value="' + esc(s.dari) + '" data-input="dari"></div><div class="f"><label for="a-t">Sampai tanggal</label><input id="a-t" type="date" value="' + esc(s.sampai) + '" data-input="sampai"></div></div>' +
          '<h2 style="margin:20px 0 4px">Riwayat Aktivitas & Perubahan Data</h2><div class="sub" id="ct" style="margin-bottom:12px"></div><div id="tb"></div></div>';
        var gambar = function () {
          var q = s.q.toLowerCase().trim(), f = log.filter(function (a) { var t = a.w.slice(0, 10); return (!s.aksi || a.aksi === s.aksi) && (!s.sheet || a.sheet === s.sheet) && (!s.dari || t >= s.dari) && (!s.sampai || t <= s.sampai) && (!q || (a.user + ' ' + a.id + ' ' + a.nama).toLowerCase().indexOf(q) >= 0); });
          $('#ct', ctx.el).textContent = f.length + ' catatan (maks. 500 terakhir)';
          $('#tb', ctx.el).innerHTML = f.length ? '<div class="tw"><table class="tbl-k"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Objek</th><th>Nilai Lama</th><th>Nilai Baru</th><th>Detail</th></tr></thead><tbody>' + f.slice(0, s.maks).map(function (a, i) {
            var m = AK[a.aksi] || ['b-neu', 'pencil'], o = buka[a.w + a.id + a.aksi + i];
            return '<tr><td data-l="Waktu" class="nowrap">' + waktu(a.w) + '</td><td data-l="Pengguna" style="word-break:break-all">' + esc(a.user) + '</td><td data-l="Aksi"><span class="badge ' + m[0] + '">' + ik(m[1], 14) + esc(a.aksi) + '</span></td><td data-l="Objek"><b>' + esc(a.sheet) + '</b>' + (a.id && a.id !== '*' ? '<div class="muted" style="font-size:12px">ID: ' + esc(a.id) + '</div>' : '') + '</td><td data-l="Nilai Lama" class="muted" style="max-width:200px;overflow:hidden;text-overflow:ellipsis">' + (esc(a.lama) || '–') + '</td><td data-l="Nilai Baru" style="max-width:200px;overflow:hidden;text-overflow:ellipsis">' + (esc(a.baru) || '–') + '</td><td class="act-c"><button class="btn btn-o btn-s" data-aksi="det" data-k="' + esc(a.w + a.id + a.aksi + i) + '" aria-expanded="' + !!o + '">' + (o ? 'Tutup' : 'Lihat') + ik(o ? 'chevron-up' : 'chevron-down', 14) + '</button></td></tr>' +
              (o ? '<tr><td colspan="7" class="full"><div class="diff"><div class="a"><b>Nilai Lama</b>' + (esc(a.lama).replace(/; /g, '<br>') || 'Tidak ada data (entri baru)') + '</div><div class="b"><b>Nilai Baru</b>' + (esc(a.baru).replace(/; /g, '<br>') || '–') + '</div></div></td></tr>' : ''); }).join('') + '</tbody></table></div>' + (f.length > s.maks ? '<div class="pg"><span></span><button class="btn btn-o btn-s" data-aksi="lagi">Tampilkan lebih banyak</button></div>' : '')
            : '<div class="kosong">' + ik('shield') + '<b>Belum ada catatan</b>Perubahan data akan tercatat otomatis di sini.</div>';
        };
        gambar(); ['q', 'aksi', 'sheet', 'dari', 'sampai'].forEach(function (k) { ctx.input[k] = function (el) { s[k] = el.value; s.maks = 40; gambar(); }; });
        ctx.aksi.det = function (b) { var k = b.getAttribute('data-k'); buka[k] = !buka[k]; gambar(); }; ctx.aksi.lagi = function () { s.maks += 40; gambar(); };
      });
    }
  });
})(window);
