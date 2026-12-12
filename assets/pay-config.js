/* =========================================================
   Dear Moment — 결제·엔진 설정 (운영자는 이 파일 하나만 고치면 됩니다)
   ---------------------------------------------------------
   1) clientId
      PayPal 개발자 대시보드 > Apps & Credentials > Live 의 Client ID.
      · Client ID 는 공개 값이라 프론트엔드에 두어도 됩니다.
      · Secret key 는 절대 이 파일이나 GitHub 에 넣지 마세요.
      · ceptall 의 기존 유료 앱(mbti-test · ideal-type · tarot-card-reader)과
        같은 Live 앱(ceptall-tools · cept2all@gmail.com)을 그대로 씁니다.

   2) prices
      영상 길이별 1편 가격 (USD). PayPal 결제창 금액은 선택한 길이를 따라갑니다.
      15초 $3.99 / 30초 $6.99 / 60초 $11.99 — 바꾸면 index.html 의 길이 카드
      표시 가격도 함께 바꿔 주세요.

   3) n8nWebhookUrl
      결제 완료 후 주문 정보를 POST 할 n8n Webhook 주소.
      비워 두면 주문은 브라우저에만 저장되고 화면에 "Webhook 미설정" 안내가 뜹니다.
      예) "https://n8n.ceptall.co.kr/webhook/dear-moment-order"

   4) engine
      영상 생성 엔진(fal.ai) 연결 상태. connected=false 이면 화면에
      "엔진(fal.ai API) 연결 대기 상태" 안내와 데모 프리뷰가 표시됩니다.
      fal.ai 키는 이 파일에 넣지 말고 n8n(또는 Cloudflare Worker) 쪽 Secret 으로 두세요.

   5) storageKey
      주문 내역을 보관하는 브라우저 저장소 키. 사진·음성은 저장하지 않습니다.
   ========================================================= */
window.DEAR_MOMENT_CONFIG = {
  clientId: "BAAeTO2wh0AOvZnensGcDulQF-lwOSKzJBvh9-LALhnGeVCalm7EO4eif_Hh4KZat4m03_AT6GLWE3zRik",
  currency: "USD",
  intent: "capture",
  brandName: "ceptall",
  productName: "Dear Moment AI Video",
  itemDescPrefix: "ceptall Dear Moment AI video message",
  prices: { "15": "3.99", "30": "6.99", "60": "11.99" },
  priceText: { "15": "$3.99", "30": "$6.99", "60": "$11.99" },
  recommendedChars: { "15": 70, "30": 150, "60": 300 },
  n8nWebhookUrl: "",
  engine: { provider: "fal.ai", connected: false },
  storageKey: "dear_moment_orders_v1",
  maxOrders: 20
};
