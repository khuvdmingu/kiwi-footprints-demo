// headwear.js — v28.7 머리에 얹는 장식 (옷 입은 키위도 동작하게)
//
//  v10~v13 의 머리 장식 옷은 키위 몸째 그린 그림(kiwi-hat.webp 등)이라 동작 묶음을 재생할 수 없었다.
//  이제 같은 옷을 "장식만" 그린 그림(Higgsfield, 2026-10-22)으로 몸 그림·동작 프레임 위에 얹고,
//  동작 중에는 머리 기준점(act-heads.js)을 따라 옮기고 돌린다. 몸째 그린 옷 그림은 모은 것 카드에만 쓴다.
//  x·y·w·h = 쉬는 키위(kiwi.webp 640 픽셀)에서의 자리 — 만든 곳: kiwi-motion-lab tools/heads-sheet.mjs → assets/heads/place.json
//  몸을 감싸는 옷(목도리·스웨터·담요·조끼·배낭·목걸이·펜던트)은 아직 몸째 그린 그림 그대로라 동작하지 않는다.

import { MORE_HEAD } from './wear-more.js?v=v30.55.0-f67e3ac';

export const HEADWEAR = {
  hat: { file: 'head-hat.webp?v=v30.55.0-f67e3ac', x: 262, y: 175, w: 290, h: 226 },   // v29.16.2 눈으로 맞춤: 마녀 모자처럼 챙이 눈 바로 위까지 내려오게 (v29.15 y 150 은 아직 떠 보였다)   // v29.15 마녀 모자처럼 머리에 붙게: 작게·아래로 (예전 x 220.8 y 130 w 360 — 챙이 떠 보였다)
  crown: { file: 'head-crown.webp?v=v30.55.0-f67e3ac', x: 314, y: 154.9, w: 172, h: 107.5 },
  glasses: { file: 'head-glasses.webp?v=v30.55.0-f67e3ac', x: 324.9, y: 241.9, w: 96, h: 46.1 },
  beanie: { file: 'head-beanie.webp?v=v30.55.0-f67e3ac', x: 318, y: 61.7, w: 168, h: 189.5 },
  earmuffs: { file: 'head-earmuffs.webp?v=v30.55.0-f67e3ac', x: 278.3, y: 137.2, w: 118, h: 214.5 },
  santa: { file: 'head-santa.webp?v=v30.55.0-f67e3ac', x: 268, y: 115, w: 225, h: 182 },   // v29.16.2 털 테두리가 눈 바로 위에 (v29.15 y 95)   // v29.15 머리 앞 위에 커 보이던 것 → 정수리에 (예전 x 223.8 y 68.2 w 262)
  plume: { file: 'head-plume.webp?v=v30.55.0-f67e3ac', x: 245, y: 78.9, w: 215, h: 208.4 },
  starpin: { file: 'head-starpin.webp?v=v30.55.0-f67e3ac', x: 336.3, y: 190.9, w: 85, h: 48.2 },
  // v28.12 할로윈 (자리는 쉬는 키위에 겹쳐 보며 손으로)
  witch: { file: 'head-witch.webp?v=v30.55.0-f67e3ac', x: 262, y: 70, w: 252, h: 191 },
  pumpkin: { file: 'head-pumpkin.webp?v=v30.55.0-f67e3ac', x: 320, y: 100, w: 150, h: 141 },
  ghostpin: { file: 'head-ghostpin.webp?v=v30.55.0-f67e3ac', x: 316, y: 178, w: 108, h: 68 },
  // v28.14 재고 옷 (자리는 작업장 assets/heads/place.json)
  hairpin: { file: 'head-hairpin.webp?v=v30.55.0-f67e3ac', x: 336.1, y: 189.5, w: 95, h: 51 },
  sunglasses: { file: 'head-sunglasses.webp?v=v30.55.0-f67e3ac', x: 304.8, y: 241.2, w: 120, h: 49.6 },
  // v28.15 행사 머리 장식 (자리는 쉬는 키위에 겹쳐 보며 손으로 — 그림이 앞모습에 가까워 옆으로 조금 눕혀 보이게 작게)
  antlers: { file: 'head-antlers.webp?v=v30.55.0-f67e3ac', x: 315, y: 62, w: 150, h: 180 },
  knit: { file: 'head-knit.webp?v=v30.55.0-f67e3ac', x: 316, y: 50, w: 160, h: 229 },
  holly: { file: 'head-holly.webp?v=v30.55.0-f67e3ac', x: 330, y: 168, w: 95, h: 66 },
  starband: { file: 'head-starband.webp?v=v30.55.0-f67e3ac', x: 335, y: 78, w: 120, h: 176 },
  bokgeon: { file: 'head-bokgeon.webp?v=v30.55.0-f67e3ac', x: 300, y: 98, w: 170, h: 160 },
  melonpin: { file: 'head-melonpin.webp?v=v30.55.0-f67e3ac', x: 338, y: 182, w: 80, h: 58 },
};

// 이 동작 동안은 장식을 흐리게 한다 — 머리를 몸에 파묻거나(hide) 몸이 1.5배로 부풀어(proud) 머리 따라가기로 못 맞춘다
//  v30.43 새 동작 중 머리 추적이 길을 잃은 것(응·노래·딸꾹·헛디딤 — 2026-11-30 Windows head-fit)과
//  몸째 돌거나 머리를 파묻는 것(데굴·빙글·부끄러움)은 흐리게 — 나머지 새 동작 12개는 act-heads.js 로 머리를 따라간다 (아니는 제자리 fixed)
Object.assign(HEADWEAR, MORE_HEAD);   // 2026-12-25 새 머리 장식 (wear-more.js)
export const HEADWEAR_FADE = new Set(['hide', 'proud', 'yes', 'sing', 'hiccup', 'trip', 'roll', 'spin', 'shy',
  // v30.53 12/2 재고 14 — 2026-12-09 head-fit: 앉기·다리 쭉·발로 긁적·행진·땅 긁기·옆으로 낮잠·글 읽기 7개는 머리를 따라가고(안경 시트로 확인),
  //  우박 움찔·축 늘어짐(머리가 200px 뒤로 잡힘)·여우비(고개를 드는데 반대로 잡힘)·한 발 서기·공처럼 말기·배 깔고·첨벙(뛰는 장면에서 눈 아래로)은 흐림
  'hailflinch', 'puddlestomp', 'onefoot', 'sunshower', 'heatsag', 'curlball', 'belly',
  // 12/9 남은 8판 8 — head-fit: 축 처짐·앉아 다리 흔들기·살금살금·다리 뒤로 뻗기는 따라가고, 발자국 돌아보기(뒤돌 때)·번뜩·신나서 통통·졸다 깨기는 흐림
  'footprints', 'ideapop', 'cheer', 'wake']);
//  2026-12-07 v30.49 새 동작 12 머리 기준점을 head-fit 으로 쟀다 — 9개는 act-heads.js 로 머리를 따라가고,
//  머리 털기(번진 프레임)·웅크림(머리를 몸에 묻음)·들썩 춤(몸째 흔듦)은 장식이 머리를 놓쳐 흐린다
for (const id of ['drip', 'cower', 'groove']) HEADWEAR_FADE.add(id);
