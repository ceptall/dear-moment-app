# Dear Moment — AI 보이스 · 무빙 메시지 (1단계)

사진 한 장과 짧은 대사로 그리운 얼굴에 목소리를 입히는 유료 영상 메시지 웹앱.
3가지 모드(추모·고백·축하), 의상·표정·목소리 커스텀, 15/30/60초 길이별 PayPal 1편 결제,
KO/EN/JA/ES/ZH 5개국어, PWA(manifest + service worker) 대응.

- 라이브(GitHub Pages): https://ceptall.github.io/dear-moment-app/
- 라이브(ceptall.co.kr): https://ceptall.co.kr/dear-moment/ (WordPress post 12106, 전체화면 앱 셸)
- 배포 방식: `main` 브랜치 push → GitHub Pages 자동 배포

## 구조

```
index.html            앱 셸·전체 마크업 (data-i18n)
style.css             디자인 시스템 (화이트 카드 · 로즈/골드)
assets/i18n.js        KO/EN/JA/ES/ZH 문구 + detect() (항상 {lang} 객체)
assets/pay-config.js  PayPal Client ID · 길이별 가격 · WordPress generate/status URL · 엔진 상태
assets/app.js         모드/사진/스타일/목소리/대사/길이/결제/영수증/데모/주문내역
images/               샘플 인물 2종(AI 생성) · 아이콘 · OG 이미지
manifest.json, sw.js  PWA
```

## 운영 설정 (assets/pay-config.js)

| 값 | 설명 |
| --- | --- |
| `clientId` | PayPal Live Client ID (기존 ceptall-tools 앱 재사용, 공개 값) |
| `prices` | 길이별 USD 가격 — 15초 3.99 / 30초 6.99 / 60초 11.99 |
| `generateUrl` / `statusUrl` | 결제 완료 주문을 POST할 WordPress `dm-payapp/v1/generate` · 진행 상태 `dm-payapp/v1/status`. 비우면 "미설정" 안내만 표시 (2026-12-25 n8n → WordPress 직결) |
| `engine.connected` | fal.ai 연결 여부. false면 "연결 대기" 안내 + 데모 프리뷰 |
| `storageKey` | 주문 내역 localStorage 키 (사진·음성은 저장하지 않음) |

**Secret key와 fal.ai API 키는 이 저장소에 넣지 않습니다.** fal.ai 키는 ceptall.co.kr WordPress 옵션(`dm_fal_settings`)에만 있고, WordPress(`WPCode 13183`)가 fal.ai 를 직접 호출합니다.

## 결제 흐름

0. 결제 전 확인(`onClick` → `validate`): 사진·대사·동의 등 빠진 칸이 있으면 결제창을 열지 않고 `#pp-note`에 빠진 항목을 안내하며 해당 카드(`.is-missing`)로 스크롤·강조한다.
1. 길이 선택 → `createOrder`가 선택 금액으로 PayPal 주문 생성 (`custom_id`에 길이·시각 기록)
2. `onApprove` → `actions.order.capture()` → `status === "COMPLETED"` 확인
3. 주문 내역을 브라우저에 저장 → 영수증 카드(주문 ID·금액·길이·시각) 표시
4. `generateUrl`이 있으면 주문 JSON(모드·의상·표정·목소리·대사·길이·금액·주문 ID·provider·payappOrderId) POST → `{ok, jobId}` → `statusUrl` 5초 폴링
5. 엔진 미연결이면 데모 프리뷰(사진 + 자막 + 파형 + AI 생성 표시)로 결과 화면 미리보기

## fal.ai 연결 시 다음 단계

1. WordPress `dm-payapp/v1/generate`: 주문·결제 검증 → fal.ai(이미지 편집·보이스 클론·TTS·립싱크) 큐 제출 → `status` 폴링
2. 사진·음성 업로드 경로 추가: 현재 1단계는 브라우저 메모리에만 있고 전송하지 않음.
   연결 시에는 사전 서명 URL(S3/R2)로 올리고, 생성 완료 후 원본 자동 삭제.
3. 모델 선택: 이미지→영상(fal.ai Kling/Veo 계열 등) + 보이스 클론/TTS. 15·30·60초 길이별 파라미터.
4. 결과 저장 → 이메일(또는 다운로드 링크) 발송 → 주문 상태 갱신(선택: Supabase/Sheets)
5. AI 생성 표시: 현재 파이프라인은 후처리 없이 생성 엔진 원본을 그대로 전달하므로 영상 화면에는 표시가 없다.
   대신 원본 mp4 파일 메타데이터(C2PA Content Credentials, `digitalSourceType=trainedAlgorithmicMedia`)에 AI 생성 기록이 남는다.
   화면에 보이는 표시를 넣으려면 합성 단계에서 오버레이를 추가해야 한다.

## WordPress 연결

- 페이지 본문: `ca-app` 래퍼 + iframe(`https://ceptall.github.io/dear-moment-app/`) + `ceptall-resize` 높이 동기화
- 앱→부모 스크롤: 결제 버튼을 빈 칸 상태로 누르면 앱이 `{type:'ceptall-scroll', y}` postMessage를 보내고, 부모 래퍼(Ceptall App Fullscreen 플러그인 `ceptall-app-view.php`)가 그 위치로 스크롤한다. iOS Safari는 iframe 안 `scrollIntoView`로 바깥 페이지를 움직이지 않기 때문.
- 전체화면 셸: WPCode 스니펫 `12105`가 `ceptall_app_view_slugs` 필터에 `dear-moment` 추가
  (기존 `12097` personal-color 스니펫은 수정하지 않음)
- Rank Math: SEO 제목 "디어 모먼트 | AI 보이스·무빙 메시지", 메타 설명 "사진 한 장으로 만드는 AI 보이스 비디오 메시지. 15·30·60초, PayPal 결제."
  - 주의: Rank Math 설명 입력란에 한글 "영상"을 넣으면 그 지점부터 입력이 잘리는 편집기 문제가 있어 "비디오"로 표기했다.

## 미검증 / 남은 것

- 실제 PayPal 결제 1건(캡처 완료·영수증·n8n 전송)은 실행하지 않았다. 버튼 렌더링과 길이별 금액 변경은 라이브에서 확인.
- n8n Webhook 실제 전송은 주소가 비어 있어 미검증.
- PayPal 버튼 문구는 PayPal SDK가 브라우저 로케일을 따라간다(앱 언어와 별개). 필요하면 SDK `locale` 파라미터를 붙인다.
- 모바일 실기기(iPhone) 확인은 390px 미리보기로 레이아웃만 확인했다.


## Dodo Payments 전환 준비 (2026-12-20 · 테스트 모드)

기본 결제는 지금처럼 PayPal 이고, **`?pay=dodo` 로 열 때만** Dodo Payments 로 결제합니다.
(`?pay=dodo` 한 번 열면 그 브라우저는 Dodo 로 고정, `?pay=paypal` 로 되돌림. `assets/pay-config.js` 의 `dodo` 블록)

| 항목 | 값 |
| --- | --- |
| 상품 (test mode) | `Dear Moment AI Video` · `pdt_0NuTbPJ1Lr1oMdsRWR5qG` · Pay-What-You-Want (최소 $1.99, 권장 $4.99) |
| 금액 | 길이별 `product_cart[0].amount` (cents): 5s 199 · 10s 349 · 15s 499 · 30s 899 · 그 외 `199 + (초-5)×28` (60s 1739) |
| 체크아웃 세션 | n8n `POST https://n8n.ceptall.co.kr/webhook/dear-moment-dodo-checkout` `{kind:"dear-moment", lengthSec, cloneAddon:false, mode, lang, returnUrl, country}` |
| 결제 확인 | n8n `GET https://n8n.ceptall.co.kr/webhook/dodo-verify?payment_id=pay_...&app=dear-moment` |
| 복귀 후 | sessionStorage `dear_moment_dodo_pending_v1` 의 입력값(사진·음성·대사)을 복원한 뒤 기존 `dear-moment-order` 웹훅으로 영상 생성 시작 |
| 내 목소리 복제 | Dodo 정책(`No voice cloning`)으로 `dodo.cloneAddonEnabled:false` → '내 목소리' 탭 숨김(애드온 `Dear Moment Voice Clone` `adn_0NuTbdWvHyN7SQgjdiKDG` $2.49 는 상품에 연결만 해 둠). 허용되면 `true` 로 바꾸면 다시 붙습니다 |

- **라이브 전환**: n8n `apiBase` → `https://live.dodopayments.com`, 라이브 상품 ID, 라이브 API 키 크레덴셜로 바꾼 뒤 `pay-config.js` 의 `dodo.default` 를 `true` 로 한 줄만 바꾸면 됩니다.
- `?test=pay` 와 함께 쓰면 n8n 이 엔진 호출 없이 데모 영상으로 완료 응답합니다(테스트 결제 금액은 $0.10 이 아니라 정상 단가).

## 결제 수단 분기 — 한국어 방문자 = PayApp(원화) / 해외 = PayPal(USD) (2026-12-24 최종)

| 방문자 | 결제 버튼 | 금액 표시 | 비고 |
| --- | --- | --- | --- |
| `ko` (한국어) | **페이앱으로 결제 · N원** (PayApp 버튼만) | 원화 가격 그대로 (5초 2,900 / 10초 4,900 / 15초 6,900 / 30초 12,900원, 내 목소리 복제는 2,000 + (초-5)×80원 → 5초 +2,000(총 4,900)·10초 +2,400(총 7,300)·15초 +2,800(총 9,700)·30초 +4,000(총 16,900)·60초 +6,400(총 31,300원), 직접 설정 5~60초는 2,900 + (초-5)×400원 → 60초 24,900원) | 직접 설정(5~60초) 칸 포함 |
| `en`·`ja`·`es`·`zh` | **PayPal** 버튼만 | USD + 참고 환산 | 페이앱 안내 없음 |
| `?pay=dodo` (테스트) | Dodo Payments | USD | 기존 테스트 분기 그대로 |

- 판정: `assets/app.js`의 `payProvider()` — `dodoActive()` → `payappActive()` → `paypal`. `payappActive()`는 `?pay=payapp`(세션 고정) → `?pay=paypal`/`?pay=dodo`(해제) → `payapp.default && I.lang === "ko"`. 언어를 바꾸면(`I.onChange`) 결제 버튼도 즉시 다시 붙는다.
- 결제 안내 문구는 수단별 슬롯(`#pp-sub`·`#pp-gate-txt`·`#pp-secure`·`#pp-refund`·`#sum-note`·`#approx-note`·`#clone-fee`·`#clone-fee-note`·`#len-clone-note`)을 `applyPayCopy(provider)` 가 바꾼다. 페이앱 안내는 `pay.payapp*`/`price.payappNote`/`sum.payappApprox`/`*Krw` 키(5개국어).
- **페이앱 흐름**: 버튼 → WP `POST /wp-json/dm-payapp/v1/create` `{seconds, clone, returnUrl}` → PayApp Lite `payrequest()`(PayAppWindow 팝업) → 앱이 3초마다 `GET /wp-json/dm-payapp/v1/verify?orderId&token` 폴링 → `paid:true`면 입력값 복원 + 영수증 + WordPress `dm-payapp/v1/generate`로 생성 시작, 팝업은 닫는다.
- **결제창 바로 열기(2026-12-25)**: `payrequest()` 파라미터에 `redirectpay=1`·`recvphone`(구매자 휴대폰, `#payapp-phone` 입력칸·localStorage `dm-payapp-phone` 기억)·`smsuse=n`·`checkretry=y`·`skip_cstpage=y`를 넘긴다. `openpaytype`은 비워 둔다(값이 없으면 판매자 승인 결제수단이 모두 나옴 — 판매자 결제 설정이 우선). PayApp 문서상 `redirectpay=1`은 `shopname`·`goodname`·`price`·`recvphone`이 모두 있어야 동작하므로, `recvphone`이 없으면 예전처럼 "결제요청 메세지를 전송했습니다"(SMS 화면)로 떨어진다. 지금 결제수단: 신용/체크카드·네이버페이·PAYCO·애플페이·휴대폰 결제·계좌이체(카카오페이·토스페이는 PayApp 판매자 설정에서 미노출).
- **복귀 URL 주의**: WP 백엔드의 `returnurl`은 `https://ceptall.co.kr/dear-moment/?pay=payapp&payapp_order=…&payapp_token=…` 인데, 셸 페이지의 iframe은 WPCode 12208 허용 목록(`lang`·`utm_*`·`target`·`c_time`·`c_name`·`c_diff`)만 전달하므로 `payapp_*` 파라미터가 iframe에 닿지 않는다. 그래서 앱은 ① 같은 탭이면 `sessionStorage` 의 대기 주문에 저장한 `payapp.orderId/token`으로 다시 확인하고 ② 팝업을 띄운 원래 탭은 팝업이 열려 있는 동안 verify를 폴링해 그 탭에서 완료한다.
- WP 백엔드(`dm-payapp/v1/create`)는 2026-12-24부터 `seconds` 5~60초 정수를 받고 원화를 `2,900 + (초-5)×400`원으로 계산한다. 내 목소리 복제 추가금은 길이에 따라 `2,000 + (초-5)×80`원(5초 +2,000 → 60초 +6,400원)으로 늘어난다. 프론트 `payappKrwBase()`/`payappCloneAddon()`/`payappCost()`가 같은 식을 쓰므로 복제 ON/OFF 모두 5·10·15·30·60초와 임의의 직접 설정 값에서 백엔드 금액과 1원 단위로 일치한다. (4초·61초는 백엔드가 `bad_seconds` 400으로 거부하며, 앱에서는 입력이 5~60으로 보정된다.)
- 해외(USD) 복제 추가금도 같은 방식으로 `1.70 + (초-5)×0.06`(5초 +$1.70 → 60초 +$5.00, `cloneAddonPerSec`)이며 백엔드 `cloneAddonUsd` 와 1센트 단위로 같다. 해외 기본가(PayPal 청구)는 기존대로 5·10·15·30초 고정가와 그 외 `1.99 + (초-5)×0.28` 유지.
- 녹음 칸 위에 "10초 이상 녹음은 AI가 목소리를 학습하는 샘플이며 실제 영상 길이(5~60초)와는 별개" 안내를 5개국어(`rec.sampleNote`, `.rec-sample-note`)로 표시한다(2026-12-25).
- 셸 페이지(`ceptall.co.kr/dear-moment/`)의 WPCode 12204 한국어 안내 글은 앱이 보내는 `postMessage({type:'dm-lang', lang})`를 받아 언어가 한국어가 아니면 숨겨진다. 앱 FAQ와 겹쳐 보이던 셸 안내글의 FAQ는 2026-12-24 제거했다.

## 임베드 마이크 권한 (2026-12-24 수정)

- 증상: `https://ceptall.co.kr/dear-moment/`에서 목소리 녹음을 누르면 아이폰·갤럭시 모두 "마이크 사용이 허용되지 않았어요" 오류.
- 원인: 셸 페이지(`Ceptall App Fullscreen` 플러그인)가 거는 iframe의 `allow`에 `microphone`이 없어서, 교차 출처 iframe(`ceptall.github.io`)의 `getUserMedia`가 권한 요청 전에 차단됐다. (응답 헤더의 Permissions-Policy 차단은 없음)
- 수정:
  1. WP 플러그인 `Ceptall App Fullscreen` 1.0.6 — iframe `allow="clipboard-write; fullscreen; autoplay; encrypted-media; microphone"`.
  2. WP 페이지 12106 본문 iframe(`?cfs=0`용)에도 같은 `allow` 추가.
  3. 앱(`assets/app.js` v26) — iOS는 `audio/mp4`, Android Chrome은 `audio/webm;codecs=opus` 우선 선택. 녹음 정지 후 디코딩 실패 시 원본 녹음(m4a/webm)을 그대로 전송. 권한 거부/임베드 차단/인앱 브라우저/마이크 없음/사용 중을 구분해 안내하고, 임베드·인앱에서는 "새 창에서 열기" 링크(`#rec-alt`)를 띄운다. 트랙 정리는 생성 실패 경로에서도 수행.
- WordPress 셸 페이지를 새로 배포하거나 플러그인을 교체할 때는 iframe `allow`에 `microphone`을 꼭 남긴다.
