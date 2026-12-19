/* 聽對話選答案：播放雙人對話（Web Speech API），再選理解題答案；答完揭曉逐句文字 */
(function () {
  'use strict';
  var D = window.HZL, doc = document, root = doc.getElementById('hz-listen');
  if (!D || !root || !D.d || !D.d.length) { return; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var synth = window.speechSynthesis;
  var can = !!(synth && window.SpeechSynthesisUtterance);
  var voice = null;
  var PER = 5;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function b(vi, id) { return '<span class="hz-vi" lang="vi">' + esc(vi) + '</span><span class="hz-id" lang="id">' + esc(id) + '</span>'; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function pick() {
    if (!can) { return; }
    var v = synth.getVoices() || [];
    voice = v.filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0] || v.filter(function (x) { return /^zh/i.test(x.lang); })[0] || null;
  }
  if (can) {
    pick();
    if (synth.onvoiceschanged !== undefined) { synth.onvoiceschanged = pick; }
  }

  var S = { f: 'all', set: [], di: 0, qi: 0, res: [], heard: false, locked: false, ord: [] };
  var run = 0, playBtn = null;

  function cur() { return S.set[S.di]; }

  /* ---------- 朗讀 ---------- */
  function setStatus(vi, id) {
    var el = root.querySelector('.hz-ls__st');
    if (el) { el.innerHTML = vi ? b(vi, id) : ''; }
  }
  function stop() {
    run++;
    if (playBtn) { playBtn.setAttribute('aria-pressed', 'false'); playBtn = null; }
    if (can) { try { synth.cancel(); } catch (e) {} }
  }
  function unlock() {
    S.heard = true;
    var w = root.querySelector('.hz-ls__wait');
    if (w) { w.parentNode.removeChild(w); }
    Array.prototype.forEach.call(root.querySelectorAll('.hz-ls__opt'), function (o) {
      if (!o.classList.contains('is-lock')) { o.removeAttribute('disabled'); }
    });
  }
  function play(btn, slow) {
    var d = cur();
    if (!d) { return; }
    var was = (playBtn === btn);
    stop();
    if (was) { setStatus('', ''); return; }
    if (!can) { return; }
    var my = run;
    playBtn = btn;
    btn.setAttribute('aria-pressed', 'true');
    unlock();
    setStatus('🔊 Đang phát…', '🔊 Sedang diputar…');
    (function go(i) {
      if (my !== run) { return; }
      if (i >= d.l.length) {
        stop();
        setStatus('Nghe xong. Bạn có thể nghe lại.', 'Selesai. Anda boleh mendengar lagi.');
        return;
      }
      var u = new SpeechSynthesisUtterance(d.l[i][0]);
      u.lang = 'zh-TW';
      u.rate = slow ? 0.6 : 0.8;
      u.pitch = (i % 2 === 1) ? 1.25 : 0.9;
      if (voice) { u.voice = voice; }
      var fin = false;
      function nx() { if (fin || my !== run) { return; } fin = true; setTimeout(function () { go(i + 1); }, slow ? 750 : 500); }
      u.onend = nx;
      u.onerror = nx;
      synth.speak(u);
    })(0);
  }

  /* ---------- 畫面 ---------- */
  function show(html, sel, scroll) {
    root.innerHTML = html;
    var f = sel ? root.querySelector(sel) : null;
    if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
    if (scroll) {
      var r = root.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) { root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    }
  }

  function viewSetup() {
    stop();
    var cnt = { all: D.d.length };
    D.d.forEach(function (d) { cnt[d.u] = (cnt[d.u] || 0) + 1; });
    function chip(k, label) {
      return '<button type="button" class="hz-ls__chip" data-ls-f="' + esc(k) + '" aria-pressed="' + (S.f === k ? 'true' : 'false') + '">' + label + '</button>';
    }
    var h = '<div class="hz-ls__setup"><p class="hz-ls__lab">' + b('Chọn bài muốn nghe', 'Pilih pelajaran yang ingin didengar') + '</p><div class="hz-ls__chips" role="group">';
    h += chip('all', '🎧 ' + b('Tất cả', 'Semua') + ' (' + cnt.all + ')');
    D.units.forEach(function (u) {
      if (cnt[u.u]) { h += chip(u.u, '<span aria-hidden="true">' + esc(u.e) + '</span> ' + b('Bài ' + u.n, 'Pelajaran ' + u.n) + ' (' + cnt[u.u] + ')'); }
    });
    h += '</div><p class="hz-ls__hint">' + b('Mỗi lượt tối đa ' + PER + ' đoạn, mỗi đoạn 2 câu hỏi. Bật âm thanh trước khi bắt đầu.', 'Setiap putaran maksimal ' + PER + ' percakapan, tiap percakapan 2 pertanyaan. Nyalakan suara sebelum mulai.') + '</p>';
    if (!can) {
      h += '<p class="hz-ls__warn" role="alert">' + b('Trình duyệt này không hỗ trợ phát âm. Bạn vẫn có thể làm bài bằng cách đọc văn bản hội thoại. Để nghe, hãy thử Chrome hoặc Safari.', 'Peramban ini tidak mendukung suara. Anda tetap bisa berlatih dengan membaca teks percakapan. Untuk mendengar, coba Chrome atau Safari.') + '</p>';
    }
    h += '<button type="button" class="hz-btn hz-btn--main hz-ls__go" data-ls-start>▶ ' + b('Bắt đầu', 'Mulai') + '</button></div>';
    show(h, null, false);
  }

  function start() {
    var pool = D.d.filter(function (d) { return S.f === 'all' || d.u === S.f; });
    S.set = shuffle(pool).slice(0, PER);
    S.di = 0; S.res = [];
    viewListen();
  }

  function transcript(d) {
    var h = '<ol class="hz-dg__l hz-ls__tr">';
    d.l.forEach(function (ln, i) {
      var who = D.sp[d.p[i % 2]];
      h += '<li class="hz-dgb hz-dgb--' + (i % 2 === 0 ? 'a' : 'b') + ' hz-dgb--' + esc(d.p[i % 2]) + '"><span class="hz-dgb__who"><span class="hz-dgb__e" aria-hidden="true">' + who[0] + '</span><small>' + esc(who[1]) + ' · ' + b(who[2], who[3]) + '</small></span>';
      h += '<div class="hz-dgb__bub"><p class="hz-dgb__zh" lang="zh-TW">' + esc(ln[0]) + ' <button type="button" class="hz-say" data-say="' + esc(ln[0]) + '" aria-label="Nghe · Dengar">🔊</button></p><p class="hz-dgb__py">' + esc(ln[1]) + '</p><p class="hz-dgb__tr">' + b(ln[2], ln[3]) + '</p></div></li>';
    });
    return h + '</ol>';
  }

  function dots() {
    var h = '<span class="hz-ls__dots" aria-hidden="true">';
    S.set.forEach(function (x, i) { h += '<i class="' + (i < S.di ? 'is-done' : (i === S.di ? 'is-cur' : '')) + '"></i>'; });
    return h + '</span>';
  }

  function viewListen() {
    stop();
    var d = cur();
    S.qi = 0; S.heard = !can; S.locked = false;
    var h = '<article class="hz-ls__card"><header class="hz-ls__h"><p class="hz-ls__prog">' + b('Đoạn ' + (S.di + 1) + '/' + S.set.length, 'Percakapan ' + (S.di + 1) + '/' + S.set.length) + '</p>' + dots() + '</header>';
    h += '<h2 class="hz-ls__t" tabindex="-1" data-ls-focus>🎧 ' + b('Nghe hội thoại', 'Dengarkan percakapan') + '</h2>';
    if (can) {
      h += '<div class="hz-ls__player"><button type="button" class="hz-btn hz-btn--main hz-ls__pb" data-ls-play="1" aria-pressed="false"><span class="hz-ls__on">▶ ' + b('Nghe', 'Dengar') + '</span><span class="hz-ls__off">■ ' + b('Dừng', 'Berhenti') + '</span></button>';
      h += '<button type="button" class="hz-btn hz-ls__pb" data-ls-play="slow" aria-pressed="false"><span class="hz-ls__on">🐢 ' + b('Nghe chậm', 'Dengar pelan') + '</span><span class="hz-ls__off">■ ' + b('Dừng', 'Berhenti') + '</span></button>';
      h += '<p class="hz-ls__st" role="status" aria-live="polite"></p></div>';
    } else {
      h += '<p class="hz-ls__warn">' + b('Chưa phát được âm thanh. Hãy đọc văn bản dưới đây rồi trả lời.', 'Suara belum dapat diputar. Bacalah teks di bawah lalu jawab.') + '</p>' + transcript(d);
    }
    h += '<div id="hz-ls-qa"></div></article>';
    show(h, '[data-ls-focus]', true);
    viewQ();
  }

  function qaBox() { return doc.getElementById('hz-ls-qa'); }

  function viewQ() {
    var d = cur(), q = d.q[S.qi], box = qaBox();
    if (!box) { return; }
    S.locked = false;
    S.ord = shuffle([0, 1, 2]);
    var h = '<div class="hz-ls__q"><p class="hz-ls__qn" tabindex="-1" data-ls-qfocus>' + b('Câu hỏi ' + (S.qi + 1) + '/2', 'Pertanyaan ' + (S.qi + 1) + '/2') + '</p>';
    h += '<p class="hz-ls__qz" lang="zh-TW">' + esc(q.q[0]) + '</p><p class="hz-ls__qt">' + b(q.q[1], q.q[2]) + '</p>';
    if (!S.heard) { h += '<p class="hz-ls__wait">' + b('Bấm ▶ Nghe trước, rồi mới chọn đáp án.', 'Tekan ▶ Dengar dulu, baru pilih jawaban.') + '</p>'; }
    h += '<div class="hz-ls__opts" role="group" aria-label="' + esc(q.q[0]) + '">';
    S.ord.forEach(function (k) {
      var o = q.o[k];
      h += '<button type="button" class="hz-ls__opt" data-ls-o="' + k + '"' + (S.heard ? '' : ' disabled') + '><span class="hz-ls__oz" lang="zh-TW">' + esc(o[0]) + '</span><span class="hz-ls__ot">' + b(o[1], o[2]) + '</span><span class="hz-ls__mk" aria-hidden="true"></span></button>';
    });
    h += '</div><div class="hz-ls__fb" role="status" aria-live="polite"></div><div class="hz-ls__nx"></div></div>';
    box.innerHTML = h;
  }

  function answer(btn) {
    if (S.locked || !S.heard) { return; }
    S.locked = true;
    var d = cur(), q = d.q[S.qi];
    var k = parseInt(btn.getAttribute('data-ls-o'), 10);
    var ok = (k === q.a);
    if (!S.res[S.di]) { S.res[S.di] = []; }
    S.res[S.di][S.qi] = ok;
    Array.prototype.forEach.call(root.querySelectorAll('.hz-ls__opt'), function (o) {
      var ki = parseInt(o.getAttribute('data-ls-o'), 10);
      o.classList.add('is-lock');
      o.setAttribute('aria-disabled', 'true');
      if (ki === q.a) { o.classList.add('is-ok'); o.querySelector('.hz-ls__mk').textContent = '✓'; }
      else if (o === btn) { o.classList.add('is-bad'); o.querySelector('.hz-ls__mk').textContent = '✗'; }
    });
    var fb = root.querySelector('.hz-ls__fb');
    var ans = q.o[q.a];
    fb.innerHTML = ok
      ? '<b class="hz-ls__good">✅ ' + b('Đúng rồi!', 'Benar!') + '</b>'
      : '<b class="hz-ls__miss">❌ ' + b('Chưa đúng.', 'Belum tepat.') + '</b> ' + b('Đáp án đúng: ', 'Jawaban yang benar: ') + '<span lang="zh-TW">' + esc(ans[0]) + '</span>';
    var last = (S.qi === d.q.length - 1);
    root.querySelector('.hz-ls__nx').innerHTML = '<button type="button" class="hz-btn hz-btn--main" data-ls-next>' + (last ? b('Xem văn bản hội thoại →', 'Lihat teks percakapan →') : b('Câu tiếp theo →', 'Pertanyaan berikutnya →')) + '</button>';
    var nb = root.querySelector('[data-ls-next]');
    if (nb) { nb.focus(); }
  }

  function next() {
    var d = cur();
    if (S.qi < d.q.length - 1) {
      S.qi++;
      viewQ();
      var f = root.querySelector('[data-ls-qfocus]');
      if (f) { f.focus({ preventScroll: true }); }
      return;
    }
    viewReveal();
  }

  function viewReveal() {
    var d = cur(), box = qaBox();
    if (!box) { return; }
    var r = S.res[S.di] || [];
    var got = (r[0] ? 1 : 0) + (r[1] ? 1 : 0);
    var lastD = (S.di >= S.set.length - 1);
    var h = '<div class="hz-ls__rv"><h3 class="hz-ls__rt" tabindex="-1" data-ls-rfocus>📖 ' + b('Văn bản hội thoại', 'Teks percakapan') + ' · ' + esc(d.t[0]) + ' <small>' + b(d.t[1], d.t[2]) + '</small></h3>';
    h += '<p class="hz-ls__sc">' + b('Đoạn này bạn đúng ' + got + '/2 câu.', 'Di percakapan ini Anda benar ' + got + '/2 pertanyaan.') + '</p>';
    h += transcript(d);
    h += '<div class="hz-ls__nx"><button type="button" class="hz-btn hz-btn--main" data-ls-' + (lastD ? 'result' : 'nextd') + '>' + (lastD ? b('Xem kết quả →', 'Lihat hasil →') : b('Đoạn tiếp theo →', 'Percakapan berikutnya →')) + '</button></div></div>';
    box.innerHTML = h;
    var f = root.querySelector('[data-ls-rfocus]');
    if (f) { f.focus({ preventScroll: true }); }
    box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function viewResult() {
    stop();
    var total = S.set.length * 2, sc = 0;
    S.res.forEach(function (r) { (r || []).forEach(function (x) { if (x) { sc++; } }); });
    var p = total ? sc / total : 0;
    var msg = p >= 0.9 ? ['Rất tốt! Bạn nghe hiểu gần hết.', 'Bagus sekali! Anda memahami hampir semuanya.']
      : (p >= 0.6 ? ['Khá tốt. Nghe thêm vài lần nữa sẽ chắc hơn.', 'Cukup baik. Dengarkan beberapa kali lagi agar lebih mantap.']
        : ['Không sao. Hãy nghe chậm, đọc văn bản rồi làm lại nhé.', 'Tidak apa-apa. Dengarkan pelan, baca teksnya, lalu coba lagi.']);
    var h = '<div class="hz-ls__card hz-ls__end"><h2 class="hz-ls__t" tabindex="-1" data-ls-focus>🏁 ' + b('Kết quả', 'Hasil') + '</h2>';
    h += '<p class="hz-ls__big"><b>' + sc + '</b> / ' + total + '</p><p class="hz-ls__msg">' + b(msg[0], msg[1]) + '</p><ul class="hz-ls__list">';
    S.set.forEach(function (d, i) {
      var r = S.res[i] || [];
      h += '<li><span class="hz-ls__lt">' + esc(d.t[0]) + ' <small>' + b(d.t[1], d.t[2]) + '</small></span><span class="hz-ls__lm" aria-label="' + ((r[0] ? 1 : 0) + (r[1] ? 1 : 0)) + '/2">' + (r[0] ? '✅' : '❌') + (r[1] ? '✅' : '❌') + '</span></li>';
    });
    h += '</ul><div class="hz-ls__acts"><button type="button" class="hz-btn hz-btn--main" data-ls-again>🔁 ' + b('Làm lượt mới', 'Putaran baru') + '</button><button type="button" class="hz-btn" data-ls-setup>📚 ' + b('Đổi bài', 'Ganti pelajaran') + '</button><a class="hz-btn" href="' + esc(D.urls.dialog) + '">💬 ' + b('Xem hội thoại', 'Lihat percakapan') + '</a><a class="hz-btn" href="' + esc(D.urls.practice) + '">✍ ' + b('Luyện từ vựng', 'Latihan kosakata') + '</a></div>';
    h += '<p class="hz-small">' + b('Đây chỉ là bài luyện tập, không phải đề thi TOCFL.', 'Ini hanya latihan, bukan soal ujian TOCFL.') + '</p></div>';
    show(h, '[data-ls-focus]', true);
  }

  /* ---------- 事件 ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) { return; }
    var x;
    if ((x = t.closest('[data-ls-f]'))) {
      S.f = x.getAttribute('data-ls-f');
      Array.prototype.forEach.call(root.querySelectorAll('[data-ls-f]'), function (c) { c.setAttribute('aria-pressed', c === x ? 'true' : 'false'); });
      return;
    }
    if (t.closest('[data-ls-start]') || t.closest('[data-ls-again]')) { start(); return; }
    if (t.closest('[data-ls-setup]')) { viewSetup(); return; }
    if ((x = t.closest('[data-ls-play]'))) { play(x, x.getAttribute('data-ls-play') === 'slow'); return; }
    if ((x = t.closest('[data-ls-o]'))) { answer(x); return; }
    if (t.closest('[data-ls-next]')) { next(); return; }
    if (t.closest('[data-ls-nextd]')) { S.di++; viewListen(); return; }
    if (t.closest('[data-ls-result]')) { viewResult(); }
  });

  /* 點逐句 🔊 時，先停掉整段播放，避免兩邊搶聲音 */
  doc.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.hz-say') && playBtn) { stop(); setStatus('', ''); }
  }, true);

  window.addEventListener('pagehide', stop);
  viewSetup();
})();