// gulls.js — 바다 위를 천천히 가로지르는 갈매기
//  v8: 몸은 그림(assets/gull.webp, 위에서 본 갈매기 — 사용자 그림과 같은 붓 그림체)을 돌려 쓴다.
//      날갯짓은 날개 방향으로 그림을 접었다 펴는 것, 물 위에는 흐린 그림자가 빛 방향으로 비켜 따라간다.
//  한두 마리가 바다 위를 지나가고, 다 지나가면 잠시 뒤 다시 온다. 지나갈 때 가끔 운다(onCall).

import { LIGHT, MOTION } from './tokens.js?v=v30.57.0-154e1b3';

const HEAD = 0.654;      // 그림 속 갈매기가 향한 각 (오른쪽 위로 −0.654 rad) → 이만큼 돌리면 오른쪽을 본다
const PIVOT = [0.478, 0.488];

export class Gulls {
  constructor() { this.list = []; this.next = 3; this.t = 0; this.img = null; this.shades = new Map(); }
  setSprite(img) { this.img = img; this.shades.clear(); }
  // 물 위 그림자: 검게 흐린 그림을 한 번 만들어 두고 돌려 쓴다 (2026-12-28).
  //  예전에는 그릴 때마다 ctx.filter(brightness(0) blur)를 켰다. 흐림을 프레임마다 다시 계산해서, 갈매기가 지나가는 동안
  //  그래픽 카드 없이 그리는 기기에서 초당 60장이 30장이 됐다. 흐림의 크기는 예전과 같게 맞춘다: 화면 2.5u 칸 = 그림 폭의 blur / (크기 × 배율)
  //  rel = 그림 폭에 대한 흐림 반지름. 갈매기 크기(62~76u)와 배율에 따라 몇 가지가 나오므로 값마다 한 장씩 둔다 —
  //  한 장만 두면 크기가 다른 두 마리가 프레임마다 번갈아 다시 만든다
  shadowOf(rel) {
    const key = Math.round(rel * 400), had = this.shades.get(key);
    if (had) return had;
    if (this.shades.size >= 8) this.shades.delete(this.shades.keys().next().value);   // 배율이 계속 바뀌어도 쌓이지 않게
    const N = 128, r = Math.max(0.5, key / 400 * N), pad = Math.ceil(r * 3) + 1, cv = document.createElement('canvas');
    cv.width = cv.height = N + pad * 2;
    const g = cv.getContext('2d'); g.filter = `brightness(0) blur(${r.toFixed(2)}px)`; g.drawImage(this.img, pad, pad, N, N); g.filter = 'none';
    const made = { key, cv, pad: pad / N, k: (N + pad * 2) / N }; this.shades.set(key, made); return made;
  }
  resize(beach) { this.list = []; this.next = 2; }

  update(dt, beach, onCall, spawn = true) {   // spawn=false: 새로 오지 않는다 (밤)
    this.t += dt;
    const { W, H, u } = beach;
    for (const g of this.list) {
      g.x += g.vx * dt; g.y += Math.sin(this.t * 0.4 + g.ph) * 6 * u * dt;
      g.flap += dt * (Math.sin(this.t * 0.3 + g.ph) > 0.1 ? 4.2 : 0);   // 퍼덕이다 미끄러진다
      if (!g.called && Math.random() < dt * 0.06) { g.called = true; onCall && onCall(g.x); }
    }
    this.list = this.list.filter(g => g.x > -120 * u && g.x < W + 120 * u);
    if (spawn && this.t > this.next && this.list.length < 2) {
      this.next = this.t + 9 + Math.random() * 14;
      const dir = Math.random() < 0.5 ? 1 : -1, n = Math.random() < 0.5 ? 2 : 1;
      const top = beach.shoreY + 70 * u, y0 = top + Math.random() * Math.max(10, H - top - 80 * u);
      for (let i = 0; i < n; i++) this.list.push({ x: dir > 0 ? -90 * u - i * 70 * u : W + 90 * u + i * 70 * u, y: Math.min(H - 40 * u, y0 + i * 55 * u), vx: dir * MOTION.gull * u * (0.9 + Math.random() * 0.25), flap: Math.random() * 6, ph: Math.random() * 6, s: (62 + Math.random() * 14) * u, tilt: (Math.random() - 0.5) * 0.5, called: false });
    }
  }

  draw(ctx, beach) {
    if (!this.img) return;
    const [lx, ly] = LIGHT.dir, u = beach.u, im = this.img;
    const T = this.list.length && ctx.getTransform ? ctx.getTransform() : null, zoom = T ? Math.hypot(T.a, T.b) || 1 : 1;
    for (const g of this.list) {
      const fold = 0.62 + 0.38 * Math.abs(Math.cos(g.flap));   // 날개를 접었다 편다
      const head = (g.vx > 0 ? 0 : Math.PI) + g.tilt * 0.3 + Math.sin(this.t * 0.5 + g.ph) * 0.08;
      const one = (x, y, shadow) => {
        ctx.save();
        ctx.translate(x, y); ctx.rotate(head); ctx.scale(1, fold); ctx.rotate(HEAD);
        if (shadow) {
          const sh = this.shadowOf(2.5 * u / (g.s * zoom));
          ctx.globalAlpha = 0.16; ctx.drawImage(sh.cv, (-PIVOT[0] - sh.pad) * g.s, (-PIVOT[1] - sh.pad) * g.s, g.s * sh.k, g.s * sh.k);
        } else ctx.drawImage(im, -PIVOT[0] * g.s, -PIVOT[1] * g.s, g.s, g.s);
        ctx.restore();
      };
      one(g.x + lx * 30 * u, g.y + ly * 40 * u, true);
      one(g.x, g.y, false);
    }
  }
}
