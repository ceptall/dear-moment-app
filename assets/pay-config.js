/* =========================================================
   Dear Moment — 결제·엔진 설정 (운영자는 이 파일 하나만 고치면 됩니다)
   ---------------------------------------------------------
   1) clientId
      PayPal 개발자 대시보드 > Apps & Credentials > Live 의 Client ID.
      · Client ID 는 공개 값이라 프론트엔드에 두어도 됩니다.
      · Secret key 는 절대 이 파일이나 GitHub 에 넣지 마세요.
      · 한국 비즈니스 PayPal(cept2all@gmail.com)의 Live 앱입니다.
        ceptall 의 기존 유료 앱(mbti-test · ideal-type · tarot-card-reader)과
        같은 앱(ceptall-tools · cept2all@gmail.com)을 그대로 씁니다.
      · 2026-12-19 미국 계정(shinejay.us@gmail.com)이 영구 제한되어 한국 계정으로 되돌림.
        미국 계정 Client ID(BAAhWMnj3F-…)로 다시 바꾸지 마세요.

   2) prices / cloneAddon
      영상 길이별 1편 기본 가격 (AI 프리셋 보이스, USD).
      5초 $1.99 / 10초 $3.49 / 15초 $4.99 / 30초 $8.99
      직접 설정(5~60초)은 1.99 + (초-5) × 0.28 (5·10·15·30초는 위 고정가).
      바꾸면 index.html 의 길이 카드 표시 가격도 함께 바꿔 주세요.
      cloneAddon 은 '내 목소리'(업로드·녹음)로 목소리를 복제할 때 더해지는 금액입니다.
      결제창 금액·주문 요약·n8n 금액 검증이 모두 이 값을 씁니다.

   3) n8nWebhookUrl / n8nStatusUrl
      결제 완료 후 주문(사진·음성 DataURL 포함)을 보내는 n8n Webhook 과
      5초마다 진행 상태를 물어보는 n8n Webhook.
      n8n 워크플로우: "Dear Moment AI Video"
        POST /webhook/dear-moment-order
        GET  /webhook/dear-moment-status?jobId=...
      fal.ai API 키는 이 파일에 넣지 않습니다. n8n 의 Header Auth 크리덴셜에만 있습니다.

   4) engine
      영상 생성 엔진(fal.ai) 연결 상태. connected=true 이면 결제 후 실제 생성이
      시작되고, 화면에 진행률·완성 영상·MP4 다운로드가 표시됩니다.

   5) recommendedChars / maxChars / minChars
      recommendedChars: 길이별 권장 글자 수(화면 안내)
      maxChars: 이 글자 수를 넘으면 결제 전에 막습니다(원가·완성 길이 보호).
      minChars: 너무 짧으면 음성이 4초 미만이 되어 립싱크 모델이 거절하므로 최소치를 둡니다.
      n8n 쪽에서도 같은 한도로 한 번 더 검증·보정합니다.

   6) storageKey
      주문 내역을 보관하는 브라우저 저장소 키. 사진·음성은 저장하지 않습니다.

   7) approxFx
      언어별 '참고 환산 통화'. 실제 결제는 언제나 currency(USD)로 하고,
      화면에만 "약 7,000원"처럼 작게 같이 보여 줍니다. 환율이 크게 움직이면
      rate 값만 고치면 됩니다. en 은 실제 결제 통화라 표시하지 않습니다.
   ========================================================= */
window.DEAR_MOMENT_CONFIG = {
  clientId: "BAAeTO2wh0AOvZnensGcDulQF-lwOSKzJBvh9-LALhnGeVCalm7EO4eif_Hh4KZat4m03_AT6GLWE3zRik",
  currency: "USD",
  intent: "capture",
  brandName: "ceptall",
  productName: "Dear Moment AI Video",
  itemDescPrefix: "ceptall Dear Moment AI video message",
  custom: { min: 5, max: 60, perSec: 0.28, base: 1.99 },
  prices: { "5": "1.99", "10": "3.49", "15": "4.99", "30": "8.99" },
  priceText: { "5": "$1.99", "10": "$3.49", "15": "$4.99", "30": "$8.99" },
  cloneAddon: "2.49",
  cloneAddonText: "+$2.49",
  recommendedChars: { "5": 25, "10": 50, "15": 75, "30": 150 },
  maxChars: { "5": 38, "10": 75, "15": 112, "30": 225 },
  minChars: { "5": 14, "10": 26, "15": 38, "30": 70 },
  n8nWebhookUrl: "https://n8n.ceptall.co.kr/webhook/dear-moment-order",
  n8nStatusUrl: "https://n8n.ceptall.co.kr/webhook/dear-moment-status",
  statusPollMs: 5000,
  statusTimeoutMs: 600000,
  engine: { provider: "fal.ai", connected: true },
  storageKey: "dear_moment_orders_v1",
  maxOrders: 20,
  approxFx: {
    ko: { rate: 1400, round: 100, decimals: 0, prefix: "약 ", suffix: "원", group: "," },
    ja: { rate: 150, round: 10, decimals: 0, prefix: "約", suffix: "円", group: "," },
    es: { rate: 0.92, round: 0.1, decimals: 2, prefix: "~", suffix: "€", group: ".", dec: "," },
    zh: { rate: 7.2, round: 1, decimals: 0, prefix: "约¥", suffix: "", group: "," }
  }
  ,
  /* 8) dodo ── Dodo Payments 결제 전환 스위치
     · ?pay=dodo 를 한 번 붙여 열면 이 브라우저는 Dodo 결제(?pay=paypal 로 되돌림)
     · dodo.default = true → 방문자 전부 Dodo로 결제 (라이브 전환 1줄)
     · dodo.cloneAddonEnabled = false → Dodo "No voice cloning" 정책상 '내 목소리' 복제 옵션을 숨긴다.
       (허용되면 true 로 바꾸면 $2.49 애드온이 다시 붙는다)
     · API 키·상품 ID 는 n8n 안에만 있고 이 파일에는 없다. */
  dodo: {
    enabled: true,
    default: false,
    payParam: "pay",
    checkoutUrl: "https://n8n.ceptall.co.kr/webhook/dear-moment-dodo-checkout",
    verifyUrl: "https://n8n.ceptall.co.kr/webhook/dodo-verify",
    cloneAddonEnabled: false
  }
};
/* 9) payapp - PayApp (domestic KRW). USD is the base price; the WP backend converts at the daily rate, rounded to nearest 100 KRW, and verifies the feedbackurl webhook (hash/linkval/amount) server-side. Secrets live only in WP options. ?pay=payapp activates in this browser, ?pay=paypal reverts. payapp.default=true makes PayApp the default for Korean (ko) visitors; overseas stays PayPal USD. */
window.DEAR_MOMENT_CONFIG.payapp={enabled:true,default:false,krwPrices:{5:2900,10:4900,15:6900,30:12900},cloneKrw:3500,payParam:"pay",createUrl:"https://ceptall.co.kr/wp-json/dm-payapp/v1/create",verifyUrl:"https://ceptall.co.kr/wp-json/dm-payapp/v1/verify",healthUrl:"https://ceptall.co.kr/wp-json/dm-payapp/v1/health",jsUrl:"https://lite.payapp.kr/public/api/v2/payapp-lite.js"};
