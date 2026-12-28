// temper.js — v29.25 키위 성격: 무리 키위마다 하나. 초록 병 응원 쪽지의 말투와 서명이 성격을 따른다.
//
//  · 처음 4가지는 원래 응원 쪽지의 결(다정 · 차분 · 피식)에서 나왔다 — 피식을 「실수 보고」와 「아는 척」 둘로 나눴다.
//  · 새 키위는 들어올 때 무작위로 정해진다. 성격이 없던 예전 키위는 id 로 정해져서 켤 때마다 바뀌지 않는다.
//  · 앱 안에서는 MBTI 라는 이름을 쓰지 않는다 (남의 상표) — 키위 세계 이름만.

export const TEMPERS = [
  { id: 'todak', name: '토닥이', hint: '곁에서 다독이는 반말' },
  { id: 'jan', name: '차분이', hint: '바다에 빗대는 차분한 존댓말' },
  { id: 'hd', name: '허당', hint: '오늘 저지른 실수를 보고하는 반말' },
  { id: 'bs', name: '박사', hint: '아는 척하다 위로로 끝나는 반말' },
  // 2026-12-28 사용자 「mbti 같은 성격도 반영해서」: 넷으로는 앞장서기 · 떠나기 · 꿈꾸기 · 기록하기가 비어 있었다. 여덟이면 열여섯 유형이 둘씩 들어간다(docs/LETTERS.md 표)
  { id: 'lead', name: '대장', hint: '점호하고 임무를 주지만 쉬라는 명령으로 끝나는 반말' },
  { id: 'trek', name: '탐험가', hint: '방금 다녀온 곳을 들려주는 들뜬 반말' },
  { id: 'dream', name: '몽상가', hint: '조용하고 엉뚱한 상상을 건네는 반말' },
  { id: 'log', name: '꼼꼼이', hint: '사실만 적는데 그 사실이 다정한 반말' },
];
export const TEMPER = Object.fromEntries(TEMPERS.map(t => [t.id, t]));
export const temperName = id => TEMPER[id]?.name || '';

// 성격이 없던 키위: id 글자로 고정 (같은 키위는 늘 같은 성격)
export function temperFor(id) {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return TEMPERS[h % 4].id;   // 처음 넷 안에서만 — 성격이 늘어도 예전 키위가 딴 성격이 되지 않게
}
// v29.34 성격별 몸짓 — 쉬는 동안 고르는 동작(acts.js pickIdleAct)의 비중을 성격마다 곱한다 (없는 동작은 1). 새 그림 없음.
//  토닥이 = 곁을 살피고 다정하게 · 차분이 = 하늘 보기·앉아 쉬기·꾸벅 · 허당 = 재채기·오뚝이·뒤돌기·숨기 · 박사 = 킁킁·땅 파기·갸웃
export const TEMPER_ACTS = {
  todak: { lookaround: 1.6, nibble: 1.3, tilt: 1.3, wag: 1.3, blink: 1.2, wiggle: 1.2, march: 1.4, tiptoelegs: 1.5 },
  jan: { rest: 1.8, lookup: 1.8, blink: 1.6, nod: 1.5, yawn: 1.3, wiggle: 0.5, wag: 0.6, wobble: 0.7, sunbathe: 1.6, sit: 1.5, sidenap: 1.5, sitswing: 1.4 },   // v30.43 차분이는 햇볕도 더
  hd: { sneeze: 3, wobble: 1.8, back: 1.6, hide: 1.6, shake: 1.5, tilt: 1.3, wiggle: 1.3, rest: 0.7, hiccup: 12, roll: 2, trip: 12, onefoot: 2, footscratch: 1.6, runstretch: 1.6, droop: 1.4 },   // v30.43 딸꾹·헛디딤은 거의 허당만 · 데굴도 허당이 조금 더
  bs: { sniff: 1.9, probe: 1.9, tilt: 1.6, lookaround: 1.4, nibble: 1.3, wiggle: 0.6, wag: 0.7, scratchdig: 1.6 },
  // 대장 = 행진·앞서기·두리번 · 탐험가 = 살금살금·파 보기·발자국 보기 · 몽상가 = 하늘 보기·혼자 흥얼·멍하니 · 꼼꼼이 = 끄덕·글줄 읽기·부리 닦기 (2026-12-28)
  lead: { march: 3, lookaround: 1.7, nod: 1.6, proud: 2, call: 1.6, stretch: 1.4, yawn: 0.6, hide: 0.4, wobble: 0.6 },
  trek: { probe: 1.7, scratchdig: 1.8, footprints: 2.4, puddlestomp: 2, runstretch: 1.8, tiptoelegs: 1.8, sniff: 1.4, rest: 0.6, sit: 0.6 },
  dream: { lookup: 2.2, sing: 2.4, groove: 1.8, blink: 1.5, sit: 1.5, sitswing: 1.8, curlball: 1.4, march: 0.4, call: 0.6 },
  log: { nod: 1.8, readlines: 3, beakwipe: 2, footprints: 1.8, footscratch: 1.3, tilt: 1.3, wiggle: 0.5, roll: 0.3, trip: 0.2 },
};
// 새 키위의 성격: 무리에 가장 적은 성격 가운데서 무작위 → 여덟을 고루 만난다. have = 지금 무리의 성격들
export function randomTemper(rnd = Math.random, have = []) {
  const n = id => have.filter(p => p === id).length, low = Math.min(...TEMPERS.map(t => n(t.id))), pool = TEMPERS.filter(t => n(t.id) === low);
  return pool[Math.floor(rnd() * pool.length)].id;
}

// 쪽지를 놓고 난 뒤의 몸짓: [깡총 몇 번, 이어서 하는 동작] (main.js deliveryTick). 글뿐 아니라 놓고 가는 모습도 성격이 다르다
export const TEMPER_DROP = {
  todak: [1, 'nuzzle'], jan: [0, 'bow'], hd: [1, 'trip'], bs: [1, 'ideapop'], lead: [1, 'march'], trek: [3, 'lookaround'], dream: [0, 'lookup'], log: [0, 'readlines'],
};
// 무리에 한 마리도 없는 성격
export const missingTempers = have => TEMPERS.map(t => t.id).filter(id => !have.includes(id));
