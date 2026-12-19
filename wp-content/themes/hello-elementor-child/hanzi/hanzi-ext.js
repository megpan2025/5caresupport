/* 識字課程擴充：筆順備援、語詞寫字練習、雙人對話朗讀、名詞與例句偶發動畫（不影響原本 hanzi.js） */

/* ---------- 筆順工具：優先用本站檔案（uploads/hanzi-hw/），失敗才改用國外 CDN；字頁大字筆順動畫自動循環播放 ---------- */
(function () {
  'use strict';
  var doc = document;
  var reduceM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOCAL = window.HZ_HW || '/wp-content/uploads/hanzi-hw/';
  var DATA = [
    function (ch) { return LOCAL + 'data/' + ch.codePointAt(0).toString(16) + '.json'; },
    function (ch) { return 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/' + encodeURIComponent(ch) + '.json'; },
    function (ch) { return 'https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0/' + encodeURIComponent(ch) + '.json'; },
    function (ch) { return 'https://unpkg.com/hanzi-writer-data@2.0/' + encodeURIComponent(ch) + '.json'; }
  ];
  var LIB = [
    LOCAL + 'hanzi-writer.min.js?ver=3.5.0',
    'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js',
    'https://fastly.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js',
    'https://unpkg.com/hanzi-writer@3.5.0/dist/hanzi-writer.min.js'
  ];

  /* 字形資料：先本站，再依序嘗試三個 CDN，每個最多等 8 秒 */
  function loader(ch, ok, bad) {
    var i = 0;
    (function next() {
      if (i >= DATA.length) { if (bad) { bad(); } return; }
      var url = DATA[i++](ch);
      var settled = false;
      var timer = setTimeout(function () { if (!settled) { settled = true; next(); } }, 8000);
      fetch(url).then(function (r) {
        if (!r.ok) { throw new Error('http'); }
        return r.json();
      }).then(function (d) {
        if (settled) { return; }
        settled = true; clearTimeout(timer); ok(d);
      }, function () {
        if (settled) { return; }
        settled = true; clearTimeout(timer); next();
      });
    })();
  }

  function wrap() {
    var HW = window.HanziWriter;
    if (!HW || HW.__hzw) { return; }
    HW.__hzw = true;
    var oc = HW.create;
    HW.create = function (el, ch, o) {
      o = o || {};
      if (!o.charDataLoader) { o.charDataLoader = loader; }
      var w = oc.call(HW, el, ch, o);
      if (el === 'hz-writer' && !reduceM && w) {
        var on = true, tm = 0;
        var oa = w.animateCharacter, oq = w.quiz;
        var again = function () {
          if (!on) { return; }
          if (doc.hidden) { tm = setTimeout(again, 2000); return; }
          w.animateCharacter();
        };
        w.animateCharacter = function (op) {
          clearTimeout(tm);
          on = true;
          op = op || {};
          var done = op.onComplete;
          op.onComplete = function (s) {
            if (done) { done(s); }
            if (on && !(s && s.canceled)) { tm = setTimeout(again, 2200); }
          };
          return oa.call(w, op);
        };
        w.quiz = function (op) {
          on = false;
          clearTimeout(tm);
          return oq.call(w, op);
        };
      }
      return w;
    };
  }

  function addScript(u, cb) {
    var s = doc.createElement('script');
    s.src = u;
    s.async = false;
    s.onload = function () { cb(true); };
    s.onerror = function () { cb(false); };
    doc.head.appendChild(s);
  }
  function loadLib(i) {
    if (window.HanziWriter) { wrap(); return; }
    if (i >= LIB.length) { return; }
    addScript(LIB[i], function (okk) {
      if (okk && window.HanziWriter) { wrap(); } else { loadLib(i + 1); }
    });
  }

  var HZ = window.HZ;
  if (window.HanziWriter) {
    wrap();
  } else if (HZ && (doc.getElementById('hz-writer') || HZ.page === 'practice')) {
    loadLib(0);
  }
})();

(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lang() { return root.getAttribute('data-hzl') === 'id' ? 'id' : 'vi'; }

  /* ---------- 語詞寫字練習 ---------- */
  var TX = {
    vi: { start: function (c, i, n) { return 'Viết chữ ' + c + ' (' + i + '/' + n + ')'; }, ok: 'Đúng rồi!', bad: 'Chưa đúng, thử lại nhé.', done: 'Giỏi lắm! Bạn đã viết xong cả từ.', load: 'Đang tải nét bút…', err: 'Không tải được nét bút. Kiểm tra mạng rồi thử lại.', nolib: 'Chưa tải được công cụ viết. Kiểm tra mạng rồi tải lại trang.', anim: 'Xem nét bút', quiz: 'Tập viết', close: 'Đóng' },
    id: { start: function (c, i, n) { return 'Tulis huruf ' + c + ' (' + i + '/' + n + ')'; }, ok: 'Benar!', bad: 'Belum tepat, coba lagi.', done: 'Hebat! Kamu sudah menulis seluruh kata.', load: 'Memuat goresan…', err: 'Goresan tidak dapat dimuat. Periksa internet lalu coba lagi.', nolib: 'Alat menulis belum termuat. Periksa internet lalu muat ulang halaman.', anim: 'Lihat goresan', quiz: 'Latihan menulis', close: 'Tutup' }
  };
  function tx(k) { return TX[lang()][k]; }

  var panel, stage, msgEl, wEl, pEl, mEl, sayEl, lastFocus = null;
  var writers = [], boxes = [], chars = [], failed = [], run = 0;

  function build() {
    if (panel) { return; }
    panel = doc.createElement('div');
    panel.className = 'hz-wp';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Tập viết · Latihan menulis');
    panel.innerHTML =
      '<div class="hz-wp__card" tabindex="-1">' +
      '<button type="button" class="hz-wp__x" data-wp-close aria-label="Đóng · Tutup">✕</button>' +
      '<p class="hz-wp__t"><span class="hz-wp__w"></span><span class="hz-wp__p"></span><button type="button" class="hz-say" data-say="" aria-label="Nghe · Dengar">🔊</button></p>' +
      '<p class="hz-wp__m"></p>' +
      '<div class="hz-wp__stage"></div>' +
      '<p class="hz-wp__msg" role="status" aria-live="polite"></p>' +
      '<div class="hz-wp__acts">' +
      '<button type="button" class="hz-btn" data-wp-anim>▶ <span class="hz-vi" lang="vi">Xem nét bút</span><span class="hz-id" lang="id">Lihat goresan</span></button>' +
      '<button type="button" class="hz-btn hz-btn--main" data-wp-quiz>✍ <span class="hz-vi" lang="vi">Tập viết</span><span class="hz-id" lang="id">Latihan menulis</span></button>' +
      '</div></div>';
    (doc.getElementById('content') || doc.body).appendChild(panel);
    stage = panel.querySelector('.hz-wp__stage');
    msgEl = panel.querySelector('.hz-wp__msg');
    wEl = panel.querySelector('.hz-wp__w');
    pEl = panel.querySelector('.hz-wp__p');
    mEl = panel.querySelector('.hz-wp__m');
    sayEl = panel.querySelector('.hz-say');
    panel.addEventListener('click', function (e) {
      var t = e.target;
      if (t === panel || (t.closest && t.closest('[data-wp-close]'))) { close(); return; }
      if (t.closest && t.closest('[data-wp-anim]')) { animate(); return; }
      if (t.closest && t.closest('[data-wp-quiz]')) { quiz(); }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel && !panel.hidden) { close(); }
    });
  }

  function setMsg(text) { if (msgEl) { msgEl.textContent = text || ''; } }
  function stopAll() {
    run++;
    writers.forEach(function (w) { try { w.cancelQuiz(); } catch (e) {} });
  }
  function mark(i) {
    boxes.forEach(function (b, k) { b.classList.toggle('is-cur', k === i); });
  }

  function open(btn) {
    build();
    var li = btn.closest('li');
    var word = btn.getAttribute('data-w') || '';
    stopAll();
    lastFocus = btn;
    stage.innerHTML = '';
    writers = []; boxes = []; chars = []; failed = [];
    wEl.textContent = word;
    pEl.textContent = li && li.querySelector('.hz-w__p') ? li.querySelector('.hz-w__p').textContent : '';
    mEl.innerHTML = li && li.querySelector('.hz-w__v') ? li.querySelector('.hz-w__v').innerHTML : '';
    sayEl.setAttribute('data-say', word);
    panel.hidden = false;
    root.classList.add('hz-wp-lock');
    var cardEl = panel.querySelector('.hz-wp__card');
    if (cardEl) { cardEl.focus(); }

    var list = Array.prototype.filter.call(word, function (ch) { return /[㐀-鿿]/.test(ch); });
    if (!window.HanziWriter) { setMsg(tx('nolib')); return; }
    var size = list.length === 1 ? 200 : 140;
    setMsg(tx('load'));
    list.forEach(function (ch, i) {
      var box = doc.createElement('div');
      box.className = 'hz-wp__box';
      var holder = doc.createElement('div');
      box.appendChild(holder);
      stage.appendChild(box);
      boxes.push(box); chars.push(ch); failed.push(false);
      var w = window.HanziWriter.create(holder, ch, {
        width: size, height: size, padding: 8, showOutline: true,
        strokeColor: '#3f2e22', outlineColor: '#e0d3bf', radicalColor: '#b5532f',
        highlightColor: '#5f6f32', strokeAnimationSpeed: 1, delayBetweenStrokes: 250, showHintAfterMisses: 2,
        onLoadCharDataSuccess: function () { if (msgEl.textContent === tx('load')) { setMsg(''); } },
        onLoadCharDataError: function () { failed[i] = true; box.classList.add('is-err'); setMsg(tx('err')); }
      });
      writers.push(w);
    });
    setTimeout(function () { if (!panel.hidden) { animate(); } }, 500);
  }

  function close() {
    stopAll();
    if (panel) { panel.hidden = true; }
    root.classList.remove('hz-wp-lock');
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  function animate() {
    stopAll();
    var my = run;
    setMsg('');
    (function go(i) {
      if (my !== run || i >= writers.length) { if (my === run) { mark(-1); } return; }
      if (failed[i]) { go(i + 1); return; }
      mark(i);
      writers[i].animateCharacter({ onComplete: function () { setTimeout(function () { go(i + 1); }, 250); } });
    })(0);
  }

  function quiz() {
    stopAll();
    var my = run;
    writers.forEach(function (w, i) { if (!failed[i]) { try { w.hideCharacter({ duration: 0 }); w.showOutline(); } catch (e) {} } });
    (function go(i) {
      if (my !== run) { return; }
      while (i < writers.length && failed[i]) { i++; }
      if (i >= writers.length) { mark(-1); setMsg(tx('done')); return; }
      mark(i);
      setMsg(tx('start')(chars[i], i + 1, chars.length));
      writers[i].quiz({
        onCorrectStroke: function () { if (my === run) { setMsg(tx('ok')); } },
        onMistake: function () { if (my === run) { setMsg(tx('bad')); } },
        onComplete: function () { if (my === run) { go(i + 1); } }
      });
    })(0);
  }

  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hz-wbtn');
    if (!b) { return; }
    e.preventDefault();
    open(b);
  });

  /* ---------- 雙人對話：逐句朗讀、隱藏翻譯（朗讀不受「減少動態」影響） ---------- */
  var dgRun = 0, dgBtn = null, dgLi = null, dgVoice = null;
  function dgPick() {
    if (!window.speechSynthesis) { return; }
    var v = speechSynthesis.getVoices() || [];
    dgVoice = v.filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0] || v.filter(function (x) { return /^zh/i.test(x.lang); })[0] || null;
  }
  if (window.speechSynthesis) {
    dgPick();
    if (speechSynthesis.onvoiceschanged !== undefined) { speechSynthesis.onvoiceschanged = dgPick; }
  }
  function dgStop() {
    dgRun++;
    if (dgBtn) { dgBtn.setAttribute('aria-pressed', 'false'); dgBtn = null; }
    if (dgLi) { dgLi.classList.remove('is-say'); dgLi = null; }
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
  }
  function dgPlay(btn) {
    var art = btn.closest('.hz-dg');
    if (!art) { return; }
    var was = (dgBtn === btn);
    dgStop();
    if (was) { return; }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      alert(lang() === 'id' ? 'Peramban ini tidak mendukung suara. Coba Chrome atau Safari.' : 'Trình duyệt này không hỗ trợ phát âm. Hãy thử Chrome hoặc Safari.');
      return;
    }
    var items = Array.prototype.slice.call(art.querySelectorAll('.hz-dgb'));
    var my = dgRun;
    dgBtn = btn;
    btn.setAttribute('aria-pressed', 'true');
    (function go(i) {
      if (my !== dgRun) { return; }
      if (i >= items.length) { dgStop(); return; }
      var li = items[i];
      var sb = li.querySelector('.hz-say');
      var text = sb ? sb.getAttribute('data-say') : '';
      if (dgLi) { dgLi.classList.remove('is-say'); }
      dgLi = li;
      li.classList.add('is-say');
      if (!text) { go(i + 1); return; }
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-TW';
      u.rate = 0.8;
      u.pitch = li.classList.contains('hz-dgb--b') ? 1.25 : 0.9;
      if (dgVoice) { u.voice = dgVoice; }
      var fin = false;
      function nx() { if (fin || my !== dgRun) { return; } fin = true; setTimeout(function () { go(i + 1); }, 350); }
      u.onend = nx;
      u.onerror = nx;
      speechSynthesis.speak(u);
    })(0);
  }
  doc.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) { return; }
    var pb = t.closest('[data-dg-play]');
    if (pb) { e.preventDefault(); dgPlay(pb); return; }
    var tb = t.closest('[data-dg-tr]');
    if (tb) {
      e.preventDefault();
      var art = tb.closest('.hz-dg');
      if (art) {
        var hide = !art.classList.contains('is-hide-tr');
        art.classList.toggle('is-hide-tr', hide);
        tb.setAttribute('aria-pressed', hide ? 'true' : 'false');
      }
      return;
    }
    if (t.closest('.hz-say') && dgBtn) { dgStop(); }
  }, true);

  /* ---------- 名詞圖示與例句：偶而動一下（尊重「減少動態」設定） ---------- */
  if (reduce || !('IntersectionObserver' in window)) { return; }

  /* 例句與對話泡泡：進入畫面時一行一行浮現（像對話一句一句說），只播一次 */
  var exs = doc.querySelectorAll('.hz-ex,.hz-dgb');
  if (exs.length) {
    var ioIn = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('hz-in'); ioIn.unobserve(en.target); }
      });
    }, { threshold: 0.3 });
    Array.prototype.forEach.call(exs, function (el) { el.classList.add('hz-pre'); ioIn.observe(el); });
  }

  /* 偶發：每隔約 6–12 秒，從「目前該畫面上」隨機選一個圖示、例句或對話人物動一下 */
  var vis = [];
  var ioVis = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var i = vis.indexOf(en.target);
      if (en.isIntersecting && i < 0) { vis.push(en.target); }
      if (!en.isIntersecting && i >= 0) { vis.splice(i, 1); }
    });
  }, { threshold: 0.6 });
  Array.prototype.forEach.call(doc.querySelectorAll('.hz-w__i,.hz-pic__e,.hz-card__i,.hz-ex,.hz-dgb__e,.hz-dgb__bub'), function (el) { ioVis.observe(el); });

  function tick() {
    if (!doc.hidden && vis.length && !(panel && !panel.hidden) && !dgBtn) {
      var el = vis[Math.floor(Math.random() * vis.length)];
      el.classList.add('hz-pop');
      setTimeout(function () { el.classList.remove('hz-pop'); }, 1400);
    }
    setTimeout(tick, 6000 + Math.random() * 6000);
  }
  setTimeout(tick, 3500);
})();