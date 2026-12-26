/* ui.js — grafik SVG buatan sendiri (tanpa pustaka), penulis XLSX mini, unggah/unduh berkas, cetak PDF. */
(function (w) {
  'use strict';
  var UI = {};

  /* ---------- grafik ---------- */
  UI.spark = function (v, color) {
    if (!v || v.length < 2) return ''; var W = 96, H = 38, mn = Math.min.apply(0, v), mx = Math.max.apply(0, v), r = mx - mn || 1;
    var pts = v.map(function (x, i) { return [(i / (v.length - 1)) * (W - 8) + 2, H - 8 - ((x - mn) / r) * (H - 16)]; });
    var l = pts[pts.length - 1];
    return '<svg class="sp" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><polyline fill="none" stroke="' + (color || '#104C64') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/><circle cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="3.2" fill="' + (color || '#104C64') + '"/></svg>';
  };
  UI.bars = function (items, total, o) {   // items: [{nama,n,warna,hatch}]
    o = o || {}; total = total || items.reduce(function (a, b) { return a + b.n; }, 0) || 1;
    return '<div class="brs">' + items.map(function (it) {
      var pc = Math.round(it.n / total * 1000) / 10;
      return '<div class="r"><div class="l"><span>' + esc(it.nama) + '</span><span>' + it.n + ' unit (' + String(pc).replace('.', ',') + '%)</span></div><div class="bar" role="img" aria-label="' + esc(it.nama) + ': ' + it.n + ' unit"><i class="' + (it.hatch ? 'hatch' : '') + '" style="width:' + Math.max(pc, it.n ? 1.5 : 0) + '%;background-color:' + (it.warna || '#104C64') + '"></i></div></div>';
    }).join('') + '</div>';
  };
  UI.seg = function (items) {   // segmented bar + legenda (tidak hanya warna: legenda memuat angka)
    var t = items.reduce(function (a, b) { return a + b.n; }, 0) || 1;
    return '<div class="seg" role="img" aria-label="' + esc(items.map(function (i) { return i.nama + ' ' + i.n; }).join(', ')) + '">' + items.filter(function (i) { return i.n; }).map(function (i) { return '<i style="flex:' + i.n + ';background:' + i.warna + '"></i>'; }).join('') + '</div><div class="leg">' + items.map(function (i) { return '<span><b style="background:' + i.warna + '"></b>' + esc(i.nama) + ' ' + i.n + '</span>'; }).join('') + '</div>';
  };
  UI.dots = function (tren) {   // matriks titik: 1 titik = 1 commissioning (maks 5, sisanya angka)
    var W = 340, H = 118, n = tren.length, cw = W / n, mx = 5;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Tren commissioning per bulan">' + tren.map(function (t, i) {
      var cx = cw * i + cw / 2, k = Math.min(t.n, mx), s = '';
      for (var j = 0; j < mx; j++) s += '<circle cx="' + cx.toFixed(1) + '" cy="' + (14 + j * 15) + '" r="4.6" fill="' + (j >= mx - k ? (t.n > mx && j === 0 ? '#B6410F' : '#104C64') : '#E4E5EC') + '"/>';
      return s + '<text x="' + cx.toFixed(1) + '" y="100" text-anchor="middle" font-size="9.5" fill="#4A5560">' + w.BL[+t.b.slice(5) - 1] + '</text><text x="' + cx.toFixed(1) + '" y="113" text-anchor="middle" font-size="10" font-weight="700" fill="#0D1D25">' + t.n + '</text>';
    }).join('') + '</svg>';
  };
  UI.donut = function (items, label) {
    var t = items.reduce(function (a, b) { return a + b.n; }, 0), R = 52, C = 2 * Math.PI * R, off = 0;
    var arcs = t ? items.filter(function (i) { return i.n; }).map(function (i) { var len = i.n / t * C, s = '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + i.warna + '" stroke-width="20" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>'; off += len; return s; }).join('') : '<circle r="52" cx="70" cy="70" fill="none" stroke="#E4E5EC" stroke-width="20"/>';
    return '<svg viewBox="0 0 140 140" role="img" aria-label="' + esc(label || 'Distribusi') + '">' + arcs + '<text x="70" y="68" text-anchor="middle" font-size="24" font-weight="700" fill="#0D1D25">' + t + '</text><text x="70" y="86" text-anchor="middle" font-size="10" fill="#4A5560">unit</text></svg>';
  };
  UI.paging = function (total, hal, per) {
    var n = Math.max(1, Math.ceil(total / per)), a = [], s = Math.max(1, Math.min(hal - 1, n - 3)), e = Math.min(n, s + 3);
    if (s > 1) { a.push(1); if (s > 2) a.push('…'); } for (var i = s; i <= e; i++) a.push(i); if (e < n) { if (e < n - 1) a.push('…'); a.push(n); }
    return { n: n, html: '<button data-aksi="hal" data-h="' + (hal - 1) + '" ' + (hal <= 1 ? 'disabled' : '') + ' aria-label="Halaman sebelumnya">' + ik('chevron-left', 18) + '</button>' + a.map(function (x) { return x === '…' ? '<span>…</span>' : '<button data-aksi="hal" data-h="' + x + '" class="' + (x === hal ? 'on' : '') + '" ' + (x === hal ? 'aria-current="page"' : '') + '>' + x + '</button>'; }).join('') + '<button data-aksi="hal" data-h="' + (hal + 1) + '" ' + (hal >= n ? 'disabled' : '') + ' aria-label="Halaman berikutnya">' + ik('chevron-right', 18) + '</button>' };
  };
  UI.waktuRelatif = function (s) {
    var t = Date.parse(String(s).replace(' ', 'T') + '+07:00'); if (isNaN(t)) return s; var d = Math.max(0, (Date.now() - t) / 1000);
    if (d < 60) return 'baru saja'; if (d < 3600) return Math.floor(d / 60) + ' menit lalu'; if (d < 86400) return Math.floor(d / 3600) + ' jam lalu'; if (d < 604800) return Math.floor(d / 86400) + ' hari lalu';
    return w.tgl(String(s).slice(0, 10));
  };

  /* ---------- XLSX mini (zip tanpa kompresi + OOXML) — tanpa pustaka ---------- */
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function enc(s) { return new TextEncoder().encode(s); }
  function zip(files) {
    var loc = [], cen = [], off = 0, parts = [];
    var u16 = function (v) { return [v & 255, (v >> 8) & 255]; }, u32 = function (v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; };
    files.forEach(function (f) {
      var nm = enc(f.name), d = f.data, crc = crc32(d), h = [].concat([0x50, 0x4B, 3, 4], u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(d.length), u32(d.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array(h), nm, d);
      cen.push({ nm: nm, crc: crc, len: d.length, off: off }); off += h.length + nm.length + d.length;
    });
    var cs = off;
    cen.forEach(function (c) { var h = [].concat([0x50, 0x4B, 1, 2], u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c.crc), u32(c.len), u32(c.len), u16(c.nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(c.off)); parts.push(new Uint8Array(h), c.nm); off += h.length + c.nm.length; });
    parts.push(new Uint8Array([].concat([0x50, 0x4B, 5, 6], u16(0), u16(0), u16(cen.length), u16(cen.length), u32(off - cs), u32(cs), u16(0))));
    var tot = parts.reduce(function (a, p) { return a + p.length; }, 0), out = new Uint8Array(tot), o = 0; parts.forEach(function (p) { out.set(p, o); o += p.length; }); return out;
  }
  function kolomHuruf(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xmlEsc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }
  /** rows: array of arrays (baris pertama = header). Angka murni ditulis sebagai angka; selainnya teks. Mengembalikan Uint8Array .xlsx */
  UI.xlsxBytes = function (nama, rows, lebar) {
    var sd = rows.map(function (r, ri) { return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
      var ref = kolomHuruf(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : '';
      if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
      return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v == null ? '' : v) + '</t></is></c>'; }).join('') + '</row>'; }).join('');
    var cols = (lebar || []).map(function (wd, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + wd + '" customWidth="1"/>'; }).join('');
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    return zip([
      { name: '[Content_Types].xml', data: enc(X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>') },
      { name: '_rels/.rels', data: enc(X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
      { name: 'xl/workbook.xml', data: enc(X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + xmlEsc(String(nama).slice(0, 30).replace(/[\\\/?*\[\]:]/g, '')) + '" sheetId="1" r:id="rId1"/></sheets></workbook>') },
      { name: 'xl/_rels/workbook.xml.rels', data: enc(X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') },
      { name: 'xl/styles.xml', data: enc(X + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF104C64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>') },
      { name: 'xl/worksheets/sheet1.xml', data: enc(X + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' + (cols ? '<cols>' + cols + '</cols>' : '') + '<sheetData>' + sd + '</sheetData></worksheet>') }
    ]);
  };
  UI.simpanBlob = function (blob, nama) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000); };
  UI.unduhXlsx = function (nama, rows, lebar, namaBerkas) { UI.simpanBlob(new Blob([UI.xlsxBytes(nama, rows, lebar)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), namaBerkas); };

  /* ---------- cetak → PDF ---------- */
  UI.cetak = function (html) {
    var d = document.getElementById('area-cetak'); if (!d) { d = document.createElement('div'); d.id = 'area-cetak'; d.className = 'cetak'; document.body.appendChild(d); }
    d.innerHTML = html; document.body.classList.add('mencetak');
    var judulAsli = document.title, h = d.querySelector('h1'); if (h) document.title = h.textContent + ' ' + w.hariIniLokal();   // jadi nama berkas PDF
    var sel = function () { document.body.classList.remove('mencetak'); d.innerHTML = ''; document.title = judulAsli; w.removeEventListener('afterprint', sel); };
    w.addEventListener('afterprint', sel); setTimeout(function () { w.print(); }, 60);
  };

  /* ---------- berkas: baca (+kompres foto besar), unggah, unduh ---------- */
  UI.BATAS = 10 * 1048576; UI.EXT = ['pdf', 'jpg', 'jpeg', 'png'];
  UI.cekBerkas = function (f) {
    var ext = (f.name.split('.').pop() || '').toLowerCase();
    if (UI.EXT.indexOf(ext) < 0) return 'Hanya PDF, JPG, atau PNG.'; if (f.size === 0) return 'Berkas kosong.'; if (f.size > UI.BATAS && ext === 'pdf') return 'Ukuran melebihi 10 MB.'; if (f.size > 40 * 1048576) return 'Ukuran melebihi 10 MB.'; return '';
  };
  function dataB64(blob) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { gagal(new Error('Gagal membaca berkas.')); }; r.readAsDataURL(blob); }); }
  UI.siapkanBerkas = function (f) {   // foto > 1 MB diperkecil (maks. 1920 px, JPEG 80%) → unggahan jauh lebih cepat di sinyal lapangan
    var ext = (f.name.split('.').pop() || '').toLowerCase(), foto = ext !== 'pdf';
    var asli = function () { return dataB64(f).then(function (d) { return { nama: f.name, data: d, ukuran: f.size }; }); };
    if (!foto || f.size < 1048576 || !w.createImageBitmap) return asli();
    return createImageBitmap(f).then(function (bm) {
      var sk = Math.min(1, 1920 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.round(bm.width * sk); c.height = Math.round(bm.height * sk);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, 'image/jpeg', 0.8); });
    }).then(function (b) { if (!b || b.size >= f.size) return asli(); return dataB64(b).then(function (d) { return { nama: f.name.replace(/\.[^.]+$/, '') + '.jpg', data: d, ukuran: b.size }; }); }).catch(asli);
  };
  /** Unggah satu berkas: progres byte nyata, percobaan ulang otomatis (aman: kid yang sama tidak membuat berkas ganda). */
  UI.unggah = function (unitId, f, jenis, onProg, sesudah) {
    return UI.siapkanBerkas(f).then(function (b) {
      if (b.ukuran > UI.BATAS) throw new ApiError('VALIDATION', 'Ukuran berkas melebihi 10 MB.');
      var kid = (w.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2), coba = 0;
      var payload = { unitId: unitId, nama: b.nama, jenis: jenis || '', data: b.data, kid: kid };
      var kirim = function () {
        return T('berkas.unggah', payload, { diam: true, batasMs: 240000, sesudah: sesudah }).catch(function (e) {
          if (e.code === 'JARINGAN' && coba < 2) { coba++; if (onProg) onProg(0, false, 'Koneksi terputus, mencoba lagi (' + coba + '/2)…'); return jeda(1500 * coba).then(kirim); }
          throw e;
        });
      };
      return kirim();
    });
  };
  UI.unduh = function (id, buka, btn) {
    var lbl = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; }
    return API.panggil('berkas.unduh', { id: id }).then(function (r) {
      var bin = atob(r.data), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      var blob = new Blob([u8], { type: r.mime });
      if (buka) { var u = URL.createObjectURL(blob); var win = window.open(u, '_blank'); if (!win) UI.simpanBlob(blob, r.nama); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); } else UI.simpanBlob(blob, r.nama);
    }).catch(function (e) { Toast.err(e.message); }).then(function () { if (btn) { btn.disabled = false; btn.innerHTML = lbl; } });
  };
  UI.progresHtml = function (p, terkirim, pesan) { return pesan ? esc(pesan) : '<span class="pbar ind"><i></i></span> Mengunggah ke Drive… jangan tutup halaman'; };
  /** Dokumen cetak (Daftar Unit & Laporan). Gaya disertakan di dalamnya agar selalu cocok dengan versi aplikasi. */
  var GAYA = '@media print{body.mencetak{background:#fff!important;min-height:0}body.mencetak>*:not(#area-cetak){display:none!important}' +
    '#area-cetak{display:block!important;color:#111C22;font-size:9px;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}#area-cetak *{box-sizing:border-box;margin:0;padding:0}' +
    '#area-cetak .kop{display:flex;justify-content:space-between;align-items:center;padding-bottom:9px;border-bottom:1.5px solid #104C64}#area-cetak .kiri{display:flex;gap:9px;align-items:center}#area-cetak .lg{width:30px;height:30px;border-radius:7px;background:#104C64;color:#fff;display:flex;align-items:center;justify-content:center}' +
    '#area-cetak .kop b{display:block;font-size:13px;color:#104C64}#area-cetak .kop small,#area-cetak .ket{color:#66727A;font-size:8.5px}#area-cetak .kanan{text-align:right;color:#66727A;font-size:8.5px}' +
    '#area-cetak h1{font-size:15px;font-weight:700;margin:14px 0 2px}' +
    '#area-cetak .ring{display:flex;margin:10px 0 12px;border:1px solid #DDE0E6;border-radius:6px}#area-cetak .ring div{flex:1;padding:6px 10px;border-left:1px solid #DDE0E6;color:#66727A;font-size:8px}#area-cetak .ring div:first-child{border-left:0}#area-cetak .ring b{display:block;font-size:14px;color:#111C22}' +
    '#area-cetak table{width:100%;border-collapse:collapse;font-size:8.8px}#area-cetak th{background:none;color:#66727A;text-align:left;text-transform:uppercase;letter-spacing:.04em;font-size:7.5px;font-weight:700;padding:5px;border:0;border-bottom:1.5px solid #111C22;white-space:normal;vertical-align:bottom}' +
    '#area-cetak td{padding:5px;border:0;border-bottom:.5px solid #E1E3E9;vertical-align:top;background:none}#area-cetak tr{break-inside:avoid}' +
    '#area-cetak .ok{color:#104C64}#area-cetak .warn{color:#8F4A26}#area-cetak .bad{color:#B6410F}#area-cetak .off{color:#7A828A}' +
    '#area-cetak .ttd{display:flex;justify-content:flex-end;gap:36px;margin-top:26px;break-inside:avoid}#area-cetak .ttd div{width:150px;text-align:center}#area-cetak .ttd span{display:block;height:48px;border-bottom:.8px solid #111C22;margin-bottom:4px}' +
    '@page{size:A4 landscape;margin:11mm 11mm 13mm;@bottom-left{content:"Management SPIP · dokumen internal";font-size:7.5px;color:#8A9299}@bottom-right{content:"Halaman " counter(page) " / " counter(pages);font-size:7.5px;color:#8A9299}}}';
  UI.dokumen = function (judul, filter, units, oleh) {
    var n = function (k, v) { return units.filter(function (u) { return u[k] === v; }).length; };
    var warna = { 'Berlaku': 'ok', 'Operasional': 'ok', 'Akan Jatuh Tempo': 'warn', 'Maintenance': 'warn', 'Kedaluwarsa': 'bad', 'Breakdown': 'bad' };
    var st = function (v) { return '<td class="' + (warna[v] || 'off') + '">' + esc(v) + '</td>'; }, td = function (v) { return '<td>' + esc(v) + '</td>'; };
    var ring = [['Total unit', units.length], ['Berlaku', n('sc', 'Berlaku')], ['Akan jatuh tempo', n('sc', 'Akan Jatuh Tempo')], ['Kedaluwarsa', n('sc', 'Kedaluwarsa')], ['Belum commissioning', n('sc', 'Belum Commissioning')], ['Breakdown', n('op', 'Breakdown')]];
    return '<style>' + GAYA + '</style><div class="kop"><div class="kiri"><span class="lg">' + w.ik('logo', 20) + '</span><div><b>Management SPIP</b><small>Register &amp; Commissioning Sarana Prasarana Instalasi Pertambangan</small></div></div><div class="kanan">Dicetak ' + esc(w.tgl(w.hariIniLokal())) + '<br>oleh ' + esc(oleh) + '</div></div>' +
      '<h1>' + esc(judul) + '</h1><div class="ket">Filter: ' + esc(filter) + '</div><div class="ring">' + ring.map(function (r) { return '<div><b>' + r[1] + '</b>' + r[0] + '</div>'; }).join('') + '</div>' +
      '<table><thead><tr>' + ['No', 'ID Unit', 'Nama Unit', 'Merk', 'Site', 'Type', 'No. Seri', 'Operasional', 'Commissioning Terakhir', 'Jatuh Tempo', 'Status Commissioning'].map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      units.map(function (u, i) { return '<tr><td class="off">' + (i + 1) + '</td><td><strong>' + esc(u.id) + '</strong></td>' + td(u.nama) + td(u.merk || '–') + td(u.site) + td(u.type) + td(u.seri || '–') + st(u.op) + td(w.tgl(u.tc)) + td(w.tgl(u.jt)) + st(u.sc) + '</tr>'; }).join('') + '</tbody></table>' +
      '<div class="ttd">' + [['Dibuat oleh', oleh], ['Diperiksa oleh', ''], ['Disetujui oleh', '']].map(function (t) { return '<div>' + t[0] + '<span></span>' + (esc(t[1]) || '&nbsp;') + '</div>'; }).join('') + '</div>';
  };

  /* ---------- lihat berkas di dalam aplikasi (tanpa mengunduh) ---------- */
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', pdfMuat, simpanan = {};
  function muatPdfjs() { return pdfMuat || (pdfMuat = new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js'; s.onload = function () { w.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(w.pdfjsLib); }; s.onerror = function () { pdfMuat = null; gagal(new Error('Penampil PDF tidak dapat dimuat. Periksa koneksi, atau unduh berkasnya.')); }; document.head.appendChild(s); })); }
  function ambil(id) {
    return simpanan[id] || (simpanan[id] = API.panggil('berkas.unduh', { id: id }, { diam: true }).then(function (r) {
      var bin = atob(r.data), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return { nama: r.nama, mime: r.mime, u8: u8, url: URL.createObjectURL(new Blob([u8], { type: r.mime })) };
    }).catch(function (e) { delete simpanan[id]; throw e; }));
  }
  UI.lupakan = function () { simpanan = {}; };
  UI.lihat = function (daftar, i) {
    if (!daftar.length) return; i = Math.max(0, i || 0); var urut = 0, d = document.createElement('div');
    d.className = 'pv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="pv-atas"><div class="pv-nm"></div><button data-p="-1" aria-label="Berkas sebelumnya">' + w.ik('chevron-left', 20) + '</button><span class="pv-no"></span><button data-p="1" aria-label="Berkas berikutnya">' + w.ik('chevron-right', 20) + '</button><button data-u aria-label="Unduh">' + w.ik('download', 20) + '</button><button data-x aria-label="Tutup">' + w.ik('x', 22) + '</button></div><div class="pv-isi"></div>';
    document.body.appendChild(d); var isi = d.querySelector('.pv-isi');
    var tutup = function () { d.remove(); document.removeEventListener('keydown', tombol); w.removeEventListener('hashchange', tutup); };
    var tampil = function () {
      var f = daftar[i], no = ++urut; d.querySelector('.pv-nm').textContent = f.nama; d.querySelector('.pv-no').textContent = (i + 1) + ' / ' + daftar.length;
      isi.innerHTML = '<div class="pv-muat"><span class="spin"></span> Memuat berkas…</div>';
      var basi = function () { return no !== urut || !d.isConnected; }, gagal = function (e) { if (!basi()) isi.innerHTML = '<div class="pv-muat">' + esc(e.message) + '</div>'; };
      ambil(f.id).then(function (b) {
        if (basi()) return;
        if (/^image\//.test(b.mime)) { isi.innerHTML = '<img alt="' + esc(f.nama) + '" src="' + b.url + '">'; return; }
        // komputer: penampil PDF bawaan peramban; HP/iPad tidak punya → digambar dengan pdf.js
        if (navigator.pdfViewerEnabled && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent))) { isi.innerHTML = '<iframe title="' + esc(f.nama) + '" src="' + b.url + '"></iframe>'; return; }
        return muatPdfjs().then(function (lib) { return lib.getDocument({ data: b.u8.slice(), isEvalSupported: false }).promise; }).then(function (pdf) {
          if (basi()) return; isi.innerHTML = ''; var lebar = Math.min(isi.clientWidth - 16, 900), dpr = Math.min(w.devicePixelRatio || 1, 2), antre = Promise.resolve();
          for (var h = 1; h <= Math.min(pdf.numPages, 30); h++) (function (h) { antre = antre.then(function () { if (basi()) return; return pdf.getPage(h).then(function (pg) { var v = pg.getViewport({ scale: lebar / pg.getViewport({ scale: 1 }).width * dpr }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; c.style.width = lebar + 'px'; isi.appendChild(c); return pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; }); }); })(h);
          return antre;
        });
      }).catch(gagal);
    };
    var geser = function (n) { i = (i + n + daftar.length) % daftar.length; tampil(); };
    var tombol = function (e) { if (e.key === 'Escape') tutup(); if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); };
    d.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-x')) tutup(); else if (b.hasAttribute('data-p')) geser(+b.getAttribute('data-p')); else UI.unduh(daftar[i].id, false, b); };
    document.addEventListener('keydown', tombol); w.addEventListener('hashchange', tutup);
    if (daftar.length < 2) [].forEach.call(d.querySelectorAll('[data-p],.pv-no'), function (e) { e.hidden = true; });
    tampil(); d.querySelector('[data-x]').focus();
  };
  UI.ukuran = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; };
  w.UI = UI;
})(window);
