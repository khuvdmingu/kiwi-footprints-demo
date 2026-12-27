// draw.js — 글 모드 「따라 그리기」: 손가락으로 그은 선을 키위들이 발자국으로 따라 걷는다 (2026-12-27)
//
//  화면 좌표 계산만 한다(그리는 일과 키위에게 맡기는 일은 main.js). 선 하나를 떼면 바로 일감이 된다.
//  긴 선은 여러 조각으로 잘라 여러 마리가 나눠 걷는다. 발자국이 모래 밖(숲, 물)으로 나가지 않게 clip 으로 자른다.
//  그은 자리를 그대로 기억해 두었다가 화면을 돌리면 모양을 지킨 채 모래 크기에 맞춰 다시 그린다.

export const MAX_STROKES = 40;    // 한 그림에 받는 선 (발자국 자리가 4,000개라 끝없이 받지 않는다)
export const MAX_LEN = 120;       // 한 그림의 선 길이 합 (글자 크기 S 의 배수)

const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = pts => { let n = 0; for (let i = 1; i < pts.length; i++) n += d2(pts[i - 1], pts[i]); return n; };

// 손떨림 없애기: 앞뒤 점과 섞어 두 번 고르게 한 뒤, 같은 간격으로 다시 찍는다
export function smooth(pts, step) {
  let p = pts.filter((q, i) => !i || d2(q, pts[i - 1]) > 0.5);
  if (p.length < 3) return p.length === 2 && d2(p[0], p[1]) < step ? [p[0]] : p;
  for (let k = 0; k < 2; k++) p = p.map((q, i) => (i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q));
  const len = lengthOf(p); if (len < step) return [p[0]];
  const n = Math.max(1, Math.round(len / step)), out = [p[0]];
  let i = 1, at = 0;
  for (let k = 1; k < n; k++) {
    const want = (len * k) / n;
    while (i < p.length - 1 && at + d2(p[i - 1], p[i]) < want) { at += d2(p[i - 1], p[i]); i++; }
    const seg = d2(p[i - 1], p[i]) || 1, f = Math.min(1, (want - at) / seg);
    out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]);
  }
  out.push(p[p.length - 1]);
  return out;
}

// 모래 안에 있는 토막만 남긴다 inside(x, y) → 참이면 모래
export function clip(pts, inside) {
  const out = []; let cur = [];
  for (const p of pts) { if (inside(p[0], p[1])) cur.push(p); else if (cur.length) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur);
  return out;
}

// 긴 선을 조각으로 (이음매는 같은 점을 함께 써서 끊겨 보이지 않는다)
export function split(pts, max) {
  const len = lengthOf(pts); if (pts.length < 3 || len <= max * 1.4) return [pts];
  const n = Math.ceil(len / max), per = (pts.length - 1) / n, out = [];
  for (let k = 0; k < n; k++) out.push(pts.slice(Math.round(k * per), Math.round((k + 1) * per) + 1));
  return out.filter(p => p.length > 1);
}

export class Sketch {
  constructor() { this.clear(); }
  clear() { this.strokes = []; this.live = null; this.used = 0; }
  get empty() { return !this.strokes.length; }
  get busy() { return !!this.live; }
  begin(x, y) { this.live = [[x, y]]; }
  move(x, y) { if (this.live && d2(this.live[this.live.length - 1], [x, y]) > 2) this.live.push([x, y]); }
  cancel() { this.live = null; }
  // 손을 뗐다 → 새로 생긴 일감 [{ pts }]. full 이면 더 받지 못한 것
  end({ size, W, H, top = 0, bottom = H, inside }) {
    const raw = this.live; this.live = null;
    if (!raw) return { jobs: [], full: false };
    if (this.strokes.length >= MAX_STROKES || this.used >= MAX_LEN) return { jobs: [], full: true };
    const jobs = this.cut(raw, size, inside);
    if (jobs.length) { this.strokes.push({ pts: raw, W, top, bottom }); this.used += jobs.reduce((n, j) => n + lengthOf(j.pts), 0) / size; }
    return { jobs, full: false };
  }
  cut(raw, size, inside) {
    return clip(smooth(raw, size * 0.09), inside).flatMap(p => split(p, size * 2.2)).map(pts => ({ pts }));
  }
  // 화면 크기가 바뀐 뒤: 가로세로를 같은 배율로 줄이고 늘려(찌그러지지 않게) 모래 가운데에 맞춘다
  again({ size, W, H, top = 0, bottom = H, inside }) {
    return this.strokes.flatMap(s => {
      const k = Math.min(W / s.W, (bottom - top) / Math.max(1, s.bottom - s.top)), my = (top + bottom) / 2, sy = (s.top + s.bottom) / 2;
      return this.cut(s.pts.map(([x, y]) => [W / 2 + (x - s.W / 2) * k, my + (y - sy) * k]), size, inside);
    });
  }
}
