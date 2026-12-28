// plate.js — v8: 그림 판(사용자 그림을 Higgsfield 로 다시 그린 배경)을 읽고, 그 위의 "사실"을 뽑는다
//
//  판 세 장이 한 벌 (assets/, 같은 구도·같은 크기). 가로 화면은 plate*, 세로 화면(휴대폰)은 tall*:
//   plate.webp     — 키위·글씨·갈매기를 지운 해변 (숲·모래·바위·바다 전부 그려져 있다)
//   plate-dry.webp — 같은 해변에서 바닷물만 뺀 것 (물이 빠졌을 때 드러나는 젖은 모래 바닥)
//   plate-sea.webp — 같은 해변에서 물속·물가 바위만 지운 것 → 파도가 움직여도 바위는 제자리 (rock 가림막)
//  화면에는 "cover" 로 깐다 (빈틈 없이 채우고 넘치는 쪽을 가운데 기준으로 자른다).
//  그림을 픽셀 단위로 훑어 다음을 만든다 — 코드가 그림과 어긋나지 않게 하는 장치:
//   · shore(x)  그려진 해안선 (모래 → 거품·물이 시작되는 줄). 바다를 움직일 기준선
//   · forest(x) 숲 가장자리 (위에서 내려오다 처음 모래가 나오는 줄). 키위가 들고 나는 곳
//   · canopy    숲 잎만 오려 낸 그림 → 키위 위에 한 번 더 깔면 키위가 덤불 뒤로 숨는다
//   · shadeAt   모래 위 잎 그림자 농도 → 그늘을 지나는 키위를 어둡게

import { loadFacts } from './plate-facts.js?v=v30.56.0-99fcbd8';

const SET_RETRY_MS = 30000;   // 못 읽은 시간대 그림을 다시 읽기까지 (2026-10-19)
const AW = 800;   // 분석용 축소 폭 (픽셀 판정은 이 해상도에서)
const SHADE_N = 80;   // 그늘 단계 (키위를 어둡게 하는 필터가 0.01 단위라 그 반)

// 화면에 한숨 돌릴 틈을 준다 (2026-12-24): 장소를 바꿀 때 그림 분석과 올리기가 한 프레임에 몰려 0.65~0.8초 멈췄다.
//  setTimeout 은 숨은 창에서 1초씩 늦어지므로 메시지로 넘긴다
export const breathe = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });

export const nextFrame = () => new Promise(ok => { const t = setTimeout(ok, 60); requestAnimationFrame(() => { clearTimeout(t); ok(); }); });   // 숨은 창에서는 프레임이 오지 않는다

// 큰 그림을 다른 스레드에서 풀어 비트맵으로 (2026-12-24): <img> 를 그대로 GPU 에 올리거나 캔버스에 그리면 그 자리에서 푸느라
//  3200px 한 장에 60~80ms 멈춘다. 파일(Blob)로 주면 정말 다른 스레드에서 풀고 올리기는 12ms 다 — <img> 를 주면 이 스레드에서 풀어 소용이 없다.
//  o: createImageBitmap 옵션 더하기 (three 는 뒤집힌 그림이 필요하다). 못 푸는 브라우저에서는 null — 그때는 예전처럼 <img> 를 쓴다
export async function unpackImage(im, o = {}) {
  try { return await createImageBitmap(await (await fetch(im.src)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o }); }
  catch (e) { return null; }
}
export async function unpackImages(ims) {
  const made = new Map();
  await Promise.all([...new Set(ims)].map(async im => { const b = await unpackImage(im); if (b) made.set(im, b); }));
  return { of: im => made.get(im), close() { for (const b of made.values()) b.close(); made.clear(); } };
}

export async function loadPlate(base = 'assets/', name = 'plate', opts = {}) {
  const load = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => rej(new Error('그림을 못 읽었다: ' + src)); im.src = base + src; });
  // 물 없는 장소(opts.rest — 젠 가든 v18): 물 뺀 판·바위 지운 판이 없다 → 같은 판 한 장을 세 자리에 쓴다
  //  바위 가림막도 같이 부른다 (2026-12-27: 예전엔 세 장이 다 온 뒤에 불러 한 번 더 기다렸다)
  const rockP = opts.rockArt && !opts.rest ? load(name + '-rock.webp?v=v30.56.0-99fcbd8').catch(() => null) : null;
  const known = opts.facts && loadFacts(base, name);   // 미리 재어 둔 값 (plate-facts.js). 없으면 null → 그 자리에서 잰다
  const [img, dry, sea] = opts.rest ? await load(name + '.webp?v=v30.56.0-99fcbd8').then(im => [im, im, im]) : await Promise.all([load(name + '.webp?v=v30.56.0-99fcbd8'), load(name + '-dry.webp?v=v30.56.0-99fcbd8'), load(name + '-sea.webp?v=v30.56.0-99fcbd8')]);
  // 미리 만든 바위 가림막(<판>-rock.webp, tools/rock-masks.mjs 2026-11-01) — 없거나 못 읽으면 예전 짐작만
  const rock = await rockP;
  const p = new Plate(img, dry, sea, opts, rock, true, await known);
  p.name = name; p.base = base;
  const bits = opts.bits && p.unpack();   // 곧 GPU 에 올릴 쪽(main.js)만 — 분석하는 동안 다른 스레드에서 푼다
  while (!p.work.next().done) await breathe();   // 분석을 토막 내어, 그사이 화면이 계속 움직이게
  p.work = null; await bits;
  return p;
}

// 바위 가림막 다듬기의 상자 흐림 (가로 → 세로, 반지름 r, yS 줄부터). soft 를 그 자리에서 바꾼다. tmp·colAcc 는 작업 버퍼.
//  (2026-11-22) 예전 식과 덧셈 순서·나눗셈이 같아 결과가 비트까지 같다(test/perf-1122.test.mjs ①). 바꾼 것은 두 가지뿐:
//   ① 가장자리 자르기를 Math.min/max 대신 비교로 ② 세로 흐림을 열마다 아래로 내려가던 것을 줄마다 옆으로 (기억 장치를 순서대로 읽게)
//   — 세로 흐림은 칸마다 합(colAcc[x])을 따로 들고 가므로 한 열 안의 계산 순서는 예전과 같다.
export function boxBlur(soft, tmp, mw, mh, yS, r, colAcc = new Float64Array(mw)) {
  const n = 2 * r + 1;
  for (let y = yS; y < mh; y++) {
    let acc = 0; const o = y * mw;
    for (let x = -r; x <= r; x++) acc += soft[o + (x < mw - 1 ? (x > 0 ? x : 0) : mw - 1)];
    for (let x = 0; x < mw; x++) { tmp[o + x] = acc / n; const xa = x + r + 1, xb = x - r; acc += soft[o + (xa < mw - 1 ? xa : mw - 1)] - soft[o + (xb > 0 ? xb : 0)]; }
  }
  colAcc.fill(0);
  for (let y = yS - r; y <= yS + r; y++) { const o = (y < mh - 1 ? (y > 0 ? y : 0) : mh - 1) * mw; for (let x = 0; x < mw; x++) colAcc[x] += tmp[o + x]; }
  for (let y = yS; y < mh; y++) {
    const o = y * mw, ya = y + r + 1, yb = y - r, oa = (ya < mh - 1 ? ya : mh - 1) * mw, ob = (yb > 0 ? yb : 0) * mw;
    for (let x = 0; x < mw; x++) { soft[o + x] = colAcc[x] / n; colAcc[x] += tmp[oa + x] - tmp[ob + x]; }
  }
}

export class Plate {
  // later: 분석(work)을 부르는 쪽이 토막토막 돌린다 (loadPlate). 아니면 예전처럼 여기서 끝까지
  constructor(img, dry, sea, opts = {}, rockArt = null, later = false, facts = null) {
    this.img = img; this.dry = dry; this.sea = sea; this.opts = opts; this.rockArt = rockArt;
    this.pw = img.naturalWidth; this.ph = img.naturalHeight;
    // 바위 가림막 그림을 못 읽었으면 바위를 더 넓게 짐작해야 하므로 미리 잰 값을 쓰지 않는다
    const fits = facts && facts.ah === Math.round(AW * this.ph / this.pw) && facts.art === !!rockArt;
    this.work = fits ? this.given(facts) : this.analyze();
    if (!later) { while (!this.work.next().done); this.work = null; }
  }

  // GPU 에 올릴 비트맵을 미리 푼다. 올린 뒤(WaterGL.setPlate)나 쓰지 않게 되면 free 로 비운다
  async unpack() { if (!this.bits) { const b = await unpackImages([this.img, this.dry, this.sea]); if (this.bits) b?.close(); else this.bits = b; } return this; }
  free() { this.bits?.close(); this.bits = null; }
  of(im) { return this.bits?.of(im) || im; }

  // 미리 재어 둔 값으로 채운다: analyze 가 남기는 것과 같다 (tools/plate-facts.mjs 가 analyze 로 잰 것)
  *given(f) {
    this.snowGround = this.opts.ground === 'snow';
    for (const k of ['aw', 'ah', 'gw', 'gh', 'shoreP', 'shoreSeaP', 'forestP', 'leafLow', 'shade']) this[k] = f[k];
    this.leafMask = yield* this.mask(f.leaf, f.aw, f.ah, 0xff000000, 0.8);
    yield;
    if (this.opts.rest) { this.rockMask = document.createElement('canvas'); this.rockMask.width = this.rockMask.height = 1; return; }
    const land = yield* this.mask(f.rock, f.mw, f.mh, 0xffffffff, 2);
    yield;
    this.rockMask = this.rockArt ? this.withLand(this.fromArt(this.rockArt), land) : land;
  }
  // 0/1 칸으로 가림막 캔버스를 만든다. 가장자리는 blur 픽셀만큼 부드럽게 (계단과 점박이 방지)
  *mask(on, w, h, color, blur) {
    const m = document.createElement('canvas'); m.width = w; m.height = h;
    const a = on.indexOf(1), y0 = Math.floor(a / w), y1 = Math.floor(on.lastIndexOf(1) / w);
    if (a >= 0) {   // 칸이 있는 줄만 옮긴다
      const mg = m.getContext('2d'), d = mg.createImageData(w, y1 - y0 + 1), px = new Uint32Array(d.data.buffer), at = y0 * w;
      for (let i = 0; i < px.length; i++) if (on[at + i]) px[i] = color;
      mg.putImageData(d, 0, y0);
    }
    yield;
    const o = document.createElement('canvas'); o.width = w; o.height = h;
    const g = o.getContext('2d'); g.filter = `blur(${blur}px)`; g.drawImage(m, 0, 0);
    return o;
  }

  *analyze() {
    const aw = AW, ah = Math.round(AW * this.ph / this.pw);
    const c = document.createElement('canvas'); c.width = aw; c.height = ah;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(this.img, 0, 0, aw, ah);   // 비트맵으로 그리면 줄이는 방식이 달라 숲 줄이 몇백 픽셀씩 달라지는 곳이 있다 → 분석은 늘 <img> (2026-12-24)
    const px = g.getImageData(0, 0, aw, ah).data;
    yield;
    const at = (x, y) => { const i = (y * aw + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };
    // 물 뺀 판과 비교: 두 그림이 크게 다른 곳이 물이다 (모래·흙·돌·통나무는 두 그림에서 같다)
    g.drawImage(this.dry, 0, 0, aw, ah);
    const dp = g.getImageData(0, 0, aw, ah).data;
    yield;
    const dif = (x, y) => { const i = (y * aw + x) * 4; return Math.abs(px[i] - dp[i]) + Math.abs(px[i + 1] - dp[i + 1]) + Math.abs(px[i + 2] - dp[i + 2]); };
    // v28.22 재고 새 장소(opts.tone): 물 뺀 판을 Codex 가 다시 그려 바닥 색까지 조금 바뀐 판이 있다(피오르 세로는 흰 자갈이 잿빛으로).
    //  바닥 띠(높이 25~42%)의 차이 중앙값을 바탕으로 빼고 보고, 어두운 늪·흙탕 물(차이가 작다)도 잡게 문턱을 낮춘다
    let wetT = 60;
    if (this.opts.tone) { const d = []; for (let y = Math.round(ah * 0.25); y < ah * 0.42; y += 3) for (let x = 0; x < aw; x += 3) d.push(dif(x, y)); d.sort((p, q) => p - q); wetT = Math.max(32, d[d.length >> 1] + 28); this.wetT = wetT; }
    const wet = (x, y) => dif(x, y) > wetT;
    const runWet = (x, y0, n) => { for (let k = 0; k < n; k++) if (y0 + k >= ah || !wet(x, y0 + k)) return false; return true; };
    const leaf = ([r, gg, b]) => (gg >= r * 0.93 && b < gg * 0.9) || r + gg + b < 210;
    const sand = ([r, gg, b]) => r > 170 && r >= gg && gg >= b && r - b > 26 && !(gg >= r * 0.93);   // 바닷가 모래 · 창백한 강가 흙 둘 다
    // 눈(opts.ground 'snow'): 밝고 색이 옅다 — 볕 받은 따뜻한 흰색도, 푸른 그늘도 (짙은 침엽수는 어두워서 빠진다)
    const snowy = ([r, gg, b]) => { const mx = Math.max(r, gg, b); return r + gg + b > 480 && mx - Math.min(r, gg, b) < mx * 0.3; };
    // 자갈(opts.ground 'gravel', 젠 가든): 밝은 회백색 — 채도가 낮다 (초록 이끼·붉은 단풍은 빠진다)
    const gravel = ([r, gg, b]) => { const mx = Math.max(r, gg, b); return mx > 135 && mx - Math.min(r, gg, b) < mx * 0.2; };
    this.snowGround = this.opts.ground === 'snow';
    const run = (x, y0, test, n) => { for (let k = 0; k < n; k++) if (y0 + k >= ah || !test(at(x, y0 + k))) return false; return true; };

    // 잡음을 걸러 내는 이동 중앙값 · 이동 평균
    const box = (a, r) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { let t = 0, n = 0; for (let k = -r; k <= r; k++) { const j = i + k; if (j >= 0 && j < a.length) { t += a[j]; n++; } } o[i] = t / n; } return o; };
    this.box = box;
    const median = (a, r) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const w = []; for (let k = -r; k <= r; k++) w.push(a[Math.min(a.length - 1, Math.max(0, i + k))]); w.sort((p, q) => p - q); o[i] = w[r]; } return o; };
    const shore = new Float32Array(aw), forest = new Float32Array(aw);
    const RUN = Math.round(aw * 0.015), R2 = Math.round(RUN * 0.8);   // 연속 판정 길이 (폭 기준)
    // ① 물가선: 맵이 정한 높이(shoreFrom) 아래에서 물 뺀 판과 크게 다른 곳이 처음 이어지는 줄
    const from = Math.round(ah * (this.opts.shoreFrom ?? 0.4));
    // 물 없는 장소: 지우개(갈퀴)가 쉬는 줄을 판 높이 비율로 정해 둔다 — 그 아래(바위 섬)에는 글씨를 쓰지 않는다
    if (this.opts.rest) shore.fill(ah * this.opts.rest);
    // 물이 흙탕이라 물 뺀 판과 거의 같은 재고 판(낙우송 늪·사바나 세로): 그림에서 잰 물가 높이로 둔다 (v28.22)
    else if (this.opts.shoreFix) shore.fill(ah * this.opts.shoreFix);
    else for (let x = 0; x < aw; x++) {
      let s = ah * 0.62;
      for (let y = from; y < ah - RUN; y++) if (runWet(x, y, RUN)) { s = y; break; }
      shore[x] = s;
    }
    // 전체 중앙값에서 화면 높이의 10% 넘게 벗어난 칸(가장자리 바위·통나무를 물로 읽은 곳)은 버리고 가까운 정상 칸으로 메운다
    //  v30.28 굽은 물가(opts.curve: 오목한 만·볼록한 곶)는 가운데와 양 끝 차이가 화면의 25% 쯤이라 이 메우기를 하지 않는다 (좁은 V자 골 지우기는 그대로)
    const M = [...shore].sort((p, q) => p - q)[aw >> 1], okS = shore.map(v => this.opts.curve || Math.abs(v - M) <= ah * 0.1);
    for (let x = 0; x < aw; x++) if (!okS[x]) { let l = x, r = x; while (l >= 0 && !okS[l]) l--; while (r < aw && !okS[r]) r++; shore[x] = l < 0 ? (r < aw ? shore[r] : M) : r >= aw ? shore[l] : shore[l] + (shore[r] - shore[l]) * (x - l) / (r - l); }
    // 좁고 깊은 골 지우기 (v16.2.4): 물가 거품 띠 사이 틈에서 한 줄 아래 거품을 물가로 읽어 선이 V자로 뚝 떨어지던 곳.
    //  물이 그 선을 따라 V자로 파였다. 1차원 열기(아래로 튄 값 → 이웃 최솟값 → 최댓값)로, 너비 6%보다 좁은 골만 메운다.
    //  넓은 만·곶 모양은 그대로 남는다.
    const R6 = Math.round(aw * 0.03), win = (a, f) => a.map((_, x) => { let v = a[x]; for (let k = Math.max(0, x - R6); k <= Math.min(aw - 1, x + R6); k++) v = f(v, a[k]); return v; });
    const shoreO = win(win(shore, Math.min), Math.max);
    const shoreS = box(box(median(shoreO, 12), 10), 10);
    // ② 숲 줄: 물가선에서 위로 올라가며 모래·흙이 끝나는 곳 (햇살 받은 잎을 모래로 읽어도 위쪽이라 상관없다)
    // v28.22 재고 새 장소(opts.tone): 바닥 색이 제각각(검은 모래·붉은 흙·진흙·회색 자갈…)이라 색 규칙 대신
    //  물가선 바로 위 띠(8~14%)의 중앙값을 그 장소 바닥 색으로 삼고, 그 색에 가까우면 바닥으로 본다
    let toneRef = null;
    if (this.opts.tone) {
      const rs = [], gs = [], bs = [];
      for (let x = 0; x < aw; x += 3) for (let y = Math.round(shoreS[x] - ah * 0.14); y < shoreS[x] - ah * 0.08; y += 3) { const c = at(x, Math.max(0, y)); rs.push(c[0]); gs.push(c[1]); bs.push(c[2]); }
      const mid = a => a.sort((p, q) => p - q)[a.length >> 1];
      toneRef = [mid(rs), mid(gs), mid(bs)];
      this.toneRef = toneRef;
    }
    //  잎(초록이 빨강·파랑보다 뚜렷이 센 색)은 바닥 색이 어두워도(검은 모래) 바닥으로 치지 않는다
    const greenish = c => c[1] > c[0] * 1.06 && c[1] > c[2] * 1.06;
    const tone = c => (Math.abs(c[0] - toneRef[0]) + Math.abs(c[1] - toneRef[1]) + Math.abs(c[2] - toneRef[2]) < 75 && !greenish(c)) || (c[0] > 205 && c[1] > 200 && c[2] > 185);
    for (let x = 0; x < aw; x++) {
      let f = 0, cnt = 0;
      // 물가의 거품·젖은 띠를 건너뛰고(물가선 위 6% 부터), 흰 거품은 모래 쪽으로 친다
      const ground = toneRef ? tone : this.snowGround ? snowy : this.opts.ground === 'gravel' ? gravel : c => sand(c) || (c[0] > 205 && c[1] > 200 && c[2] > 185);
      for (let y = Math.round(shoreS[x] - ah * 0.06); y >= 0; y--) { if (!ground(at(x, y))) { if (++cnt >= R2) { f = y + cnt; break; } } else cnt = 0; }
      forest[x] = Math.min(f, shoreS[x] - ah * 0.2);   // 글씨 쓸 바닥은 적어도 화면 높이의 20%
    }
    // 재고 새 장소: 잎 그늘·바위에서 숲 줄이 아래로 좁게 뾰족하게 꺼지는 곳을 편다 (폭 6%보다 좁은 봉우리만, 물가선 골 지우기와 같은 열기)
    if (this.opts.tone) { const fo = win(win(forest, Math.min), Math.max); for (let x = 0; x < aw; x++) forest[x] = fo[x]; }
    // 판 좌표(픽셀)로 저장
    const k = this.pw / aw;
    this.shoreP = shoreS.map(v => v * k - 2 * k);
    this.forestP = median(forest, 5).map(v => v * k);
    this._dp = dp;
    yield;

    // 잎 가림막: 숲 줄 근처까지의 잎 픽셀만 남긴 알파 (판 위쪽 절반에서만)
    const leaves = new Uint8Array(aw * ah);
    const low = this.leafLow = new Float32Array(aw);   // 칸마다 잎이 끝나는 줄 (판 픽셀) — 숲 가장자리에 세우는 것이 잎에 묻히지 않게 (clearOfLeaves)
    for (let y = 0; y < ah * 0.45; y++) for (let x = 0; x < aw; x++) {
      const i = y * aw + x;
      if (!(y < forest[x] + RUN * 0.6 && leaf(at(x, y)))) continue;
      leaves[i] = 1;
      if (y && leaves[i - aw]) low[x] = y * k;   // 두 줄 이어진 잎만 (점 하나는 넘긴다)
    }
    yield;
    this.leafMask = yield* this.mask(leaves, aw, ah, 0xff000000, 0.8);
    if (this.opts.raw) this.raw = { leaf: leaves, rock: new Uint8Array(0), mw: 0, mh: 0 };   // 파일로 남길 때만 (tools/plate-facts.mjs)
    yield;

    // 모래 밝기 기준 (그늘 판정용): 숲 줄과 해안선 사이 밝기의 상위 10%
    const lums = [];
    const lum = new Float32Array(aw * ah);
    for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const [r, gg, b] = at(x, y); const L = 0.3 * r + 0.59 * gg + 0.11 * b; lum[y * aw + x] = L; if (y > forest[x] + RUN && y < shore[x] - RUN && x % 3 === 0 && y % 3 === 0) lums.push(L); }
    yield;
    lums.sort((p, q) => p - q);
    this.aw = aw; this.ah = ah;
    this.shadeMap(lum, lums[Math.floor(lums.length * 0.9)] || 220);
    yield;
    // 바위 지운 판은 다시 그린 그림이라 물가선이 몇 픽셀 다를 수 있다 → 그 판의 물가선도 따로 읽어 바다를 맞춰 끌어올린다
    this.shoreSeaP = this.opts.rest ? this.shoreP : this.shoreOf(this.sea, median, k);
    this._dp = null;
    yield;
    if (this.opts.rest) { this.rockMask = document.createElement('canvas'); this.rockMask.width = this.rockMask.height = 1; return; }   // 물이 없으면 바위 가림막도 없다
    // 미리 만든 가림막이 있으면 그것만 쓴다 (2026-11-02): 예전 색 짐작을 더하면 바위 둘레 물결·그늘 조각이 그대로 고정돼
    //  물속 웅덩이·잔상처럼 보였다. 미리 만든 것은 칸마다 진하기가 있어 그 자리는 움직이는 물이 비친다. 없으면 예전 짐작
    //  다만 모래 위 바위는 미리 만든 것이 못 찾는다(바위 지운 판에도 그대로 있어 차이가 없다) → 예전 짐작의 「모래 위 바위」만 더한다.
    //  안 더하면 큰 파도가 모래를 덮을 때 모래 위 바위가 통째로 물에 잠겨 사라진다 (2026-11-02 예전 판과 비교)
    const ff = Math.round(forest.reduce((a, b) => a + b, 0) / aw / ah * 100) / 100;
    const land = yield* this.rockWork(ff, !!this.rockArt);
    this.rockMask = this.rockArt ? this.withLand(this.fromArt(this.rockArt), land) : land;
  }

  // 바위 지운 판의 물가선: 그 판과 물 뺀 판이 크게 다른 곳을, 원래 물가선 근처에서만 찾는다
  shoreOf(im, median, k) {
    const aw = this.aw, ah = this.ah, dp = this._dp;
    const c = document.createElement('canvas'); c.width = aw; c.height = ah;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, aw, ah);
    const px = g.getImageData(0, 0, aw, ah).data, RUN = Math.round(aw * 0.015);
    const ok = (x, y) => { for (let j = 0; j < RUN; j++) { const i = ((y + j) * aw + x) * 4; if (Math.abs(px[i] - dp[i]) + Math.abs(px[i + 1] - dp[i + 1]) + Math.abs(px[i + 2] - dp[i + 2]) <= 60) return false; } return true; };
    const out = new Float32Array(aw);
    for (let x = 0; x < aw; x++) { const s0 = this.shoreP[x] / k + 2; out[x] = s0; for (let y = Math.round(s0 - ah * 0.06); y < Math.min(ah - RUN, s0 + ah * 0.08); y++) if (ok(x, y)) { out[x] = y; break; } }
    // 두 판의 물가선 차이만 아주 부드럽게 남긴다 (판정 잡음이 바다를 세로로 찢지 않게)
    const m = median(out, 6).map(v => v * k - 2 * k);
    const diff = this.box(m.map((v, i) => v - this.shoreP[i]), 40);
    return this.shoreP.map((v, i) => v + diff[i]);
  }

  // 바위 가림막: 원본과 "바위 지운 판"이 크게 다르고 원본 쪽이 더 어두운 곳 = 물속·물가 바위
  //  쉬는 자리(yield)를 넣은 까닭 (2026-12-27): 그림 두 장 풀기와 훑기, 흐림이 한 덩어리라 섬에 닿을 때 가장 길게 멈췄다. 계산은 그대로다
  *rockWork(forestFrac, landOnly = false) {
    const mw = 1024, mh = Math.round(mw * this.ph / this.pw);
    const grab = im => { const c = document.createElement('canvas'); c.width = mw; c.height = mh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, mw, mh); return g.getImageData(0, 0, mw, mh).data; };
    const a = grab(this.img); yield; const b = grab(this.sea); yield;
    const y0 = Math.round(mh * (forestFrac + 0.08));
    // 모래 위 바위만 찾을 때(landOnly)는 물가선 아래가 늘 비어 있다 → 가장 낮은 물가선 + 흐림이 번지는 폭까지만 훑는다 (2026-12-24, 결과는 같다)
    const yE = landOnly ? Math.max(y0, Math.min(mh, Math.ceil(this.shoreP.reduce((a, b) => Math.max(a, b), 0) * mh / this.ph) + 16)) : mh, end = yE * mw;
    const bin = new Uint8Array(mw * mh), hue = new Uint8Array(mw * mh);
    let sandN = 0, sandHit = 0;
    // 돌 축대나 풀 둑이 있는 물가(opts.ledge = maps waveHide): 턱의 그늘은 바위가 아니다. 큰 파도 때 물 위에 어두운 얼룩으로 떠 있었다 (다랑논, 2026-12-26)
    const ledge = (this.opts.ledge || 0) * Math.min(mw, mh) / 800;
    for (let y = y0; y < yE; y++) for (let x = 0; x < mw; x++) {
      const i = (y * mw + x) * 4;
      const diff = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      const la = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2], lb = 0.3 * b[i] + 0.59 * b[i + 1] + 0.11 * b[i + 2];
      const red = a[i] - a[i + 1] > 70;   // 불가사리 같은 붉은 것은 바위가 아니다
      // 물가·물속 바위: 바위 지운 판과 크게 다르고 원본이 더 어둡다
      // 모래 위 바위: 해안선보다 위에서, 모래와 달리 파랑이 빨강만큼 있고(회보라) 어두우며 잎처럼 초록이 아니다
      const shoreY = this.shoreP[Math.min(this.shoreP.length - 1, Math.floor(x * this.shoreP.length / mw))] * mh / this.ph;
      // (눈밭은 땅 위 바위를 따로 찾지 않는다 — 푸른 눈 그늘이 회보라 바위처럼 읽혀서)
      const landRock = !this.opts.ground && y < shoreY - ledge && a[i + 2] > a[i] * 0.78 && la < 165 && a[i + 1] < a[i] * 1.05;
      // 바위 색인지: 어둡거나, 빨강과 파랑이 비슷한 회보라 (모래·거품 조각을 바위로 잘못 잡지 않게)
      const rocky = la < 120 || (Math.abs(a[i] - a[i + 2]) < 45 && la < 170);
      // 돌 통째로(opts.rockFill, 바닷가 2026-10-24): 위 판정은 돌의 어두운 쪽만 잡아 밝은 갈색 면은 물에 덮이고, 물에 잠긴 듯 그린 돌은
      //  통째로 사라졌다(v8.1 부터 — 사용자 "처음과 다르다"). 물가선 아래에서 바다 판과 다르고 물보다 어둡거나 빨강이 파랑만큼 있으면(물은 청록) 돌
      const fillRock = this.opts.rockFill && y > shoreY && diff > 60 && la < 205 && (lb - la > 12 || a[i] >= a[i + 2] * 0.85);
      // 개울 돌(opts.stones): 물보다 밝은 회색 돌도 제자리에 — 빨강·초록·파랑이 고르고 거품만큼 하얗지는 않다
      const grey = this.opts.stones && Math.abs(a[i] - a[i + 1]) < 38 && Math.abs(a[i + 1] - a[i + 2]) < 38 && la > 60 && la < 215;
      // 이끼 낀 바위(opts.moss, v17 가을 호숫가): 회녹색 윗면은 물과 밝기가 같아 "더 어둡다"로는 못 찾는다.
      //  대신 붉은 기: 바위는 빨강이 물(빨강 거의 0)보다 훨씬 크다. 거품(밝음)은 빼고 물가선 아래에서만.
      const warm = this.opts.moss && y > shoreY && a[i] - b[i] > 50 && la < 170;
      if (warm) hue[y * mw + x] = 1;
      if (y < shoreY) { sandN++; if (landRock && rocky && !red) { sandHit++; bin[y * mw + x] = 2; } }
      bin[y * mw + x] = !red && (landOnly ? rocky && landRock : ((fillRock || (rocky && ((diff > 90 && lb - la > 20) || landRock))) || (grey && diff > 70) || (warm && diff > 90))) ? bin[y * mw + x] || 1 : 0;
    }
    // 모래 띠의 1/3 넘게 「모래 위 바위」로 걸리면 바위가 아니라 그 곳의 모래색이다 → 그 짐작은 버린다 (2026-12-25)
    //  검은 모래 해변은 모래가 통째로(73%) 바위로 잡혀, 큰 파도가 와도 물이 모래를 덮지 못하고 맨모래가 드러났다. 진짜 바위는 많은 곳도 5% 안팎
    yield;
    const allSand = sandHit > sandN / 3;
    for (let j = y0 * mw; j < end; j++) if (bin[j] === 2) bin[j] = allSand ? 0 : 1;
    // 다듬기 (v16.2.3): 예전엔 네모 틀(9×9)로 깎았다 불려서 남은 조각이 전부 네모났다(물속 돌이 픽셀처럼 깨져 보임).
    //  ① 둥근 틀로 열기(흐림 + 문턱으로 깎고 불리기) — 가는 선(물결·거품 윤곽)·흩어진 점은 사라지고, 모서리는 둥글게 남는다
    //  ② 덩어리별로 거르기 — 너무 작은 조각 · 가로로 길고 얇은 띠(물가 거품 줄이 바위로 잡힌 것)는 버린다
    const yS = Math.max(0, y0 - 16);   // 그 위는 바위를 찾지 않은 숲 쪽이라 늘 0 — 건너뛴다
    const soft = new Float32Array(mw * mh), tmp = new Float32Array(mw * mh), colAcc = new Float64Array(mw);
    for (let j = yS * mw; j < end; j++) soft[j] = bin[j];
    const blur = r => boxBlur(soft, tmp, mw, yE, yS, r, colAcc);   // 상자 흐림 가로·세로 (두 번 돌리면 둥근 흐림에 가깝다)
    // 깎기: 흐린 뒤 0.75 넘는 곳만(촘촘히 바위인 곳) → 불리기: 그것을 다시 흐린 뒤 0.25 넘는 곳 = 둥근 틀로 연 것과 같다
    // 돌 통째로: 깎기 전에 먼저 닫기(불렸다 깎기) — 돌 안의 밝은 면·잔무늬 구멍을 메워 돌 하나가 한 덩어리가 되게
    if (this.opts.rockFill) {
      blur(2); blur(2); for (let j = yS * mw; j < end; j++) soft[j] = soft[j] > 0.3 ? 1 : 0;
      yield;
      blur(2); blur(2); for (let j = yS * mw; j < end; j++) soft[j] = soft[j] > 0.7 ? 1 : 0;
    }
    yield;
    blur(3); blur(3);
    for (let j = yS * mw; j < end; j++) soft[j] = soft[j] > 0.75 ? 1 : 0;
    yield;
    blur(3); blur(3);
    yield;
    const opened = new Uint8Array(mw * mh);
    for (let j = yS * mw; j < end; j++) opened[j] = soft[j] > 0.25 ? 1 : 0;
    const seen = new Uint8Array(mw * mh), stack = new Int32Array(mw * mh), comp = new Int32Array(mw * mh);
    for (let j0 = yS * mw; j0 < end; j0++) {
      if (!opened[j0] || seen[j0]) continue;
      let sp = 0, n = 0, x0 = mw, x1 = 0, yA = mh, yB = 0, nh = 0;
      stack[sp++] = j0; seen[j0] = 1;
      while (sp) {
        const j = stack[--sp]; comp[n++] = j; nh += hue[j];
        const x = j % mw, y = (j - x) / mw;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < yA) yA = y; if (y > yB) yB = y;
        if (x > 0 && opened[j - 1] && !seen[j - 1]) { seen[j - 1] = 1; stack[sp++] = j - 1; }
        if (x < mw - 1 && opened[j + 1] && !seen[j + 1]) { seen[j + 1] = 1; stack[sp++] = j + 1; }
        if (y > 0 && opened[j - mw] && !seen[j - mw]) { seen[j - mw] = 1; stack[sp++] = j - mw; }
        if (y < yE - 1 && opened[j + mw] && !seen[j + mw]) { seen[j + mw] = 1; stack[sp++] = j + mw; }
      }
      const bw = x1 - x0 + 1, bh = yB - yA + 1;
      const tiny = n < 110;                                   // 지름 약 12칸(판 기준) 보다 작은 조각
      // 가로로 길고 얇은 띠(굽어도) = 물가 거품 줄 — 평균 두께(넓이 ÷ 너비)로 잰다. 물가선 가까이면 조금 두꺼워도 거품으로 본다
      const cx = (x0 + x1) >> 1, sy = this.shoreP[Math.min(this.shoreP.length - 1, Math.floor(cx * this.shoreP.length / mw))] * mh / this.ph;
      const nearShore = Math.abs((yA + yB) / 2 - sy) < 90, thick = n / bw;
      const streak = bw > 30 && bw > bh * 2.2 && (thick < 9 || (nearShore && thick < 18));
      // 이끼 바위 장소: 붉은 기가 거의 없는 덩어리 = 깊은 물속 어두운 그림자(바다 판에선 지워짐) — 반쪽만 잡혀 초승달로 보이니 통째로 버린다
      const shade = this.opts.moss && nh < n * 0.15;
      if (tiny || streak || shade) for (let k = 0; k < n; k++) opened[comp[k]] = 0;
    }
    if (this.opts.raw) Object.assign(this.raw, { rock: opened, mw, mh });
    // 미리 만든 가림막을 더한다: 위 짐작은 바위의 어두운 쪽만 잡아 햇빛 받은 윗면·이끼 윗면이 물에 덮였다(바위 위쪽이 빔, 2026-11-01).
    //  더하기만 하므로 예전보다 바위가 줄어드는 곳은 없다
    return yield* this.mask(opened, mw, mh, 0xffffffff, 2);   // 가장자리를 살짝 부풀리고 부드럽게
  }
  withLand(art, land) { art.getContext('2d').drawImage(land, 0, 0, art.width, art.height); return art; }
  fromArt(im) {
    const o = document.createElement('canvas'); o.width = im.naturalWidth || im.width; o.height = im.naturalHeight || im.height;
    o.getContext('2d').drawImage(im, 0, 0);
    return o;
  }

  // 화면 크기에 맞춘 배치 (cover). 판 좌표 → 화면 좌표: sx = px * s + ox
  fit(W, H) {
    const s = Math.max(W / this.pw, H / this.ph);
    this.map = { s, ox: (W - this.pw * s) / 2, oy: (H - this.ph * s) / 2, W, H };
    return this.map;
  }
  toPlateX(x) { return (x - this.map.ox) / this.map.s; }
  // 화면 x 의 해안선·숲 줄 (화면 y)
  sample(arr, x) {
    const n = arr.length, f = Math.min(n - 1.001, Math.max(0, this.toPlateX(x) / this.pw * (n - 1)));
    const i = Math.floor(f), t = f - i;
    return (arr[i] * (1 - t) + arr[i + 1] * t) * this.map.s + this.map.oy;
  }
  shore(x) { return this.sample(this.shoreP, x); }
  shoreSea(x) { return this.sample(this.shoreSeaP, x); }
  forest(x) { return this.sample(this.forestP, x); }

  // 모래 그늘 지도: 넷에 한 칸씩, 0 = 짙은 잎 그늘(0.6), SHADE_N = 볕(1). sand = 볕 받은 모래의 밝기
  //  한 점이 아니라 키위 몸통만 한 칸(분석 해상도 ±6)의 평균 (v18.3.3) — 한 점만 읽으면 모래 정원 갈퀴 줄(밝은 턱·어두운 홈)과
  //  잎 그림자 얼룩을 지날 때마다 키위가 밝았다 어두웠다 반짝였다
  //  (2026-12-27) 예전엔 밝기를 모두 들고(판마다 5MB) 키위마다 매 프레임 49점을 더했다. 미리 더해 두고 네 칸 사이를 잇는다
  shadeMap(lum, sand) {
    const { aw, ah } = this, gw = this.gw = Math.ceil(aw / 4) + 1, gh = this.gh = Math.ceil(ah / 4) + 1, o = this.shade = new Uint8Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const ax = Math.min(i * 4, aw - 1), ay = Math.min(j * 4, ah - 1); let sum = 0, n = 0;
      for (let qy = ay - 6; qy <= ay + 6; qy += 2) if (qy >= 0 && qy < ah) for (let qx = ax - 6; qx <= ax + 6; qx += 2) if (qx >= 0 && qx < aw) { sum += lum[qy * aw + qx]; n++; }
      o[j * gw + i] = Math.round((Math.min(1, Math.max(0.6, sum / n / sand)) - 0.6) / 0.4 * SHADE_N);
    }
  }
  // (x, y) 모래의 그늘 정도: 1 = 볕, 0.6 = 짙은 잎 그늘
  shadeAt(x, y) {
    const { s, ox, oy } = this.map, w = this.gw, d = this.shade;
    const ax = (x - ox) / s * this.aw / this.pw, ay = (y - oy) / s * this.ah / this.ph;
    if (!(ax >= 0 && ay >= 0 && ax <= this.aw - 1 && ay <= this.ah - 1)) return 1;
    const i = Math.floor(ax / 4), j = Math.floor(ay / 4), u = ax / 4 - i, v = ay / 4 - j, p = j * w + i;
    return 0.6 + 0.4 / SHADE_N * ((d[p] * (1 - u) + d[p + 1] * u) * (1 - v) + (d[p + w] * (1 - u) + d[p + w + 1] * u) * v);
  }

  // 키위 위에 덮을 숲 잎 그림 (화면 해상도로 한 번 그린다)
  // 시간대 그림 한 벌 (v16.5 밤 · v16.6 노을·새벽): <이름>-<kind> · -dry-<kind> · -sea-<kind> — 낮 판과 같은 구도를 그 빛으로 다시 칠한 것.
  //  그 시간대가 다가올 때만 읽는다(낮에는 메모리를 쓰지 않는다). 없으면 null — 그때는 시간 빛만 쓴다.
  loadSet(kind) {
    if (this.opts.art === false) return Promise.resolve(null);   // 시간대 그림 판이 없는 장소: 코드 빛만
    const load = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = this.base + src; });
    this.sets ||= {}; this._sets ||= {}; this._setFail ||= {};
    // 못 읽은 시간대는 기억하지 않고 SET_RETRY_MS 뒤 다시 읽는다 (오프라인으로 켰다가 다시 연결된 경우, 2026-10-19).
    //  그 사이에는 바로 null — artTick 이 매 프레임 불러도 요청이 나가지 않는다 (R1 중복 요청 방지 유지)
    if (!this._sets[kind] && Date.now() - (this._setFail[kind] ?? -Infinity) < SET_RETRY_MS) return Promise.resolve(null);
    if (!this._sets[kind]) {
      // 판이 한 장인 장소(rest — 모래 정원)는 시간대 판도 한 장 (v28.3)
      const p = this._sets[kind] = (this.opts.rest ? load(`${this.name}-${kind}.webp?v=v30.56.0-99fcbd8`).then(im => [im, im, im]) : Promise.all(['', '-dry', '-sea'].map(v => load(`${this.name}${v}-${kind}.webp?v=v30.56.0-99fcbd8`))))
        .then(([img, dry, sea]) => (this.sets[kind] = { img, dry, sea }))
        .catch(() => { if (this._sets[kind] === p) { delete this._sets[kind]; this._setFail[kind] = Date.now(); } return null; });
    }
    return this._sets[kind];
  }

  // 숲 가장자리에 세우는 물건(폭 w · 높이 h, 화면 px)의 바닥 줄: 윗부분이 앞쪽 잎에 가려지지 않는 가장 위 자리
  //  잎이 없으면 -Infinity 쪽 작은 값이라, 부르는 쪽에서 원래 자리와 Math.max 로 견준다
  clearOfLeaves(x, w, h) {
    const lo = this.leafLow; if (!lo) return -Infinity;
    const { s, ox, oy } = this.map, q = lo.length / this.pw, v = [];
    for (let i = -4; i <= 4; i++) v.push(lo[Math.max(0, Math.min(lo.length - 1, Math.round((x + w * 0.09 * i - ox) / s * q)))]);
    v.sort((a, b) => a - b);
    return v[6] * s + oy + h * 0.9;   // 아홉 칸 가운데 일곱째로 낮은 줄 — 삐죽 나온 풀 한두 포기엔 안 밀린다
  }

  paintCanopy(cv, dpr, img = this.img) {
    const { s, ox, oy, W, H } = this.map;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.drawImage(img, ox, oy, this.pw * s, this.ph * s);
    g.globalCompositeOperation = 'destination-in';
    g.imageSmoothingEnabled = true;
    g.drawImage(this.leafMask, ox, oy, this.pw * s, this.ph * s);
    g.globalCompositeOperation = 'source-over';
  }
}
