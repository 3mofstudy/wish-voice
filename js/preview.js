// 預覽整體祈禱文
(function () {
  var STORAGE_KEY = "yizhi_order";
  function $(id) {
    return document.getElementById(id);
  }

  // 把文字轉成 HTML，並把〔日期〕等標記加底色
  function render(text, cls) {
    var html = escapeHtml(text)
      .replace(/〔[^〕]*〕/g, function (m) {
        return '<span class="tag">' + m + "</span>";
      })
      .replace(/O{2,}|(^|[\s，])O(?=[\s，])/g, function (m) {
        return '<span class="tag">' + m + "</span>";
      });
    return cls ? '<span class="' + cls + '">' + html + "</span>" : html;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var order = null;
    try {
      order = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    } catch (e) {
      order = null;
    }
    var q = order && calculateQuote(order);
    if (!q || !order.wish) {
      $("no-order").style.display = "block";
      return;
    }
    $("preview-view").style.display = "block";

    $("p-faith").textContent = q.faith.label;
    $("p-period").textContent = q.period.label + "（" + q.period.desc + "）";
    $("p-video").textContent = q.video.label;
    $("p-video-fee").textContent = formatMoney(q.video.fee);
    $("p-burn").textContent = q.burnIncluded
      ? window.SITE_CONFIG.templePrayer.includedBurnLabel
      : q.burn
        ? "加購焚燒祈禱文"
        : "不加購（碎紙銷毀）";
    $("p-location").textContent = q.location;
    $("p-temple").textContent = q.templePrayer ? "+" + formatMoney(q.templeFee) : "不加購";
    $("p-method").textContent = q.ritualMethod;
    $("p-char-count").textContent = q.charCount + " 字";
    $("p-text-fee").textContent = formatMoney(q.textFee);

    var parts = [];
    if ((order.opening || "").trim()) parts.push(render(order.opening.trim(), "tpl"));
    parts.push(render(order.wish));
    if ((order.closing || "").trim()) parts.push(render(order.closing.trim(), "tpl"));
    $("ooo-warn").classList.toggle("show", /OOO/.test(buildPrayer(order)));
    $("prayer").innerHTML = parts.join("\n\n");

    $("agree").checked = !!order.agreed;
    // 訂單編號後段用不可預測的亂數，避免別人猜到編號去亂填付款回報。
    function randomDigits(n) {
      var out = "";
      var buf = new Uint32Array(n);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
      for (var i = 0; i < n; i++) out += (buf[i] ? buf[i] : Math.floor(Math.random() * 1e9)) % 10;
      return out;
    }
    function makeOrderNo() {
      var d = new Date(),
        pad = function (n) {
          return String(n).padStart(2, "0");
        };
      return (
        "YZ" +
        d.getFullYear() +
        pad(d.getMonth() + 1) +
        pad(d.getDate()) +
        pad(d.getHours()) +
        pad(d.getMinutes()) +
        randomDigits(6)
      );
    }

    var btn = $("go-pay");
    btn.addEventListener("click", function () {
      if (!$("agree").checked) {
        $("err-agree").classList.add("show");
        return;
      }
      order.agreed = true;
      if (!order.orderNo) order.orderNo = makeOrderNo();
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
      trackThen("prayer_confirmed", { plan: order.period, value: q.total, currency: "TWD" }, function () {
        window.location.href = "result.html";
      });
    });
    $("agree").addEventListener("change", function () {
      $("err-agree").classList.toggle("show", !$("agree").checked);
    });
  });
})();
