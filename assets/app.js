/* =========================================================
   Dear Moment — 앱 로직
   · 3가지 모드 / 사진(업로드·샘플) / 의상·표정 / 목소리(내 샘플·AI 프리셋)
     / 대사 글자 수 안내 / 15·30·60초 길이별 PayPal 1편 결제
   · 결제 완료 → 주문 기록(localStorage) → n8n Webhook(설정 시) → 데모 프리뷰
   · 사진·음성 원본은 브라우저 저장소에 남기지 않는다.
   ========================================================= */
(function (window, document) {
  "use strict";

  var I = window.I18N;
  var CFG = window.DEAR_MOMENT_CONFIG || {};
  var T = function (k, v) { return I.t(k, v); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = {
    mode: "mourn",
    photo: null,          /* { kind:"upload", name } | { kind:"preset", key:"a" } */
    photoSrc: "",
    outfit: "original",
    customOutfit: "",
    expr: "warm",
    voice: { tab: "ai", preset: "warmMale", file: null },
    script: "",
    len: "30",
    consent: false,
    orders: [],
    lastOrder: null,
    demoOpen: false,
    playing: false,
    capIndex: 0
  };

  function price(len) {
    var p = (CFG.prices || {})[String(len)];
    return p || "0.00";
  }
  function priceText(len) {
    var p = (CFG.priceText || {})[String(len)];
    return p || ("$" + price(len));
  }
  function recoChars(len) {
    var r = (CFG.recommendedChars || {})[String(len)];
    return r || 150;
  }
  function modeName(m) { return T("mode." + (m || state.mode) + ".name"); }
  function lengthLabel(len) {
    var l = String(len || state.len);
    return l + T("unit.sec") + " · " + T("len." + l + ".name");
  }
  function photoLabel() {
    if (!state.photo) return T("sum.photoNone");
    if (state.photo.kind === "preset") return T(state.photo.key === "a" ? "photo.presetA" : "photo.presetB");
    return T("sum.myPhoto");
  }
  function outfitLabel() {
    if (state.outfit === "custom") {
      var v = (state.customOutfit || "").trim();
      return v ? T("sum.custom", { v: v }) : T("outfit.custom");
    }
    return T("outfit." + state.outfit);
  }
  function voiceLabel() {
    if (state.voice.tab === "mine") return T("sum.myVoice");
    return T("voice." + state.voice.preset);
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 글자 수 ---------- */
  function charCount(s) {
    return String(s || "").replace(/\s/g, "").length;
  }

  function renderCounter() {
    var n = charCount(state.script);
    var reco = recoChars(state.len);
    var b = $("#count b");
    var sub = $("#count-reco");
    var fill = $("#script-fill");
    if (b) b.textContent = String(n);
    if (sub) sub.textContent = " / " + reco;
    var pct = Math.min(100, Math.round((n / reco) * 100));
    if (fill) {
      fill.style.width = pct + "%";
      fill.className = n === 0 ? "" : (n > reco * 1.15 ? "is-over" : (n < reco * 0.6 ? "is-under" : "is-good"));
    }
    var recoEl = $("#reco");
    if (recoEl) {
      if (n === 0) {
        recoEl.textContent = T("script.recommend", { n: reco });
        recoEl.className = "reco";
      } else if (n > reco * 1.15) {
        recoEl.textContent = T("script.over", { n: n - reco });
        recoEl.className = "reco is-over";
      } else if (n < reco * 0.6) {
        recoEl.textContent = T("script.under");
        recoEl.className = "reco is-under";
      } else {
        recoEl.textContent = T("script.recommend", { n: reco });
        recoEl.className = "reco is-good";
      }
    }
    renderCaptionsIfOpen();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  /* ---------- 요약 ---------- */
  function renderSummary() {
    $("#sum-mode").textContent = modeName();
    $("#sum-photo").textContent = photoLabel();
    $("#sum-outfit").textContent = outfitLabel();
    $("#sum-expr").textContent = T("expr." + state.expr);
    $("#sum-voice").textContent = voiceLabel();
    $("#sum-length").textContent = lengthLabel();
    $("#sum-price").textContent = priceText(state.len);
    var amt = $("#pp-amount");
    if (amt) amt.textContent = priceText(state.len);
  }

  function renderAll() {
    renderSummary();
    renderCounter();
    renderPhoto();
    renderReceipt();
    renderOrders();
    renderPlayerLabels();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  /* ---------- 모드 ---------- */
  function setMode(m) {
    state.mode = m;
    $$("#mode-grid .mode").forEach(function (b) {
      var on = b.getAttribute("data-mode") === m;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSummary();
  }

  /* ---------- 사진 ---------- */
  function renderPhoto() {
    var prev = $("#ph-preview");
    var empty = $("#ph-empty");
    var img = $("#photo-img");
    var name = $("#ph-name");
    var has = !!state.photoSrc;
    if (prev) prev.hidden = !has;
    if (empty) empty.hidden = has;
    if (img && has) img.src = state.photoSrc;
    if (name && state.photo) {
      name.textContent = state.photo.kind === "upload"
        ? (state.photo.name || T("sum.myPhoto"))
        : T(state.photo.key === "a" ? "photo.presetA" : "photo.presetB");
    }
    $$(".preset").forEach(function (b) {
      b.classList.toggle("is-on", !!(state.photo && state.photo.kind === "preset" && state.photo.key === b.getAttribute("data-preset")));
    });
    $("#photo-err").textContent = "";
    renderSummary();
  }

  function usePreset(key) {
    state.photo = { kind: "preset", key: key };
    state.photoSrc = "images/sample-" + key + ".jpg";
    renderPhoto();
    renderCaptionsIfOpen();
  }

  function readPhoto(file) {
    var err = $("#photo-err");
    err.textContent = "";
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) {
      err.textContent = T("photo.typeErr");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      err.textContent = T("photo.sizeErr");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || "");
      // 미리보기용으로만 쓰고, 900px 이하로 줄여 메모리를 아낀다 (저장하지 않음)
      var im = new Image();
      im.onload = function () {
        try {
          var max = 900;
          var w = im.naturalWidth || im.width;
          var h = im.naturalHeight || im.height;
          var scale = Math.min(1, max / Math.max(w, h));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(w * scale));
          c.height = Math.max(1, Math.round(h * scale));
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          state.photoSrc = c.toDataURL("image/jpeg", 0.9);
        } catch (e) {
          state.photoSrc = raw;
        }
        state.photo = { kind: "upload", name: file.name };
        renderPhoto();
        renderCaptionsIfOpen();
      };
      im.onerror = function () {
        state.photoSrc = raw;
        state.photo = { kind: "upload", name: file.name };
        renderPhoto();
      };
      im.src = raw;
    };
    reader.onerror = function () { err.textContent = T("photo.typeErr"); };
    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    state.photo = null;
    state.photoSrc = "";
    renderPhoto();
    renderCaptionsIfOpen();
  }

  /* ---------- 의상 · 표정 ---------- */
  function setOutfit(v) {
    state.outfit = v;
    $$("#outfit-chips .chip").forEach(function (b) {
      var on = b.getAttribute("data-outfit") === v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var wrap = $("#outfit-custom-wrap");
    if (wrap) wrap.hidden = v !== "custom";
    if (v === "custom") { try { $("#outfit-custom").focus(); } catch (e) {} }
    renderSummary();
  }
  function setExpr(v) {
    state.expr = v;
    $$("#expr-chips .chip").forEach(function (b) {
      var on = b.getAttribute("data-expr") === v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSummary();
  }

  /* ---------- 목소리 ---------- */
  function setVoiceTab(tab) {
    state.voice.tab = tab;
    $$(".seg-btn").forEach(function (b) {
      var on = b.getAttribute("data-voice-tab") === tab;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    $("#voice-pane-ai").hidden = tab !== "ai";
    $("#voice-pane-mine").hidden = tab !== "mine";
    renderSummary();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }
  function setVoicePreset(v) {
    state.voice.preset = v;
    state.voice.tab = "ai";
    $$("#voice-grid .voice").forEach(function (b) {
      var on = b.getAttribute("data-voice") === v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSummary();
  }
  function readVoice(file) {
    var err = $("#voice-err");
    err.textContent = "";
    if (!file) return;
    if (!/\.(mp3|wav|m4a)$/i.test(file.name) && !/^audio\/(mpeg|mp3|wav|x-wav|mp4|x-m4a|m4a)$/i.test(file.type)) {
      err.textContent = T("voice.typeErr");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      err.textContent = T("voice.sizeErr");
      return;
    }
    state.voice.file = { name: file.name, size: file.size };
    var el = $("#voice-name");
    el.hidden = false;
    el.textContent = file.name;
    renderSummary();
  }

  /* ---------- 길이 ---------- */
  function setLength(l) {
    state.len = String(l);
    $$("#len-grid .len").forEach(function (b) {
      var on = b.getAttribute("data-len") === state.len;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSummary();
    renderCounter();
    renderPlayerLabels();
  }

  /* ---------- 예시 대사 ---------- */
  function insertExample() {
    var pack = I.pack();
    var list = (pack.ex && pack.ex[state.mode]) || [];
    if (!list.length) return;
    var reco = recoChars(state.len);
    var out = "";
    for (var i = 0; i < list.length; i++) {
      var next = out ? out + " " + list[i] : list[i];
      if (charCount(next) > reco * 1.12) break;
      out = next;
      if (charCount(out) >= reco * 0.85) break;
    }
    state.script = out || list[0];
    var ta = $("#script");
    ta.value = state.script;
    $("#script-err").textContent = "";
    renderCounter();
    ta.focus();
  }

  /* ---------- 동의 게이트 ---------- */
  function renderGate() {
    var gate = $("#pp-gate");
    if (!gate) return;
    gate.classList.toggle("is-off", state.consent);
  }

  /* ---------- 결제 ---------- */
  var ppPromise = null;
  var ppBtn = null;

  function sdkUrl() {
    return "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(CFG.clientId || "") +
      "&currency=" + encodeURIComponent(CFG.currency || "USD") +
      "&intent=" + encodeURIComponent(CFG.intent || "capture") +
      "&components=buttons";
  }
  function loadPayPal() {
    if (window.paypal && window.paypal.Buttons) return Promise.resolve(window.paypal);
    if (ppPromise) return ppPromise;
    ppPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = sdkUrl();
      s.async = true;
      s.onload = function () {
        if (window.paypal && window.paypal.Buttons) resolve(window.paypal);
        else reject(new Error("paypal-unavailable"));
      };
      s.onerror = function () { reject(new Error("paypal-sdk-error")); };
      (document.head || document.documentElement).appendChild(s);
    });
    ppPromise.catch(function () { ppPromise = null; });
    return ppPromise;
  }

  function payNote(tone, msg) {
    var box = $("#pp-note");
    if (!box) return;
    if (!msg) { box.className = "pp-note"; box.innerHTML = ""; return; }
    box.className = "pp-note is-on" + (tone === "err" ? " is-err" : tone === "ok" ? " is-ok" : "");
    box.innerHTML = '<span aria-hidden="true">' + (tone === "err" ? "⚠️" : tone === "ok" ? "✅" : "ℹ️") + "</span><span>" + esc(msg) + "</span>";
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  function fieldError(sel, msg) {
    var el = $(sel);
    if (el) el.textContent = msg || "";
  }

  function validate() {
    fieldError("#photo-err"); fieldError("#script-err"); fieldError("#voice-err");
    var ok = true;
    var first = null;
    if (!state.photoSrc) {
      fieldError("#photo-err", T("photo.req"));
      first = first || $("#step-photo");
      ok = false;
    }
    if (state.voice.tab === "mine" && !state.voice.file) {
      fieldError("#voice-err", T("voice.req"));
      first = first || $("#step-voice");
      ok = false;
    }
    if (!charCount(state.script)) {
      fieldError("#script-err", T("script.req"));
      first = first || $("#step-script");
      ok = false;
    }
    if (!state.consent) {
      var w = $("#consent-wrap");
      if (w) { w.classList.add("is-shake"); setTimeout(function () { w.classList.remove("is-shake"); }, 700); }
      payNote("", T("consent.need"));
      first = first || $("#consent-wrap");
      ok = false;
    }
    if (first) { try { first.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { first.scrollIntoView(); } }
    return ok;
  }

  function captureIdOf(details) {
    try {
      var pu = details.purchase_units && details.purchase_units[0];
      var cap = pu && pu.payments && pu.payments.captures && pu.payments.captures[0];
      return (cap && cap.id) || "";
    } catch (e) { return ""; }
  }

  function mountPayPal() {
    var host = $("#pp-host");
    if (!host || !CFG.clientId) return;
    if (ppBtn) { try { ppBtn.close(); } catch (e) {} ppBtn = null; }
    host.innerHTML = '<div class="pp-loading">' + esc(T("pay.loading")) + "</div>";

    loadPayPal().then(function (paypal) {
      var live = $("#pp-host");
      if (!live) return;
      live.innerHTML = "";

      var btn;
      try {
        btn = paypal.Buttons({
          style: { layout: "vertical", shape: "pill", color: "gold", label: "paypal", height: 48, tagline: false },
          onClick: function (data, actions) {
            payNote("", "");
            if (!validate()) { try { return actions.reject(); } catch (e) { return false; } }
            return actions.resolve();
          },
          createOrder: function (data, actions) {
            var amount = price(state.len);
            return actions.order.create({
              intent: "CAPTURE",
              application_context: {
                brand_name: CFG.brandName || "ceptall",
                shipping_preference: "NO_SHIPPING",
                user_action: "PAY_NOW"
              },
              purchase_units: [{
                description: (CFG.itemDescPrefix || "Dear Moment AI video message") + " · " + state.len + "s",
                custom_id: ("DM" + state.len + "-" + Date.now().toString(36)).slice(0, 120),
                amount: { currency_code: CFG.currency || "USD", value: amount }
              }]
            });
          },
          onApprove: function (data, actions) {
            payNote("", T("pay.capturing"));
            return actions.order.capture().then(function (details) {
              var st = (details && details.status) || "";
              if (st !== "COMPLETED") {
                payNote("err", T("pay.notCompleted", { status: st || "-", id: (details && details.id) || data.orderID || "-" }));
                return;
              }
              var order = {
                provider: "paypal",
                orderId: (details && details.id) || data.orderID || "",
                captureId: captureIdOf(details),
                payerId: (details && details.payer && details.payer.payer_id) || "",
                status: "COMPLETED",
                amount: price(state.len),
                currency: CFG.currency || "USD",
                lengthSec: Number(state.len),
                mode: state.mode,
                at: new Date().toISOString(),
                webhook: "skip"
              };
              saveOrder(order);
              showReceipt(order);
              payNote("ok", T("pay.done"));
              sendWebhook(order, {
                outfit: state.outfit,
                outfitCustom: state.outfit === "custom" ? state.customOutfit : "",
                expression: state.expr,
                voice: state.voice.tab === "mine" ? "custom-sample" : state.voice.preset,
                script: state.script
              });
            }).catch(function () {
              payNote("err", T("pay.captureFail"));
            });
          },
          onCancel: function () { payNote("", T("pay.cancel")); },
          onError: function () { payNote("err", T("pay.error")); }
        });
      } catch (e) {
        payNote("err", T("pay.noRender"));
        return;
      }

      if (btn && typeof btn.isEligible === "function") {
        var ok = true;
        try { ok = btn.isEligible(); } catch (e) { ok = false; }
        if (!ok) { payNote("err", T("pay.noRender")); return; }
      }
      ppBtn = btn;
      var p = btn.render(live);
      if (p && typeof p.then === "function") {
        p.then(function () { payNote("", ""); }, function () {
          if (!live.querySelector("iframe")) payNote("err", T("pay.sdkFail"));
        });
      }
    }).catch(function () {
      var live = $("#pp-host");
      if (live) live.innerHTML = '<div class="pp-note is-on is-err"><span aria-hidden="true">⚠️</span><span>' + esc(T("pay.sdkFail")) + "</span></div>";
    });
  }

  /* ---------- 주문 저장 · Webhook ---------- */
  function loadOrders() {
    try {
      var raw = window.localStorage.getItem(CFG.storageKey || "dear_moment_orders_v1");
      var arr = raw ? JSON.parse(raw) : [];
      state.orders = Array.isArray(arr) ? arr : [];
    } catch (e) { state.orders = []; }
  }
  function saveOrder(order) {
    state.orders.unshift(order);
    var max = CFG.maxOrders || 20;
    if (state.orders.length > max) state.orders = state.orders.slice(0, max);
    try {
      window.localStorage.setItem(CFG.storageKey || "dear_moment_orders_v1", JSON.stringify(state.orders));
    } catch (e) {}
    state.lastOrder = order;
  }

  function sendWebhook(order, extra) {
    var url = (CFG.n8nWebhookUrl || "").trim();
    if (!url) { setWebhook("skip"); return; }
    var payload = {
      type: "dear_moment.order",
      orderId: order.orderId,
      captureId: order.captureId,
      status: order.status,
      amount: order.amount,
      currency: order.currency,
      lengthSec: order.lengthSec,
      mode: order.mode,
      outfit: extra.outfit,
      outfitCustom: extra.outfitCustom,
      expression: extra.expression,
      voice: extra.voice,
      script: extra.script,
      lang: I.lang,
      engine: (CFG.engine && CFG.engine.provider) || "fal.ai",
      engineConnected: !!(CFG.engine && CFG.engine.connected),
      createdAt: order.at
    };
    try {
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) { setWebhook(r && r.ok ? "sent" : "fail"); })
        .catch(function () { setWebhook("fail"); });
    } catch (e) { setWebhook("fail"); }
  }
  function setWebhook(st) {
    if (state.lastOrder) state.lastOrder.webhook = st;
    var msg = st === "sent" ? T("receipt.webhookSent") : st === "fail" ? T("receipt.webhookFail") : T("receipt.webhookSkip");
    var el = $("#rc-webhook");
    if (el) { el.textContent = msg; el.className = "rc-webhook is-" + st; }
  }

  /* ---------- 영수증 ---------- */
  function showReceipt(order) {
    var card = $("#receipt-card");
    if (!card) return;
    card.hidden = false;
    $("#rc-sub").textContent = T("receipt.sub");
    $("#rc-id").textContent = order.orderId || "—";
    $("#rc-amount").textContent = "$" + order.amount + " " + (order.currency || "USD");
    $("#rc-length").textContent = lengthLabel(order.lengthSec);
    $("#rc-at").textContent = I.dateLabel(order.at);
    var w = $("#rc-webhook");
    w.textContent = order.webhook === "sent" ? T("receipt.webhookSent") : order.webhook === "fail" ? T("receipt.webhookFail") : T("receipt.webhookSkip");
    w.className = "rc-webhook is-" + (order.webhook || "skip");
    renderOrders();
    setTimeout(function () { try { card.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }, 300);
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }
  function renderReceipt() {
    if (!state.lastOrder) return;
    var o = state.lastOrder;
    $("#rc-sub").textContent = T("receipt.sub");
    $("#rc-amount").textContent = "$" + o.amount + " " + (o.currency || "USD");
    $("#rc-length").textContent = lengthLabel(o.lengthSec);
    $("#rc-at").textContent = I.dateLabel(o.at);
    var w = $("#rc-webhook");
    w.textContent = o.webhook === "sent" ? T("receipt.webhookSent") : o.webhook === "fail" ? T("receipt.webhookFail") : T("receipt.webhookSkip");
    w.className = "rc-webhook is-" + (o.webhook || "skip");
  }

  /* ---------- 주문 내역 ---------- */
  function renderOrders() {
    var ul = $("#orders");
    if (!ul) return;
    ul.innerHTML = state.orders.map(function (o) {
      var mode = T("mode." + (o.mode || "mourn") + ".name");
      var line = T("orders.item", { len: o.lengthSec, mode: mode, price: "$" + o.amount });
      return '<li><span class="o-len">' + esc(o.lengthSec) + "<small>" + esc(T("unit.sec")) + "</small></span>" +
        '<span class="o-body"><b>' + esc(mode) + "</b><span>" + esc(line) + " · " + esc(I.dateLabel(o.at)) + "</span></span>" +
        '<span class="o-amt">$' + esc(o.amount) + "</span></li>";
    }).join("");
    var empty = $("#orders-empty");
    if (empty) empty.hidden = state.orders.length > 0;
    var sub = $("#orders-sub");
    if (sub) sub.textContent = T("orders.count", { n: state.orders.length });
  }

  /* ---------- 데모 프리뷰 ---------- */
  function splitSentences(txt) {
    var parts = [];
    var buf = "";
    var s = String(txt || "");
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      buf += c;
      if (/[.!?。！？\n]/.test(c)) {
        if (buf.trim()) parts.push(buf.trim());
        buf = "";
      }
    }
    if (buf.trim()) parts.push(buf.trim());
    return parts;
  }
  function captions() {
    var txt = String(state.script || "").trim();
    if (!txt) return [T("script.empty")];
    var parts = splitSentences(txt);
    if (!parts.length) return [txt];
    var max = 4;
    var group = Math.ceil(parts.length / Math.min(max, parts.length));
    var out = [];
    for (var i = 0; i < parts.length; i += group) out.push(parts.slice(i, i + group).join(" "));
    return out.slice(0, max);
  }
  function renderCaptionsIfOpen() {
    if (!state.demoOpen) return;
    var caps = captions();
    if (state.capIndex >= caps.length) state.capIndex = 0;
    var el = $("#pl-cap");
    if (el) el.textContent = caps[state.capIndex] || "";
  }
  function renderPlayerLabels() {
    var t = $("#pl-time");
    if (t) {
      var sec = Number(state.len);
      t.textContent = sec >= 60 ? "01:00" : "00:" + (sec < 10 ? "0" + sec : sec);
    }
    var btn = $("#pl-btn");
    if (btn) btn.textContent = state.playing ? T("demo.pause") : T("demo.play");
    var note = $("#pl-note");
    if (note) note.textContent = T("demo.note");
    var lb = $(".pl-ai");
    if (lb) lb.textContent = T("demo.aiLabel");
    renderCaptionsIfOpen();
  }

  var capTimer = null;
  function startDemo() {
    var card = $("#demo-card");
    card.hidden = false;
    state.demoOpen = true;
    var photo = state.photoSrc || "images/sample-a.jpg";
    $("#pl-photo").style.backgroundImage = "url('" + photo + "')";
    var player = $("#player");
    player.classList.toggle("is-mine", !!state.photoSrc);
    if (!$(".pl-ai")) {
      var ai = document.createElement("span");
      ai.className = "pl-ai";
      ai.textContent = T("demo.aiLabel");
      player.appendChild(ai);
    }
    state.capIndex = 0;
    renderPlayerLabels();
    togglePlay(true);
    try { card.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  }
  function togglePlay(force) {
    var player = $("#player");
    var want = typeof force === "boolean" ? force : !state.playing;
    state.playing = want;
    player.classList.toggle("is-playing", want);
    renderPlayerLabels();
    if (capTimer) { clearInterval(capTimer); capTimer = null; }
    if (want) {
      capTimer = setInterval(function () {
        var caps = captions();
        state.capIndex = (state.capIndex + 1) % caps.length;
        renderCaptionsIfOpen();
      }, 2400);
    }
  }
  function closeDemo() {
    togglePlay(false);
    state.demoOpen = false;
    $("#demo-card").hidden = true;
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  /* ---------- 바인딩 ---------- */
  function bind() {
    $$("#mode-grid .mode").forEach(function (b) {
      b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); });
    });

    // 사진
    $("#photo-btn").addEventListener("click", function (e) { e.stopPropagation(); $("#photo-input").click(); });
    $("#ph-empty").addEventListener("click", function () { $("#photo-input").click(); });
    $("#ph-change").addEventListener("click", function () { $("#photo-input").click(); });
    $("#ph-remove").addEventListener("click", function () { clearPhoto(); });
    $("#photo-input").addEventListener("change", function (e) {
      readPhoto(e.target.files && e.target.files[0]);
      e.target.value = "";
    });
    var frame = $("#photo-frame");
    ["dragenter", "dragover"].forEach(function (ev) {
      frame.addEventListener(ev, function (e) { e.preventDefault(); frame.classList.add("is-drag"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      frame.addEventListener(ev, function (e) { e.preventDefault(); frame.classList.remove("is-drag"); });
    });
    frame.addEventListener("drop", function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) readPhoto(f);
    });
    $$(".preset").forEach(function (b) {
      b.addEventListener("click", function () { usePreset(b.getAttribute("data-preset")); });
    });

    // 의상 · 표정
    $$("#outfit-chips .chip").forEach(function (b) {
      b.addEventListener("click", function () { setOutfit(b.getAttribute("data-outfit")); });
    });
    $("#outfit-custom").addEventListener("input", function (e) {
      state.customOutfit = e.target.value.slice(0, 80);
      renderSummary();
    });
    $$("#expr-chips .chip").forEach(function (b) {
      b.addEventListener("click", function () { setExpr(b.getAttribute("data-expr")); });
    });

    // 목소리
    $$(".seg-btn").forEach(function (b) {
      b.addEventListener("click", function () { setVoiceTab(b.getAttribute("data-voice-tab")); });
    });
    $$("#voice-grid .voice").forEach(function (b) {
      b.addEventListener("click", function () { setVoicePreset(b.getAttribute("data-voice")); });
    });
    $("#voice-btn").addEventListener("click", function () { $("#voice-input").click(); });
    $("#voice-zone").addEventListener("click", function (e) {
      if (e.target.id !== "voice-btn") $("#voice-input").click();
    });
    $("#voice-input").addEventListener("change", function (e) {
      readVoice(e.target.files && e.target.files[0]);
      e.target.value = "";
    });

    // 대사
    $("#script").addEventListener("input", function (e) {
      state.script = e.target.value.slice(0, 1200);
      $("#script-err").textContent = "";
      renderCounter();
      if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
    });
    $("#script-example").addEventListener("click", insertExample);
    $("#script-clear").addEventListener("click", function () {
      state.script = "";
      $("#script").value = "";
      renderCounter();
      $("#script").focus();
    });

    // 길이
    $$("#len-grid .len").forEach(function (b) {
      b.addEventListener("click", function () { setLength(b.getAttribute("data-len")); });
    });

    // 동의
    $("#consent").addEventListener("change", function (e) {
      state.consent = !!e.target.checked;
      renderGate();
      if (state.consent) payNote("", "");
    });
    $("#pp-gate").addEventListener("click", function () {
      var w = $("#consent-wrap");
      if (w) { w.classList.add("is-shake"); setTimeout(function () { w.classList.remove("is-shake"); }, 700); try { w.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (err) {} }
    });

    // 영수증
    $("#rc-copy").addEventListener("click", function () {
      var id = (state.lastOrder && state.lastOrder.orderId) || "";
      if (!id) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(id).then(function () { payNote("ok", T("receipt.copied")); }, function () {});
          return;
        }
      } catch (e) {}
    });
    $("#rc-demo").addEventListener("click", startDemo);
    $("#rc-new").addEventListener("click", function () {
      $("#receipt-card").hidden = true;
      state.lastOrder = null;
      clearPhoto();
      state.script = "";
      $("#script").value = "";
      renderCounter();
      var top = $("#mode-grid");
      try { top.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    });

    // 데모
    $("#pl-btn").addEventListener("click", function () { togglePlay(); });
    $("#demo-free").addEventListener("click", startDemo);
    $("#demo-close").addEventListener("click", closeDemo);
    $("#demo-card").addEventListener("mouseenter", function () { if (state.playing) return; });

    // 언어
    I.onChange(function () {
      renderAll();
      renderGate();
      if (state.lastOrder) renderReceipt();
      var active = document.activeElement;
      if (active && active.id === "outfit-custom") { /* 입력 중 포커스 유지 */ }
    });
  }

  /* ---------- 부트 ---------- */
  function boot() {
    loadOrders();
    bind();
    setMode(state.mode);
    setOutfit(state.outfit);
    setExpr(state.expr);
    setLength(state.len);
    renderPhoto();
    renderCounter();
    renderOrders();
    renderGate();
    renderAll();
    if (state.orders.length) {
      state.lastOrder = state.orders[0];
      /* 이전 주문은 영수증 카드에 자동으로 띄우지 않는다 (새 결제 흐름을 가리지 않도록) */
      state.lastOrder = null;
    }
    mountPayPal();
    if ("serviceWorker" in navigator && window.location.protocol === "https:" && window.top === window) {
      window.addEventListener("load", function () {
        try { navigator.serviceWorker.register("sw.js").catch(function () {}); } catch (e) {}
      });
    }
    if (window.ceptallSyncHeight) {
      try { window.ceptallSyncHeight(); } catch (e) {}
      setTimeout(function () { try { window.ceptallSyncHeight(); } catch (e) {} }, 600);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window, document);
