// bubbles.js — v28.21 키위 머리 위 감정 표시 · 잠든 키위의 꿈 말풍선
//
//  그림(재고 stock/moments, 2026-10-22): assets/emotes.webp (4×4) · assets/dreams.webp (4×2)
//   감정 칸: 0 하트 · 1 하트들 · 2 ! · 3 ? · 4 땀 · 5 화남 · 6 반짝 · 7 음표 · 8 꿈 구름 · 9 전구 · 10 비구름 · 11 해 · 12 볼 홍조 · 13 어지러움 · 14 꽃 · 15 별
//   꿈 칸: 1 구름 위 나는 키위 · 2 조개 더미 · 3 고래 · 4 별밤 · 5 알 둥지 · 6 꽃밭 · 7 왕관 키위  (0 지렁이는 쓰지 않는다 — 벌레는 반딧불·나비만)
//  · 동작을 시작할 때 그 동작에 맞는 표시가 1.6초 떠올랐다 사라진다 (ACT_EMOTE)
//  · 잠든 키위는 9~20초마다 꿈 말풍선이 3.5초 — 한 번에 둘까지

import { loadActSheet, sheetIm } from './act-sheet.js?v=v30.55.0-f67e3ac';

export const ACT_EMOTE = { startle: 2, tilt: 3, joy: 6, wiggle: 7, proud: 15, hide: 12, lookup: 15, sneeze: 13, shake: 4, nibble: 14, yawn: 8,
  // v30.53 (2026-12-09) 말풍선이 없던 동작에도 — 있는 16칸으로 (새 그림 없음). 변형(재채기 B·빙글·노래·부끄러움)은 원래 동작 칸을 따른다
  nod: 8, lookaround: 3, brace: 4, wag: 7, wobble: 13,
  snowcatch: 6, follow: 3, wary: 2, call: 7, bow: 0, sigh: 4, giggle: 1, hiccup: 2, tickle: 1, no: 5, yes: 0, roll: 13, sunbathe: 11, beakwipe: 6, trip: 4,
  drip: 10, peer: 3, nuzzle: 0, pout: 5, doze: 8, think: 9, listen: 7, cower: 4, squint: 11, groove: 7,
  hailflinch: 2, puddlestomp: 6, march: 7, sidenap: 8, footscratch: 4, droop: 4, footprints: 6 };
const DREAMS = [1, 2, 3, 4, 5, 6, 7];

//  v30.53 감정 칸은 칸을 EMOTE_PX(384)로 줄여 둔다 — 그리는 크기가 키위 몸의 1.4배(폰 기기 픽셀 200px 안팎)라 화면 차이는 거의 없다
const EMOTE_PX = 384;
// 처음 쓰는 칸만 그때 잘라 둔다 (2026-12-27) — 켤 때 23칸을 다 잘라 캔버스 약 21MB 를 늘 쥐고 있었다(꿈은 자리를 비워 잠든 뒤에야 쓴다).
//  시트는 다른 스레드에서 풀고(act-sheet.js) 자르면 바로 놓는다. 자르는 방식·크기는 그대로라 그림은 같다.
//  푸는 0.1초 안팎은 표시가 떠오르기 시작하는(거의 투명한) 때와 겹친다
export class Cells {
  constructor(cols, rows, max = Infinity) { Object.assign(this, { cols, rows, max, list: [], sheet: null }); }
  load(src = this.src) { this.src = null; return src ? loadActSheet(src).then(s => { this.sheet = s; }, () => { this.src = src; }) : Promise.resolve(); }
  // 칸 k 의 캔버스. 아직이면 null
  get(k) {
    if (this.list[k]) return this.list[k];
    const im = sheetIm(this.sheet); if (!im) return null;
    const cw = (im.naturalWidth || im.width) / this.cols, ch = (im.naturalHeight || im.height) / this.rows, sc = Math.min(1, this.max / cw, this.max / ch);
    const cv = document.createElement('canvas'); cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc);
    cv.getContext('2d').drawImage(im, (k % this.cols) * cw, Math.floor(k / this.cols) * ch, cw, ch, 0, 0, cv.width, cv.height);
    this.sheet.free?.();
    return (this.list[k] = cv);
  }
}

export class Bubbles {
  constructor(rand = Math.random) { this.rand = rand; this.list = []; this.emotes = new Cells(4, 4, EMOTE_PX); this.dreams = new Cells(4, 2); this.dreamAt = new Map(); }
  load(base = 'assets/') { this.dreams.src = base + 'dreams.webp?v=v30.55.0-f67e3ac'; return this.emotes.load(base + 'emotes.webp?v=v30.55.0-f67e3ac'); }   // 꿈 그림(0.7MB)은 누가 잠들면 받는다
  emote(kw, cell, t, life = 1.6) {
    if (cell == null) return;
    this.list = this.list.filter(b => b.kw !== kw);   // 한 키위에 하나만
    this.list.push({ kw, cell, dream: false, t0: t, life }); this.emotes.get(cell);   // 바로 풀기 시작
  }
  // 잠든 키위 꿈: kiwis 전체를 훑어 차례가 된 키위에 하나
  update(t, kiwis) {
    this.list = this.list.filter(b => t - b.t0 < b.life && !b.kw.gone && (!b.dream || b.kw.asleep));
    if (this.list.filter(b => b.dream).length >= 2) return;
    for (const kw of kiwis) {
      if (!kw.asleep || kw.gone) { this.dreamAt.delete(kw); continue; }
      if (!this.dreamAt.has(kw)) { this.dreamAt.set(kw, t + 4 + this.rand() * 8); this.dreams.load(); continue; }   // 첫 꿈까지 4초 넘게 남았다
      if (t > this.dreamAt.get(kw) && !this.list.some(b => b.kw === kw)) {
        this.list.push({ kw, cell: DREAMS[Math.floor(this.rand() * DREAMS.length)], dream: true, t0: t, life: 3.5 });
        this.dreamAt.set(kw, t + 9 + this.rand() * 11);
        if (this.list.filter(b => b.dream).length >= 2) break;
      }
    }
  }
  draw(ctx, t) {
    for (const b of this.list) {
      const im = (b.dream ? this.dreams : this.emotes).get(b.cell); if (!im) continue;
      const kw = b.kw, age = (t - b.t0) / b.life;
      const a = Math.min(1, age / 0.15, (1 - age) / 0.2) * Math.min(1, kw.vis ?? 1);
      if (!(a > 0)) continue;
      const s = kw.k * (b.dream ? 1.7 : 1.4) * (b.dream ? 1 : 0.85 + 0.15 * Math.min(1, age / 0.2));
      const x = kw.x + (b.dream ? kw.k * 0.55 : 0), y = kw.y - kw.k * (b.dream ? 1.85 : 1.6) - age * kw.k * 0.25;
      ctx.save(); ctx.globalAlpha = a;
      const h = s * im.height / im.width;
      ctx.drawImage(im, x - s / 2, y - h / 2, s, h);
      ctx.restore();
    }
  }
}
