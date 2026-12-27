/* pages-b.js — Form Unit, Commissioning (daftar + form), Laporan & Ekspor */
(function (w) {
  'use strict';
  var admin = function () { return Sesi.me && Sesi.me.peran === 'Admin'; };
  var SESUDAH = function (id, ekstra) { return [['unit.detail', { id: id }], ['unit.list', {}]].concat(ekstra || []); };   // hanya yang langsung dibutuhkan layar berikutnya; sisanya disegarkan di latar
  function tampilErr(root, fields) {
    $$('.f .err', root).forEach(function (e) { e.remove(); }); $$('[aria-invalid]', root).forEach(function (e) { e.removeAttribute('aria-invalid'); }); var pertama = null;
    Object.keys(fields || {}).forEach(function (k) { var f = $('[data-f="' + k + '"]', root); if (!f) return; var i = $('input,select,textarea', f); if (i) i.setAttribute('aria-invalid', 'true'); var d = document.createElement('div'); d.className = 'err'; d.setAttribute('role', 'alert'); d.innerHTML = ik('alert-circle', 14) + esc(fields[k]); f.appendChild(d); pertama = pertama || i; });
    if (pertama) pertama.focus();
  }
  function radio(nama, opts, sel, cls) { return '<div class="opts" role="radiogroup">' + opts.map(function (o) { var arr = Array.isArray(o), v = arr ? o[0] : o, ic = arr ? o[1] : ''; return '<label class="opt ' + (cls && cls[v] || '') + '"><input type="radio" name="' + nama + '" value="' + esc(v) + '" ' + (v === sel ? 'checked' : '') + '><span>' + (ic ? ik(ic, 16) : '') + esc(v) + '</span></label>'; }).join('') + '</div>'; }
  function val(f, n) { var e = f.elements[n]; if (!e) return ''; if (e.length && e[0] && e[0].type === 'radio') { var c = Array.prototype.filter.call(e, function (x) { return x.checked; })[0]; return c ? c.value : ''; } return (e.value || '').trim(); }

  /* ======================= FORM UNIT ======================= */
  Router.daftar('unit-form', {
    judul: 'Form Unit', peran: ['Admin'], kerangka: 'form', statis: true,
    muat: function (r) { var a = [['master.list', {}]]; if (r.seg && r.seg[1] === 'ubah' && r.seg[2]) a.push(['unit.list', {}]); return a; },
    render: function (ctx) {
      var ubah = ctx.seg[1] === 'ubah', id0 = ubah ? ctx.seg[2] : '';
      return Promise.all(this.muat({ seg: ctx.seg }).map(function (x) { return Q(x[0], x[1]); })).then(function (h) {
        if (ctx.basi()) return; var m = h[0], u = ubah ? h[1].units.filter(function (x) { return x.id.toUpperCase() === id0.toUpperCase(); })[0] : { id: '', nama: '', merk: '', seri: '', site: '', type: '', pasang: '', op: 'Operasional' };
        if (!u) throw new ApiError('NOT_FOUND', 'Unit tidak ditemukan.');
        var op = function (arr, cur, ph) { var a = arr.filter(function (x) { return x.aktif || x.nama === cur; }); return '<option value="">' + ph + '</option>' + a.map(function (x) { return '<option ' + (x.nama === cur ? 'selected' : '') + '>' + esc(x.nama) + '</option>'; }).join(''); };
        ctx.el.innerHTML = '<div class="form-wrap"><div class="ph"><div><div class="crumb"><a href="#/unit">Unit</a>' + ik('chevron-right', 14) + '<span>' + (ubah ? 'Ubah Unit' : 'Tambah Unit Baru') + '</span></div><h1>' + (ubah ? 'Ubah Unit ' + esc(u.id) : 'Tambah Unit SPIP Baru') + '</h1><p>Lengkapi data identitas dan status operasional unit.</p></div></div>' +
          '<form class="card" data-submit="simpan" novalidate><div class="fg f2 grid">' +
          '<div class="f" data-f="nama"><label for="u-nama">Nama Unit <span class="req">*</span></label><input id="u-nama" name="nama" type="text" maxlength="120" value="' + esc(u.nama) + '" data-fokus placeholder="mis. Excavator CAT 320D"></div>' +
          '<div class="f" data-f="id"><label for="u-id">ID Unit <span class="req">*</span></label><input id="u-id" name="id" type="text" maxlength="30" value="' + esc(u.id) + '" ' + (ubah ? 'readonly' : '') + ' placeholder="mis. EX-200-01"><span class="hint">' + (ubah ? 'ID tidak dapat diubah.' : 'Unik. Huruf, angka, titik, minus.') + '</span></div>' +
          '<div class="f" data-f="merk"><label for="u-merk">Merk <span class="muted" style="font-weight:500">(opsional)</span></label><input id="u-merk" name="merk" type="text" maxlength="80" list="dl-merk" value="' + esc(u.merk || '') + '" placeholder="mis. Komatsu, Caterpillar"><datalist id="dl-merk">' + Object.keys((((Data.c[Data.kunci('unit.list', {})] || {}).d || {}).units || []).reduce(function (o, x) { if (x.merk) o[x.merk] = 1; return o; }, {})).map(function (x) { return '<option value="' + esc(x) + '"></option>'; }).join('') + '</datalist></div>' +
          '<div class="f" data-f="seri"><label for="u-seri">No. Seri <span class="muted" style="font-weight:500">(opsional)</span></label><input id="u-seri" name="seri" type="text" maxlength="80" value="' + esc(u.seri) + '" placeholder="Boleh dikosongkan"></div>' +
          '<div class="f" data-f="pasang"><label for="u-pasang">Tanggal Pasang <span class="req">*</span></label><input id="u-pasang" name="pasang" type="date" value="' + esc(u.pasang) + '"></div>' +
          '<div class="f" data-f="site"><label for="u-site">Site <span class="req">*</span></label><select id="u-site" name="site">' + op(m.site, u.site, 'Pilih Site Operasional') + '</select></div>' +
          '<div class="f" data-f="type"><label for="u-type">Type <span class="req">*</span></label><select id="u-type" name="type">' + op(m.type, u.type, 'Pilih Tipe Unit') + '</select></div>' +
          '<div class="f full" data-f="op"><span class="lb" id="lop">Status Operasional <span class="req">*</span></span>' + radio('op', [['Operasional', 'check-circle'], ['Maintenance', 'wrench'], ['Breakdown', 'alert-triangle']], u.op, { Breakdown: 'bd' }) + '</div></div>' +
          (!m.site.some(function (x) { return x.aktif; }) || !m.type.some(function (x) { return x.aktif; }) ? '<div class="banner">' + ik('alert-triangle', 18) + 'Master Site/Type masih kosong. <a class="lnk" href="#/master">Isi dulu di Kelola Master</a>.</div>' : '') +
          '<div class="form-act"><a class="btn btn-o" href="' + (ubah ? '#/unit/' + encodeURIComponent(u.id) : '#/unit') + '">Batal</a><button class="btn btn-p" type="submit">' + ik('check', 16) + 'Simpan</button></div></form></div>';
        ctx.aksi.simpan = function (f) {
          var b = $('button[type=submit]', f), id = val(f, 'id').toUpperCase(), lbl = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyimpan…';
          T('unit.simpan', { mode: ubah ? 'ubah' : 'baru', id: id, nama: val(f, 'nama'), merk: val(f, 'merk'), seri: val(f, 'seri'), site: val(f, 'site'), type: val(f, 'type'), pasang: val(f, 'pasang'), op: val(f, 'op') }, { sesudah: SESUDAH(id) })
            .then(function (r) { Toast.ok(r.tidakBerubah ? 'Tidak ada perubahan' : ubah ? 'Unit diperbarui' : 'Unit ditambahkan'); location.hash = '#/unit/' + encodeURIComponent(id); })
            .catch(function (e) { b.disabled = false; b.innerHTML = lbl; if (e.fields) tampilErr(f, e.fields); Toast.err(e.message); });
        };
      });
    }
  });

  /* ======================= HAPUS (dipakai juga oleh detail unit) ======================= */
  w.hapusRiwayat = function (rid, unitId, tglTxt, nBerkas, selesai) {
    Modal.buka({ judul: 'Hapus catatan commissioning?', bahaya: true, simpan: 'Hapus',
      html: '<p>Catatan <b>' + esc(tglTxt) + '</b> untuk unit <b>' + esc(unitId) + '</b> akan dihapus. Jatuh tempo unit dihitung ulang dari catatan yang tersisa.</p>' + (nBerkas ? '<label style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;cursor:pointer"><input type="checkbox" id="hb" style="width:20px;height:20px;flex:none;margin-top:2px"><span>Hapus juga <b>' + nBerkas + ' berkas</b> terlampir (dipindah ke sampah Google Drive).<br><small class="muted">Tidak dicentang: berkas tetap ada di daftar berkas unit.</small></span></label>' : '') + '<p class="muted" style="font-size:12.5px;margin-top:14px">Tidak dapat dibatalkan dari aplikasi. Salinan data tercatat di Log Audit.</p>',
      onSimpan: function (m) { var hb = $('#hb', m); return T('com.hapus', { id: rid, hapusBerkas: !!(hb && hb.checked) }, { sesudah: [['unit.detail', { id: unitId }], ['unit.list', {}], ['com.list', {}]] }).then(function () { Toast.ok('Catatan commissioning dihapus'); if (selesai) selesai(); }, function (e) { Toast.err(e.message); return false; }); } });
  };
  w.hapusBerkas = function (id, nama, unitId, selesai) {
    Modal.buka({ judul: 'Hapus berkas?', bahaya: true, simpan: 'Hapus', html: '<p><b style="word-break:break-word">' + esc(nama) + '</b> akan dihapus dari unit <b>' + esc(unitId) + '</b>. File dipindah ke sampah Google Drive (dapat dipulihkan ±30 hari oleh pemilik Drive). Penghapusan tercatat di Log Audit.</p>',
      onSimpan: function () { return T('berkas.hapus', { id: id }, { sesudah: [['unit.detail', { id: unitId }], ['unit.list', {}], ['com.list', {}]] }).then(function () { Toast.ok('Berkas dihapus'); if (selesai) selesai(); }, function (e) { Toast.err(e.message); return false; }); } });
  };

  /* ======================= COMMISSIONING: DAFTAR ======================= */
  Router.daftar('commissioning', {
    judul: 'Commissioning', kerangka: 'tabel', muat: function () { return [['com.list', {}]]; },
    render: function (ctx) {
      return Q('com.list', {}).then(function (d) {
        if (ctx.basi()) return; var s = HST('com', { q: '', hasil: '', jenis: '', maks: 25 });
        ctx.el.innerHTML = '<div class="ph"><div><h1>Riwayat Commissioning</h1><p>Seluruh catatan commissioning unit SPIP (permanen, terbaru di atas).</p></div>' + (admin() ? '<a class="btn btn-p" href="#/commissioning/baru">' + ik('plus', 16) + 'Catat Commissioning</a>' : '') + '</div>' +
          '<div class="card"><div class="tools" style="grid-template-columns:1fr 1fr"><div class="iw cari"><label class="sr" for="cq">Cari</label>' + ik('search', 18) + '<input id="cq" class="input" type="search" placeholder="Cari unit, teknisi, catatan…" value="' + esc(s.q) + '" data-input="q" autocomplete="off"></div>' +
          '<select data-input="hasil" aria-label="Filter hasil"><option value="">Hasil: Semua</option><option ' + (s.hasil === 'Lulus' ? 'selected' : '') + '>Lulus</option><option ' + (s.hasil === 'Perlu Perbaikan' ? 'selected' : '') + '>Perlu Perbaikan</option></select>' +
          '<select data-input="jenis" aria-label="Filter jenis"><option value="">Jenis: Semua</option><option ' + (s.jenis === 'Rutin' ? 'selected' : '') + '>Rutin</option><option ' + (s.jenis === 'Ulang' ? 'selected' : '') + '>Ulang</option></select></div><div id="tbl" style="margin-top:14px"></div></div>';
        var gambar = function () {
          var q = s.q.toLowerCase().trim(), f = d.riwayat.filter(function (r) { return (!s.hasil || r.hasil === s.hasil) && (!s.jenis || r.jenis === s.jenis) && (!q || (r.unit + ' ' + r.unitNama + ' ' + r.teknisi + ' ' + r.catatan + ' ' + r.site).toLowerCase().indexOf(q) >= 0); });
          $('#tbl', ctx.el).innerHTML = f.length ? '<div class="tw"><table class="tbl-k"><thead><tr><th>Tanggal</th><th>Unit</th><th>Site</th><th>Jenis</th><th>Hasil</th><th>Teknisi</th><th>Berkas</th>' + (admin() ? '<th>Aksi</th>' : '') + '</tr></thead><tbody>' + f.slice(0, s.maks).map(function (r) {
            return '<tr><td data-l="Tanggal" class="nowrap">' + esc(tgl(r.tgl)) + '</td><td class="id full" data-l="Unit"><a href="#/unit/' + encodeURIComponent(r.unit) + '">' + esc(r.unit) + '</a><div class="muted" style="font-size:12px;font-weight:400">' + esc(r.unitNama) + '</div></td><td data-l="Site">' + esc(r.site) + '</td><td data-l="Jenis">' + esc(r.jenis) + '</td><td data-l="Hasil">' + badge(r.hasil) + '</td><td data-l="Teknisi">' + esc(r.teknisi) + '</td><td data-l="Berkas">' + (r.nBerkas ? '<button class="btn btn-o btn-s" data-aksi="lihat" data-u="' + esc(r.unit) + '" data-r="' + esc(r.id) + '" aria-label="Lihat berkas ' + esc(r.unit) + '">' + ik('eye', 15) + 'Lihat (' + r.nBerkas + ')</button>' : '–') + '</td>' + (admin() ? '<td class="act-c"><a class="btn btn-o btn-s btn-ic" href="#/commissioning/ubah/' + encodeURIComponent(r.id) + '?unit=' + encodeURIComponent(r.unit) + '" aria-label="Ubah catatan ' + esc(r.unit) + '">' + ik('pencil', 16) + '</a><button class="btn btn-o btn-s btn-ic btn-bhy" data-aksi="hapusR" data-r="' + esc(r.id) + '" data-u="' + esc(r.unit) + '" data-t="' + esc(tgl(r.tgl)) + '" data-n="' + r.nBerkas + '" aria-label="Hapus catatan ' + esc(r.unit) + '">' + ik('trash', 16) + '</button></td>' : '') + '</tr>'; }).join('') + '</tbody></table></div><div class="pg"><span>Menampilkan ' + Math.min(f.length, s.maks) + ' dari ' + f.length + ' catatan</span>' + (f.length > s.maks ? '<button class="btn btn-o btn-s" data-aksi="lagi">Tampilkan lebih banyak</button>' : '') + '</div>'
            : '<div class="kosong">' + ik('history') + '<b>Belum ada catatan commissioning</b>' + (admin() ? 'Klik “Catat Commissioning” untuk menambah.' : '') + '</div>';
        };
        gambar(); ['q', 'hasil', 'jenis'].forEach(function (k) { ctx.input[k] = function (el) { s[k] = el.value; s.maks = 25; gambar(); }; }); ctx.aksi.lagi = function () { s.maks += 25; gambar(); };
        ctx.aksi.hapusR = function (b) { hapusRiwayat(b.getAttribute('data-r'), b.getAttribute('data-u'), b.getAttribute('data-t'), +b.getAttribute('data-n'), function () { Router.muatUlang(); }); };
        ctx.aksi.lihat = function (b) {
          var rid = b.getAttribute('data-r'), asal = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin"></span>';
          Q('unit.detail', { id: b.getAttribute('data-u') }).then(function (x) { var f = x.berkas.filter(function (y) { return y.riwayat === rid; }); if (f.length) UI.lihat(f, 0); else Toast.err('Berkas tidak ditemukan.'); }).catch(function (e) { Toast.err(e.message); }).then(function () { b.disabled = false; b.innerHTML = asal; });
        };
      });
    }
  });

  /* ======================= COMMISSIONING: FORM ======================= */
  Router.daftar('com-form', {
    judul: 'Catat Commissioning', peran: ['Admin'], kerangka: 'form', statis: true, muat: function (r) { return r.seg && r.seg[1] === 'ubah' && r.q && r.q.unit ? [['unit.detail', { id: r.q.unit }], ['unit.list', {}]] : [['unit.list', {}]]; },
    render: function (ctx) {
      var ubah = ctx.seg[1] === 'ubah', rid = ubah ? ctx.seg[2] : '';
      return Promise.all(ubah ? [Q('unit.list', {}), Q('unit.detail', { id: ctx.q.unit || '' })] : [Q('unit.list', {})]).then(function (h) {
        if (ctx.basi()) return; var d = h[0], det = h[1], units = d.units, pre = ctx.q.unit ? units.filter(function (u) { return u.id === ctx.q.unit; })[0] : null, files = [], sibuk = false, tHari = hariIniLokal();
        var rw = ubah ? det.riwayat.filter(function (x) { return x.id === rid; })[0] : null; if (ubah && !rw) throw new ApiError('NOT_FOUND', 'Catatan commissioning tidak ditemukan.');
        var lama = rw ? det.berkas.filter(function (x) { return rw.berkas.indexOf(x.id) >= 0; }) : [], tandaHapus = {};
        ctx.el.innerHTML = '<div class="form-wrap"><div class="ph"><div><div class="crumb"><a href="#/commissioning">Commissioning</a>' + ik('chevron-right', 14) + '<span>' + (ubah ? 'Ubah Catatan' : 'Catat Baru') + '</span></div><h1>' + (ubah ? 'Ubah Catatan Commissioning' : 'Catat Commissioning Unit') + '</h1><p>' + (ubah ? 'Perbarui data atau berkas. Jatuh tempo unit dihitung ulang otomatis; perubahan tercatat di Log Audit.' : 'Tambahkan riwayat commissioning tahunan dan unggah berkas bukti.') + '</p></div></div>' +
          '<form class="grid" data-submit="simpan" novalidate><div class="card"><h2 style="margin-bottom:14px">1. Data Commissioning</h2><div class="fg f2 grid">' +
          '<div class="f full" data-f="unitId"><label for="c-unit">Unit SPIP <span class="req">*</span></label><input id="c-unit" name="unit" list="dl-unit" type="text" autocomplete="off" placeholder="Ketik ID atau nama unit…" value="' + (pre ? esc(pre.id + ' — ' + pre.nama) : '') + '" ' + (ubah ? 'readonly' : 'data-fokus') + '><datalist id="dl-unit">' + (ubah ? [] : units).map(function (u) { return '<option value="' + esc(u.id + ' — ' + u.nama) + '">' + esc(u.site + ' • ' + u.type) + '</option>'; }).join('') + '</datalist></div>' +
          '<div class="f" data-f="tgl"><label for="c-tgl">Tanggal Commissioning <span class="req">*</span></label><input id="c-tgl" name="tgl" type="date" max="' + tHari + '" value="' + esc(rw ? rw.tgl : tHari) + '"></div>' +
          '<div class="f" data-f="teknisi"><label for="c-tek">Teknisi / Inspektor <span class="req">*</span></label><input id="c-tek" name="teknisi" type="text" maxlength="100" value="' + esc(rw ? rw.teknisi : Sesi.me.nama) + '"></div>' +
          '<div class="f" data-f="jenis"><span class="lb">Jenis Commissioning <span class="req">*</span></span>' + radio('jenis', ['Rutin', 'Ulang'], rw ? rw.jenis : 'Rutin') + '</div>' +
          '<div class="f" data-f="hasil"><span class="lb">Hasil Pemeriksaan <span class="req">*</span></span>' + radio('hasil', [['Lulus', 'check-circle'], ['Perlu Perbaikan', 'wrench']], rw ? rw.hasil : 'Lulus') + '</div>' +
          '<div class="f full" data-f="catatan"><label for="c-cat">Catatan Teknis</label><textarea id="c-cat" name="catatan" maxlength="1000" placeholder="Hasil inspeksi, temuan, dan tindakan…">' + esc(rw ? rw.catatan : '') + '</textarea></div></div>' +
          '<div class="jt" id="jt" style="margin-top:14px" aria-live="polite"></div></div>' +
          '<div class="card"><h2>2. Berkas Bukti</h2>' + (lama.length ? '<div class="fl" id="fl-lama" style="margin:12px 0"></div><p class="sub" id="ket-hapus" style="margin-bottom:12px" hidden>Berkas bertanda hapus dipindah ke sampah Google Drive saat Anda menyimpan.</p>' : '') + '<p class="sub" style="margin-bottom:12px">' + (ubah ? 'Tambah berkas baru (PDF, JPG, PNG).' : 'Unggah berita acara, sertifikat kelayakan, atau foto inspeksi (PDF, JPG, PNG).') + '</p><label class="drop" id="drop" for="c-file">' + ik('upload-cloud', 34) + '<b>Klik untuk memilih berkas atau seret ke area ini</b>Maksimal 10 MB per berkas · multi-berkas · foto besar diperkecil otomatis</label><input id="c-file" type="file" class="sr" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"><div class="fl" id="fl"></div></div>' +
          '<div class="form-act" style="margin-top:0"><a class="btn btn-o" href="#/commissioning">Batal</a><button class="btn btn-p" type="submit" id="sv">' + ik('check', 16) + (ubah ? 'Simpan Perubahan' : 'Simpan Commissioning') + '</button></div></form></div>';
        var form = $('form', ctx.el), jt = $('#jt', ctx.el), fl = $('#fl', ctx.el);
        var gambarLama = function () { var el = $('#fl-lama', ctx.el); if (!el) return; el.innerHTML = lama.map(function (b) { var h = !!tandaHapus[b.id]; return '<div class="fi ' + (h ? 'er' : '') + '"><span class="ic">' + ik(/\.pdf$/i.test(b.nama) ? 'file-text' : 'image', 18) + '</span><div><div class="nm" style="' + (h ? 'text-decoration:line-through' : '') + '">' + esc(b.nama) + '</div><small>' + (h ? 'Akan dihapus saat disimpan' : 'Terlampir · ' + esc(b.jenis)) + '</small></div><span style="display:flex;gap:6px"><button type="button" class="btn btn-o btn-s btn-ic" data-aksi="lihatLama" data-id="' + esc(b.id) + '" aria-label="Lihat ' + esc(b.nama) + '">' + ik('eye', 16) + '</button><button type="button" class="btn btn-o btn-s btn-ic ' + (h ? '' : 'btn-bhy') + '" data-aksi="tandaHapus" data-id="' + esc(b.id) + '" aria-label="' + (h ? 'Batalkan hapus ' : 'Hapus ') + esc(b.nama) + '">' + ik(h ? 'rotate-ccw' : 'trash', 16) + '</button></span></div>'; }).join(''); $('#ket-hapus', ctx.el).hidden = !Object.keys(tandaHapus).length; };
        gambarLama();
        ctx.aksi.lihatLama = function (b) { UI.lihat(lama, lama.map(function (x) { return x.id; }).indexOf(b.getAttribute('data-id'))); };
        ctx.aksi.tandaHapus = function (b) { var id = b.getAttribute('data-id'); if (tandaHapus[id]) delete tandaHapus[id]; else tandaHapus[id] = 1; gambarLama(); };
        var cariUnit = function () { if (ubah) return pre; var v = val(form, 'unit'), id = v.split(' — ')[0].trim().toUpperCase(); return units.filter(function (u) { return u.id.toUpperCase() === id; })[0] || null; };
        var preview = function () { var t = val(form, 'tgl'), lulus = val(form, 'hasil') === 'Lulus';
          if (!lulus) { jt.style.background = 'var(--warn-bg)'; jt.style.color = 'var(--warn)'; jt.innerHTML = ik('alert-triangle', 18) + 'Hasil “Perlu Perbaikan” dicatat di riwayat tetapi tidak memperpanjang masa berlaku.'; return; }
          jt.style.background = ''; jt.style.color = ''; jt.innerHTML = ik('calendar-check', 18) + (t ? 'Jatuh tempo otomatis: ' + esc(tgl(tambahBulan(t, 12))) + ' (12 bulan dari tanggal commissioning)' : 'Isi tanggal commissioning untuk melihat jatuh tempo.'); };
        var daftarFile = function () { fl.innerHTML = files.map(function (f, i) { return '<div class="fi ' + (f.id ? 'ok' : f.err ? 'er' : '') + '" id="fx' + i + '"><span class="ic">' + ik(/pdf$/i.test(f.file.name) ? 'file-text' : 'image', 18) + '</span><div><div class="nm">' + esc(f.file.name) + '</div><small>' + (f.id ? 'Selesai diunggah' : f.err ? esc(f.err) : UI.ukuran(f.file.size) + ' · siap diunggah') + '</small></div>' + (sibuk ? '' : '<button type="button" class="btn btn-o btn-s btn-ic" data-aksi="hapus" data-i="' + i + '" aria-label="Hapus ' + esc(f.file.name) + '">' + ik('x', 16) + '</button>') + '</div>'; }).join(''); };
        var tambah = function (list) { Array.prototype.slice.call(list).forEach(function (f) { var er = UI.cekBerkas(f); if (er) Toast.err(f.name + ': ' + er); else if (files.length >= 15) Toast.err('Maksimal 15 berkas.'); else files.push({ file: f }); }); daftarFile(); };
        preview(); form.addEventListener('input', preview); form.addEventListener('change', preview);
        var inp = $('#c-file', ctx.el), drop = $('#drop', ctx.el); inp.onchange = function () { tambah(inp.files); inp.value = ''; };
        ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); }); ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('on'); if (e === 'drop') tambah(ev.dataTransfer.files); }); });
        ctx.aksi.hapus = function (b) { files.splice(+b.getAttribute('data-i'), 1); daftarFile(); };
        ctx.aksi.simpan = function (f) {
          if (sibuk) return; var u = cariUnit(); if (!u) return tampilErr(f, { unitId: 'Pilih unit dari daftar.' });
          var b = $('#sv', ctx.el), lbl = b.innerHTML; sibuk = true; b.disabled = true; b.innerHTML = '<span class="spin"></span> ' + (files.length ? 'Mengunggah berkas…' : 'Menyimpan…'); daftarFile();
          files.reduce(function (p, x, i) {
            return p.then(function () { if (x.id) return; x.err = ''; var sm = $('#fx' + i + ' small', ctx.el); if (sm) sm.innerHTML = UI.progresHtml(0, false);
              return UI.unggah(u.id, x.file, '', function (p, terkirim, pesan) { var s2 = $('#fx' + i + ' small', ctx.el); if (s2) s2.innerHTML = '(' + (i + 1) + '/' + files.length + ') ' + UI.progresHtml(p, terkirim, pesan); }).then(function (r) { x.id = r.id; daftarFile(); }, function (e) { x.err = e.message; daftarFile(); throw e; }); });
          }, Promise.resolve()).then(function () {
            if (ubah) return T('com.ubah', { id: rid, tgl: val(f, 'tgl'), jenis: val(f, 'jenis'), teknisi: val(f, 'teknisi'), hasil: val(f, 'hasil'), catatan: val(f, 'catatan'), berkasTambah: files.map(function (x) { return x.id; }).filter(String), berkasHapus: Object.keys(tandaHapus) }, { sesudah: SESUDAH(u.id, [['com.list', {}]]) });
            return T('com.simpan', { unitId: u.id, tgl: val(f, 'tgl'), jenis: val(f, 'jenis'), teknisi: val(f, 'teknisi'), hasil: val(f, 'hasil'), catatan: val(f, 'catatan'), berkas: files.map(function (x) { return x.id; }).filter(String) }, { sesudah: SESUDAH(u.id, [['com.list', {}]]) });
          }).then(function (r) { Toast.ok(ubah ? 'Perubahan tersimpan' : r.memperpanjang ? 'Commissioning tersimpan. Jatuh tempo: ' + tgl(r.jt) : 'Commissioning tersimpan'); location.hash = '#/unit/' + encodeURIComponent(u.id); })
            .catch(function (e) { sibuk = false; b.disabled = false; b.innerHTML = lbl; daftarFile(); if (e.fields) tampilErr(f, e.fields); Toast.err(e.message + (files.some(function (x) { return x.id; }) ? ' Berkas yang sudah terunggah tidak akan diunggah ulang.' : '')); });
        };
      });
    }
  });

  /* ======================= LAPORAN & EKSPOR ======================= */
  var JENIS = [['semua', 'Semua Unit'], ['Breakdown', 'Breakdown'], ['Kedaluwarsa', 'Kedaluwarsa'], ['Akan Jatuh Tempo', 'Akan Jatuh Tempo']];
  w.laporanSaring = function (units, s) {
    return units.filter(function (u) {
      if (s.jenis === 'Breakdown' && u.op !== 'Breakdown') return false; if ((s.jenis === 'Kedaluwarsa' || s.jenis === 'Akan Jatuh Tempo') && u.sc !== s.jenis) return false;
      if (s.id && u.id.toLowerCase().indexOf(s.id.trim().toLowerCase()) < 0) return false; if (s.nama && String(u.nama).toLowerCase().indexOf(s.nama.trim().toLowerCase()) < 0) return false;
      if (s.merk && u.merk !== s.merk) return false; if (s.site && u.site !== s.site) return false; if (s.type && u.type !== s.type) return false; if (s.sc && u.sc !== s.sc) return false;
      if ((s.dari || s.sampai) && !u.jt) return false; if (s.dari && u.jt < s.dari) return false; if (s.sampai && u.jt > s.sampai) return false; return true; })
      .sort(function (a, b) { return String(a.jt || '9999').localeCompare(String(b.jt || '9999')) || a.id.localeCompare(b.id); });
  };
  Router.daftar('laporan', {
    judul: 'Laporan & Ekspor', kerangka: 'tabel', muat: function () { return [['unit.list', {}]]; },
    render: function (ctx) {
      return Q('unit.list', {}).then(function (d) {
        if (ctx.basi()) return; var units = d.units, s = HST('lap', { merk: '', id: '', nama: '', jenis: 'semua', dari: '', sampai: '', site: '', type: '', sc: '' });
        var opt = function (k, ph) { var a = {}; units.forEach(function (u) { if (u[k]) a[u[k]] = 1; }); return '<option value="">' + ph + '</option>' + Object.keys(a).sort().map(function (x) { return '<option ' + (x === s[k] ? 'selected' : '') + '>' + esc(x) + '</option>'; }).join(''); };
        ctx.el.innerHTML = '<div class="ph"><div><h1>Laporan & Ekspor Data</h1><p>Saring data unit untuk laporan kepatuhan commissioning dan ekspor ke Excel atau PDF.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-o" data-aksi="xlsx">' + ik('table', 16) + 'Unduh Excel</button><button class="btn btn-p" data-aksi="pdf">' + ik('printer', 16) + 'Unduh PDF</button></div></div>' +
          '<div class="card"><div class="card-h"><h2>Filter Laporan</h2><button class="btn btn-o btn-s" data-aksi="reset">' + ik('rotate-ccw', 14) + 'Reset</button></div><div class="f"><span class="lb">Jenis Laporan</span><div class="chips" id="chips"></div></div>' +
          '<div class="grid f2" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' + [['id', 'ID Unit', 'mis. EX-100'], ['nama', 'Nama Unit', 'mis. Excavator']].map(function (x) { return '<div class="f"><label for="l-' + x[0] + '">' + x[1] + '</label><input id="l-' + x[0] + '" type="search" list="dl-' + x[0] + '" data-input="' + x[0] + '" value="' + esc(s[x[0]]) + '" placeholder="' + x[2] + '" autocomplete="off"><datalist id="dl-' + x[0] + '">' + units.map(function (u) { return '<option value="' + esc(u[x[0]]) + '"></option>'; }).join('') + '</datalist></div>'; }).join('') + '<div class="f"><label for="l-dari">Jatuh tempo dari</label><input id="l-dari" type="date" value="' + esc(s.dari) + '" data-input="dari"></div><div class="f"><label for="l-sampai">Jatuh tempo sampai</label><input id="l-sampai" type="date" value="' + esc(s.sampai) + '" data-input="sampai"></div>' +
          '<div class="f"><label for="l-merk">Merk</label><select id="l-merk" data-input="merk">' + opt('merk', 'Semua Merk') + '</select></div>' +
          '<div class="f"><label for="l-site">Site</label><select id="l-site" data-input="site">' + opt('site', 'Semua Site') + '</select></div><div class="f"><label for="l-type">Type Unit</label><select id="l-type" data-input="type">' + opt('type', 'Semua Type') + '</select></div>' +
          '<div class="f"><label for="l-sc">Status Commissioning</label><select id="l-sc" data-input="sc"><option value="">Semua Status</option>' + ['Berlaku', 'Akan Jatuh Tempo', 'Kedaluwarsa', 'Belum Commissioning'].map(function (x) { return '<option ' + (x === s.sc ? 'selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div></div></div>' +
          '<div class="grid g8" style="margin-top:16px"><div class="card c4"><h2 style="margin-bottom:4px">Ringkasan Visual Kepatuhan</h2><div class="sub" id="rs"></div><div class="donut" id="dn" style="margin:12px 0"></div><div id="lg"></div></div><div class="card c8"><div class="card-h"><div><h2>Pratinjau Hasil Laporan</h2><div class="sub" id="pv"></div></div></div><div id="tb"></div></div></div>';
        var gambar = function () {
          var f = laporanSaring(units, s), cnt = {}; f.forEach(function (u) { cnt[u.sc] = (cnt[u.sc] || 0) + 1; });
          $('#chips', ctx.el).innerHTML = JENIS.map(function (j) { return '<button type="button" class="chip ' + (s.jenis === j[0] ? 'on' : '') + '" data-aksi="jenis" data-v="' + esc(j[0]) + '" aria-pressed="' + (s.jenis === j[0]) + '">' + esc(j[1]) + '</button>'; }).join('');
          var items = ['Berlaku', 'Akan Jatuh Tempo', 'Kedaluwarsa', 'Belum Commissioning'].map(function (x) { return { nama: x, n: cnt[x] || 0, warna: WARNA[x] }; });
          $('#dn', ctx.el).innerHTML = UI.donut(items, 'Distribusi status commissioning'); $('#lg', ctx.el).innerHTML = '<div class="leg" style="flex-direction:column">' + items.map(function (i) { return '<span><b style="background:' + i.warna + '"></b>' + i.nama + ': <strong style="color:var(--text)">' + i.n + '</strong></span>'; }).join('') + '</div>';
          $('#rs', ctx.el).textContent = f.length + ' dari ' + units.length + ' unit sesuai filter'; $('#pv', ctx.el).textContent = 'Menampilkan ' + Math.min(100, f.length) + ' dari ' + f.length + ' unit sesuai filter aktif';
          $('#tb', ctx.el).innerHTML = f.length ? '<div class="tw"><table class="tbl-k"><thead><tr><th>ID Unit</th><th>Nama Unit</th><th>Merk</th><th>Site</th><th>Type</th><th>Masa Berlaku</th><th>Status</th></tr></thead><tbody>' + f.slice(0, 100).map(function (u) { return '<tr><td class="id" data-l="ID Unit"><a href="#/unit/' + encodeURIComponent(u.id) + '">' + esc(u.id) + '</a></td><td class="full" data-l="Nama">' + esc(u.nama) + '</td><td data-l="Merk">' + esc(u.merk || '–') + '</td><td data-l="Site">' + esc(u.site) + '</td><td data-l="Type">' + esc(u.type) + '</td><td data-l="Masa Berlaku">' + (u.jt ? esc(tgl(u.jt)) : '–') + '</td><td data-l="Status">' + badge(u.op === 'Breakdown' ? 'Breakdown' : u.sc) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="kosong">' + ik('search') + '<b>Tidak ada unit sesuai filter</b>Ubah atau reset filter.</div>';
        };
        gambar(); ['merk', 'id', 'nama', 'dari', 'sampai', 'site', 'type', 'sc'].forEach(function (k) { ctx.input[k] = function (el) { s[k] = el.value; gambar(); }; });
        ctx.aksi.jenis = function (b) { s.jenis = b.getAttribute('data-v'); gambar(); };
        ctx.aksi.reset = function () { s.jenis = 'semua'; s.merk = s.id = s.nama = s.dari = s.sampai = s.site = s.type = s.sc = ''; Router.tampilkan(); };
        var ket = function () { var a = []; if (s.jenis !== 'semua') a.push('Jenis: ' + s.jenis); if (s.id) a.push('ID Unit: ' + s.id); if (s.nama) a.push('Nama: ' + s.nama); if (s.merk) a.push('Merk: ' + s.merk); if (s.site) a.push('Site: ' + s.site); if (s.type) a.push('Type: ' + s.type); if (s.sc) a.push('Status: ' + s.sc); if (s.dari) a.push('Jatuh tempo ≥ ' + tgl(s.dari)); if (s.sampai) a.push('Jatuh tempo ≤ ' + tgl(s.sampai)); return a.length ? a.join(' · ') : 'Semua unit'; };
        ctx.aksi.xlsx = function () {
          var f = laporanSaring(units, s); if (!f.length) return Toast.err('Tidak ada data untuk diekspor.');
          var rows = [['ID Unit', 'Nama Unit', 'Merk', 'Site', 'Type', 'No. Seri', 'Tgl Pasang', 'Status Operasional', 'Commissioning Terakhir', 'Jatuh Tempo', 'Sisa Hari', 'Status Commissioning']].concat(f.map(function (u) { return [u.id, u.nama, u.merk || '', u.site, u.type, u.seri, u.pasang, u.op, u.tc, u.jt, u.sisa == null ? '' : u.sisa, u.sc]; }));
          UI.unduhXlsx('Laporan SPIP', rows, [14, 30, 18, 18, 16, 18, 12, 18, 22, 14, 10, 22], 'Laporan-SPIP-' + hariIniLokal() + '.xlsx'); Toast.ok(f.length + ' unit diekspor ke Excel');
        };
        ctx.aksi.pdf = function () {
          var f = laporanSaring(units, s); if (!f.length) return Toast.err('Tidak ada data untuk dicetak.'); Toast.ok('Pilih “Simpan sebagai PDF” pada dialog cetak');
          UI.cetak(UI.dokumen('Laporan Kepatuhan Commissioning SPIP', ket(), f, Sesi.me.nama));
        };
      });
    }
  });
})(window);
