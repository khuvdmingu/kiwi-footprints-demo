// place-air.js — 장소의 기본 소리 결 (2026-12-28 사용자: 「배경음이나 효과음 등을 찾는다던지」)
//  예전엔 41곳이 모두 같은 바닷파도와 같은 귀뚜라미였다: 모래 정원에 파도가 들리고, 빙하의 밤에 귀뚜라미가 울고, 낮 숲에는 새가 없었다.
//  전부 합성(파일 0개). 「파도와 날씨」 크기를 따르고, 소리 창에서 자연 배경을 고르면 여기 새·개구리·벌레는 쉰다(겹치면 거슬린다, v15.2).
//   water: 물가 소리. sea 바다 · lake 잔잔한 물가 · river 물가 + 졸졸 · brook 개울(졸졸이 앞으로) · none 물 없음
//   day: 낮에 가끔 우는 것 forest(숲새) · meadow(들새) · ''   night: 밤에 cricket · frog(개구리와 벌레) · ''(눈과 얼음의 땅은 바람만)
const A = (water, day = '', night = 'cricket') => ({ water, day, night });
export const PLACE_AIR = {
  beach: A('sea'), nz: A('brook', 'forest'), snow: A('lake', '', ''), fall: A('lake', 'forest'), zen: A('none', 'meadow'), cherry: A('river', 'meadow'), oasis: A('lake'),
  bamboo: A('brook', 'forest', 'frog'), birch: A('lake', 'forest'), lavender: A('lake', 'meadow'), sunflower: A('river', 'meadow'), tulip: A('lake', 'meadow'), lotus: A('lake', 'meadow', 'frog'), paddy: A('lake', 'meadow', 'frog'),
  pinecove: A('sea', 'forest'), lagoon: A('sea'), pinksand: A('sea'), ginkgo: A('river', 'forest'), savanna: A('lake'), canyon: A('brook'), basalt: A('sea'), hydrangea: A('lake', 'meadow', 'frog'), wisteria: A('river', 'meadow'), maple: A('brook', 'forest'),
  alpine: A('lake', '', ''), fjord: A('lake', '', ''), glacier: A('lake', '', ''), heather: A('brook', 'meadow'), mangrove: A('lake', 'forest', 'frog'), rainforest: A('river', 'forest', 'frog'), cypress: A('lake', 'forest', 'frog'),
  'hydrangea-cove': A('sea'), 'hot-spring': A('lake'), hangang: A('river', 'meadow'), 'bamboo-bay': A('sea', 'forest'), 'lavender-sandbar': A('sea', 'meadow'), 'shell-cove': A('sea'), 'sand-point': A('sea'), 'lighthouse-point': A('sea'), 'glow-bay': A('sea'), 'winter-shore': A('sea', '', ''),
};
// 물소리 섞기: base 늘 깔리는 크기 · high 물결이 밀려올 때 더하는 크기 · tone 밝기(Hz) · brook 졸졸
export const WATER_MIX = {
  sea: { base: 0.14, high: 0.24, tone: 330, brook: 0 }, lake: { base: 0.085, high: 0.17, tone: 420, brook: 0 }, river: { base: 0.075, high: 0.15, tone: 440, brook: 0.075 }, brook: { base: 0.05, high: 0.11, tone: 480, brook: 0.12 }, none: { base: 0, high: 0, tone: 330, brook: 0 },
};
export const airOf = place => PLACE_AIR[place] || PLACE_AIR.beach;

// 지금 울 것: 'forest' · 'meadow' · 'cricket' · 'frog' · ''. 비가 오면 새와 벌레는 쉬고(개구리는 이슬비까지), 눈이 오면 모두 쉰다
export function singer(place, { night = 0, hour = 12, rain = 0, weather = 'clear' } = {}) {
  const a = airOf(place); if (weather === 'snow') return '';
  if (night > 0.5) return a.night === 'frog' ? (rain < 0.6 ? 'frog' : '') : rain < 0.3 ? a.night : '';
  return rain < 0.15 && weather !== 'storm' && hour >= 5 && hour < 19 ? a.day : '';
}

// 새 한 마리: 음 몇 개를 미끄러지듯. 숲새는 맑고 느리게, 들새는 짧고 빠르게
function bird(s, kind) {
  const ctx = s.ctx, t = ctx.currentTime + 0.02, R = Math.random, far = 0.4 + R() * 0.6, pan = R() * 1.6 - 0.8;
  const n = kind === 'forest' ? 2 + Math.floor(R() * 3) : 3 + Math.floor(R() * 4), base = kind === 'forest' ? 1900 + R() * 900 : 2900 + R() * 1100, gap = kind === 'forest' ? 0.2 + R() * 0.12 : 0.085 + R() * 0.05, up = R() < 0.5 ? 1.14 : 0.88;
  for (let i = 0; i < n; i++) {
    const w = t + i * gap, f = base * (kind === 'forest' ? [1, 1.19, 0.94, 1.33][(i + n) % 4] : 1 + (R() - 0.5) * 0.16), d = kind === 'forest' ? 0.16 : 0.06;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, w); o.frequency.exponentialRampToValueAtTime(f * up, w + d);
    g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(0.016 * far, w + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, w + d);
    o.connect(g); s.route(g, 'amb', pan, 0.6); o.start(w); o.stop(w + d + 0.02);
  }
}
// 개구리: 낮은 두 음이 떨리는 「개굴」 두어 번
function frog(s) {
  const ctx = s.ctx, t = ctx.currentTime + 0.02, R = Math.random, f = 330 + R() * 190, pan = R() * 1.8 - 0.9, far = 0.35 + R() * 0.65, n = 2 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) {
    const w = t + i * (0.24 + R() * 0.03), o = ctx.createOscillator(), am = ctx.createOscillator(), ag = ctx.createGain(), g = ctx.createGain(), bp = ctx.createBiquadFilter(), v = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, w); o.frequency.linearRampToValueAtTime(f * 1.12, w + 0.14); bp.type = 'bandpass'; bp.frequency.value = f * 2.6; bp.Q.value = 3;
    am.frequency.value = 38; ag.gain.value = 0.5; v.gain.value = 0.5; am.connect(ag); ag.connect(v.gain);
    g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(0.05 * far, w + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, w + 0.17);
    o.connect(bp); bp.connect(v); v.connect(g); s.route(g, 'amb', pan, 0.35); o.start(w); o.stop(w + 0.19); am.start(w); am.stop(w + 0.19);
  }
}
// 귀뚜라미: 짧은 찌르르 세 번 (예전 그대로)
function cricket(s, night) {
  const ctx = s.ctx, t = ctx.currentTime, f = 4100 + Math.random() * 500, pan = Math.random() * 2 - 1;
  for (let i = 0; i < 3; i++) {
    const o = ctx.createOscillator(), g = ctx.createGain(), w = t + i * 0.07;
    o.frequency.value = f; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(0.014 * night, w + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, w + 0.05);
    o.connect(g); s.route(g, 'amb', pan, 0.3); o.start(w); o.stop(w + 0.06);
  }
}
// 다음 차례: 한 번 울면 다음 때를 미리 정한다 (매 프레임 주사위를 굴리면 가장 짧은 간격으로 몰린다)
function due(s, name, sec) { const t = s.ctx.currentTime, k = name + ':next'; if (s.last[k] == null) { s.last[k] = t + sec() * 0.4; return false; } if (t < s.last[k]) return false; s.last[k] = t + sec(); return true; }
// 매 프레임: 때가 되면 하나 운다. 새는 새벽에 잦고 한낮에 뜸하다
export function airTick(s, m) {
  const who = singer(s.place, m), R = Math.random; if (!who) return '';
  if (who === 'cricket') { if (s.gap('cricket', 0.5 + R() * 1.2)) cricket(s, m.night); }
  else if (who === 'frog') { if (due(s, 'frog', () => 1.6 + R() * 5)) frog(s); if (s.gap('cricket', 1.6 + R() * 2)) cricket(s, m.night * 0.7); }
  else if (due(s, 'bird', () => (m.hour < 8 ? 3 + R() * 7 : 8 + R() * 16))) bird(s, who);
  return who;
}
