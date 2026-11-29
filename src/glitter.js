// 윤슬 — 노을 금빛 · 밤 달빛 (트인 물가 장소만, maps glitter)
//  v30.42 다시 짜기 (2026-11-29). 사용자: "윤슬 부분도 점검해보고 리디자인해봐" · 앞서 "빛의 반짝임이 너무 작다보니까 자글거린다" ·
//   "특히 지금은 빛이 애니매이션 같아" · "지금 맵의 느낌이 젤다의 전설 같은 그래픽 풍"
//  점검에서 본 것 (v30.32.4~6 — 잔 별빛 점 800개가 0.5~1.3초마다 켜졌다 꺼짐)
//   · 점이 3px 남짓이고 십자 빛이 달려, 물에 비친 햇빛보다 "뿌린 반짝이 가루"로 보였다. 붓으로 넓게 칠한 그림과 알갱이 크기가 안 맞는다
//   · 수백 개가 1초 안팎으로 깜빡여 화면이 자글거린다
//   · 줄 간격이 고정이라 물결과 따로 논다 (새 물의 너울과도 무관)
//   · 밤 달빛은 가는 선이 끊겨 점선처럼 보였다 · 바위 위에도 찍혔다
//  새 모습: 큰 빛 조각이 물마루를 타고 천천히 일렁인다
//   · 빛 조각 = 가로로 긴 붓 자국 모양(길이 16~50u, 양 끝이 뾰족한 렌즈). 두셋씩 한 물마루에 나란히 놓여 끊어진 빛 띠가 된다
//   · 2~4초에 걸쳐 서서히 밝아졌다 스러진다 (깜빡이지 않는다). 물마루와 함께 물가 쪽으로 흘러간다
//   · 별빛(십자 빛)은 빛길 한가운데 몇 개만, 크고 느리게
//   · 수는 5분의 1 (한 번에 150개 안팎) — 그리는 일도 그만큼 줄었다
//   · 새 물(src/painted/gamewater.js)이면 그 너울의 물마루 자리·빠르기를 받아 탄다(glintAt). 바위 위는 비운다
//  층: 시간 빛 위 효과 층(fx)에 빛 더하기('lighter') — 밤에 어둡게 덮는 층 아래로 가면 흐려진다 (v30.32.4 에서 확인)
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gauss = () => { let s = 0; for (let i = 0; i < 3; i++) s += Math.random(); return (s - 1.5) / 0.5; };   // 대략 정규분포 (−3~3)

// 빛 조각 한 장: 가로로 긴 붓 자국. 또렷한 속(양 끝이 뾰족한 렌즈 모양 — 끝으로 갈수록 옅다) + 둘레의 부드러운 번짐
//  dab = [위로 부푼 정도, 아래로 부푼 정도, 가운데가 치우친 정도] — 세 장이 조금씩 달라 찍어 낸 것처럼 보이지 않게
function flakeSprite(rgb, core, [up, dn, skew]) {
  const w = 160, h = 48, m = h / 2, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.globalCompositeOperation = 'lighter';
  g.save(); g.translate(w / 2, m); g.scale(w * 0.5, h * 0.5);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, `rgba(${rgb},0.42)`); glow.addColorStop(0.5, `rgba(${rgb},0.14)`); glow.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
  const x0 = w * 0.1, x1 = w * 0.9, cx = w * (0.5 + skew), lg = g.createLinearGradient(x0, 0, x1, 0);
  lg.addColorStop(0, `rgba(${rgb},0)`); lg.addColorStop(0.22, `rgba(${rgb},0.85)`); lg.addColorStop(0.5, core); lg.addColorStop(0.78, `rgba(${rgb},0.85)`); lg.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = lg; g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = 5;
  g.beginPath(); g.moveTo(x0, m); g.quadraticCurveTo(cx, m - h * up, x1, m); g.quadraticCurveTo(cx, m + h * dn, x0, m); g.closePath(); g.fill();
  return c;
}
const DABS = [[0.62, 0.5, 0], [0.5, 0.66, 0.1], [0.7, 0.44, -0.12]];
// 큰 별빛 한 장: 둥근 번짐 + 끝이 가늘어지는 십자 빛 (가로가 조금 더 길다 — 물에 비친 빛)
function starSprite(rgb) {
  const n = 128, m = n / 2, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); g.globalCompositeOperation = 'lighter';
  const glow = g.createRadialGradient(m, m, 0, m, m, m * 0.62);
  glow.addColorStop(0, `rgba(${rgb},0.6)`); glow.addColorStop(0.3, `rgba(${rgb},0.2)`); glow.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = glow; g.fillRect(0, 0, n, n);
  for (const [len, wid, horiz] of [[m * 0.98, 3.2, true], [m * 0.7, 2.6, false]]) {
    const lg = horiz ? g.createLinearGradient(m - len, 0, m + len, 0) : g.createLinearGradient(0, m - len, 0, m + len);
    lg.addColorStop(0, `rgba(${rgb},0)`); lg.addColorStop(0.5, 'rgba(255,253,244,0.95)'); lg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = lg; g.beginPath();
    if (horiz) { g.moveTo(m - len, m); g.lineTo(m, m - wid); g.lineTo(m + len, m); g.lineTo(m, m + wid); }
    else { g.moveTo(m, m - len); g.lineTo(m + wid, m); g.lineTo(m, m + len); g.lineTo(m - wid, m); }
    g.closePath(); g.fill();
  }
  const core = g.createRadialGradient(m, m, 0, m, m, 9);
  core.addColorStop(0, 'rgba(255,255,250,1)'); core.addColorStop(0.5, `rgba(${rgb},0.8)`); core.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = core; g.beginPath(); g.arc(m, m, 9, 0, TAU); g.fill();
  return c;
}

const SUN = '255,192,112', MOON = '200,220,255', SUN_CORE = 'rgba(255,240,204,1)', MOON_CORE = 'rgba(244,249,255,1)';   // 금빛은 물 위에 더해지면 희게 뜬다 → 조금 짙게
// 한 번에 보이는 수 (화면 1000×700 · 세기 1 기준) · 수명(초) · 빛 조각 길이(u)
export const GLITTER = { flakes: { sun: 190, moon: 120 }, stars: { sun: 7, moon: 4 }, life: [2, 4.2], starLife: [1.6, 2.8], len: { sun: [18, 52], moon: [24, 64] }, row: 15, rowSpeed: 3, ride: 0.45, shore: 34, max: 420 };   // ride = 물마루 빠르기의 몇 할로 따라가나 · shore = 물가선에서 이만큼(u) 떨어진 데부터

export class Glitter {
  constructor() { this.bloom = true; this.b1 = null; this.list = []; this.on = false; this.t = 0; this.acc = { sun: 0, moon: 0, sunS: 0, moonS: 0 }; this.spr = null; }
  get busy() { return this.on || this.list.length > 0; }
  reset() { this.list.length = 0; this.on = false; }
  sprites() {
    if (!this.spr && typeof document !== 'undefined') this.spr = { sun: { flakes: DABS.map(d => flakeSprite(SUN, SUN_CORE, d)), star: starSprite(SUN) }, moon: { flakes: DABS.map(d => flakeSprite(MOON, MOON_CORE, d)), star: starSprite(MOON) } };
    return this.spr;
  }
  // 빛길: 물가(쉬는 물가선)에서 화면 아래까지의 물 가운데. 노을은 아래로 갈수록 넓어지는 금빛 길, 밤은 좁고 곧은 은빛 길
  pathOf(beach, kind) {
    const W = beach.W, H = beach.H, u = beach.u, cx = W * 0.5, top = beach.shoreAt(cx), wd = Math.max(H - top, 60 * u);
    return kind === 'sun'
      ? { cx, cy: top + wd * 0.56, ry: wd * 0.4, rx: (y) => W * 0.11 + Math.max(y - top, 0) * 0.2, top }
      : { cx, cy: top + wd * 0.54, ry: wd * 0.38, rx: (y) => W * 0.04 + Math.max(y - top, 0) * 0.04, top };
  }
  // 놓을 자리: (x0, y0) 둘레의 물마루. 새 물이면 그 너울의 물마루(scene.glintAt), 아니면 물가로 천천히 다가오는 물결 줄(조금 굽은 줄)
  //  돌려주는 값: 자리 + 물마루가 가는 빠르기(px/초). 바위 위·물 밖이면 null
  crest(beach, scene, x0, y0, pick) {
    const u = beach.u;
    let p;
    if (scene && scene.glintAt) {
      p = scene.glintAt(x0, y0, pick); if (!p || p.rock) return null;
      p.vx *= GLITTER.ride; p.vy *= GLITTER.ride;   // 물마루에서 켜져 물결 가는 쪽으로 천천히 따라가다 스러진다 (다 따라가면 빛이 떠내려가는 것처럼 보인다)
      if (scene.rockAt && (scene.rockAt(p.x + p.vx * 1.5, p.y + p.vy * 1.5) || scene.rockAt(p.x + p.vx * 3, p.y + p.vy * 3))) return null;   // 가는 길에 바위가 있으면 놓지 않는다
    }
    else {
      const row = GLITTER.row * u, ph = -((this.t * GLITTER.rowSpeed * u) % row), k = Math.round((y0 - ph) / row);
      p = { x: x0, y: k * row + ph + 2.5 * u * Math.sin(x0 * 0.012 / u + k * 1.7), vx: 0, vy: -GLITTER.rowSpeed * u };
    }
    if (p.x < 0 || p.x > beach.W || p.y > beach.H + 4 * u || p.y < beach.edge(p.x) + GLITTER.shore * u) return null;
    return p;
  }
  update(dt, beach, g, scene = null) {
    this.t += dt;
    const sun = g ? g.sun || 0 : 0, moon = g ? g.moon || 0 : 0;
    this.on = sun + moon > 0.02;
    for (const s of this.list) s.age += dt;
    this.list = this.list.filter(s => s.age < s.life);
    if (!this.on || !beach.W) return;
    const u = beach.u * (beach.H > beach.W ? 1.25 : 1), area = (beach.W * beach.H) / (1000 * 700), L = GLITTER,   // 세로로 든 폰은 화면이 좁아 u 가 작다 → 빛 조각을 조금 키운다 (잔 점으로 보이지 않게)
      lifeAvg = (L.life[0] + L.life[1]) / 2, starAvg = (L.starLife[0] + L.starLife[1]) / 2;
    for (const [kind, k] of [['sun', sun], ['moon', moon]]) {
      if (k < 0.02) continue;
      const P = this.pathOf(beach, kind), sk = kind + 'S';
      // 빛 조각: 두셋씩 한 물마루에 나란히 (끊어진 빛 띠). 넷에 하나는 길 밖으로 조금 넓게
      this.acc[kind] += (L.flakes[kind] * k * area / lifeAvg / 2) * dt;
      while (this.acc[kind] >= 1) {
        this.acc[kind] -= 1;
        const wide = Math.random() < (kind === 'sun' ? 0.2 : 0.12), y0 = P.cy + gauss() * P.ry * (wide ? 1.2 : 1), x0 = P.cx + gauss() * P.rx(y0) * (wide ? 2.3 : 1);
        const n = 1 + Math.floor(Math.random() * 3), pick = Math.random(), gap = rnd(16, 30) * u;
        for (let j = 0; j < n; j++) {
          const p = this.crest(beach, scene, x0 + (j - (n - 1) / 2) * gap + rnd(-4, 4) * u, y0, pick); if (!p) continue;
          p.y += rnd(-3, 3) * u;   // 한 줄로 반듯하게 서지 않게
          const inPath = Math.exp(-0.5 * (((p.x - P.cx) / P.rx(p.y)) ** 2 + ((p.y - P.cy) / P.ry) ** 2));
          const len = rnd(L.len[kind][0], L.len[kind][1]) * (0.7 + 0.55 * inPath) * u;
          this.list.push({ kind, star: false, x: p.x, y: p.y, vx: p.vx, vy: p.vy, age: -rnd(0, 0.5) * (j > 0), life: rnd(L.life[0], L.life[1]), len, th: kind === 'sun' ? len * rnd(0.21, 0.31) : rnd(6, 9) * u, b: rnd(0.65, 1) * (0.5 + 0.6 * inPath), v: Math.floor(Math.random() * DABS.length), ph: rnd(0, TAU) });
        }
      }
      // 큰 별빛: 빛길 한가운데에만 몇 개
      this.acc[sk] += (L.stars[kind] * k * area / starAvg) * dt;
      while (this.acc[sk] >= 1) {
        this.acc[sk] -= 1;
        const y0 = P.cy + gauss() * P.ry * 0.7, p = this.crest(beach, scene, P.cx + gauss() * P.rx(y0) * 0.55, y0, Math.random()); if (!p) continue;
        this.list.push({ kind, star: true, x: p.x, y: p.y, vx: p.vx, vy: p.vy, age: 0, life: rnd(L.starLife[0], L.starLife[1]), len: rnd(kind === 'sun' ? 40 : 34, kind === 'sun' ? 66 : 54) * u, b: rnd(0.7, 1), ph: rnd(0, TAU) });
      }
    }
    if (this.list.length > L.max) this.list.splice(0, this.list.length - L.max);
    this.g = { sun, moon };
  }
  draw(ctx, beach) {
    if (!this.list.length && !this.on) return;
    const spr = this.sprites(); if (!spr) return;
    const g = this.g || { sun: 0, moon: 0 };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // 길 둘레 은은한 빛 번짐
    for (const [kind, a, rgb] of [['sun', g.sun * 0.13, SUN], ['moon', g.moon * 0.11, MOON]]) {
      if (a < 0.01) continue;
      const P = this.pathOf(beach, kind), rx = P.rx(P.cy) * 1.6, ry = P.ry * 1.3;
      ctx.save(); ctx.translate(P.cx, P.cy); ctx.scale(rx / ry, 1);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, ry, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (this.bloom) this.drawBloom(ctx, beach, spr);   // 빛 번짐: 밝은 조각 둘레가 함께 밝아져 빛길이 한 덩어리로 빛난다
    ctx.globalCompositeOperation = 'lighter';
    this.drawSpots(ctx, beach, spr, 0);
    ctx.restore();
  }
  // 한 조각의 지금 밝기: 서서히 밝아졌다 스러진다 + 아주 느린 숨(±14%). 물가 가까이서는 옅어진다
  envOf(s, beach) {
    if (s.age <= 0) return 0;
    const k = s.age / s.life, x = s.x + s.vx * s.age, y = s.y + s.vy * s.age, u = beach.u;
    const shore = clamp((y - beach.edge(x) - 20 * u) / (36 * u), 0, 1);   // 물가의 거품 띠·물이 밀려와 덮은 모래 위엔 안 그린다
    return Math.pow(Math.sin(Math.PI * k), s.star ? 2 : 1.4) * s.b * (0.86 + 0.14 * Math.sin(this.t * 2.1 + s.ph)) * shore;
  }
  // 찍기. min = 이보다 어두운 것은 건너뜀 (빛 번짐 층은 밝은 것만)
  drawSpots(ctx, beach, spr, min) {
    for (const s of this.list) {
      const env = this.envOf(s, beach);
      if (env < 0.02 || env < min) continue;
      const set = spr[s.kind], x = s.x + s.vx * s.age, y = s.y + s.vy * s.age;
      ctx.globalAlpha = Math.min(1, env);
      if (s.star) { const d = s.len * (0.55 + 0.45 * env); ctx.drawImage(set.star, x - d / 2, y - d / 2, d, d); }
      else { const w = s.len * (0.8 + 0.2 * env), h = s.th; ctx.drawImage(set.flakes[s.v], x - w / 2, y - h / 2, w, h); }
    }
  }
  // 빛 번짐 (블룸) — 밝은 것만 작은 캔버스(1/10 크기)에 찍고, 부드럽게 키워 'lighter'로 덮는다.
  //  작게 그렸다 키우면 저절로 흐려진다(ctx.filter blur 는 Safari 에서 안 되는 판이 있어 쓰지 않는다). 물 아래쪽(물가선부터 화면 끝)만 쓴다
  drawBloom(ctx, beach, spr) {
    const W = beach.W, H = beach.H, f = 10, top = Math.max(0, Math.min(beach.shoreAt(W * 0.5), H) - 20 * beach.u), bh = H - top;
    if (bh < 20) return;
    const bw = Math.max(2, Math.ceil(W / f)), bhh = Math.max(2, Math.ceil(bh / f));
    if (!this.b1 || this.b1.width !== bw || this.b1.height !== bhh) { this.b1 = document.createElement('canvas'); this.b1.width = bw; this.b1.height = bhh; }
    const g1 = this.b1.getContext('2d');
    g1.setTransform(1, 0, 0, 1, 0, 0); g1.clearRect(0, 0, bw, bhh);
    g1.setTransform(1 / f, 0, 0, 1 / f, 0, -top / f); g1.globalCompositeOperation = 'lighter';
    this.drawSpots(g1, beach, spr, 0.3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
    try { ctx.imageSmoothingQuality = 'high'; } catch (e) { /* 지원 안 하면 기본 */ }
    ctx.globalAlpha = 0.7; ctx.drawImage(this.b1, 0, top, W, bh);
    ctx.restore();
  }
}
