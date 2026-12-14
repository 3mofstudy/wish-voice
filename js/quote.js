// 填寫祈福文（問卷）
(function () {
  var C = window.SITE_CONFIG;
  var STORAGE_KEY = "yizhi_order";

  function $(id) {
    return document.getElementById(id);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = $("quote-form");
    var max = C.wishMaxLength;
    var wish = $("wish"),
      counter = $("char-count");
    var lastFaith = null;

    function tpl(faith, part) {
      return (C.templates[faith] && C.templates[faith][part]) || "";
    }

    function fullPrayer(faith, text) {
      return buildPrayer({ opening: tpl(faith, "opening"), wish: text, closing: tpl(faith, "closing") });
    }

    // 只移除仍與目前信仰範本相同的開頭與結尾，用來檢查是否寫了心願。
    function wishContent() {
      var text = wish.value.trim(),
        faith = selected("faith");
      var opening = tpl(faith, "opening"),
        closing = tpl(faith, "closing");
      if (opening && text.startsWith(opening)) text = text.slice(opening.length).trim();
      if (closing && text.endsWith(closing)) text = text.slice(0, -closing.length).trim();
      return text;
    }

    // 信仰下拉選單，初次填寫預設無特定信仰；尚在建置中的信仰顯示但無法點選。
    function faithEnabled(k) {
      return !!(C.faiths[k] && !C.faiths[k].disabled);
    }
    // 可選的信仰在前，尚在建置中的排到最下面（字較小、斜體）。
    var faithKeys = Object.keys(C.faiths);
    $("faith").innerHTML = faithKeys
      .filter(faithEnabled)
      .concat(
        faithKeys.filter(function (k) {
          return !faithEnabled(k);
        }),
      )
      .map(function (k) {
        var off = !faithEnabled(k);
        return (
          '<option value="' +
          k +
          '"' +
          (off ? ' class="faith-off" disabled' : "") +
          ">" +
          escapeHtml(C.faiths[k].label + (off ? C.faithDisabledNote || "" : "")) +
          "</option>"
        );
      })
      .join("");
    var firstFaith = Object.keys(C.faiths).filter(faithEnabled)[0];
    $("faith").value = faithEnabled(C.defaultFaith) ? C.defaultFaith : firstFaith;

    // 可選擇的廟宇（config.js 的 templePrayer.temples）
    if (C.templePrayer && C.templePrayer.temples) {
      $("temple-choose-label").textContent = C.templePrayer.chooseLabel || "選擇祈福廟宇";
      $("temple-options").innerHTML = C.templePrayer.temples
        .map(function (t, i) {
          return (
            '<label class="option"><input type="radio" name="templeKey" value="' +
            escapeHtml(t.key) +
            '"' +
            (i === 0 ? " checked" : "") +
            ' /><span><span class="opt-title">' +
            escapeHtml(t.name) +
            '</span><br /><span class="opt-desc">' +
            escapeHtml(t.desc || "") +
            "</span></span></label>"
          );
        })
        .join("");
    }

    function updateTempleOption() {
      var T = C.templePrayer;
      $("temple-fieldset").hidden = !T || !T.enabled;
      var allowed = !!(T && T.enabled && selected("faith") === T.faith);
      $("temple-prayer").disabled = !allowed;
      if (!allowed) $("temple-prayer").checked = false;
      var includedBurn = !!(allowed && $("temple-prayer").checked && T.includesBurn);
      $("burn-options").hidden = includedBurn;
      $("temple-burn-note").hidden = !includedBurn;
      form.querySelectorAll('input[name="burn"]').forEach(function (input) {
        input.disabled = includedBurn;
        if (includedBurn) input.checked = input.value === "no";
      });
      $("temple-burn-note").textContent = T ? T.includedBurnNote : "";
      $("temple-choice").hidden = !(allowed && $("temple-prayer").checked);
      if (T) {
        $("temple-option-title").textContent = "到實體廟宇代為朗讀";
        $("temple-option-price").textContent = "+" + formatMoney(T.price);
        $("temple-note").textContent = T.note;
      }
    }

    // 期間選項
    $("period-options").innerHTML = Object.keys(C.periods)
      .map(function (k, i) {
        var p = C.periods[k];
        return (
          '<label class="option"><input type="radio" name="period" value="' +
          k +
          '"' +
          (i === 0 ? " checked" : "") +
          ">" +
          '<span class="opt-title">' +
          escapeHtml(p.label) +
          "</span>" +
          '<span class="opt-desc">' +
          escapeHtml(p.desc) +
          "</span>" +
          '<span class="opt-desc">' +
          formatMoney(p.price) +
          "</span></label>"
        );
      })
      .join("");

    // 選擇範本後，在同一個欄位顯示完整祈福文，可復原整份文字。
    var undoText = null;
    $("wish-examples").innerHTML = (C.wishExamples || [])
      .map(function (ex, i) {
        return '<button type="button" class="chip" data-i="' + i + '">' + escapeHtml(ex.label) + "</button>";
      })
      .join("");
    $("wish-examples").addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      var ex = C.wishExamples[+btn.getAttribute("data-i")];
      undoText = wish.value;
      var faith = selected("faith");
      wish.value = fullPrayer(faith, ex.text);
      lastFaith = faith;
      updateCount();
      $("err-wish").classList.remove("show");
      $("tpl-status").innerHTML =
        "已帶入「" +
        escapeHtml(ex.label) +
        "」範本，請把 OOO 改成當事人資料。" +
        (undoText.trim() ? ' <a href="#" id="undo-tpl">復原原本內容</a>' : "");
      wish.focus();
    });
    $("tpl-status").addEventListener("click", function (e) {
      if (e.target.id !== "undo-tpl") return;
      e.preventDefault();
      if (undoText !== null) {
        wish.value = undoText;
        updateCount();
      }
      $("tpl-status").textContent = "";
    });

    function selected(name) {
      var select = form.querySelector('select[name="' + name + '"]');
      if (select) return select.value;
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : null;
    }

    // 計算整份文字，超限時提醒，不截斷客人已編輯的內容。
    function updateCount() {
      var text = calculatePrayerText(wish.value);
      var n = text.charCount;
      counter.textContent = n + " / " + max + " 字";
      counter.classList.toggle("near", n >= max * 0.9 && n <= max);
      counter.classList.toggle("over", n > max);
      $("text-fee").textContent = text.overLimit
        ? "超過字數上限，請刪減內容後再繼續。"
        : C.textPricing.label + "：" + formatMoney(text.fee);
    }
    wish.addEventListener("input", updateCount);

    // 焚燒祈禱文價格依期間顯示
    function updateBurnPrice() {
      var period = selected("period") || "single";
      $("burn-price").textContent = "（+" + formatMoney(C.burnAddon[period] || 0) + "）";
    }

    function updateVideoOptions() {
      var period = selected("period"),
        plan = C.video.plans[period];
      $("video-included-label").textContent = plan.includedLabel;
      $("video-addon-title").textContent = C.video.addonLabel;
      $("video-addon-label").textContent = plan.addonLabel;
      $("video-addon-price").textContent = "（+" + formatMoney(plan.addonPrice) + "）";
      var video = calculateVideo({ period: period, videoAddon: selected("videoAddon") === "full" });
      $("video-summary").textContent = "本次選擇：" + video.label + "；錄影加購費 " + formatMoney(video.fee);
    }

    // 切換信仰只更新未修改的開頭與結尾；正文及客人自行修改的文字保留。
    function applyTemplates(newFaith) {
      var text = wish.value.trim();
      if (!lastFaith || !text) {
        text = fullPrayer(newFaith, text);
      } else {
        var opening = tpl(lastFaith, "opening"),
          closing = tpl(lastFaith, "closing");
        if (opening && text.startsWith(opening)) {
          text = tpl(newFaith, "opening") + text.slice(opening.length);
        }
        if (closing && text.endsWith(closing)) {
          text = text.slice(0, -closing.length) + tpl(newFaith, "closing");
        }
      }
      wish.value = text;
      lastFaith = newFaith;
      undoText = null;
      $("tpl-status").textContent = "";
      updateCount();
    }

    // 填了就把該欄的錯誤提示收起來
    function clearError(e) {
      var fs = e.target.closest("fieldset");
      if (fs)
        fs.querySelectorAll(".error.show").forEach(function (el) {
          el.classList.remove("show");
        });
    }
    form.addEventListener("input", clearError);
    form.addEventListener("change", clearError);

    form.addEventListener("change", function (e) {
      if (e.target.name === "period") {
        updateBurnPrice();
        form.querySelector('input[name="videoAddon"][value="included"]').checked = true;
        updateVideoOptions();
      }
      if (e.target.name === "videoAddon") updateVideoOptions();
      if (e.target.name === "templePrayer") updateTempleOption();
      if (e.target.name === "faith") {
        $("err-faith").classList.remove("show");
        applyTemplates(e.target.value);
        updateTempleOption();
      }
    });

    // 從預覽頁返回修改時，帶回先前填的內容
    try {
      var saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        if (C.faiths[saved.faith]) {
          // 草稿若是已停用的信仰，維持預設信仰，下面會把開頭結尾換成目前信仰。
          if (faithEnabled(saved.faith)) $("faith").value = saved.faith;
          lastFaith = saved.faith;
        }
        var p = form.querySelector('input[name="period"][value="' + saved.period + '"]');
        if (p) p.checked = true;
        form.querySelector(
          'input[name="videoAddon"][value="' + (saved.videoAddon === true ? "full" : "included") + '"]',
        ).checked = true;
        var b = form.querySelector('input[name="burn"][value="' + (saved.burn ? "yes" : "no") + '"]');
        if (b) b.checked = true;
        $("temple-prayer").checked = saved.templePrayer === true;
        var tk = form.querySelector('input[name="templeKey"][value="' + saved.templeKey + '"]');
        if (tk) tk.checked = true;
        // 相容舊版的三段式草稿；新版完整文字不會重複加上開頭與結尾。
        wish.value = buildPrayer(saved);
      }
    } catch (e) {
      /* 忽略 */
    }

    if (!lastFaith || lastFaith !== selected("faith")) applyTemplates(selected("faith"));
    updateTempleOption();
    updateBurnPrice();
    updateVideoOptions();
    updateCount();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      function check(cond, errId) {
        $(errId).classList.toggle("show", !cond);
        if (!cond) ok = false;
      }
      check(faithEnabled(selected("faith")), "err-faith");
      check(!!selected("period"), "err-period");
      var withinLimit = !calculatePrayerText(wish.value).overLimit;
      $("err-wish").textContent = withinLimit ? "請填寫祈願內容。" : "完整祈福文請勿超過 " + max + " 字。";
      check(wishContent() !== "" && withinLimit, "err-wish");
      if (!ok) {
        var first = form.querySelector(".error.show");
        if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      var prev = null;
      try {
        prev = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      } catch (e2) {
        prev = null;
      }
      var order = {
        faith: selected("faith"),
        period: selected("period"),
        videoAddon: selected("videoAddon") === "full",
        burn: selected("burn") === "yes",
        templePrayer: !$("temple-prayer").disabled && $("temple-prayer").checked,
        templeKey: selected("templeKey") || "",
        email: (prev && prev.email) || "",
        lineId: (prev && prev.lineId) || "",
        // wish 儲存完整祈福文，保留既有訂單格式與 buildPrayer 的相容性。
        opening: "",
        wish: wish.value.trim(),
        closing: "",
        createdAt: (prev && prev.createdAt) || new Date().toISOString(),
      };
      // 用 sessionStorage 傳到下一頁（不放網址，避免心願內容出現在網址或瀏覽紀錄）
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
      trackThen("wish_written", { plan: order.period, faith: order.faith }, function () {
        window.location.href = "preview.html";
      });
    });
  });
})();
