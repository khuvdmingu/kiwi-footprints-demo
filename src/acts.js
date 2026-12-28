// acts.js — 키위 동작 그림 (v27)
//
//  동작마다 짧은 영상을 Higgsfield(Kling 3.0, 시작·끝 프레임 = assets/kiwi.webp)로 만들고
//  tools/make-act.sh 가 움직이는 구간만 잘라 한 장 묶음(assets/kiwi-act-<id>.webp)으로 만든다.
//  처음·끝 프레임이 몸 그림과 같아서 걷기·멈춤과 이음새 없이 이어진다. 다리는 그대로 코드가 그린다.
//  ox·oy·w·h = 그 프레임이 kiwi.webp 픽셀 좌표에서 차지하는 상자 (kiwi.js 가 몸 그림과 같은 자리 맞춤에 얹는다).
//  옷 입은 키위: 머리 장식(모자·화관·안경 등, headwear.js)은 v28.7 부터 얹는 그림이라 함께 움직인다. 몸을 감싸는 옷은 아직 몸째 그린 그림이라 동작하지 않는다.
import { TEMPER_ACTS } from './temper.js?v=v30.55.0-f67e3ac';

export const ACTS = {
  stretch: { file: 'kiwi-act-stretch.webp?v=v30.55.0-f67e3ac', n: 53, cols: 8, fps: 15, fw: 334, fh: 293, ox: 25.6, oy: -87.1, w: 667.7, h: 585.2 },
  nibble: { file: 'kiwi-act-nibble.webp?v=v30.55.0-f67e3ac', n: 69, cols: 8, fps: 15, fw: 271, fh: 191, ox: 81.1, oy: 141.9, w: 541.2, h: 381.9 },
  lookup: { file: 'kiwi-act-lookup.webp?v=v30.55.0-f67e3ac', n: 71, cols: 8, fps: 15, fw: 266, fh: 204, ox: 81.1, oy: 83.6, w: 532.6, h: 408.9 },
  tilt: { file: 'kiwi-act-tilt.webp?v=v30.55.0-f67e3ac', n: 41, cols: 8, fps: 15, fw: 258, fh: 167, ox: 81.1, oy: 157.5, w: 517.0, h: 334.9 },
  nod: { file: 'kiwi-act-nod.webp?v=v30.55.0-f67e3ac', n: 63, cols: 8, fps: 15, fw: 258, fh: 201, ox: 81.1, oy: 157.5, w: 517.0, h: 401.8 },
  startle: { file: 'kiwi-act-startle.webp?v=v30.55.0-f67e3ac', n: 49, cols: 8, fps: 15, fw: 278, fh: 224, ox: 55.5, oy: 55.1, w: 555.4, h: 447.3 },
  back: { file: 'kiwi-act-back.webp?v=v30.55.0-f67e3ac', n: 75, cols: 8, fps: 15, fw: 284, fh: 199, ox: 78.2, oy: 100.6, w: 568.2, h: 397.5 },
  shiver: { file: 'kiwi-act-shiver.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 287, fh: 173, ox: 79.6, oy: 156.1, w: 573.9, h: 346.3 },
  yawn: { file: 'kiwi-act-yawn.webp?v=v30.55.0-f67e3ac', n: 55, cols: 8, fps: 15, fw: 270, fh: 185, ox: 81.1, oy: 123.4, w: 539.7, h: 369.1 },
  rest: { file: 'kiwi-act-rest.webp?v=v30.55.0-f67e3ac', n: 85, cols: 8, fps: 15, fw: 286, fh: 170, ox: 81.1, oy: 157.5, w: 571.0, h: 339.2, legs: false },
  joy: { file: 'kiwi-act-joy.webp?v=v30.55.0-f67e3ac', n: 69, cols: 8, fps: 15, fw: 312, fh: 337, ox: 56.9, oy: -81.4, w: 623.6, h: 674.8, legs: false },
  blink: { file: 'kiwi-act-blink.webp?v=v30.55.0-f67e3ac', n: 78, cols: 8, fps: 15, fw: 266, fh: 175, ox: 68.3, oy: 149.0, w: 531.2, h: 350.6 },   // 숨 고르기 — 눈을 지그시 감았다 뜸 (rest 1차 영상)
  sniff: { file: 'kiwi-act-sniff.webp?v=v30.55.0-f67e3ac', n: 67, cols: 8, fps: 15, fw: 316, fh: 184, ox: 79.6, oy: 156.1, w: 632.2, h: 367.6 },   // 킁킁 — 부리 끝을 땅에 대고 냄새
  probe: { file: 'kiwi-act-probe.webp?v=v30.55.0-f67e3ac', n: 72, cols: 8, fps: 15, fw: 268, fh: 206, ox: 79.6, oy: 157.5, w: 536.9, h: 411.7 },   // 땅 파기 — 부리를 깊이 꽂았다 빼기
  lookaround: { file: 'kiwi-act-lookaround.webp?v=v30.55.0-f67e3ac', n: 69, cols: 8, fps: 15, fw: 266, fh: 202, ox: 81.1, oy: 89.2, w: 531.2, h: 403.2 },   // 두리번 — 뒤돌아보고 정면도 한 번
  brace: { file: 'kiwi-act-brace.webp?v=v30.55.0-f67e3ac', n: 74, cols: 8, fps: 15, fw: 282, fh: 186, ox: 81.1, oy: 126.2, w: 563.9, h: 371.9 },   // 바람 버티기 — 몸을 낮춰 바람 쪽으로 (SOLO=1 로 바람 줄기 걷어 냄)
  sneeze: { file: 'kiwi-act-sneeze.webp?v=v30.55.0-f67e3ac', n: 45, cols: 8, fps: 15, fw: 286, fh: 241, ox: 79.6, oy: 58.0, w: 572.4, h: 482.8 },   // 재채기
  // 변형: variantOf 가 있으면 그 동작이 나올 때 무작위로 함께 고른다 (같은 상황·같은 사건, 모습만 다르게)
  sneezeB: { file: 'kiwi-act-sneeze-b.webp?v=v30.55.0-f67e3ac', n: 58, cols: 8, fps: 15, fw: 295, fh: 259, ox: 81.1, oy: -11.7, w: 590.9, h: 518.4, variantOf: 'sneeze' },   // 재채기 뒤 눈이 동그래지고 입이 벌어지는 놀란 얼굴
  braceB: { file: 'kiwi-act-brace-b.webp?v=v30.55.0-f67e3ac', n: 59, cols: 8, fps: 15, fw: 344, fh: 190, ox: -54.0, oy: 131.9, w: 687.6, h: 379.0, variantOf: 'brace' },   // 센 돌풍 — 깃털이 크게 날림
  // preen(깃털 고르기)은 뺌 — 목이 너무 길어짐(사용자 지적), 다시 뽑은 4편도 확대·배경 바뀜으로 실패 (후보는 _apps/kiwi-motion-lab)
  // v28.6 — 기존 동작과 겹치지 않는 것만 (인사≈꾸벅·안도의 숨≈앉아 쉬기·딸꾹≈깜짝·킥킥≈통통은 뺌, 후보는 stock/acts/hold)
  wiggle: { file: 'kiwi-act-wiggle.webp?v=v30.55.0-f67e3ac', n: 68, cols: 8, fps: 15, fw: 287, fh: 179, ox: 71.1, oy: 137.6, w: 573.9, h: 357.7 },   // 살랑 춤 — 머리를 앞뒤로 까딱 리듬
  proud: { file: 'kiwi-act-proud.webp?v=v30.55.0-f67e3ac', n: 71, cols: 8, fps: 15, fw: 338, fh: 338, ox: -8.5, oy: -139.7, w: 676.3, h: 676.3 },   // 뿌듯 — 풍선처럼 부풀며 부리를 하늘로
  hide: { file: 'kiwi-act-hide.webp?v=v30.55.0-f67e3ac', n: 73, cols: 8, fps: 15, fw: 258, fh: 185, ox: 81.1, oy: 157.5, w: 515.6, h: 369.1 },   // 숨기 — 얼굴을 몸에 파묻어 털공 → 빼꼼
  wag: { file: 'kiwi-act-wag.webp?v=v30.55.0-f67e3ac', n: 84, cols: 8, fps: 15, fw: 259, fh: 171, ox: 79.6, oy: 150.4, w: 518.4, h: 342.0 },   // 엉덩이 들썩 — 꼬리 없이 둥근 뒤가 푸딩처럼
  wobble: { file: 'kiwi-act-wobble.webp?v=v30.55.0-f67e3ac', n: 71, cols: 8, fps: 15, fw: 276, fh: 231, ox: 59.7, oy: 45.2, w: 551.1, h: 461.5 },   // 오뚝이 — 뒤로 젖혔다 앞뒤로 흔들리며 잦아듦
  // 기존 생활 모션: 잎과 움막은 키위까지 포함한 투명 시트라 몸 그림과 교차 전환한다.
  rainLeaf: { file: 'kiwi-act-rain-shelter.webp?v=v30.55.0-f67e3ac', n: 75, cols: 8, fps: 15, fw: 312, fh: 258, ox: -86, oy: -53, w: 660, h: 546, legs: false, weather: true },
  rainHollow: { file: 'kiwi-act-rain-hollow.webp?v=v30.55.0-f67e3ac', n: 75, cols: 8, fps: 15, fw: 343, fh: 254, ox: -170, oy: -154, w: 884, h: 654, legs: false, weather: true },
  shake: { file: 'kiwi-act-shake.webp?v=v30.55.0-f67e3ac', n: 66, cols: 8, fps: 15, fw: 270, fh: 182, ox: 59.7, oy: 129.1, w: 539.7, h: 364.8 },   // 빗물 털기 — 둥근 몸을 작게 흔듦 (Codex facility-rain shake-retry 영상, 빠른 털기 5편은 번져서 뺌)
  // v30.43 (2026-11-29) 세상에 반응하는 동작 — 사건에 맞춰 act-cues.js 가 부른다 (쉬는 동작으로는 눈송이·밤 울음만)
  //  새로 뽑은 것: Kling 3.0 pro 4~5초, 시작·끝 = kiwi.webp (작업장 data/jobs.json 2026-11-29) · SOLO=1 + act-dewhite 로 모델이 그린 눈송이·고리를 걷어 냄
  snowcatch: { file: 'kiwi-act-snowcatch.webp?v=v30.55.0-f67e3ac', n: 56, cols: 8, fps: 15, fw: 302, fh: 251, ox: 72.5, oy: -1.8, w: 604.4, h: 502.0 },   // 눈송이 받아먹기 — 고개 들어 딱 받고 웃는 눈
  follow: { file: 'kiwi-act-follow.webp?v=v30.55.0-f67e3ac', n: 59, cols: 8, fps: 15, fw: 308, fh: 188, ox: 72.5, oy: 123.4, w: 615.8, h: 376.9 },   // 잠자리 따라보기 — 고개를 들어 부리 끝으로 좇다 갸웃 (모델이 그린 회색 고리는 GRAY=1 act-dewhite)
  wary: { file: 'kiwi-act-wary.webp?v=v30.55.0-f67e3ac', n: 49, cols: 8, fps: 15, fw: 291, fh: 190, ox: 27.0, oy: 120.5, w: 581.7, h: 379.7 },   // 게 보고 움찔 — 뒤로 몸을 뺐다 부리로 조심스레 콕 (움찔 순간 번진 3장은 앞뒤 장으로 섞음)
  call: { file: 'kiwi-act-call.webp?v=v30.55.0-f67e3ac', n: 65, cols: 8, fps: 15, fw: 281, fh: 177, ox: 72.5, oy: 146.1, w: 561.8, h: 354.1 },   // 키위 울음 — 부리를 벌려 몇 번 지저귐 (부리 안 빨간 선은 짙은 갈색으로)
  //  재고(stock/acts/hold, 2026-10-21)를 사건 전용으로 — 쉬는 동작으로는 기존 것과 겹쳐서 뺐던 것들
  bow: { file: 'kiwi-act-bow.webp?v=v30.55.0-f67e3ac', n: 54, cols: 8, fps: 15, fw: 259, fh: 241, ox: 81.1, oy: 157.5, w: 518.4, h: 481.4 },   // 인사 — 손님이 오면 한 마리
  sigh: { file: 'kiwi-act-sigh.webp?v=v30.55.0-f67e3ac', n: 65, cols: 8, fps: 15, fw: 305, fh: 206, ox: 48.4, oy: 89.2, w: 609.4, h: 411.7 },   // 안도의 숨 — 비가 그치면
  giggle: { file: 'kiwi-act-giggle.webp?v=v30.55.0-f67e3ac', n: 53, cols: 8, fps: 15, fw: 265, fh: 182, ox: 69.7, oy: 130.5, w: 529.8, h: 364.8 },   // 킥킥 — 다시 누르면
  hiccup: { file: 'kiwi-act-hiccup.webp?v=v30.55.0-f67e3ac', n: 69, cols: 8, fps: 15, fw: 286, fh: 224, ox: 35.6, oy: 46.6, w: 571, h: 448.7 },   // 딸꾹 — 거의 허당 성격만
  gulp: { file: 'kiwi-act-gulp.webp?v=v30.55.0-f67e3ac', n: 59, cols: 8, fps: 15, fw: 308, fh: 232, ox: 15.6, oy: 32.4, w: 616.5, h: 464.4 },   // 꿀꺽 — 물 마시기 뒷부분 (땅 파기 → 꿀꺽)
  //  반응 동작 재고 7편(2026-10-22 Kling, 원본은 작업장 jobs.json 의 file — 옛 계정 주소에서 다시 받음, 크레딧 0)
  //   응·노래·데굴은 빠른 움직임에 번진 회색을 GRAY=1 act-dewhite 로 걷음 · 데굴 36장은 앞뒤 장으로 섞음 · 노래 부리 안 빨간 선은 짙은 갈색
  tickle: { file: 'kiwi-act-tickle.webp?v=v30.55.0-f67e3ac', n: 56, cols: 8, fps: 15, fw: 275, fh: 178, ox: 72.5, oy: 149.0, w: 550.4, h: 357.0 },   // 간지럼 — 눈 감고 꿈틀 (빠르게 여러 번 누르면)
  no: { file: 'kiwi-act-no.webp?v=v30.55.0-f67e3ac', n: 61, cols: 8, fps: 15, fw: 279, fh: 178, ox: 69.7, oy: 146.1, w: 558.9, h: 357.0 },   // 아니 — 눈 감고 고개 젓기 (비가 오기 시작하면 · 너무 많이 누르면)
  yes: { file: 'kiwi-act-yes.webp?v=v30.55.0-f67e3ac', n: 68, cols: 8, fps: 15, fw: 298, fh: 218, ox: 72.5, oy: 106.3, w: 595.9, h: 436.6 },   // 응 — 끄덕끄덕 (글을 보내면 구경하던 키위가)
  roll: { file: 'kiwi-act-roll.webp?v=v30.55.0-f67e3ac', n: 53, cols: 8, fps: 15, fw: 346, fh: 211, ox: -1.4, oy: 94.9, w: 692.6, h: 422.4, legs: false },   // 데굴 — 공처럼 한 바퀴 (드물게, 허당은 조금 더)
  shy: { file: 'kiwi-act-shy.webp?v=v30.55.0-f67e3ac', n: 48, cols: 8, fps: 15, fw: 267, fh: 197, ox: 72.5, oy: 149.0, w: 533.3, h: 394.0, variantOf: 'hide' },   // 부끄러움 — 볼 빨개지며 부리 숨기기 (숨기의 변형)
  spin: { file: 'kiwi-act-spin.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 322, fh: 181, ox: -10.0, oy: 143.3, w: 644.3, h: 362.7, legs: false, variantOf: 'joy' },   // 제자리 빙글 (통통의 변형)
  sing: { file: 'kiwi-act-sing.webp?v=v30.55.0-f67e3ac', n: 68, cols: 8, fps: 15, fw: 282, fh: 215, ox: 69.7, oy: 92.1, w: 564.6, h: 430.9, variantOf: 'call' },   // 노래 — 부리 벌렸다 닫기 (울음의 변형)
  //  2026-11-30 Codex 몫이던 3편을 Claude 가 뽑음 (Kling 3.0 pro, 작업장 jobs.json)
  sunbathe: { file: 'kiwi-act-sunbathe.webp?v=v30.55.0-f67e3ac', n: 56, cols: 8, fps: 15, fw: 277, fh: 184, ox: 72.5, oy: 131.9, w: 553.2, h: 368.4 },   // 햇볕 쬐기 — 눈 감고 해 쪽으로 고개 (1차는 "깃털 부풀리기" 문장에 빨간 날개가 돋아 버리고 다시 뽑음)
  beakwipe: { file: 'kiwi-act-beakwipe.webp?v=v30.55.0-f67e3ac', n: 50, cols: 8, fps: 15, fw: 277, fh: 181, ox: 72.5, oy: 146.1, w: 553.2, h: 362.7 },   // 부리 닦기 — 킁킁·땅 파기 뒤 가끔 (act-cues.js)
  trip: { file: 'kiwi-act-trip.webp?v=v30.55.0-f67e3ac', n: 71, cols: 8, fps: 15, fw: 299, fh: 197, ox: 64.0, oy: 112.0, w: 598.8, h: 394.0, legs: false },   // 헛디딤 — 털썩 엎어졌다 깜빡, 일어남 (거의 허당만 · 1차 2026-10-21 은 번짐으로 버림)
  // v30.53 (2026-12-09) 12/2 저녁 묶음 재고에서 — 소품 없이 쓰는 14가지 (Kling 3.0 pro 2×2 묶음, 작업장 밖 work/kiwi-assets/acts-2026-12-02 · 판정 g4/verdict_night1.json)
  //  다리 동작은 영상에 그린 빨간 다리를 게임 다리 색으로 칠함(tools/act-legcolor.py) · 낮잠·땅 긁기의 그림자 줄은 GRAY=1 act-dewhite
  hailflinch: { file: 'kiwi-act-hailflinch.webp?v=v30.55.0-f67e3ac', n: 59, cols: 8, fps: 15, fw: 281, fh: 181, ox: 72.5, oy: 149.0, w: 561.8, h: 362.7 },   // 우박에 움찔 — 머리를 몸에 묻었다 폄 (천둥 칠 때)
  puddlestomp: { file: 'kiwi-act-puddlestomp.webp?v=v30.55.0-f67e3ac', n: 37, cols: 8, fps: 15, fw: 285, fh: 258, ox: 72.5, oy: -4.6, w: 570.3, h: 516.3, legs: false },   // 웅덩이 첨벙 — 톡 뛰었다 내려앉음 (비)
  sit: { file: 'kiwi-act-sit.webp?v=v30.55.0-f67e3ac', n: 75, cols: 8, fps: 15, fw: 271, fh: 217, ox: 69.7, oy: 80.7, w: 541.9, h: 433.8, legs: false },   // 다리 뻗고 앉기
  legstretch: { file: 'kiwi-act-legstretch.webp?v=v30.55.0-f67e3ac', n: 51, cols: 8, fps: 15, fw: 355, fh: 184, ox: -27.0, oy: 134.8, w: 709.7, h: 368.4, legs: false },   // 다리 앞뒤로 쭉
  footscratch: { file: 'kiwi-act-footscratch.webp?v=v30.55.0-f67e3ac', n: 55, cols: 8, fps: 15, fw: 267, fh: 176, ox: 72.5, oy: 149.0, w: 533.3, h: 351.3, legs: false },   // 발로 머리 긁적
  march: { file: 'kiwi-act-march.webp?v=v30.55.0-f67e3ac', n: 84, cols: 8, fps: 15, fw: 294, fh: 231, ox: 44.1, oy: 143.3, w: 587.4, h: 462.2, legs: false },   // 제자리 행진 (눈 감고)
  onefoot: { file: 'kiwi-act-onefoot.webp?v=v30.55.0-f67e3ac', n: 71, cols: 8, fps: 15, fw: 279, fh: 238, ox: 61.2, oy: 126.2, w: 558.9, h: 476.4, legs: false },   // 한 발 서기
  scratchdig: { file: 'kiwi-act-scratchdig.webp?v=v30.55.0-f67e3ac', n: 65, cols: 8, fps: 15, fw: 315, fh: 176, ox: -24.2, oy: 149.0, w: 630.0, h: 351.3, legs: false },   // 발로 땅 긁기
  sidenap: { file: 'kiwi-act-sidenap.webp?v=v30.55.0-f67e3ac', n: 54, cols: 8, fps: 15, fw: 342, fh: 176, ox: -10.0, oy: 149.0, w: 684.1, h: 351.3, legs: false },   // 옆으로 누워 낮잠
  //  변형 — 같은 때 모습만 바뀐다
  sunshower: { file: 'kiwi-act-sunshower.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 304, fh: 224, ox: 64.0, oy: 55.1, w: 607.3, h: 448.0, variantOf: 'sunbathe' },   // 여우비 — 눈 감고 해 쪽으로
  heatsag: { file: 'kiwi-act-heatsag.webp?v=v30.55.0-f67e3ac', n: 55, cols: 8, fps: 15, fw: 298, fh: 188, ox: 69.7, oy: 129.1, w: 595.9, h: 376.9, variantOf: 'rest' },   // 축 늘어짐
  curlball: { file: 'kiwi-act-curlball.webp?v=v30.55.0-f67e3ac', n: 51, cols: 8, fps: 15, fw: 267, fh: 204, ox: 72.5, oy: 149.0, w: 533.3, h: 408.2, variantOf: 'shiver' },   // 공처럼 말기
  readlines: { file: 'kiwi-act-readlines.webp?v=v30.55.0-f67e3ac', n: 69, cols: 8, fps: 15, fw: 268, fh: 187, ox: 72.5, oy: 146.1, w: 536.2, h: 374.0, variantOf: 'yes' },   // 글 읽듯 고개 숙이고 깜빡 (글을 보내면)
  belly: { file: 'kiwi-act-belly.webp?v=v30.55.0-f67e3ac', n: 68, cols: 8, fps: 15, fw: 396, fh: 184, ox: -46.9, oy: 134.8, w: 792.2, h: 368.4, legs: false, variantOf: 'sidenap' },   // 배 깔고 다리 꼼지락
  //  12/9 남은 8판(도우미 처리·판정 verdict_night2.json)에서 — 그냥 동작 5 · 다리 동작 3 (다리 색 act-legcolor)
  droop: { file: 'kiwi-act-droop.webp?v=v30.55.0-f67e3ac', n: 64, cols: 8, fps: 15, fw: 298, fh: 176, ox: 72.5, oy: 149.0, w: 595.9, h: 351.3 },   // 축 처짐 — 푹 꺼졌다 돌아옴 (비 올 때)
  footprints: { file: 'kiwi-act-footprints.webp?v=v30.55.0-f67e3ac', n: 64, cols: 8, fps: 15, fw: 298, fh: 187, ox: 72.5, oy: 129.1, w: 595.9, h: 374.0 },   // 발자국 돌아보기 — 뒤돌아 보고 웃으며 끄덕 (글씨를 다 쓰면 — act-cues)
  sitswing: { file: 'kiwi-act-sitswing.webp?v=v30.55.0-f67e3ac', n: 55, cols: 8, fps: 15, fw: 274, fh: 210, ox: 69.7, oy: 103.5, w: 547.6, h: 419.6, legs: false },   // 앉아 다리 흔들기
  tiptoelegs: { file: 'kiwi-act-tiptoelegs.webp?v=v30.55.0-f67e3ac', n: 42, cols: 8, fps: 15, fw: 328, fh: 221, ox: 72.5, oy: 97.8, w: 655.6, h: 442.3, legs: false },   // 작은 발로 살금살금
  runstretch: { file: 'kiwi-act-runstretch.webp?v=v30.55.0-f67e3ac', n: 50, cols: 8, fps: 15, fw: 440, fh: 184, ox: -95.3, oy: 134.8, w: 880.4, h: 368.4, legs: false },   // 다리 뒤로 길게 뻗기
  ideapop: { file: 'kiwi-act-ideapop.webp?v=v30.55.0-f67e3ac', n: 34, cols: 8, fps: 15, fw: 285, fh: 257, ox: 58.3, oy: -4.6, w: 570.3, h: 513.4, variantOf: 'think' },   // 번뜩 — 톡 튀어 오르고 멈춤 (생각의 변형)
  cheer: { file: 'kiwi-act-cheer.webp?v=v30.55.0-f67e3ac', n: 49, cols: 8, fps: 15, fw: 268, fh: 218, ox: 72.5, oy: 63.6, w: 536.2, h: 436.6, variantOf: 'joy' },   // 신나서 몸 세워 통통 (통통의 변형)
  wake: { file: 'kiwi-act-wake.webp?v=v30.55.0-f67e3ac', n: 68, cols: 8, fps: 15, fw: 270, fh: 208, ox: 72.5, oy: 83.6, w: 539.0, h: 416.7, variantOf: 'stretch' },   // 동그랗게 졸다 깨어 기지개 (기지개의 변형 — 잠에서 깰 때도)
  //  2026-12-06 힉스필드 12/2 묶음에서 좋음·통과 판정 12 (kiwi-assets/acts-2026-12-02, Kling 3.0 pro) — 머리 기준점은 아직 없어 모자는 흐리게(headwear.js)
  drip: { file: 'kiwi-act-drip.webp?v=v30.55.0-f67e3ac', n: 42, cols: 8, fps: 15, fw: 279, fh: 203, ox: 69.7, oy: 97.8, w: 558.9, h: 405.3 },
  peer: { file: 'kiwi-act-peer.webp?v=v30.55.0-f67e3ac', n: 57, cols: 8, fps: 15, fw: 311, fh: 178, ox: 69.7, oy: 143.3, w: 621.5, h: 357.0 },
  nuzzle: { file: 'kiwi-act-nuzzle.webp?v=v30.55.0-f67e3ac', n: 56, cols: 8, fps: 15, fw: 272, fh: 191, ox: 64.0, oy: 123.4, w: 544.7, h: 382.6 },
  pout: { file: 'kiwi-act-pout.webp?v=v30.55.0-f67e3ac', n: 53, cols: 8, fps: 15, fw: 268, fh: 181, ox: 72.5, oy: 140.4, w: 536.2, h: 362.7 },
  doze: { file: 'kiwi-act-doze.webp?v=v30.55.0-f67e3ac', n: 54, cols: 8, fps: 15, fw: 267, fh: 196, ox: 72.5, oy: 146.1, w: 533.3, h: 391.1 },
  think: { file: 'kiwi-act-think.webp?v=v30.55.0-f67e3ac', n: 57, cols: 8, fps: 15, fw: 268, fh: 200, ox: 72.5, oy: 146.1, w: 536.2, h: 399.6 },
  breath: { file: 'kiwi-act-breath.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 274, fh: 187, ox: 64.0, oy: 129.1, w: 547.6, h: 374.0 },
  coldfeet: { file: 'kiwi-act-coldfeet.webp?v=v30.55.0-f67e3ac', n: 72, cols: 8, fps: 15, fw: 268, fh: 188, ox: 72.5, oy: 137.6, w: 536.2, h: 376.9 },
  listen: { file: 'kiwi-act-listen.webp?v=v30.55.0-f67e3ac', n: 59, cols: 8, fps: 15, fw: 295, fh: 181, ox: 72.5, oy: 149.0, w: 590.2, h: 362.7 },
  cower: { file: 'kiwi-act-cower.webp?v=v30.55.0-f67e3ac', n: 62, cols: 8, fps: 15, fw: 295, fh: 184, ox: 41.2, oy: 149.0, w: 590.2, h: 368.4 },
  squint: { file: 'kiwi-act-squint.webp?v=v30.55.0-f67e3ac', n: 39, cols: 8, fps: 15, fw: 267, fh: 176, ox: 72.5, oy: 149.0, w: 533.3, h: 351.3 },
  groove: { file: 'kiwi-act-groove.webp?v=v30.55.0-f67e3ac', n: 70, cols: 8, fps: 15, fw: 287, fh: 215, ox: 66.8, oy: 131.9, w: 573.2, h: 430.9 },
};
//  legs: false = 그동안 코드 다리를 숨긴다 (몸이 바닥에서 뜨거나 주저앉는 동작)

// 멈춰 있을 때 고르는 동작 — 가중치는 상황(mood: night 0~1 · cold · wet · wind · petals(꽃잎·낙엽 바람) · fog 0~1)에 따라 바뀐다
//  lookup(하늘 보기)·startle(깜짝)·joy(기뻐하기)는 일이 있을 때 main.js 가 부른다 (별똥별·누름·집중 끝)
const WEIGHT = {
  stretch: m => 1,
  tilt: m => 1.2,
  nibble: m => 1.2,
  rest: m => 1 + m.night,
  blink: m => 1.2,
  back: m => 0.8,
  yawn: m => 0.4 + 1.6 * m.night,
  nod: m => 0.2 + 1.4 * m.night,
  shake: m => 0.3 + 3 * m.wet,
  shiver: m => (m.cold ? 2.5 : 0.1),
  lookup: m => 0.3 + 0.7 * m.night,
  // v27.2 — 킁킁·땅 파기는 먹이 찾기(밤에 더, 추우면 덜), 깃털 고르기는 비에, 바람 버티기는 센 바람에만, 재채기는 꽃잎·낙엽 바람과 안개에
  sniff: m => 1 + 0.6 * m.night,
  probe: m => (m.cold ? 0.3 : 0.9) + 0.5 * m.night,
  preen: m => 0.6 + 1.2 * m.wet,
  brace: m => 6 * Math.max(0, m.wind - 0.5),
  sneeze: m => 0.05 + 3 * m.petals + 1 * m.fog,
  lookaround: m => 0.7,
  // v28.6 — 춤·엉덩이 들썩은 낮에 더, 오뚝이는 바람에 더, 숨기는 밤·안개에 조금 더 (뿌듯은 집중 끝에 main.js 가 부른다)
  wiggle: m => 0.7 - 0.4 * m.night,
  wag: m => 0.7 - 0.3 * m.night,
  wobble: m => 0.4 + 1.5 * m.wind,
  hide: m => 0.4 + 0.4 * m.night + 0.6 * m.fog,
  proud: m => 0.15,
  // v30.43 — 눈이 내리면 눈송이 받아먹기 · 딸꾹은 아주 드물게(허당 성격이 크게 곱한다, temper.js)
  snowcatch: m => 2.5 * (m.snow || 0),
  hiccup: m => 0.03,
  call: m => 0.4 * m.night,   // 진짜 키위처럼 밤에 운다 (낮엔 갈매기가 울 때만 — act-cues.js)
  roll: m => 0.12 - 0.08 * m.night,   // 데굴은 드물게, 밤엔 더 드물게
  trip: m => 0.03,   // 헛디딤은 아주 드물게 (허당 성격이 크게 곱한다)
  sunbathe: m => 0.9 * (m.sun || 0),   // 맑은 낮에 햇볕 쬐기 (main.js mood.sun)
  // v30.53 — 천둥엔 우박에 움찔, 비엔 웅덩이 첨벙, 다리 동작은 드물게(낮에 조금 더), 낮잠은 밤에 조금 더
  hailflinch: m => 3 * (m.storm || 0),
  puddlestomp: m => 0.6 * m.wet,
  sit: m => 0.25, legstretch: m => 0.2, footscratch: m => 0.25, scratchdig: m => 0.2,
  march: m => 0.25 - 0.15 * m.night, onefoot: m => 0.15 - 0.08 * m.night,
  sidenap: m => 0.15 + 0.25 * m.night,
  droop: m => 0.05 + 0.3 * m.wet, sitswing: m => 0.15, tiptoelegs: m => 0.12 - 0.06 * m.night, runstretch: m => 0.12,
  // 2026-12-06 새 동작 12 — 비엔 머리 털기, 안개엔 빼꼼, 밤엔 꾸벅·귀 기울이기, 추우면 발 번갈아 들기, 센 바람·비엔 움츠리기, 맑은 낮엔 실눈
  drip: m => 0.05 + 1.5 * m.wet,
  peer: m => 0.1 + 1.5 * m.fog,
  nuzzle: m => 0.35,
  pout: m => 0.08,
  doze: m => 0.1 + 0.8 * m.night,
  think: m => 0.35,
  breath: m => 0.3,
  coldfeet: m => (m.cold ? 1.5 : 0.05),
  listen: m => 0.3 + 0.5 * m.night,
  cower: m => 0.05 + 1.2 * Math.max(0, m.wind - 0.5) + 0.4 * m.wet,
  squint: m => 0.05 + (m.sun || 0),
  groove: m => 0.4 - 0.25 * m.night,
};
// v27.5 항해 중 배 위 키위(voyage-crew.webp 자세 6장) 동작 — 열쇠 = 자세 이름. ox·oy·w·h 는 그 자세 칸의 픽셀 좌표(칸 왼쪽 위가 0)
//  만들기: 자세 칸을 1024 초록 판에 1:1 로 놓고(작업장 voyage/offsets.txt) BX·BY 를 준 make-act.sh
//  voyage-scene.js 가 그 자세를 그릴 차례에 rest 초 쉬었다 한 번씩 되풀이한다 (키위마다 엇갈려서)
export const CREW_ACTS = {
  up: { file: 'kiwi-act-crew-up.webp?v=v30.55.0-f67e3ac', n: 47, cols: 8, fps: 15, fw: 394, fh: 399, ox: -95.0, oy: -19.6, w: 787.2, h: 797.2, rest: 3 },   // 파도에 몸이 좌우로 기우뚱
  wave: { file: 'kiwi-act-crew-wave.webp?v=v30.55.0-f67e3ac', n: 69, cols: 8, fps: 15, fw: 350, fh: 323, ox: -16.1, oy: -2.2, w: 699.0, h: 646.4, rest: 1.5 },   // 고래에게 날개 흔들며 짹
  sky: { file: 'kiwi-act-crew-sky.webp?v=v30.55.0-f67e3ac', n: 62, cols: 8, fps: 15, fw: 332, fh: 474, ox: -14.0, oy: -167.5, w: 664.2, h: 948.6, rest: 2.5 },   // 별똥별 — 고개 젖혀 따라봄 · 2026-11-22 다시 뽑음(흰자 없이, Kling 3.0 pro): 모델이 그린 별똥별 꼬리는 SOLO·act-dewhite·손질로 지우고 영상이 고개를 한 장 만에 내린 잔상 칸(58)은 다음 칸으로
  sleep: { file: 'kiwi-act-crew-sleep.webp?v=v30.55.0-f67e3ac', n: 23, cols: 8, fps: 15, fw: 362, fh: 305, ox: -5.2, oy: -16.1, w: 724.6, h: 610.8, rest: 1.2 },   // 뱃머리에서 조는 숨
};
// v28.12 배 위 동작 더 (2026-10-22, Kling 3.0 pro — 자세 칸을 1024 초록 판에 놓고 BX·BY make-act.sh) — 자세마다 CREW_ACTS 와 번갈아 고른다
//  깃털 부풀리기는 날개가 돋아 버림 (kiwi-motion-lab data/jobs.json)
export const CREW_MORE = {
  up: [
    { id: 'peek', file: 'kiwi-act-crew-peek.webp?v=v30.55.0-f67e3ac', n: 66, cols: 8, fps: 15, fw: 417, fh: 389, ox: -5.4, oy: -5.2, w: 833.4, h: 778.7 },   // 뱃전 너머 물 들여다보기
    { id: 'yawn', file: 'kiwi-act-crew-yawn.webp?v=v30.55.0-f67e3ac', n: 58, cols: 8, fps: 15, fw: 354, fh: 438, ox: -5.4, oy: -104.7, w: 709.0, h: 876.8 },   // 하품
    { id: 'hop', file: 'kiwi-act-crew-hop.webp?v=v30.55.0-f67e3ac', n: 52, cols: 8, fps: 15, fw: 372, fh: 458, ox: -32.4, oy: -136.0, w: 743.1, h: 915.2 },   // 신나서 통통
    // v28.14 고개 좌우 보기 — 두 판을 무작위로(사용자 2026-10-24 "둘 다"): A = Codex 1차(crew-look), alt = Claude 2차 B(crew-look-v2/b, 얼굴 쪽으로 돌아 뒤통수가 안 솟음)
    { id: 'look', file: 'kiwi-act-crew-look.webp?v=v30.55.0-f67e3ac', n: 57, cols: 8, fps: 15, fw: 325, fh: 401, ox: -8, oy: -26, w: 649, h: 801,
      alt: { id: 'lookB', file: 'kiwi-act-crew-look-b.webp?v=v30.55.0-f67e3ac', n: 73, cols: 8, fps: 15, fw: 365, fh: 392, ox: -8, oy: -8, w: 729, h: 783 } },
    // v30.19 상황 반응 (재고 stock/voyage/acts 2026-10-22 → 2026-11-22) — when 이 맞을 때만 고르는 칸에 들어간다 (voyage-scene.js crewWhen)
    //  tug 는 3.8초 무렵 배의 흰 무늬를 잘라 내고 돌아옴(tools/act-mend.py tail) · splash 는 물보라 장면 6장 뺌(drop) · pair(둘이 기대 졸기)는 두 마리 판이라 아직
    { id: 'tug', when: 'line', file: 'kiwi-act-crew-tug.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 420, fh: 395, ox: -11.1, oy: -11.0, w: 839.1, h: 789.3 },   // 낚싯줄 당기고 뿌듯하게 끄덕
    { id: 'splash', when: 'dolphins', file: 'kiwi-act-crew-splash.webp?v=v30.55.0-f67e3ac', n: 38, cols: 8, fps: 15, fw: 421, fh: 430, ox: -14.0, oy: -11.0, w: 842.0, h: 859.0 },   // 물보라에 눈 질끈 → 고개 털기
    { id: 'wonder', when: 'big', file: 'kiwi-act-crew-wonder.webp?v=v30.55.0-f67e3ac', n: 55, cols: 8, fps: 15, fw: 375, fh: 390, ox: -6.8, oy: -6.8, w: 750.2, h: 780.1 },   // 넋 놓고 봄 — 2026-11-22 다시 뽑음(Kling 3.0 pro): 예전 판은 눈이 동그래지며 흰자가 생겨 컨셉에 어긋났다. 눈은 작은 까만 점 그대로
    { id: 'sniff', when: 'near', file: 'kiwi-act-crew-sniff.webp?v=v30.55.0-f67e3ac', n: 53, cols: 8, fps: 15, fw: 329, fh: 420, ox: -11.1, oy: -62.2, w: 658.5, h: 840.5 },   // 섬 냄새 킁킁 → 웃음
    { id: 'cold', when: 'cold', file: 'kiwi-act-crew-cold.webp?v=v30.55.0-f67e3ac', n: 65, cols: 8, fps: 15, fw: 388, fh: 395, ox: -11.1, oy: -11.0, w: 775.1, h: 789.3 },   // 찬 바람에 고개를 묻었다 듦
    // v30.53 (2026-12-09) 12/2 묶음 재고에서 6 — SOLO·흰 배 칠함(kiwi-assets/acts-2026-12-02 dewhite_cells CORE=5 — sway·duck 은 12/10 남은 칸 마저), BX 196·BY 176
    { id: 'giggle', file: 'kiwi-act-crew-giggle.webp?v=v30.55.0-f67e3ac', n: 50, cols: 8, fps: 15, fw: 368, fh: 395, ox: -11.1, oy: -11.0, w: 735.3, h: 789.3 },   // 웃는 눈으로 작게 들썩
    { id: 'nodoff', file: 'kiwi-act-crew-nodoff.webp?v=v30.55.0-f67e3ac', n: 51, cols: 8, fps: 15, fw: 396, fh: 398, ox: -11.1, oy: -16.7, w: 792.2, h: 795.0 },   // 졸다가 고개 듦
    { id: 'stretch', file: 'kiwi-act-crew-stretch.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 336, fh: 476, ox: -11.1, oy: -176.0, w: 672.7, h: 951.5 },   // 위로 길쭉하게 기지개
    { id: 'duck', file: 'kiwi-act-crew-duck.webp?v=v30.55.0-f67e3ac', n: 67, cols: 8, fps: 15, fw: 420, fh: 426, ox: -11.1, oy: -11.0, w: 839.1, h: 851.9 },   // 납작 숙였다 고개 들기
    { id: 'sway', file: 'kiwi-act-crew-sway.webp?v=v30.55.0-f67e3ac', n: 58, cols: 8, fps: 15, fw: 420, fh: 399, ox: -11.1, oy: -11.0, w: 839.1, h: 797.9 },   // 웃는 눈으로 좌우로 흔들
    { id: 'bow', file: 'kiwi-act-crew-bow.webp?v=v30.55.0-f67e3ac', n: 60, cols: 8, fps: 15, fw: 420, fh: 396, ox: -11.1, oy: -13.9, w: 839.1, h: 792.2 },   // 옆으로 돌아 숙이는 절
  ],
  left: [
    { id: 'far', file: 'kiwi-act-crew-left-far.webp?v=v30.55.0-f67e3ac', n: 47, cols: 8, fps: 15, fw: 442, fh: 308, ox: -14.6, oy: -8.4, w: 883.9, h: 615.1 },   // 멀리 실눈 뜨고 보기
    { id: 'peck', file: 'kiwi-act-crew-left-peck.webp?v=v30.55.0-f67e3ac', n: 63, cols: 8, fps: 15, fw: 445, fh: 328, ox: -18.8, oy: -7.0, w: 889.6, h: 656.4 },   // 뱃바닥 콕콕
  ],
  right: [
    { id: 'far', file: 'kiwi-act-crew-right-far.webp?v=v30.55.0-f67e3ac', n: 49, cols: 8, fps: 15, fw: 474, fh: 281, ox: -5.2, oy: -5.7, w: 947.2, h: 561.1 },
    { id: 'peck', file: 'kiwi-act-crew-right-peck.webp?v=v30.55.0-f67e3ac', n: 49, cols: 8, fps: 15, fw: 450, fh: 312, ox: -5.2, oy: -2.9, w: 899.6, h: 623.6 },
  ],
};

// v27.6 기념사진 자세 — 프레임 번호(묶음 안). from 부터 재생해 셔터 순간에 hold 프레임에 멈춰 있게 (작업장 heads.json 으로 찾은 꼭짓점)
export const PHOTO_POSES = [
  { id: 'joy', hold: 55 },          // 가장 높이 뜬 순간
  { id: 'lookup', hold: 46 },       // 하늘로 고개를 가장 높이
  { id: 'tilt', hold: 14 },
  { id: 'stretch', hold: 37 },      // 가장 크게 뻗은 순간
  { id: 'startle', hold: 18 },      // 깃털이 부푼 채
  { id: 'yawn', hold: 40 },
  { id: 'lookaround', from: 40, hold: 52 },   // 카메라를 정면으로
];
// 쌍안경으로 오래 보면 그 키위가 알아채고 정면으로 쳐다본다 (두리번의 정면 구간 40~64 프레임)
export const GAZE = { id: 'lookaround', from: 40, hold: 52 };

// 이름 (테스트 탭 · 모션 작업장)
export const ACT_NAME = { stretch: '기지개', nibble: '콕콕', lookup: '하늘 보기', tilt: '갸웃', nod: '꾸벅', startle: '깜짝', back: '뒤돌기', shiver: '웅크림', yawn: '하품',
  rest: '앉아 쉬기', joy: '통통', blink: '숨 고르기', sniff: '킁킁', probe: '땅 파기', lookaround: '두리번', brace: '바람 버티기', sneeze: '재채기',
  braceB: '바람 버티기 B', sneezeB: '재채기 B', preen: '깃털 고르기', shake: '빗물 털기', rainLeaf: '큰 잎 아래', rainHollow: '움막에서 빼꼼',
  wiggle: '살랑 춤', proud: '뿌듯', hide: '숨기', wag: '엉덩이 들썩', wobble: '오뚝이',
  snowcatch: '눈송이 받아먹기', follow: '잠자리 따라보기', wary: '게 보고 움찔', call: '키위 울음',
  bow: '인사', sigh: '안도의 숨', giggle: '킥킥', hiccup: '딸꾹', gulp: '꿀꺽',
  tickle: '간지럼', no: '아니', yes: '응', roll: '데굴', shy: '부끄러움', spin: '빙글', sing: '노래',
  beakwipe: '부리 닦기', trip: '헛디딤', sunbathe: '햇볕 쬐기',
  drip: '머리 털기', peer: '빼꼼', nuzzle: '몸 살랑', pout: '뾰로통', doze: '꾸벅 졸기', think: '생각', breath: '깊은 숨',
  coldfeet: '발 번갈아 들기', listen: '귀 기울이기', cower: '움츠리기', squint: '실눈', groove: '까딱까딱',
  hailflinch: '우박에 움찔', puddlestomp: '웅덩이 첨벙', sit: '다리 뻗고 앉기', legstretch: '다리 쭉', footscratch: '발로 긁적', march: '제자리 행진', onefoot: '한 발 서기',
  scratchdig: '발로 땅 긁기', sidenap: '옆으로 누워 낮잠', sunshower: '여우비', heatsag: '축 늘어짐', curlball: '공처럼 말기', readlines: '글 읽기', belly: '배 깔고 꼼지락',
  droop: '축 처짐', footprints: '발자국 돌아보기', sitswing: '앉아 다리 흔들기', tiptoelegs: '살금살금', runstretch: '다리 뒤로 뻗기', ideapop: '번뜩', cheer: '신나서 통통', wake: '졸다 깨기' };
export const WAKE_ACT = 'stretch';
// 동작 → 그 변형들 (kiwi.js act() 가 원래 것과 변형 중 무작위로 고른다)
export const VARIANTS = {};
for (const [id, a] of Object.entries(ACTS)) if (a.variantOf) (VARIANTS[a.variantOf] ??= []).push(id);

// temper = 그 키위 성격(무리 키위만) — 성격마다 동작 비중을 곱한다 (v29.34)
export function pickIdleAct(mood, rnd = Math.random, temper = null) {
  const m = { night: 0, cold: false, wet: 0, wind: 0, petals: 0, fog: 0, snow: 0, sun: 0, storm: 0, ...mood };
  const ids = Object.keys(WEIGHT).filter(id => ACTS[id]);
  if (!ids.length) return null;
  const bias = TEMPER_ACTS[temper] || {};
  const w = ids.map(id => Math.max(0, WEIGHT[id](m)) * (bias[id] ?? 1)), tot = w.reduce((a, b) => a + b, 0);
  let r = rnd() * tot;
  for (let i = 0; i < ids.length; i++) if ((r -= w[i]) <= 0) return ids[i];
  return ids[ids.length - 1];
}
