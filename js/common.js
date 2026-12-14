// 共用：頁首導覽、頁尾、免責聲明、金額格式
(function () {
  var C = window.SITE_CONFIG;

  // Google 代碼（GA4 gtag.js）：只在 config.js analytics.hosts 的正式網域載入。
  // 不得把祈福文、Email、LINE ID 等個資送進 GA，只送方案、金額、訂單編號。
  (function () {
    var A = C.analytics;
    if (!A || !A.tagId || (A.hosts || []).indexOf(location.hostname) === -1) return;
    // 本機不追蹤：網址加 ?ga_off=1 後，這個瀏覽器之後都不送 GA；?ga_off=0 恢復。用來排除站長自己的瀏覽。
    try {
      var off = new URLSearchParams(location.search).get("ga_off");
      if (off === "1") localStorage.setItem("wv_ga_off", "1");
      else if (off === "0") localStorage.removeItem("wv_ga_off");
      if (localStorage.getItem("wv_ga_off") === "1") return;
    } catch (e) {}
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", A.tagId);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(A.tagId);
    document.head.appendChild(s);
  })();

  // 送出 GA 事件；未載入 Google 代碼（本機、tagId 空白、被擋廣告擋掉）時不做任何事。
  window.track = function (name, params) {
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
  };
  // 送出事件後再換頁：等 GA 回應，最多約 1 秒，避免換頁太快事件沒送出。
  window.trackThen = function (name, params, next) {
    if (typeof window.gtag !== "function") return next();
    var called = false;
    function go() {
      if (called) return;
      called = true;
      next();
    }
    var p = Object.assign({}, params || {}, { event_callback: go, event_timeout: 800 });
    window.gtag("event", name, p);
    setTimeout(go, 1000);
  };

  window.formatMoney = function (n) {
    return C.currency + " " + Number(n).toLocaleString("zh-TW");
  };

  // 以「字」計算長度（中文、英文、emoji 都算 1 個字）
  window.countChars = function (s) {
    return Array.from(s || "").length;
  };

  // 組合整體祈禱文：開頭＋祈願內容＋結尾
  window.buildPrayer = function (order) {
    return [order.opening, order.wish, order.closing]
      .map(function (t) {
        return String(t || "").trim();
      })
      .filter(function (x) {
        return x;
      })
      .join("\n\n");
  };

  window.escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  function lineLinkHtml() {
    if (C.line.addFriendUrl) {
      return (
        '<a class="line-add-friend" href="' +
        escapeHtml(C.line.addFriendUrl) +
        '" target="_blank" rel="noopener" aria-label="加入' +
        escapeHtml(C.siteName) +
        ' LINE 官方帳號">' +
        (C.line.addFriendButtonImage
          ? '<img src="' + escapeHtml(C.line.addFriendButtonImage) + '" alt="加入好友" height="36">'
          : "加入 LINE 官方帳號") +
        "</a>"
      );
    }
    return '<span class="muted">LINE 官方帳號：' + escapeHtml(C.line.officialId) + "</span>";
  }
  window.lineLinkHtml = lineLinkHtml;

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page");

    var header = document.getElementById("site-header");
    if (header) {
      var links = [
        ["index", "index.html", "首頁"],
        ["quote", "quote.html", "填寫祈福文"],
        ["temples", "temples.html", "寺廟介紹"],
        ["faq", "faq.html", "常見問題"],
        ["contact", "contact.html", "聯繫我們"],
      ];
      header.innerHTML =
        '<a class="skip-link" href="#main-content">跳到主要內容</a>' +
        '<div class="header-inner"><a class="logo" href="index.html" aria-label="' +
        escapeHtml(C.siteName) +
        '首頁">' +
        '<img src="images/wish-mark.svg" alt="" width="39" height="39">' +
        escapeHtml(C.siteName) +
        "</a>" +
        '<nav class="nav" aria-label="主要導覽">' +
        links
          .map(function (l) {
            var activePage = page === "preview" || page === "result" ? "quote" : page;
            return (
              '<a href="' +
              l[1] +
              '"' +
              (l[0] === "quote" ? ' class="nav-cta"' : "") +
              (activePage === l[0] ? ' aria-current="page"' : "") +
              ">" +
              l[2] +
              "</a>"
            );
          })
          .join("") +
        "</nav></div>";
    }

    var footer = document.getElementById("site-footer");
    if (footer) {
      footer.innerHTML =
        '<div class="footer-inner"><p>© ' +
        new Date().getFullYear() +
        " " +
        escapeHtml(C.siteName) +
        "</p>" +
        '<nav class="footer-links" aria-label="頁尾導覽"><a href="faq.html">常見問題</a>' +
        '<a href="contact.html">聯繫我們</a></nav>' +
        "</div>";
    }

    // 介紹影片：config.js 的 introVideo 有 src 才顯示，點了才播放
    document.querySelectorAll("[data-intro-video]").forEach(function (el) {
      var iv = C.introVideo,
        v = el.querySelector("video");
      if (!iv || !iv.src || !v) return;
      v.src = iv.src;
      if (iv.poster) v.poster = iv.poster;
      el.hidden = false;
      var played = false;
      v.addEventListener("play", function () {
        if (played) return;
        played = true;
        track("intro_video_play");
      });
    });
    // 聯繫管道點擊（LINE 加好友、Email），不送出 Email 位址等個資。
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (/^mailto:/i.test(href)) track("contact_email", { page: page });
      else if (/lin\.ee|line\.me/i.test(href)) track("contact_line", { page: page });
    });
    document.querySelectorAll("[data-disclaimer]").forEach(function (el) {
      el.textContent = C.disclaimer;
    });
    document.querySelectorAll("[data-line-link]").forEach(function (el) {
      el.innerHTML = lineLinkHtml();
    });
    document.querySelectorAll("[data-temple-label]").forEach(function (el) {
      el.textContent = C.templePrayer.label;
    });
    document.querySelectorAll("[data-video-label]").forEach(function (el) {
      el.textContent = C.video.label;
    });
    document.querySelectorAll("[data-video-note]").forEach(function (el) {
      el.textContent = C.video.note;
    });
    document.querySelectorAll("[data-video-summary]").forEach(function (el) {
      el.textContent = Object.keys(C.periods)
        .map(function (key) {
          var p = C.video.plans[key];
          return (
            C.periods[key].label +
            "：" +
            p.includedLabel +
            "；加 " +
            formatMoney(p.addonPrice) +
            "，" +
            p.addonLabel +
            "。"
          );
        })
        .join("\n");
    });
    document.querySelectorAll("[data-ritual-home]").forEach(function (el) {
      el.textContent = C.ritual.homeSummary;
    });
    document.querySelectorAll("[data-ritual-methods]").forEach(function (el) {
      el.innerHTML = Object.keys(C.faiths)
        .map(function (key) {
          return (
            "<li><strong>" +
            escapeHtml(C.faiths[key].label + (C.faiths[key].disabled ? C.faithDisabledNote || "" : "")) +
            "</strong>：" +
            escapeHtml(C.ritual.methods[key]) +
            "</li>"
          );
        })
        .join("");
    });
    // 寺廟介紹頁：內容在 config.js 的 templeGuide
    document.querySelectorAll("[data-temple-guide]").forEach(function (el) {
      var G = C.templeGuide;
      if (!G) return;
      el.innerHTML = G.groups
        .map(function (g) {
          var head = '<h2 class="temple-group-title">' + escapeHtml(g.title) + "</h2>";
          if (g.comingSoon) {
            return (
              '<section class="temple-group">' + head +
              '<div class="card temple-soon"><span class="temple-badge soon">建置中</span><p>' +
              escapeHtml(g.note || "") + "</p></div></section>"
            );
          }
          return (
            '<section class="temple-group">' + head + '<div class="temple-list">' +
            g.temples
              .map(function (t) {
                return (
                  '<article class="card temple-card">' +
                  (t.image
                    ? '<figure class="temple-photo"><img src="' + escapeHtml(t.image) + '" alt="' +
                      escapeHtml(t.imageAlt || t.name) + '" loading="lazy" width="960" height="720">' +
                      (t.credit
                        ? '<figcaption><a href="' + escapeHtml(t.creditUrl || "#") +
                          '" target="_blank" rel="noopener">' + escapeHtml(t.credit) + "</a></figcaption>"
                        : "") +
                      "</figure>"
                    : "") +
                  (t.badge ? '<span class="temple-badge">' + escapeHtml(t.badge) + "</span>" : "") +
                  "<h3>" + escapeHtml(t.name) + "</h3>" +
                  '<dl class="temple-facts"><dt>主祀</dt><dd>' + escapeHtml(t.deity) +
                  "</dd><dt>地址</dt><dd>" + escapeHtml(t.address) + "</dd></dl>" +
                  t.paragraphs.map(function (p) { return "<p>" + escapeHtml(p) + "</p>"; }).join("") +
                  "</article>"
                );
              })
              .join("") +
            "</div></section>"
          );
        })
        .join("");
    });
    document.querySelectorAll("[data-temple-guide-intro]").forEach(function (el) {
      el.textContent = C.templeGuide ? C.templeGuide.intro : "";
    });
    document.querySelectorAll("[data-temple-guide-source]").forEach(function (el) {
      el.textContent = C.templeGuide ? C.templeGuide.sourceNote : "";
    });
    document.querySelectorAll("[data-temple-summary]").forEach(function (el) {
      var T = C.templePrayer;
      el.hidden = !T.enabled;
      var names = (T.temples || []).map(function (t) { return t.name; }).join("、");
      el.textContent = T.label + "：可選擇" + names + "（+" + formatMoney(T.price) + "）。" + T.note;
    });
    document.querySelectorAll("[data-text-pricing]").forEach(function (el) {
      var P = C.textPricing;
      el.textContent =
        "完整祈福文（含開頭、結尾）" +
        P.includedChars +
        " 字內含於方案；超過後每 " +
        P.blockChars +
        " 字加收 " +
        formatMoney(P.blockPrice) +
        "，不足 " +
        P.blockChars +
        " 字以一級計算，每筆訂單計收一次，最多 " +
        C.wishMaxLength +
        " 字。";
    });

    // 三個訂單頁共用步驟提示，不影響既有表單或送單功能。
    var steps = { quote: 0, preview: 1, result: 2 };
    var main = document.querySelector("main");
    if (main && Object.prototype.hasOwnProperty.call(steps, page)) {
      var progress = document.createElement("ol");
      progress.className = "progress-steps";
      progress.setAttribute("aria-label", "祈福文填寫進度");
      progress.innerHTML = ["填寫心願", "預覽確認", "報價付款"]
        .map(function (label, i) {
          return (
            "<li" +
            (steps[page] === i ? ' aria-current="step"' : "") +
            '><span aria-hidden="true">' +
            (i + 1) +
            "</span>" +
            label +
            "</li>"
          );
        })
        .join("");
      main.insertBefore(progress, main.firstChild);
    }
  });
})();
