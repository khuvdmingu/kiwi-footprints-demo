// sweep.js — 발로 지우기 (docs/CONCEPTS.md D): 시계의 바뀐 글자를 키위 한 마리가 종종걸음으로 지나가며 발로 비벼 지운다.
//  예전엔 바뀐 글자의 발자국을 모래가 0.9초에 덮었다(beach.erase). 이제는 지우는 키위가 그 글자 획을 거꾸로 밟고 지나가고,
//  발이 닿은 발자국은 바로 사라지지 않고 「문질린 자국」(옅게)으로 바뀌었다가 천천히 옅어진다(beach.js scuff).
//  다 지나가면 발이 못 닿은 자국은 모래가 덮고, 그 글자의 새 획을 쓰기 시작한다.
//  문장 전체 지우기는 그대로 파도 — 한 마리가 열 글자를 발로 지우면 너무 오래 걸린다.
//  순수 함수만 둔다 (브라우저·Node 공용, 시험 test/foot-erase.test.mjs).

export const SWEEP_SPEED = 1.6;     // 쓰는 속도(writeSpeed)의 몇 배로 지나가나 — 지우는 건 쓰기보다 빠르게
export const SWEEP_REACH = 1.1;     // 발이 닿는 반경 (보폭 stride 의 배수) — 획 양옆으로 찍힌 발자국(±0.24 보폭)까지 넉넉히
export const SWEEP_MAX = 14;        // 이 초 안에 못 끝내면(키위가 멀거나 다른 일) 남은 자국은 모래가 덮고 새 글자를 쓴다
export const SWEEP_WOBBLE = 0.35;   // 비빌 때 몸을 좌우로 트는 각도 (라디안)
export const SCUFF_ALPHA = 0.38;    // 문질린 자국의 처음 진하기 (깊은 발자국 1 대비)
export const SCUFF_LIFE = 2.6;      // 문질린 자국이 다 옅어지는 데 걸리는 초

// 지우는 길: 그 글자의 획을 쓴 순서의 거꾸로(마지막 획부터, 획 안에서도 끝에서 처음으로) 이어 붙인다.
//  획 사이는 곧게 건너간다(같은 글자 안이라 멀지 않다). 점 하나뿐이면 그 자리에서 좌우로 비빈다.
export function sweepPath(strokes, wiggle = 4) {
  const pts = [];
  for (let i = strokes.length - 1; i >= 0; i--) {
    const s = strokes[i];
    for (let k = s.length - 1; k >= 0; k--) {
      const p = s[k], q = pts[pts.length - 1];
      if (!q || q[0] !== p[0] || q[1] !== p[1]) pts.push([p[0], p[1]]);
    }
  }
  if (pts.length === 1) { const [x, y] = pts[0]; return [[x - wiggle, y], [x + wiggle, y], [x - wiggle, y]]; }
  return pts;
}

// 발이 닿았나: 아직 문지르지 않은 자국 중 (x, y) 에서 r 안에 있는 것에 문지른 시각을 적는다. 적은 수를 돌려준다
export function scuffMarks(marks, x, y, r, t) {
  let n = 0;
  const r2 = r * r;
  for (const p of marks) {
    if (p.scuff != null || p.erase) continue;
    const dx = p.x - x, dy = p.y - y;
    if (dx * dx + dy * dy <= r2) { p.scuff = t; n++; }
  }
  return n;
}

// 문질린 자국의 진하기 (beach.update 가 매 프레임 쓴다)
export const scuffAlpha = (t, at) => SCUFF_ALPHA * Math.max(0, Math.min(1, 1 - (t - at) / SCUFF_LIFE));
