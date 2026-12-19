(function () {
  'use strict';
  if (document.getElementById('fc-srch-root')) return;

  var css = '' +
    '#fc-srch-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;' +
    'min-width:44px;height:44px;padding:0 10px;border:1px solid #e5ded2;border-radius:12px;' +
    'background:#fff;color:#3f2e22;font-size:20px;cursor:pointer;text-decoration:none;' +
    'font-family:inherit;line-height:1}\n' +
    '#fc-srch-btn:hover{border-color:#2f6f4f}\n' +
    '#fc-srch-ov{position:fixed;inset:0;z-index:99999;background:rgba(30,24,18,.45);' +
    'display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px 16px}\n' +
    '#fc-srch-ov[hidden]{display:none}\n' +
    '#fc-srch-box{width:100%;max-width:640px;background:#fff;border-radius:18px;' +
    'box-shadow:0 18px 50px rgba(0,0,0,.25);overflow:hidden;font-family:inherit}\n' +
    '#fc-srch-inw{display:flex;align-items:center;gap:10px;padding:14px 16px;' +
    'border-bottom:1px solid #eee9e0}\n' +
    '#fc-srch-ic{font-size:20px}\n' +
    '#fc-srch-in{flex:1;border:0;outline:0;font-size:17px;padding:8px 0;color:#3f2e22;' +
    'background:transparent;font-family:inherit}\n' +
    '#fc-srch-x{border:0;background:none;font-size:20px;cursor:pointer;color:#8a7f70;' +
    'padding:6px;line-height:1}\n' +
    '#fc-srch-list{max-height:62vh;overflow-y:auto}\n' +
    '.fc-srch-it{display:block;padding:12px 16px;text-decoration:none;color:#3f2e22;' +
    'border-bottom:1px solid #f3efe8}\n' +
    '.fc-srch-it:hover,.fc-srch-it.is-sel{background:#f6f2ea}\n' +
    '.fc-srch-it b{display:block;font-size:16px}\n' +
    '.fc-srch-it i{display:block;font-style:normal;font-size:13px;color:#6d6152;' +
    'margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n' +
    '.fc-srch-it em{font-style:normal;font-size:12px;color:#2f6f4f;display:block;' +
    'margin-top:2px}\n' +
    '#fc-srch-st{padding:14px 16px;font-size:14px;color:#6d6152}\n';

  var INDEX = null, loading = null;

  function loadIndex() {
    if (INDEX) return Promise.resolve(INDEX);
    if (!loading) {
      loading = fetch('/search-index.json').then(function (r) { return r.json(); })
        .then(function (d) { INDEX = d || []; return INDEX; })
        .catch(function () { INDEX = []; return INDEX; });
    }
    return loading;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s\-_·・,，。.!！?？:：;；、()（）「」『』【】\[\]{}"'’‘]/g, '');
  }

  function snippet(text, q) {
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) i = 0;
    var s = Math.max(0, i - 30), e = Math.min(text.length, i + q.length + 60);
    return (s > 0 ? '…' : '') + text.slice(s, e) + (e < text.length ? '…' : '');
  }

  function search(q) {
    var nq = norm(q);
    if (!nq) return [];
    var terms = nq.split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < INDEX.length; i++) {
      var p = INDEX[i];
      var hay = norm(p.t + ' ' + p.d + ' ' + p.h + ' ' + p.x);
      var ok = true, score = 0;
      for (var j = 0; j < terms.length; j++) {
        var t = terms[j];
        if (hay.indexOf(t) < 0) { ok = false; break; }
        if (norm(p.t).indexOf(t) >= 0) score += 5;
        else if ((p.h && norm(p.h).indexOf(t) >= 0)) score += 3;
        else score += 1;
      }
      if (ok) { p._s = score; out.push(p); }
    }
    out.sort(function (a, b) { return b._s - a._s; });
    return out.slice(0, 30);
  }

  function buildOverlay() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var ov = document.createElement('div');
    ov.id = 'fc-srch-ov';
    ov.hidden = true;
    ov.innerHTML =
      '<div id="fc-srch-box" role="dialog" aria-modal="true" aria-label="站內搜尋">' +
      '<div id="fc-srch-inw">' +
      '<span id="fc-srch-ic">🔍</span>' +
      '<input id="fc-srch-in" type="search" placeholder="搜尋文章、單字、服務…" aria-label="搜尋關鍵字" autocomplete="off">' +
      '<button id="fc-srch-x" type="button" aria-label="關閉">✕</button>' +
      '</div>' +
      '<div id="fc-srch-st">輸入關鍵字開始搜尋</div>' +
      '<div id="fc-srch-list"></div>' +
      '</div>';
    document.body.appendChild(ov);

    var inp = ov.querySelector('#fc-srch-in');
    var list = ov.querySelector('#fc-srch-list');
    var stt = ov.querySelector('#fc-srch-st');
    var sel = -1, results = [];

    function close() { ov.hidden = true; document.body.style.overflow = ''; }
    function open() {
      ov.hidden = false;
      document.body.style.overflow = 'hidden';
      inp.focus();
      loadIndex().then(function () {
        if (inp.value.trim()) run();
      });
    }
    function paint() {
      if (!results.length) {
        list.innerHTML = '';
        stt.textContent = inp.value.trim() ? '找不到相關頁面，換個關鍵字試試' : '輸入關鍵字開始搜尋';
        stt.hidden = false;
        return;
      }
      stt.hidden = true;
      var h = '';
      for (var i = 0; i < results.length; i++) {
        var p = results[i];
        h += '<a class="fc-srch-it' + (i === sel ? ' is-sel' : '') + '" href="' + esc(p.u) + '">' +
          '<b>' + esc(p.t) + '</b>' +
          (p.x ? '<i>' + esc(snippet(p.x, inp.value.trim())) + '</i>' : '') +
          (p.u.indexOf('/learn-chinese/hanzi/') === 0 ? '<em>識字課程</em>' : '') +
          '</a>';
      }
      list.innerHTML = h;
    }
    function run() {
      var q = inp.value.trim();
      if (!q) { results = []; paint(); return; }
      loadIndex().then(function () {
        results = search(q);
        sel = -1;
        paint();
      });
    }
    inp.addEventListener('input', run);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, results.length - 1); paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); paint(); }
      else if (e.key === 'Enter' && sel >= 0 && results[sel]) { location.href = results[sel].u; }
      else if (e.key === 'Escape') { close(); }
    });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('#fc-srch-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open(); }
      else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
      else if (e.key === 'Escape' && !ov.hidden) { close(); }
    });
    ov._open = open;
    return ov;
  }

  function addButton() {
    var host = document.querySelector('.fc-head__act');
    if (!host || document.getElementById('fc-srch-btn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'fc-srch-btn';
    b.setAttribute('aria-label', '站內搜尋');
    b.title = '站內搜尋（Ctrl+K）';
    b.textContent = '🔍';
    b.addEventListener('click', function () {
      var ov = document.getElementById('fc-srch-ov');
      if (ov && ov._open) ov._open(); else if (ov) ov.hidden = false;
    });
    host.insertBefore(b, host.firstChild);
  }

  var ov = null;
  function init() {
    ov = buildOverlay();
    addButton();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
