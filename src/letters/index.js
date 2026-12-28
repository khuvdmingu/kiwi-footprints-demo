// letters/index.js — 편지 시스템 (v29.28): 키위 쪽지와 손님 동물 편지를 한곳에서
//
//  보내는 이   kiwi 성격 8가지(temper.js) · 손님 동물(guests.js 의 id) · 이름 박힌 손님 키위(쪽지 by)
//  상황 칸     cheer 응원(키위) · visit 방문(동물, 순서대로) · thanks 보통 선물 고마움(동물, 묶음) · liked 좋아하는 것 맞힘(동물) · bond 사이 단계(동물, BOND_AT 번째 선물에 한 번) · season 계절(동물, 철마다 한 번) · again 좋아하는 같은 물건을 또 받았을 때
//  고르는 방식 pool 묶음에서 고르기(안 본 것 · 상황 · 주제) · seq 순서대로 · once 조건 처음 채울 때 한 번(사이 단계 — 2단계)
//  글          지금은 한국어만 (letters/ko/). 엔진·정보는 언어와 무관하게, 글은 번호로 찾는다 — 나중에 다른 언어는 번호 → 글 파일만 더한다
//  자세한 규칙·새 동물 붙이는 법: docs/LETTERS.md · 자동 검사: test/letters-lint.test.mjs

import todak from './ko/kiwi/todak.js?v=v30.56.0-99fcbd8';
import jan from './ko/kiwi/jan.js?v=v30.56.0-99fcbd8';
import hd from './ko/kiwi/hd.js?v=v30.56.0-99fcbd8';
import bs from './ko/kiwi/bs.js?v=v30.56.0-99fcbd8';
import lead from './ko/kiwi/lead.js?v=v30.56.0-99fcbd8';
import trek from './ko/kiwi/trek.js?v=v30.56.0-99fcbd8';
import dream from './ko/kiwi/dream.js?v=v30.56.0-99fcbd8';
import log from './ko/kiwi/log.js?v=v30.56.0-99fcbd8';
import ANIMALS from './ko/animals/index.js?v=v30.56.0-99fcbd8';
import common from './ko/common.js?v=v30.56.0-99fcbd8';
import { eul, iga } from './josa.js?v=v30.56.0-99fcbd8';

export { ANIMALS };
export const THEMES = {
  praise: '칭찬', comfort: '위로', pace: '천천히, 한 걸음', rest: '쉼, 잠', care: '몸 챙기기',
  write: '글씨, 모래', sea: '바다, 물', body: '키위 몸, 생태', mates: '무리, 이웃', oops: '실수',
};
export const ID_PREFIX = { todak: 't', jan: 'w', hd: 'h', bs: 'b', lead: 'k', trek: 'g', dream: 'y', log: 'u' };   // 키위 쪽지 새 번호 (동물은 <동물 id>-v1 · -t1 · -l1)
// 상황 꼬리표 (키위 쪽지 tag) — main.js bottleTick 이 지금 맞는 것을 ctx 로 준다. 값이 2 면 「꼭」: 처음 온 날·돌아온 날·명절은 그 쪽지가 거의 반드시 온다
export const SITUATIONS = {
  night: '밤', morning: '아침', rain: '비', snow: '눈', focus: '방금 집중 끝', long: '오래 켜 둠',
  first: '처음 온 날', back: '오래 쉬다 돌아온 날', spring: '봄', summer: '여름', autumn: '가을', winter: '겨울',
  xmas: '크리스마스', seollal: '설날', clear: '맑음', fog: '안개', wind: '바람', monday: '월요일', friday: '금요일', weekend: '주말',
};
export const MAX_LEN = { kiwi: 90, animal: 120 };
export const BANNED = ['벌레', '지렁이', '모기', '파리', '개미', '바퀴벌레', '구더기', 'MBTI'];   // 키위 세계 금지 소재 (반딧불·나비는 예외로 허용)
export const MIN = { kiwi: 20, visit: 10, liked: 1, bond: 3 };   // v29.33 방문 이야기 10통 · 사이 단계 3통 — 새 동물도
// v29.33 사이 단계: 그 동물에게 준 선물이 이만큼 쌓인 날 한 번씩 오는 특별한 편지 (bond[0] · [1] · [2])
export const SEASONS4 = ['spring', 'summer', 'autumn', 'winter'];   // 2026-12-28 계절 편지(season): 손님마다 이 순서로 한 통씩 (번호 <동물>-s1 ~ s4)
export const BOND_AT = [3, 7, 15];   // 최소 분량 — 새 동물도 이만큼은 써야 시험을 통과한다

// 키위 응원 쪽지 (성격은 파일이 정한다)
export const CHEERS = [
  ...todak.map(c => ({ ...c, p: 'todak' })),
  ...jan.map(c => ({ ...c, p: 'jan' })),
  ...hd.map(c => ({ ...c, p: 'hd' })),
  ...bs.map(c => ({ ...c, p: 'bs' })),
  ...lead.map(c => ({ ...c, p: 'lead' })),
  ...trek.map(c => ({ ...c, p: 'trek' })),
  ...dream.map(c => ({ ...c, p: 'dream' })),
  ...log.map(c => ({ ...c, p: 'log' })),
];
const CHEER = new Map(CHEERS.map(c => [c.id, c]));
export const cheerById = id => CHEER.get(id) || null;
export const COMMON_THANKS = common.thanks;

// 글 채우기: {gift} · {gift.eul}(을/를) · {gift.iga}(이/가)
export function fill(t, v = {}) {
  return t.replace(/\{gift(?:\.(eul|iga))?\}/g, (_, j) => !v.gift ? '' : j === 'eul' ? eul(v.gift) : j === 'iga' ? iga(v.gift) : v.gift);
}

// ── 손님 동물 ──
export const visitTexts = id => (ANIMALS[id]?.visit || []).map(l => l.t);   // 순서대로 (guests.js 가 손님 편지로 쓴다)
// 고마움 편지: liked 면 그 물건 전용(없으면 그 동물 공통, 그것도 없으면 첫 줄) 한 줄, 아니면 그 동물 고마움 글(없으면 모두의 글) — n 으로 고정해 다시 읽어도 같다
// same: 좋아하는 같은 물건을 전에 몇 번 받았나. 처음은 그 물건 전용 글, 또 받으면 again 을 돌려 준다 (2026-12-28 — 예전에는 줄 때마다 글자까지 같은 편지였다)
function thanksPick(id, liked, n, key, same) {
  const a = ANIMALS[id] || {}, again = a.again || [], r = same % (again.length + 1);
  if (liked && r) return again[r - 1];
  if (liked) { const L = a.liked || []; return L.find(x => x.key === key) || L.find(x => !x.key) || L[0]; }   // 그 물건 전용 → 공통 → 아무거나
  const pool = a.thanks?.length ? a.thanks : COMMON_THANKS; return pool[n % pool.length];
}
export function thanksLetter(id, gift, liked, n = 0, key = '', same = 0) {
  const l = thanksPick(id, liked, n, key, same), t = l ? fill(l.t, { gift }) : '';
  return liked && !ANIMALS[id]?.again?.includes(l) ? `${eul(gift)} 받았어요!\n${t}` : t;
}

// v29.32 번호로 편지 찾기 (평가 복사 · 나중 번역) — 키위 쪽지 · 동물 편지 · 모두의 글
const ALL_LETTERS = new Map([...CHEERS, ...COMMON_THANKS, ...Object.values(ANIMALS).flatMap(a => [...(a.visit || []), ...(a.thanks || []), ...(a.liked || []), ...(a.bond || []), ...(a.season || []), ...(a.again || [])])].map(l => [l.id, l]));
export const letterById = id => ALL_LETTERS.get(id) || null;
// 고마움 편지가 어느 번호였나 (thanksLetter 와 같은 규칙)
export function thanksId(id, liked, n = 0, key = '', same = 0) { return thanksPick(id, liked, n, key, same)?.id || ''; }

// ── 고르는 방식: pool ──
//  list 중 안 본 것(seen)에서, 지금 상황 꼬리표(ctx)가 맞는 것을 60% 먼저(값 2 인 「꼭」 상황은 95%), 바로 전 주제(lastTh)는 피한다.
//  다 봤으면 그 묶음만 다시 섞는다 → { item, seen }
export function pickPool(list, { seen = [], ctx = {}, lastTh = '', rnd = Math.random } = {}) {
  let pool = list.filter(c => !seen.includes(c.id));
  if (!pool.length) { const ids = new Set(list.map(c => c.id)); seen = seen.filter(id => !ids.has(id)); pool = list.slice(); }
  const tags = Object.keys(ctx).filter(k => ctx[k]);
  const fit = pool.filter(c => c.tag && tags.includes(c.tag));
  const must = fit.filter(c => ctx[c.tag] === 2);   // v29.39 처음 온 날·돌아온 날·명절
  const any = pool.filter(c => !c.tag);
  let from = must.length && rnd() < 0.95 ? must : fit.length && rnd() < 0.6 ? fit : any.length ? any : pool;
  const fresh = from.filter(c => c.th !== lastTh);
  if (fresh.length) from = fresh;
  const item = from[Math.floor(rnd() * from.length)];
  return { item, seen: [...seen, item.id] };
}
