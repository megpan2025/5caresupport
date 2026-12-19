(function () {
  "use strict";

  // 部署 Cloudflare Worker 後，若前端與 Worker 不同網域，請將此網址改為您的 Worker 網址（例如 https://5care-ltc-news.<subdomain>.workers.dev/api/news）
  var API_URL = window.FIVE_CARE_NEWS_API || "https://5care-ltc-news.5caresupport.workers.dev/api/news";

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate();
  }

  function renderCard(item) {
    var dateStr = formatDate(item.pubDate);
    return (
      '<article class="fn-card" style="--c:#b5532f">' +
        '<div class="fn-card__hd">' +
          '<span class="fn-tag">' + esc(item.category || "長照新知") + '</span>' +
          (dateStr ? '<span class="fn-tag" style="background:#fff;border:1px solid #e3d6c2">' + esc(dateStr) + '</span>' : "") +
        '</div>' +
        '<h3 class="fn-card__t">' + esc(item.title) + '</h3>' +
        '<p style="margin:0;color:#4a3728;font-size:18px;line-height:1.65">' + esc(item.summary) + '</p>' +
        '<div style="margin-top:auto;padding-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<span style="font-size:16px;color:#7a6250">出處：' + esc(item.source || "新聞媒體") + '</span>' +
          '<a class="fw-go" href="' + esc(item.link) + '" target="_blank" rel="noopener noreferrer" style="font-size:17px;min-height:40px;padding:4px 16px">閱讀原文 →</a>' +
        '</div>' +
      '</article>'
    );
  }

  function fetchNews(params) {
    var qs = new URLSearchParams(params || {}).toString();
    var url = API_URL + (qs ? (API_URL.indexOf("?") === -1 ? "?" : "&") + qs : "");
    return fetch(url, { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function initNewsPage() {
    var box = document.getElementById("fc-daily-news-list");
    if (!box) return;
    var updatedEl = document.getElementById("fc-daily-news-updated");

    fetchNews({ limit: 9 })
      .then(function (data) {
        var list = (data && data.articles) || [];
        if (updatedEl && data.updatedAt) {
          updatedEl.textContent = "最後更新：" + formatDate(data.updatedAt);
        }
        if (!list.length) {
          box.innerHTML = '<p class="fwx-note" style="grid-column:1/-1">目前尚未匯入最新長照新聞，排程執行後將自動顯示於此。</p>';
          return;
        }
        box.innerHTML = list.map(renderCard).join("");
      })
      .catch(function () {
        box.innerHTML = '<p class="fwx-note" style="grid-column:1/-1">暫時無法載入每日長照新聞（請確認 Cloudflare Worker API 已部署並設定）。</p>';
      });
  }

  function initLtcSearchPage() {
    var root = document.querySelector(".fc-ln");
    if (!root) return;

    var form = root.querySelector(".fc-ln__form");
    var input = document.getElementById("fc-ln-q");
    var select = document.getElementById("fc-ln-d");
    var heading = root.querySelector(".fc-ln__h");
    var msgEl = root.querySelector(".fc-ln__msg");
    var resultsEl = document.getElementById("fc-ln-results");

    if (!resultsEl) {
      resultsEl = document.createElement("div");
      resultsEl.id = "fc-ln-results";
      resultsEl.className = "fn-grid";
      resultsEl.style.margin = "16px 0 24px";
      if (msgEl && msgEl.parentNode) {
        msgEl.parentNode.insertBefore(resultsEl, msgEl.nextSibling);
      } else if (heading && heading.parentNode) {
        heading.parentNode.insertBefore(resultsEl, heading.nextSibling);
      }
    }

    function runSearch(q, d) {
      if (msgEl) {
        msgEl.style.display = "block";
        msgEl.textContent = "正在載入長照新聞…";
      }
      resultsEl.innerHTML = "";
      if (heading) {
        heading.textContent = q ? "「" + q + "」的長照新聞" : "這一週的長照新聞";
      }

      fetchNews({ q: q || "", d: d || "7", limit: 24 })
        .then(function (data) {
          var list = (data && data.articles) || [];
          if (!list.length) {
            if (msgEl) msgEl.textContent = "目前這個關鍵字與時間範圍內沒有符合的新聞，建議改用其他關鍵字或放寬天數。";
            return;
          }
          if (msgEl) msgEl.style.display = "none";
          resultsEl.innerHTML = list.map(renderCard).join("");
        })
        .catch(function () {
          if (msgEl) msgEl.textContent = "目前連不上新聞來源，請稍後再試一次。";
        });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        runSearch(input ? input.value.trim() : "", select ? select.value : "7");
      });
    }

    var chips = root.querySelectorAll(".fc-ln__chips a");
    chips.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        try {
          var u = new URL(a.href, window.location.origin);
          var q = u.searchParams.get("ln_q") || "";
          var d = u.searchParams.get("ln_d") || "7";
          if (input) input.value = q;
          if (select) select.value = d;
          runSearch(q, d);
        } catch (err) {
          runSearch("", "7");
        }
      });
    });

    var initParams = new URLSearchParams(window.location.search);
    var initQ = initParams.get("ln_q") || "";
    var initD = initParams.get("ln_d") || "7";
    if (input && initQ) input.value = initQ;
    if (select && initD) select.value = initD;
    runSearch(initQ, initD);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNewsPage();
    initLtcSearchPage();
  });
})();
