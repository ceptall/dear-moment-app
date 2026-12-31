/* =========================================================
   Dear Moment — 추가 문구 (v2: 내 목소리 녹음 · 감정 대본 · 생성 진행 · 복제 요금)
   ---------------------------------------------------------
   i18n.js 의 STR 에 깊이 병합(deep merge)해서 기존 키를 덮어쓰거나 새 키를 더한다.
   i18n.js 다음, app.js 앞에서 불러온다.
   ========================================================= */
(function (window) {
  "use strict";

  var I = window.I18N;
  if (!I || !I.STR) return;

  var EXTRA = {
    ko: {
      photo: {
        note: "사진은 영상 생성 목적에만 사용하며, 서버에 영구 보관하지 않아요. 이 브라우저에도 사진을 저장하지 않습니다."
      },
      expr: {
        custom: "직접 입력",
        customPh: "원하는 표정을 적어 주세요 (예: 눈웃음 지으며 편안하게)",
        req: "원하는 표정을 한 줄 적어 주세요."
      },
      voice: {
        note: "올린·녹음한 음성은 목소리 복제와 영상 생성 목적에만 사용하며, 서버에 영구 보관하지 않아요.",
        cloneFee: "내 목소리 복제 +{fee} (5초 복제 포함 $3.69부터 · 초당 +$0.06)",
        cloneFeeNote: "내 목소리로 만들면 목소리 복제 비용 +{fee}가 결제 금액에 더해져요. (5초 복제 포함 $3.69부터 1초 길어질 때마다 +$0.06 — 지금 {n}초 기준)",
        cloneFeeKrw: "내 목소리 복제 +{fee} (5초 복제 포함 4,900원부터 · 초당 +80원)",
        cloneFeeNoteKrw: "내 목소리로 만들면 목소리 복제 비용 +{fee}이 결제 금액에 더해져요. (5초 복제 포함 4,900원부터 1초 길어질 때마다 +80원 — 지금 {n}초 기준)",
        sizeErr: "6MB 이하 음성 파일을 올려 주세요. (60초 이내 mp3·wav·m4a 권장)",
        durErr: "10초 이상인 음성을 올려 주세요."
      },
      sum: { clone: "내 목소리 복제", myVoice: "내 목소리(복제)", payappApprox: "결제 금액은 원화(KRW)이며, 페이앱 결제창에서 최종 결제돼요." },
      hero: { note: "사진 1장 + 대사 + AI 보이스 · 영상은 5~60초 (5·10·15·30초 고정가 + 5~60초 직접 설정)", demo: "예시 영상", price: "5초 2,900원~ · 복제 포함 4,900원 · 로그인 없이 1~3분", ctaStart: "사진 올리고 시작", ctaDemo: "무료 샘플 미리보기" },
      meta: {
        desc: "사진 한 장과 짧은 대사로 그리운 얼굴에 목소리를 입혀 드려요. 5·10·15·30초 고정가와 5~60초 직접 설정으로 만드는 AI 보이스 영상. 의상·표정 커스텀.",
        ogDesc: "그리운 얼굴에 목소리를 입히는 AI 영상 메시지. 5~60초 길이 선택, 국내는 페이앱·해외는 PayPal 1편 결제."
      },
      len: {
        "5": { name: "짧은 한마디", chars: "약 25자" },
        "10": { name: "가벼운 안부", chars: "약 50자" },
        "15": { name: "감정 담은 인사", chars: "약 75자" },
        "30": { name: "진심 담은 편지", chars: "약 150자" },
        recommended: "추천",
        custom: { name: "직접 설정한 길이" },
        cloneNote: "내 목소리로 만들면 목소리 복제 +{fee}가 더해져요. (5초 복제 포함 $3.69부터 초당 +$0.06)",
        cloneNoteKrw: "내 목소리로 만들면 목소리 복제 +{fee}이 더해져요. (5초 복제 포함 4,900원부터 초당 +80원)"
      },
      clen: { h: "직접 설정 (5~60초)", chars: "권장 약", charsUnit: "자" },
      rec: {
        h: "지금 바로 녹음하기",
        sub: "마이크로 10초 이상, 60초 이내로 읽어 주세요. 목소리 결이 그대로 살아나요.",
        sampleNote: "10초 이상 녹음은 AI가 목소리를 학습하는 샘플이에요. 실제 만들어지는 영상 길이(5~60초)와는 별개이며, 결제 금액은 아래에서 고른 영상 길이 기준이에요.",
        start: "🎙️ 지금 바로 녹음하기",
        stop: "■ 녹음 정지",
        again: "다시 녹음",
        recording: "녹음 중",
        done: "녹음 완료 · {s}초",
        preview: "녹음 미리듣기",
        denied: "마이크 사용이 허용되지 않았어요. 주소창의 자물쇠(또는 ⓘ) 아이콘에서 마이크를 '허용'으로 바꾼 뒤 다시 눌러 주세요. iPhone은 주소창 왼쪽 'aA' → 웹사이트 설정 → 마이크를 허용하면 돼요. 아래에서 음성 파일을 올려도 돼요.",
        embedded: "지금 페이지(임베드)에 마이크 권한이 아직 전달되지 않았어요. 페이지를 새로고침하거나 새 창에서 열어 다시 시도해 주세요. 아래에서 음성 파일을 올려도 돼요.",
        inapp: "카카오톡·인스타그램 같은 앱 안 브라우저에서는 마이크가 막혀요. 화면 오른쪽 위 메뉴에서 '다른 브라우저로 열기'를 누르거나, 아래에서 음성 파일을 올려 주세요.",
        noMic: "마이크를 찾지 못했어요. 기기에 마이크가 연결돼 있는지 확인하거나, 아래에서 음성 파일을 올려 주세요.",
        busy: "다른 앱이나 통화가 마이크를 쓰고 있어요. 잠시 후 다시 시도하거나, 아래에서 음성 파일을 올려 주세요.",
        openNew: "새 창에서 열기",
        openNewNote: "새 창(기본 브라우저)에서 열면 마이크 권한을 다시 요청할 수 있어요.",
        noSupport: "이 브라우저는 녹음을 지원하지 않아요. 음성 파일을 올려 주세요.",
        fail: "녹음을 시작하지 못했어요. 잠시 후 다시 시도하거나 음성 파일을 올려 주세요.",
        tooShort: "10초 이상 녹음해 주세요. (지금 {s}초)"
      },
      guide: {
        h: "감정 담아 읽기 · 샘플 대본",
        sub: "마음에 드는 대본을 소리 내어 읽으며 녹음해 보세요. 감정이 살아 있는 목소리가 영상에 그대로 담겨요.",
        use: "이 대본을 대사로 넣기",
        useDone: "대사 칸에 넣었어요.",
        longing: { t: "그리움 · 따뜻함", s: "오랜만이야. 잘 지내고 있지? 네가 웃던 모습이 자꾸 생각나서 목소리 남겨." },
        flutter: { t: "설렘 · 다정함", s: "오늘따라 네가 유난히 보고 싶네. 하루 끝날 때쯤 내 목소리 들으면서 푹 쉬어." },
        cheer: { t: "밝음 · 응원", s: "정말 고생 많았어! 네가 해낼 줄 알았어. 오늘만큼은 마음껏 웃고 행복하자." },
        teary: { t: "진심 · 뭉클함", s: "그때 미처 다 전하지 못한 말이 있었어. 정말 고마웠고, 늘 응원하고 있을게." }
      },
      gen: {
        title: "지금 영상을 만들고 있어요",
        s1: "음성 합성",
        s2: "영상 생성",
        s3: "완성",
        waiting: "보통 30초~3분 걸려요. 이 화면을 닫아도 주문 번호로 다시 확인할 수 있어요.",
        download: "MP4 다운로드",
        downloadHint: "영상 링크는 일정 기간 뒤 만료될 수 있어요. 받은 뒤 기기에 저장해 주세요.",
        resultNotice: "AI 기술로 합성된 영상이에요. 권리자 동의 없이 타인의 사진·음성을 공유·게시하거나 사칭·불법 목적에 쓰지 마세요. 올린 사진·음성은 서버에 영구 보관되지 않고, 영상 링크는 일정 기간 뒤 만료될 수 있어요.",
        fail: "영상을 만들지 못했어요.",
        tooShort: "대사가 너무 짧아 영상을 만들 수 없어요. 대사를 조금 더 길게 써 주세요.",
        netFail: "연결이 끊겨 진행 상황을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
        timeout: "생성이 예상보다 오래 걸리고 있어요. 잠시 후 이 화면을 새로고침하면 이어서 확인할 수 있어요.",
        retry: "다시 확인",
        done: "영상이 완성됐어요!",
        queued: "대기 중",
        processing: "영상 생성 중",
        synth: "음성 합성 중",
        failed: "생성 실패",
        pending: "결제 확인됨 · 제작 준비 중",
        copyLink: "영상 링크 복사",
        copied: "영상 링크를 복사했어요.",
        copyFail: "링크를 복사하지 못했어요. 다운로드 버튼을 이용해 주세요.",
        noCredit: "지금은 생성 엔진 사용량이 소진되어 영상을 만들 수 없어요. 주문 번호와 함께 운영자에게 알려 주세요.",
        sub: "잠시만 기다려 주세요. 보통 1~3분 걸려요.",
        sub2: "AI 목소리와 대사를 준비하고 있어요. 잠시만 기다려 주세요.",
        sub3: "영상으로 합성하고 있어요. 보통 1~3분 걸려요.",
        elapsed: "경과 시간",
        eta: "보통 1~3분",
        st1: "결제 확인 완료",
        st2: "AI 목소리·대사 준비",
        st3: "영상 합성·렌더링",
        st4: "완성",
        keep: "생성 중에는 창을 닫거나 새로고침하지 마세요. 창을 닫아도 같은 브라우저에서 다시 열면 이어서 확인할 수 있어요.",
        doneTitle: "영상이 완성됐어요!",
        doneSub: "아래에서 재생하고 MP4로 저장할 수 있어요.",
        failedTitle: "영상을 만들지 못했어요",
        failedSub: "결제는 완료된 상태예요. 아래 '다시 시도'를 누르거나 문의로 주문 번호를 보내 주세요.",
        retryTry: "다시 시도",
        contact: "문의하기"
      },
      recover: {
        title: "결제는 완료됐어요 · 영상은 아직 만들어지지 않았어요",
        body: "결제 전에 넣은 사진·목소리·대사가 이 브라우저에 남아 있지 않아 영상 만들기가 시작되지 않았어요. 위쪽에서 사진·목소리·대사를 다시 넣고 아래 버튼을 누르면 추가 결제 없이 바로 만들 수 있어요.",
        start: "추가 결제 없이 영상 만들기 시작",
        orderInfo: "결제한 주문 · {id} · {amount}",
        started: "추가 결제 없이 영상 만들기를 시작했어요."
      },
      script: {
        tooLong: "{n}자까지 담을 수 있어요. 지금 {cur}자예요 — 조금만 줄여 주세요.",
        tooShort: "이 길이에는 {n}자 이상 필요해요. 지금 {cur}자예요 — 조금만 더 적어 주세요."
      },
      receipt: {
        engine: "AI 영상 엔진 연결됨 — 결제 후 자동으로 영상이 만들어져요.",
        engineDesc: "결제가 끝나면 음성 합성 → 영상 생성 순서로 진행되고, 완성 영상과 MP4 다운로드 버튼이 이 카드에 나타나요."
      },
      notice: {
        h: "주문 전에 꼭 확인해 주세요",
        n1: "본인 또는 권리자(유족 포함)의 동의를 받은 사진·음성만 사용할 수 있어요. 타인의 초상권·음성권을 침해하거나 딥페이크·사칭·불법 목적에 쓰는 것은 금지됩니다.",
        n2: "이 서비스가 만드는 음성·영상은 AI 기술로 합성된 콘텐츠예요. 실제 인물의 목소리·모습과 다를 수 있고, 영상 파일 정보(메타데이터)에 AI 생성 기록이 포함됩니다.",
        n3: "올린 사진과 녹음 파일은 영상 생성 목적에만 사용하며, 서버에 영구 보관하지 않아요. 생성 요청을 처리한 뒤 별도로 저장하지 않고 폐기하며, 브라우저에 잠시 남는 정보는 창을 닫으면 사라져요. 완성 영상 링크는 일정 기간 뒤 만료될 수 있으니 기기에 저장해 주세요."
      },
      faq: {
        a1: "결제 후 사진과 음성은 AI 영상 생성에만 사용하며, 서버에 영구 보관하지 않습니다. 생성 요청을 처리한 뒤 별도로 저장하지 않고 폐기하고, 이 브라우저에도 사진·음성을 영구 저장하지 않습니다(결제·생성 과정에서만 잠시 쓰이고 창을 닫으면 사라져요). 완성된 영상 링크는 일정 기간 뒤 만료될 수 있으니 기기에 저장해 주세요.",
        a4: "결제하면 이 화면에 진행률이 표시되고, 완성된 영상을 바로 재생하거나 MP4로 내려받을 수 있어요.",
        q5: "결제한 영상을 다시 받을 수 있나요?",
        a5: "완성 영상은 화면에서 바로 재생되고, MP4로 내려받거나 영상 링크를 복사해 공유할 수 있어요. 창을 닫더라도 같은 브라우저에서 6시간 이내에 다시 열면 미완료 주문이 자동으로 복구되고, 하단 '주문 내역'에서 다시 재생하거나 MP4로 저장할 수 있어요. (영상 링크는 일정 기간 뒤 만료될 수 있으니 받은 뒤 저장해 두세요.)",
        q6: "영상이 만들어지지 않으면 어떻게 되나요?",
        a6: "네트워크나 엔진 오류로 영상이 생성되지 않은 경우 추가 비용 없이 재생성을 시도해요. 그래도 최종적으로 완성되지 않으면 주문 번호를 기준으로 결제 금액 전액을 환불해 드려요. 주문 내역의 주문 번호를 복사해 <a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">문의</a>로 보내 주시면 바로 확인해 드려요."
      },
      price: {
        approxNote: "작은 글씨의 환산 금액은 참고용이에요. 실제 결제는 USD로 진행되고, 환율에 따라 조금 달라질 수 있어요.",
        payappNote: "표시 금액은 페이앱에서 원화로 결제되는 실제 금액이에요. (5초 2,900원부터 60초 24,900원까지, 5~60초 직접 설정 포함)"
      },
      pay: {
        refundNote: "생성 실패 시 추가 비용 없이 재생성하고, 최종 미생성 시 결제 금액 전액을 환불해 드려요.",
        payappSub: "페이앱 결제창에서 카드·계좌이체 등 페이앱 결제수단으로 원화 결제해요.",
        payappSecure: "결제는 페이앱(PayApp)에서 안전하게 처리되고, 카드 정보는 이 사이트에 저장되지 않아요.",
        payappGate: "동의에 체크하면 페이앱 결제 버튼이 열려요.",
        payappRefund: "생성 실패 시 추가 비용 없이 재생성하고, 최종 미생성 시 결제 금액 전액을 환불해 드려요. 주문 번호를 복사해 문의로 보내 주세요.",
        payappBtn: "페이앱으로 결제 · {amount}",
        payappPreparing: "페이앱 결제창을 여는 중이에요…",
        payappStartFail: "페이앱 결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.",
        payappConfirming: "페이앱 결제 결과를 확인하고 있어요… 결제 창에서 결제를 마쳐 주세요.",
        payappPopupBlocked: "페이앱 결제 창을 열지 못했어요. 브라우저의 팝업 차단을 풀고 다시 시도해 주세요.",
        payappCancel: "페이앱 결제 창을 닫았어요. 결제를 마치지 않았다면 다시 시도할 수 있어요.",
        payappSlow: "결제 확인이 늦어지고 있어요. 결제를 마쳤다면 잠시 후 새로고침해 주세요.",
        payappVerifyFail: "결제 확인에 실패했어요. 잠시 후 새로고침해 주세요.",
        payappVerified: "결제가 확인됐어요. 영상 만들기를 이어갑니다.",
        payappNoPending: "결제는 확인됐어요. 다만 결제 전에 입력한 사진·대사 정보가 이 브라우저에 남아 있지 않아 이어서 만들 수 없어요. 주문 번호를 보관해 주세요.",
        payappNeedInput: "결제가 확인됐어요. 아래 안내에 따라 사진·목소리·대사를 다시 넣으면 추가 결제 없이 영상을 만들 수 있어요.",
        payappOtherWindow: "결제가 확인됐어요. 결제를 시작한 창에서 영상 만들기가 이어집니다.",
        payappPhoneLabel: "휴대폰 번호",
        payappPhonePh: "010-1234-5678",
        payappPhoneHint: "페이앱 결제창으로 바로 이동하는 데 쓰여요. 문자는 발송하지 않아요.",
        payappPhoneReq: "휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)",
        payappPhoneBad: "휴대폰 번호를 다시 확인해 주세요. (예: 010-1234-5678)"
      },
      receipt: {
        refundNote: "영상이 만들어지지 않으면 '다시 시도'로 재생성을 시도해요. 계속 진행되지 않으면 주문 번호를 복사해 <a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">문의</a>로 보내 주세요 — 최종 미생성 시 전액 환불해 드려요."
      }
    },

    en: {
      photo: {
        note: "Your photo is used only to create your video and isn't stored permanently on our server or saved in this browser."
      },
      expr: {
        custom: "Custom",
        customPh: "Describe the expression (e.g. a soft eye smile, relaxed)",
        req: "Please describe the expression in one line."
      },
      voice: {
        note: "The audio you upload or record is used only for voice cloning and video generation, and isn't stored permanently on our server.",
        cloneFee: "Voice cloning +{fee} (from $3.69 total at 5s · +$0.06 per second)",
        cloneFeeNote: "Using your own voice adds the voice cloning fee of +{fee} to the total. (From $3.69 total at 5s, +$0.06 for each extra second — for {n}s)",
        cloneFeeKrw: "Voice cloning +{fee} (from ₩4,900 total at 5s · +₩80 per second)",
        cloneFeeNoteKrw: "Using your own voice adds the voice cloning fee of +{fee} to the total. (From ₩4,900 total at 5s, +₩80 for each extra second — for {n}s)",
        sizeErr: "Please upload an audio file under 6MB (mp3, wav or m4a, up to 60 seconds).",
        durErr: "Please upload audio that is at least 10 seconds long."
      },
      sum: { clone: "Voice cloning", myVoice: "My voice (cloned)", payappApprox: "The total is charged in Korean won (KRW) in the PayApp checkout." },
      hero: { note: "One photo + a few lines + AI voice · videos of 5 to 60 seconds (fixed prices for 5 / 10 / 15 / 30s + custom length)", demo: "Sample video", price: "5s from $1.99 · $3.69 with voice cloning · No sign-up", ctaStart: "Start with a photo", ctaDemo: "Watch free sample" },
      meta: {
        desc: "One photo and a few lines give a voice to the face you miss. AI video messages from 5 to 60 seconds with custom outfit, expression and voice.",
        ogDesc: "AI video messages that give a voice to the face you miss. Choose 5 to 60 seconds, paid per video."
      },
      len: {
        "5": { name: "A few words", chars: "about 25 chars" },
        "10": { name: "A light hello", chars: "about 50 chars" },
        "15": { name: "A heartfelt greeting", chars: "about 75 chars" },
        "30": { name: "A sincere letter", chars: "about 150 chars" },
        recommended: "Recommended",
        custom: { name: "Custom length" },
        cloneNote: "Using your own voice adds +{fee} for voice cloning. (From $3.69 total at 5s, +$0.06 per second)",
        cloneNoteKrw: "Using your own voice adds +{fee} for voice cloning. (From ₩4,900 total at 5s, +₩80 per second)"
      },
      clen: { h: "Custom length (5–60s)", chars: "about", charsUnit: "chars" },
      rec: {
        h: "Record right now",
        sub: "Read for 10 to 60 seconds with your microphone. The voice you record is what the video speaks with.",
        sampleNote: "A recording of 10+ seconds is a sample the AI learns your voice from. It is separate from the actual video length (5–60 s) — the price is based on the video length you choose below.",
        start: "🎙️ Record right now",
        stop: "■ Stop recording",
        again: "Record again",
        recording: "Recording",
        done: "Recorded · {s}s",
        preview: "Preview your recording",
        denied: "Microphone access is blocked. Set the mic to Allow from the lock (or ⓘ) icon in the address bar, then tap again. On iPhone, tap 'aA' at the left of the address bar → Website Settings → Microphone → Allow. You can also upload an audio file below.",
        embedded: "This embedded page hasn't been granted microphone access yet. Refresh the page or open it in a new window and try again. You can also upload an audio file below.",
        inapp: "Mic recording is blocked inside in-app browsers like KakaoTalk or Instagram. Open this page in your browser from the menu at the top right, or upload an audio file below.",
        noMic: "No microphone was found. Check that a mic is connected, or upload an audio file below.",
        busy: "Another app or call is using the microphone. Try again in a moment, or upload an audio file below.",
        openNew: "Open in a new window",
        openNewNote: "Opening in a new window (your default browser) lets the browser ask for mic access again.",
        noSupport: "This browser can't record audio. Please upload an audio file instead.",
        fail: "Couldn't start recording. Try again in a moment, or upload an audio file.",
        tooShort: "Please record at least 10 seconds. ({s}s so far)"
      },
      guide: {
        h: "Read with feeling · sample scripts",
        sub: "Read a script aloud while you record. The emotion in your voice carries straight into the video.",
        use: "Use this script",
        useDone: "Added to your script.",
        longing: { t: "Longing · warmth", s: "It's been a while. Are you doing okay? I keep picturing your smile, so I'm leaving you my voice." },
        flutter: { t: "Butterflies · tenderness", s: "I miss you more than usual today. Listen to my voice at the end of the day and rest well." },
        cheer: { t: "Bright · cheering you on", s: "You worked so hard! I knew you'd make it. Today, laugh as much as you like and be happy." },
        teary: { t: "Sincere · tearful", s: "There was something I never got to say back then. Thank you, truly — I'll always be cheering for you." }
      },
      gen: {
        title: "Making your video right now",
        s1: "Voice",
        s2: "Video",
        s3: "Done",
        waiting: "This usually takes 30 seconds to 3 minutes. You can come back with your order number even if you close this page.",
        download: "Download MP4",
        downloadHint: "The video link can expire after a while — save the file once you download it.",
        resultNotice: "This video is synthesized with AI. Don't share or post someone else's photo or voice without the rights holder's consent, or use it for impersonation or illegal purposes. Your uploaded photo and voice aren't stored permanently on the server, and the video link can expire after a while.",
        fail: "We couldn't make the video.",
        tooShort: "The script is too short to make a video. Please write a little more.",
        netFail: "The connection dropped before we could confirm progress. Please try again in a moment.",
        timeout: "This is taking longer than expected. Reload this page in a few minutes to check again.",
        retry: "Check again",
        done: "Your video is ready!",
        queued: "In queue",
        processing: "Rendering video",
        synth: "Synthesizing voice",
        failed: "Generation failed",
        pending: "Payment confirmed · getting ready",
        copyLink: "Copy video link",
        copied: "Video link copied.",
        copyFail: "Couldn't copy the link. Please use the download button.",
        noCredit: "The generation engine is out of credit right now, so the video can't be made. Please send your order number to the operator.",
        sub: "Please wait a moment — this usually takes 1–3 minutes.",
        sub2: "Preparing the AI voice and lines. Please wait a moment.",
        sub3: "Compositing your video — this usually takes 1–3 minutes.",
        elapsed: "Elapsed",
        eta: "Usually 1–3 min",
        st1: "Payment confirmed",
        st2: "AI voice & lines",
        st3: "Video render",
        st4: "Done",
        keep: "Please don't close or reload this window while the video is being made. If you do, reopen it in the same browser to check again.",
        doneTitle: "Your video is ready!",
        doneSub: "Play it below and save it as MP4.",
        failedTitle: "We couldn't make the video",
        failedSub: "Your payment is complete. Tap 'Try again' below, or send your order number to us through Contact.",
        retryTry: "Try again",
        contact: "Contact"
      },
      recover: {
        title: "Payment complete · your video hasn't been made yet",
        body: "The photo, voice and lines you entered before paying aren't in this browser, so video creation didn't start. Enter the photo, voice and lines again above, then press the button below — you can start right away with no extra payment.",
        start: "Start making the video — no extra payment",
        orderInfo: "Paid order · {id} · {amount}",
        started: "Started making your video with no extra payment."
      },
      script: {
        tooLong: "Up to {n} characters for this length. You have {cur} — please trim a little.",
        tooShort: "This length needs at least {n} characters. You have {cur} — please add a little."
      },
      receipt: {
        engine: "AI video engine connected — your video is made automatically after payment.",
        engineDesc: "Once payment is done, voice synthesis and video generation run in order, and the finished video with an MP4 download button appears in this card."
      },
      notice: {
        h: "Please read before ordering",
        n1: "Use only photos and voice recordings that are yours or that you have the rights holder's consent to use (including bereaved family). Infringing someone else's likeness or voice rights, or using them for deepfakes, impersonation or illegal purposes, is prohibited.",
        n2: "The voice and video this service creates are content synthesized with AI technology. They may differ from the real person's voice or appearance, and the video file's metadata records that it was AI-generated.",
        n3: "Photos and recordings you upload are used only to create your video and are not stored permanently on our server. After the generation request is processed they are discarded with no separate archive, and what briefly stays in your browser disappears when you close the window. Finished video links can expire after a while, so save the file to your device."
      },
      faq: {
        a1: "After payment, your photo and voice are used only to create your AI video and are not stored permanently on our server. They are discarded with no separate archive once the generation request is processed, and we don't store them permanently in this browser either (they are used briefly only during payment and generation and disappear when you close the window). Finished video links can expire after a while, so save the file to your device.",
        a4: "After payment this page shows progress, then lets you play the finished video and download it as MP4.",
        q5: "Can I get my video again later?",
        a5: "The finished video plays right on the page, and you can download it as MP4 or copy and share the video link. If you close the window, reopening this page in the same browser within 6 hours restores an unfinished order automatically, and you can play or save the MP4 again from 'Order history' below. (Video links can expire after a while, so save the file once you have it.)",
        q6: "What if the video can't be made?",
        a6: "If a network or engine error stops the video from being generated, we try again at no extra cost. If it still can't be finished, we refund the full amount based on your order number. Copy the order number from Order history and send it through our <a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">contact page</a> and we'll look into it right away."
      },
      price: {
        approxNote: "",
        payappNote: "Prices are the exact KRW amounts charged by PayApp (from ₩2,900 for 5 seconds to ₩24,900 for 60 seconds, including custom lengths of 5–60 seconds)."
      },
      pay: {
        refundNote: "If generation fails we retry at no extra cost, and if the video still can't be made we refund the full amount.",
        payappSub: "Pay in KRW with PayApp (card, bank transfer and other PayApp methods).",
        payappSecure: "Payment is handled securely by PayApp; card details are never stored on this site.",
        payappGate: "Tick the consent box to open the PayApp button.",
        payappRefund: "If generation fails we retry at no extra cost, and if the video still can't be made we refund the full amount. Copy your order number and send it through the contact page.",
        payappBtn: "Pay with PayApp · {amount}",
        payappPreparing: "Opening the PayApp checkout…",
        payappStartFail: "Couldn't start the PayApp checkout. Please try again shortly.",
        payappConfirming: "Confirming your PayApp payment… finish the payment in the PayApp window.",
        payappPopupBlocked: "Couldn't open the PayApp payment window. Allow pop-ups in your browser and try again.",
        payappCancel: "The PayApp payment window was closed. You can try again if you didn't finish paying.",
        payappSlow: "Payment confirmation is taking longer. If you finished paying, please refresh in a moment.",
        payappVerifyFail: "Couldn't confirm the payment. Please refresh in a moment.",
        payappVerified: "Payment confirmed. Continuing to create your video.",
        payappNoPending: "Payment confirmed, but the photo and script you entered before paying are no longer in this browser, so the video can't continue automatically. Please keep your order ID.",
        payappNeedInput: "Payment confirmed. Enter the photo, voice and lines again as shown below, then you can make the video with no extra payment.",
        payappOtherWindow: "Payment confirmed. Your video continues in the window where you started the payment.",
        payappPhoneLabel: "Mobile number",
        payappPhonePh: "010-1234-5678",
        payappPhoneHint: "Used to open the PayApp checkout directly. No SMS is sent.",
        payappPhoneReq: "Please enter your mobile number (e.g., 010-1234-5678).",
        payappPhoneBad: "Please check your mobile number (e.g., 010-1234-5678)."
      },
      receipt: {
        refundNote: "If the video fails, 'Try again' retries it at no extra cost. If it still doesn't finish, copy your order number and send it through our <a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">contact page</a> — we refund the full amount if the video can't be made."
      }
    },

    ja: {
      photo: {
        note: "写真は映像生成の目的にのみ使用し、サーバーに永久保存しません。このブラウザにも保存されません。"
      },
      expr: {
        custom: "直接入力",
        customPh: "希望の表情を書いてください（例：目で笑ってリラックス）",
        req: "希望の表情を一行で書いてください。"
      },
      voice: {
        note: "アップロード・録音した音声は声の複製と映像生成の目的にのみ使用し、サーバーに永久保存しません。",
        cloneFee: "自分の声の複製 +{fee}（5秒・複製込み $3.69から・1秒ごとに +$0.06）",
        cloneFeeNote: "自分の声で作る場合、声の複製料金 +{fee} が合計金額に加算されます。（5秒・複製込み $3.69から1秒長くなるごとに +$0.06 — 現在 {n}秒）",
        cloneFeeKrw: "自分の声の複製 +{fee}（5秒・複製込み 4,900ウォンから・1秒ごとに +80ウォン）",
        cloneFeeNoteKrw: "自分の声で作る場合、声の複製料金 +{fee} が合計金額に加算されます。（5秒・複製込み 4,900ウォンから1秒長くなるごとに +80ウォン — 現在 {n}秒）",
        sizeErr: "6MB以下の音声ファイルをアップロードしてください（60秒以内のmp3・wav・m4a推奨）。",
        durErr: "10秒以上の音声をアップロードしてください。"
      },
      sum: { clone: "自分の声の複製", myVoice: "自分の声（複製）", payappApprox: "決済金額はウォン（KRW）で、PayAppの決済画面で確定します。" },
      hero: { note: "写真1枚 + セリフ + AIボイス · 映像は5〜60秒（5・10・15・30秒の固定料金＋5〜60秒の直接設定）", demo: "サンプル映像", price: "5秒 $1.99から · 複製込み $3.69 · 登録不要", ctaStart: "写真を選んで始める", ctaDemo: "無料サンプルを見る" },
      meta: {
        desc: "写真1枚と短いセリフで、会いたい人の顔に声を吹き込みます。5〜60秒のAI映像メッセージ。声・衣装・表情のカスタム。",
        ogDesc: "会いたい人の顔に声を吹き込むAI映像メッセージ。5〜60秒の長さを選んで1本ずつ決済。"
      },
      len: {
        "5": { name: "ひと言", chars: "約25字" },
        "10": { name: "軽いあいさつ", chars: "約50字" },
        "15": { name: "気持ちを込めたあいさつ", chars: "約75字" },
        "30": { name: "真心の手紙", chars: "約150字" },
        recommended: "おすすめ",
        custom: { name: "直接設定した長さ" },
        cloneNote: "自分の声を使う場合は声の複製 +{fee} が加算されます。（5秒・複製込み $3.69から1秒ごとに +$0.06）",
        cloneNoteKrw: "自分の声を使う場合は声の複製 +{fee} が加算されます。（5秒・複製込み 4,900ウォンから1秒ごとに +80ウォン）"
      },
      clen: { h: "直接設定（5〜60秒）", chars: "約", charsUnit: "字" },
      rec: {
        h: "今すぐ録音する",
        sub: "マイクで10秒以上、60秒以内で読んでください。声の雰囲気がそのまま映像に残ります。",
        sampleNote: "10秒以上の録音は、AIが声を学習するためのサンプルです。実際に作られる映像の長さ（5〜60秒）とは別で、料金は下で選んだ映像の長さが基準になります。",
        start: "🎙️ 今すぐ録音する",
        stop: "■ 録音を停止",
        again: "録り直す",
        recording: "録音中",
        done: "録音完了 · {s}秒",
        preview: "録音を試聴",
        denied: "マイクの使用が許可されていません。アドレスバー左の鍵（またはⓘ）アイコンからマイクを「許可」に変えて、もう一度押してください。iPhoneはアドレスバー左の「aA」→「Webサイトの設定」→マイクを許可します。下から音声ファイルをアップロードしても大丈夫です。",
        embedded: "この埋め込みページにはまだマイクの権限が渡っていません。ページを再読み込みするか、新しいウィンドウで開いてもう一度お試しください。下から音声ファイルをアップロードしても大丈夫です。",
        inapp: "カカオトークやInstagramなどのアプリ内ブラウザではマイクが使えません。右上のメニューから「ブラウザで開く」を選ぶか、下から音声ファイルをアップロードしてください。",
        noMic: "マイクが見つかりませんでした。マイクが接続されているか確認するか、下から音声ファイルをアップロードしてください。",
        busy: "他のアプリや通話がマイクを使用しています。少ししてから再度お試しいただくか、下から音声ファイルをアップロードしてください。",
        openNew: "新しいウィンドウで開く",
        openNewNote: "新しいウィンドウ（標準ブラウザ）で開くと、マイクの権限を再度リクエストできます。",
        noSupport: "このブラウザは録音に対応していません。音声ファイルをアップロードしてください。",
        fail: "録音を開始できませんでした。少ししてから再度お試しいただくか、音声ファイルをアップロードしてください。",
        tooShort: "10秒以上録音してください。（現在 {s}秒）"
      },
      guide: {
        h: "感情を込めて読む · サンプル台本",
        sub: "気に入った台本を声に出して読みながら録音してみてください。感情のこもった声がそのまま映像に入ります。",
        use: "この台本をセリフに入れる",
        useDone: "セリフ欄に入れました。",
        longing: { t: "恋しさ · 温かさ", s: "久しぶり。元気にしてる？ 笑ってた姿が何度も浮かんで、声を残しておくね。" },
        flutter: { t: "ときめき · 優しさ", s: "今日はいつもより会いたいな。一日の終わりに私の声を聴いて、ゆっくり休んでね。" },
        cheer: { t: "明るく · 応援", s: "本当にお疲れさま！ できると思ってたよ。今日は思いきり笑って幸せでいよう。" },
        teary: { t: "本気 · じんわり", s: "あのとき言えなかった言葉があるの。本当にありがとう。ずっと応援しているよ。" }
      },
      gen: {
        title: "今、映像を作っています",
        s1: "音声合成",
        s2: "映像生成",
        s3: "完成",
        waiting: "通常30秒〜3分かかります。この画面を閉じても注文番号で確認できます。",
        download: "MP4をダウンロード",
        downloadHint: "映像リンクは一定期間で失効することがあります。受け取ったら端末に保存してください。",
        resultNotice: "AI技術で合成された映像です。権利者の同意なく他人の写真・音声を共有・投稿したり、なりすまし・違法な目的に使ったりしないでください。アップロードした写真・音声はサーバーに永久保存されず、映像リンクは一定期間後に失効することがあります。",
        fail: "映像を作成できませんでした。",
        tooShort: "セリフが短すぎて動画を作れません。もう少し長く書いてください。",
        netFail: "通信が切れて進行状況を確認できませんでした。少ししてから再度お試しください。",
        timeout: "生成に時間がかかっています。数分後にこの画面を再読み込みすると続きを確認できます。",
        retry: "再確認",
        done: "映像が完成しました！",
        queued: "待機中",
        processing: "映像を生成中",
        synth: "音声を合成中",
        failed: "生成に失敗",
        pending: "決済確認済み · 準備中",
        copyLink: "映像リンクをコピー",
        copied: "映像リンクをコピーしました。",
        copyFail: "リンクをコピーできませんでした。ダウンロードボタンをお使いください。",
        noCredit: "現在、生成エンジンの利用枠が尽きているため映像を作成できません。注文番号を添えて運営者にご連絡ください。",
        sub: "少々お待ちください。通常1〜3分かかります。",
        sub2: "AIの声とセリフを準備しています。少々お待ちください。",
        sub3: "映像に合成しています。通常1〜3分かかります。",
        elapsed: "経過時間",
        eta: "通常1〜3分",
        st1: "決済確認完了",
        st2: "AIの声・セリフ準備",
        st3: "映像合成・レンダリング",
        st4: "完成",
        keep: "生成中はウィンドウを閉じたり再読み込みしたりしないでください。閉じた場合も同じブラウザで開き直せば続きを確認できます。",
        doneTitle: "映像が完成しました！",
        doneSub: "下のプレーヤーで再生し、MP4で保存できます。",
        failedTitle: "映像を作成できませんでした",
        failedSub: "決済は完了しています。下の「再試行」を押すか、お問い合わせから注文番号をお送りください。",
        retryTry: "再試行",
        contact: "お問い合わせ"
      },
      recover: {
        title: "決済は完了しています · 映像はまだ作られていません",
        body: "決済前に入力した写真・声・セリフがこのブラウザに残っていないため、映像の作成が始まりませんでした。上で写真・声・セリフをもう一度入力し、下のボタンを押すと追加決済なしですぐ作成できます。",
        start: "追加決済なしで映像作成を始める",
        orderInfo: "決済した注文 · {id} · {amount}",
        started: "追加決済なしで映像作成を始めました。"
      },
      script: {
        tooLong: "この長さでは{n}文字までです。現在{cur}文字 — 少し短くしてください。",
        tooShort: "この長さには{n}文字以上必要です。現在{cur}文字 — 少し足してください。"
      },
      receipt: {
        engine: "AI映像エンジン接続済み — 決済後すぐに自動で映像を作ります。",
        engineDesc: "決済が終わると音声合成 → 映像生成の順に進み、完成した映像とMP4ダウンロードボタンがこのカードに表示されます。"
      },
      notice: {
        h: "ご注文の前にご確認ください",
        n1: "ご本人、または権利者（ご遺族を含む）の同意を得た写真・音声のみ使用できます。他人の肖像権・音声権を侵害したり、ディープフェイク・なりすまし・違法な目的に使ったりすることは禁止されています。",
        n2: "このサービスが作る音声・映像は、AI技術で合成されたコンテンツです。実際の人物の声・見た目とは異なる場合があり、映像ファイルの情報（メタデータ）にAI生成の記録が含まれます。",
        n3: "アップロードした写真・録音ファイルは映像生成の目的にのみ使用し、サーバーに永久保存しません。生成リクエストの処理後、別途保存せずに破棄し、ブラウザに一時的に残る情報はウィンドウを閉じると消えます。完成した映像のリンクは一定期間後に失効することがあるので、端末に保存してください。"
      },
      faq: {
        a1: "決済後、写真と音声はAI映像の生成にのみ使用し、サーバーに永久保存しません。生成リクエストの処理後、別途保存せずに破棄し、このブラウザにも写真・音声を永久保存しません（決済・生成の過程で一時的に使われ、ウィンドウを閉じると消えます）。完成した映像のリンクは一定期間後に失効することがあるので、端末に保存してください。",
        a4: "決済するとこの画面に進行状況が表示され、完成した映像を再生してMP4でダウンロードできます。",
        q5: "購入した映像をもう一度受け取れますか？",
        a5: "完成した映像はこの画面ですぐ再生でき、MP4でのダウンロードや映像リンクのコピー・共有もできます。画面を閉じても、同じブラウザで6時間以内に開き直せば未完了の注文が自動で復元され、下の「注文履歴」からいつでも再生・保存できます。（映像リンクは一定期間で失効することがあるので、受け取ったら保存してください。）",
        q6: "映像が作成されなかった場合はどうなりますか？",
        a6: "通信やエンジンのエラーで映像が生成されなかった場合は、追加費用なしで再生成を試みます。それでも完成しない場合は、注文番号を基準に全額返金いたします。注文履歴の注文番号をコピーして<a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">お問い合わせ</a>からお送りください。すぐに確認いたします。"
      },
      price: {
        approxNote: "小さな文字の換算額は目安です。実際の決済はUSDで行われ、為替レートにより多少変わることがあります。",
        payappNote: "表示金額はPayAppでウォン決済される実際の金額です（5秒2,900ウォン〜60秒24,900ウォン、5〜60秒の直接設定を含む）。"
      },
      pay: {
        refundNote: "生成に失敗した場合は追加費用なしで再生成し、最終的に作成できない場合は全額返金します。",
        payappSub: "PayAppの決済画面で、カード・銀行振込などPayAppの決済手段によりウォン（KRW）でお支払いいただけます。",
        payappSecure: "決済はPayAppで安全に処理され、カード情報はこのサイトに保存されません。",
        payappGate: "同意にチェックするとPayApp決済ボタンが開きます。",
        payappRefund: "生成に失敗した場合は追加費用なしで再生成し、最終的に作成できない場合は全額返金します。注文番号をコピーしてお問い合わせからお送りください。",
        payappBtn: "PayAppで決済 · {amount}",
        payappPreparing: "PayAppの決済画面を開いています…",
        payappStartFail: "PayAppの決済を開始できませんでした。しばらくしてからもう一度お試しください。",
        payappConfirming: "PayAppの決済結果を確認しています… 決済ウィンドウでお支払いを完了してください。",
        payappPopupBlocked: "PayAppの決済ウィンドウを開けませんでした。ブラウザのポップアップブロックを解除してからもう一度お試しください。",
        payappCancel: "PayAppの決済ウィンドウを閉じました。お支払いが完了していない場合はもう一度お試しいただけます。",
        payappSlow: "決済の確認に時間がかかっています。お支払いを済ませた場合は、しばらくしてから再読み込みしてください。",
        payappVerifyFail: "決済を確認できませんでした。しばらくしてから再読み込みしてください。",
        payappVerified: "お支払いを確認しました。映像の作成を続けます。",
        payappNoPending: "お支払いは確認できましたが、決済前に入力した写真・セリフがこのブラウザに残っていないため、続けて作成できません。注文番号を控えてください。",
        payappNeedInput: "決済を確認しました。下の案内にしたがって写真・声・セリフをもう一度入力すると、追加決済なしで映像を作成できます。",
        payappOtherWindow: "お支払いを確認しました。決済を開始したウィンドウで映像の作成が続きます。",
        payappPhoneLabel: "携帯電話番号",
        payappPhonePh: "010-1234-5678",
        payappPhoneHint: "PayAppの決済画面へ直接移動するために使います。SMSは送信されません。",
        payappPhoneReq: "携帯電話番号を入力してください（例：010-1234-5678）。",
        payappPhoneBad: "携帯電話番号をもう一度ご確認ください（例：010-1234-5678）。"
      },
      receipt: {
        refundNote: "映像の生成に失敗したら「再試行」で再生成します。それでも進まない場合は注文番号をコピーして<a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">お問い合わせ</a>からお送りください — 最終的に作成できない場合は全額返金します。"
      }
    },

    es: {
      photo: {
        note: "Tu foto se usa solo para crear tu vídeo y no se guarda de forma permanente en el servidor ni en este navegador."
      },
      expr: {
        custom: "Personalizada",
        customPh: "Describe la expresión (p. ej. sonrisa con los ojos, relajada)",
        req: "Describe la expresión en una línea."
      },
      voice: {
        note: "El audio que subes o grabas se usa solo para clonar la voz y generar el vídeo, y no se guarda de forma permanente en el servidor.",
        cloneFee: "Clonar tu voz +{fee} (desde $3.69 en total a 5 s · +$0.06 por segundo)",
        cloneFeeNote: "Usar tu propia voz añade la tarifa de clonación de +{fee} al total. (Desde $3.69 en total a 5 s, +$0.06 por cada segundo adicional — para {n} s)",
        cloneFeeKrw: "Clonar tu voz +{fee} (desde ₩4,900 en total a 5 s · +₩80 por segundo)",
        cloneFeeNoteKrw: "Usar tu propia voz añade la tarifa de clonación de +{fee} al total. (Desde ₩4,900 en total a 5 s, +₩80 por cada segundo adicional — para {n} s)",
        sizeErr: "Sube un archivo de audio de menos de 6 MB (mp3, wav o m4a, hasta 60 segundos).",
        durErr: "Sube un audio de al menos 10 segundos."
      },
      sum: { clone: "Clonar tu voz", myVoice: "Mi voz (clonada)", payappApprox: "El total se cobra en wones (KRW) en el pago de PayApp." },
      hero: { note: "Una foto + unas líneas + voz AI · vídeos de 5 a 60 segundos (precio fijo para 5 / 10 / 15 / 30 s + duración personalizada)", demo: "Vídeo de ejemplo", price: "5 s desde $1.99 · $3.69 con clonación de voz · Sin registro", ctaStart: "Sube una foto y empieza", ctaDemo: "Ver muestra gratis" },
      meta: {
        desc: "Una foto y unas líneas dan voz a la cara que echas de menos. Mensajes en vídeo con IA de 5 a 60 segundos, con ropa, expresión y voz personalizadas.",
        ogDesc: "Mensajes en vídeo con IA que dan voz a la cara que echas de menos. Elige de 5 a 60 segundos, pago por vídeo."
      },
      len: {
        "5": { name: "Unas palabras", chars: "unos 25 car." },
        "10": { name: "Un saludo ligero", chars: "unos 50 car." },
        "15": { name: "Un saludo sentido", chars: "unos 75 car." },
        "30": { name: "Una carta sincera", chars: "unos 150 car." },
        recommended: "Recomendado",
        custom: { name: "Duración personalizada" },
        cloneNote: "Con tu propia voz se añaden +{fee} por clonación. (Desde $3.69 en total a 5 s, +$0.06 por segundo)",
        cloneNoteKrw: "Con tu propia voz se añaden +{fee} por clonación. (Desde ₩4,900 en total a 5 s, +₩80 por segundo)"
      },
      clen: { h: "Duración personalizada (5–60 s)", chars: "aprox.", charsUnit: "car." },
      rec: {
        h: "Grabar ahora mismo",
        sub: "Lee entre 10 y 60 segundos con el micrófono. Tu voz es la que hablará en el vídeo.",
        sampleNote: "Una grabación de 10 s o más es una muestra de la que la IA aprende tu voz. Es independiente de la duración real del vídeo (5–60 s); el precio se calcula según la duración que elijas abajo.",
        start: "🎙️ Grabar ahora mismo",
        stop: "■ Detener grabación",
        again: "Grabar de nuevo",
        recording: "Grabando",
        done: "Grabado · {s} s",
        preview: "Escuchar la grabación",
        denied: "El micrófono está bloqueado. Ponlo en «Permitir» desde el candado (o ⓘ) de la barra de direcciones y vuelve a pulsar. En iPhone, toca «aA» a la izquierda de la barra → Ajustes del sitio web → Micrófono → Permitir. También puedes subir un archivo de audio abajo.",
        embedded: "Esta página insertada aún no tiene permiso para usar el micrófono. Recarga la página o ábrela en una ventana nueva e inténtalo de nuevo. También puedes subir un archivo de audio abajo.",
        inapp: "Los navegadores dentro de apps como KakaoTalk o Instagram bloquean el micrófono. Abre esta página en tu navegador desde el menú de arriba a la derecha o sube un archivo de audio abajo.",
        noMic: "No se encontró ningún micrófono. Comprueba que haya uno conectado o sube un archivo de audio abajo.",
        busy: "Otra app o llamada está usando el micrófono. Inténtalo de nuevo en un momento o sube un archivo de audio abajo.",
        openNew: "Abrir en una ventana nueva",
        openNewNote: "Al abrir en una ventana nueva (tu navegador) podrás volver a conceder el permiso de micrófono.",
        noSupport: "Este navegador no puede grabar audio. Sube un archivo de audio.",
        fail: "No se pudo iniciar la grabación. Inténtalo de nuevo en un momento o sube un archivo de audio.",
        tooShort: "Graba al menos 10 segundos. ({s} s hasta ahora)"
      },
      guide: {
        h: "Leer con emoción · guiones de ejemplo",
        sub: "Lee un guion en voz alta mientras grabas. La emoción de tu voz pasa tal cual al vídeo.",
        use: "Usar este guion",
        useDone: "Añadido a tu guion.",
        longing: { t: "Nostalgia · calidez", s: "Cuánto tiempo sin verte. ¿Estás bien? Me acuerdo de tu sonrisa, así que te dejo mi voz." },
        flutter: { t: "Ilusión · ternura", s: "Hoy te echo de menos más que nunca. Escucha mi voz al final del día y descansa." },
        cheer: { t: "Alegría · ánimo", s: "¡Te esforzaste muchísimo! Sabía que lo lograrías. Hoy ríe todo lo que quieras y sé feliz." },
        teary: { t: "Sinceridad · emoción", s: "Hubo algo que no pude decirte entonces. Gracias de verdad; siempre estaré animándote." }
      },
      gen: {
        title: "Estamos creando tu vídeo ahora",
        s1: "Voz",
        s2: "Vídeo",
        s3: "Listo",
        waiting: "Suele tardar entre 30 segundos y 3 minutos. Puedes volver con tu número de pedido aunque cierres esta página.",
        download: "Descargar MP4",
        downloadHint: "El enlace del vídeo puede caducar con el tiempo: guarda el archivo al descargarlo.",
        resultNotice: "Este vídeo está sintetizado con IA. No compartas ni publiques fotos o voces ajenas sin el consentimiento del titular, ni las uses para suplantación o fines ilegales. Tu foto y voz no se guardan de forma permanente en el servidor y el enlace del vídeo puede caducar con el tiempo.",
        fail: "No pudimos crear el vídeo.",
        tooShort: "El guion es demasiado corto para crear el vídeo. Escribe un poco más.",
        netFail: "Se cortó la conexión antes de confirmar el progreso. Inténtalo de nuevo en un momento.",
        timeout: "Está tardando más de lo esperado. Recarga esta página en unos minutos para ver el estado.",
        retry: "Comprobar de nuevo",
        done: "¡Tu vídeo está listo!",
        queued: "En cola",
        processing: "Generando vídeo",
        synth: "Sintetizando voz",
        failed: "Error de generación",
        pending: "Pago confirmado · preparando",
        copyLink: "Copiar enlace del vídeo",
        copied: "Enlace del vídeo copiado.",
        copyFail: "No se pudo copiar el enlace. Usa el botón de descarga.",
        noCredit: "El motor de generación no tiene saldo ahora mismo, así que el vídeo no se puede crear. Envía tu número de pedido al operador.",
        sub: "Espera un momento: suele tardar 1–3 minutos.",
        sub2: "Preparando la voz de IA y el texto. Espera un momento.",
        sub3: "Componiendo tu vídeo: suele tardar 1–3 minutos.",
        elapsed: "Tiempo transcurrido",
        eta: "Normalmente 1–3 min",
        st1: "Pago confirmado",
        st2: "Voz IA y texto",
        st3: "Renderizado del vídeo",
        st4: "Listo",
        keep: "No cierres ni recargues esta ventana mientras se crea el vídeo. Si se cierra, vuelve a abrirla en el mismo navegador para comprobarlo.",
        doneTitle: "¡Tu vídeo está listo!",
        doneSub: "Reprodúcelo abajo y guárdalo en MP4.",
        failedTitle: "No pudimos crear el vídeo",
        failedSub: "El pago está completado. Pulsa «Reintentar» abajo o envíanos el número de pedido desde Contacto.",
        retryTry: "Reintentar",
        contact: "Contacto"
      },
      recover: {
        title: "Pago completado · el vídeo aún no se ha creado",
        body: "La foto, la voz y el texto que pusiste antes de pagar no están en este navegador, por lo que no se inició la creación. Vuelve a poner arriba la foto, la voz y el texto y pulsa el botón de abajo: se puede crear al momento sin pagar más.",
        start: "Empezar a crear el vídeo sin pagar más",
        orderInfo: "Pedido pagado · {id} · {amount}",
        started: "Empezamos a crear tu vídeo sin pagar más."
      },
      script: {
        tooLong: "Hasta {n} caracteres para esta duración. Tienes {cur}: recorta un poco.",
        tooShort: "Esta duración necesita al menos {n} caracteres. Tienes {cur}: añade un poco."
      },
      receipt: {
        engine: "Motor de vídeo con IA conectado: el vídeo se crea automáticamente tras el pago.",
        engineDesc: "Al terminar el pago se ejecutan en orden la síntesis de voz y la generación del vídeo, y el vídeo final con botón de descarga MP4 aparece en esta tarjeta."
      },
      notice: {
        h: "Antes de pedir, ten en cuenta",
        n1: "Usa solo fotos y voces propias o con el consentimiento del titular de los derechos (incluida la familia). Está prohibido vulnerar los derechos de imagen o voz de otras personas, o usarlas para deepfakes, suplantación o fines ilegales.",
        n2: "La voz y el vídeo que crea este servicio son contenido sintetizado con tecnología de IA. Pueden diferir de la voz o la apariencia de la persona real, y los metadatos del archivo de vídeo registran que se generó con IA.",
        n3: "Las fotos y grabaciones que subes se usan solo para crear tu vídeo y no se guardan de forma permanente en nuestro servidor. Al procesar la solicitud de generación se descartan sin archivo aparte, y lo que queda brevemente en tu navegador desaparece al cerrar la ventana. Los enlaces del vídeo terminado pueden caducar con el tiempo: guarda el archivo en tu dispositivo."
      },
      faq: {
        a1: "Tras el pago, tu foto y tu voz se usan solo para crear tu vídeo con IA y no se guardan de forma permanente en nuestro servidor. Se descartan sin archivo aparte al procesar la solicitud de generación, y tampoco las guardamos de forma permanente en este navegador (se usan un momento solo durante el pago y la generación y desaparecen al cerrar la ventana). Los enlaces del vídeo terminado pueden caducar con el tiempo: guarda el archivo en tu dispositivo.",
        a4: "Tras el pago esta página muestra el progreso y luego te permite reproducir el vídeo terminado y descargarlo en MP4.",
        q5: "¿Puedo recuperar mi vídeo más tarde?",
        a5: "El vídeo terminado se reproduce en esta misma página y puedes descargarlo en MP4 o copiar y compartir el enlace. Aunque cierres la ventana, si vuelves a abrir esta página en el mismo navegador dentro de 6 horas el pedido sin terminar se restaura automáticamente, y puedes volver a reproducirlo o guardarlo cuando quieras desde «Historial de pedidos», abajo. (Los enlaces pueden caducar con el tiempo, así que guarda el archivo al recibirlo.)",
        q6: "¿Y si el vídeo no se puede crear?",
        a6: "Si un error de red o del motor impide generar el vídeo, lo intentamos de nuevo sin coste adicional. Si aun así no se completa, reembolsamos el importe total según el número de pedido. Copia el número de pedido del historial y envíalo por nuestra <a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">página de contacto</a>; lo revisamos enseguida."
      },
      price: {
        approxNote: "La cifra pequeña es una conversión orientativa. El pago real se hace en USD y puede variar ligeramente según el tipo de cambio.",
        payappNote: "Los importes son las cantidades exactas en wones (KRW) que cobra PayApp (desde ₩2,900 por 5 segundos hasta ₩24,900 por 60 segundos, con duración personalizada de 5 a 60 segundos)."
      },
      pay: {
        refundNote: "Si la generación falla, lo reintentamos sin coste adicional; si el vídeo no llega a crearse, reembolsamos el importe total.",
        payappSub: "Paga en wones (KRW) con PayApp (tarjeta, transferencia y otros métodos de PayApp).",
        payappSecure: "PayApp procesa el pago de forma segura; los datos de la tarjeta no se guardan en este sitio.",
        payappGate: "Marca el consentimiento para abrir el botón de PayApp.",
        payappRefund: "Si la generación falla, lo reintentamos sin coste adicional; si el vídeo no llega a crearse, reembolsamos el importe total. Copia tu número de pedido y envíalo por la página de contacto.",
        payappBtn: "Pagar con PayApp · {amount}",
        payappPreparing: "Abriendo el pago de PayApp…",
        payappStartFail: "No se pudo iniciar el pago con PayApp. Inténtalo de nuevo en un momento.",
        payappConfirming: "Confirmando tu pago de PayApp… completa el pago en la ventana de PayApp.",
        payappPopupBlocked: "No se pudo abrir la ventana de pago de PayApp. Permite las ventanas emergentes en tu navegador e inténtalo de nuevo.",
        payappCancel: "Cerraste la ventana de pago de PayApp. Si no terminaste el pago, puedes intentarlo de nuevo.",
        payappSlow: "La confirmación del pago está tardando. Si ya pagaste, recarga en un momento.",
        payappVerifyFail: "No se pudo confirmar el pago. Recarga en un momento.",
        payappVerified: "Pago confirmado. Continuamos con la creación del vídeo.",
        payappNoPending: "Pago confirmado, pero la foto y el guion que introdujiste antes de pagar ya no están en este navegador, así que no se puede continuar automáticamente. Guarda tu ID de pedido.",
        payappNeedInput: "Pago confirmado. Vuelve a poner la foto, la voz y el texto como se indica abajo y podrás crear el vídeo sin pagar más.",
        payappOtherWindow: "Pago confirmado. El vídeo continúa en la ventana donde iniciaste el pago.",
        payappPhoneLabel: "Número de móvil",
        payappPhonePh: "010-1234-5678",
        payappPhoneHint: "Se usa para abrir directamente el pago de PayApp. No se envía ningún SMS.",
        payappPhoneReq: "Introduce tu número de móvil (ej.: 010-1234-5678).",
        payappPhoneBad: "Revisa tu número de móvil (ej.: 010-1234-5678)."
      },
      receipt: {
        refundNote: "Si el vídeo falla, «Reintentar» lo reintenta sin coste. Si sigue sin completarse, copia el número de pedido y envíalo por nuestra <a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">página de contacto</a>: reembolsamos el importe total si no se puede crear."
      }
    },

    zh: {
      photo: {
        note: "照片仅用于生成视频，不会永久保存在服务器上，也不会保存在此浏览器中。"
      },
      expr: {
        custom: "自定义",
        customPh: "描述你想要的表情（例：眯眼微笑、放松自然）",
        req: "请用一句话描述想要的表情。"
      },
      voice: {
        note: "上传或录制的音频仅用于声音克隆和视频生成，不会永久保存在服务器上。",
        cloneFee: "克隆我的声音 +{fee}（5 秒含克隆 $3.69 起 · 每秒 +$0.06）",
        cloneFeeNote: "使用你自己的声音时，总价会加收声音克隆费 +{fee}。（5 秒含克隆 $3.69 起，每多 1 秒 +$0.06 — 当前 {n} 秒）",
        cloneFeeKrw: "克隆我的声音 +{fee}（5 秒含克隆 4,900 韩元起 · 每秒 +80 韩元）",
        cloneFeeNoteKrw: "使用你自己的声音时，总价会加收声音克隆费 +{fee}。（5 秒含克隆 4,900 韩元起，每多 1 秒 +80 韩元 — 当前 {n} 秒）",
        sizeErr: "请上传 6MB 以下的音频文件（建议 60 秒内的 mp3、wav、m4a）。",
        durErr: "请上传 10 秒以上的音频。"
      },
      sum: { clone: "克隆我的声音", myVoice: "我的声音（克隆）", payappApprox: "结算金额以韩元（KRW）计，在 PayApp 结账页完成付款。" },
      hero: { note: "一张照片 + 一段台词 + AI 声音 · 视频 5~60 秒（5 / 10 / 15 / 30 秒固定价 + 5~60 秒自定义时长）", demo: "示例视频", price: "5 秒 $1.99 起 · 含声音克隆 $3.69 · 无需注册", ctaStart: "上传照片开始", ctaDemo: "免费预览示例" },
      meta: {
        desc: "一张照片和一段短台词，为想念的脸庞配上声音。5~60 秒的 AI 视频信息，可定制服装、表情与声音。",
        ogDesc: "为想念的脸庞配上声音的 AI 视频信息。5~60 秒时长可选，按条支付。"
      },
      len: {
        "5": { name: "简短一句话", chars: "约 25 字" },
        "10": { name: "轻松问候", chars: "约 50 字" },
        "15": { name: "带感情的问候", chars: "约 75 字" },
        "30": { name: "真心书信", chars: "约 150 字" },
        recommended: "推荐",
        custom: { name: "自定义时长" },
        cloneNote: "使用你自己的声音会加收 +{fee} 的声音克隆费。（5 秒含克隆 $3.69 起，每秒 +$0.06）",
        cloneNoteKrw: "使用你自己的声音会加收 +{fee} 的声音克隆费。（5 秒含克隆 4,900 韩元起，每秒 +80 韩元）"
      },
      clen: { h: "自定义时长（5~60 秒）", chars: "约", charsUnit: "字" },
      rec: {
        h: "立即录音",
        sub: "用麦克风朗读 10~60 秒，你的声音会直接用在视频里。",
        sampleNote: "10 秒以上的录音是供 AI 学习你声音的样本，与实际生成的视频时长（5~60 秒）无关；价格按下方所选的视频时长计算。",
        start: "🎙️ 立即录音",
        stop: "■ 停止录音",
        again: "重新录音",
        recording: "录音中",
        done: "录音完成 · {s} 秒",
        preview: "试听录音",
        denied: "麦克风权限被拒绝。请在地址栏左侧的锁形（或 ⓘ）图标中把麦克风设为“允许”后再按一次。iPhone：点击地址栏左侧的“aA”→“网站设置”→“麦克风”允许。也可以在下方上传音频文件。",
        embedded: "此嵌入页面尚未获得麦克风权限。请刷新页面，或在新窗口中打开后再试。也可以在下方上传音频文件。",
        inapp: "KakaoTalk、Instagram 等应用内浏览器会拦截麦克风。请点击右上角菜单“在浏览器中打开”，或在下方上传音频文件。",
        noMic: "未找到麦克风。请确认已连接麦克风，或在下方上传音频文件。",
        busy: "其他应用或通话正在使用麦克风。请稍后再试，或在下方上传音频文件。",
        openNew: "在新窗口中打开",
        openNewNote: "在新窗口（默认浏览器）中打开后，可以重新请求麦克风权限。",
        noSupport: "此浏览器不支持录音，请上传音频文件。",
        fail: "无法开始录音。请稍后重试，或上传音频文件。",
        tooShort: "请录制 10 秒以上。（当前 {s} 秒）"
      },
      guide: {
        h: "带感情朗读 · 示例台词",
        sub: "一边朗读喜欢的台词一边录音吧。你声音里的感情会原样留在视频里。",
        use: "把这段台词填入",
        useDone: "已填入台词框。",
        longing: { t: "思念 · 温暖", s: "好久不见，你过得好吗？总想起你笑起来的样子，所以留下我的声音。" },
        flutter: { t: "心动 · 温柔", s: "今天格外想你。一天结束时听着我的声音好好休息吧。" },
        cheer: { t: "明亮 · 加油", s: "你真的辛苦了！我就知道你能做到。今天就尽情地笑、好好幸福吧。" },
        teary: { t: "真心 · 动容", s: "那时候有些话没来得及说。真的很感谢你，我会一直为你加油。" }
      },
      gen: {
        title: "正在为您制作视频",
        s1: "语音合成",
        s2: "视频生成",
        s3: "完成",
        waiting: "通常需要 30 秒到 3 分钟。即使关闭此页面，也可以用订单号再次查看。",
        download: "下载 MP4",
        downloadHint: "视频链接可能在一段时间后失效，下载后请保存到设备。",
        resultNotice: "这是由 AI 技术合成的视频。未经权利人同意，请勿分享或发布他人的照片、声音，也不要用于冒充或违法目的。上传的照片和声音不会永久保存在服务器上，视频链接可能在一段时间后失效。",
        fail: "视频生成失败。",
        tooShort: "台词太短，无法生成视频。请再写长一些。",
        netFail: "连接中断，未能确认进度。请稍后再试。",
        timeout: "生成时间比预期更长。几分钟后刷新本页面即可继续查看。",
        retry: "重新查看",
        done: "视频已完成！",
        queued: "排队中",
        processing: "正在生成视频",
        synth: "正在合成语音",
        failed: "生成失败",
        pending: "已确认付款 · 正在准备",
        copyLink: "复制视频链接",
        copied: "已复制视频链接。",
        copyFail: "无法复制链接，请使用下载按钮。",
        noCredit: "生成引擎的使用额度已用完，暂时无法生成视频。请把订单号告知运营者。",
        sub: "请稍候，通常需要 1~3 分钟。",
        sub2: "正在准备 AI 声音和台词，请稍候。",
        sub3: "正在合成视频，通常需要 1~3 分钟。",
        elapsed: "已用时间",
        eta: "通常 1~3 分钟",
        st1: "付款已确认",
        st2: "AI 声音·台词准备",
        st3: "视频合成·渲染",
        st4: "完成",
        keep: "生成期间请不要关闭或刷新窗口。即使关闭，在同一浏览器重新打开也可继续查看。",
        doneTitle: "视频已完成！",
        doneSub: "可在下方播放并保存为 MP4。",
        failedTitle: "视频生成失败",
        failedSub: "付款已完成。请点击下方的“重试”，或通过“联系我们”发送订单号。",
        retryTry: "重试",
        contact: "联系我们"
      },
      recover: {
        title: "付款已完成 · 视频尚未生成",
        body: "付款前填写的照片、声音、台词没有保存在此浏览器中，因此视频生成没有开始。请在上方重新填写照片、声音、台词，然后点击下方按钮，无需再次付款即可立即生成。",
        start: "无需再次付款，立即开始制作视频",
        orderInfo: "已付款订单 · {id} · {amount}",
        started: "已开始制作视频，无需再次付款。"
      },
      script: {
        tooLong: "该时长最多 {n} 字。现在是 {cur} 字，请稍微精简。",
        tooShort: "该时长至少需要 {n} 字。现在是 {cur} 字，请再补充一些。"
      },
      receipt: {
        engine: "AI 视频引擎已连接 —— 付款后自动开始生成视频。",
        engineDesc: "付款完成后会依次进行语音合成和视频生成，完成的视频和 MP4 下载按钮会显示在这张卡片上。"
      },
      notice: {
        h: "下单前请务必了解",
        n1: "只能使用本人或已获得权利人（含家属）同意的照片与声音。禁止侵犯他人的肖像权、声音权，或用于深度伪造、冒充、违法目的。",
        n2: "本服务生成的音频与视频是由 AI 技术合成的内容。可能与真实人物的声音、外貌有所不同，视频文件信息（元数据）中包含 AI 生成记录。",
        n3: "你上传的照片和录音仅用于生成视频，不会永久保存在服务器上。生成请求处理后会直接丢弃，不作单独留存；浏览器中短暂保留的信息会在关闭窗口后消失。成品视频链接可能在一段时间后失效，请保存到设备。"
      },
      faq: {
        a1: "付款后，照片和音频仅用于 AI 视频生成，不会永久保存在服务器上。生成请求处理后会直接丢弃，不作单独留存；我们也不会在此浏览器中永久保存照片和音频（仅在付款和生成过程中临时使用，关闭窗口后即消失）。成品视频链接可能在一段时间后失效，请保存到设备。",
        a4: "付款后此页面会显示进度，并可立即播放完成的视频、下载 MP4。",
        q5: "之后还能再次获取视频吗？",
        a5: "完成的视频可直接在页面上播放，也能下载 MP4，或复制、分享视频链接。即使关闭窗口，只要在同一浏览器中于 6 小时内重新打开，未完成的订单会自动恢复，并可在下方「订单记录」中随时重新播放或保存 MP4。（视频链接可能在一段时间后失效，请收到后及时保存。）",
        q6: "视频没能生成怎么办？",
        a6: "如果因网络或引擎错误导致视频未生成，我们会不收取额外费用重新生成。若最终仍无法完成，将按订单号全额退款。请复制订单记录中的订单号，通过<a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">联系我们</a>页面发送给我们，我们会尽快处理。"
      },
      price: {
        approxNote: "小字的折算金额仅供参考。实际付款以 USD 结算，汇率可能带来小幅差异。",
        payappNote: "显示金额为 PayApp 以韩元结算的实际价格（5 秒 2,900 韩元起至 60 秒 24,900 韩元，含 5~60 秒自定义时长）。"
      },
      pay: {
        refundNote: "生成失败时不收取额外费用重新生成；若最终仍未生成，将全额退款。",
        payappSub: "在 PayApp 结账页使用银行卡、转账等 PayApp 支付方式以韩元（KRW）付款。",
        payappSecure: "付款由 PayApp 安全处理，本站不保存银行卡信息。",
        payappGate: "勾选同意后即可打开 PayApp 付款按钮。",
        payappRefund: "生成失败时不收取额外费用重新生成；若最终仍未生成，将全额退款。请复制订单号并通过联系我们页面发送给我们。",
        payappBtn: "使用 PayApp 付款 · {amount}",
        payappPreparing: "正在打开 PayApp 结账页…",
        payappStartFail: "无法开始 PayApp 付款，请稍后重试。",
        payappConfirming: "正在确认 PayApp 付款结果… 请在结账窗口完成付款。",
        payappPopupBlocked: "无法打开 PayApp 付款窗口。请在浏览器中允许弹窗后重试。",
        payappCancel: "已关闭 PayApp 付款窗口。如果尚未完成付款，可以重试。",
        payappSlow: "付款确认有所延迟。如已完成付款，请稍后刷新页面。",
        payappVerifyFail: "无法确认付款，请稍后刷新页面。",
        payappVerified: "付款已确认，继续为您制作视频。",
        payappNoPending: "付款已确认，但付款前填写的照片和台词已不在此浏览器中，无法自动继续。请保留订单号。",
        payappNeedInput: "付款已确认。按下方的说明重新填写照片、声音、台词后，无需再次付款即可制作视频。",
        payappOtherWindow: "付款已确认。视频将在开始付款的窗口中继续制作。",
        payappPhoneLabel: "手机号码",
        payappPhonePh: "010-1234-5678",
        payappPhoneHint: "用于直接打开 PayApp 支付窗口，不会发送短信。",
        payappPhoneReq: "请输入手机号码（例：010-1234-5678）。",
        payappPhoneBad: "请再次确认手机号码（例：010-1234-5678）。"
      },
      receipt: {
        refundNote: "视频生成失败时，可点「重试」再次尝试，不收取额外费用。若仍无进展，请复制订单号并通过<a href=\"https://ceptall.co.kr/contact/\" target=\"_blank\" rel=\"noopener\">联系我们</a>发送给我们 — 最终未能生成将全额退款。"
      }
    }
  };

  function merge(dst, src) {
    for (var k in src) {
      if (!Object.prototype.hasOwnProperty.call(src, k)) continue;
      var v = src[k];
      if (v && typeof v === "object" && !Array.isArray(v)) {
        if (!dst[k] || typeof dst[k] !== "object" || Array.isArray(dst[k])) dst[k] = {};
        merge(dst[k], v);
      } else {
        dst[k] = v;
      }
    }
    return dst;
  }

  ["ko", "en", "ja", "es", "zh"].forEach(function (l) {
    if (I.STR[l]) merge(I.STR[l], EXTRA[l] || EXTRA.en);
  });

  try { I.apply(); } catch (e) {}
})(window);
