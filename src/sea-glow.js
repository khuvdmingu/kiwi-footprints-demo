// 야광 바다 — 밤에 파도가 부서지는 물가선이 푸르게 빛나고, 키위가 밟은 젖은 모래가 잠깐 빛난다 (maps seaGlow)
//  2026-11-29 새 장소 「반딧불 바다 해변」(glow-bay). 실제로는 물속 야광 플랑크톤이 물결에 흔들릴 때 빛을 낸다.
//  사용자 취향(물 그래픽): 잔 점이 자글거리거나 만화처럼 켜졌다 꺼지는 빛을 싫어한다 → 알갱이 대신
//   · 물가선을 따라 붓으로 그은 듯한 넓은 빛 띠. 물이 밀려 올라오는 칸은 밝아지고 2~3초에 걸쳐 천천히 스러진다
//   · 그 뒤 얕은 물에 옅은 빛 자락 · 키위 발자국 자리에 둥근 빛이 3초쯤 남는다
//  층: 시간 빛 위 효과 층(fx)에 빛 더하기('lighter') — 윤슬(glitter.js)과 같은 이유(밤에 어둡게 덮는 층 아래면 흐려진다).
//   물 그리기 갈래(기본 2D · 3D · 새 물)와 상관없이 beach.edge(x) 하나만 따라간다.
const rnd = (a, b) => a + Math.random() * (b - a);
const GLOW = '96,214,255', CORE = '196,248,255';

export class SeaGlow {
  constructor() { this.on = 0; this.cols = null; this.prev = null; this.steps = []; this.seen = new Map(); this.t = 0; }
  get busy() { return this.on > 0.01 || this.steps.length > 0; }
  reset() { this.on = 0; this.cols = null; this.prev = null; this.steps.length = 0; this.seen.clear(); }
  // night: 0~1 밤 정도 · kiwis: [{x, y}] (발자국 빛용, 없어도 됨)
  update(dt, beach, { active = false, night = 0, rain = 0, kiwis = [] } = {}) {
    this.t += dt;
    const want = active ? Math.max(0, Math.min(1, (night - 0.25) / 0.6)) * (1 - 0.3 * rain) : 0;
    this.on += (want - this.on) * Math.min(1, dt / 1.5);   // 해 질 녘부터 천천히 켜지고 새벽에 천천히 꺼진다
    for (const s of this.steps) s.age += dt;
    this.steps = this.steps.filter(s => s.age < s.life);
    if (this.on < 0.01 || !beach.W) { this.prev = null; return; }
    const u = beach.u, step = 8 * u, n = Math.ceil(beach.W / step) + 1;
    if (!this.cols || this.cols.length !== n) { this.cols = new Float32Array(n).fill(0.35); this.prev = null; }
    const now = new Float32Array(n);
    for (let i = 0; i < n; i++) now[i] = beach.edge(i * step);
    if (this.prev) {
      for (let i = 0; i < n; i++) {
        const up = (this.prev[i] - now[i]) / Math.max(dt, 1e-3) / u;   // 물이 모래 쪽으로 올라오는 빠르기 (u/초)
        const hit = Math.max(0, Math.min(1, up / 3));   // 잔물결도 초당 몇 u 쯤이라 낮게 (처음 10 은 큰 파도에만 반응해 거의 안 켜졌다)                  // 밀려오는 파도 → 빛이 오른다
        const c = this.cols[i];
        this.cols[i] = hit > 0 ? c + (1 - c) * Math.min(1, dt * 3 * hit) : c + (0.35 - c) * Math.min(1, dt / 2.5);   // 쉴 때는 희미하게만
      }
      // 옆 칸과 부드럽게 (한 칸만 튀지 않게)
      const c = this.cols, s = c.slice();
      for (let i = 1; i < n - 1; i++) c[i] = s[i] * 0.5 + (s[i - 1] + s[i + 1]) * 0.25;
    }
    this.prev = now;
    // 발자국 빛: 물가선 위 젖은 모래(물가선에서 50u 안)를 걷는 키위 발밑
    for (const k of kiwis) {
      if (k == null || k.x == null) continue;
      const e = beach.edge(k.x);
      if (k.y > e + 2 * u || k.y < e - 50 * u) { this.seen.delete(k); continue; }
      const last = this.seen.get(k);
      if (!last || Math.hypot(k.x - last.x, k.y - last.y) > 9 * u) {
        this.seen.set(k, { x: k.x, y: k.y });
        if (last) this.steps.push({ x: k.x + rnd(-2, 2) * u, y: k.y + rnd(1, 3) * u, age: 0, life: rnd(2.6, 3.4), r: rnd(7, 9) * u });
      }
    }
    if (this.steps.length > 80) this.steps.splice(0, this.steps.length - 80);
  }
  draw(ctx, beach) {
    if (!this.busy || !this.cols) return;
    const u = beach.u, step = 8 * u, c = this.cols, on = this.on;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'butt';   // 둥근 끝은 이음매마다 겹쳐 밝은 점이 줄지어 찍혔다 (2026-12-06 화면 확인)
    // 물가선을 따라 한 칸씩 (칸마다 밝기가 달라 한 번에 긋지 않는다). 거품이 부서지는 물 쪽에 넓고 옅게 번지고, 가는 속은 두지 않는다
    //  (처음 판: 고른 밝기 + 또렷한 속 → 물가선 전체가 네온 관처럼 보였다). 칸마다 천천히 흐르는 얼룩으로 군데군데만 밝게
    for (const [w, a, rgb, dy] of [[34, 0.12, GLOW, 12], [16, 0.26, GLOW, 5], [6, 0.45, CORE, 2]]) {
      ctx.lineWidth = w * u; ctx.strokeStyle = `rgb(${rgb})`;
      for (let i = 0; i + 1 < c.length; i++) {
        const patch = 0.5 + 0.5 * Math.sin(i * 0.23 + this.t * 0.25 + 3 * Math.sin(i * 0.071 - this.t * 0.11));
        const b = (c[i] + c[i + 1]) * 0.5 * on * (0.35 + 0.65 * patch);
        if (b < 0.03) continue;
        const x0 = i * step, x1 = x0 + step;
        ctx.globalAlpha = Math.min(1, b * a);
        ctx.beginPath(); ctx.moveTo(x0, beach.edge(x0) + dy * u); ctx.lineTo(x1, beach.edge(x1) + dy * u); ctx.stroke();
      }
    }
    // 발자국 빛: 둥글게 번졌다 3초쯤에 걸쳐 스러진다
    for (const s of this.steps) {
      const k = s.age / s.life, a = (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88) * 0.55 * Math.max(on, 0.4);
      if (a < 0.02) continue;
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      g.addColorStop(0, `rgba(${CORE},${a})`); g.addColorStop(0.4, `rgba(${GLOW},${a * 0.5})`); g.addColorStop(1, `rgba(${GLOW},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
