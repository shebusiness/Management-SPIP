/* core.js — util, klien API (POST text/plain, tanpa preflight), lapisan data SWR + batch + prefetch, sesi, router instan.
   Pola gas-scale-turbo2: satu klik ≤ 1 perjalanan jaringan; kembali ke menu = 0 panggilan. */
(function (w) {
  'use strict';
  var CFG = w.APP_CONFIG || {}, APPV = '1.1.3'; w.VERSI = APPV;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  w.$ = $; w.$$ = $$;
  w.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; w.BL = BL;
  w.tgl = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + BL[+m[2] - 1] + ' ' + m[1] : '–'; };
  w.debounce = function (fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; };
  w.jeda = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  w.hashData = function (d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; };
  w.hariIniLokal = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  w.tambahBulan = function (iso, n) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); if (!m) return ''; var idx = +m[1] * 12 + (+m[2] - 1) + n, y = Math.floor(idx / 12), mo = idx % 12;
    var maks = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); return y + '-' + ('0' + (mo + 1)).slice(-2) + '-' + ('0' + Math.min(+m[3], maks)).slice(-2);
  };
  w.STATUS = { 'Operasional': ['b-ok', 'check-circle'], 'Maintenance': ['b-neu', 'wrench'], 'Breakdown': ['b-bd', 'alert-triangle'], 'Berlaku': ['b-ok', 'badge-check'], 'Akan Jatuh Tempo': ['b-warn', 'clock'], 'Kedaluwarsa': ['b-exp', 'calendar-x'], 'Belum Commissioning': ['b-neu', 'hourglass'], 'Lulus': ['b-ok', 'check-circle'], 'Perlu Perbaikan': ['b-warn', 'wrench'], 'Aktif': ['b-ok', 'check-circle'], 'Nonaktif': ['b-neu', 'ban'] };
  w.WARNA = { 'Berlaku': '#104C64', 'Akan Jatuh Tempo': '#D59D80', 'Kedaluwarsa': '#C0754D', 'Belum Commissioning': '#C6C6D0', 'Operasional': '#104C64', 'Maintenance': '#8A8A99', 'Breakdown': '#B6410F' };
  w.badge = function (s) { var m = w.STATUS[s] || ['b-neu', 'clock']; return '<span class="badge ' + m[0] + '">' + w.ik(m[1], 14) + w.esc(s) + '</span>'; };
  w.inisial = function (n) { var p = String(n || '?').replace(/@.*/, '').split(/[\s._-]+/).filter(String); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };

  /* ---------- progres, toast, modal ---------- */
  var Muat = { n: 0, t: null, mulai: function () { this.n++; var b = $('#prog'); if (!b) return; clearTimeout(this.t); b.style.opacity = 1; b.style.width = '35%'; this.t = setTimeout(function () { b.style.width = '70%'; }, 400); }, selesai: function () { this.n = Math.max(0, this.n - 1); var b = $('#prog'); if (!b || this.n) return; b.style.width = '100%'; setTimeout(function () { if (!Muat.n) { b.style.opacity = 0; setTimeout(function () { b.style.width = 0; }, 300); } }, 200); } };
  var tt; var Toast = {
    tampil: function (msg, err) { var t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.className = 'toast' + (err ? ' err' : ''); t.innerHTML = w.ik(err ? 'alert-circle' : 'check-circle', 18) + '<span>' + w.esc(msg) + '</span>'; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, err ? 4500 : 2600); },
    ok: function (m) { this.tampil(m, false); }, err: function (m) { this.tampil(m, true); }
  };
  var Modal = {
    buka: function (o) {
      var d = document.createElement('div'); d.className = 'mdl'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.innerHTML = '<div class="box"><h2>' + w.esc(o.judul) + '</h2><div class="isi">' + o.html + '</div><div class="ft"><button type="button" class="btn btn-o" data-x>' + (o.batal || 'Batal') + '</button>' + (o.simpan === false ? '' : '<button type="button" class="btn ' + (o.bahaya ? 'btn-r' : 'btn-p') + '" data-ok>' + (o.simpan || 'Simpan') + '</button>') + '</div></div>';
      document.body.appendChild(d); var prev = document.activeElement;
      var tutup = function () { d.remove(); document.removeEventListener('keydown', esc); if (prev && prev.focus) try { prev.focus(); } catch (e) { } };
      var esc = function (e) { if (e.key === 'Escape') tutup(); };
      document.addEventListener('keydown', esc); d.addEventListener('mousedown', function (e) { if (e.target === d) tutup(); });
      $('[data-x]', d).onclick = tutup;
      var ok = $('[data-ok]', d);
      if (ok) ok.onclick = function () { if (ok.disabled) return; ok.disabled = true; var lbl = ok.innerHTML; ok.innerHTML = '<span class="spin"></span>';
        Promise.resolve(o.onSimpan && o.onSimpan(d)).then(function (res) { if (res === false) { ok.disabled = false; ok.innerHTML = lbl; } else tutup(); }, function () { ok.disabled = false; ok.innerHTML = lbl; }); };
      var f = $('input,select,textarea', d); if (f) f.focus();
      d.tutup = tutup; return d;
    }
  };
  w.Muat = Muat; w.Toast = Toast; w.Modal = Modal;

  /* ---------- klien API ---------- */
  var BACA = {}; ('auth.config auth.boot dash.data unit.list unit.detail com.list master.list user.list audit.list berkas.unduh').split(' ').forEach(function (a) { BACA[a] = 1; });
  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
  ApiError.prototype = Object.create(Error.prototype); w.ApiError = ApiError;
  var API = {
    token: '', putus: false,
    panggil: function (action, payload, o) {
      o = o || {}; var self = this, req = { action: action, token: this.token, payload: payload || {} };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (!res.ok) { var er = res.error || {}; if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message); if (er.code === 'PASSWORD_CHANGE_REQUIRED' && Sesi.me) { Sesi.me.wajibGanti = true; location.hash = '#/ganti-sandi'; } throw new ApiError(er.code, er.message, er.fields); }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) { if (!o.diam) Muat.selesai(); throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
    },
    _xhr: function (req, o) {   // unggahan: XHR agar progres byte nyata tersedia
      var self = this;
      return new Promise(function (ok, gagal) {
        var x = new XMLHttpRequest(); x.open('POST', CFG.GAS_URL); x.timeout = o.batasMs || 240000; x.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
        x.upload.onprogress = function (e) { if (e.lengthComputable) o.progres(e.loaded / e.total, false); };
        x.upload.onload = function () { o.progres(1, true); };
        x.onload = function () { try { var r = JSON.parse(x.responseText); self.putus = false; ok(r); } catch (e) { gagal(new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Siapa saja".')); } };
        x.onerror = function () { gagal(new Error('x')); }; x.ontimeout = function () { gagal(new Error('t')); };
        x.send(JSON.stringify(req));
      }).then(null, function (er) { self.putus = true; throw new ApiError('JARINGAN', er.message === 't' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Koneksi terputus saat mengunggah.'); });
    },
    _kirim: function (req, o, coba) {
      if (o.progres) return this._xhr(req, o);
      var self = this, ctrl = w.AbortController ? new AbortController() : null;
      if (!CFG.GAS_URL || /GANTI_DENGAN/.test(CFG.GAS_URL)) return Promise.reject(new ApiError('CONFIG', 'Alamat backend belum diisi di js/config.js.'));
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000), boleh = BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (res) { self.putus = false; w.dispatchEvent(new Event('spip-online')); if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); }); return res; },
          function (err) { clearTimeout(batas); if (boleh && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
            self.putus = true; w.dispatchEvent(new Event('spip-offline')); throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.'); });
    },
    hangatkan: function (l) { try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000 || !CFG.GAS_URL || /GANTI_DENGAN/.test(CFG.GAS_URL)) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { } }
  };

  /* ---------- lapisan data: SWR + dedupe + epoch + batcher + prefetch ---------- */
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000, segarSekali: false,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl; this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
      return this._jaringan(a, p, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch; if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k]; if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d); self.c[k] = { d: d, t: Date.now(), h: h }; self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam(); return d;
      }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr; return pr;
    },
    _antre: function (a, p, diam) { var self = this; return new Promise(function (ok, gagal) { if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); } self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam }); }); },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null; var segar = this.segarSekali; if (segar) { this.segarSekali = false; }
      var pl = function (p) { return segar ? Object.assign({}, p || {}, { _fresh: true }) : (p || {}); };
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, pl(j.p), { diam: j.diam }).then(j.ok, j.gagal); continue; }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: pl(j.p) }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
            paket.forEach(function (j, i) { var r = hasil[i] || {}; if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data); else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); } });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++; var c = this.c, self = this; Object.keys(c).forEach(function (k) { c[k].basi = true; });   // tampil seketika dari cache lalu disegarkan di latar; yang langsung dibutuhkan layar berikutnya datang lewat `sesudah`
      (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
      clearTimeout(this._tl);   // data utama yang belum disegarkan diambil di latar → menu berikutnya tidak menunggu
      this._tl = setTimeout(function () {
        var daftar = []; Object.keys(self.c).forEach(function (k) { if (self.c[k].basi && /^(dash\.data|unit\.list|com\.list|master\.list|user\.list|audit\.list)\|/.test(k)) { var i = k.indexOf('|'); daftar.push([k.slice(0, i), JSON.parse(k.slice(i + 1))]); } });
        if (daftar.length && Sesi.me && !Sesi.me.wajibGanti) self.prefetch(daftar, true);
      }, 400);
    },
    hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { localStorage.removeItem(this.kunciSimpan()); } catch (e) { } },
    prefetch: function (daftar, segera) {
      var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
      if (segera) f(); else if (w.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
    },
    kunciSimpan: function () { return 'spip_data_' + Sesi.uid; },
    simpanSesi: debounce(function () { try { if (!Sesi.uid) return; var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { if (!Data.c[k].tulis) o[k] = Data.c[k]; }); localStorage.setItem(Data.kunciSimpan(), JSON.stringify({ v: APPV, t: Date.now(), c: o })); } catch (e) { } }, 1200),
    pulihkanSesi: function () { try { var p = JSON.parse(localStorage.getItem(this.kunciSimpan()) || 'null'); if (!p || p.v !== APPV || Date.now() - p.t > 12 * 3600e3) { localStorage.removeItem(this.kunciSimpan()); return; } Object.keys(p.c).forEach(function (k) { p.c[k].basi = true; Data.c[k] = p.c[k]; }); } catch (e) { } },
    /** Segarkan di latar (tanpa menunggu) set data tertentu walau sudah ada di cache. */
    revalidasi: function (daftar) { var self = this; (daftar || []).forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); }
  };
  w.Q = function (a, p, o) { return Data.ambil(a, p, o); };
  w.T = function (a, p, o) { return API.panggil(a, p, o); };
  w.API = API; w.Data = Data;

  /* ---------- sesi (token di localStorage agar PWA tidak meminta login tiap dibuka; data di sessionStorage) ---------- */
  var Sesi = {
    uid: '', me: null, boot: null,
    muat: function () { try { var o = JSON.parse(localStorage.getItem('spip_sesi') || 'null'); if (o && o.token && o.me && o.exp > Date.now()) { API.token = o.token; this.me = o.me; this.uid = o.me.user; return true; } } catch (e) { } return false; },
    simpan: function (token, me) { API.token = token; this.me = me; this.uid = me.user; try { localStorage.setItem('spip_sesi', JSON.stringify({ token: token, me: me, exp: Date.now() + 12 * 3600e3 })); } catch (e) { } },
    simpanToken: function (t) { if (!this.me) return; try { localStorage.setItem('spip_sesi', JSON.stringify({ token: t, me: this.me, exp: Date.now() + 12 * 3600e3 })); } catch (e) { } },
    terapkanBoot: function (b) { this.boot = b; this.me = b.me; try { localStorage.setItem('spip_boot_' + this.uid, JSON.stringify(b)); } catch (e) { } },
    bootTersimpan: function () { try { return JSON.parse(localStorage.getItem('spip_boot_' + this.uid) || 'null'); } catch (e) { return null; } },
    muatBoot: function () { return Q('auth.boot', {}, { paksa: true }).then(function (b) { Sesi.terapkanBoot(b); return b; }); },
    keluar: function () { try { localStorage.removeItem('spip_sesi'); localStorage.removeItem('spip_boot_' + this.uid); } catch (e) { } Data.hapusSemua(); API.token = ''; this.me = null; this.boot = null; this.uid = ''; HST = {}; location.hash = '#/'; Router.tampilkan(); },
    berakhir: function (msg) { if (!this.me) return; Toast.err(msg || 'Sesi berakhir. Silakan masuk lagi.'); this.keluar(); }
  };
  var HST = {}; w.HST = function (id, awal) { return HST[id] || (HST[id] = awal); };
  w.Sesi = Sesi;

  /* ---------- router instan ---------- */
  var Router = {
    seq: 0, halaman: {}, aksi: {}, input: {}, cur: null, tick: [], tahan: 0,
    /** Tahan penggambaran ulang otomatis selama operasi berjalan (mis. unggah berkas) agar progres tidak hilang. */
    tahanMulai: function () { this.tahan++; }, tahanSelesai: function () { this.tahan = Math.max(0, this.tahan - 1); if (!this.tahan) this.segarkanDiam(); },
    daftar: function (id, d) { this.halaman[id] = d; },
    parse: function (hash) {
      var h = (hash || location.hash || '#/').slice(1), qi = h.indexOf('?'), path = qi < 0 ? h : h.slice(0, qi), q = {};
      (qi < 0 ? '' : h.slice(qi + 1)).split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); });
      return { seg: path.split('/').filter(String).map(decodeURIComponent), q: q };
    },
    cocok: function (seg) {
      if (!seg.length) return 'landing'; var a = seg[0];
      if (a === 'masuk') return 'masuk';
      if (a === 'ganti-sandi') return 'ganti';
      if (a === 'unit') return seg[1] === 'baru' || seg[1] === 'ubah' ? 'unit-form' : seg[1] ? 'unit-detail' : 'unit';
      if (a === 'commissioning') return seg[1] === 'baru' ? 'com-form' : 'commissioning';
      return this.halaman[a] ? a : null;
    },
    href: function (path, q) { var s = Object.keys(q || {}).filter(function (k) { return q[k]; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&'); return '#/' + path + (s ? '?' + s : ''); },
    tampilkan: function () {
      var r = this.parse(), id = this.cocok(r.seg); this.seq++;
      if (id === 'landing' || id === 'masuk') { if (Sesi.me) { location.replace('#/dashboard'); return; } Shell.sembunyi(); Layar[id === 'masuk' ? 'login' : 'landing'](); window.scrollTo(0, 0); return; }
      if (!Sesi.me) { location.replace('#/masuk'); return; }
      if (Sesi.me.wajibGanti && id !== 'ganti') { location.replace('#/ganti-sandi'); return; }
      if (id === 'ganti') { if (!Sesi.me.wajibGanti) { location.replace('#/dashboard'); return; } Shell.sembunyi(); Layar.ganti(); window.scrollTo(0, 0); return; }
      var h = this.halaman[id]; if (!h) { location.replace('#/dashboard'); return; }
      if (h.peran && h.peran.indexOf(Sesi.me.peran) < 0) { Toast.err('Halaman ini khusus Admin.'); location.replace('#/dashboard'); return; }
      this.cur = { id: id, r: r, h: h }; Shell.tampil(h); this._jalankan(false);
    },
    muatUlang: function () { if (this.cur) { $('#isi').classList.add('memuat-ulang'); this._jalankan(true); } },
    _jalankan: function (diam) {
      var self = this, c = this.cur, seq = this.seq, h = c.h, sk = null, y = diam ? window.scrollY : 0;
      var ctx = { q: c.r.q, seg: c.r.seg, el: document.createElement('div'), aksi: {}, input: {}, basi: function () { return seq !== self.seq; }, nanti: function (f) { ctx._n.push(f); }, _n: [], siap: function () { tampil(); } };
      ctx.el.className = 'isi-hal' + (diam ? '' : ' masuk');
      /** Tampilkan halaman SEKARANG (boleh sebelum render selesai: render progresif — kerangka dari data yang sudah ada, sisanya menyusul). */
      var tampil = function () {
        if (ctx._t || ctx.basi()) return; ctx._t = true; clearTimeout(sk);
        self.aksi = ctx.aksi; self.input = ctx.input; var isi = $('#isi'); isi.classList.remove('memuat-ulang'); isi.replaceChildren(ctx.el);
        document.title = (h.judul ? h.judul + ' — ' : '') + 'Management SPIP'; window.scrollTo(0, y);
      };
      if (!diam) sk = setTimeout(function () { if (!ctx.basi() && !ctx._t) $('#isi').innerHTML = Router.kerangka(h.kerangka); }, 90);
      Promise.resolve().then(function () { return h.render(ctx); }).then(function () {
        clearTimeout(sk); if (ctx.basi()) return; tampil();
        ctx._n.splice(0).forEach(function (f) { try { f(ctx.el); } catch (e) { console.error(e); } });
        var hf = $('[data-fokus]', ctx.el); if (hf && !diam) try { hf.focus({ preventScroll: true }); } catch (e) { }
      }).catch(function (er) {
        clearTimeout(sk); if (ctx.basi()) return; if (er && er.code === 'AUTH_REQUIRED') return; $('#isi').classList.remove('memuat-ulang');
        if (diam) return;
        $('#isi').innerHTML = '<div class="card kosong" style="margin-top:24px">' + ik('alert-circle', 44) + '<b>Data tidak dapat dimuat</b><p>' + esc(er && er.message || 'Terjadi kesalahan.') + '</p><button class="btn btn-p" style="margin-top:14px" data-aksi="ulang">' + ik('refresh', 18) + 'Coba lagi</button></div>';
        self.aksi = { ulang: function () { self.tampilkan(); } };
      });
    },
    segarkanDiam: debounce(function () {
      if (!Router.cur || !Sesi.me || Router.cur.h.statis || Router.tahan > 0) return;   // formulir & operasi berjalan tidak pernah digambar ulang diam-diam
      var a = document.activeElement;
      if (document.querySelector('.mdl') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('#isi').contains(a))) return;
      Router._jalankan(true);
    }, 150),
    kerangka: function (t) {
      var b = function (h, x) { return '<div class="skel" style="height:' + h + 'px;' + (x || '') + '"></div>'; };
      if (t === 'dash') return '<div class="masuk"><div class="kpis">' + b(110).repeat(5) + '</div><div class="grid g8" style="margin-top:16px"><div class="c8">' + b(300) + '</div><div class="c4">' + b(300) + '</div></div></div>';
      if (t === 'form') return '<div class="masuk" style="padding-top:24px">' + b(40, 'width:50%;margin-bottom:16px') + b(420) + '</div>';
      return '<div class="masuk" style="padding-top:24px">' + b(40, 'width:40%;margin-bottom:14px') + b(56, 'margin-bottom:14px') + b(320) + '</div>';
    },
    mulai: function () {
      window.addEventListener('hashchange', function () { Router.tampilkan(); });
      document.addEventListener('click', function (e) { var b = e.target.closest('[data-aksi]'); if (b && Router.aksi[b.getAttribute('data-aksi')]) { Router.aksi[b.getAttribute('data-aksi')](b, e); } });
      ['input', 'change'].forEach(function (ev) { document.addEventListener(ev, function (e) { var b = e.target.closest && e.target.closest('[data-input]'); if (b && Router.input[b.getAttribute('data-input')] && (ev === 'change' || b.tagName !== 'SELECT')) Router.input[b.getAttribute('data-input')](b, e); }); });
      document.addEventListener('submit', function (e) { var f = e.target.closest('[data-submit]'); if (f) { e.preventDefault(); var fn = Router.aksi[f.getAttribute('data-submit')]; if (fn) fn(f, e); } });
      var niat = {}; ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return; var r = Router.parse(a.getAttribute('href')), id = Router.cocok(r.seg), d = Router.halaman[id], kk = a.getAttribute('href');
        if (!d || !d.muat || Date.now() - (niat[kk] || 0) < 30000 || !Sesi.me || Sesi.me.wajibGanti) return; niat[kk] = Date.now(); Data.prefetch(d.muat({ seg: r.seg, q: r.q }), true); }, { passive: true }); });
      var segarkanAktif = function () { if (document.hidden || !Sesi.me || Sesi.me.wajibGanti || !Router.cur || API.putus || !Router.cur.h.muat) return; Data.revalidasi(Router.cur.h.muat({ seg: Router.cur.r.seg, q: Router.cur.r.q })); };
      setInterval(segarkanAktif, 60000);   // ≤ 1 panggilan/menit saat tab terbuka; hasilnya dari cache server (murah)
      var tTerakhir = 0; document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - tTerakhir > 30000) { tTerakhir = Date.now(); segarkanAktif(); } });
      this.tampilkan();
    }
  };
  w.Router = Router;
})(window);
