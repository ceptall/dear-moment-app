/* =========================================================
   Dear Moment — 다국어 레이어 (KO / EN / JA / ES / ZH)
   ---------------------------------------------------------
   · 언어 결정: ?lang= → localStorage(ceptall_lang) → navigator.language → en
   · detect() 는 언제나 { lang, source, query, stored, browser } 객체를 돌려준다.
     (문자열이 섞여 들어와 화면 언어가 반씩 갈리는 문제를 막기 위한 규칙)
   · t("hero.lead") 처럼 점 경로로 문구를 꺼내 쓴다. 없으면 ko → 키 순서로 떨어진다.
   ========================================================= */
(function (window, document) {
  "use strict";

  var LANGS = ["ko", "en", "ja", "es", "zh"];
  var STORE = "ceptall_lang";

  var STR = {
    ko: {
      meta: {
        title: "Dear Moment · AI 보이스 & 무빙 메시지",
        desc: "사진 한 장과 짧은 대사로 그리운 얼굴에 목소리를 입혀 드려요. 그리운 분의 메시지, 고백, 축하 영상을 15·30·60초로. AI 보이스·의상·표정 커스텀.",
        ogTitle: "Dear Moment · AI 보이스 & 무빙 메시지",
        ogDesc: "그리운 얼굴에 목소리를 입히는 AI 영상 메시지. 5·10·15·30초, 국내는 페이앱·해외는 PayPal 1편 결제."
      },
      brand: { name: "Dear Moment", sub: "AI VOICE · MOVING MESSAGE" },
      hero: {
        pill: "🤍 AI 보이스 · 무빙 메시지",
        h1: "그리운 얼굴에<br /><em>목소리를</em> 입히다",
        lead: "사진 한 장과 짧은 대사로, 그리운 사람의 얼굴과 목소리를 담은 영상 메시지를 만들어 드려요.",
        cap: "“우리 손주, 고생 많았어. 밥은 꼭 챙겨 먹고.”",
        note: "사진 1장 + 대사 + AI 보이스 · 영상은 15초 / 30초 / 60초"
      },
      mode: {
        h: "어떤 마음을 전할까요?",
        sub: "모드를 고르면 어울리는 대사 예시와 분위기를 준비해 드려요.",
        mourn: { name: "그리운 분의 메시지", desc: "추모 · 가족 · 못다 한 인사" },
        love: { name: "이상형 · 최애의 고백", desc: "원하는 스타일의 다정한 고백" },
        avatar: { name: "커스텀 아바타", desc: "축하 · 응원 · 선물 메시지" }
      },
      step1: { h: "얼굴 사진 한 장", s: "정면을 바라보는 밝은 사진이 가장 자연스러워요." },
      photo: {
        upload: "사진 올리기",
        drop: "여기를 눌러 사진을 선택해 주세요",
        change: "다른 사진",
        remove: "지우기",
        presetK: "샘플로 체험",
        presetA: "샘플 A · 가상 인물",
        presetB: "샘플 B · 가상 인물",
        note: "사진은 AI 영상 생성에만 사용하며, 서비스 목적 외로 사용하지 않습니다. 이 브라우저에는 사진을 저장하지 않습니다.",
        typeErr: "JPG · PNG · WEBP 이미지만 올릴 수 있어요.",
        sizeErr: "10MB 이하 사진을 올려 주세요.",
        req: "사진을 올리거나 샘플을 선택해 주세요."
      },
      step2: { h: "의상과 표정", s: "원본 그대로 두거나, 분위기에 맞게 바꿀 수 있어요." },
      outfit: {
        h: "의상 스타일",
        original: "원본 그대로",
        suit: "블랙 수트 · 정장",
        knit: "포근한 니트",
        hanbok: "전통 한복",
        shirt: "화이트 셔츠",
        custom: "직접 입력",
        customPh: "원하는 의상을 적어 주세요 (예: 연보라 니트에 밀짚모자)"
      },
      expr: {
        h: "표정",
        warm: "따뜻한 미소",
        eyes: "다정한 눈맞춤",
        solemn: "진지하고 깊은 표정",
        moved: "뭉클한 감동",
        bright: "환한 웃음"
      },
      step3: { h: "목소리", s: "AI 보이스를 고르거나, 내 목소리 샘플을 올려 주세요." },
      voice: {
        dodoNoClone: "현재 결제 방식(Dodo Payments)에서는 내 목소리 복제를 지원하지 않아 AI 보이스만 고를 수 있어요.",
        ai: "AI 보이스",
        mine: "내 목소리",
        aiNote: "대사 언어에 맞춰 자연스럽게 읽어 줍니다.",
        warmMale: "따뜻한 남성",
        softFemale: "부드러운 여성",
        warmElder: "따뜻한 어머니·할머니",
        deep: "차분한 중저음",
        bright: "밝은 톤",
        preview: "미리듣기",
        f_10: "여성 10대",
        f_20: "여성 20대",
        f_30: "여성 30~40대",
        f_50: "여성 50대+",
        f_50_full: "여성 50대+ · 할머니·어머니",
        m_10: "남성 10대",
        m_20: "남성 20대",
        m_30: "남성 30~40대",
        m_50: "남성 50대+",
        m_50_full: "남성 50대+ · 할아버지·아버지",
        ageNote: "성별과 연령대를 고르고 ▶ 로 목소리를 미리 들어 보세요.",
        upload: "음성 파일 올리기",
        drop: "mp3 · wav · m4a / 60초 이내 샘플",
        note: "음성은 목소리 복제와 AI 영상 생성에만 사용하며, 서비스 목적 외로 사용하지 않습니다.",
        typeErr: "mp3 · wav · m4a 파일만 올릴 수 있어요.",
        sizeErr: "20MB 이하 파일을 올려 주세요.",
        req: "내 목소리로 만들려면 음성 파일을 올려 주세요."
      },
      step4: { h: "대사", s: "전하고 싶은 말을 적어 주세요. 길이에 맞춰 글자 수를 안내해요." },
      script: {
        hint: "문장부호로 끊으면 자막이 자연스럽게 나뉘어요.",
        ph: "예: 오늘 하루도 수고했어요. 늘 고맙고, 많이 사랑해요.",
        recommend: "{n}자 권장",
        over: "권장보다 {n}자 많아요. 조금 줄이면 좋아요.",
        under: "권장보다 짧아요. 여백이 생기지만 괜찮아요.",
        example: "예시 대사 넣기",
        clear: "지우기",
        req: "대사를 입력해 주세요.",
        empty: "대사를 입력하면 자막이 여기에 나와요."
      },
      step5: { h: "영상 길이와 결제", s: "길이에 따라 가격이 달라요. 완성된 영상 1편당 한 번 결제합니다." },
      unit: { sec: "초" },
      len: {
        "15": { name: "짧은 안부 · 고백", chars: "약 70자" },
        "30": { name: "진심 담은 편지", chars: "약 150자" },
        "60": { name: "긴 이야기 · 추모 편지", chars: "약 300자" },
        recommended: "추천"
      },
      sum: {
        h: "주문 요약",
        mode: "모드",
        photo: "사진",
        outfit: "의상",
        expr: "표정",
        voice: "목소리",
        length: "길이",
        total: "결제 금액",
        approx: "표시 금액은 USD이며, 세금·수수료는 결제 화면에서 최종 확인됩니다.",
        photoNone: "선택 안 함",
        custom: "직접 입력: {v}",
        sample: "샘플 {x}",
        myPhoto: "내 사진",
        myVoice: "내 목소리 샘플"
      },
      consent: {
        text: "본인 또는 권리자(유족 포함)의 동의를 받은 사진·음성만 사용하며, 타인 초상권·음성권 침해·딥페이크·사칭·불법 사용을 하지 않습니다. 아래 AI 합성 고지와 사진·음성 처리 안내를 확인했고 이에 동의합니다.",
        need: "동의에 체크하면 PayPal 결제 버튼이 열려요."
      },
      pay: {
        dodoSub: "카드·카카오페이·네이버페이·페이코로 1편씩 결제해요.",
        dodoSecure: "결제는 Dodo Payments에서 안전하게 처리되고, 카드 정보는 이 사이트에 저장되지 않아요.",
        dodoGate: "동의에 체크하면 결제 버튼이 열려요.",
        dodoBtn: "Dodo Payments로 결제",
        dodoPreparing: "결제 페이지를 여는 중이에요…",
        dodoFail: "결제 페이지를 열지 못했어요. 잠시 후 다시 시도해 주세요.",
        dodoStoreFail: "주문 정보를 임시 저장하지 못했어요. 브라우저 저장 공간을 확인한 뒤 다시 시도해 주세요.",
        dodoNotPaid: "결제가 아직 완료되지 않았어요(상태 {status}).",
        dodoVerifying: "결제를 확인하는 중이에요…",
        dodoVerifyFail: "결제 확인에 실패했어요. 잠시 후 새로고침해 주세요.",
        dodoVerified: "결제가 확인됐어요. 영상 만들기를 이어갑니다.",
        dodoNoPending: "결제는 확인됐어요. 다만 결제 전에 입력한 사진·대사 정보가 이 브라우저에 남아 있지 않아 이어서 만들 수 없어요. 주문 번호를 보관해 주세요.",
        h: "결제하고 영상 만들기",
        sub: "PayPal 계정 또는 카드로 1편씩 결제해요.",
        loading: "PayPal 결제 버튼을 불러오는 중…",
        sdkFail: "PayPal 결제 버튼을 불러오지 못했어요. 네트워크를 확인한 뒤 새로고침해 주세요.",
        noRender: "이 브라우저에서는 PayPal 결제 버튼을 표시할 수 없어요. 다른 브라우저에서 열어 주세요.",
        capturing: "결제를 확인하는 중…",
        done: "결제가 완료됐어요.",
        cancel: "결제를 취소했어요. 다시 시도할 수 있어요.",
        error: "결제 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
        notCompleted: "결제가 아직 완료되지 않았어요(상태 {status}). 주문 ID {id}",
        captureFail: "결제는 진행됐지만 확인에 실패했어요. PayPal 활동 내역의 주문 ID로 확인해 주세요.",
        secure: "결제는 PayPal에서 안전하게 처리되고, 카드 정보는 이 사이트에 저장되지 않아요.",
        missing: "{items} — 이 칸을 먼저 채운 뒤 다시 눌러 주세요.",
        needPhoto: "1단계 사진 올리기",
        needExpr: "2단계 표정 직접 입력",
        needVoice: "3단계 내 목소리 올리기",
        needScript: "4단계 대사 입력",
        needScriptFix: "4단계 대사 글자 수 맞추기",
        needConsent: "동의 체크"
      },
      receipt: {
        h: "주문이 접수됐어요",
        sub: "결제가 완료되어 제작 대기열에 들어갔어요.",
        orderId: "주문 번호",
        copy: "복사",
        copied: "주문 번호를 복사했어요.",
        amount: "결제 금액",
        length: "영상 길이",
        at: "주문 시각",
        status: "상태",
        statusPaid: "결제 완료",
        engine: "AI 영상 엔진 연결됨 — 결제 후 자동으로 영상이 만들어져요.",
        engineDesc: "결제가 끝나면 음성 합성 → 영상 생성 순서로 진행되고, 완성 영상과 MP4 다운로드 버튼이 이 카드에 나타나요.",
        webhookSent: "영상 제작 요청을 보냈어요.",
        webhookSkip: "제작 서버 연결 전이라 주문만 저장했어요.",
        webhookFail: "제작 요청 전송에 실패했어요. 주문은 저장되어 있어요.",
        demo: "데모 프리뷰 보기",
        new: "새 영상 만들기"
      },
      demo: {
        h: "데모 프리뷰",
        desc: "실제 생성 영상이 아니라, 선택한 사진·대사·길이로 결과 화면을 미리 보여 주는 데모예요.",
        badge: "DEMO",
        play: "재생",
        pause: "일시정지",
        try: "결제 없이 데모 프리뷰 보기",
        close: "접기",
        note: "데모 화면의 ‘AI 생성’ 표시는 화면 안내용이에요. 실제 영상은 화면에 표시를 넣지 않고, 영상 파일 정보(메타데이터)에 AI 생성 기록이 포함됩니다.",
        aiLabel: "AI 생성"
      },
      orders: {
        h: "주문 내역",
        count: "최근 {n}건 · 이 브라우저에만 저장",
        empty: "아직 주문이 없어요. 결제한 영상은 이 브라우저에 기록돼요.",
        item: "{len}초 · {mode} · {price}"
      },
      faq: {
        h: "알아두면 좋아요",
        q1: "사진과 음성은 어디로 가나요?",
        a1: "결제 후 사진과 음성은 AI 영상 생성에만 사용하며, 서버에 영구 보관하지 않습니다. 생성 요청을 처리한 뒤 별도로 저장하지 않고 폐기하고, 이 브라우저에도 사진·음성을 영구 저장하지 않습니다(결제·생성 과정에서만 잠시 쓰이고 창을 닫으면 사라져요). 완성된 영상 링크는 일정 기간 뒤 만료될 수 있으니 기기에 저장해 주세요.",
        q2: "AI로 만든 영상이라는 표시가 있나요?",
        a2: "이 서비스가 만드는 음성과 영상은 AI 기술로 합성된 콘텐츠입니다. 화면에 워터마크는 넣지 않지만, 생성된 영상 파일 정보(메타데이터)에 AI 생성 기록이 포함되고, 주문할 때 AI 합성 콘텐츠임을 확인하고 동의합니다.",
        q3: "누구의 사진까지 쓸 수 있나요?",
        a3: "본인 사진·음성, 또는 권리자(유족 포함)의 동의를 받은 것만 쓸 수 있어요. 타인의 초상권·음성권을 침해하거나 딥페이크·사칭·불법 목적에 쓰는 것은 금지됩니다.",
        q4: "결제한 영상은 어떻게 받나요?",
        a4: "결제하면 이 화면에 진행률이 표시되고, 완성된 영상을 바로 재생하거나 MP4로 내려받을 수 있어요."
      },
      footer: {
        line: "ceptall이 만드는 작은 도구들",
        note: "생성된 음성·영상은 AI 기술로 합성된 콘텐츠이며, 영상 파일 정보(메타데이터)에 AI 생성 기록이 포함됩니다. 본인 또는 권리자 동의를 받은 사진·음성만 쓸 수 있고, 타인 초상권·음성권 침해·딥페이크·사칭·불법 사용은 금지돼요.",
        mbti: "MBTI",
        ideal: "이상형 도감",
        tarot: "타로·사주",
        time: "시간 감각"
      },
      aria: { lang: "언어 선택" },
      ex: {
        mourn: [
          "오늘 하루도 정말 고생 많았어.",
          "밥은 꼭 챙겨 먹고, 너무 애쓰지 마.",
          "나는 늘 네 편이야. 힘들면 잠깐 쉬어도 돼.",
          "네가 웃는 모습이 참 좋아. 많이 사랑해.",
          "잘 지내고 있지? 나는 여기서 잘 지내."
        ],
        love: [
          "오늘 하루도 수고했어요.",
          "당신이 웃는 모습을 보면 저도 같이 웃게 돼요.",
          "말로 다 못 했지만, 만난 날부터 계속 좋았어요.",
          "조금 서툴러도 제 마음은 진심이에요.",
          "내일도, 그다음 날도 함께 있고 싶어요."
        ],
        avatar: [
          "생일 축하해요!",
          "당신의 새로운 한 해에 좋은 일만 가득하길 바라요.",
          "힘든 날엔 잠깐 쉬어도 괜찮아요. 저는 늘 응원할게요.",
          "오늘 이 영상이 작은 선물이 되면 좋겠어요.",
          "고맙고, 축하해요."
        ]
      }
    },

    en: {
      meta: {
        title: "Dear Moment · AI Voice & Moving Message",
        desc: "One photo and a few lines give a voice to the face you miss. 15, 30 and 60-second AI video messages with custom outfit, expression and voice.",
        ogTitle: "Dear Moment · AI Voice & Moving Message",
        ogDesc: "AI video messages that give a voice to the face you miss. 5, 10, 15 or 30 seconds, paid per video with PayPal."
      },
      brand: { name: "Dear Moment", sub: "AI VOICE · MOVING MESSAGE" },
      hero: {
        pill: "🤍 AI voice · moving message",
        h1: "Give the face you miss<br />a <em>voice</em>",
        lead: "With one photo and a few lines, we make a video message that carries the face and voice of someone you miss.",
        cap: "“You worked hard, my dear. Make sure you eat.”",
        note: "1 photo + script + AI voice · 15 / 30 / 60-second videos"
      },
      mode: {
        h: "What would you like to say?",
        sub: "Pick a mode and we'll prepare matching script examples and a mood.",
        mourn: { name: "A message for someone missed", desc: "Remembrance · family · words left unsaid" },
        love: { name: "A confession from your ideal", desc: "A tender confession in the style you like" },
        avatar: { name: "Custom avatar", desc: "Celebration · support · a gift" }
      },
      step1: { h: "One face photo", s: "A bright photo facing the camera looks most natural." },
      photo: {
        upload: "Upload a photo",
        drop: "Tap here to choose a photo",
        change: "Change",
        remove: "Remove",
        presetK: "Try a sample",
        presetA: "Sample A · fictional",
        presetB: "Sample B · fictional",
        note: "Your photo is used only to create your AI video and for no other purpose. It isn't saved in this browser.",
        typeErr: "Only JPG, PNG or WEBP images.",
        sizeErr: "Please use a photo under 10 MB.",
        req: "Upload a photo or choose a sample."
      },
      step2: { h: "Outfit and expression", s: "Keep the original or change it to match the mood." },
      outfit: {
        h: "Outfit",
        original: "As in the photo",
        suit: "Black suit",
        knit: "Cozy knit",
        hanbok: "Hanbok",
        shirt: "White shirt",
        custom: "Describe it",
        customPh: "Describe the outfit (e.g. lilac knit and a straw hat)"
      },
      expr: {
        h: "Expression",
        warm: "Warm smile",
        eyes: "Soft eye contact",
        solemn: "Deep, serious look",
        moved: "Touched, teary",
        bright: "Bright laugh"
      },
      step3: { h: "Voice", s: "Choose an AI voice or upload a sample of your own." },
      voice: {
        dodoNoClone: "Voice cloning isn't available with the current payment provider (Dodo Payments); please choose an AI voice.",
        ai: "AI voice",
        mine: "My voice",
        aiNote: "It reads the script naturally in the language you write.",
        warmMale: "Warm male",
        softFemale: "Soft female",
        warmElder: "Warm motherly",
        deep: "Calm low",
        bright: "Bright tone",
        preview: "Preview",
        f_10: "Female 10s",
        f_20: "Female 20s",
        f_30: "Female 30–40s",
        f_50: "Female 50+",
        f_50_full: "Female 50+ · mother or grandmother",
        m_10: "Male 10s",
        m_20: "Male 20s",
        m_30: "Male 30–40s",
        m_50: "Male 50+",
        m_50_full: "Male 50+ · father or grandfather",
        ageNote: "Pick a gender and age, then tap ▶ to hear the voice.",
        upload: "Upload a voice file",
        drop: "mp3 · wav · m4a / up to 60 seconds",
        note: "Your voice is used only for voice cloning and AI video generation and for no other purpose.",
        typeErr: "Only mp3, wav or m4a files.",
        sizeErr: "Please use a file under 20 MB.",
        req: "Upload a voice file to use your own voice."
      },
      step4: { h: "Script", s: "Write what you want to say. We'll guide the length as you type." },
      script: {
        hint: "Sentences split at punctuation make natural subtitles.",
        ph: "e.g. You worked hard today. I'm always grateful, and I love you.",
        recommend: "{n} characters recommended",
        over: "{n} characters over the recommendation — trimming a little helps.",
        under: "Shorter than recommended — there will be pauses, which is fine.",
        example: "Insert an example",
        clear: "Clear",
        req: "Please write the script.",
        empty: "Your words will appear here as subtitles."
      },
      step5: { h: "Length and payment", s: "The price depends on length. You pay once per finished video." },
      unit: { sec: "s" },
      len: {
        "15": { name: "A short hello or confession", chars: "~70 chars" },
        "30": { name: "A heartfelt letter", chars: "~150 chars" },
        "60": { name: "A long story or tribute", chars: "~300 chars" },
        recommended: "Popular"
      },
      sum: {
        h: "Order summary",
        mode: "Mode",
        photo: "Photo",
        outfit: "Outfit",
        expr: "Expression",
        voice: "Voice",
        length: "Length",
        total: "Total",
        approx: "Amounts are in USD; taxes and fees are confirmed at checkout.",
        photoNone: "Not selected",
        custom: "Custom: {v}",
        sample: "Sample {x}",
        myPhoto: "My photo",
        myVoice: "My voice sample"
      },
      consent: {
        text: "I will use only photos and voice recordings that are mine or used with the consent of the rights holder (including bereaved family), and I won't infringe anyone's likeness or voice rights or use them for deepfakes, impersonation or illegal purposes. I have read and agree to the AI-synthesis notice and the photo/voice handling notice below.",
        need: "Check the consent box to open the PayPal button."
      },
      pay: {
        dodoSub: "Pay per video by card, Kakao Pay, Naver Pay or PAYCO.",
        dodoSecure: "Payment is processed securely by Dodo Payments. Card details are never stored on this site.",
        dodoGate: "Tick the consent box to open the payment button.",
        dodoBtn: "Pay with Dodo Payments",
        dodoPreparing: "Opening the checkout page…",
        dodoFail: "Couldn't open the checkout page. Please try again shortly.",
        dodoStoreFail: "Couldn't save your draft order in this browser. Check storage space and try again.",
        dodoNotPaid: "The payment isn't complete yet (status {status}).",
        dodoVerifying: "Confirming your payment…",
        dodoVerifyFail: "Couldn't confirm the payment. Please refresh in a moment.",
        dodoVerified: "Payment confirmed. Continuing to create your video.",
        dodoNoPending: "Payment confirmed, but the photo and script you entered before paying are no longer in this browser, so the video can't continue automatically. Please keep your order ID.",
        h: "Pay and create the video",
        sub: "Pay per video with a PayPal account or card.",
        loading: "Loading the PayPal button…",
        sdkFail: "Couldn't load the PayPal button. Check your connection and refresh.",
        noRender: "PayPal can't be shown in this browser. Please open the page in another browser.",
        capturing: "Confirming your payment…",
        done: "Payment complete.",
        cancel: "Payment canceled. You can try again.",
        error: "Something went wrong during payment. Please try again shortly.",
        notCompleted: "The payment isn't complete yet (status {status}). Order ID {id}",
        captureFail: "The payment went through but confirmation failed. Check the order ID in your PayPal activity.",
        secure: "Payment is handled securely by PayPal; card details are never stored on this site.",
        missing: "{items} — please complete this first, then tap again.",
        needPhoto: "Step 1: add a photo",
        needExpr: "Step 2: type the expression",
        needVoice: "Step 3: add your voice sample",
        needScript: "Step 4: enter the script",
        needScriptFix: "Step 4: adjust the script length",
        needConsent: "consent checkbox"
      },
      receipt: {
        h: "Your order is in",
        sub: "Payment complete — your video is in the queue.",
        orderId: "Order ID",
        copy: "Copy",
        copied: "Order ID copied.",
        amount: "Amount paid",
        length: "Length",
        at: "Ordered at",
        status: "Status",
        statusPaid: "Paid",
        engine: "AI video engine connected — your video is made automatically after payment.",
        engineDesc: "Once payment is done, voice synthesis and video generation run in order, and the finished video with an MP4 download button appears in this card.",
        webhookSent: "Production request sent.",
        webhookSkip: "The production server isn't connected yet, so only the order was saved.",
        webhookFail: "Sending the production request failed. Your order is saved.",
        demo: "See the demo preview",
        new: "Start another"
      },
      demo: {
        h: "Demo preview",
        desc: "This is not a generated video: it shows how the result will look with your photo, script and length.",
        badge: "DEMO",
        play: "Play",
        pause: "Pause",
        try: "Preview the demo without paying",
        close: "Close",
        note: "The “AI generated” badge here is a screen label for this demo. Real videos have no on-screen mark — the AI record is stored in the video file's metadata.",
        aiLabel: "AI generated"
      },
      orders: {
        h: "Your orders",
        count: "{n} recent · saved in this browser only",
        empty: "No orders yet. Paid videos are recorded in this browser.",
        item: "{len}s · {mode} · {price}"
      },
      faq: {
        h: "Good to know",
        q1: "Where do my photo and voice go?",
        a1: "After payment, your photo and voice are used only to create your AI video and are not stored permanently on our server. They are discarded with no separate archive once the generation request is processed, and we don't store them permanently in this browser either (they are used briefly only during payment and generation and disappear when you close the window). Finished video links can expire after a while, so save the file to your device.",
        q2: "Is the video marked as AI-generated?",
        a2: "The voice and video this service creates are content synthesized with AI technology. We don't add a watermark to the picture; instead, the generated video file's metadata records that it was AI-generated, and you confirm and agree that it is AI-synthesized content when ordering.",
        q3: "Whose photo can I use?",
        a3: "Only your own photo and voice, or ones you have the consent of the rights holder (including bereaved family) to use. Infringing someone else's likeness or voice rights, or using them for deepfakes, impersonation or illegal purposes, is prohibited.",
        q4: "How do I get the video I paid for?",
        a4: "After payment this page shows progress, then lets you play the finished video and download it as MP4."
      },
      footer: {
        line: "Small tools by ceptall",
        note: "Generated voice and video are content synthesized with AI technology, and the video file's metadata records the AI generation. Use only photos and voice recordings you own or have the rights holder's consent to use; infringing likeness or voice rights, deepfakes, impersonation and illegal use are prohibited.",
        mbti: "MBTI",
        ideal: "Ideal Type",
        tarot: "Tarot & Saju",
        time: "Time sense"
      },
      aria: { lang: "Language" },
      ex: {
        mourn: [
          "You did so well today, my dear.",
          "Make sure you eat, and don't be too hard on yourself.",
          "I'm always on your side — it's okay to rest a while.",
          "I love seeing you smile. I love you so much.",
          "I'm doing fine here. Take good care of yourself."
        ],
        love: [
          "You worked hard today.",
          "When I see you smile, I smile too.",
          "I never said it enough, but I've liked you since the day we met.",
          "I may be clumsy, but my heart is sincere.",
          "Tomorrow and the day after, I want to be with you."
        ],
        avatar: [
          "Happy birthday!",
          "I hope your new year is full of good things.",
          "On hard days it's okay to rest. I'm always cheering for you.",
          "I hope this video is a small gift today.",
          "Thank you, and congratulations."
        ]
      }
    },

    ja: {
      meta: {
        title: "Dear Moment · AIボイス＆ムービングメッセージ",
        desc: "写真一枚と短いセリフで、会いたい人の顔に声を。15・30・60秒のAIビデオメッセージ。衣装・表情・声もカスタムできます。",
        ogTitle: "Dear Moment · AIボイス＆ムービングメッセージ",
        ogDesc: "会いたい人の顔に声をのせるAIビデオメッセージ。5・10・15・30秒、PayPalで1本ずつ。"
      },
      brand: { name: "Dear Moment", sub: "AI VOICE · MOVING MESSAGE" },
      hero: {
        pill: "🤍 AIボイス・ムービングメッセージ",
        h1: "会いたい人の顔に<br /><em>声を</em>。",
        lead: "写真一枚と短いセリフで、会いたい人の顔と声をのせたビデオメッセージをつくります。",
        cap: "「うちの子、よく頑張ったね。ごはんはちゃんと食べてね。」",
        note: "写真1枚＋セリフ＋AIボイス · 15秒／30秒／60秒"
      },
      mode: {
        h: "どんな気持ちを届けますか？",
        sub: "モードを選ぶと、合ったセリフ例と雰囲気を用意します。",
        mourn: { name: "会いたい人へのメッセージ", desc: "追悼・家族・言えなかった言葉" },
        love: { name: "理想の人・推しからの告白", desc: "好みのスタイルの優しい告白" },
        avatar: { name: "カスタムアバター", desc: "お祝い・応援・贈りもの" }
      },
      step1: { h: "顔写真を一枚", s: "正面を向いた明るい写真がいちばん自然です。" },
      photo: {
        upload: "写真をアップロード",
        drop: "ここをタップして写真を選んでください",
        change: "別の写真",
        remove: "削除",
        presetK: "サンプルで試す",
        presetA: "サンプルA・架空の人物",
        presetB: "サンプルB・架空の人物",
        note: "写真はAI映像の生成にのみ使用し、サービス目的以外には使用しません。このブラウザには保存されません。",
        typeErr: "JPG・PNG・WEBPのみ対応しています。",
        sizeErr: "10MB以下の写真にしてください。",
        req: "写真をアップロードするか、サンプルを選んでください。"
      },
      step2: { h: "衣装と表情", s: "そのままでも、雰囲気に合わせて変えられます。" },
      outfit: {
        h: "衣装",
        original: "そのまま",
        suit: "ブラックスーツ",
        knit: "あったかニット",
        hanbok: "韓服（ハンボク）",
        shirt: "白シャツ",
        custom: "自分で入力",
        customPh: "希望の衣装を入力（例：薄紫のニットと麦わら帽子）"
      },
      expr: {
        h: "表情",
        warm: "あたたかな微笑み",
        eyes: "やさしい眼差し",
        solemn: "静かで深い表情",
        moved: "じんわり感動",
        bright: "明るい笑顔"
      },
      step3: { h: "声", s: "AIボイスを選ぶか、ご自身の声のサンプルをアップロードしてください。" },
      voice: {
        dodoNoClone: "現在の決済方法（Dodo Payments）では声のクローンに対応していないため、AIボイスのみ選べます。",
        ai: "AIボイス",
        mine: "自分の声",
        aiNote: "セリフの言語に合わせて自然に読み上げます。",
        warmMale: "あたたかい男性",
        softFemale: "やわらかい女性",
        warmElder: "あたたかい母・祖母",
        deep: "落ち着いた低音",
        bright: "明るいトーン",
        preview: "試聴",
        f_10: "女性10代",
        f_20: "女性20代",
        f_30: "女性30〜40代",
        f_50: "女性50代以上",
        f_50_full: "女性50代以上・母・祖母",
        m_10: "男性10代",
        m_20: "男性20代",
        m_30: "男性30〜40代",
        m_50: "男性50代以上",
        m_50_full: "男性50代以上・父・祖父",
        ageNote: "性別と年代を選び、▶で声を試聴できます。",
        upload: "音声ファイルをアップロード",
        drop: "mp3・wav・m4a／60秒以内",
        note: "音声は声の複製とAI映像の生成にのみ使用し、サービス目的以外には使用しません。",
        typeErr: "mp3・wav・m4aのみ対応しています。",
        sizeErr: "20MB以下のファイルにしてください。",
        req: "自分の声で作るには音声ファイルをアップロードしてください。"
      },
      step4: { h: "セリフ", s: "伝えたい言葉を書いてください。長さに合わせて文字数を案内します。" },
      script: {
        hint: "句読点で区切ると字幕が自然に分かれます。",
        ph: "例：今日もお疲れさまでした。いつもありがとう、大好きです。",
        recommend: "{n}字が目安",
        over: "目安より{n}字多いです。少し減らすと収まります。",
        under: "目安より短めです。間が空きますが大丈夫です。",
        example: "例文を入れる",
        clear: "クリア",
        req: "セリフを入力してください。",
        empty: "セリフを入れると字幕がここに出ます。"
      },
      step5: { h: "長さとお支払い", s: "長さによって料金が変わります。完成した映像1本ごとのお支払いです。" },
      unit: { sec: "秒" },
      len: {
        "15": { name: "短い近況・告白", chars: "約70字" },
        "30": { name: "心をこめた手紙", chars: "約150字" },
        "60": { name: "長い物語・追悼の手紙", chars: "約300字" },
        recommended: "おすすめ"
      },
      sum: {
        h: "ご注文の内容",
        mode: "モード",
        photo: "写真",
        outfit: "衣装",
        expr: "表情",
        voice: "声",
        length: "長さ",
        total: "お支払い金額",
        approx: "金額はUSDで、税金・手数料は決済画面で確定します。",
        photoNone: "未選択",
        custom: "入力：{v}",
        sample: "サンプル{x}",
        myPhoto: "自分の写真",
        myVoice: "自分の声のサンプル"
      },
      consent: {
        text: "本人のもの、または権利者（ご遺族を含む）の同意を得た写真・音声のみを使用し、他人の肖像権・音声権の侵害やディープフェイク・なりすまし・違法目的での使用は行いません。下記のAI合成・写真と音声の取り扱いに関する案内を確認し、同意します。",
        need: "同意にチェックするとPayPalボタンが使えます。"
      },
      pay: {
        dodoSub: "カード・Kakao Pay・Naver Pay・PAYCOで1本ずつ決済できます。",
        dodoSecure: "決済はDodo Paymentsで安全に処理され、カード情報がこのサイトに保存されることはありません。",
        dodoGate: "同意にチェックすると決済ボタンが開きます。",
        dodoBtn: "Dodo Paymentsで決済",
        dodoPreparing: "決済ページを開いています…",
        dodoFail: "決済ページを開けませんでした。しばらくしてからもう一度お試しください。",
        dodoStoreFail: "注文情報を一時保存できませんでした。ブラウザの保存容量を確認してからもう一度お試しください。",
        dodoNotPaid: "お支払いがまだ完了していません（状態 {status}）。",
        dodoVerifying: "お支払いを確認しています…",
        dodoVerifyFail: "お支払いを確認できませんでした。しばらくしてから再読み込みしてください。",
        dodoVerified: "お支払いを確認しました。動画の作成を続けます。",
        dodoNoPending: "お支払いは確認できましたが、決済前に入力した写真・セリフがこのブラウザに残っていないため、続けて作成できません。注文番号を控えてください。",
        h: "支払って映像をつくる",
        sub: "PayPalアカウントまたはカードで1本ずつお支払い。",
        loading: "PayPalボタンを読み込み中…",
        sdkFail: "PayPalボタンを読み込めませんでした。通信を確認して再読み込みしてください。",
        noRender: "このブラウザではPayPalボタンを表示できません。別のブラウザで開いてください。",
        capturing: "お支払いを確認中…",
        done: "お支払いが完了しました。",
        cancel: "お支払いをキャンセルしました。もう一度お試しください。",
        error: "決済中に問題が発生しました。しばらくして再度お試しください。",
        notCompleted: "お支払いがまだ完了していません（状態 {status}）。注文ID {id}",
        captureFail: "決済は行われましたが確認に失敗しました。PayPalのアクティビティで注文IDをご確認ください。",
        secure: "決済はPayPalで安全に処理され、カード情報はこのサイトに保存されません。",
        missing: "{items} — 先に入力してから、もう一度押してください。",
        needPhoto: "ステップ1 写真を追加",
        needExpr: "ステップ2 表情を入力",
        needVoice: "ステップ3 自分の声を追加",
        needScript: "ステップ4 セリフを入力",
        needScriptFix: "ステップ4 セリフの文字数を調整",
        needConsent: "同意にチェック"
      },
      receipt: {
        h: "ご注文を受け付けました",
        sub: "お支払いが完了し、制作待ちに入りました。",
        orderId: "注文番号",
        copy: "コピー",
        copied: "注文番号をコピーしました。",
        amount: "お支払い金額",
        length: "長さ",
        at: "注文日時",
        status: "状態",
        statusPaid: "支払い完了",
        engine: "AI映像エンジン接続済み — 決済後すぐに自動で映像を作ります。",
        engineDesc: "決済が終わると音声合成 → 映像生成の順に進み、完成した映像とMP4ダウンロードボタンがこのカードに表示されます。",
        webhookSent: "映像制作のリクエストを送りました。",
        webhookSkip: "制作サーバー未接続のため、注文のみ保存しました。",
        webhookFail: "制作リクエストの送信に失敗しました。注文は保存されています。",
        demo: "デモプレビューを見る",
        new: "別の映像をつくる"
      },
      demo: {
        h: "デモプレビュー",
        desc: "生成された映像ではなく、選んだ写真・セリフ・長さで仕上がりを確認するデモです。",
        badge: "DEMO",
        play: "再生",
        pause: "一時停止",
        try: "支払わずにデモを見る",
        close: "閉じる",
        note: "デモ画面の「AI生成」表示は画面用の案内です。実際の映像には画面表示を入れず、映像ファイルの情報（メタデータ）にAI生成の記録が含まれます。",
        aiLabel: "AI生成"
      },
      orders: {
        h: "注文履歴",
        count: "最近{n}件・このブラウザにのみ保存",
        empty: "まだ注文はありません。お支払い済みの映像はこのブラウザに記録されます。",
        item: "{len}秒・{mode}・{price}"
      },
      faq: {
        h: "知っておきたいこと",
        q1: "写真と音声はどこへ行きますか？",
        a1: "決済後、写真と音声はAI映像の生成にのみ使用し、サーバーに永久保存しません。生成リクエストの処理後、別途保存せずに破棄し、このブラウザにも写真・音声を永久保存しません（決済・生成の過程で一時的に使われ、ウィンドウを閉じると消えます）。完成した映像のリンクは一定期間後に失効することがあるので、端末に保存してください。",
        q2: "AI生成の表示はありますか？",
        a2: "このサービスが作る音声・映像は、AI技術で合成されたコンテンツです。映像にウォーターマークは入れませんが、生成された映像ファイルの情報（メタデータ）にAI生成の記録が含まれ、注文時にAI合成のコンテンツであることを確認して同意します。",
        q3: "誰の写真まで使えますか？",
        a3: "ご本人の写真・音声、または権利者（ご遺族を含む）の同意を得たもののみ使えます。他人の肖像権・音声権の侵害、ディープフェイク・なりすまし・違法目的での使用は禁止されています。",
        q4: "支払った映像はどう受け取りますか？",
        a4: "決済するとこの画面に進行状況が表示され、完成した映像を再生してMP4でダウンロードできます。"
      },
      footer: {
        line: "ceptallの小さなツール",
        note: "生成された音声・映像はAI技術で合成されたコンテンツで、映像ファイルの情報（メタデータ）にAI生成の記録が含まれます。ご本人または権利者の同意を得た写真・音声のみ使用でき、他人の肖像権・音声権の侵害、ディープフェイク・なりすまし・違法目的での使用は禁止されています。",
        mbti: "MBTI",
        ideal: "理想のタイプ",
        tarot: "タロット・四柱推命",
        time: "時間感覚"
      },
      aria: { lang: "言語" },
      ex: {
        mourn: [
          "今日も本当によく頑張ったね。",
          "ちゃんとごはんを食べて、無理しないでね。",
          "私はいつもあなたの味方だよ。疲れたら少し休んでいいんだよ。",
          "笑っているあなたが大好きだよ。たくさん愛しているよ。",
          "私はここで元気にしているから、安心してね。"
        ],
        love: [
          "今日も一日お疲れさまでした。",
          "あなたが笑うと、私も笑ってしまいます。",
          "うまく言えなかったけど、出会った日からずっと好きでした。",
          "不器用だけど、気持ちは本物です。",
          "明日も、その次も一緒にいたいです。"
        ],
        avatar: [
          "お誕生日おめでとう！",
          "新しい一年がいいことばかりでありますように。",
          "つらい日は少し休んでも大丈夫。いつも応援しています。",
          "今日この動画が小さな贈り物になりますように。",
          "ありがとう、そしておめでとう。"
        ]
      }
    },

    es: {
      meta: {
        title: "Dear Moment · Voz IA y mensaje en movimiento",
        desc: "Una foto y unas líneas para dar voz al rostro que extrañas. Mensajes de vídeo con IA de 15, 30 o 60 segundos, con ropa, expresión y voz personalizadas.",
        ogTitle: "Dear Moment · Voz IA y mensaje en movimiento",
        ogDesc: "Mensajes de vídeo con IA que dan voz al rostro que extrañas. 5, 10, 15 o 30 segundos, pago por vídeo con PayPal."
      },
      brand: { name: "Dear Moment", sub: "AI VOICE · MOVING MESSAGE" },
      hero: {
        pill: "🤍 Voz IA · mensaje en movimiento",
        h1: "Dale <em>voz</em><br />al rostro que extrañas",
        lead: "Con una foto y unas líneas creamos un mensaje de vídeo con el rostro y la voz de alguien a quien extrañas.",
        cap: "«Lo hiciste bien, cariño. No te olvides de comer.»",
        note: "1 foto + guion + voz IA · vídeos de 15 / 30 / 60 segundos"
      },
      mode: {
        h: "¿Qué quieres decir?",
        sub: "Elige un modo y preparamos ejemplos de guion y un ambiente acorde.",
        mourn: { name: "Mensaje para quien extrañas", desc: "Recuerdo · familia · palabras pendientes" },
        love: { name: "La confesión de tu ideal", desc: "Una confesión tierna en el estilo que quieras" },
        avatar: { name: "Avatar personalizado", desc: "Celebración · ánimo · un regalo" }
      },
      step1: { h: "Una foto del rostro", s: "Una foto luminosa mirando a cámara es la más natural." },
      photo: {
        upload: "Subir una foto",
        drop: "Toca aquí para elegir una foto",
        change: "Cambiar",
        remove: "Quitar",
        presetK: "Probar con un ejemplo",
        presetA: "Muestra A · ficticia",
        presetB: "Muestra B · ficticia",
        note: "Tu foto se usa solo para crear tu vídeo con IA y para ningún otro fin. No se guarda en este navegador.",
        typeErr: "Solo imágenes JPG, PNG o WEBP.",
        sizeErr: "Usa una foto de menos de 10 MB.",
        req: "Sube una foto o elige una muestra."
      },
      step2: { h: "Ropa y expresión", s: "Déjala como está o cámbiala según el ambiente." },
      outfit: {
        h: "Ropa",
        original: "Como en la foto",
        suit: "Traje negro",
        knit: "Punto cálido",
        hanbok: "Hanbok",
        shirt: "Camisa blanca",
        custom: "Describir",
        customPh: "Describe la ropa (ej. punto lila y sombrero de paja)"
      },
      expr: {
        h: "Expresión",
        warm: "Sonrisa cálida",
        eyes: "Mirada tierna",
        solemn: "Serio y profundo",
        moved: "Emoción contenida",
        bright: "Risa luminosa"
      },
      step3: { h: "Voz", s: "Elige una voz con IA o sube una muestra de tu voz." },
      voice: {
        dodoNoClone: "La clonación de voz no está disponible con el método de pago actual (Dodo Payments); elige una voz de IA.",
        ai: "Voz IA",
        mine: "Mi voz",
        aiNote: "Lee el guion con naturalidad en el idioma en que lo escribes.",
        warmMale: "Masculina cálida",
        softFemale: "Femenina suave",
        warmElder: "Cálida maternal",
        deep: "Grave serena",
        bright: "Tono alegre",
        preview: "Escuchar",
        f_10: "Mujer 10s",
        f_20: "Mujer 20s",
        f_30: "Mujer 30–40s",
        f_50: "Mujer 50+",
        f_50_full: "Mujer 50+ · madre o abuela",
        m_10: "Hombre 10s",
        m_20: "Hombre 20s",
        m_30: "Hombre 30–40s",
        m_50: "Hombre 50+",
        m_50_full: "Hombre 50+ · padre o abuelo",
        ageNote: "Elige sexo y edad, y toca ▶ para escuchar la voz.",
        upload: "Subir un archivo de voz",
        drop: "mp3 · wav · m4a / hasta 60 segundos",
        note: "Tu voz se usa solo para clonar la voz y generar el vídeo con IA, y para ningún otro fin.",
        typeErr: "Solo archivos mp3, wav o m4a.",
        sizeErr: "Usa un archivo de menos de 20 MB.",
        req: "Sube un archivo de voz para usar tu propia voz."
      },
      step4: { h: "Guion", s: "Escribe lo que quieres decir. Te guiamos con el número de caracteres." },
      script: {
        hint: "Los signos de puntuación separan los subtítulos con naturalidad.",
        ph: "Ej.: Hoy también te esforzaste. Gracias siempre, te quiero.",
        recommend: "{n} caracteres recomendados",
        over: "{n} caracteres por encima; recortar un poco ayuda.",
        under: "Más corto de lo recomendado: habrá pausas, y está bien.",
        example: "Insertar un ejemplo",
        clear: "Borrar",
        req: "Escribe el guion.",
        empty: "Tus palabras aparecerán aquí como subtítulos."
      },
      step5: { h: "Duración y pago", s: "El precio depende de la duración. Pagas una vez por vídeo." },
      unit: { sec: "s" },
      len: {
        "15": { name: "Un saludo breve", chars: "~70 caracteres" },
        "30": { name: "Una carta sincera", chars: "~150 caracteres" },
        "60": { name: "Una historia larga", chars: "~300 caracteres" },
        recommended: "Recomendado"
      },
      sum: {
        h: "Resumen del pedido",
        mode: "Modo",
        photo: "Foto",
        outfit: "Ropa",
        expr: "Expresión",
        voice: "Voz",
        length: "Duración",
        total: "Total a pagar",
        approx: "Los importes son en USD; impuestos y comisiones se confirman en el pago.",
        photoNone: "Sin seleccionar",
        custom: "Personalizado: {v}",
        sample: "Muestra {x}",
        myPhoto: "Mi foto",
        myVoice: "Mi muestra de voz"
      },
      consent: {
        text: "Usaré solo fotos y voces propias o con el consentimiento del titular de los derechos (incluida la familia), y no vulneraré los derechos de imagen o voz de terceros ni las usaré para deepfakes, suplantación o fines ilegales. He leído y acepto los avisos siguientes sobre contenido sintetizado con IA y sobre el tratamiento de mi foto y mi voz.",
        need: "Marca el consentimiento para activar PayPal."
      },
      pay: {
        dodoSub: "Paga por vídeo con tarjeta, Kakao Pay, Naver Pay o PAYCO.",
        dodoSecure: "Dodo Payments procesa el pago de forma segura. Los datos de tu tarjeta no se guardan en este sitio.",
        dodoGate: "Marca el consentimiento para abrir el botón de pago.",
        dodoBtn: "Pagar con Dodo Payments",
        dodoPreparing: "Abriendo la página de pago…",
        dodoFail: "No se pudo abrir la página de pago. Inténtalo de nuevo en un momento.",
        dodoStoreFail: "No se pudo guardar el borrador del pedido en este navegador. Revisa el espacio de almacenamiento e inténtalo de nuevo.",
        dodoNotPaid: "El pago aún no se ha completado (estado {status}).",
        dodoVerifying: "Confirmando tu pago…",
        dodoVerifyFail: "No se pudo confirmar el pago. Recarga en un momento.",
        dodoVerified: "Pago confirmado. Continuamos con la creación del vídeo.",
        dodoNoPending: "Pago confirmado, pero la foto y el guion que introdujiste antes de pagar ya no están en este navegador, así que no se puede continuar automáticamente. Guarda tu ID de pedido.",
        h: "Pagar y crear el vídeo",
        sub: "Paga por vídeo con PayPal o tarjeta.",
        loading: "Cargando el botón de PayPal…",
        sdkFail: "No se pudo cargar PayPal. Revisa la conexión y recarga.",
        noRender: "PayPal no puede mostrarse en este navegador. Abre la página en otro.",
        capturing: "Confirmando el pago…",
        done: "Pago completado.",
        cancel: "Pago cancelado. Puedes intentarlo de nuevo.",
        error: "Hubo un problema con el pago. Inténtalo de nuevo en un momento.",
        notCompleted: "El pago aún no está completo (estado {status}). ID {id}",
        captureFail: "El pago se realizó pero falló la confirmación. Revisa el ID en tu actividad de PayPal.",
        secure: "PayPal procesa el pago de forma segura; los datos de la tarjeta no se guardan aquí.",
        missing: "{items} — completa esto primero y vuelve a pulsar.",
        needPhoto: "Paso 1: añade una foto",
        needExpr: "Paso 2: escribe la expresión",
        needVoice: "Paso 3: añade tu voz",
        needScript: "Paso 4: escribe el guion",
        needScriptFix: "Paso 4: ajusta la longitud del guion",
        needConsent: "casilla de consentimiento"
      },
      receipt: {
        h: "Pedido recibido",
        sub: "Pago completado: tu vídeo está en cola.",
        orderId: "ID del pedido",
        copy: "Copiar",
        copied: "ID copiado.",
        amount: "Importe pagado",
        length: "Duración",
        at: "Fecha",
        status: "Estado",
        statusPaid: "Pagado",
        engine: "Motor de vídeo con IA conectado: el vídeo se crea automáticamente tras el pago.",
        engineDesc: "Al terminar el pago se ejecutan en orden la síntesis de voz y la generación del vídeo, y el vídeo final con botón de descarga MP4 aparece en esta tarjeta.",
        webhookSent: "Solicitud de producción enviada.",
        webhookSkip: "El servidor de producción aún no está conectado; solo se guardó el pedido.",
        webhookFail: "Falló el envío de la solicitud de producción. El pedido está guardado.",
        demo: "Ver la vista previa",
        new: "Crear otro"
      },
      demo: {
        h: "Vista previa",
        desc: "No es un vídeo generado: muestra cómo quedará con tu foto, guion y duración.",
        badge: "DEMO",
        play: "Reproducir",
        pause: "Pausa",
        try: "Ver demo sin pagar",
        close: "Cerrar",
        note: "La etiqueta «IA» de esta demo es solo una indicación en pantalla. Los vídeos reales no llevan marca visible: el registro de IA queda en los metadatos del archivo de vídeo.",
        aiLabel: "Generado con IA"
      },
      orders: {
        h: "Tus pedidos",
        count: "{n} recientes · solo en este navegador",
        empty: "Aún no hay pedidos. Los vídeos pagados se guardan en este navegador.",
        item: "{len}s · {mode} · {price}"
      },
      faq: {
        h: "Bueno saberlo",
        q1: "¿A dónde van mi foto y mi voz?",
        a1: "Tras el pago, tu foto y tu voz se usan solo para crear tu vídeo con IA y no se guardan de forma permanente en nuestro servidor. Se descartan sin archivo aparte al procesar la solicitud de generación, y tampoco las guardamos de forma permanente en este navegador (se usan un momento solo durante el pago y la generación y desaparecen al cerrar la ventana). Los enlaces del vídeo terminado pueden caducar con el tiempo: guarda el archivo en tu dispositivo.",
        q2: "¿El vídeo lleva alguna marca de IA?",
        a2: "La voz y el vídeo que crea este servicio son contenido sintetizado con tecnología de IA. No añadimos marca de agua a la imagen; en su lugar, los metadatos del archivo de vídeo generado registran que se creó con IA, y al pedir confirmas y aceptas que es contenido sintetizado con IA.",
        q3: "¿De quién puedo usar la foto?",
        a3: "Solo tu propia foto y voz, o unas usadas con el consentimiento del titular de los derechos (incluida la familia). Está prohibido vulnerar los derechos de imagen o voz de otras personas, o usarlas para deepfakes, suplantación o fines ilegales.",
        q4: "¿Cómo recibo el vídeo que pagué?",
        a4: "Tras el pago esta página muestra el progreso y luego te permite reproducir el vídeo terminado y descargarlo en MP4."
      },
      footer: {
        line: "Pequeñas herramientas de ceptall",
        note: "La voz y el vídeo generados son contenido sintetizado con tecnología de IA, y los metadatos del archivo de vídeo registran la generación con IA. Usa solo fotos y voces propias o con el consentimiento del titular; están prohibidos los deepfakes, la suplantación, el uso ilegal y vulnerar derechos de imagen o voz.",
        mbti: "MBTI",
        ideal: "Tipos ideales",
        tarot: "Tarot y Saju",
        time: "Sentido del tiempo"
      },
      aria: { lang: "Idioma" },
      ex: {
        mourn: [
          "Hoy también lo hiciste muy bien, cariño.",
          "Come bien y no te exijas tanto.",
          "Siempre estoy de tu lado; puedes descansar un rato.",
          "Me encanta verte sonreír. Te quiero mucho.",
          "Yo estoy bien aquí. Cuídate mucho."
        ],
        love: [
          "Hoy también te esforzaste mucho.",
          "Cuando te veo sonreír, yo también sonrío.",
          "Nunca lo dije lo suficiente, pero me gustas desde el día que te conocí.",
          "Puede que sea torpe, pero mi corazón es sincero.",
          "Mañana y pasado mañana quiero estar contigo."
        ],
        avatar: [
          "¡Feliz cumpleaños!",
          "Ojalá tu nuevo año esté lleno de cosas buenas.",
          "En los días difíciles está bien descansar. Siempre estaré animándote.",
          "Ojalá este vídeo sea un pequeño regalo hoy.",
          "Gracias y felicidades."
        ]
      }
    },

    zh: {
      meta: {
        title: "Dear Moment · AI 声音与动态留言",
        desc: "一张照片和几句台词，为思念的面容添上声音。15·30·60 秒 AI 视频留言，服装、表情、声音都可定制。",
        ogTitle: "Dear Moment · AI 声音与动态留言",
        ogDesc: "为思念的面容添上声音的 AI 视频留言。5·10·15·30 秒，用 PayPal 逐笔付款。"
      },
      brand: { name: "Dear Moment", sub: "AI VOICE · MOVING MESSAGE" },
      hero: {
        pill: "🤍 AI 声音 · 动态留言",
        h1: "为思念的面容<br />添上<em>声音</em>",
        lead: "用一张照片和几句台词，做出带着思念之人面容与声音的视频留言。",
        cap: "“孩子，辛苦了。一定要好好吃饭。”",
        note: "1 张照片 + 台词 + AI 声音 · 15 / 30 / 60 秒视频"
      },
      mode: {
        h: "想传达怎样的心意？",
        sub: "选择模式，我们会准备合适的台词示例和氛围。",
        mourn: { name: "写给思念的人", desc: "追思 · 家人 · 未说的话" },
        love: { name: "理想型 · 偶像的告白", desc: "喜欢风格的温柔告白" },
        avatar: { name: "自定义形象", desc: "祝贺 · 加油 · 礼物" }
      },
      step1: { h: "一张面部照片", s: "正面、明亮的照片最自然。" },
      photo: {
        upload: "上传照片",
        drop: "点这里选择照片",
        change: "换一张",
        remove: "移除",
        presetK: "用示例体验",
        presetA: "示例 A · 虚构人物",
        presetB: "示例 B · 虚构人物",
        note: "照片仅用于 AI 视频生成，不用于服务目的以外的用途，也不会保存在此浏览器中。",
        typeErr: "仅支持 JPG、PNG、WEBP 图片。",
        sizeErr: "请使用 10MB 以下的照片。",
        req: "请上传照片或选择示例。"
      },
      step2: { h: "服装与表情", s: "可以保持原样，也可以按氛围更换。" },
      outfit: {
        h: "服装",
        original: "保持原样",
        suit: "黑色西装",
        knit: "温暖针织",
        hanbok: "传统韩服",
        shirt: "白衬衫",
        custom: "自行输入",
        customPh: "描述想要的服装（例：浅紫针织衫和草帽）"
      },
      expr: {
        h: "表情",
        warm: "温暖的微笑",
        eyes: "温柔的对视",
        solemn: "认真而深沉",
        moved: "感动含泪",
        bright: "灿烂的笑容"
      },
      step3: { h: "声音", s: "选择 AI 声音，或上传你自己的声音样本。" },
      voice: {
        dodoNoClone: "当前付款方式（Dodo Payments）不支持声音克隆，只能选择 AI 声音。",
        ai: "AI 声音",
        mine: "我的声音",
        aiNote: "会按台词所用语言自然朗读。",
        warmMale: "温暖男声",
        softFemale: "柔和女声",
        warmElder: "温暖母辈",
        deep: "沉稳低音",
        bright: "明亮音色",
        preview: "试听",
        f_10: "女声 10代",
        f_20: "女声 20代",
        f_30: "女声 30–40代",
        f_50: "女声 50代+",
        f_50_full: "女声 50代+ · 母亲·奶奶",
        m_10: "男声 10代",
        m_20: "男声 20代",
        m_30: "男声 30–40代",
        m_50: "男声 50代+",
        m_50_full: "男声 50代+ · 父亲·爷爷",
        ageNote: "选择性别和年龄段，点 ▶ 试听声音。",
        upload: "上传音频文件",
        drop: "mp3 · wav · m4a / 60 秒以内",
        note: "音频仅用于声音克隆和 AI 视频生成，不用于服务目的以外的用途。",
        typeErr: "仅支持 mp3、wav、m4a 文件。",
        sizeErr: "请使用 20MB 以下的文件。",
        req: "要用自己的声音，请上传音频文件。"
      },
      step4: { h: "台词", s: "写下想说的话，我们会按长度提示字数。" },
      script: {
        hint: "用标点断句，字幕会更自然。",
        ph: "例：今天也辛苦了。一直谢谢你，很爱你。",
        recommend: "建议 {n} 字",
        over: "比建议多 {n} 字，稍微删减一些更好。",
        under: "比建议短一些，会有停顿，也没关系。",
        example: "填入示例台词",
        clear: "清空",
        req: "请输入台词。",
        empty: "写下台词后，字幕会显示在这里。"
      },
      step5: { h: "时长与付款", s: "价格随时长不同，每支成品视频付款一次。" },
      unit: { sec: "秒" },
      len: {
        "15": { name: "简短问候 · 告白", chars: "约 70 字" },
        "30": { name: "真心信", chars: "约 150 字" },
        "60": { name: "长故事 · 追思信", chars: "约 300 字" },
        recommended: "推荐"
      },
      sum: {
        h: "订单摘要",
        mode: "模式",
        photo: "照片",
        outfit: "服装",
        expr: "表情",
        voice: "声音",
        length: "时长",
        total: "付款金额",
        approx: "金额为美元，税费在结账页面最终确认。",
        photoNone: "未选择",
        custom: "自定义：{v}",
        sample: "示例 {x}",
        myPhoto: "我的照片",
        myVoice: "我的声音样本"
      },
      consent: {
        text: "我只使用本人或已获得权利人（含家属）同意的照片与声音，不会侵犯他人的肖像权、声音权，也不会用于深度伪造、冒充或违法目的。我已阅读并同意下方关于 AI 合成内容以及照片和声音处理方式的说明。",
        need: "勾选同意后即可使用 PayPal 付款。"
      },
      pay: {
        dodoSub: "使用银行卡、Kakao Pay、Naver Pay 或 PAYCO，每支视频单独付款。",
        dodoSecure: "付款由 Dodo Payments 安全处理，银行卡信息不会保存在本站。",
        dodoGate: "勾选同意后即可打开付款按钮。",
        dodoBtn: "使用 Dodo Payments 付款",
        dodoPreparing: "正在打开付款页面…",
        dodoFail: "无法打开付款页面，请稍后再试。",
        dodoStoreFail: "无法在此浏览器中临时保存订单信息。请检查存储空间后重试。",
        dodoNotPaid: "付款尚未完成（状态 {status}）。",
        dodoVerifying: "正在确认付款…",
        dodoVerifyFail: "无法确认付款，请稍后刷新页面。",
        dodoVerified: "付款已确认，继续为您制作视频。",
        dodoNoPending: "付款已确认，但付款前填写的照片和台词已不在此浏览器中，无法自动继续。请保留订单号。",
        h: "付款并制作视频",
        sub: "用 PayPal 账户或银行卡逐笔付款。",
        loading: "正在加载 PayPal 按钮…",
        sdkFail: "无法加载 PayPal 按钮，请检查网络后刷新。",
        noRender: "此浏览器无法显示 PayPal 按钮，请换一个浏览器打开。",
        capturing: "正在确认付款…",
        done: "付款已完成。",
        cancel: "已取消付款，可以重试。",
        error: "付款时出现问题，请稍后重试。",
        notCompleted: "付款尚未完成（状态 {status}）。订单号 {id}",
        captureFail: "付款已发生但确认失败，请在 PayPal 记录中核对订单号。",
        secure: "付款由 PayPal 安全处理，本站不保存银行卡信息。",
        missing: "{items} — 请先填写这些内容，再点一次。",
        needPhoto: "第1步 上传照片",
        needExpr: "第2步 填写表情",
        needVoice: "第3步 上传你的声音",
        needScript: "第4步 输入台词",
        needScriptFix: "第4步 调整台词字数",
        needConsent: "勾选同意"
      },
      receipt: {
        h: "订单已受理",
        sub: "付款完成，已进入制作队列。",
        orderId: "订单号",
        copy: "复制",
        copied: "已复制订单号。",
        amount: "付款金额",
        length: "时长",
        at: "下单时间",
        status: "状态",
        statusPaid: "已付款",
        engine: "AI 视频引擎已连接 —— 付款后自动开始生成视频。",
        engineDesc: "付款完成后会依次进行语音合成和视频生成，完成的视频和 MP4 下载按钮会显示在这张卡片上。",
        webhookSent: "已发送制作请求。",
        webhookSkip: "制作服务器尚未连接，仅保存了订单。",
        webhookFail: "发送制作请求失败，订单已保存。",
        demo: "查看演示预览",
        new: "再做一支"
      },
      demo: {
        h: "演示预览",
        desc: "这不是实际生成的视频，而是用所选照片、台词和时长演示结果画面。",
        badge: "DEMO",
        play: "播放",
        pause: "暂停",
        try: "免付款查看演示",
        close: "收起",
        note: "演示画面的「AI 生成」标记只是屏幕提示。实际视频画面上没有标记，AI 生成记录包含在视频文件信息（元数据）中。",
        aiLabel: "AI 生成"
      },
      orders: {
        h: "订单记录",
        count: "最近 {n} 条 · 仅保存在本浏览器",
        empty: "还没有订单。已付款的视频会记录在本浏览器。",
        item: "{len}秒 · {mode} · {price}"
      },
      faq: {
        h: "需要了解",
        q1: "照片和声音会到哪里？",
        a1: "付款后，照片和音频仅用于 AI 视频生成，不会永久保存在服务器上。生成请求处理后会直接丢弃，不作单独留存；我们也不会在此浏览器中永久保存照片和音频（仅在付款和生成过程中临时使用，关闭窗口后即消失）。成品视频链接可能在一段时间后失效，请保存到设备。",
        q2: "视频会标注是 AI 生成吗？",
        a2: "本服务生成的音频与视频是由 AI 技术合成的内容。画面不加注水印，但生成的视频文件信息（元数据）中包含 AI 生成记录，下单时会确认并同意该视频为 AI 合成内容。",
        q3: "可以用谁的照片？",
        a3: "只能使用本人的照片、声音，或经权利人（含家属）同意的内容。禁止侵犯他人的肖像权、声音权，或用于深度伪造、冒充、违法目的。",
        q4: "付款后怎么收到视频？",
        a4: "付款后此页面会显示进度，并可立即播放完成的视频、下载 MP4。"
      },
      footer: {
        line: "ceptall 的小工具",
        note: "生成的音频与视频是由 AI 技术合成的内容，视频文件信息（元数据）中包含 AI 生成记录。只能使用本人或经权利人同意的照片与声音，禁止侵犯他人肖像权、声音权及用于深度伪造、冒充或违法目的。",
        mbti: "MBTI",
        ideal: "理想型图鉴",
        tarot: "塔罗·四柱",
        time: "时间感"
      },
      aria: { lang: "语言" },
      ex: {
        mourn: [
          "今天也真的很辛苦你了。",
          "记得好好吃饭，别太为难自己。",
          "我一直站在你这边，累了就歇一会儿也没关系。",
          "最喜欢看你笑起来的样子。我真的很爱你。",
          "我在这边一切都好，你也要照顾好自己。"
        ],
        love: [
          "今天也辛苦了。",
          "看到你笑，我也会跟着笑。",
          "以前没说够，但从认识你的那天起，我就一直喜欢你。",
          "我有点笨拙，但心意是真的。",
          "明天、后天，都想和你在一起。"
        ],
        avatar: [
          "生日快乐！",
          "愿你的新一年满是好事。",
          "累的时候就休息一下也没关系，我会一直为你加油。",
          "希望这个视频能成为今天的一份小礼物。",
          "谢谢你，也恭喜你。"
        ]
      }
    }
  };

  /* ---------- 언어 감지 ---------- */
  function normalize(code) {
    var c = String(code == null ? "" : code).toLowerCase().replace(/_/g, "-");
    if (!c) return "";
    if (c.indexOf("zh") === 0) return "zh";
    if (c.indexOf("ko") === 0) return "ko";
    if (c.indexOf("ja") === 0) return "ja";
    if (c.indexOf("es") === 0) return "es";
    if (c.indexOf("en") === 0) return "en";
    return "";
  }
  function fromQuery() {
    try { return normalize(new URLSearchParams(window.location.search).get("lang")); } catch (e) { return ""; }
  }
  function fromStore() {
    try { return normalize(window.localStorage.getItem(STORE)); } catch (e) { return ""; }
  }
  function fromBrowser() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var n = normalize(list[i]);
      if (n) return n;
    }
    return "";
  }

  /* 항상 객체를 돌려준다 — 문자열을 그대로 쓰다 언어가 섞이는 일을 막는다 */
  function detect() {
    var q = fromQuery();
    var s = fromStore();
    var b = fromBrowser();
    var lang = q || s || b || "en";
    var source = q ? "query" : s ? "store" : b ? "browser" : "default";
    if (LANGS.indexOf(lang) < 0) { lang = "en"; source = "default"; }
    return { lang: lang, source: source, query: q, stored: s, browser: b };
  }

  var D = detect();
  var lang = D.lang;

  /* ---------- 문구 조회 ---------- */
  function walk(obj, path) {
    var parts = String(path || "").split(".");
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== "object") return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }
  function fmt(tpl, vars) {
    if (tpl == null) return "";
    if (typeof tpl !== "string") return tpl;
    if (!vars) return tpl;
    return tpl.replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] == null ? m : String(vars[k]);
    });
  }
  function t(path, vars) {
    var v = walk(STR[lang], path);
    if (v === undefined) v = walk(STR.en, path);
    if (v === undefined) v = walk(STR.ko, path);
    if (v === undefined) return "";
    return fmt(v, vars);
  }
  function pack() { return STR[lang] || STR.en; }

  function locale() {
    return { ko: "ko-KR", en: "en-US", ja: "ja-JP", es: "es-ES", zh: "zh-CN" }[lang] || "en-US";
  }
  function dateLabel(d) {
    try {
      return new Date(d).toLocaleString(locale(), { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch (e) { return String(d || ""); }
  }

  /* ---------- 화면 반영 ---------- */
  function apply(root) {
    var scope = root || document;
    var m = pack().meta || {};
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-CN" : lang);
    document.documentElement.setAttribute("data-lang", lang);
    try {
      if (m.title) document.title = m.title;
      var setMeta = function (sel, attr, val) {
        var el = document.querySelector(sel);
        if (el && val) el.setAttribute(attr, val);
      };
      setMeta('meta[name="description"]', "content", m.desc);
      setMeta('meta[property="og:title"]', "content", m.ogTitle);
      setMeta('meta[property="og:description"]', "content", m.ogDesc);
      setMeta('meta[property="og:site_name"]', "content", m.ogTitle);
      setMeta('meta[name="twitter:title"]', "content", m.ogTitle);
      setMeta('meta[name="twitter:description"]', "content", m.ogDesc);
      setMeta('meta[property="og:locale"]', "content", { ko: "ko_KR", en: "en_US", ja: "ja_JP", es: "es_ES", zh: "zh_CN" }[lang]);
    } catch (e) {}

    var each = function (sel, fn) { Array.prototype.forEach.call(scope.querySelectorAll(sel), fn); };
    each("[data-i18n]", function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    each("[data-i18n-html]", function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    each("[data-i18n-ph]", function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    each("[data-i18n-aria]", function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });

    syncSelect();
    if (window.ceptallSyncHeight) { try { window.ceptallSyncHeight(); } catch (e) {} }
  }

  function syncSelect() {
    var sel = document.getElementById("lang-select");
    if (!sel) return;
    if (sel.value !== lang) sel.value = lang;
    sel.setAttribute("aria-label", t("aria.lang"));
  }

  var NATIVE = { ko: "한국어", en: "English", ja: "日本語", es: "Español", zh: "中文" };
  function buildSwitch() {
    var host = document.getElementById("lang-host");
    if (!host || host.getAttribute("data-ready") === "1") return;
    var opts = LANGS.map(function (code) {
      return '<option value="' + code + '"' + (code === lang ? " selected" : "") + ">" + NATIVE[code] + "</option>";
    }).join("");
    host.innerHTML =
      '<span class="lang-globe" aria-hidden="true">🌐</span>' +
      '<select id="lang-select" aria-label="' + t("aria.lang") + '">' + opts + "</select>" +
      '<span class="lang-caret" aria-hidden="true">▾</span>';
    host.setAttribute("data-ready", "1");
    host.querySelector("select").addEventListener("change", function (e) {
      set(e.target.value);
    });
  }

  var listeners = [];
  function onChange(fn) { if (typeof fn === "function") listeners.push(fn); }
  function fire() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](lang); } catch (e) {}
    }
    try { document.dispatchEvent(new CustomEvent("ceptall:lang", { detail: { lang: lang } })); } catch (e) {}
  }

  function set(next) {
    var n = normalize(next);
    if (LANGS.indexOf(n) < 0 || n === lang) return;
    lang = n;
    try { window.localStorage.setItem(STORE, n); } catch (e) {}
    try {
      var u = new URL(window.location.href);
      if (u.searchParams.get("lang") !== n) {
        u.searchParams.set("lang", n);
        window.history.replaceState({}, "", u.pathname + u.search + u.hash);
      }
    } catch (e) {}
    apply();
    fire();
  }

  window.I18N = {
    langs: LANGS,
    STR: STR,
    get lang() { return lang; },
    detect: detect,
    t: t,
    fmt: fmt,
    pack: pack,
    locale: locale,
    dateLabel: dateLabel,
    apply: apply,
    set: set,
    onChange: onChange,
    buildSwitch: buildSwitch
  };

  function boot() { buildSwitch(); apply(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window, document);
