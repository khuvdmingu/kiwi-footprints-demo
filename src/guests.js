// guests.js — v19 기다리는 손님: 자리를 비운 사이 다른 동물이 모래 위를 지나간다
//
//  · 다시 열거나(또는 다른 앱에 갔다가 돌아오면) 비운 시간을 잰다. 15분이 넘었으면 그 장소에 사는 동물이
//    1~3마리 다녀간 발자국이 모래에 남아 있다 (2시간·8시간을 넘길수록 많이). 파도·갈퀴가 지우기 전까지 그대로.
//  · 동물마다 발자국 모양과 걸음새가 다르다 — 갈매기·오리(물갈퀴) · 게(옆걸음 점) · 여우·고양이(한 줄로 곧게) ·
//    토끼(네 점이 묶인 깡충) · 사슴(갈라진 발굽) · 참새(두 발 모아 콩콩) · 웨카(키위를 닮은 새 발). 그림 파일 없이 선으로 그린다.
//  · 다녀간 손님은 「모은 것」 손님 방명록에 쌓인다 (이 기기에만 저장).
//  · v19.1: 손님은 편지를 남긴다 — 동물마다 3통, 아직 안 읽은 편지가 있으면 지나간 길 가운데에 쪽지(잎으로 묶은 편지 ·
//    두루마리 단 조약돌)를 두고 간다. 누르면 그 동물 그림과 편지 카드. 안 읽은 쪽지는 저장돼서 다시 열어도 그 자리 근처에 있다.
//    그림: assets/guests.webp (4×3 격자 — 동물 10 + 쪽지 2, Higgsfield Nano Banana Pro 2k + 배경 제거, docs/GRAPHICS-PROMPTS.md)
//    v28.13: 새 손님 10은 assets/guests2.webp (같은 4×3 규격, pic: 2). 발자국은 그린 도장(prints.js)

import { ANIMALS, visitTexts } from './letters/index.js?v=v30.55.0-f67e3ac';
import { keep, rows } from './fresh.js?v=v30.55.0-f67e3ac';

export const GUESTS = {
  gull: { name: '갈매기', shape: 'web', maps: ['beach'], size: 1.15, gait: 'bird', from: 'land', cell: 0, note: 'pebble' },
  crab: { name: '게', shape: 'crab', maps: ['beach'], size: 0.8, gait: 'crab', from: 'water', cell: 1, note: 'pebble' },
  weka: { name: '웨카', shape: 'bird', maps: ['nz'], size: 1.1, gait: 'bird', from: 'forest', cell: 2, note: 'leaf' },
  hedgehog: { name: '고슴도치', shape: 'paw', maps: ['nz', 'fall'], size: 0.6, gait: 'trot', from: 'forest', cell: 3, note: 'leaf' },
  duck: { name: '청둥오리', shape: 'web', maps: ['nz', 'fall'], size: 1.1, gait: 'bird', from: 'water', cell: 4, note: 'pebble' },
  fox: { name: '여우', shape: 'paw', maps: ['snow'], size: 0.95, gait: 'line', from: 'forest', cell: 5, note: 'leaf' },
  rabbit: { name: '산토끼', shape: 'hop', maps: ['snow', 'fall'], size: 0.85, gait: 'hop', from: 'forest', cell: 6, note: 'leaf' },
  deer: { name: '사슴', shape: 'hoof', maps: ['snow', 'fall'], size: 1.2, gait: 'trot', from: 'forest', cell: 7, note: 'leaf' },
  sparrow: { name: '참새', shape: 'pair', maps: ['zen', 'snow'], size: 0.55, gait: 'hopbird', from: 'land', cell: 8, note: 'pebble' },
  cat: { name: '고양이', shape: 'paw', maps: ['zen', 'beach'], size: 0.8, gait: 'line', from: 'forest', cell: 9, note: 'leaf' },
  // v28.13 새 손님 10 — 벚꽃 강변(cherry)·사막 오아시스(oasis)용으로 그려 둔 동물(assets/guests2.webp, pic: 2). 그 장소를 붙이기 전엔 닮은 기존 장소에도 들른다
  squirrel: { name: '다람쥐', shape: 'hop', maps: ['cherry', 'nz', 'fall'], size: 0.75, gait: 'hop', from: 'forest', pic: 2, cell: 0, note: 'leaf' },
  whiteeye: { name: '동박새', shape: 'pair', maps: ['cherry', 'zen', 'fall'], size: 0.5, gait: 'hopbird', from: 'land', pic: 2, cell: 1, note: 'leaf' },
  frog: { name: '청개구리', shape: 'paw', maps: ['cherry', 'nz'], size: 0.6, gait: 'hop', from: 'water', pic: 2, cell: 2, note: 'pebble' },
  egret: { name: '백로', shape: 'bird', maps: ['cherry', 'beach'], size: 1.3, gait: 'bird', from: 'water', pic: 2, cell: 3, note: 'pebble' },
  fennec: { name: '사막여우', shape: 'paw', maps: ['oasis', 'zen'], size: 0.8, gait: 'line', from: 'forest', pic: 2, cell: 4, note: 'pebble' },
  hoopoe: { name: '후투티', shape: 'bird', maps: ['oasis', 'zen'], size: 0.9, gait: 'bird', from: 'land', pic: 2, cell: 5, note: 'pebble' },
  gecko: { name: '도마뱀붙이', shape: 'paw', maps: ['oasis', 'beach'], size: 0.55, gait: 'trot', from: 'forest', pic: 2, cell: 6, note: 'pebble' },
  gerbil: { name: '날쥐', shape: 'pair', maps: ['oasis', 'zen'], size: 0.5, gait: 'hop', from: 'forest', pic: 2, cell: 7, note: 'pebble' },
  camel: { name: '아기 낙타', shape: 'hoof', maps: ['oasis', 'beach'], size: 1.6, gait: 'trot', from: 'forest', pic: 2, cell: 8, note: 'pebble' },
  raccoon: { name: '너구리', shape: 'paw', maps: ['cherry', 'fall', 'nz'], size: 0.9, gait: 'trot', from: 'forest', pic: 2, cell: 9, note: 'leaf' },
  // 2026-12-06 새 손님 48(코덱스 12/2 격자 guests3~6 · 첫 동작 힉스필드 12/2) · 환경 손님 12(점 눈 달린 날씨·자연 요소, guests7 —
  //  발자국 없이 날씨·시간(when)이 맞을 때만 와서 편지만 두고 간다). 편지 초안은 코덱스(kiwi-assets/letters-draft-2026-12-06), Claude 검토
  penguin: { name: '쇠푸른펭귄', shape: 'web', maps: ["beach"], size: 0.8, gait: 'bird', from: 'water', cell: 0, pic: 3, note: 'pebble' },
  seaotter: { name: '해달', shape: 'paw', maps: ["beach"], size: 0.9, gait: 'trot', from: 'water', cell: 1, pic: 3, note: 'pebble' },
  seal: { name: '물범', shape: 'web', maps: ["beach"], size: 1.1, gait: 'line', from: 'water', cell: 2, pic: 3, note: 'pebble' },
  seaturtle: { name: '아기 바다거북', shape: 'paw', maps: ["beach"], size: 0.5, gait: 'trot', from: 'water', cell: 3, pic: 3, note: 'pebble' },
  hermit: { name: '소라게', shape: 'crab', maps: ["beach"], size: 0.45, gait: 'crab', from: 'land', cell: 4, pic: 3, note: 'pebble' },
  sandpiper: { name: '도요새', shape: 'bird', maps: ["beach"], size: 0.6, gait: 'bird', from: 'land', cell: 5, pic: 3, note: 'pebble' },
  pelican: { name: '펠리컨', shape: 'web', maps: ["beach"], size: 1.3, gait: 'bird', from: 'water', cell: 6, pic: 3, note: 'pebble' },
  puffin: { name: '퍼핀', shape: 'web', maps: ["beach"], size: 0.75, gait: 'bird', from: 'water', cell: 7, pic: 3, note: 'pebble' },
  oystercatcher: { name: '검은머리물떼새', shape: 'bird', maps: ["beach"], size: 0.85, gait: 'bird', from: 'land', cell: 8, pic: 3, note: 'pebble' },
  tui: { name: '투이', shape: 'pair', maps: ["nz"], size: 0.6, gait: 'hopbird', from: 'forest', cell: 0, pic: 4, note: 'leaf' },
  kea: { name: '케아', shape: 'bird', maps: ["nz", "snow"], size: 0.9, gait: 'bird', from: 'forest', cell: 1, pic: 4, note: 'leaf' },
  fantail: { name: '피와카와카', shape: 'pair', maps: ["nz"], size: 0.5, gait: 'hopbird', from: 'forest', cell: 2, pic: 4, note: 'leaf' },
  pukeko: { name: '푸케코', shape: 'bird', maps: ["nz"], size: 1.0, gait: 'bird', from: 'water', cell: 3, pic: 4, note: 'pebble' },
  ruru: { name: '루루', shape: 'pair', maps: ["nz", "fall"], size: 0.6, gait: 'hopbird', from: 'forest', cell: 4, pic: 4, note: 'leaf' },
  tuatara: { name: '투아타라', shape: 'paw', maps: ["nz"], size: 0.6, gait: 'trot', from: 'forest', cell: 5, pic: 4, note: 'leaf' },
  snowyowl: { name: '흰올빼미', shape: 'pair', maps: ["snow"], size: 0.9, gait: 'hopbird', from: 'forest', cell: 0, pic: 5, note: 'leaf' },
  ptarmigan: { name: '뇌조', shape: 'bird', maps: ["snow"], size: 0.7, gait: 'bird', from: 'land', cell: 1, pic: 5, note: 'leaf' },
  ermine: { name: '흰족제비', shape: 'paw', maps: ["snow"], size: 0.6, gait: 'line', from: 'forest', cell: 2, pic: 5, note: 'leaf' },
  reindeer: { name: '아기 순록', shape: 'hoof', maps: ["snow"], size: 1.15, gait: 'trot', from: 'forest', cell: 3, pic: 5, note: 'leaf' },
  snowmonkey: { name: '눈원숭이', shape: 'paw', maps: ["snow", "zen"], size: 0.95, gait: 'trot', from: 'forest', cell: 4, pic: 5, note: 'leaf' },
  crane: { name: '두루미', shape: 'bird', maps: ["snow", "zen"], size: 1.25, gait: 'bird', from: 'land', cell: 5, pic: 5, note: 'leaf' },
  swan: { name: '고니', shape: 'web', maps: ["snow", "zen"], size: 1.2, gait: 'bird', from: 'water', cell: 6, pic: 5, note: 'pebble' },
  marten: { name: '담비', shape: 'paw', maps: ["snow", "fall"], size: 0.8, gait: 'line', from: 'forest', cell: 7, pic: 5, note: 'leaf' },
  pondturtle: { name: '남생이', shape: 'paw', maps: ["zen"], size: 0.5, gait: 'trot', from: 'water', cell: 8, pic: 5, note: 'pebble' },
  riverotter: { name: '수달', shape: 'paw', maps: ["nz", "fall"], size: 0.9, gait: 'trot', from: 'water', cell: 0, pic: 6, note: 'pebble' },
  kingfisher: { name: '물총새', shape: 'pair', maps: ["nz", "zen"], size: 0.55, gait: 'hopbird', from: 'water', cell: 1, pic: 6, note: 'pebble' },
  swallow: { name: '제비', shape: 'pair', maps: ["cherry"], size: 0.5, gait: 'hopbird', from: 'land', cell: 2, pic: 6, note: 'leaf' },
  wagtail: { name: '할미새', shape: 'bird', maps: ["cherry", "nz"], size: 0.55, gait: 'bird', from: 'land', cell: 3, pic: 6, note: 'leaf' },
  waterdeer: { name: '아기 고라니', shape: 'hoof', maps: ["nz", "cherry"], size: 1.0, gait: 'trot', from: 'forest', cell: 4, pic: 6, note: 'leaf' },
  chipmunk: { name: '줄무늬다람쥐', shape: 'hop', maps: ["fall", "cherry"], size: 0.55, gait: 'hop', from: 'forest', cell: 5, pic: 6, note: 'leaf' },
  meerkat: { name: '미어캣', shape: 'paw', maps: ["oasis"], size: 0.7, gait: 'trot', from: 'land', cell: 6, pic: 6, note: 'pebble' },
  tortoise: { name: '사막거북', shape: 'paw', maps: ["oasis"], size: 0.75, gait: 'trot', from: 'land', cell: 7, pic: 6, note: 'pebble' },
  sandcat: { name: '모래고양이', shape: 'paw', maps: ["oasis"], size: 0.75, gait: 'line', from: 'land', cell: 8, pic: 6, note: 'pebble' },
  wind: { name: '바람', shape: 'none', maps: ["beach", "nz", "snow", "fall", "zen", "cherry", "oasis"], size: 0.9, gait: 'drift', from: 'land', cell: 0, pic: 7, note: 'pebble', when: c => c.weather === 'wind' || c.weather === 'blossom' },
  maple: { name: '단풍잎', shape: 'none', maps: ["fall"], size: 0.8, gait: 'drift', from: 'forest', cell: 1, pic: 7, note: 'leaf' },
  ginkgo: { name: '은행잎', shape: 'none', maps: ["fall"], size: 0.8, gait: 'drift', from: 'forest', cell: 2, pic: 7, note: 'leaf' },
  petals: { name: '꽃잎', shape: 'none', maps: ["cherry"], size: 0.8, gait: 'drift', from: 'forest', cell: 3, pic: 7, note: 'leaf' },
  wave: { name: '파도', shape: 'none', maps: ["beach"], size: 1.0, gait: 'drift', from: 'water', cell: 4, pic: 7, note: 'pebble' },
  raincloud: { name: '비구름', shape: 'none', maps: ["beach", "nz", "snow", "fall", "zen", "cherry", "oasis"], size: 1.0, gait: 'drift', from: 'land', cell: 5, pic: 7, note: 'pebble', when: c => ['rain', 'drizzle', 'storm'].includes(c.weather) },
  moon: { name: '초승달', shape: 'none', maps: ["beach", "nz", "snow", "fall", "zen", "cherry", "oasis"], size: 0.9, gait: 'drift', from: 'land', cell: 6, pic: 7, note: 'pebble', when: c => (c.night || 0) > 0.5 },
  snow: { name: '눈구름', shape: 'none', maps: ["beach", "nz", "snow", "fall", "zen", "cherry", "oasis"], size: 0.9, gait: 'drift', from: 'land', cell: 7, pic: 7, note: 'pebble', when: c => c.map === 'snow' || c.weather === 'snow' },
  dandelion: { name: '민들레 씨', shape: 'none', maps: ["cherry", "zen"], size: 0.7, gait: 'drift', from: 'forest', cell: 8, pic: 7, note: 'leaf', when: c => (c.night || 0) < 0.5 && !['rain', 'drizzle', 'storm', 'snow'].includes(c.weather) },
  octopus: { name: '꼬마 문어', shape: 'crab', maps: ["beach"], size: 0.6, gait: 'crab', from: 'water', cell: 9, pic: 3, note: 'pebble' },
  albatross: { name: '아기 알바트로스', shape: 'web', maps: ["beach"], size: 1.25, gait: 'bird', from: 'land', cell: 10, pic: 3, note: 'pebble' },
  cormorant: { name: '가마우지', shape: 'web', maps: ["beach"], size: 1.05, gait: 'bird', from: 'water', cell: 11, pic: 3, note: 'pebble' },
  kereru: { name: '케레루', shape: 'pair', maps: ["nz"], size: 0.85, gait: 'hopbird', from: 'forest', cell: 6, pic: 4, note: 'leaf' },
  takahe: { name: '타카헤', shape: 'bird', maps: ["nz"], size: 1.05, gait: 'bird', from: 'forest', cell: 7, pic: 4, note: 'leaf' },
  badger: { name: '오소리', shape: 'paw', maps: ["fall", "nz"], size: 0.95, gait: 'trot', from: 'forest', cell: 8, pic: 4, note: 'leaf' },
  mole: { name: '두더지', shape: 'paw', maps: ["fall", "zen"], size: 0.45, gait: 'trot', from: 'land', cell: 9, pic: 4, note: 'leaf' },
  mandarin: { name: '원앙', shape: 'web', maps: ["fall", "cherry"], size: 0.9, gait: 'bird', from: 'water', cell: 10, pic: 4, note: 'pebble' },
  woodpecker: { name: '오색딱따구리', shape: 'pair', maps: ["fall", "nz"], size: 0.65, gait: 'hopbird', from: 'forest', cell: 11, pic: 4, note: 'leaf' },
  magpie: { name: '까치', shape: 'pair', maps: ["zen", "cherry"], size: 0.8, gait: 'hopbird', from: 'land', cell: 9, pic: 5, note: 'leaf' },
  pheasant: { name: '장끼', shape: 'bird', maps: ["fall", "zen"], size: 1.0, gait: 'bird', from: 'forest', cell: 10, pic: 5, note: 'leaf' },
  boarlet: { name: '아기 멧돼지', shape: 'hoof', maps: ["fall"], size: 0.8, gait: 'trot', from: 'forest', cell: 11, pic: 5, note: 'leaf' },
  ibis: { name: '흰따오기', shape: 'bird', maps: ["oasis", "zen"], size: 1.05, gait: 'bird', from: 'water', cell: 9, pic: 6, note: 'pebble' },
  ostrich: { name: '아기 타조', shape: 'bird', maps: ["oasis"], size: 1.2, gait: 'bird', from: 'land', cell: 10, pic: 6, note: 'pebble' },
  gazelle: { name: '아기 가젤', shape: 'hoof', maps: ["oasis"], size: 1.0, gait: 'trot', from: 'land', cell: 11, pic: 6, note: 'pebble' },
  conch: { name: '소라', shape: 'none', maps: ["beach"], size: 0.7, gait: 'drift', from: 'water', cell: 9, pic: 7, note: 'pebble' },
  mushroom: { name: '빛버섯', shape: 'none', maps: ["nz", "fall"], size: 0.7, gait: 'drift', from: 'forest', cell: 10, pic: 7, note: 'leaf', when: c => (c.night || 0) > 0.5 || ['rain', 'drizzle'].includes(c.weather) },
  star: { name: '별똥별', shape: 'none', maps: ["beach", "nz", "snow", "fall", "zen", "cherry", "oasis"], size: 0.9, gait: 'drift', from: 'land', cell: 11, pic: 7, note: 'pebble', when: c => (c.night || 0) > 0.5 && ['clear', 'cloudy'].includes(c.weather) },
};
// v29.28 편지 글은 편지 시스템(letters/ko/animals/<id>.js) — 여기 letters 는 그 글을 순서대로 담은 배열 (읽은 수 · 다음 편지 번호는 예전 그대로)
for (const [id, g] of Object.entries(GUESTS)) g.letters = visitTexts(id);
export const GUEST_IDS = Object.keys(GUESTS);
export const NOTE_CELL = { leaf: 10, pebble: 11 };   // guests.webp 격자 칸: 잎으로 묶은 편지 · 두루마리 단 조약돌
export const LETTER_TOTAL = GUEST_IDS.reduce((n, id) => n + GUESTS[id].letters.length, 0);
// 2026-12-28 계절 편지: 방문 편지를 SEASON_FROM 통 읽은 손님이 철마다 한 통. 달은 한국 기준, 겨울은 12월이 든 해로 센다 (1월과 2월은 앞 해의 겨울)
export const SEASON_FROM = 3;
export const seasonAt = d => { const m = d.getMonth() + 1; return { k: m < 3 || m === 12 ? 3 : m < 6 ? 0 : m < 9 ? 1 : 2, year: d.getFullYear() - (m < 3 ? 1 : 0) }; };
export const AWAY_MIN = 15;   // 분: 이보다 짧게 비우면 아무도 안 온다

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

// 비운 시간(분) → 몇 마리
//  t = 테스트 조절값(v19.2): awayMin 기준 분 · guestN 한 번에 오는 수(0 = 비운 시간에 따라)
export function guestCount(min, t = {}) { if (min < (t.awayMin ?? AWAY_MIN)) return 0; if (t.guestN) return t.guestN; return min < 120 ? 1 : min < 480 ? 2 : 3; }

// 발자국 한 개를 path 에 더한다 (x, y = 발자국 가운데, a = 가는 방향, f = 크기). 점은 길이 0 짜리 선(둥근 끝)으로 찍힌다
export function addGuestFoot(path, shape, x, y, a, f) {
  const c = Math.cos(a), s = Math.sin(a);
  const P = (fw, side) => [x + c * fw * f - s * side * f, y + s * fw * f + c * side * f];   // 앞(fw)·옆(side) 좌표
  const dot = (fw, side) => { const [px, py] = P(fw, side); path.moveTo(px, py); path.lineTo(px + 0.01, py); };
  const line = (f0, s0, f1, s1) => { const [ax, ay] = P(f0, s0), [bx, by] = P(f1, s1); path.moveTo(ax, ay); path.lineTo(bx, by); };
  if (shape === 'web') {   // 앞발가락 셋 + 끝을 잇는 물갈퀴
    line(0, 0, 0.85, -0.55); line(0, 0, 1, 0); line(0, 0, 0.85, 0.55);
    const [lx, ly] = P(0.85, -0.55), [mx, my] = P(0.55, 0), [rx, ry] = P(0.85, 0.55);
    path.moveTo(lx, ly); path.quadraticCurveTo(mx, my, rx, ry);
  } else if (shape === 'bird') {   // 키위를 닮은 새 발 (뒷발가락이 조금 길다)
    line(0, 0, 0.9, -0.5); line(0, 0, 1.05, 0); line(0, 0, 0.9, 0.5); line(0, 0, -0.45, 0);
  } else if (shape === 'pair') {   // 참새: 두 발을 모아 콩 — 작은 새 발 둘
    for (const sd of [-0.55, 0.55]) { line(0, sd, 0.55, sd - 0.3); line(0, sd, 0.65, sd); line(0, sd, 0.55, sd + 0.3); line(0, sd, -0.3, sd); }
  } else if (shape === 'paw') {   // 발바닥 + 발가락 넷
    dot(-0.45, 0); dot(-0.25, -0.24); dot(-0.25, 0.24);
    dot(0.3, -0.55); dot(0.55, -0.2); dot(0.55, 0.2); dot(0.3, 0.55);
  } else if (shape === 'hoof') {   // 갈라진 발굽: 앞이 살짝 모이는 두 줄
    line(-0.4, -0.32, 0.4, -0.2); line(-0.4, 0.32, 0.4, 0.2);
  } else if (shape === 'hop') {   // 토끼 한 번 깡충: 뒤에 작은 앞발 둘(앞뒤로), 앞에 긴 뒷발 둘(나란히)
    dot(-0.9, 0.05); dot(-0.4, -0.05);
    line(0.25, -0.38, 0.9, -0.42); line(0.25, 0.38, 0.9, 0.42);
  } else if (shape === 'crab') {   // 게: 옆걸음 — 양쪽에 짧은 점 넷씩
    for (let i = 0; i < 3; i++) { const fw = (i - 1) * 0.55; dot(fw, -0.65 - Math.abs(i - 1) * 0.12); dot(fw, 0.65 + Math.abs(i - 1) * 0.12); }
  }
}

// 모래 위 한 줄 길 → [{x, y, a}] (걸음 위치). 빙빙 돌지 않고 한 번 지나간다:
//  숲에서 나온 동물 = 숲 → 물가로 비스듬히 내려가 물가를 따라 조금 걷다 끝(물 마시고 떠난 자리)
//  물에서 나온 동물 = 물가에서 올라와 옆으로 조금 걷다 다시 물로 · 내려앉은 새 = 모래 위 아무 데서 몇 걸음
function trail(beach, g, stride) {
  const { W, u } = beach;
  const top = x => beach.grass(x) + 24 * u, bot = x => beach.edge(x) - 24 * u;
  const wp = [];   // 지나갈 점들
  const x0 = rnd(W * 0.1, W * 0.9), dir = Math.random() < 0.5 ? -1 : 1;
  if (g.from === 'forest') {
    const x1 = clampX(x0 + dir * rnd(0.08, 0.3) * W, W), x2 = clampX(x1 + dir * rnd(0.1, 0.25) * W, W);
    wp.push([x0, top(x0)], [x1, bot(x1)], [x2, bot(x2) - rnd(0, 30) * u]);
  } else if (g.from === 'water') {
    const x1 = clampX(x0 + dir * rnd(0.05, 0.15) * W, W), x2 = clampX(x1 + dir * rnd(0.05, 0.15) * W, W);
    const up = rnd(0.25, 0.5);
    wp.push([x0, bot(x0) + 18 * u], [x1, bot(x1) - (bot(x1) - top(x1)) * up], [x2, bot(x2) + 18 * u]);
  } else {
    const y0 = top(x0) + (bot(x0) - top(x0)) * rnd(0.45, 0.9), x1 = clampX(x0 + dir * rnd(0.06, 0.16) * W, W);
    wp.push([x0, y0], [x1, Math.min(bot(x1), y0 + rnd(-40, 60) * u)]);
  }
  const out = [];
  let [x, y] = wp[0], a = Math.atan2(wp[1][1] - y, wp[1][0] - x);
  for (let k = 1; k < wp.length; k++) {
    const [tx, ty] = wp[k];
    for (let i = 0; i < 200 && Math.hypot(tx - x, ty - y) > stride; i++) {
      const want = Math.atan2(ty - y, tx - x), d = ((want - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      a += d * 0.35 + rnd(-0.08, 0.08);
      x += Math.cos(a) * stride; y += Math.sin(a) * stride;
      if (y > top(x) && y < beach.edge(x) - 4 * u) out.push({ x, y, a });
    }
  }
  return out;
}
const clampX = (x, W) => Math.max(W * 0.06, Math.min(W * 0.94, x));

// 손님 한 마리의 발자국을 모래에 남긴다
export function leaveTracks(beach, id, foot) {
  const g = GUESTS[id], f = foot * g.size * 1.15;
  const born = beach.t, add = (x, y, a) => {
    if (g.shape === 'none') return;   // 2026-12-06 환경 손님은 발자국을 안 남긴다
    if (y > beach.edge(x) - 4 || y < beach.grass(x) + 6 * beach.u) return;
    beach.prints.push({ x, y, a, f, kind: 'guest', shape: g.shape, g: id, born, alpha: 0.9, wash: false });
  };
  const pace = { bird: 2.3, crab: 1.1, trot: 2.8, line: 2.6, hop: 4.6, hopbird: 2.2 }[g.gait] || 2.4;
  const pts = trail(beach, g, f * pace);
  pts.forEach((p, i) => {
    const sideA = p.a + Math.PI / 2, side = (o) => [p.x + Math.cos(sideA) * o * f, p.y + Math.sin(sideA) * o * f];
    if (g.gait === 'bird') { const [x, y] = side(i % 2 ? 0.45 : -0.45); add(x, y, p.a + (i % 2 ? 0.12 : -0.12)); }
    else if (g.gait === 'line') { const [x, y] = side(i % 2 ? 0.12 : -0.12); add(x, y, p.a); }   // 여우·고양이: 한 줄로 곧게
    else if (g.gait === 'trot') { const [x, y] = side(i % 2 ? 0.5 : -0.5); add(x, y, p.a); }
    else if (g.gait === 'crab') add(p.x, p.y, p.a + Math.PI / 2);   // 몸은 옆을 보고 옆으로 간다
    else add(p.x, p.y, p.a);   // 토끼·참새: 묶음 하나가 한 번 뜀
  });
  return pts;
}

// 손님 방명록 (이 기기에만)
//  계절 편지(받은 해, 모래에 놓인 계절 쪽지)만 저장 칸이 따로다(more). 공개된 옛 판(v30.53까지)은 방명록 칸을 자기가 아는 것만으로 다시 쓴다:
//  브라우저 탭에 옛 판이 남아 있으면 계절 기록이 지워져 같은 편지가 또 오고, 계절 쪽지는 옛 판에서 빈 글로 열렸다 (2026-12-28)
const kept = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => ok(v)));   // 모양이 깨진 줄만 뺀다 (모르는 동물은 둔다: 더 새 판이 적은 것일 수 있다)
const count1 = v => Number.isInteger(v) && v >= 0;
export class Guestbook {
  constructor(load, save, more) {
    if (!more?.load) { let v = null; more = { load: () => v, save: s => { v = s; } }; }
    this.save = save; this.more = more; this.pending = [];
    this.disk = keep(load, 'guests', s => this.fill(s));
    this.disk2 = keep(more.load, 'guestSeasons', s => this.fillSeasons(s));
  }
  fill(s) {   // read 는 읽은 편지 수라서 이름이 다르다
    this.count = kept(s.count, count1);
    this.first = kept(s.first, v => typeof v === 'string');   // 처음 온 날
    this.read = kept(s.read, count1);   // 동물마다 읽은 편지 수
    this.bonds = kept(s.bonds, Array.isArray);   // v29.33 동물마다 받은 사이 단계 편지 [0, 1, 2]
    // 모래 위에 놓인 안 읽은 쪽지 { id, n, rx, ry }
    const ok = p => GUESTS[p.id] && p.season == null && (p.gift ? p.gift.key : p.bond != null ? ANIMALS[p.id]?.bond?.[p.bond] : count1(p.n) && p.n < GUESTS[p.id].letters.length);
    this.pending = [...rows(s.pending).filter(ok), ...this.pending.filter(p => p.season != null)];
  }
  fillSeasons(s) {
    this.seasons = kept(s.years, v => v && typeof v === 'object');   // 동물마다 계절 편지를 받은 해 { 0(봄)~3(겨울): 해 }
    this.pending = [...this.pending.filter(p => p.season == null), ...rows(s.pending).filter(p => ANIMALS[p.id]?.season?.[p.season])];
  }
  sync() { this.disk.sync(); this.disk2.sync(); }
  store() {
    const season = p => p.season != null, more = JSON.stringify({ years: this.seasons, pending: this.pending.filter(season) });
    this.save(JSON.stringify({ count: this.count, first: this.first, read: this.read, bonds: this.bonds, pending: this.pending.filter(p => !season(p)) })); this.disk.mark();
    if (more !== this.more.load() && (Object.keys(this.seasons).length || this.more.load())) this.more.save(more); this.disk2.mark();
  }
  // 이 동물이 다음에 남길 편지 번호 (다 남겼으면 -1). 모래에 두 통이 있을 때 나중 것을 먼저 열어도 번호를 건너뛰지 않는다
  nextLetter(id) { const n = Math.max(this.read[id] || 0, ...this.pending.filter(p => p.id === id && p.n >= 0).map(p => p.n + 1)); return n < GUESTS[id].letters.length ? n : -1; }
  // 이번 철에 이 동물이 아직 안 남긴 계절 편지 (0 봄 ~ 3 겨울, 없으면 -1)
  nextSeason(id, now = new Date()) { const { k, year } = seasonAt(now); return (this.read[id] || 0) >= SEASON_FROM && ANIMALS[id]?.season?.[k] && this.seasons[id]?.[k] !== year ? k : -1; }
  // 방문 이야기가 남았으면 반은 이야기, 반은 계절 편지. 이야기를 다 읽은 손님은 계절 편지만 (예전에는 다 읽은 뒤로 발자국만 남겼다)
  leave(id, rx, ry, { now = new Date(), rnd = Math.random } = {}) { this.sync(); const n = this.nextLetter(id), k = this.nextSeason(id, now);
    if (k >= 0 && (n < 0 || rnd() < 0.5)) { (this.seasons[id] ||= {})[k] = seasonAt(now).year; const p = { id, n: -1, season: k, rx, ry, at: Date.now() }; this.pending.push(p); this.store(); return p; }
    if (n < 0) return null; const p = { id, n, rx, ry, at: Date.now() };   // v29.30 at = 들어온 순서 (땅 쪽지 자리)
    this.pending.push(p); this.store(); return p; }
  // v29.6 답장 선물을 가져간 손님이 남기는 고맙다는 쪽지 (편지 번호와 따로) — gift = { key, liked, n }
  thank(id, gift, rx, ry) { this.sync(); const p = { id, n: -1, gift, rx, ry, at: Date.now() }; this.pending.push(p); this.store(); return p; }
  // v29.33 사이 단계 편지: 선물이 BOND_AT 번째로 쌓인 날 한 번 (놓는 순간 받은 것으로 친다 — 다시 오지 않게)
  bonded(id, k) { return (this.bonds[id] || []).includes(k); }
  bond(id, k, rx, ry) { this.sync(); (this.bonds[id] ||= []).push(k); const p = { id, n: -1, bond: k, rx, ry, at: Date.now() }; this.pending.push(p); this.store(); return p; }
  // 이 동물에게서 받아 읽은 편지 전부: 방문 이야기 · 사이 단계 · 계절 (바구니에서 넘겨 본다). 아직 모래에 놓인 것은 빼고
  shelf(id) {
    const lying = (k, v) => this.pending.some(p => p.id === id && p[k] === v), n = Math.min(this.read[id] || 0, GUESTS[id].letters.length);
    return [...Array.from({ length: n }, (_, i) => ({ n: i })).filter(o => !lying('n', o.n)),
      ...(this.bonds[id] || []).filter(b => ANIMALS[id]?.bond?.[b] && !lying('bond', b)).sort((a, b) => a - b).map(bond => ({ bond })),
      ...Object.keys(this.seasons[id] || {}).map(Number).filter(k => ANIMALS[id]?.season?.[k] && !lying('season', k)).sort((a, b) => a - b).map(season => ({ season }))];
  }
  // 다른 창 때문에 목록을 다시 읽으면 같은 쪽지도 새 물건이 된다 → 놓은 때와 번호로 견준다
  open(p) { this.sync(); this.pending = this.pending.filter(o => o !== p && !(o.id === p.id && o.at === p.at && o.n === p.n && o.bond === p.bond && o.season === p.season)); if (p.gift || p.bond != null || p.season != null) { this.store(); return; } this.read[p.id] = Math.max(this.read[p.id] || 0, p.n + 1); this.store(); }
  get lettersRead() { return GUEST_IDS.reduce((n, id) => n + Math.min(this.read[id] || 0, GUESTS[id].letters.length), 0); }
  clearNotes(read) { this.sync(); this.pending = []; if (read) { this.read = read; this.seasons = {}; } this.store(); }   // read 를 주면 편지도 처음부터
  wipe() { this.sync(); this.count = {}; this.first = {}; this.read = {}; this.bonds = {}; this.seasons = {}; this.pending = []; this.store(); }   // 테스트 기록 지우기
  add(id, day) { this.sync(); this.count[id] = (this.count[id] || 0) + 1; this.first[id] ??= day; this.store(); }
  get kinds() { return GUEST_IDS.filter(id => this.count[id]).length; }
}

// 이 장소에 올 손님 n 마리 (같은 동물이 또 올 수도 있다)
export function pickGuests(map, n, ctx = {}) {
  const c = { ...ctx, map };   // 2026-12-06 환경 손님은 날씨·시간(when)이 맞을 때만
  const here = GUEST_IDS.filter(id => GUESTS[id].maps.includes(map) && (!GUESTS[id].when || GUESTS[id].when(c)));
  // 되도록 서로 다른 동물로 (모자라면 같은 동물이 또 온다)
  const bag = here.slice().sort(() => Math.random() - 0.5);
  return here.length ? Array.from({ length: n }, (_, i) => bag[i] || pick(here)) : [];
}
