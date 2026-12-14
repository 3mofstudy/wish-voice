// 報價與付款頁
(function () {
  var C = window.SITE_CONFIG;
  var STORAGE_KEY = "yizhi_order";

  function $(id) {
    return document.getElementById(id);
  }

  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = "已複製";
      setTimeout(function () {
        btn.textContent = old;
      }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {
        /* 忽略 */
      }
      document.body.removeChild(ta);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var order = null;
    try {
      order = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    } catch (e) {
      order = null;
    }
    var q = order && calculateQuote(order);
    if (!q) {
      $("no-order").style.display = "block";
      return;
    }
    if (!order.agreed) {
      window.location.replace("preview.html");
      return;
    }

    $("order-view").style.display = "block";
    $("order-no").textContent = order.orderNo;
    // GA：進入報價付款頁（尚未送單才記，重新整理已送出的訂單不重複記）
    if (!order.submitted) track("begin_checkout", { currency: "TWD", value: q.total, plan: order.period });

    // 報價明細
    $("quote-lines").innerHTML =
      q.lines
        .map(function (l) {
          return "<tr><td>" + escapeHtml(l.label) + "</td><td>" + formatMoney(l.amount) + "</td></tr>";
        })
        .join("") +
      '<tr class="total"><td>總計</td><td>' +
      formatMoney(q.total) +
      "</td></tr>";

    var burnText = q.burnIncluded
      ? C.templePrayer.includedBurnLabel
      : q.burn
        ? "加購焚燒祈禱文"
        : "不加購（碎紙銷毀）";
    $("o-faith").textContent = q.faith.label;
    $("o-period").textContent = q.period.label + "（" + q.period.desc + "）";
    $("o-video").textContent = q.video.label;
    $("o-burn").textContent = burnText;
    $("o-location").textContent = q.location;
    $("o-temple").textContent = q.templePrayer ? "+" + formatMoney(q.templeFee) : "不加購";
    $("o-method").textContent = q.ritualMethod;
    $("o-char-count").textContent = q.charCount + " 字";
    $("email").value = order.email || "";
    $("line-id").value = order.lineId || "";
    var prayer = buildPrayer(order);
    $("o-wish").textContent = prayer;
    $("pay-total").textContent = formatMoney(q.total);

    // 付款方式
    var P = C.payment,
      cards = [],
      methodOptions = [];
    if (P.bank && P.bank.enabled) {
      methodOptions.push({ key: "bank", label: "銀行轉帳" });
      cards.push(
        '<div class="card" data-pay-method="bank" hidden><h3 style="margin-top:0">銀行轉帳</h3><dl class="kv">' +
          "<dt>銀行</dt><dd>" +
          escapeHtml(P.bank.bankName) +
          "（" +
          escapeHtml(P.bank.bankCode) +
          "）</dd>" +
          (P.bank.branch ? "<dt>分行</dt><dd>" + escapeHtml(P.bank.branch) + "</dd>" : "") +
          '<dt>帳號</dt><dd><span id="acct">' +
          escapeHtml(P.bank.accountNumber) +
          "</span>" +
          '<button type="button" class="btn btn-outline copy-btn" id="copy-acct">複製</button></dd>' +
          (P.bank.accountName ? "<dt>戶名</dt><dd>" + escapeHtml(P.bank.accountName) + "</dd>" : "") +
          "<dt>金額</dt><dd>" +
          formatMoney(q.total) +
          "</dd>" +
          "</dl>" +
          (P.bank.qrImage
            ? '<a href="' +
              escapeHtml(P.bank.qrImage) +
              '" target="_blank" rel="noopener" aria-label="查看銀行轉帳 QR 碼大圖">' +
              '<img class="qr bank-qr" src="' +
              escapeHtml(P.bank.qrImage) +
              '" alt="' +
              escapeHtml(P.bank.bankName) +
              '轉帳 QR 碼" loading="lazy"></a>' +
              (P.bank.qrNote ? '<p class="hint center">' + escapeHtml(P.bank.qrNote) + "</p>" : "")
            : "") +
          "</div>",
      );
    }
    if (P.jkoPay && P.jkoPay.enabled) {
      methodOptions.push({ key: "jkoPay", label: P.jkoPay.label });
      cards.push(
        '<div class="card" data-pay-method="jkoPay" hidden><h3 style="margin-top:0">' +
          escapeHtml(P.jkoPay.label) +
          '</h3><dl class="kv"><dt>街口代碼</dt><dd>' +
          escapeHtml(P.jkoPay.code) +
          '</dd><dt>街口帳號</dt><dd><span id="jko-acct">' +
          escapeHtml(P.jkoPay.accountNumber) +
          '</span><button type="button" class="btn btn-outline copy-btn" id="copy-jko-acct">複製</button></dd>' +
          "<dt>金額</dt><dd>" +
          formatMoney(q.total) +
          '</dd></dl><a href="' +
          escapeHtml(P.jkoPay.qrImage) +
          '" target="_blank" rel="noopener" aria-label="查看街口好友轉帳 QR 碼大圖">' +
          '<img class="qr transfer-qr" src="' +
          escapeHtml(P.jkoPay.qrImage) +
          '" alt="街口好友轉帳 QR 碼" loading="lazy"></a>' +
          '<p class="hint center">' +
          escapeHtml(P.jkoPay.note) +
          "</p></div>",
      );
    }
    var key =
      order.period +
      "_" +
      (q.burn ? "burn" : "noburn") +
      (q.templePrayer ? "_temple" : "") +
      (q.textFee ? "_text" + q.textFee : "") +
      (q.video.addon ? "_video" + q.video.fee : "");
    var ecpay = P.ecpayLinks && P.ecpayLinks[key];
    if (ecpay) {
      methodOptions.push({ key: "ecpay", label: "線上刷卡／超商付款" });
      cards.push(
        '<div class="card center" data-pay-method="ecpay" hidden><h3 style="margin-top:0">線上刷卡／超商付款</h3>' +
          '<p><a class="btn" href="' +
          escapeHtml(ecpay) +
          '" target="_blank" rel="noopener">前往綠界付款</a></p></div>',
      );
    }
    $("pay-methods").innerHTML = cards.join("");

    // 付款方式下拉選單：選了哪一種才顯示該付款方式的內容。
    var paySelect = $("pay-method-select");
    paySelect.innerHTML = methodOptions
        .map(function (m) {
          return '<option value="' + m.key + '">' + escapeHtml(m.label) + "</option>";
        })
        .join("");
    function showPayMethod(key) {
      var cardsEls = $("pay-methods").querySelectorAll("[data-pay-method]");
      for (var i = 0; i < cardsEls.length; i++) {
        cardsEls[i].hidden = cardsEls[i].getAttribute("data-pay-method") !== key;
      }
    }
    if (order.payMethod && methodOptions.some(function (m) { return m.key === order.payMethod; })) {
      paySelect.value = order.payMethod;
    } else if (methodOptions.some(function (m) { return m.key === "bank"; })) {
      paySelect.value = "bank"; // 預設銀行轉帳
    }
    showPayMethod(paySelect.value);
    paySelect.addEventListener("change", function () {
      showPayMethod(paySelect.value);
      order.payMethod = paySelect.value;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    });

    var acctBtn = $("copy-acct");
    if (acctBtn)
      acctBtn.addEventListener("click", function () {
        copyText(P.bank.accountNumber.replace(/[^0-9]/g, "") || P.bank.accountNumber, acctBtn);
      });
    var jkoAcctBtn = $("copy-jko-acct");
    if (jkoAcctBtn)
      jkoAcctBtn.addEventListener("click", function () {
        copyText(P.jkoPay.accountNumber, jkoAcctBtn);
      });

    // 聯絡方式到付款前才填寫；已送出的舊訂單保留原資料。
    var contactForm = $("payment-confirm");
    var emailInput = $("email");
    var lineInput = $("line-id");
    var confirming = false;
    function validEmail(value) {
      return value.length <= 100 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value);
    }
    function saveContact() {
      order.email = emailInput.value.trim();
      order.lineId = lineInput.value.trim();
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    }
    [emailInput, lineInput].forEach(function (input) {
      input.readOnly = !!order.submitted;
      input.addEventListener("input", function () {
        if (order.submitted || confirming) return;
        $("err-email").classList.remove("show");
        $("confirm-err").classList.remove("show");
        saveContact();
      });
    });
    function updateSubmitStatus() {
      var st = $("submit-status");
      st.hidden = !order.submitted;
      if (order.submitted) {
        st.innerHTML =
          "訂單已送出。確認收到款項後，我們會寄確認信到 <strong>" + escapeHtml(order.email) + "</strong>。";
      }
    }
    updateSubmitStatus();

    // 按「確定」後才顯示付款方式，並在背景由 Apps Script 寄付款提醒信（不開啟客人的郵件軟體）。
    var confirmBtn = $("confirm-pay-btn");
    function reminderStatus(message, failed) {
      var status = $("reminder-status");
      status.hidden = false;
      status.textContent = message;
      status.classList.toggle("is-error", !!failed);
    }
    function focusPaymentReport() {
      requestAnimationFrame(function () {
        var heading = $("payment-method-heading");
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ behavior: "instant", block: "start" });
      });
    }
    function showPayment() {
      $("line-note").textContent = order.lineId ? "，也會同步用 LINE 通知你" : "";
      $("report-link").href = "report.html?order=" + encodeURIComponent(order.orderNo);
      $("payment-confirm").hidden = true;
      // 送出後：右欄依序為訂單編號與金額（最上）、付款回報（中間）、訂單已送出提示語（最下）；訂單內容與免責聲明不再顯示。
      $("report-intro").appendChild($("order-no-line"));
      $("report-body").insertBefore($("quote-card"), $("paid-box"));
      // 「訂單已送出」提示框不再顯示，Email 改寫進付款回報說明。
      $("submit-status").hidden = true;
      $("paid-email").textContent = order.email ? "（" + order.email + "）" : "";
      $("order-details").hidden = true;
      $("disclaimer-block").hidden = true;
      $("payment-section").hidden = false;
      focusPaymentReport();
    }
    function sendReminder() {
      if (order.paymentReminderSent) {
        reminderStatus("付款資訊已寄到你的 Email，若沒收到，請查看垃圾郵件匣。", false);
        return;
      }
      if (!C.orderEndpoint || !order.submitted) {
        return;
      }
      reminderStatus("正在把付款資訊寄到你的 Email…", false);
      fetch(C.orderEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "paymentReminder",
          orderNo: order.orderNo,
          email: order.email,
          reportBaseUrl: new URL("report.html", window.location.href).href,
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (!res.ok) {
            var err = new Error(res.error || "寄送失敗");
            // 後端限制（例如同一信箱今天已收滿付款提醒）會帶 code 與給客人看的中文說明。
            if (res.code && res.error) err.userMessage = res.error;
            throw err;
          }
          order.paymentReminderSent = true;
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
          reminderStatus("付款資訊已寄到你的 Email，若沒收到，請查看垃圾郵件匣。", false);
        })
        .catch(function (err) {
          reminderStatus(
            (err && err.userMessage) || "付款資訊信暫時沒有寄出，請直接依下方方式付款；有問題可到「聯繫我們」詢問。",
            true,
          );
        });
    }
    if ((order.paymentConfirmed || order.paidReported) && validEmail(order.email || "")) showPayment();
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (confirming) return;
      if (!order.submitted) saveContact();
      var emailOK = validEmail(order.email || "");
      $("err-email").classList.toggle("show", !emailOK);
      if (!emailOK) {
        emailInput.focus();
        return;
      }
      $("confirm-err").classList.remove("show");
      confirming = true;
      confirmBtn.disabled = true;
      emailInput.readOnly = true;
      lineInput.readOnly = true;

      function confirmed() {
        order.paymentConfirmed = true;
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
        updateSubmitStatus();
        showPayment();
        if (!order.paidReported) sendReminder();
      }
      if (order.submitted || !C.orderEndpoint) {
        confirmed();
        return;
      }
      confirmBtn.textContent = "訂單送出中…";
      var payload = {
        action: "order",
        website: $("website").value,
        orderNo: order.orderNo,
        email: order.email,
        lineId: order.lineId || "",
        faith: q.faith.label,
        period: q.period.label,
        burn: q.burnIncluded ? C.templePrayer.includedBurnLabel : q.burn ? "加購焚燒祈禱文" : "不加購",
        templePrayer: q.templePrayer,
        templeFee: q.templeFee,
        ritualLocation: q.location,
        ritualMethod: q.ritualMethod,
        prayerCharCount: q.charCount,
        prayerTextFee: q.textFee,
        videoLabel: q.video.label,
        videoCount: q.video.count,
        videoFee: q.video.fee,
        total: q.total,
        // 後端用這些選項依價目表重新計算金額，前端的 total 只用來比對
        periodKey: order.period,
        faithKey: order.faith,
        burnAddon: !!order.burn,
        videoAddon: order.videoAddon === true,
        prayer: buildPrayer(order),
        disclaimer: C.disclaimer,
      };
      fetch(C.orderEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (!res.ok) {
            var err = new Error(res.error || "送出失敗");
            // 後端防濫用規則（待付款筆數上限、今日額滿、無法受理）會帶 code 與給客人看的中文說明。
            if (res.code && res.error) err.userMessage = res.error;
            throw err;
          }
          order.submitted = true;
          order.total = q.total;
          // GA 主要轉換：訂單成功送出（只送訂單編號、方案、金額，不送 Email 與祈福文）
          track("generate_lead", {
            currency: "TWD",
            value: q.total,
            transaction_id: order.orderNo,
            plan: order.period,
            faith: order.faith,
          });
          confirmed();
        })
        .catch(function (err) {
          confirming = false;
          confirmBtn.disabled = false;
          confirmBtn.textContent = "確定";
          emailInput.readOnly = false;
          lineInput.readOnly = false;
          $("confirm-err").textContent =
            (err && err.userMessage) || "訂單未送出，請稍後再試，或透過「聯繫我們」詢問。";
          $("confirm-err").classList.add("show");
        });
    });

    // 付款回報改在獨立的 report.html（付款提醒信內附連結，自動帶入訂單編號）。
    if (order.paidReported) {
      $("paid-box").innerHTML =
        "<p><strong>謝謝你！</strong>付款回報已送出。我們確認收到款項後，會在二天內開始為你祈福，第三天會寄信到 " +
        escapeHtml(order.email) +
        " 通知你。</p>";
    }
  });
})();
