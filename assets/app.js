/* =========================================================
   Dear Moment — 앱 로직
   · 3가지 모드 / 사진(업로드·샘플) / 의상·표정 / 목소리(내 샘플·AI 프리셋)
     / 대사 글자 수 안내 / 길이별 1편 결제 (한국어=페이앱 원화 · 해외=PayPal USD)
   · 결제 완료 → 주문 기록(localStorage) → n8n Webhook(설정 시) → 데모 프리뷰
   · 사진·음성 원본은 브라우저 저장소에 남기지 않는다.
   ========================================================= */
(function (window, document) {
  "use strict";

  var I = window.I18N;
  /* ?test=pay 로만 열리는 결제 검증 모드($0.10) */
  var TEST = /(?:^|[?&])test=pay(?:&|=|$)/.test(String(window.location.search || ""));
  var CFG = window.DEAR_MOMENT_CONFIG || {};
  /* ?mode= 로 랜딩에서 첫 모드를 고정한다 (memory·mourn → 추모, celebrate·avatar → 커스텀 아바타) */
  var MODE_ALIAS = {
    memory: "mourn", mourn: "mourn", memorial: "mourn", remember: "mourn",
    celebrate: "avatar", celebration: "avatar", avatar: "avatar", gift: "avatar", wish: "avatar",
    love: "love"
  };
  var MODE = (function () {
    var m = "";
    try { m = String(new URLSearchParams(String(window.location.search || "")).get("mode") || ""); } catch (e) { m = ""; }
    return MODE_ALIAS[m.toLowerCase()] || "";
  })();
  var T = function (k, v) { return I.t(k, v); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ceptall 자체 분석 — 부모 페이지(ceptall.co.kr)로 전환 이벤트만 전달한다.
     사진·대사·주문번호 같은 개인 데이터는 싣지 않는다. */
  function caTrack(kind, label) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: "ceptall-track",
          target_type: kind,
          target: "dear-moment-app",
          label: String(label || "").slice(0, 80)
        }, "https://ceptall.co.kr");
      }
    } catch (e) {}
  }

  /* 셸 페이지(ceptall.co.kr)에 현재 앱 언어를 알린다.
     셸의 한국어 안내 글(.cept-guide)은 앱 안에서 언어를 바꾸면 같이 숨겨지도록 dm-lang 메시지를 받는다. */
  function notifyParentLang(lang) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "dm-lang", lang: String(lang || (window.I18N && window.I18N.lang) || "ko") }, "*");
      }
    } catch (e) {}
  }

  /* ---------- 부모 도메인(ceptall.co.kr) 주문 미러 ----------
     iOS Safari ITP 로 이 iframe(제3자)의 localStorage 가 비워지는 것에 대비해,
     주문 기록을 부모 페이지(1차 도메인) localStorage 에도 함께 저장하고 부팅 시 되돌려받는다. */
  var PARENT_SYNC_ORIGIN = "https://ceptall.co.kr";
  function dmOrderStorageKey() { return CFG.storageKey || "dear_moment_orders_v1"; }
  function dmPostToParent(msg) {
    try { if (window.parent && window.parent !== window) { window.parent.postMessage(msg, PARENT_SYNC_ORIGIN); } } catch (e) {}
  }
  function dmMirrorOrders() {
    try { dmPostToParent({ type: "dm-sync-orders", key: dmOrderStorageKey(), orders: state.orders || [] }); } catch (e) {}
  }
  function dmRequestParentOrders() {
    try { dmPostToParent({ type: "dm-req-orders", key: dmOrderStorageKey() }); } catch (e) {}
  }
  function dmMergeOrders(remote) {
    if (!Array.isArray(remote) || !remote.length) return false;
    var byId = {};
    var out = [];
    state.orders.forEach(function (o) {
      if (o && o.orderId) { if (!byId[o.orderId]) { byId[o.orderId] = o; out.push(o); } }
      else if (o) { out.push(o); }
    });
    var changed = false;
    remote.forEach(function (r) {
      if (!r || !r.orderId) return;
      var cur = byId[r.orderId];
      if (!cur) { byId[r.orderId] = r; out.push(r); changed = true; return; }
      /* 이미 로컬에 있는 주문은 빈 칸만 부모 기록으로 채운다(중복 추가 없음) */
      Object.keys(r).forEach(function (k) {
        var v = cur[k];
        if (v === undefined || v === null || v === "") {
          if (r[k] !== undefined && r[k] !== null && r[k] !== "") { cur[k] = r[k]; changed = true; }
        }
      });
    });
    if (!changed) return false;
    out.sort(function (a, b) { return (Date.parse(b && b.at) || 0) - (Date.parse(a && a.at) || 0); });
    var max = CFG.maxOrders || 20;
    if (out.length > max) out = out.slice(0, max);
    state.orders = out;
    try { window.localStorage.setItem(dmOrderStorageKey(), JSON.stringify(state.orders)); } catch (e) {}
    return true;
  }
  function dmApplyRestoredOrders(remote) {
    if (!dmMergeOrders(remote)) return;
    renderOrders();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
    /* 새로고침·탭 정리로 입력이 끊긴 paid 주문이면 복구 카드/이어하기를 바로 띄운다.
       페이앱·도도 결제 복귀 파라미터가 붙어 있는 중에는 그 복귀 흐름에 맡긴다. */
    var qs = String(window.location.search || "");
    if (/(?:^|[?&])(?:payapp_order|payment_id)=/.test(qs)) return;
    try {
      if (state.job) return;
      var o = state.orders[0];
      if (o && o.jobId && !o.videoUrl) { maybeResume(); }
      else if (!state.lastOrder) { maybeRecoverPaid(); }
    } catch (e) {}
  }
  window.addEventListener("message", function (e) {
    if (e.origin !== PARENT_SYNC_ORIGIN) return;
    var d = e.data;
    if (!d || typeof d !== "object" || d.type !== "dm-orders") return;
    if (d.key && d.key !== dmOrderStorageKey()) return;
    dmApplyRestoredOrders(d.orders);
  });

  /* 미리보기(샘플 영상) 재생 도달 — 페이지당 1회 */
  var previewTracked = false;
  function trackPreview(source) {
    if (previewTracked) return;
    previewTracked = true;
    try { if (window.sessionStorage && sessionStorage.getItem("ceptall_dm_preview")) return; } catch (e) {}
    try { window.sessionStorage.setItem("ceptall_dm_preview", "1"); } catch (e) {}
    caTrack("app_complete", "preview/" + (source || "demo"));
  }

  /* 폼 완주(결제 버튼 활성 조건 충족) 도달 — 세션당 1회.
     validate() 와 같은 필수 조건(사진·내 목소리·직접 표정·대사 글자수·동의)을
     오류 표시 같은 부작용 없이 판정한다. 라벨은 "<mode>/<seconds>s". */
  var formDoneTracked = false;
  function formReady() {
    if (!state.photoSrc) return false;
    if (state.voice.tab === "mine" && (!state.voice.file || !state.voice.dataUrl)) return false;
    if (state.expr === "custom" && !String(state.exprCustom || "").trim()) return false;
    var n = charCount(state.script);
    if (!n || n > maxChars(state.len) || n < minChars(state.len)) return false;
    return !!state.consent;
  }
  function maybeTrackFormDone() {
    if (formDoneTracked || !formReady()) return;
    formDoneTracked = true;
    try { if (window.sessionStorage && sessionStorage.getItem("ceptall_dm_form_done")) return; } catch (e) {}
    try { window.sessionStorage.setItem("ceptall_dm_form_done", "1"); } catch (e) {}
    caTrack("app_form_done", String(state.mode || "mourn") + "/" + String(state.len || "") + "s");
  }

  var state = {
    mode: MODE || "mourn",
    photo: null,          /* { kind:"upload", name } | { kind:"preset", key:"a" } */
    photoSrc: "",
    outfit: "original",
    customOutfit: "",
    expr: "warm",
    exprCustom: "",
    voice: { tab: "ai", preset: "f_50", file: null, dataUrl: "", seconds: 0, source: "" },
    script: "",
    len: "15",
    consent: false,
    orders: [],
    lastOrder: null,
    demoOpen: false,
    playing: false,
    capIndex: 0,
    job: null,
    guide: "",
    recoverOrder: null
  };

  function basePrice(len) {
    var sec = Math.round(Number(len) || 0);
    if (sec === 5) return 1.99;
    if (sec === 10) return 3.49;
    if (sec === 15) return 4.99;
    if (sec === 30) return 8.99;
    return +(1.99 + (sec - 5) * 0.28).toFixed(2);
  }
  /* 내 목소리 복제 추가금(USD) — 길이에 따라 점진 증가: 1.70 + (초-5) × 0.06 (백엔드 cloneAddonUsd 와 같은 식) */
  function usdCloneAddon(len) {
    var a = parseFloat(CFG.cloneAddon);
    if (!isFinite(a)) return 0;
    var sec = clampSec(len != null ? len : state.len);
    var min = (CFG.custom || {}).min || 5;
    var per = CFG.cloneAddonPerSec != null ? Number(CFG.cloneAddonPerSec) : 0.06;
    return Math.round((a + Math.max(0, sec - min) * per) * 100) / 100;
  }
  function cloneAddon(len) {
    if (state.voice.tab !== "mine") return 0;
    return usdCloneAddon(len);
  }
  function price(len) {
    return priceWithAddon(len);
  }
  function priceText(len) {
    return "$" + priceWithAddon(len);
  }
  function priceWithAddon(len) {
    return (basePrice(len) + cloneAddon(len)).toFixed(2);
  }
  /* 참고 환산 통화 — 화면 표시용, 실제 결제는 언제나 USD(CFG.currency) */
  function approxMoney(usd) {
    var fx = (CFG.approxFx || {})[I.lang];
    if (!fx || !(fx.rate > 0)) return "";
    var v = (Number(usd) || 0) * fx.rate;
    var step = fx.round || 1;
    v = Math.round(v / step) * step;
    var parts = v.toFixed(fx.decimals || 0).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, fx.group || ",");
    var num = parts.length > 1 ? parts[0] + (fx.dec || ".") + parts[1] : parts[0];
    return (fx.prefix || "") + num + (fx.suffix || "");
  }
  function approxInline(usd) {
    var a = approxMoney(usd);
    return a ? ' <span class="approx">(' + esc(a) + ")</span>" : "";
  }
  function recoChars(len) {
    var exact = (CFG.recommendedChars || {})[String(len)];
    var sec = Number(len) || 0;
    if (exact) return exact;
    return Math.max(5, Math.round(sec * 5));
  }
  function maxChars(len) {
    var exact = (CFG.maxChars || {})[String(len)];
    var sec = Number(len) || 0;
    if (exact) return exact;
    return Math.max(10, Math.round(sec * 7.5));
  }
  function minChars(len) {
    var exact = (CFG.minChars || {})[String(len)];
    var sec = Number(len) || 0;
    if (exact) return exact;
    return Math.max(8, Math.round(sec * 3));
  }
  function clampSec(v) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) n = 15;
    var lo = (CFG.custom || {}).min || 5;
    var hi = (CFG.custom || {}).max || 60;
    return Math.min(hi, Math.max(lo, n));
  }
  function modeName(m) { return T("mode." + (m || state.mode) + ".name"); }
  function lengthLabel(len) {
    var l = String(len || state.len);
    var nm = T("len." + l + ".name") || T("len.custom.name");
    return l + T("unit.sec") + " · " + nm;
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
    maybeTrackFormDone();
  }

  /* ---------- 요약 ---------- */
  function renderSummary() {
    var isPA = payProvider() === "payapp";
    var mine = state.voice.tab === "mine";
    var paBtn = document.querySelector("#pp-host .dodo-pay");
    if (paBtn && isPA) {
      paBtn.innerHTML = '<span aria-hidden="true">💳</span><span>' + esc(T("pay.payappBtn", { amount: krwText(payappCost(state.len, mine)) })) + "</span>";
    }
    $("#sum-mode").textContent = modeName();
    $("#sum-photo").textContent = photoLabel();
    $("#sum-outfit").textContent = outfitLabel();
    var exLabel = T("expr." + state.expr);
    if (state.expr === "custom") {
      var ev = (state.exprCustom || "").trim();
      exLabel = ev ? T("sum.custom", { v: ev }) : T("expr.custom");
    }
    $("#sum-expr").textContent = exLabel;
    $("#sum-voice").textContent = voiceLabel();
    $("#sum-length").textContent = lengthLabel();
    var priceHtml = isPA ? esc(krwText(payappCost(state.len, mine))) : esc(priceText(state.len)) + approxInline(price(state.len));
    var sp = $("#sum-price");
    if (sp) sp.innerHTML = priceHtml;
    var amt = $("#pp-amount");
    if (amt) amt.innerHTML = priceHtml;
    var cr = $("#sum-clone-row");
    if (cr) cr.hidden = state.voice.tab !== "mine";
    var addon = $("#sum-clone-addon");
    if (addon) addon.textContent = isPA ? ("+" + krwText(payappCloneAddon(state.len))) : ("+$" + usdCloneAddon(state.len).toFixed(2));
    syncCloneCopy(isPA);
    $$("#len-grid .len").forEach(function (b) {
      var sec = b.getAttribute("data-len");
      var p = b.querySelector(".l-amt");
      var ap = b.querySelector(".l-approx");
      if (isPA) {
        if (p) p.textContent = krwText(payappCost(sec, mine));
        if (ap) ap.textContent = "";
        return;
      }
      var usd = (basePrice(sec) + cloneAddon(sec)).toFixed(2);
      if (p) p.textContent = "$" + usd;
      if (ap) ap.textContent = approxMoney(usd);
    });
    setClenPrice();
    var note = $("#approx-note");
    if (note) {
      var nt = T(note.getAttribute("data-i18n") || "price.approxNote");
      note.textContent = nt;
      note.hidden = !nt;
    }
    maybeTrackFormDone();
  }

  function setClenPrice() {
    var isPA = payProvider() === "payapp";
    var mine = state.voice.tab === "mine";
    var cp = $("#clen-price");
    if (cp) cp.textContent = isPA ? krwText(payappCost(state.len, mine)) : priceText(state.len);
    var ca = $("#clen-approx");
    if (ca) {
      var a = isPA ? "" : approxMoney(price(state.len));
      ca.textContent = a ? " · " + a : "";
    }
  }

  /* 복제 요금 안내 문구 — 지금 고른 길이(state.len) 기준 금액으로 갱신 */
  function cloneCopyVars(isPA) {
    var fee = isPA ? krwText(payappCloneAddon(state.len)) : ("$" + usdCloneAddon(state.len).toFixed(2));
    return { fee: fee, n: String(state.len) };
  }
  function syncCloneCopy(isPA) {
    var map = PAY_COPY_KEYS[isPA ? "payapp" : "paypal"];
    var vars = cloneCopyVars(isPA);
    [["cloneFee", "#clone-fee"], ["cloneFeeNote", "#clone-fee-note"], ["lenCloneNote", "#len-clone-note"]].forEach(function (pair) {
      var el = $(pair[1]);
      if (!el) return;
      el.setAttribute("data-i18n", map[pair[0]]);
      el.textContent = T(map[pair[0]], vars);
    });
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
    clearValidationNote();
    renderSummary();
  }

  function usePreset(key) {
    state.photo = { kind: "preset", key: key };
    state.photoSrc = "images/sample-" + key + ".jpg";
    // 샘플 A(어머니·할머니 세대 여성) → 따뜻한 어머니·할머니 톤, 샘플 B(남성) → 남성 프리셋 (이후 언제든 수동 변경 가능)
    setVoicePresetSilent(key === "b" ? "m_30" : "f_50");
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
    var wrap = $("#expr-custom-wrap");
    if (wrap) wrap.hidden = v !== "custom";
    var xerr = $("#expr-err"); if (xerr && v !== "custom") xerr.textContent = "";
    if (v !== "custom") clearValidationNote();
    if (v === "custom") { try { $("#expr-custom").focus(); } catch (e) {} }
    renderSummary();
  }

  /* ---------- 목소리 ---------- */
  function setVoiceTab(tab) {
    stopPreview();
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
  function setVoicePresetSilent(v) {
    if (!v) return;
    state.voice.preset = v;
    $$("#voice-grid .voice").forEach(function (b) {
      var on = b.getAttribute("data-voice") === v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSummary();
  }
  function setVoicePreset(v) {
    stopPreview();
    state.voice.preset = v;
    state.voice.tab = "ai";
    $$("#voice-grid .voice").forEach(function (b) {
      var on = b.getAttribute("data-voice") === v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSummary();
  }

  /* ---------- AI 보이스 미리듣기 (preset별 mp3) ---------- */
  var previewAudio = null;
  var previewKey = "";

  function resetPreviewIcons() {
    $$("#voice-grid .v-play").forEach(function (b) {
      b.textContent = "▶";
      b.classList.remove("is-playing");
      b.setAttribute("aria-pressed", "false");
    });
  }

  /* 보이스 미리듣기 파일은 바뀔 때마다 버전을 올려 브라우저·CDN 캐시를 건너뛴다 */
  var VOICE_VER = { m_10: 2 };

  function stopPreview() {
    if (previewAudio) {
      try { previewAudio.pause(); previewAudio.currentTime = 0; } catch (e) {}
    }
    resetPreviewIcons();
  }

  function togglePreview(btn) {
    var key = btn.getAttribute("data-preview") || "";
    if (!key) return;
    var wasPlaying = !!(previewAudio && previewKey === key && !previewAudio.paused);
    stopPreview();
    if (wasPlaying) return;
    if (!previewAudio || previewKey !== key) {
      previewKey = key;
      previewAudio = new Audio("assets/voices/" + key + ".mp3" + (VOICE_VER[key] ? "?v=" + VOICE_VER[key] : ""));
      previewAudio.preload = "auto";
      previewAudio.addEventListener("ended", resetPreviewIcons);
      previewAudio.addEventListener("error", resetPreviewIcons);
    }
    btn.textContent = "■";
    btn.classList.add("is-playing");
    btn.setAttribute("aria-pressed", "true");
    var p = previewAudio.play();
    if (p && p.catch) p.catch(function () { resetPreviewIcons(); });
  }

  function readVoice(file) {
    var err = $("#voice-err");
    err.textContent = "";
    if (!file) return;
    if (!/\.(mp3|wav|m4a|ogg)$/i.test(file.name) && !/^audio\//i.test(file.type || "")) {
      err.textContent = T("voice.typeErr");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      err.textContent = T("voice.sizeErr");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = String(reader.result || "");
      measureAudio(dataUrl, function (sec) {
        if (sec && sec < 9.5) {
          err.textContent = T("voice.durErr");
          state.voice.file = null;
          state.voice.dataUrl = "";
          setName("");
          renderSummary();
          return;
        }
        acceptVoice({ name: file.name, dataUrl: dataUrl, seconds: sec, source: "upload" });
      });
    };
    reader.onerror = function () { err.textContent = T("voice.typeErr"); };
    reader.readAsDataURL(file);
  }

  function measureAudio(src, cb) {
    try {
      var a = new Audio();
      a.preload = "metadata";
      a.onloadedmetadata = function () { cb(isFinite(a.duration) ? a.duration : 0); };
      a.onerror = function () { cb(0); };
      a.src = src;
    } catch (e) { cb(0); }
  }

  function setName(txt) {
    var el = $("#voice-name");
    if (!el) return;
    if (!txt) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.textContent = txt;
  }

  function acceptVoice(v) {
    state.voice.file = { name: v.name, size: v.size || 0, seconds: v.seconds || 0 };
    state.voice.dataUrl = v.dataUrl || "";
    state.voice.seconds = v.seconds || 0;
    state.voice.source = v.source || "upload";
    setName((v.name || T("sum.myVoice")) + (state.voice.seconds ? " · " + Math.round(state.voice.seconds) + T("unit.sec") : ""));
    var err = $("#voice-err");
    if (err) err.textContent = "";
    clearValidationNote();
    renderSummary();
    renderGate();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  /* ---------- 길이 ---------- */
  function setLength(l) {
    var sec = clampSec(l);
    state.len = String(sec);
    var isPreset = ["5", "10", "15", "30"].indexOf(state.len) >= 0;
    $$("#len-grid .len").forEach(function (b) {
      var on = b.getAttribute("data-len") === state.len;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var wrap = $("#custom-len");
    if (wrap) wrap.classList.toggle("is-on", !isPreset);
    var rng = $("#clen-range");
    if (rng && String(rng.value) !== state.len) rng.value = state.len;
    var num = $("#clen-num");
    if (num && String(num.value) !== state.len) num.value = state.len;
    setClenPrice();
    var cc = $("#clen-chars");
    if (cc) cc.textContent = String(recoChars(state.len));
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
    maybeTrackFormDone();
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

  /* ceptall.co.kr 페이지 안 iframe으로 붙었을 때는 부모 페이지가 스크롤을 하도록 알린다.
     (iOS Safari는 iframe 안 scrollIntoView로 바깥 페이지를 움직이지 않는다) */
  function scrollToTarget(el) {
    if (!el) return;
    var embedded = false;
    try { embedded = !!(window.parent && window.parent !== window); } catch (e) { embedded = false; }
    if (embedded) {
      var y = 0;
      try {
        var r = el.getBoundingClientRect();
        y = Math.max(0, Math.round(r.top + (window.pageYOffset || document.documentElement.scrollTop || 0)));
      } catch (e) { y = 0; }
      try { window.parent.postMessage({ type: "ceptall-scroll", y: y, id: el.id || "" }, "*"); } catch (e) {}
      return;
    }
    try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e2) { try { el.scrollIntoView(); } catch (e3) {} }
  }

  var missTimer = null;
  function markMissing(els) {
    $$(".is-missing").forEach(function (e) { e.classList.remove("is-missing"); });
    for (var i = 0; i < els.length; i++) {
      if (!els[i]) continue;
      els[i].classList.remove("is-missing");
      void els[i].offsetWidth;
      els[i].classList.add("is-missing");
    }
    clearTimeout(missTimer);
    missTimer = setTimeout(function () {
      $$(".is-missing").forEach(function (e) { e.classList.remove("is-missing"); });
    }, 2800);
  }

  /* 결제 버튼 아래 '빠진 칸' 안내는 해당 칸을 채우기 시작하면 지운다 */
  var validationNote = false;
  function clearValidationNote() {
    if (!validationNote) return;
    validationNote = false;
    payNote("", "");
  }

  function validate() {
    fieldError("#photo-err"); fieldError("#script-err"); fieldError("#voice-err"); fieldError("#rec-err");
    var xe = $("#expr-err"); if (xe) xe.textContent = "";
    var ok = true;
    var first = null;
    var cards = [];
    var miss = [];
    function mark(sel, cardSel, msg) {
      fieldError(sel, msg);
      var c = cardSel ? $(cardSel) : null;
      if (c) { cards.push(c); first = first || c; }
      ok = false;
    }
    if (!state.photoSrc) {
      mark("#photo-err", "#step-photo", T("photo.req"));
      miss.push(T("pay.needPhoto"));
    }
    if (state.voice.tab === "mine" && (!state.voice.file || !state.voice.dataUrl)) {
      mark("#voice-err", "#step-voice", T("voice.req"));
      miss.push(T("pay.needVoice"));
    }
    if (state.expr === "custom" && !String(state.exprCustom || "").trim()) {
      mark("#expr-err", "#step-style", T("expr.req"));
      miss.push(T("pay.needExpr"));
    }
    var n = charCount(state.script);
    var max = maxChars(state.len);
    var min = minChars(state.len);
    if (!n) {
      mark("#script-err", "#step-script", T("script.req"));
      miss.push(T("pay.needScript"));
    } else if (n > max) {
      mark("#script-err", "#step-script", T("script.tooLong", { n: max, cur: n }));
      miss.push(T("pay.needScriptFix"));
    } else if (n < min) {
      mark("#script-err", "#step-script", T("script.tooShort", { n: min, cur: n }));
      miss.push(T("pay.needScriptFix"));
    }
    if (!state.consent) {
      var w = $("#consent-wrap");
      if (w) {
        w.classList.add("is-shake");
        setTimeout(function () { w.classList.remove("is-shake"); }, 700);
        cards.push(w);
        first = first || w;
      }
      miss.push(T("pay.needConsent"));
      ok = false;
    }
    if (miss.length) {
      validationNote = true;
      payNote("err", T("pay.missing", { items: miss.join(" · ") }));
      markMissing(cards);
      scrollToTarget(first);
    } else {
      validationNote = false;
      payNote("", "");
    }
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
            caTrack("app_pay_click", "click");
            var amount = TEST ? "0.10" : price(state.len);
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
              caTrack("app_pay_click", "completed");
              var order = {
                provider: "paypal",
                orderId: (details && details.id) || data.orderID || "",
                captureId: captureIdOf(details),
                payerId: (details && details.payer && details.payer.payer_id) || "",
                status: "COMPLETED",
                amount: TEST ? "0.10" : price(state.len),
                currency: CFG.currency || "USD",
                lengthSec: Number(state.len),
                mode: state.mode,
                at: new Date().toISOString(),
                webhook: "skip"
              };
              saveOrder(order);
              showReceipt(order);
              payNote("ok", T("pay.done"));
              startGeneration(order);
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


  /* =========================================================
     Dodo Payments (Checkout Session · n8n 경유)
     · ?pay=dodo → 이 브라우저는 Dodo 결제 (?pay=paypal 로 되돌림)
     · CFG.dodo.default = true → 모든 방문자 Dodo (라이브 전환 1줄)
     · 결제 전 입력값(사진·음성·대사)은 sessionStorage 에 잠시 두고
       돌아오면 검증 후 그대로 이어서 영상 생성을 시작한다.
     ========================================================= */
  var DODO_FLAG_KEY = "ceptall_pay_provider_v1";
  var DODO_PENDING_KEY = "dear_moment_dodo_pending_v1";
  /* 결제 직전 입력 상태의 localStorage 사본 — 페이앱 결제 창(새 창)·새로고침 뒤에도 남도록 같은 도메인 창끼리 공유 */
  var PENDING_LS_KEY = "dear_moment_pending_v1";
  var dodoBusy = false;

  function dodoConf() { return CFG.dodo || {}; }
  function dodoActive() {
    var D = dodoConf();
    var p = "";
    try { p = String(new URLSearchParams(String(window.location.search || "")).get(D.payParam || "pay") || "").toLowerCase(); } catch (e) {}
    if (p === "dodo" && D.enabled) { try { localStorage.setItem(DODO_FLAG_KEY, "dodo"); } catch (e) {} return true; }
    if (p === "paypal") { try { localStorage.removeItem(DODO_FLAG_KEY); } catch (e) {} return false; }
    if (D.enabled && D.default) return true;
    try { return !!(D.enabled && localStorage.getItem(DODO_FLAG_KEY) === "dodo"); } catch (e) { return false; }
  }
  function dodoCloneEnabled() { return dodoConf().cloneAddonEnabled === true; }

  /* =========================================================
     PayApp (국내 원화 결제 · WordPress dm-payapp REST 경유)
     · 한국어(ko) 방문자 → 페이앱(원화 5~60초 · 고정 4종 + 직접 설정)
     · 해외(en·ja·es·zh) 방문자 → PayPal (USD)
     · ?pay=payapp / ?pay=paypal 로 이 브라우저에서만 수동 전환(테스트)
     · ?pay=dodo 는 기존처럼 Dodo Payments 테스트 분기 (payProvider 참고)
     · 금액 계산·결제 확인·피드백 웹훅은 ceptall.co.kr 의 dm-payapp REST 가 담당하고,
       키는 WordPress 옵션에만 있다. 이 파일에는 공개 URL·가격만 둔다.
     · 원화 공식(WP dm-payapp/v1/create 백엔드와 동일): 2,900 + (초-5)×400 (5~60초),
       복제는 길이에 따라 점진 증가: 2,000 + (초-5)×80원 (5초 +2,000 ~ 60초 +6,400)
     ========================================================= */
  var PAYAPP_FLAG_KEY = "dm-pay-provider";
  var PAYAPP_PHONE_KEY = "dm-payapp-phone";
  var payappBusy = false;
  var payappCompleted = {};

  function payappConf() { return (CFG && CFG.payapp) || {}; }
  function krwText(n) { return Number(n || 0).toLocaleString("ko-KR") + "원"; }
  /* 길이(초)별 기본 원화 가격(복제 추가금 제외) — 백엔드 dm-payapp 과 같은 식 */
  function payappKrwBase(len) {
    var c = payappConf();
    var cu = c.krwCustom || {};
    var lo = Number(cu.min || 5), hi = Number(cu.max || 60);
    var sec = Math.round(Number(len));
    if (!isFinite(sec) || sec < lo || sec > hi) return 0;
    var fixed = Number((c.krwPrices || {})[String(sec)] || 0);
    if (fixed) return fixed;
    var base = cu.base != null ? Number(cu.base) : 2900;
    var per = cu.perSec != null ? Number(cu.perSec) : 400;
    return base + (sec - lo) * per;
  }
  /* 내 목소리 복제 추가금(원) — 길이에 따라 점진 증가: 2,000 + (초-5) × 80 (백엔드 cloneAddonKrw 와 같은 식) */
  function payappCloneAddon(len) {
    var c = payappConf();
    var cu = c.krwCustom || {};
    var lo = Number(cu.min || 5), hi = Number(cu.max || 60);
    var sec = Math.round(Number(len));
    if (!isFinite(sec) || sec < lo || sec > hi) return 0;
    var base = Number(c.cloneKrw != null ? c.cloneKrw : 2000);
    var per = Number(c.cloneKrwPerSec != null ? c.cloneKrwPerSec : 80);
    return base + (sec - lo) * per;
  }
  function payappCost(len, withClone) {
    var krw = payappKrwBase(len);
    if (!krw) return 0;
    return krw + (withClone ? payappCloneAddon(len) : 0);
  }
  /* 금액(원) → 길이(초) 역산. 기본가(2,900 + (초-5)×400)와 복제 포함(4,900 + (초-5)×480) 모두 풀 수 있다.
     두 식이 겹치는 금액(예: 7,300원 = 16초 기본 / 10초 복제)은 preferClone 힌트로 고른다. */
  function payappLenFromKrw(amountKrw, preferClone) {
    var c = payappConf();
    var cu = c.krwCustom || {};
    var lo = Number(cu.min || 5), hi = Number(cu.max || 60);
    var base = cu.base != null ? Number(cu.base) : 2900;
    var per = cu.perSec != null ? Number(cu.perSec) : 400;
    var cloneBase = Number(c.cloneKrw != null ? c.cloneKrw : 2000);
    var clonePer = Number(c.cloneKrwPerSec != null ? c.cloneKrwPerSec : 80);
    var k = Number(amountKrw || 0);
    function solve(offset, step) {
      var d = k - base - offset;
      if (!(d >= 0) || !(step > 0) || d % step !== 0) return "";
      var sec = lo + d / step;
      return (sec >= lo && sec <= hi) ? String(sec) : "";
    }
    var order = preferClone ? [cloneBase, 0] : [0, cloneBase];
    for (var i = 0; i < order.length; i++) {
      var hit = solve(order[i], per + (order[i] ? clonePer : 0));
      if (hit) return hit;
    }
    return "";
  }
  function payappActive() {
    var c = payappConf();
    if (!c.enabled) return false;
    var payParam = c.payParam || "pay";
    try {
      var v = String(new URLSearchParams(window.location.search || "").get(payParam) || "").toLowerCase();
      if (v === "payapp") {
        try { sessionStorage.setItem(PAYAPP_FLAG_KEY, "payapp"); localStorage.removeItem(DODO_FLAG_KEY); } catch (e) {}
        return true;
      }
      if (v === "paypal" || v === "dodo") {
        try { sessionStorage.removeItem(PAYAPP_FLAG_KEY); } catch (e) {}
        return false;
      }
      if (sessionStorage.getItem(PAYAPP_FLAG_KEY) === "payapp") return true;
    } catch (e) {}
    return !!(c.default && (I.lang || "ko") === "ko");
  }
  /* 지금 이 방문자가 쓸 결제 수단: dodo(테스트 플래그) > payapp(한국어 방문자) > paypal(그 외) */
  function payProvider() {
    if (dodoActive()) return "dodo";
    if (payappActive()) return "payapp";
    return "paypal";
  }

  function loadPayAppJs() {
    return new Promise(function (resolve, reject) {
      if (window.PayApp) return resolve();
      var s = document.createElement("script");
      s.src = payappConf().jsUrl || "https://lite.payapp.kr/public/api/v2/payapp-lite.js";
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("payapp js")); };
      document.head.appendChild(s);
    });
  }

  /* sessionStorage(탭 전용)와 localStorage(같은 도메인의 다른 창·새 탭과 공유)에 함께 저장한다.
     페이앱 결제 창(새 창)에서 돌아오거나 새로고침해도 사진·녹음·대사·주문 정보가 남도록. */
  function writePendingStore(p) {
    var j = JSON.stringify(p);
    try { sessionStorage.setItem(DODO_PENDING_KEY, j); } catch (e) {}
    try { window.localStorage.setItem(PENDING_LS_KEY, j); } catch (e) {}
  }
  function setPendingPayApp(info) {
    var p = readDodoPending();
    if (p && p.v === 1) { p.payapp = info; writePendingStore(p); }
  }
  function clearPendingPayApp() {
    var p = readDodoPending();
    if (p && p.v === 1 && p.payapp) { delete p.payapp; writePendingStore(p); }
  }

  function cleanPayAppQuery() {
    try {
      var u = new URL(location.href);
      ["payapp_order", "payapp_token"].forEach(function (k) { u.searchParams.delete(k); });
      var qs = u.searchParams.toString();
      history.replaceState(null, "", u.pathname + (qs ? "?" + qs : "") + (u.hash || ""));
    } catch (e) {}
  }

  function payappButtonState(busy) {
    var b = $("#pp-host .dodo-pay");
    if (!b) return;
    b.disabled = !!busy;
    b.classList.toggle("is-busy", !!busy);
  }

  /* PayApp 결제 확인 폴링 — 결제는 PayAppWindow 팝업에서 진행되고,
     WP 피드백 웹훅이 주문을 paid 로 바꾸면 이 창에서 이어서 영상 생성을 시작한다.
     (복귀 URL이 ceptall.co.kr 셸 페이지라 iframe에 파라미터가 닿지 않아도 결제가 이어진다) */
  function watchPayAppOrder(orderId, token, opts) {
    opts = opts || {};
    var tries = 0;
    var max = opts.max || 100;
    var closedSeen = 0;
    function stop() {
      payappBusy = false;
      payappButtonState(false);
      if (opts.onStop) { try { opts.onStop(); } catch (e) {} }
    }
    function check() {
      tries++;
      fetch(payappConf().verifyUrl + "?orderId=" + encodeURIComponent(orderId) + "&token=" + encodeURIComponent(token))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.paid) {
            var pending = readDodoPending();
            if (pending) restoreDodoPending(pending);
            completePayAppOrder(d, pending, orderId);
            if (opts.win) { try { if (!opts.win.closed) opts.win.close(); } catch (e) {} }
            stop();
            return;
          }
          var st = String((d && d.status) || "").toLowerCase();
          if (/(cancel|fail|expire|refund)/.test(st)) {
            clearPendingPayApp();
            stop();
            payNote("", opts.quiet ? "" : T("pay.payappCancel"));
            return;
          }
          if (opts.win) {
            var closed = false;
            try { closed = !!opts.win.closed; } catch (e) { closed = false; }
            if (closed) {
              closedSeen++;
              if (closedSeen >= 2) {
                stop();
                payNote("", opts.quiet ? "" : T("pay.payappCancel"));
                return;
              }
            } else {
              closedSeen = 0;
            }
          }
          if (tries < max) { setTimeout(check, 3000); return; }
          stop();
          if (opts.quiet) { clearPendingPayApp(); payNote("", ""); }
          else payNote("err", T("pay.payappSlow"));
        })
        .catch(function () {
          if (tries < max) { setTimeout(check, 3000); return; }
          stop();
          if (opts.quiet) payNote("", "");
          else payNote("err", T("pay.payappVerifyFail"));
        });
    }
    check();
  }

  function findPayappOrder(payappOrderId, mulNo) {
    if (!payappOrderId && !mulNo) return null;
    for (var i = 0; i < state.orders.length; i++) {
      var o = state.orders[i];
      if (!o) continue;
      if (payappOrderId && o.payappOrderId === payappOrderId) return o;
      /* 구버전(v29) 기록에는 payappOrderId 없이 승인번호(captureId)만 있어 승인번호로도 찾는다 */
      if (!o.payappOrderId && mulNo && o.captureId && String(o.captureId) === String(mulNo)) return o;
    }
    return null;
  }
  function persistOrders() {
    try { window.localStorage.setItem(CFG.storageKey || "dear_moment_orders_v1", JSON.stringify(state.orders)); } catch (e) {}
    dmMirrorOrders();
  }

  function completePayAppOrder(d, pending, payappOrderId) {
    var key = String(payappOrderId || (d && d.mulNo) || "");
    if (key && payappCompleted[key]) return null;
    if (key) payappCompleted[key] = 1;
    cleanPayAppQuery();
    clearDodoPending();
    var isClone = pending ? !!(pending.voice && pending.voice.tab === "mine")
      : (d && typeof d.clone !== "undefined" && d.clone !== null ? !!d.clone : state.voice.tab === "mine");
    var len = String((pending && pending.len) || (d && d.seconds ? d.seconds : "") || payappLenFromKrw(d && d.amountKrw, isClone) || state.len);
    var rec = findPayappOrder(payappOrderId, d && d.mulNo);
    if (rec && (rec.jobId || rec.videoUrl)) {
      /* 이미 생성을 시작했거나 완성된 주문 — 새로고침으로 같은 URL을 다시 열어도 중복 주문·재생성을 만들지 않는다 */
      state.lastOrder = rec;
      showReceipt(rec);
      return rec;
    }
    if (rec) {
      rec.lengthSec = Number(len);
      rec.clone = isClone;
      rec.amountKrw = Number((d && d.amountKrw) || rec.amountKrw || 0);
      /* 구버전 기록에 비어 있던 주문 UUID 를 승인번호로 찾아낸 뒤 채워 둔다 */
      if (payappOrderId) rec.payappOrderId = payappOrderId;
      if (pending && pending.mode) rec.mode = pending.mode;
      persistOrders();
      state.lastOrder = rec;
    } else {
      rec = {
        provider: "payapp",
        orderId: "DM" + Date.now().toString(36).toUpperCase(),
        captureId: (d && d.mulNo) || payappOrderId || "",
        payappOrderId: payappOrderId || "",
        status: "COMPLETED",
        amount: Number((d && d.amountUsd) || price(len)).toFixed(2),
        amountKrw: Number((d && d.amountKrw) || payappCost(len, isClone)),
        currency: "USD",
        lengthSec: Number(len),
        clone: isClone,
        mode: (pending && pending.mode) || state.mode,
        at: new Date().toISOString(),
        webhook: (CFG.generateUrl || CFG.n8nWebhookUrl) ? "pending" : "skip"
      };
      saveOrder(rec);
    }
    hideRecover();
    showReceipt(rec);
    /* 결제 완료 이벤트 — 대시보드 퍼널은 app_pay_click 의 label 'completed' 를 결제 완료로 집계한다(PayPal 과 동일).
       예전 이름 app_purchase 는 tracker/collector 허용 목록에 없어 버려졌다(2026-12-31 25회차 수정). */
    caTrack("app_pay_click", "completed");
    if (pending) {
      restoreDodoPending(pending);
      payNote("ok", T("pay.payappVerified"));
      startGeneration(rec);
    } else {
      /* 결제는 됐지만 결제 전 입력(사진·녹음·대사)이 이 브라우저에 없어 생성이 시작되지 못한 경우 */
      payNote("ok", T("pay.payappNeedInput"));
      showRecover(rec);
    }
    return rec;
  }

  /* PayApp 결제창 바로 열기(redirectpay=1)는 recvphone이 있어야 동작한다(PayApp 문서).
     문자는 보내지 않으므로(smsuse=n) 구매자 휴대폰 번호를 한 번 받아 기억해 둔다. */
  function payappPhoneDigits(raw) {
    var d = String(raw || "").replace(/[^0-9]/g, "");
    if (d.indexOf("82") === 0 && d.length >= 12 && d.length <= 13) d = "0" + d.slice(2);
    return d;
  }
  function payappPhoneValid(d) { return /^01[016789][0-9]{7,8}$/.test(String(d || "")); }
  function payappPhoneSaved() {
    try { return payappPhoneDigits(localStorage.getItem(PAYAPP_PHONE_KEY) || ""); } catch (e) { return ""; }
  }
  function payappPhoneSave(d) {
    try { localStorage.setItem(PAYAPP_PHONE_KEY, d); } catch (e) {}
  }

  function mountPayApp() {
    var host = $("#pp-host");
    if (!host) return;
    if (ppBtn) { try { ppBtn.close(); } catch (e) {} ppBtn = null; }
    host.innerHTML = "";
    var phoneWrap = document.createElement("label");
    phoneWrap.className = "payapp-phone";
    phoneWrap.setAttribute("for", "payapp-phone");
    phoneWrap.innerHTML =
      '<span class="payapp-phone-label">' + esc(T("pay.payappPhoneLabel")) + "</span>" +
      '<input class="input payapp-phone-input" type="tel" id="payapp-phone" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="' + esc(T("pay.payappPhonePh")) + '" />' +
      '<span class="payapp-phone-hint fine">' + esc(T("pay.payappPhoneHint")) + "</span>";
    host.appendChild(phoneWrap);
    var phoneInput = phoneWrap.querySelector("input");
    var phoneWarned = false;
    var savedPhone = payappPhoneSaved();
    if (savedPhone) phoneInput.value = savedPhone;
    phoneInput.addEventListener("input", function () {
      clearValidationNote();
      if (phoneWarned) { phoneWarned = false; payNote("", ""); }
    });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dodo-pay";
    btn.innerHTML = '<span aria-hidden="true">💳</span><span>' + esc(T("pay.payappBtn", { amount: krwText(payappCost(state.len, state.voice.tab === "mine")) })) + "</span>";
    btn.addEventListener("click", function () {
      if (payappBusy) return;
      if (!validate()) return;
      var phone = payappPhoneDigits(phoneInput.value);
      if (!payappPhoneValid(phone)) {
        phoneWarned = true;
        payNote("err", T(phone ? "pay.payappPhoneBad" : "pay.payappPhoneReq"));
        try { phoneInput.focus(); } catch (e) {}
        return;
      }
      payappPhoneSave(phone);
      payappBusy = true;
      payappButtonState(true);
      payNote("", T("pay.payappPreparing"));
      caTrack("app_pay_click", "click");
      if (!saveDodoPending()) {
        payappBusy = false; payappButtonState(false);
        payNote("err", T("pay.dodoStoreFail"));
        return;
      }
      var body = {
        seconds: Number(state.len),
        clone: state.voice.tab === "mine",
        returnUrl: payappReturnUrl()
      };
      fetch(payappConf().createUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.text().then(function (txt) {
          var j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = {}; }
          return { ok: r.ok, d: j };
        });
      }).then(function (res) {
        var d = res.d || {};
        if (!res.ok || !d.orderId) throw new Error(d.message || "payapp create failed");
        setPendingPayApp({ orderId: d.orderId, token: d.token, at: Date.now() });
        return loadPayAppJs().then(function () {
          PayApp.setParam("userid", d.userid);
          PayApp.setParam("shopname", d.shopname || "Dear Moment");
          PayApp.setParam("goodname", d.goodname || "Dear Moment");
          PayApp.setParam("price", String(d.amountKrw));
          PayApp.setParam("feedbackurl", d.feedbackurl);
          PayApp.setParam("returnurl", d.returnurl);
          PayApp.setParam("var1", d.orderId);
          PayApp.setParam("var2", d.token);
          /* redirectpay=1 + recvphone + shopname/goodname/price 가 있으면 lite.payapp.kr/pay 가
             "결제요청 메세지 전송" 화면 대신 결제창(www.payapp.kr, 약관→결제수단 선택)으로 바로 보낸다.
             openpaytype 은 비워 둔다 — 값이 없으면 판매자 승인 결제수단이 모두 나온다(PayApp 문서). */
          PayApp.setParam("recvphone", phone);
          PayApp.setParam("redirectpay", "1");
          PayApp.setParam("smsuse", "n");
          PayApp.setParam("checkretry", "y");
          PayApp.setParam("skip_cstpage", "y");
          var win = null;
          var origOpen = window.open;
          try {
            window.open = function () {
              var w = origOpen.apply(window, arguments);
              if (!win && w) win = w;
              return w;
            };
            PayApp.payrequest();
          } finally {
            try { window.open = origOpen; } catch (e) {}
          }
          if (!win) {
            clearPendingPayApp();
            payappBusy = false; payappButtonState(false);
            payNote("err", T("pay.payappPopupBlocked"));
            return;
          }
          payNote("", T("pay.payappConfirming"));
          watchPayAppOrder(d.orderId, d.token, { win: win, max: 100 });
        });
      }).catch(function () {
        payappBusy = false; payappButtonState(false);
        clearPendingPayApp();
        payNote("err", T("pay.payappStartFail"));
      });
    });
    host.appendChild(btn);
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  /* PayApp 결제창에서 돌아왔을 때 — 쿼리 파라미터가 iframe까지 전달된 경우 */
  function handlePayAppReturn() {
    var q; try { q = new URLSearchParams(String(window.location.search || "")); } catch (e) { return false; }
    var order = q.get("payapp_order");
    var token = q.get("payapp_token");
    var pending = readDodoPending();
    if (order && token) {
      if (pending) restoreDodoPending(pending);
      payNote("", T("pay.payappConfirming"));
      watchPayAppOrder(order, token, { max: 10 });
      return true;
    }
    /* 파라미터가 사라져도(셸 iframe 등) 이 탭에 저장해 둔 주문 번호로 결제 결과를 확인한다 */
    if (pending && pending.payapp && pending.payapp.orderId && pending.payapp.token) {
      if (Date.now() - Number(pending.payapp.at || 0) < 2 * 3600 * 1000) {
        payNote("", T("pay.payappConfirming"));
        watchPayAppOrder(pending.payapp.orderId, pending.payapp.token, { max: 20, quiet: true });
        return true;
      }
      clearPendingPayApp();
    }
    return false;
  }

  function mountPay() {
    var provider = payProvider();
    applyPayCopy(provider);
    payNote("", "");
    if (ppBtn) { try { ppBtn.close(); } catch (e) {} ppBtn = null; }
    var host = $("#pp-host");
    if (host) host.innerHTML = "";
    applyCustomLenVisibility(provider === "payapp");
    if (provider === "dodo") {
      mountDodo();
    } else if (provider === "payapp") {
      applyCloneVisible(true);
      mountPayApp();
    } else {
      applyCloneVisible(true);
      mountPayPal();
    }
    renderSummary();
  }

  /* 페이앱 결제창에서 돌아올 주소. iframe(교차 출처) 안에서는 부모의 워드프레스 셸 주소로
     돌아가게 한다 — window.top.location 접근 예외 시 iframe 단독 주소(ceptall.github.io)로
     떨어지던 결함 수정. 셸은 /dear-moment/ 하나이고, referrer 가 ceptall.co.kr 의 다른 경로를
     가리키면 그 경로(쿼리 제외)를 쓴다(referrer 정책이 origin만 보내면 기본 셸 주소). */
  function payappReturnUrl() {
    try {
      if (window.top && window.top !== window) return window.top.location.href;
    } catch (e) {}
    var shell = "https://ceptall.co.kr/dear-moment/";
    try {
      if (document.referrer) {
        var r = new URL(document.referrer);
        if (r.protocol === "https:" && r.hostname === "ceptall.co.kr" && r.pathname && r.pathname !== "/") {
          shell = r.origin + r.pathname;
        }
      }
    } catch (e) {}
    var lg = (I && I.lang) || "ko";
    if (lg !== "ko") shell += "?lang=" + encodeURIComponent(lg);
    return shell;
  }

  function dodoReturnUrl() {
    var u = location.origin + location.pathname + "?pay=dodo";
    if (TEST) u += "&test=pay";
    var lg = I.lang || "ko";
    if (lg !== "ko") u += "&lang=" + encodeURIComponent(lg);
    return u;
  }

  function saveDodoPending() {
    try {
      var pendJson = JSON.stringify({
        v: 1,
        len: String(state.len),
        mode: state.mode,
        outfit: state.outfit,
        customOutfit: state.customOutfit || "",
        expr: state.expr,
        exprCustom: state.exprCustom || "",
        photo: state.photo,
        photoSrc: state.photoSrc,
        voice: {
          tab: state.voice.tab,
          preset: state.voice.preset,
          dataUrl: state.voice.dataUrl || "",
          seconds: state.voice.seconds || 0,
          source: state.voice.source || ""
        },
        script: state.script,
        testMode: TEST,
        lang: I.lang || "ko",
        at: Date.now()
      });
      var ok = false;
      try { sessionStorage.setItem(DODO_PENDING_KEY, pendJson); ok = true; } catch (e) {}
      try { window.localStorage.setItem(PENDING_LS_KEY, pendJson); ok = true; } catch (e) {}
      return ok;
    } catch (e) { return false; }
  }

  function readDodoPending() {
    try {
      var raw = sessionStorage.getItem(DODO_PENDING_KEY);
      if (raw) { var p = JSON.parse(raw); if (p && p.v === 1) return p; }
    } catch (e) {}
    try {
      var raw2 = window.localStorage.getItem(PENDING_LS_KEY);
      if (raw2) { var q = JSON.parse(raw2); if (q && q.v === 1) return q; }
    } catch (e) {}
    return null;
  }
  function clearDodoPending() {
    try { sessionStorage.removeItem(DODO_PENDING_KEY); } catch (e) {}
    try { window.localStorage.removeItem(PENDING_LS_KEY); } catch (e) {}
  }

  function cleanDodoQuery() {
    try {
      var u = new URL(location.href);
      ["payment_id", "subscription_id", "status", "license_key", "email"].forEach(function (k) { u.searchParams.delete(k); });
      var qs = u.searchParams.toString();
      history.replaceState(null, "", u.pathname + (qs ? "?" + qs : "") + (u.hash || ""));
    } catch (e) {}
  }

  /* 결제 수단별로 바뀌는 안내 문구 슬롯 (index.html 의 id 로 찾는다) */
  var PAY_COPY_KEYS = {
    paypal: {
      ppSub: "pay.sub", ppGate: "consent.need", ppSecure: "pay.secure", ppRefund: "pay.refundNote",
      sumNote: "sum.approx", approxNote: "price.approxNote",
      cloneFee: "voice.cloneFee", cloneFeeNote: "voice.cloneFeeNote", lenCloneNote: "len.cloneNote"
    },
    dodo: {
      ppSub: "pay.dodoSub", ppGate: "pay.dodoGate", ppSecure: "pay.dodoSecure", ppRefund: "pay.refundNote",
      sumNote: "sum.approx", approxNote: "price.approxNote",
      cloneFee: "voice.cloneFee", cloneFeeNote: "voice.cloneFeeNote", lenCloneNote: "len.cloneNote"
    },
    payapp: {
      ppSub: "pay.payappSub", ppGate: "pay.payappGate", ppSecure: "pay.payappSecure", ppRefund: "pay.payappRefund",
      sumNote: "sum.payappApprox", approxNote: "price.payappNote",
      cloneFee: "voice.cloneFeeKrw", cloneFeeNote: "voice.cloneFeeNoteKrw", lenCloneNote: "len.cloneNoteKrw"
    }
  };
  var PAY_COPY_SLOTS = [
    ["ppSub", "#pp-sub"],
    ["ppGate", "#pp-gate-txt"],
    ["ppSecure", "#pp-secure"],
    ["ppRefund", "#pp-refund"],
    ["sumNote", "#sum-note"],
    ["approxNote", "#approx-note"],
    ["cloneFee", "#clone-fee"],
    ["cloneFeeNote", "#clone-fee-note"],
    ["lenCloneNote", "#len-clone-note"]
  ];
  function setCopyKey(sel, key, vars) {
    var el = $(sel);
    if (!el) return;
    el.setAttribute("data-i18n", key);
    el.textContent = T(key, vars);
  }
  function applyPayCopy(provider) {
    var map = PAY_COPY_KEYS[provider] || PAY_COPY_KEYS.paypal;
    var vars = cloneCopyVars(provider === "payapp");
    PAY_COPY_SLOTS.forEach(function (slot) {
      var cloneKey = slot[0] === "cloneFee" || slot[0] === "cloneFeeNote" || slot[0] === "lenCloneNote";
      setCopyKey(slot[1], map[slot[0]], cloneKey ? vars : null);
    });
    var cloneNote = document.getElementById("dodo-clone-note");
    if (cloneNote) cloneNote.textContent = T("voice.dodoNoClone");
  }
  function gateText() {
    var p = payProvider();
    return p === "dodo" ? T("pay.dodoGate") : p === "payapp" ? T("pay.payappGate") : T("consent.need");
  }
  /* '내 목소리' 탭 표시 — Dodo 일 때만 복제 옵션을 숨긴다 */
  function applyCloneVisible(visible) {
    var tab = $('.seg-btn[data-voice-tab="mine"]');
    var pane = $("#voice-pane-mine");
    if (tab) tab.hidden = !visible;
    if (pane && !visible) pane.hidden = true;
    var note = document.getElementById("dodo-clone-note");
    if (visible && note) note.remove();
  }
  /* 직접 설정(5~60초) 칸 — 페이앱 백엔드도 5~60초를 받으므로 두 결제 수단 모두 항상 보여 준다 */
  function applyCustomLenVisibility(forPayApp) {
    var wrap = $("#custom-len");
    if (wrap) wrap.hidden = false;
    if (forPayApp && !payappCost(state.len, false)) setLength("15");
  }

  /* Dodo "No voice cloning" — 복제 옵션을 끄면 '내 목소리' 탭을 숨긴다 */
  function applyClonePolicy() {
    if (dodoCloneEnabled()) { applyCloneVisible(true); return; }
    applyCloneVisible(false);
    var tab = $('.seg-btn[data-voice-tab="mine"]');
    if (state.voice.tab === "mine") { state.voice.tab = "ai"; renderSummary(); }
    if (!document.getElementById("dodo-clone-note")) {
      var note = document.createElement("p");
      note.id = "dodo-clone-note";
      note.className = "dodo-clone-note";
      note.textContent = T("voice.dodoNoClone");
      var host = tab && tab.parentNode ? tab.parentNode : null;
      if (host && host.parentNode) host.parentNode.insertBefore(note, host.nextSibling);
    }
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  function mountDodo() {
    var host = $("#pp-host");
    if (!host) return;
    applyPayCopy("dodo");
    applyClonePolicy();
    if (ppBtn) { try { ppBtn.close(); } catch (e) {} ppBtn = null; }
    if (!dodoConf().checkoutUrl) { payNote("err", T("pay.dodoFail")); return; }
    host.innerHTML = "";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dodo-pay";
    btn.innerHTML = '<span aria-hidden="true">💳</span><span>' + esc(T("pay.dodoBtn")) + "</span>";
    btn.addEventListener("click", function () {
      if (dodoBusy) return;
      if (!validate()) return;
      dodoBusy = true;
      btn.disabled = true;
      btn.classList.add("is-busy");
      payNote("", T("pay.dodoPreparing"));
      caTrack("app_pay_click", "click");
      if (!saveDodoPending()) {
        dodoBusy = false; btn.disabled = false; btn.classList.remove("is-busy");
        payNote("err", T("pay.dodoStoreFail"));
        return;
      }
      var body = {
        kind: "dear-moment",
        lengthSec: Number(state.len),
        cloneAddon: state.voice.tab === "mine" && dodoCloneEnabled(),
        mode: state.mode,
        lang: I.lang || "ko",
        returnUrl: dodoReturnUrl()
      };
      fetch(dodoConf().checkoutUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.text().then(function (txt) {
          var j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = {}; }
          return { ok: r.ok, d: j };
        });
      }).then(function (res) {
        var url = res.d && (res.d.checkout_url || res.d.checkoutUrl || "");
        if (!res.ok || !url) {
          dodoBusy = false; btn.disabled = false; btn.classList.remove("is-busy");
          clearDodoPending();
          payNote("err", (res.d && res.d.error) ? String(res.d.error) : T("pay.dodoFail"));
          return;
        }
        /* 같은 탭에서 결제 페이지로 이동 → 복귀 시 sessionStorage 의 대기 주문으로 이어서 생성 */
        try { (window.top || window).location.href = url; } catch (e) { window.location.href = url; }
      }).catch(function () {
        dodoBusy = false; btn.disabled = false; btn.classList.remove("is-busy");
        payNote("err", T("pay.dodoFail"));
      });
    });
    host.appendChild(btn);
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  function restoreDodoPending(p) {
    if (!p) return false;
    state.len = String(p.len || state.len);
    state.mode = p.mode || state.mode;
    state.outfit = p.outfit || state.outfit;
    state.customOutfit = p.customOutfit || "";
    state.expr = p.expr || state.expr;
    state.exprCustom = p.exprCustom || "";
    state.photo = p.photo || null;
    state.photoSrc = p.photoSrc || "";
    state.script = p.script || "";
    state.consent = true;
    state.voice = {
      tab: (p.voice && p.voice.tab) || "ai",
      preset: (p.voice && p.voice.preset) || state.voice.preset,
      /* 복원된 녹음·업로드도 validate() 가 '이미 있음'으로 보도록 파일 표시를 함께 되살린다 */
      file: (p.voice && p.voice.dataUrl) ? { name: p.voice.source === "record" ? "recording" : "voice", size: 0, seconds: (p.voice && p.voice.seconds) || 0 } : null,
      dataUrl: (p.voice && p.voice.dataUrl) || "",
      seconds: (p.voice && p.voice.seconds) || 0,
      source: (p.voice && p.voice.source) || ""
    };
    if (state.voice.tab === "mine" && dodoActive() && !dodoCloneEnabled()) state.voice.tab = "ai";
    var ta = $("#script"); if (ta) ta.value = state.script;
    var oc = $("#outfit-custom"); if (oc) oc.value = state.customOutfit;
    var ec = $("#expr-custom"); if (ec) ec.value = state.exprCustom;
    var chk = $("#consent"); if (chk) chk.checked = true;
    setMode(state.mode);
    setOutfit(state.outfit);
    setExpr(state.expr);
    setVoiceTab(state.voice.tab);
    setVoicePresetSilent(state.voice.preset);
    setLength(state.len);
    renderPhoto();
    renderCounter();
    renderGate();
    renderAll();
    return true;
  }

  function handleDodoReturn() {
    var q = null;
    try { q = new URLSearchParams(String(window.location.search || "")); } catch (e) { return; }
    var pid = q.get("payment_id") || "";
    if (!pid) return;
    var st = String(q.get("status") || "").toLowerCase();
    cleanDodoQuery();
    if (st && st !== "succeeded") {
      clearDodoPending();
      payNote("err", T("pay.dodoNotPaid", { status: st || "-" }));
      return;
    }
    var base = (dodoConf().verifyUrl || "").trim();
    if (!base) { payNote("err", T("pay.dodoVerifyFail")); return; }
    payNote("", T("pay.dodoVerifying"));
    var vurl = base + (base.indexOf("?") >= 0 ? "&" : "?") +
      "payment_id=" + encodeURIComponent(pid) + "&app=dear-moment";
    fetch(vurl, { method: "GET" }).then(function (r) {
      return r.text().then(function (txt) {
        var j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch (e) {}
        return j;
      });
    }).then(function (d) {
      if (!d || d.paid !== true) {
        payNote("err", T("pay.dodoVerifyFail"));
        return;
      }
      var pend = readDodoPending();
      clearDodoPending();
      var len = Number((pend && pend.len) || d.length_sec || state.len) || Number(state.len);
      var usd = (d.amount_usd != null && d.amount_usd !== "") ? String(d.amount_usd) : price(len);
      var at = d.created_at ? new Date(d.created_at) : new Date();
      if (isNaN(at.getTime())) at = new Date();
      var order = {
        provider: "dodo",
        orderId: "DM" + len + "-" + Date.now().toString(36),
        captureId: pid,
        payerId: "",
        status: "COMPLETED",
        amount: usd,
        currency: "USD",
        lengthSec: len,
        mode: (pend && pend.mode) || state.mode,
        at: at.toISOString(),
        webhook: "skip",
        dodoPaymentId: pid
      };
      if (!pend) {
        saveOrder(order);
        showReceipt(order);
        payNote("err", T("pay.dodoNoPending"));
        return;
      }
      restoreDodoPending(pend);
      saveOrder(order);
      showReceipt(order);
      payNote("ok", T("pay.dodoVerified"));
      startGeneration(order);
    }).catch(function () {
      payNote("err", T("pay.dodoVerifyFail"));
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
    dmMirrorOrders();
    state.lastOrder = order;
  }

  /* ---------- 생성 요청 · 진행률 · 결과 ---------- */
  function buildPayload(order) {
    var isMine = state.voice.tab === "mine";
    /* 샘플 사진(images/sample-a.jpg)은 상대 경로라서 생성 서버가 읽을 수 있는 절대 URL 로 보낸다 */
    var photoOut = state.photoSrc;
    if (photoOut && !/^(data:|https?:)/i.test(photoOut)) {
      try { photoOut = new URL(photoOut, window.location.href).href; } catch (e) {}
    }
    return {
      type: "dear_moment.order",
      orderId: order.orderId,
      captureId: order.captureId,
      provider: order.provider || "",
      payappOrderId: order.payappOrderId || "",
      dodoPaymentId: order.dodoPaymentId || undefined,
      clone: (typeof order.clone !== "undefined") ? !!order.clone : undefined,
      status: order.status,
      amount: order.amount,
      amountKrw: order.amountKrw || undefined,
      currency: order.currency,
      lengthSec: order.lengthSec,
      durationSec: order.lengthSec,
      mode: order.mode,
      outfit: state.outfit,
      outfitCustom: state.outfit === "custom" ? state.customOutfit : "",
      expression: state.expr,
      expressionCustom: state.expr === "custom" ? (state.exprCustom || "") : "",
      voiceMode: isMine ? (state.voice.source === "record" ? "record" : "upload") : "preset",
      voicePreset: state.voice.preset,
      script: state.script,
      lang: I.lang,
      imageDataUrl: photoOut,
      audioDataUrl: isMine ? (state.voice.dataUrl || "") : "",
      testMode: TEST || undefined,
      engine: (CFG.engine && CFG.engine.provider) || "fal.ai",
      engineConnected: !!(CFG.engine && CFG.engine.connected),
      createdAt: order.at
    };
  }

  function saveJobToOrder(job, videoUrl) {
    if (!job) return;
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].orderId === job.orderId) {
        state.orders[i].jobId = job.jobId;
        if (job.startedAt) state.orders[i].jobStartedAt = job.startedAt;
        if (videoUrl) {
          state.orders[i].videoUrl = videoUrl;
          state.orders[i].videoAt = new Date().toISOString();
        }
      }
    }
    persistOrders();
  }

  function genEl(id) { return $("#" + id); }
  var genPctVal = 0;
  var genTimer = null;
  var genStartAt = 0;
  function setGenBar(pct) {
    genPctVal = Math.max(0, Math.min(100, pct));
    var b = genEl("gen-bar"), t = genEl("gen-pct");
    if (b) b.style.width = genPctVal + "%";
    if (t) t.textContent = Math.round(genPctVal) + "%";
  }
  function setGenErr(msg) { var e = genEl("gen-err"); if (e) e.textContent = msg || ""; }
  function setGenNote(msg) { var n = genEl("gen-sub"); if (n) n.textContent = msg || T("gen.sub"); }
  function setGenStageText(titleKey, subKey) {
    var t = genEl("gen-title"); if (t) { t.setAttribute("data-i18n", titleKey); t.textContent = T(titleKey); }
    var s = genEl("gen-sub"); if (s) { s.setAttribute("data-i18n", subKey); s.textContent = T(subKey); }
  }
  function fmtClock(ms) {
    var sec = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(sec / 60);
    return (m < 10 ? "0" : "") + m + ":" + (sec % 60 < 10 ? "0" : "") + (sec % 60);
  }
  function tickGenClock() {
    var el = genEl("gen-elapsed");
    if (el) el.textContent = fmtClock(Date.now() - (genStartAt || Date.now()));
  }
  function stopGenClock() { if (genTimer) { clearInterval(genTimer); genTimer = null; } }
  function startGenClock() {
    if (!genStartAt) genStartAt = Date.now();
    stopGenClock();
    tickGenClock();
    genTimer = setInterval(tickGenClock, 1000);
  }
  /* 진행 단계: 2=AI 목소리·대사 준비(생성 요청) · 3=영상 합성·렌더링(완료 대기) · 4=완성. 1단계(결제 확인 완료)는 바로 지나간다 */
  function genStage(stage) {
    var p = genEl("gen-panel"); if (p) { p.hidden = false; p.classList.remove("is-failed"); p.classList.toggle("is-done", stage >= 4); }
    var s = [genEl("gen-s1"), genEl("gen-s2"), genEl("gen-s3"), genEl("gen-s4")];
    for (var i = 0; i < 4; i++) {
      if (!s[i]) continue;
      s[i].className = (i + 1 < stage) ? "is-done" : (i + 1 === stage ? "is-on" : "");
    }
    var bar = genEl("gen-bar-wrap");
    var keep = genEl("gen-keep");
    if (stage >= 4) {
      setGenStageText("gen.doneTitle", "gen.doneSub");
      setGenBar(100);
      if (bar) bar.classList.remove("is-live");
      if (keep) keep.hidden = true;
      stopGenClock();
      return;
    }
    if (bar) bar.classList.add("is-live");
    if (keep) keep.hidden = false;
    setGenStageText("gen.title", stage === 3 ? "gen.sub3" : "gen.sub2");
    if (stage === 2) setGenBar(Math.max(genPctVal, 6));
    if (stage === 3) setGenBar(Math.max(genPctVal, 30));
    startGenClock();
  }
  function genReset() {
    var p = genEl("gen-panel"); if (p) { p.hidden = false; p.classList.remove("is-failed"); p.classList.remove("is-done"); }
    var r = genEl("gen-result"); if (r) r.hidden = true;
    var v = genEl("gen-video");
    if (v) { try { v.pause(); } catch (e) {} v.removeAttribute("src"); if (v.load) { try { v.load(); } catch (e) {} } }
    var rw = genEl("gen-retry-wrap"); if (rw) rw.hidden = true;
    setGenErr("");
    setGenBar(0);
    stopGenClock();
    genStartAt = Date.now();
    var el = genEl("gen-elapsed"); if (el) el.textContent = "00:00";
    var keep = genEl("gen-keep"); if (keep) keep.hidden = false;
  }
  /* 실패 원인을 화면에 짧게 표시: 서버 errorCode · HTTP 상태 · 네트워크 오류 메시지 */
  function genErrCode(d) {
    if (!d) return "";
    var c = d.errorCode || "";
    if (!c && d.detail && typeof d.detail === "object" && d.detail.errorCode) c = d.detail.errorCode;
    if (!c && typeof d.networkError !== "undefined") c = String(d.networkError).slice(0, 48);
    var st = (typeof d.httpStatus === "number") ? d.httpStatus : 0;
    var out = [];
    if (c) out.push(String(c));
    if (st) out.push("HTTP " + st);
    return out.length ? "[" + out.join(" · ") + "]" : "";
  }
  function genFail(msg, detail) {
    stopGenClock();
    var p = genEl("gen-panel"); if (p) p.classList.add("is-failed");
    var bar = genEl("gen-bar-wrap"); if (bar) bar.classList.remove("is-live");
    setGenStageText("gen.failedTitle", "gen.failedSub");
    var code = genErrCode(detail);
    setGenErr((msg || T("gen.fail")) + (code ? " " + code : ""));
    var rw = genEl("gen-retry-wrap"); if (rw) rw.hidden = false;
    if (detail) { try { console.warn("dear-moment engine:", detail); } catch (e) {} }
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }
  function engineMessage(d) {
    var s = JSON.stringify(d || {}).toLowerCase();
    if (s.indexOf("balance") >= 0 || s.indexOf("credit") >= 0 || s.indexOf("quota") >= 0) return T("gen.noCredit");
    return T("gen.fail");
  }
  function onJobDone(videoUrl) {
    genStage(4);
    setGenErr("");
    var r = genEl("gen-result"); if (r) r.hidden = false;
    var v = genEl("gen-video"); if (v) v.src = videoUrl;
    var a = genEl("gen-dl");
    if (a) {
      a.href = videoUrl;
      a.setAttribute("download", "dear-moment-" + ((state.job && state.job.orderId) || "video") + ".mp4");
    }
    if (state.job) {
      state.job.videoUrl = videoUrl;
      saveJobToOrder(state.job, videoUrl);
    }
    if (state.lastOrder) state.lastOrder.videoUrl = videoUrl;
    renderOrders();
    try { if (r) r.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  function startGeneration(order) {
    var url = (CFG.generateUrl || CFG.n8nWebhookUrl || "").trim();
    genReset();
    if (!url) { genFail(T("receipt.webhookSkip")); return; }
    genStage(2);
    try { scrollToTarget(genEl("gen-panel")); } catch (e) {}
    var ctrl = null;
    try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
    var timer = null;
    if (ctrl) timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 180000);
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload(order)),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.text().then(function (txt) {
        var j = {};
        try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = {}; }
        return { ok: r.ok, status: r.status, data: j };
      });
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      var d = (res && res.data) || {};
      if (typeof d.httpStatus === "undefined" && res && res.status) d.httpStatus = res.status;
      if (d.ok === true && d.status === "completed" && d.videoUrl) {
        setWebhook("sent");
        state.job = { jobId: "test-" + order.orderId, orderId: order.orderId, videoUrl: "" };
        var vurl = d.videoUrl;
        try { vurl = new URL(vurl, window.location.href).href; } catch (e) {}
        onJobDone(vurl);
        return;
      }
      if (d.ok === true && d.jobId) {
        state.job = { jobId: d.jobId, orderId: order.orderId, startedAt: Date.now(), videoUrl: "", stage: "video" };
        setWebhook("sent");
        saveJobToOrder(state.job);
        genStage(3);
        pollJob(0);
        return;
      }
      setWebhook("fail");
      genFail(engineMessage(d), d);
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      setWebhook("fail");
      genFail(T("gen.netFail"), { networkError: (err && err.message) || String(err || "network") });
    });
  }

  /* 생성 실패: 실패한 jobId 를 주문에서 지워, '다시 시도'가 같은 실패 job을 재조회하지 않고
     추가 결제 없이 새로 생성 요청(같은 결제 주문 재사용)을 보낼 수 있게 한다. */
  function clearFailedJob() {
    var job = state.job;
    var oid = job && job.orderId;
    state.job = null;
    if (!oid) return;
    var hit = false;
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].orderId === oid) {
        delete state.orders[i].jobId;
        delete state.orders[i].jobStartedAt;
        state.orders[i].webhook = "fail";
        hit = true;
      }
    }
    if (state.lastOrder && state.lastOrder.orderId === oid) {
      delete state.lastOrder.jobId;
      delete state.lastOrder.jobStartedAt;
      state.lastOrder.webhook = "fail";
    }
    if (hit || state.lastOrder) { try { persistOrders(); } catch (e) {} }
  }

  function pollJob(attempt) {
    var job = state.job;
    if (!job || !job.jobId) return;
    var base = (CFG.statusUrl || CFG.n8nStatusUrl || "").trim();
    if (!base) return;
    var url = base + (base.indexOf("?") >= 0 ? "&" : "?") + "jobId=" + encodeURIComponent(job.jobId);
    fetch(url, { method: "GET" })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (d) {
        d = d || {};
        if (d.status === "completed" && d.videoUrl) { onJobDone(d.videoUrl); return; }
        if (d.status === "failed") { clearFailedJob(); genFail(d.errorCode === "script_too_short" ? T("gen.tooShort") : T("gen.failed"), d); return; }
        if (Date.now() - job.startedAt > (CFG.statusTimeoutMs || 600000)) { genFail(T("gen.timeout"), d); return; }
        var elapsed = Date.now() - (genStartAt || Date.now());
        setGenBar(Math.max(genPctVal, 30 + Math.min(60, Math.round((elapsed / 120000) * 60))));
        setTimeout(function () { pollJob(attempt + 1); }, CFG.statusPollMs || 5000);
      })
      .catch(function () {
        if (Date.now() - job.startedAt > (CFG.statusTimeoutMs || 600000)) { genFail(T("gen.timeout")); return; }
        setTimeout(function () { pollJob(attempt + 1); }, Math.min(15000, (CFG.statusPollMs || 5000) * 2));
      });
  }

  function downloadVideo(e) {
    /* href="#" 로 두면 영상 준비 전에 누를 때 화면이 맨 위(첫 화면)로 튄다 */
    if (e) e.preventDefault();
    var url = (state.job && state.job.videoUrl) || (state.lastOrder && state.lastOrder.videoUrl) || "";
    if (!url) return;
    var name = "dear-moment-" + ((state.job && state.job.orderId) || (state.lastOrder && state.lastOrder.orderId) || "video") + ".mp4";
    fetch(url, { mode: "cors" }).then(function (r) { return r.blob(); }).then(function (b) {
      var u = URL.createObjectURL(b);
      var a = document.createElement("a");
      a.href = u;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(u); if (a.parentNode) a.parentNode.removeChild(a); }, 5000);
    }).catch(function () {
      try { window.open(url, "_blank", "noopener"); } catch (err) {}
    });
  }

  function copyVideoLink() {
    var url = (state.job && state.job.videoUrl) || (state.lastOrder && state.lastOrder.videoUrl) || "";
    if (!url) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { payNote("ok", T("gen.copied")); }, function () { payNote("err", T("gen.copyFail")); });
        return;
      }
    } catch (e) {}
    payNote("err", T("gen.copyFail"));
  }

  function setWebhook(st) {
    if (state.lastOrder) { state.lastOrder.webhook = st; persistOrders(); }
    var msg = st === "sent" ? T("receipt.webhookSent") : st === "fail" ? T("receipt.webhookFail") : T("receipt.webhookSkip");
    var el = $("#rc-webhook");
    if (el) { el.textContent = msg; el.className = "rc-webhook is-" + st; }
  }

  /* ---------- 영수증 ---------- */
  function orderAmountHtml(o) {
    if (o && o.provider === "payapp" && Number(o.amountKrw) > 0) return esc(krwText(o.amountKrw));
    return "$" + esc(o.amount) + " " + esc(o.currency || "USD") + approxInline(o.amount);
  }
  function showReceipt(order) {
    var card = $("#receipt-card");
    if (!card) return;
    card.hidden = false;
    $("#rc-sub").textContent = T("receipt.sub");
    $("#rc-id").textContent = order.orderId || "—";
    $("#rc-amount").innerHTML = orderAmountHtml(order);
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
    $("#rc-amount").innerHTML = orderAmountHtml(o);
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
      var priceLabel = (o.provider === "payapp" && Number(o.amountKrw) > 0) ? krwText(o.amountKrw) : ("$" + o.amount);
      var line = T("orders.item", { len: o.lengthSec, mode: mode, price: priceLabel });
      var play = o.videoUrl
        ? '<a class="o-play" href="' + esc(o.videoUrl) + '" target="_blank" rel="noopener" aria-label="MP4">▶</a>'
        : "";
      return '<li><span class="o-len">' + esc(o.lengthSec) + "<small>" + esc(T("unit.sec")) + "</small></span>" +
        '<span class="o-body"><b>' + esc(mode) + "</b><span>" + esc(line) + " · " + esc(I.dateLabel(o.at)) + "</span></span>" +
        play +
        '<span class="o-amt">' + esc(priceLabel) + "</span></li>";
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
    trackPreview("demo");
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

  /* ---------- 내 목소리 녹음 ---------- */
  var rec = { mr: null, stream: null, chunks: [], timer: null, sec: 0, mime: "" };

  function recErr(msg, showAlt) {
    var e = $("#rec-err");
    if (e) e.textContent = msg || "";
    var alt = $("#rec-alt");
    if (alt) {
      var show = !!msg && !!showAlt;
      if (show) {
        var a = $("#rec-open");
        if (a) { try { a.href = location.href; } catch (err) {} }
      }
      alt.hidden = !show;
    }
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (err) {} }
  }
  function fmtSec(n) {
    var s = Math.max(0, Math.round(n));
    return (s < 60 ? "00:" : "01:") + (s % 60 < 10 ? "0" : "") + (s % 60);
  }
  function micOk() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }
  function isIOSDevice() {
    var ua = navigator.userAgent || "";
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }
  function isInAppBrowser() {
    var ua = navigator.userAgent || "";
    return /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps|Snapchat|TikTok|WhatsApp|MicroMessenger|;\s*wv\)/i.test(ua);
  }
  function isEmbedded() {
    try { return !!(window.parent && window.parent !== window); } catch (e) { return true; }
  }
  function micPolicyBlocked() {
    try {
      if (document.featurePolicy && document.featurePolicy.allowsFeature) {
        return !document.featurePolicy.allowsFeature("microphone");
      }
    } catch (e) {}
    return false;
  }
  function pickMime() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return "";
    /* iOS Safari는 audio/mp4(AAC)만, Android Chrome은 audio/webm(Opus)을 지원한다 */
    var webm = ["audio/webm;codecs=opus", "audio/webm"];
    var mp4 = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4"];
    var ogg = ["audio/ogg;codecs=opus"];
    var list = isIOSDevice() ? mp4.concat(webm, ogg) : webm.concat(mp4, ogg);
    for (var i = 0; i < list.length; i++) {
      try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return "";
  }
  function micErrKind(err) {
    var name = (err && err.name) || "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") return "denied";
    if (name === "NotFoundError" || name === "DevicesNotFoundError") return "noMic";
    if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
    return "fail";
  }
  function stopStream(s) {
    try { if (s) s.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
  }
  function getMic() {
    var md = navigator.mediaDevices;
    return md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch(function (e) {
      /* 일부 기기가 두 옵션을 거부하면 기본 오디오로 한 번 더 */
      if (e && (e.name === "OverconstrainedError" || e.name === "ConstraintNotSatisfiedError" || e.name === "TypeError")) {
        return md.getUserMedia({ audio: true });
      }
      throw e;
    });
  }
  function recUI(mode) {
    var start = $("#rec-start"), stop = $("#rec-stop"), again = $("#rec-again"), live = $("#rec-live");
    if (start) start.hidden = mode === "recording";
    if (stop) stop.hidden = mode !== "recording";
    if (again) again.hidden = !(mode === "ready" || mode === "stopped");
    if (live) live.hidden = mode !== "recording";
  }
  function showRecAudio(url) {
    var a = $("#rec-audio");
    if (!a || !url) return;
    a.src = url;
    a.hidden = false;
  }
  function startRec() {
    recErr("");
    if (!micOk()) { recErr(T("rec.noSupport"), isEmbedded() || isInAppBrowser()); return; }
    var embedded = isEmbedded();
    var inapp = isInAppBrowser();
    /* 교차 출처 iframe에 allow="microphone" 위임이 없으면 브라우저 권한 요청 전에 막힌다 */
    if (micPolicyBlocked()) { recErr(T("rec.embedded"), true); return; }
    getMic().then(function (stream) {
      rec.stream = stream;
      var mr;
      var mime = pickMime();
      try { mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
      catch (e) { try { mr = new MediaRecorder(stream); } catch (e2) { stopStream(stream); rec.stream = null; recErr(T("rec.fail"), false); return; } }
      rec.mr = mr;
      rec.mime = mr.mimeType || mime || "";
      rec.chunks = [];
      rec.sec = 0;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) rec.chunks.push(e.data); };
      mr.onstop = finishRec;
      mr.onerror = function () { if (rec.timer) { clearInterval(rec.timer); rec.timer = null; } stopStream(rec.stream); rec.stream = null; rec.mr = null; recUI("ready"); recErr(T("rec.fail"), false); };
      try { mr.start(250); } catch (e) { stopStream(stream); rec.stream = null; rec.mr = null; recErr(T("rec.fail"), false); return; }
      rec.timer = setInterval(tickRec, 1000);
      tickRec();
      recUI("recording");
      if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
    }).catch(function (err) {
      var kind = micErrKind(err);
      var msg;
      if (kind === "denied") {
        if (inapp) msg = T("rec.inapp");
        else msg = T("rec.denied");
      } else if (kind === "noMic") msg = T("rec.noMic");
      else if (kind === "busy") msg = T("rec.busy");
      else msg = T("rec.fail");
      recErr(msg, inapp || (embedded && kind === "denied"));
    });
  }
  function tickRec() {
    rec.sec += 1;
    var t = $("#rec-time");
    if (t) t.textContent = fmtSec(rec.sec);
    if (rec.sec >= 60) stopRec();
  }
  function stopRec() {
    if (rec.timer) { clearInterval(rec.timer); rec.timer = null; }
    var mr = rec.mr;
    if (mr && mr.state !== "inactive") { try { mr.stop(); } catch (e) {} }
    recUI("stopped");
  }
  function finishRec() {
    if (rec.timer) { clearInterval(rec.timer); rec.timer = null; }
    stopStream(rec.stream);
    rec.stream = null;
    rec.mr = null;
    var blobType = rec.mime || (rec.chunks[0] && rec.chunks[0].type) || "audio/webm";
    var blob = new Blob(rec.chunks, { type: blobType });
    rec.chunks = [];
    rec.mime = "";
    var sec = rec.sec;
    if (!blob.size) { recErr(T("rec.fail"), false); recUI("ready"); return; }
    decodeToWav(blob).then(function (res) {
      if (!res || !res.dataUrl) throw new Error("decode-empty");
      var dur = res.seconds || sec;
      showRecAudio(res.dataUrl);
      if (dur < 9.5) {
        recErr(T("rec.tooShort", { s: Math.round(dur) }), false);
        recUI("ready");
        return;
      }
      recErr("");
      acceptVoice({ name: "recording.wav", dataUrl: res.dataUrl, seconds: dur, source: "record" });
      recUI("ready");
    }).catch(function () {
      /* Safari 등에서 디코딩이 실패하면 원본 녹음 파일(m4a/webm)을 그대로 올린다 */
      var fr = new FileReader();
      fr.onload = function () {
        var dataUrl = String(fr.result || "");
        if (!dataUrl) { recErr(T("rec.fail"), false); recUI("ready"); return; }
        showRecAudio(dataUrl);
        if (sec < 9.5) { recErr(T("rec.tooShort", { s: Math.round(sec) }), false); recUI("ready"); return; }
        recErr("");
        acceptVoice({ name: /mp4/.test(blobType) ? "recording.m4a" : "recording.webm", dataUrl: dataUrl, seconds: sec, source: "record" });
        recUI("ready");
      };
      fr.onerror = function () { recErr(T("rec.fail"), false); recUI("ready"); };
      fr.readAsDataURL(blob);
    });
  }
  function mixToMono(buf) {
    var n = buf.length, chs = buf.numberOfChannels || 1;
    var out = new Float32Array(n);
    for (var c = 0; c < chs; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < n; i++) out[i] += d[i] / chs;
    }
    return out;
  }
  function resampleTo(data, from, to) {
    if (!from || from === to) return data;
    var ratio = to / from;
    var len = Math.max(1, Math.round(data.length * ratio));
    var out = new Float32Array(len);
    for (var i = 0; i < len; i++) {
      var pos = i / ratio;
      var i0 = Math.floor(pos);
      var i1 = Math.min(data.length - 1, i0 + 1);
      var f = pos - i0;
      out[i] = (data[i0] || 0) * (1 - f) + (data[i1] || 0) * f;
    }
    return out;
  }
  function abToBase64(buf) {
    var bytes = new Uint8Array(buf), bin = "", step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return window.btoa(bin);
  }
  function toWavDataUrl(data, rate) {
    var n = data.length;
    var buf = new ArrayBuffer(44 + n * 2);
    var view = new DataView(buf);
    var put = function (off, s) { for (var i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    put(0, "RIFF"); view.setUint32(4, 36 + n * 2, true); put(8, "WAVE");
    put(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    put(36, "data"); view.setUint32(40, n * 2, true);
    var off = 44;
    for (var i = 0; i < n; i++, off += 2) {
      var s = Math.max(-1, Math.min(1, data[i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return "data:audio/wav;base64," + abToBase64(buf);
  }
  function decodeToWav(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { reject(new Error("no-audio-context")); return; }
        var ctx = new AC();
        try { if (ctx.state === "suspended" && ctx.resume) { var rp = ctx.resume(); if (rp && rp.catch) rp.catch(function () {}); } } catch (e) {}
        var done = function () { try { ctx.close(); } catch (e) {} };
        try {
          ctx.decodeAudioData(fr.result.slice(0), function (buf) {
            try {
              var mono = mixToMono(buf);
              var res = resampleTo(mono, buf.sampleRate, 16000);
              resolve({ dataUrl: toWavDataUrl(res, 16000), seconds: buf.duration });
            } catch (e) { reject(e); }
            done();
          }, function (e) { reject(e); done(); });
        } catch (e) { reject(e); done(); }
      };
      fr.onerror = function () { reject(new Error("read-fail")); };
      fr.readAsArrayBuffer(blob);
    });
  }

  /* ---------- 감정 샘플 대본 ---------- */
  function selectGuide(k) {
    state.guide = k;
    $$("#guide-list .guide").forEach(function (b) {
      var on = b.getAttribute("data-guide") === k;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function useGuide() {
    if (!state.guide) return;
    var txt = T("guide." + state.guide + ".s");
    if (!txt) return;
    state.script = txt;
    var ta = $("#script");
    if (ta) ta.value = txt;
    var se = $("#script-err"); if (se) se.textContent = "";
    var ok = $("#guide-ok");
    if (ok) { ok.hidden = false; setTimeout(function () { ok.hidden = true; }, 2600); }
    renderCounter();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  function mountTestBadge() {
    if (!TEST) return;
    var b = document.createElement("div");
    b.className = "test-badge";
    b.textContent = payProvider() === "paypal" ? "[결제 테스트 모드 · $0.10]" : "[결제 테스트 모드]";
    document.body.appendChild(b);
  }

  /* ---------- 이어서 확인 ---------- */
  function maybeResume() {
    var o = state.orders[0];
    if (!o || !o.jobId || o.videoUrl) return;
    if (Date.now() - new Date(o.at).getTime() > 6 * 3600 * 1000) return;
    state.lastOrder = o;
    showReceipt(o);
    state.job = { jobId: o.jobId, orderId: o.orderId, startedAt: Number(o.jobStartedAt) || (Date.now() - 30000), videoUrl: "" };
    genStartAt = state.job.startedAt;
    genStage(3);
    pollJob(0);
  }

  function verifyPayAppOrder(orderId, token) {
    var base = payappConf().verifyUrl;
    if (!base || !orderId || !token) return Promise.reject(new Error("no-verify"));
    return fetch(base + "?orderId=" + encodeURIComponent(orderId) + "&token=" + encodeURIComponent(token))
      .then(function (r) {
        return r.text().then(function (txt) {
          var j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch (e) {}
          return (r.ok && j && j.ok) ? j : null;
        });
      });
  }

  /* 결제는 확인됐는데 생성 요청이 시작되지 못한 주문(새 창·새로고침으로 입력이 끊긴 경우) 복구.
     입력(pending)이 남아 있으면 그대로 이어서 생성을 시작하고, 없으면 재입력 안내(복구 카드)를 띄운다. */
  function maybeRecoverPaid() {
    var o = state.orders[0];
    if (!o || o.videoUrl || o.jobId) return;
    if (o.webhook !== "pending" && o.webhook !== "fail") return;
    var t = new Date(o.at).getTime();
    if (!(t > 0) || Date.now() - t > 24 * 3600 * 1000) return;
    state.lastOrder = o;
    var pend = readDodoPending();
    var pa = pend && pend.payapp;
    var sameOrder = !!(pa && pa.orderId && pa.token && (!o.payappOrderId || o.payappOrderId === pa.orderId));
    if (sameOrder) {
      showReceipt(o);
      verifyPayAppOrder(pa.orderId, pa.token).then(function (d) {
        if (d && d.paid) {
          if (d.seconds) o.lengthSec = Number(d.seconds);
          if (typeof d.clone !== "undefined" && d.clone !== null) o.clone = !!d.clone;
          o.payappOrderId = pa.orderId;
          persistOrders();
          restoreDodoPending(pend);
          showReceipt(o);
          payNote("ok", T("pay.payappVerified"));
          startGeneration(o);
        } else {
          showReceipt(o);
          showRecover(o);
        }
      }, function () { showReceipt(o); showRecover(o); });
      return;
    }
    showReceipt(o);
    showRecover(o);
  }

  function hideRecover() {
    var p = genEl("recover-panel"); if (p) p.hidden = true;
    state.recoverOrder = null;
  }
  function showRecover(o) {
    var p = genEl("recover-panel");
    if (!p) return;
    state.recoverOrder = o || state.lastOrder || null;
    p.hidden = false;
    var line = genEl("recover-order");
    if (line && o) {
      var amt = (o.provider === "payapp" && Number(o.amountKrw) > 0) ? krwText(o.amountKrw) : ("$" + o.amount);
      line.textContent = T("recover.orderInfo", { id: o.orderId || "-", amount: amt });
    }
    if (o) {
      /* 예전 기록(복제 여부를 저장하지 않던 버전)은 결제 금액으로 길이·복제 조건을 먼저 추정한다 */
      if (typeof o.clone === "undefined" && o.provider === "payapp" && Number(o.amountKrw) > 0) {
        var lc = payappLenFromKrw(o.amountKrw, true);
        if (lc) { o.clone = true; o.lengthSec = Number(lc); }
      }
      /* 결제한 조건(길이·목소리 복제)에 맞춰 폼을 맞춰 둔다 — 다시 고를 필요 없이 같은 조건으로 만든다 */
      if (o.lengthSec) setLength(String(o.lengthSec));
      if (o.clone && state.voice.tab !== "mine") setVoiceTab("mine");
      try { renderReceipt(); } catch (e) {}
    }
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
    var exInput = $("#expr-custom");
    if (exInput) {
      exInput.addEventListener("input", function (e) {
        state.exprCustom = e.target.value.slice(0, 80);
        var ee = $("#expr-err"); if (ee) ee.textContent = "";
        clearValidationNote();
        renderSummary();
      });
    }

    // 목소리
    $$(".seg-btn").forEach(function (b) {
      b.addEventListener("click", function () { setVoiceTab(b.getAttribute("data-voice-tab")); });
    });
    $$("#voice-grid .voice").forEach(function (b) {
      b.addEventListener("click", function () { setVoicePreset(b.getAttribute("data-voice")); });
    });
    $$("#voice-grid .v-play").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        togglePreview(b);
      });
      b.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          e.stopPropagation();
          togglePreview(b);
        }
      });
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
      clearValidationNote();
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
      clearValidationNote();
    });
    $("#pp-gate").addEventListener("click", function () {
      var w = $("#consent-wrap");
      if (w) w.classList.add("is-shake");
      setTimeout(function () { if (w) w.classList.remove("is-shake"); }, 700);
      validationNote = true;
      payNote("err", gateText());
      if (w) { markMissing([w]); scrollToTarget(w); }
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
    $("#pl-btn").addEventListener("click", function () { trackPreview("player"); togglePlay(); });
    $("#demo-free").addEventListener("click", startDemo);
    $("#demo-close").addEventListener("click", closeDemo);
    $("#demo-card").addEventListener("mouseenter", function () { if (state.playing) return; });

    // 히어로 가격·CTA — 사진 단계(01)로 이동 / 무료 데모 미리보기
    var heroStart = $("#hero-start");
    if (heroStart) heroStart.addEventListener("click", function () {
      scrollToTarget($("#step-photo"));
    });
    var heroDemo = $("#hero-demo");
    if (heroDemo) heroDemo.addEventListener("click", function () {
      startDemo();
      setTimeout(function () { scrollToTarget($("#demo-card")); }, 80);
    });

    // 내 목소리 녹음
    $("#rec-start").addEventListener("click", function () { startRec(); });
    $("#rec-stop").addEventListener("click", function () { stopRec(); });
    $("#rec-again").addEventListener("click", function () {
      recErr("");
      var a = $("#rec-audio"); if (a) { a.hidden = true; a.removeAttribute("src"); }
      startRec();
    });

    // 감정 샘플 대본
    $$("#guide-list .guide").forEach(function (b) {
      b.addEventListener("click", function () { selectGuide(b.getAttribute("data-guide")); });
    });
    $("#guide-use").addEventListener("click", useGuide);

    // 직접 설정(초) 슬라이더 · 숫자 입력
    var rng = $("#clen-range");
    if (rng) rng.addEventListener("input", function (e) { setLength(e.target.value); });
    var num = $("#clen-num");
    if (num) {
      num.addEventListener("input", function (e) {
        var v = e.target.value;
        if (v === "") return;
        setLength(v);
      });
      num.addEventListener("blur", function (e) {
        var v = clampSec(e.target.value);
        e.target.value = v;
        setLength(v);
      });
    }

    // 결과물 · 다시 확인
    var gr = $("#gen-retry");
    if (gr) gr.addEventListener("click", function () {
      if (state.job && state.job.jobId) { setGenErr(""); genStage(3); pollJob(0); return; }
      var ro = state.lastOrder;
      if (!ro) return;
      if (!state.photoSrc) { showRecover(ro); return; }
      setGenErr("");
      hideRecover();
      startGeneration(ro);
    });
    var rs = $("#recover-start");
    if (rs) rs.addEventListener("click", function () {
      var ro = state.recoverOrder || state.lastOrder;
      if (!ro) return;
      if (ro.lengthSec) setLength(String(ro.lengthSec));
      if (ro.clone) setVoiceTab("mine");
      if (!validate()) return;
      hideRecover();
      state.lastOrder = ro;
      payNote("ok", T("recover.started"));
      startGeneration(ro);
    });
    var gd = $("#gen-dl");
    if (gd) gd.addEventListener("click", downloadVideo);
    var gc = $("#gen-copy");
    if (gc) gc.addEventListener("click", copyVideoLink);

    // 히어로 예시 영상(실제 생성본)
    var hv = $("#hero-video"), hp = $("#hero-play"), hstage = $("#hero-stage");
    if (hv && hp && hstage) {
      hp.addEventListener("click", function () {
        trackPreview("hero");
        hv.hidden = false;
        hstage.classList.add("is-playing");
        var p = hv.play();
        if (p && p.catch) p.catch(function () { hv.hidden = true; hstage.classList.remove("is-playing"); });
      });
      hv.addEventListener("click", function () { if (!hv.paused) { try { hv.pause(); } catch (e) {} } });
      hv.addEventListener("pause", function () { hstage.classList.remove("is-playing"); hv.hidden = true; });
      hv.addEventListener("ended", function () {
        hstage.classList.remove("is-playing");
        hv.hidden = true;
        try { hv.currentTime = 0; } catch (e) {}
      });
      hv.addEventListener("error", function () { hv.hidden = true; hstage.classList.remove("is-playing"); });
    }

    // 언어
    I.onChange(function () {
      notifyParentLang(I.lang);
      renderAll();
      renderGate();
      if (state.lastOrder) renderReceipt();
      mountPay();
      var active = document.activeElement;
      if (active && active.id === "outfit-custom") { /* 입력 중 포커스 유지 */ }
    });
  }

  /* ---------- 부트 ---------- */
  function boot() {
    loadOrders();
    /* 이 브라우저에 이미 주문이 남아 있으면 부모 도메인 미러에도 밀어 둔다 (빈 목록으로는 보내지 않는다) */
    if (state.orders.length) dmMirrorOrders();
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
    mountPay();
    mountTestBadge();
    maybeResume();
    handleDodoReturn();
    if (!handlePayAppReturn()) maybeRecoverPaid();
    notifyParentLang(I.lang);
    /* 부모 도메인(ceptall.co.kr)에 미러된 주문 기록 요청 — 부모 리스너가 늦게 붙었을 때를 위해 몇 번 더 보낸다 */
    dmRequestParentOrders();
    window.addEventListener("load", function () { dmRequestParentOrders(); setTimeout(dmRequestParentOrders, 700); if (state.orders.length) dmMirrorOrders(); });
    setTimeout(dmRequestParentOrders, 400);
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
