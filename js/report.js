// 付款回報頁：從付款提醒信的連結打開（report.html?order=訂單編號），自動帶入訂單編號。
(function () {
  var C = window.SITE_CONFIG;
  var STORAGE_KEY = "yizhi_order";

  function $(id) {
    return document.getElementById(id);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var fromLink = (params.get("order") || "").trim().toUpperCase();
    var orderInput = $("order-no");
    var saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    } catch (e) {
      saved = null;
    }
    if (/^YZ\d{10,20}$/.test(fromLink)) {
      orderInput.value = fromLink;
      orderInput.readOnly = true;
      $("order-hint").textContent = "已自動帶入訂單編號。";
    } else if (saved && saved.orderNo) {
      orderInput.value = saved.orderNo;
    }

    var form = $("report-form");
    var btn = $("report-btn");
    var sending = false;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      var orderNo = orderInput.value.trim().toUpperCase();
      var last5 = $("last5").value.replace(/\D/g, "").slice(0, 5);
      var jkoPayPayer = $("jkopay-payer").value.trim();
      var orderOK = /^YZ\d{10,20}$/.test(orderNo);
      var payOK = !!(last5 || jkoPayPayer);
      $("err-order").classList.toggle("show", !orderOK);
      $("err-pay").classList.toggle("show", !payOK);
      $("report-err").classList.remove("show");
      if (!orderOK) return orderInput.focus();
      if (!payOK) return $("last5").focus();
      if (!C.orderEndpoint) {
        $("report-err").textContent = "付款回報暫時無法送出，請透過「聯繫我們」提供付款資訊。";
        $("report-err").classList.add("show");
        return;
      }
      sending = true;
      btn.disabled = true;
      btn.textContent = "送出中…";
      fetch(C.orderEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "paid",
          website: $("website").value,
          orderNo: orderNo,
          last5: last5,
          jkoPayPayer: jkoPayPayer,
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (!res.ok) {
            var err = new Error("送出失敗");
            err.notFound = !!res.notFound;
            if (res.code && res.error) err.userMessage = res.error;
            throw err;
          }
          if (saved && saved.orderNo === orderNo) {
            saved.paidReported = true;
            saved.jkoPayPayer = jkoPayPayer;
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
          }
          // GA：客人回報已付款（同一分頁有訂單草稿時才帶得到金額）
          var params = { currency: "TWD", transaction_id: orderNo };
          if (saved && saved.orderNo === orderNo && saved.total) params.value = saved.total;
          track("purchase", params);
          form.hidden = true;
          $("report-done").hidden = false;
          window.scrollTo(0, 0);
        })
        .catch(function (err) {
          sending = false;
          btn.disabled = false;
          btn.textContent = "我已完成付款";
          $("report-err").textContent = err && err.userMessage
            ? err.userMessage
            : err && err.notFound
            ? "找不到這筆待付款訂單，可能已確認付款，或訂單編號有誤；請透過「聯繫我們」詢問。"
            : "付款回報未送出，請稍後再試，或透過「聯繫我們」提供付款資訊。";
          $("report-err").classList.add("show");
        });
    });
  });
})();
