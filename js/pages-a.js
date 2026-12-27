/* pages-a.js — Dashboard, Daftar Unit, Detail Unit */
(function (w) {
  'use strict';
  var admin = function () { return Sesi.me && Sesi.me.peran === 'Admin'; };
  w.sisaTeks = function (s) { return s == null ? '' : s < 0 ? Math.abs(s) + ' hari lewat' : s === 0 ? 'Hari ini' : s + ' hari lagi'; };
  var SC = ['Berlaku', 'Akan Jatuh Tempo', 'Kedaluwarsa', 'Belum Commissioning'], pfT;
  /** Muat detail unit yang sedang tampil di latar (1 batch) → klik unit langsung terbuka penuh tanpa menunggu. */
  function prefetchDetail(rows) { clearTimeout(pfT); pfT = setTimeout(function () { var d = rows.slice(0, 10).map(function (u) { return ['unit.detail', { id: u.id }]; }).filter(function (x) { return !Data.c[Data.kunci(x[0], x[1])]; }); if (d.length) Data.prefetch(d, true); }, 400); }

  /* ======================= DASHBOARD ======================= */
  function kpi(href, tint, ikon, judul, n, sub, warna, extra) {
    return '<a class="card kpi" href="' + href + '"><div class="t"><span class="ico ' + tint + '">' + ik(ikon, 18) + '</span>' + esc(judul) + '</div><div class="n" style="' + (warna ? 'color:' + warna : '') + '">' + n + '</div><div class="s">' + sub + '</div>' + (extra || '') + '</a>';
  }
  function htmlDash(d) {
    var k = d.kpi, patuh = k.total ? Math.round((k.berlaku + k.akan) / k.total * 1000) / 10 : 0;
    var h = '<section class="kpis" aria-label="Ringkasan">' +
      kpi('#/unit', 'i-teal', 'archive', 'Total Unit', k.total, d.op.Operasional + ' operasional · ' + (d.op.Maintenance || 0) + ' maintenance', '', UI.spark(d.tumbuh)) +
      kpi('#/unit?op=Breakdown', 'i-rust', 'alert-circle', 'Breakdown', d.op.Breakdown || 0, 'Perlu tindakan segera', '#B6410F') +
      kpi('#/unit?sc=Kedaluwarsa', 'i-clay', 'calendar-x', 'Kedaluwarsa', k.kedaluwarsa, 'Lewat jatuh tempo', '#7A3510') +
      kpi('#/unit?sc=Belum%20Commissioning', 'i-neu', 'hourglass', 'Belum Commissioning', k.belum, 'Belum ada riwayat lulus') +
      kpi('#/unit?sc=Akan%20Jatuh%20Tempo', 'i-sand', 'clock', 'Akan Jatuh Tempo', k.akan, 'Dalam 30 hari ke depan', '#8F4A26') + '</section>';
    var bd = d.prioritas.filter(function (p) { return p.kat === 'Breakdown'; }), nBd = d.op.Breakdown || 0, hl;
    if (nBd) hl = '<div><div class="ib">' + ik('alert-triangle', 22) + '</div><h2>' + nBd + ' unit Breakdown perlu ditangani</h2><p>' + (bd.length ? esc(bd.slice(0, 3).map(function (p) { return p.id; }).join(', ')) + (nBd > 3 ? ' dan lainnya. ' : '. ') : '') + 'Segera lakukan pemeriksaan teknis dan perbarui status.</p></div><div><a class="btn btn-w" href="#/unit?op=Breakdown">Lihat Detail</a></div>';
    else if (k.kedaluwarsa) hl = '<div><div class="ib">' + ik('calendar-x', 22) + '</div><h2>' + k.kedaluwarsa + ' unit commissioning kedaluwarsa</h2><p>Jadwalkan commissioning ulang agar kepatuhan tetap terjaga.</p></div><div><a class="btn btn-w" href="#/unit?sc=Kedaluwarsa">Lihat Detail</a></div>';
    else hl = '<div><div class="ib">' + ik('shield-check', 22) + '</div><h2>Tidak ada unit Breakdown</h2><p>Seluruh unit beroperasi dan commissioning tidak ada yang kedaluwarsa.</p></div><div><a class="btn btn-w" href="#/unit">Lihat Unit</a></div>';
    var dist = UI.bars(SC.map(function (s, i) { return { nama: s, n: [k.berlaku, k.akan, k.kedaluwarsa, k.belum][i], warna: WARNA[s], hatch: i === 0 }; }), k.total);
    var ops = UI.seg(['Operasional', 'Maintenance', 'Breakdown'].map(function (s) { return { nama: s, n: d.op[s] || 0, warna: WARNA[s] }; }));
    h += '<div class="grid g8" style="margin-top:16px">' +
      '<div class="card c8"><div class="card-h"><div><h2>Distribusi Status Commissioning</h2><div class="sub">Total ' + k.total + ' unit terdaftar</div></div><span class="badge b-ok">' + ik('badge-check', 14) + String(patuh).replace('.', ',') + '% Patuh</span></div>' + dist +
      '<h3 style="font-size:14px;margin:22px 0 10px">Status Operasional</h3>' + ops + '</div>' +
      '<div class="card hl c4">' + hl + '</div>';
    h += '<div class="card c4"><div class="card-h"><h2>Daftar Prioritas</h2><a class="lnk" href="#/unit?prioritas=1">Lihat Semua</a></div>' + (d.prioritas.length ? '<div class="prio">' + d.prioritas.slice(0, 5).map(function (p) {
      var wr = p.kat === 'Breakdown' ? '#B6410F' : p.kat === 'Kedaluwarsa' ? '#C0754D' : '#D59D80';
      return '<a href="#/unit/' + encodeURIComponent(p.id) + '"><div class="row"><div><div class="pn">' + esc(p.nama) + '</div><div class="muted" style="font-size:12.5px">' + esc(p.id) + ' · ' + esc(p.site) + '</div></div>' + badge(p.kat) + '</div><div class="meta"><div class="bar"><i style="width:' + p.pct + '%;background:' + wr + '"></i></div><span class="nowrap">' + (p.jt ? esc(tgl(p.jt)) : 'Belum commissioning') + '</span></div></a>'; }).join('') + '</div>' + (d.prioritasTotal > 5 ? '<p class="muted" style="font-size:12.5px;margin-top:8px">+' + (d.prioritasTotal - 5) + ' unit prioritas lainnya</p>' : '') : '<div class="kosong">' + ik('shield-check') + '<b>Tidak ada unit prioritas</b>Semua unit dalam kondisi baik.</div>') + '</div>';
    var sitebar = function (arr) { var t = arr.reduce(function (a, b) { return a + b.n; }, 0); return UI.bars(arr.slice(0, 6).map(function (x) { return { nama: x.nama, n: x.n, warna: '#104C64' }; }), t); };
    var pn = d.perNama || [], top = pn.slice(0, 6), lain = pn.slice(6).reduce(function (t, x) { return t + x.n; }, 0); if (lain) top.push({ nama: 'Lainnya', n: lain });
    h += '<div class="grid c4"><div class="card"><div class="card-h"><h2>Unit per Nama Unit</h2></div>' + (top.length ? UI.bars(top.map(function (x) { return { nama: x.nama, n: x.n, warna: '#104C64' }; }), k.total) : '<p class="muted">Belum ada unit.</p>') + '</div>' +
      '<div class="card"><h2 style="margin-bottom:10px">Tren Commissioning per Bulan</h2>' + UI.dots(d.tren) + '<div class="sub" style="margin-top:6px">1 titik = 1 commissioning · 12 bulan terakhir</div></div></div>';
    h += '<div class="card c4"><div class="card-h"><h2>Aktivitas Terbaru</h2>' + (admin() ? '<a class="lnk" href="#/audit">Lihat Semua</a>' : '') + '</div>' + (d.aktivitas.length ? '<ul class="act">' + d.aktivitas.map(function (a) {
      var kerja = { Tambah: 'menambahkan', Ubah: 'mengubah', Nonaktif: 'menonaktifkan', Hapus: 'menghapus' }[a.aksi] || a.aksi.toLowerCase(), obj = { Unit: 'unit', Riwayat_Commissioning: 'commissioning', Berkas: 'berkas', Site: 'site', Type: 'type', Pengguna: 'pengguna' }[a.sheet] || a.sheet;
      return '<li><span class="av" aria-hidden="true">' + esc(inisial(a.nama)) + '</span><div><b>' + esc(a.nama) + '</b> ' + kerja + ' ' + obj + (a.id && a.id !== '*' ? ' <b>' + esc(a.id) + '</b>' : '') + '<small>' + esc(UI.waktuRelatif(a.w)) + '</small></div><span class="d" style="background:' + (a.aksi === 'Nonaktif' || a.aksi === 'Hapus' ? '#B6410F' : a.aksi === 'Ubah' ? '#D59D80' : '#104C64') + '"></span></li>'; }).join('') + '</ul>' : '<div class="kosong">' + ik('history') + '<b>Belum ada aktivitas</b></div>') + '</div></div>';
    return h;
  }
  Router.daftar('dashboard', {
    judul: 'Dashboard', hero: true, kerangka: 'dash', muat: function () { return [['dash.data', {}]]; },
    render: function (ctx) {
      return Q('dash.data', {}).then(function (d) {
        if (ctx.basi()) return; ctx.el.innerHTML = htmlDash(d); ctx.nanti(function () { Shell.hero(d); prefetchDetail(d.prioritas); });
        ctx.aksi.sb = function (b) { HST('dash').sb = b.getAttribute('data-v'); Router.muatUlang(); };
      });
    }
  });

  /* ======================= DAFTAR UNIT ======================= */
  var KOLOM = [['id', 'ID Unit'], ['nama', 'Nama'], ['site', 'Site'], ['type', 'Type'], ['op', 'Status Operasional'], ['tc', 'Commissioning Terakhir'], ['jt', 'Jatuh Tempo'], ['sc', 'Status Commissioning']];
  function opsi(arr, sel, semua) { return '<option value="">' + semua + '</option>' + arr.map(function (x) { return '<option ' + (x === sel ? 'selected' : '') + '>' + esc(x) + '</option>'; }).join(''); }
  function uniq(units, k) { var s = {}; units.forEach(function (u) { s[u[k]] = 1; }); return Object.keys(s).sort(); }
  w.saring = function (units, f) {
    var q = (f.q || '').toLowerCase().trim(); return units.filter(function (u) {
      if (f.site && u.site !== f.site) return false; if (f.type && u.type !== f.type) return false; if (f.op && u.op !== f.op) return false; if (f.sc && u.sc !== f.sc) return false;
      if (f.prioritas && !(u.op === 'Breakdown' || u.sc === 'Kedaluwarsa' || u.sc === 'Akan Jatuh Tempo')) return false;
      return !q || (u.id + ' ' + u.nama + ' ' + (u.merk || '') + ' ' + u.seri + ' ' + u.site + ' ' + u.type).toLowerCase().indexOf(q) >= 0; });
  };
  function urut(arr, k, arah) {
    var rank = { 'Breakdown': 0, 'Kedaluwarsa': 0, 'Akan Jatuh Tempo': 1, 'Maintenance': 1, 'Berlaku': 2, 'Operasional': 2, 'Belum Commissioning': 3 };
    return arr.slice().sort(function (a, b) {
      var x = a[k], y = b[k]; if (k === 'sc' || k === 'op') { x = rank[x]; y = rank[y]; } else { x = String(x || ''); y = String(y || ''); if (!x !== !y && (k === 'tc' || k === 'jt')) return !x ? 1 : -1; }
      return (x < y ? -1 : x > y ? 1 : 0) * arah || String(a.id).localeCompare(b.id); });
  }
  function baris(u) {
    return '<tr><td class="id" data-l="ID Unit"><a href="#/unit/' + encodeURIComponent(u.id) + '">' + esc(u.id) + '</a></td><td class="full" data-l="Nama">' + esc(u.nama) + (u.merk ? '<div class="muted" style="font-size:12px">' + esc(u.merk) + '</div>' : '') + '</td><td data-l="Site">' + esc(u.site) + '</td><td data-l="Type">' + esc(u.type) + '</td>' +
      '<td data-l="Status Operasional">' + badge(u.op) + '</td><td data-l="Commissioning Terakhir">' + (u.tc ? esc(tgl(u.tc)) : '–') + '</td><td data-l="Jatuh Tempo">' + (u.jt ? esc(tgl(u.jt)) + '<div class="muted" style="font-size:11.5px">' + sisaTeks(u.sisa) + '</div>' : '–') + '</td><td data-l="Status Commissioning">' + badge(u.sc) + '</td>' +
      '<td class="act-c"><a class="btn btn-o btn-s btn-ic" href="#/unit/' + encodeURIComponent(u.id) + '" aria-label="Lihat ' + esc(u.id) + '">' + ik('eye', 16) + '</a>' + (admin() ? '<a class="btn btn-o btn-s btn-ic" href="#/unit/ubah/' + encodeURIComponent(u.id) + '" aria-label="Ubah ' + esc(u.id) + '">' + ik('pencil', 16) + '</a>' : '') + '</td></tr>';
  }
  Router.daftar('unit', {
    judul: 'Daftar Unit', kerangka: 'tabel', muat: function () { return [['unit.list', {}]]; },
    render: function (ctx) {
      return Q('unit.list', {}).then(function (d) {
        if (ctx.basi()) return; var units = d.units, s = HST('unit', { q: '', site: '', type: '', op: '', sc: '', prioritas: '', urut: 'id', arah: 1, hal: 1, per: 10 });
        if (Object.keys(ctx.q).length) { s.q = ''; s.site = ctx.q.site || ''; s.type = ctx.q.type || ''; s.op = ctx.q.op || ''; s.sc = ctx.q.sc || ''; s.prioritas = ctx.q.prioritas || ''; s.hal = 1; }
        ctx.el.innerHTML = '<div class="ph"><div><h1>Daftar Unit SPIP</h1><p>Kelola dan telusuri seluruh register unit sarana prasarana pertambangan.</p></div><div class="muted" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b id="tot" style="color:var(--text)"></b><button class="btn btn-p" data-aksi="pdf">' + ik('printer', 16) + 'Cetak PDF</button></div></div>' +
          '<div class="card"><div class="tools"><div class="iw cari"><label class="sr" for="fq">Cari unit</label>' + ik('search', 18) + '<input id="fq" class="input" type="search" placeholder="Cari ID, nama, no. seri…" value="' + esc(s.q) + '" data-input="q" autocomplete="off"></div>' +
          '<select data-input="site" aria-label="Filter Site">' + opsi(uniq(units, 'site'), s.site, 'Semua Site') + '</select><select data-input="type" aria-label="Filter Type">' + opsi(uniq(units, 'type'), s.type, 'Semua Type') + '</select>' +
          '<select data-input="op" aria-label="Filter status operasional">' + opsi(['Operasional', 'Maintenance', 'Breakdown'], s.op, 'Operasional') + '</select><select data-input="sc" aria-label="Filter status commissioning">' + opsi(SC, s.sc, 'Commissioning') + '</select>' +
          '<div style="display:flex;gap:8px"><button class="btn btn-o" data-aksi="reset">' + ik('rotate-ccw', 16) + 'Reset</button>' + (admin() ? '<a class="btn btn-p" href="#/unit/baru">' + ik('plus', 16) + 'Tambah Unit</a>' : '') + '</div></div>' +
          '<div id="tbl" style="margin-top:14px"></div></div>';
        var gambar = function () {
          var f = saring(units, s), tot = f.length, per = s.per, n = Math.max(1, Math.ceil(tot / per)); if (s.hal > n) s.hal = n;
          var rows = urut(f, s.urut, s.arah).slice((s.hal - 1) * per, s.hal * per), pg = UI.paging(tot, s.hal, per);
          $('#tot', ctx.el).textContent = 'Total Terdaftar: ' + units.length + ' Unit' + (s.prioritas ? ' · filter prioritas' : '');
          $('#tbl', ctx.el).innerHTML = tot ? '<div class="tw"><table class="tbl-k tbl-u"><thead><tr>' + KOLOM.map(function (c) { var on = s.urut === c[0]; return '<th scope="col" aria-sort="' + (on ? (s.arah > 0 ? 'ascending' : 'descending') : 'none') + '"><button data-aksi="urut" data-k="' + c[0] + '">' + c[1] + ik(on ? (s.arah > 0 ? 'chevron-up' : 'chevron-down') : 'arrow-up-down', 13) + '</button></th>'; }).join('') + '<th scope="col">Aksi</th></tr></thead><tbody>' + rows.map(baris).join('') + '</tbody></table></div>' +
            '<div class="pg"><span>Menampilkan ' + ((s.hal - 1) * per + 1) + '–' + Math.min(tot, s.hal * per) + ' dari ' + tot + ' unit</span><div class="pgb"><select data-input="per" aria-label="Baris per halaman" style="width:auto;min-height:40px">' + [10, 25, 50].map(function (x) { return '<option value="' + x + '" ' + (x === per ? 'selected' : '') + '>' + x + ' baris</option>'; }).join('') + '</select>' + pg.html + '</div></div>'
            : '<div class="kosong">' + ik('search') + '<b>Unit tidak ditemukan</b>Coba ubah kata kunci pencarian atau reset filter Anda.</div>';
          prefetchDetail(rows);
        };
        gambar();
        ['q', 'site', 'type', 'op', 'sc'].forEach(function (k) { ctx.input[k] = function (el) { s[k] = el.value; s.hal = 1; if (k !== 'q') s.prioritas = ''; gambar(); }; });
        ctx.input.per = function (el) { s.per = +el.value; s.hal = 1; gambar(); };
        ctx.aksi.pdf = function () {   // semua baris hasil filter (bukan hanya halaman yang tampil), urutan mengikuti tabel
          var f = urut(saring(units, s), s.urut, s.arah); if (!f.length) return Toast.err('Tidak ada unit sesuai filter untuk dicetak.');
          var ket = [['Cari', s.q], ['Site', s.site], ['Type', s.type], ['Status Operasional', s.op], ['Status Commissioning', s.sc]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ': ' + x[1]; });
          if (s.prioritas) ket.push('Unit prioritas'); Toast.ok('Pilih “Simpan sebagai PDF” pada dialog cetak');
          UI.cetak(UI.dokumen('Daftar Unit SPIP', ket.join(' · ') || 'Semua unit', f, Sesi.me.nama));
        };
        ctx.aksi.hal = function (b) { s.hal = +b.getAttribute('data-h'); gambar(); $('#tbl', ctx.el).scrollIntoView({ block: 'nearest' }); };
        ctx.aksi.urut = function (b) { var k = b.getAttribute('data-k'); if (s.urut === k) s.arah *= -1; else { s.urut = k; s.arah = 1; } gambar(); };
        ctx.aksi.reset = function () { s.q = s.site = s.type = s.op = s.sc = s.prioritas = ''; s.hal = 1; if (location.hash.indexOf('?') > 0) location.hash = '#/unit'; else Router.tampilkan(); };
      });
    }
  });

  /* ======================= DETAIL UNIT ======================= */
  /** Kepala + kartu info unit: dipakai render penuh dan render awal (dari data daftar unit yang sudah ada). */
  function kepalaDetail(u) {
    var h = '<div class="ph"><div><div class="crumb"><a href="#/unit">Unit</a>' + ik('chevron-right', 14) + '<span>Detail Unit</span></div><h1>' + esc(u.id) + ' — ' + esc(u.nama) + '</h1><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + badge(u.op) + badge(u.sc) + '</div></div>' +
          (admin() ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-o" href="#/unit/ubah/' + encodeURIComponent(u.id) + '">' + ik('pencil', 16) + 'Ubah Unit</a><a class="btn btn-p" href="#/commissioning/baru?unit=' + encodeURIComponent(u.id) + '">' + ik('calendar-check', 16) + 'Catat Commissioning</a></div>' : '') + '</div>';
    h += '<div class="card"><dl class="info"><div><dt>No. Seri</dt><dd>' + (esc(u.seri) || '<span class="muted">–</span>') + '</dd></div><div><dt>Merk</dt><dd>' + (esc(u.merk) || '<span class="muted">–</span>') + '</dd></div><div><dt>Site</dt><dd>' + esc(u.site) + '</dd></div><div><dt>Type</dt><dd>' + esc(u.type) + '</dd></div><div><dt>Tanggal Pasang</dt><dd>' + esc(tgl(u.pasang)) + '</dd></div><div><dt>Commissioning Terakhir</dt><dd>' + (u.tc ? esc(tgl(u.tc)) : '–') + '</dd></div><div><dt>Jatuh Tempo</dt><dd>' + (u.jt ? esc(tgl(u.jt)) + ' <span class="badge ' + (u.sisa < 0 ? 'b-exp' : u.sisa <= 30 ? 'b-warn' : 'b-ok') + '">' + ik('clock', 13) + sisaTeks(u.sisa) + '</span>' : '–') + '</dd></div></dl>' +
          (u.dibuat !== undefined ? '<p class="muted" style="margin-top:14px;font-size:12.5px">Dibuat oleh ' + esc(u.dibuat) + ' · Terakhir diubah oleh ' + esc(u.diubah) + ' (' + esc(String(u.diubahPada).slice(0, 16)) + ')</p>' : '') + '</div>';
    return h;
  }
  function skelBlok() { return '<div class="skel" style="height:22px;width:55%;margin-bottom:14px"></div><div class="skel" style="height:70px;margin-bottom:10px"></div><div class="skel" style="height:70px"></div>'; }
  Router.daftar('unit-detail', {
    judul: 'Detail Unit', kerangka: 'tabel', muat: function (r) { return r.seg && r.seg[1] ? [['unit.detail', { id: r.seg[1] }]] : []; },
    render: function (ctx) {
      var id = ctx.seg[1], kd = Data.kunci('unit.detail', { id: id }), kl = Data.kunci('unit.list', {});
      if (!Data.c[kd] && Data.c[kl]) {   // render progresif: identitas unit tampil seketika dari daftar unit; riwayat & berkas menyusul
        var u0 = Data.c[kl].d.units.filter(function (x) { return x.id.toUpperCase() === String(id).toUpperCase(); })[0];
        if (u0) { ctx.el.innerHTML = kepalaDetail(u0) + '<div class="grid g8" style="margin-top:16px"><div class="card c6">' + skelBlok() + '</div><div class="card c6">' + skelBlok() + '</div></div>'; ctx.siap(); }
      }
      return Q('unit.detail', { id: id }).then(function (d) {
        if (ctx.basi()) return; var u = d.unit, ik2 = { Dokumen: 'file-text', Foto: 'image', Sertifikat: 'award' };
        document.title = u.id + ' — Management SPIP';
        var h = kepalaDetail(u);
        h += '<div class="grid g8" style="margin-top:16px"><div class="card c6"><div class="card-h"><div><h2>Riwayat Commissioning</h2><div class="sub">Perubahan dan penghapusan tercatat di Log Audit</div></div><span class="badge b-neu">' + ik('history', 14) + d.riwayat.length + ' Entri</span></div>' +
          (d.riwayat.length ? '<div class="tl">' + d.riwayat.map(function (r) { return '<div class="it"><span class="pt ' + (r.hasil === 'Lulus' ? '' : 'x') + '">' + ik(r.hasil === 'Lulus' ? 'check' : 'wrench', 15) + '</span><div><div class="hd"><b>' + esc(tgl(r.tgl)) + '</b><span class="badge b-neu">' + esc(r.jenis) + '</span>' + badge(r.hasil) + '</div><div class="muted">' + ik('user', 14) + ' Teknisi: ' + esc(r.teknisi) + '</div>' + (r.catatan ? '<p>' + esc(r.catatan) + '</p>' : '') + (r.berkas.length ? '<button class="btn btn-o btn-s" data-aksi="lihatR" data-r="' + esc(r.id) + '">' + ik('eye', 15) + 'Lihat ' + r.berkas.length + ' berkas</button>' : '') + (admin() ? '<a class="btn btn-o btn-s" href="#/commissioning/ubah/' + encodeURIComponent(r.id) + '?unit=' + encodeURIComponent(u.id) + '">' + ik('pencil', 15) + 'Ubah</a><button class="btn btn-o btn-s btn-bhy" data-aksi="hapusR" data-r="' + esc(r.id) + '" data-t="' + esc(tgl(r.tgl)) + '" data-n="' + r.berkas.length + '">' + ik('trash', 15) + 'Hapus</button>' : '') + '</div></div></div>'; }).join('') + '</div>' : '<div class="kosong">' + ik('history') + '<b>Belum ada riwayat</b>Commissioning pertama belum dicatat.</div>') + '</div>';
        h += '<div class="card c6"><div class="card-h"><div><h2>Berkas</h2><div class="sub">Dokumen teknis, foto inspeksi, dan sertifikat</div></div><span class="badge b-neu">' + ik('folder', 14) + d.berkas.length + ' Berkas</span></div>' +
          (d.berkas.length ? d.berkas.map(function (b) { return '<div class="bk"><span class="ic">' + ik(ik2[b.jenis] || 'file-text', 20) + '</span><div><button class="nm lf" data-aksi="buka" data-id="' + esc(b.id) + '">' + esc(b.nama) + '</button><small>' + esc(b.jenis) + ' · ' + esc(b.oleh) + ' · ' + esc(tgl(b.pada)) + '</small></div><div style="display:flex;gap:6px"><button class="btn btn-o btn-s btn-ic" data-aksi="buka" data-id="' + esc(b.id) + '" aria-label="Lihat ' + esc(b.nama) + '">' + ik('eye', 16) + '</button><button class="btn btn-o btn-s btn-ic" data-aksi="unduh" data-id="' + esc(b.id) + '" aria-label="Unduh ' + esc(b.nama) + '">' + ik('download', 16) + '</button>' + (admin() ? '<button class="btn btn-o btn-s btn-ic btn-bhy" data-aksi="hapusB" data-id="' + esc(b.id) + '" data-nm="' + esc(b.nama) + '" aria-label="Hapus ' + esc(b.nama) + '">' + ik('trash', 16) + '</button>' : '') + '</div></div>'; }).join('') : '<div class="kosong">' + ik('folder') + '<b>Belum ada berkas</b></div>') +
          (admin() ? '<div class="f" style="margin-top:14px"><label class="drop" id="drop" for="fberkas">' + ik('upload-cloud', 34) + '<b>Tarik berkas ke sini atau pilih berkas</b>PDF, JPG, PNG · maksimal 10 MB</label><input id="fberkas" type="file" class="sr" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"><div class="opts" style="margin-top:6px"><label class="lb" for="jb" style="align-self:center">Jenis:</label><select id="jb" style="width:auto"><option value="">Otomatis</option><option>Dokumen</option><option>Foto</option><option>Sertifikat</option></select></div><div class="fl" id="fl"></div></div>' : '') + '</div></div>';
        ctx.el.innerHTML = h;
        ctx.aksi.unduh = function (b) { UI.unduh(b.getAttribute('data-id'), false, b); };
        ctx.aksi.buka = function (b) { var id = b.getAttribute('data-id'); UI.lihat(d.berkas, d.berkas.map(function (x) { return x.id; }).indexOf(id)); };
        ctx.aksi.hapusR = function (b) { hapusRiwayat(b.getAttribute('data-r'), u.id, b.getAttribute('data-t'), +b.getAttribute('data-n'), function () { Router.muatUlang(); }); };
        ctx.aksi.hapusB = function (b) { hapusBerkas(b.getAttribute('data-id'), b.getAttribute('data-nm'), u.id, function () { Router.muatUlang(); }); };
        ctx.aksi.lihatR = function (b) { var r = b.getAttribute('data-r'); UI.lihat(d.berkas.filter(function (x) { return x.riwayat === r; }), 0); };
        if (admin()) ctx.nanti(function (el) {
          var inp = $('#fberkas', el), drop = $('#drop', el), fl = $('#fl', el), sibuk = false;
          var mulai = function (files) {
            if (sibuk) return Toast.err('Tunggu unggahan sebelumnya selesai.'); files = Array.prototype.slice.call(files); if (!files.length) return; sibuk = true; Router.tahanMulai(); var ok = 0, jenis = $('#jb', el).value;
            fl.innerHTML = files.map(function (f, i) { return '<div class="fi" id="fu' + i + '"><span class="ic">' + ik('file-text', 18) + '</span><div><div class="nm">' + esc(f.name) + '</div><small>Menunggu…</small></div></div>'; }).join('');
            files.reduce(function (p, f, i) {
              return p.then(function () { var row = $('#fu' + i, el), sm = $('small', row), er = UI.cekBerkas(f); if (er) { row.classList.add('er'); sm.textContent = er; return; }
                sm.innerHTML = UI.progresHtml(0, false);
                return UI.unggah(u.id, f, jenis, function (p, terkirim, pesan) { sm.innerHTML = UI.progresHtml(p, terkirim, pesan); }, [['unit.detail', { id: u.id }], ['unit.list', {}]]).then(function () { ok++; row.classList.add('ok'); sm.textContent = 'Selesai diunggah'; }, function (e) { row.classList.add('er'); sm.textContent = e.message; }); });
            }, Promise.resolve()).then(function () { sibuk = false; Router.tahanSelesai(); if (ok) { Toast.ok(ok + ' berkas tersimpan'); setTimeout(function () { Router.muatUlang(); }, 500); } });
          };
          inp.onchange = function () { mulai(inp.files); inp.value = ''; };
          ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
          ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove('on'); if (e === 'drop') mulai(ev.dataTransfer.files); }); });
        });
      });
    }
  });
})(window);
