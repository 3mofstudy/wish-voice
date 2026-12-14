// 報價計算（只讀 config.js，不要在這裡寫死價格）
// 信仰不影響基本方案價格；實體廟宇祈禱已含焚燒祈禱文，不重複收取焚燒加購費。
(function () {
  var C = window.SITE_CONFIG;

  // 依 key 找實體祈禱的廟宇；找不到（例如舊草稿沒有 templeKey）就用第一間。
  window.findTemple = function (key) {
    var list = (C.templePrayer && C.templePrayer.temples) || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return list[0] || null;
  };

  window.calculateVideo = function (order) {
    var plan = C.video.plans[order.period];
    if (!plan) return null;
    var addon = order.videoAddon === true;
    return {
      addon: addon,
      count: addon ? plan.fullCount : plan.includedCount,
      fee: addon ? plan.addonPrice : 0,
      label: addon ? plan.addonLabel : plan.includedLabel,
    };
  };

  window.calculatePrayerText = function (text) {
    var n = countChars(String(text || "").trim());
    var P = C.textPricing;
    var blocks = Math.ceil(Math.max(0, n - P.includedChars) / P.blockChars);
    return { charCount: n, extraBlocks: blocks, fee: blocks * P.blockPrice, overLimit: n > C.wishMaxLength };
  };

  window.calculateQuote = function (order) {
    var period = C.periods[order.period];
    var faith = C.faiths[order.faith];
    if (!period || !faith || faith.disabled) return null;
    var text = calculatePrayerText(buildPrayer(order));
    if (text.overLimit) return null;
    var video = calculateVideo(order);
    var lines = [{ label: period.label + "（" + period.desc + "）", amount: period.price }];
    var T = C.templePrayer;
    var templePrayer = !!(T && T.enabled && order.faith === T.faith && order.templePrayer === true);
    var burnIncluded = !!(templePrayer && T.includesBurn);
    var burnAddon = !!order.burn && !burnIncluded;
    if (burnAddon) lines.push({ label: "加購焚燒祈禱文", amount: C.burnAddon[order.period] || 0 });
    var temple = templePrayer ? window.findTemple(order.templeKey) : null;
    var templeFee = templePrayer ? T.price : 0;
    if (templePrayer)
      lines.push({
        label: T.label + "（" + temple.name + (burnIncluded ? "，" + T.includedBurnLabel : "") + "）",
        amount: templeFee,
      });
    if (video.addon) lines.push({ label: C.video.addonLabel + "（" + video.label + "）", amount: video.fee });
    if (text.fee)
      lines.push({ label: C.textPricing.label + "（" + text.charCount + " 字）", amount: text.fee });
    var total = lines.reduce(function (s, l) {
      return s + l.amount;
    }, 0);
    return {
      lines: lines,
      total: total,
      burn: burnIncluded || burnAddon,
      burnIncluded: burnIncluded,
      faith: faith,
      period: period,
      video: video,
      templePrayer: templePrayer,
      templeFee: templeFee,
      templeKey: temple ? temple.key : "",
      charCount: text.charCount,
      textFee: text.fee,
      location: templePrayer ? temple.name : C.ritual.homeLocation,
      ritualMethod: templePrayer ? T.method : C.ritual.methods[order.faith],
    };
  };
})();
