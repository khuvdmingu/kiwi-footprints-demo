// guest-acts.js — v28.22 손님 20종 동작 (재고: 모션 작업장 videos/guest-<id>.mp4, Kling 3.0 · 시작·끝 = 손님 격자 칸, 2026-10-22)
//  tools/make-guest-act.sh 가 만든 assets/guest-act-<id>.webp — 가로 한 줄, 칸 256×240(편지 카드 그림 자리 128×120 의 2배), 10fps.
//  손님은 화면을 걷지 않고 발자국·편지로만 다녀가서, 움직이는 그림은 편지 카드에서만 보인다.
//  n = 칸 수 (마지막 칸 = 첫 칸, 크로스페이드로 이음새 없음)
export const GUEST_ACTS = {
  gull: { n: 41, fps: 10 },       // 고개 갸웃 · 부리 벌려 울기 · 날개 한 번
  crab: { n: 44, fps: 10 },       // 집게 흔들기 · 눈 까딱
  weka: { n: 50, fps: 10 },       // SOLO=1 — 발밑 점 지움
  hedgehog: { n: 13, fps: 10 },   // 움직임이 작아 짧다 (SOLO=1 — 발밑 부스러기 지움)
  duck: { n: 41, fps: 10 },
  fox: { n: 41, fps: 10 },
  rabbit: { n: 45, fps: 10 },
  deer: { n: 46, fps: 10 },
  sparrow: { n: 40, fps: 10 },
  cat: { n: 32, fps: 10 },
  squirrel: { n: 32, fps: 10 },
  whiteeye: { n: 43, fps: 10 },
  frog: { n: 46, fps: 10, last: 34 },   // v30.24 37칸부터 영상이 끊겨 눈·크기가 바뀌고(커졌다 돌아옴) 끝 크로스페이드에 앞다리가 겹쳐 보여 뺌 — 34칸 ≈ 첫 칸(겹침 0.99)
  egret: { n: 46, fps: 10 },
  fennec: { n: 31, fps: 10 },
  hoopoe: { n: 42, fps: 10 },
  gecko: { n: 17, fps: 10 },   // 2026-11-22 새 영상(Kling 3.0 std, 시작·끝 = 머리를 되살린 정지 그림 assets/guest-gecko.webp) — 눈 깜빡·머리 까딱.
  //  예전 영상은 머리를 옆으로 돌리며 원래 자리에 머리 덩어리가 남아(두 갈래 머리) 껐었다. 새 영상도 뒤쪽은 꼬리·앞발 색이 변해 앞 17칸만(tools/make-guest-act.py RANGE=14-30)
  gerbil: { n: 45, fps: 10 },
  camel: { n: 34, fps: 10 },
  raccoon: { n: 44, fps: 10 },
  octopus: { n: 45, fps: 10 },
  albatross: { n: 37, fps: 10 },
  cormorant: { n: 44, fps: 10 },
  kereru: { n: 31, fps: 10 },
  takahe: { n: 41, fps: 10 },
  badger: { n: 40, fps: 10 },
  mole: { n: 36, fps: 10 },
  mandarin: { n: 39, fps: 10 },
  woodpecker: { n: 39, fps: 10 },
  magpie: { n: 44, fps: 10 },
  pheasant: { n: 31, fps: 10 },
  boarlet: { n: 44, fps: 10 },
  ibis: { n: 41, fps: 10 },
  ostrich: { n: 42, fps: 10 },
  gazelle: { n: 38, fps: 10 },
  conch: { n: 38, fps: 10 },
  mushroom: { n: 37, fps: 10 },
  star: { n: 28, fps: 10 },
  // 2026-12-06 새 손님·환경 손님 첫 동작 (힉스필드 12/2)
  penguin: { n: 39, fps: 10 },
  seaotter: { n: 38, fps: 10 },
  seal: { n: 38, fps: 10 },
  seaturtle: { n: 42, fps: 10 },
  hermit: { n: 41, fps: 10 },
  sandpiper: { n: 41, fps: 10 },
  pelican: { n: 39, fps: 10 },
  puffin: { n: 36, fps: 10 },
  oystercatcher: { n: 39, fps: 10 },
  tui: { n: 39, fps: 10 },
  kea: { n: 29, fps: 10 },
  fantail: { n: 43, fps: 10 },
  pukeko: { n: 18, fps: 10 },
  ruru: { n: 28, fps: 10 },
  tuatara: { n: 43, fps: 10 },
  snowyowl: { n: 35, fps: 10 },
  ptarmigan: { n: 25, fps: 10 },
  ermine: { n: 36, fps: 10 },
  reindeer: { n: 30, fps: 10 },
  snowmonkey: { n: 29, fps: 10 },
  crane: { n: 44, fps: 10 },
  swan: { n: 35, fps: 10 },
  marten: { n: 31, fps: 10 },
  pondturtle: { n: 41, fps: 10 },
  riverotter: { n: 42, fps: 10 },
  kingfisher: { n: 43, fps: 10 },
  swallow: { n: 44, fps: 10 },
  wagtail: { n: 44, fps: 10 },
  waterdeer: { n: 35, fps: 10 },
  chipmunk: { n: 43, fps: 10 },
  meerkat: { n: 39, fps: 10 },
  tortoise: { n: 47, fps: 10 },
  sandcat: { n: 36, fps: 10 },
  wind: { n: 47, fps: 10 },
  maple: { n: 45, fps: 10 },
  ginkgo: { n: 42, fps: 10 },
  petals: { n: 43, fps: 10 },
  wave: { n: 41, fps: 10 },
  raincloud: { n: 44, fps: 10 },
  moon: { n: 50, fps: 10 },
  snow: { n: 41, fps: 10 },
  dandelion: { n: 46, fps: 10 },
};
export const GUEST_ACT_REST = 2000;   // ms: 한 번 움직인 뒤 가만히 있는 시간

// 정지 그림과 동작 첫 칸의 불투명 영역을 같은 편지 칸(256×240)에서 맞춘 값.
// 몸 크기는 한 배율로, 팔다리가 움직일 여백을 남겨 카드 바깥으로 잘리지 않게 한다.
const PLACEMENT = {
  gull: [0.837, 41.03, 22.76],
  crab: [0.602, 60.20, 61.10],
  weka: [0.968, 11.06, 18.29],
  hedgehog: [0.742, 7.58, 63.65],
  duck: [0.900, 27.98, 10.49],
  fox: [1.013, -20.29, -2.05],
  rabbit: [1.013, 11.51, -2.05],
  deer: [1.013, -27.38, -2.05],
  sparrow: [0.812, 36.79, 3.52],
  cat: [0.896, -1.50, 11.63],
  squirrel: [1.011, -2.04, -10.13],
  whiteeye: [0.778, 33.61, 32.78],
  frog: [0.746, 49.62, 28.73],
  egret: [0.895, 28.95, 23.63],
  fennec: [0.990, -6.91, 2.15],
  hoopoe: [0.879, 26.05, 4.55],
  gecko: [1.051, -15.34, 19.88],   // 2026-11-22 새 동작 그림에 맞춰 다시 잼
  gerbil: [0.843, 22.12, 19.66],
  camel: [0.880, 26.88, 8.92],
  raccoon: [0.871, 27.57, 5.09],
  octopus: [0.987, 4.57, 2.49],
  albatross: [0.859, 12.17, -3.5],
  cormorant: [0.857, 7.07, 9.57],
  kereru: [0.862, 7.32, 17.51],
  takahe: [0.794, 30.41, 39.24],
  badger: [1.032, -0.56, -2.0],
  mole: [0.931, -8.6, 21.28],
  mandarin: [0.989, -9.15, -6.67],
  woodpecker: [0.819, 23.54, 19.72],
  magpie: [0.837, 14.02, 24.54],
  pheasant: [0.912, -7.76, -2.04],
  boarlet: [0.838, 11.75, 24.82],
  ibis: [0.967, 20.95, -4.5],
  ostrich: [0.853, 31.31, 10.59],
  gazelle: [0.926, 1.92, -4.63],
  conch: [0.767, 40.75, 7.23],
  mushroom: [0.698, 30.34, 16.32],
  star: [0.88, 11.95, -17.37],
  penguin: [0.736, 57.12, 47.32],
  seaotter: [0.784, 20.19, 36.86],
  seal: [0.932, 5.29, 27.22],
  seaturtle: [0.84, 21.72, 46.94],
  hermit: [0.688, 48.27, 44.93],
  sandpiper: [0.906, 20.89, 12.48],
  pelican: [0.956, 7.38, -1.21],
  puffin: [0.767, 34.42, 25.93],
  oystercatcher: [0.866, 29.82, 15.55],
  tui: [0.945, 21.39, 18.86],
  kea: [0.827, 33.21, 31.21],
  fantail: [0.824, 14.06, 28.65],
  pukeko: [0.809, 18.04, 40.15],
  ruru: [0.784, 35.1, 30.08],
  tuatara: [0.943, -5.42, 33.89],
  snowyowl: [0.733, 47.71, 44.07],
  ptarmigan: [0.884, 16.23, 5.38],
  ermine: [0.754, 30.65, 40.98],
  reindeer: [0.902, 14.71, 10.05],
  snowmonkey: [0.822, 37.38, 32.07],
  crane: [0.935, 18.36, 13.26],
  swan: [0.832, 3.35, 30.67],
  marten: [0.844, 21.17, 31.09],
  pondturtle: [0.812, 36.03, 36.5],
  riverotter: [1.138, -4.05, -7.85],
  kingfisher: [0.825, 37.97, 30.6],
  swallow: [0.801, 14.55, 37.96],
  wagtail: [0.881, -0.49, 27.29],
  waterdeer: [0.909, 36.82, 1.36],
  chipmunk: [0.739, 39.07, 35.83],
  meerkat: [0.89, -0.35, -0.14],
  tortoise: [0.894, 13.21, 21.43],
  sandcat: [0.866, 36.13, 7.53],
  wind: [0.8, 49.4, 8.8],
  maple: [0.69, 45.22, 43.24],
  ginkgo: [0.812, 24.07, 30.76],
  petals: [0.676, 19.31, 49.18],
  wave: [0.8, 50.5, 16.4],
  raincloud: [0.805, 35.76, 15.09],
  moon: [0.634, 41.9, 34.47],
  snow: [0.709, 13.76, 22.95],
  dandelion: [0.655, 71.81, 20.8],
};

// 2026-12-06 손님 둘째 동작 18 (힉스필드 12/2 묶음, kiwi-assets/acts-2026-12-02/guest-act2 — 고슴도치·청둥오리는 다시 뽑은 b)
//  assets/guest-act2-<id>.webp — 첫 동작과 같은 칸(256×240)·10fps·16칸 격자. 편지 카드를 열 때마다 첫 동작과 반씩 번갈아 고른다.
//  자리 맞춤 값은 첫 동작의 값에서 두 첫 칸의 불투명 영역(가로 가운데 · 발 끝)을 맞춰 옮긴 것
export const GUEST_ACTS2 = {
  crab: { n: 46, fps: 10 },
  weka: { n: 35, fps: 10 },
  hedgehog: { n: 37, fps: 10 },
  duck: { n: 15, fps: 10 },
  deer: { n: 42, fps: 10 },
  squirrel: { n: 40, fps: 10 },
  whiteeye: { n: 17, fps: 10 },
  frog: { n: 37, fps: 10 },
  egret: { n: 39, fps: 10 },
  fennec: { n: 21, fps: 10 },
  hoopoe: { n: 34, fps: 10 },
  gecko: { n: 32, fps: 10 },
  camel: { n: 39, fps: 10 },
  raccoon: { n: 19, fps: 10 },
  gerbil: { n: 19, fps: 10 },
  gull: { n: 43, fps: 10 },
  fox: { n: 25, fps: 10 },
  cat: { n: 18, fps: 10 },
};
const PLACEMENT2 = {
  crab: [0.549, 64.15, 75.42],
  weka: [0.933, 5.84, 14.26],
  hedgehog: [0.738, 17.01, 63.82],
  duck: [0.833, 36.5, 18.99],
  deer: [0.99, -18.74, 3.36],
  squirrel: [0.789, 59.5, 34.23],
  whiteeye: [0.849, 34.42, 28.61],
  frog: [0.687, 55.71, 51.09],
  egret: [0.891, 8.41, 24.54],
  fennec: [0.932, 35.13, 4.94],
  hoopoe: [0.815, 35.55, 18.87],
  gecko: [0.904, 22.98, 11.58],
  camel: [0.902, 24.56, 5.89],
  raccoon: [0.962, -15.99, -3.73],
  gerbil: [0.867, 32.68, 18.39],
  gull: [0.732, 41.24, 33.22],
  fox: [1.009, 9.64, -2.02],
  cat: [0.784, 51.09, 12.19],
};

// 움직임 줄이기에서는 정지 그림을 유지한다.
// v30.24 정지 그림(격자 칸)과 동작 첫 칸은 자리·크기가 조금씩 달라(동작이 카드 밖으로 잘리지 않게 줄여 둠) 동작 그림이
//  읽히는 순간 손님이 툭 옮겨 보였다(고슴도치·토끼·사슴·다람쥐·사막여우 등) → 동작 그림이 준비될 때까지 정지 그림을 감췄다가
//  동작을 살며시 띄운다. 못 읽거나 오래 걸리면(GUEST_ACT_WAIT) 정지 그림을 그대로 보여 준다.
export const GUEST_ACT_WAIT = 1200;   // ms

// 묶음 그림 칸 배치 (2026-11-29): 가로 한 줄(칸 수 × 256px)이면 20종 중 15종이 8192px 를 넘어, 그림 크기 한계가 작은 폰에서
//  동작 그림이 그려지지 않고(정지 그림은 지운 뒤라) 편지 카드에 손님이 안 보였다 → 한 줄에 16칸씩 여러 줄(가로 4096px 이하).
//  그림은 tools/regrid-guest-acts.py 로 다시 배치했다. 새로 만들 때도 tools/make-guest-act.py 가 이 배치로 저장한다
export const ACT_COLS = 16;
export const actGrid = n => { const cols = Math.min(ACT_COLS, n); return { cols, rows: Math.ceil(n / cols) }; };
export const actPos = (i, cols, rows) => (cols > 1 ? (i % cols) * 100 / (cols - 1) : 0) + '% ' + (rows > 1 ? Math.floor(i / cols) * 100 / (rows - 1) : 0) + '%';
// 한 바퀴: first → last (왕복이면 다시 first 로) 를 한 칸씩 끊어 넘긴 뒤 GUEST_ACT_REST 동안 가만히
const actSeq = a => { const first = a.first ?? 0, last = a.last ?? a.n - 1, s = []; for (let i = first; i <= last; i++) s.push(i); if (a.first != null) for (let i = last - 1; i >= first; i--) s.push(i); return s; };
export const actDuration = a => (actSeq(a).length - 1) / a.fps * 1000 + GUEST_ACT_REST;
export function actFrames(a, cols, rows) {
  const seq = actSeq(a), total = actDuration(a), step = 1000 / a.fps;
  const frames = seq.map((i, k) => ({ backgroundPosition: actPos(i, cols, rows), offset: Math.min(1, k * step / total), easing: 'step-end' }));
  frames.push({ backgroundPosition: actPos(seq[seq.length - 1], cols, rows), offset: 1 });
  return frames;
}
export function animateGuest(el, id, base = 'assets/') {
  const two = GUEST_ACTS2[id] && !(GUEST_ACTS[id] && GUEST_ACTS[id].off) && Math.random() < 0.5;
  const a = two ? GUEST_ACTS2[id] : GUEST_ACTS[id];
  if (!a || a.off || typeof Image === 'undefined' || !el.animate) return;
  if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const src = base + (two ? 'guest-act2-' : 'guest-act-') + id + '.webp?v=v30.51.0-7b7f531';
  const im = new Image();
  let shown = false;
  const showStill = () => { if (!shown) { shown = true; el.style.opacity = ''; } };
  el.style.opacity = '0';
  const wait = setTimeout(showStill, GUEST_ACT_WAIT);
  im.onerror = () => { clearTimeout(wait); showStill(); };
  im.onload = () => {
    clearTimeout(wait);
    if (!el.isConnected || el.classList.contains('gact') || shown) { showStill(); return; }   // 늦게 왔으면 정지 그림에서 다시 튀지 않게 그대로 둔다
    shown = true; el.style.opacity = '';
    const [scale, x, y] = (two ? PLACEMENT2 : PLACEMENT)[id];
    const { cols, rows } = actGrid(a.n);
    const layer = document.createElement('span');
    Object.assign(layer.style, {
      position: 'absolute', inset: 0, pointerEvents: 'none',
      backgroundImage: "url('" + src + "')", backgroundSize: cols * 100 + '% ' + rows * 100 + '%', backgroundRepeat: 'no-repeat',
      backgroundPosition: actPos(a.first ?? 0, cols, rows),
      transformOrigin: '0 0', transform: 'translate(' + x / 256 * 100 + '%, ' + y / 240 * 100 + '%) scale(' + scale + ')',
    });
    el.classList.add('gact');
    Object.assign(el.style, { position: 'relative', overflow: 'hidden', backgroundImage: 'none' });
    el.append(layer);
    layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    layer.animate(actFrames(a, cols, rows), { duration: actDuration(a), iterations: Infinity });
  };
  im.src = src;
}
