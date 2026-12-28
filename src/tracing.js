// tracing.js — 「따라 그리기」의 밑그림 (2026-12-27): 모래에 옅게 깔린 선을 손가락으로 따라 그으면 키위들이 발자국으로 걷고,
//  웬만큼 다 따라 그리면 그림에 색이 들어온다. 고르는 창에서는 다 그린 그림만 색이 있다.
//
//  그림 하나 = 두 장: assets/trace-<id>.webp(색), assets/trace-<id>-line.webp(선). 자리는 둘이 같다.
//  선이 지나는 자리(얼마나 따라 그렸는지 재는 점)와 가로세로 비는 tracing-points.js 에 있다. tools/tracing.py 가 만든다.
import { TRACE_POINTS } from './tracing-points.js?v=v30.56.0-99fcbd8';
import { keep } from './fresh.js?v=v30.56.0-99fcbd8';

export const TRACES = [
  { id: 'crab', t: '꽃게', say: '옆으로 걸어도 끝까지 가요' },
  { id: 'jelly', t: '해파리', say: '바쁠 때는 물결에 맡겨요' },
  { id: 'snail', t: '달팽이', say: '집을 지고 다녀서 늦을 일이 없어요' },
  { id: 'icecream', t: '아이스크림', say: '모래에 그린 건 녹지 않아요' },
  { id: 'mushroom', t: '버섯', say: '비 온 다음 날 제일 먼저 나와요' },
  { id: 'penguin', t: '펭귄', say: '못 나는 새끼리 잘 통해요' },
  { id: 'kite', t: '연', say: '바람 부는 날을 기다렸어요' },
  { id: 'anchor', t: '닻', say: '쉬고 싶은 곳에 내려요' },
  { id: 'octopus', t: '문어', say: '발자국이 여덟 줄이라 부러워요' },
  { id: 'dolphin', t: '돌고래', say: '멀리서 뛰는 걸 본 적이 있어요' },
  { id: 'tent', t: '텐트', say: '오늘은 별 보면서 잘까요' },
  { id: 'bottle', t: '유리병 편지', say: '누군가 꼭 주워 갈 거예요' },
  { id: 'acorn', t: '도토리', say: '묻어 두고 잊으면 나무가 돼요' },
  { id: 'lighthouse', t: '등대', say: '밤에도 길을 잃지 않아요' },
  { id: 'seahorse', t: '해마', say: '서서 헤엄치는 게 특기래요' },
  { id: 'koru', t: '고사리 새순', say: '돌돌 말린 채로 봄을 기다려요' },
  { id: 'hedgehog', t: '고슴도치', say: '가까이 앉으려면 천천히' },
  { id: 'castle', t: '모래성', say: '파도가 와도 또 지으면 돼요' },
  { id: 'pineapple', t: '파인애플', say: '왕관을 쓴 과일이에요' },
  { id: 'egg', t: '아기 키위', say: '어서 와, 여기는 바닷가야' },
];
export const TRACE = Object.fromEntries(TRACES.map(p => [p.id, p]));
export const NEED = 0.72;   // 선의 이만큼을 따라 그리면 색이 들어온다
export const NEAR = 0.07;   // 그림 크기의 이만큼 벗어나도 따라 그린 것으로 친다 (손가락 굵기)
const LETTERS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

// 밑그림의 모양: ratio = 가로 / 세로, pts = 선이 지나는 점 [0..1, 0..1]
export function shapeOf(id) {
  const [ratio, s] = TRACE_POINTS[id], pts = [];
  for (let i = 0; i < s.length; i += 2) pts.push([LETTERS.indexOf(s[i]) / 61, LETTERS.indexOf(s[i + 1]) / 61]);
  return { ratio, pts };
}
// 모래 가운데에 놓을 자리. top, bottom = 가로 자리마다 모래가 시작하고 끝나는 높이. 숲과 물가가 구불거려도 그림이 걸치는 폭 안에서만 본다
export function place(ratio, { W, top, bottom }) {
  let w = W * 0.78, y0 = 0, y1 = 0;
  for (; w > 40; w *= 0.96) {
    const xs = [-0.5, -0.25, 0, 0.25, 0.5].map(f => W / 2 + f * w);
    y0 = Math.max(...xs.map(top)); y1 = Math.min(...xs.map(bottom));
    if ((y1 - y0) * 0.9 >= w / ratio) break;
  }
  const h = w / ratio;
  return { x: W / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}
// 그리던 중에 화면 크기가 바뀌면 그은 선(draw.js Sketch.again)과 같은 배율로 옮긴다
export function moved(p, { W, top, bottom }) {
  const k = Math.min(W / p.W, (bottom - top) / Math.max(1, p.bottom - p.top));
  return { x: W / 2 + (p.x - p.W / 2) * k, y: (top + bottom) / 2 + (p.y - (p.top + p.bottom) / 2) * k, w: p.w * k, h: p.h * k };
}
// 밑그림 선 가운데 따라 그린 몫 0..1. lines = 그은 선들의 화면 좌표
export function traced(pts, box, lines) {
  const near = Math.max(box.w, box.h) * NEAR, n2 = near * near, all = lines.flat();
  if (!pts.length || !all.length) return 0;
  return pts.filter(([a, b]) => { const x = box.x + a * box.w, y = box.y + b * box.h; return all.some(q => (q[0] - x) ** 2 + (q[1] - y) ** 2 < n2); }).length / pts.length;
}

export class Tracing {
  constructor(load, save) { this.save = save; this.disk = keep(load, 'traces', s => this.read(s)); }
  read(s) { this.id = TRACE[s.id] ? s.id : null; this.done = Array.isArray(s.done) ? [...new Set(s.done.filter(id => TRACE[id]))] : []; }
  store() { this.save('traces', JSON.stringify({ id: this.id, done: this.done })); this.disk.mark(); }
  pick(id) { this.disk.sync(); this.id = TRACE[id] ? id : null; this.store(); }
  // 다 그렸다 → 처음 다 그린 것이면 true
  finish(id = this.id) { this.disk.sync(); if (!TRACE[id] || this.done.includes(id)) return false; this.done.push(id); this.store(); return true; }
  // 다음 밑그림: 뒤에 있는 것부터 아직 안 그린 것, 다 그렸으면 그냥 다음 것
  next() {
    this.disk.sync();
    const i = TRACES.findIndex(p => p.id === this.id), round = [...TRACES.slice(i + 1), ...TRACES.slice(0, i + 1)];
    this.pick((round.find(p => !this.done.includes(p.id)) || round[0]).id);
  }
}
