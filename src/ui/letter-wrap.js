// letter-wrap.js — 편지 꾸러미 (시험, 2026-12-28 사용자: 「편지 열 때 이런 그래픽과 느낌으로 넣는 것 고려해 봐」)
//  처음 여는 편지가 실로 묶인 종이 꾸러미로 온다. 실을 당기면 매듭이 풀리고, 두 날개가 열리고, 편지가 올라온다.
//  주소에 ?wrap=1 을 붙일 때만 켜진다(main.js). 다시 읽는 편지는 바로 열린다. ?wrap=all 은 다시 읽을 때도.
//  움직임 줄이기를 켰으면 당김 없이 흐려지며 바로 열린다. Enter·눌러 열기·Esc 로 닫기도 된다.
const NS = 'http://www.w3.org/2000/svg', W = 248, H = 340, KX = 100, KY = 168;   // 꾸러미 크기와 매듭 자리
const PULL = 96;                                                                  // 이만큼(px) 당기면 풀린다
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const svg = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const mix = (a, b, t) => a + (b - a) * t, clamp = v => Math.max(0, Math.min(1, v)), ease = t => 1 - (1 - t) ** 3;

// 당긴 정도 p(0 묶임 ~ 1 풀림)와 흘러내린 정도 q(0~1)로 실의 모양을 정한다 → 길마다 하나씩
export function twine(p, q = 0, dx = 0, dy = 0) {
  const s = 1 - p, k = [KX, KY], drop = q * q * 150, out = [];
  // 가로로 두른 실: 풀리면 매듭에서 갈라져 양쪽으로 미끄러진다
  const gap = q * 1.05, l = mix(k[0], -14, clamp(gap)), r = mix(k[0], W + 14, clamp(gap));
  out.push(['band', `M-1 ${KY + 5} Q${l * 0.5} ${KY + 4 + q * 26} ${l} ${KY + drop * 0.35}`, `M${W + 1} ${KY - 9} Q${mix(W, r, 0.5)} ${KY - 4 + q * 26} ${r} ${KY + drop * 0.35}`]);
  // 고리 둘과 늘어진 끝 둘. 오른쪽 끝을 당기면 고리가 매듭 속으로 빨려 들어간다
  if (q < 1) {
    const y = k[1] + drop, a = 1 - q;
    if (s > 0.02) out.push(['loop', `M${k[0]} ${y} C${k[0] - 26 * s} ${y - 46 * s} ${k[0] - 78 * s} ${y - 40 * s} ${k[0] - 62 * s} ${y - 10 * s} S${k[0] - 18 * s} ${y + 8 * s} ${k[0]} ${y}`,
      `M${k[0]} ${y} C${k[0] + 20 * s} ${y - 50 * s} ${k[0] + 66 * s} ${y - 48 * s} ${k[0] + 56 * s} ${y - 14 * s} S${k[0] + 16 * s} ${y + 8 * s} ${k[0]} ${y}`]);
    const ex = k[0] + 30 + dx, ey = y + 92 + dy + p * 40, slack = 1 - clamp(dy / 60);
    out.push(['tail', `M${k[0]} ${y} C${k[0] - 20 * a} ${y + 22} ${k[0] + 6 * a} ${y + 46} ${k[0] - 22 * a} ${y + 84 - p * 34}`, `M${k[0]} ${y} C${k[0] + 26 * slack} ${y + 20} ${mix(ex, k[0], 0.5) - 14 * slack} ${y + 60} ${ex} ${ey}`]);
  }
  return out;
}

const BLOOMS = { thrift: '', blossom: ' blossom' };   // assets/flower.webp · petals.webp 5번 칸

export function wrapLetter(host, { to, from, bloom = 'thrift', onUnfold = () => {}, onDone = () => {}, onDismiss = () => {} }) {
  const keyboard = !!document.activeElement?.matches?.(':focus-visible') && !host.querySelector('.k-dialog')?.matches(':focus');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = el('div', 'k-wrap'), pkt = el('div', 'k-wrap-pack'), tilt = el('div', 'k-wrap-tilt'); let state = 'tied', p = 0, raf = 0;
  const sheet = el('div', 'k-wrap-sheet'), back = el('div', 'k-wrap-back');
  const face = (cls, d) => { const f = el('div', cls), g = svg('svg', { viewBox: `0 0 152 ${H}`, 'aria-hidden': 'true' }); g.append(svg('path', { d })); f.append(g); return f; };
  // 한지 같은 결: 짧은 섬유 몇 올과 가장자리의 접힌 그늘
  const paper = (f, d, side) => { const g = f.lastChild.firstChild, id = 'kw' + side, lg = svg('linearGradient', { id, x1: side === 'l' ? 1 : 0, x2: side === 'l' ? 0 : 1 }), cp = svg('clipPath', { id: id + 'c' }); lg.append(svg('stop', { offset: 0, 'stop-color': '#7a5a30', 'stop-opacity': 0.2 }), svg('stop', { offset: 0.16, 'stop-color': '#7a5a30', 'stop-opacity': 0 }), svg('stop', { offset: 0.9, 'stop-color': '#7a5a30', 'stop-opacity': 0 }), svg('stop', { offset: 1, 'stop-color': '#7a5a30', 'stop-opacity': 0.16 })); cp.append(svg('path', { d }));
    const df = svg('defs', {}), fb = svg('g', { class: 'fiber', 'clip-path': `url(#${id}c)` }); df.append(lg, cp); let r = side === 'l' ? 7 : 11; const R = n => { r = (r * 16807) % 2147483647; return r / 2147483647 * n; };
    for (let i = 0; i < 44; i++) { const x = R(152), y = R(H), a = R(6.28), n = 5 + R(12); fb.append(svg('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * n / 2 + R(4)).toFixed(1)} ${(Math.sin(a) * n / 2 + R(4)).toFixed(1)} ${(Math.cos(a) * n).toFixed(1)} ${(Math.sin(a) * n).toFixed(1)}` })); }
    g.append(df, fb, svg('path', { d, class: 'fold', style: `fill:url(#${id})` })); };
  const flap = (side, d) => { const f = el('div', 'k-wrap-flap ' + side); f.append(face('in', d), face('out', d)); paper(f, d, side[0]); return f; };
  const L = flap('left', 'M0 0H128C148 84 150 214 132 276C120 318 84 340 44 340H0Z'), R = flap('right', 'M152 0H24C4 84 2 214 20 276C32 318 68 340 108 340H152Z');
  const shade = face('k-wrap-shade', 'M152 0H24C4 84 2 214 20 276C32 318 68 340 108 340H152Z');   // 오른쪽 날개가 왼쪽에 드리운 그늘
  // 키위가 배달했다: 날개에 찍힌 발자국 셋
  const prints = svg('svg', { viewBox: '0 0 72 60', class: 'k-wrap-prints', 'aria-hidden': 'true' });
  for (const [x, y, a] of [[12, 46, 58], [34, 38, 66], [54, 18, 52]]) prints.append(svg('path', { d: 'M0 6V-7M0 2 L-6 -5M0 2 L6 -5', transform: `translate(${x} ${y}) rotate(${a})` }));
  L.lastChild.append(prints);
  const names = el('div', 'k-wrap-names'); names.append(el('b', '', to), el('span', '', from)); R.lastChild.append(names);
  const rope = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'k-wrap-twine', 'aria-hidden': 'true' });
  const flower = el('div', 'k-wrap-bloom' + BLOOMS[bloom]);
  const btn = el('button', 'k-wrap-open k-btn--primary', '열기'); btn.type = 'button'; btn.setAttribute('aria-label', `${from} 보낸 편지, 실을 당겨 열기`);
  const hint = el('p', 'k-wrap-hint', calm ? '편지가 왔어요' : '실을 아래로 당겨 보세요');
  const top = el('div', 'k-wrap-tilt k-wrap-top');   // 실과 꽃은 열리는 날개에 잘리지 않게 위층에
  tilt.append(back, sheet, L, shade, R); top.append(flower, rope); pkt.append(tilt, top); box.append(pkt, hint, btn);
  const paint = (q = 0, dx = 0, dy = 0) => {
    rope.textContent = '';
    for (const [kind, ...ds] of twine(p, q, dx, dy)) for (const d of ds) for (const c of ['shade', 'core', 'ply']) rope.append(svg('path', { d, class: `${c} ${kind}`, ...(c === 'shade' ? { transform: 'translate(1.5 3)' } : {}) }));
    if (q < 0.5 && p < 0.98) rope.append(svg('ellipse', { cx: KX, cy: KY, rx: 5.5, ry: 4.5, class: 'knot' }));
    rope.style.opacity = q > 0.6 ? String(1 - (q - 0.6) / 0.4) : '';
  };
  const run = (ms, step, then) => { const t0 = performance.now(); cancelAnimationFrame(raf); const go = now => { if (!box.isConnected) return; const t = clamp((now - t0) / ms); step(t); if (t < 1) raf = requestAnimationFrame(go); else then?.(); }; raf = requestAnimationFrame(go); };
  const anim = (e, frames, ms, delay = 0, easing = 'cubic-bezier(.3, .7, .3, 1)') => e.animate(frames, { duration: ms, delay, easing, fill: 'both' });
  const finish = () => { if (state === 'done') return; state = 'done'; box.remove(); host.classList.remove('wrapped'); onDone(); };
  const reveal = () => { host.classList.remove('wrapped'); host.classList.add('unwrapped'); };
  function unwrap(from0 = p, dx = 0, dy = 0) {
    if (state !== 'tied') return; state = 'open'; box.classList.add('opening'); btn.disabled = true;
    if (calm) { onUnfold(); reveal(); anim(box, [{ opacity: 1 }, { opacity: 0 }], 160).finished.then(finish, finish); return; }
    run(320 * (1 - from0) + 80, t => { p = mix(from0, 1, ease(t)); paint(0, dx * (1 - t), mix(dy, PULL, ease(t))); }, () => {
      run(520, t => paint(t, 0, PULL * (1 - t)));
      anim(flower, [{ transform: getComputedStyle(flower).transform }, { transform: 'translate(20px, 36px) rotate(38deg)', offset: 0.45 }, { transform: 'translate(52px, 220px) rotate(74deg)', opacity: 0 }], 900, 60, 'cubic-bezier(.4, .1, .7, 1)');
      onUnfold();
      anim(R, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(158deg)' }], 640, 260, 'cubic-bezier(.45, 0, .2, 1)');
      anim(L, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-158deg)' }], 640, 400, 'cubic-bezier(.45, 0, .2, 1)');
      anim(shade, [{ opacity: 1 }, { opacity: 0 }], 260, 260);
      anim(sheet, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-36px) scale(1.06)' }], 520, 760);
      anim(pkt, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.12)' }], 300, 1240, 'ease-out').finished.then(finish, finish);
      setTimeout(() => { if (state === 'open') reveal(); }, 1200);   // 편지 카드가 꾸러미 뒤에서 이어 받는다
    });
  }
  // 끈을 잡고 아래로 당긴다. 덜 당기고 놓으면 도로 묶인다
  let grab = null;
  pkt.addEventListener('pointerdown', e => { if (state !== 'tied' || calm) return; grab = { x: e.clientX, y: e.clientY, moved: false }; try { pkt.setPointerCapture(e.pointerId); } catch { /* 가짜 포인터 */ } });
  pkt.addEventListener('pointermove', e => { if (!grab || state !== 'tied') return; const dy = Math.max(0, e.clientY - grab.y), dx = Math.max(-40, Math.min(40, e.clientX - grab.x)); if (dy > 4) grab.moved = true; p = clamp(dy / PULL) * 0.94; paint(0, dx * 0.6, dy); if (dy >= PULL) { grab = null; unwrap(p, dx * 0.6, dy); } });
  const drop = () => { if (!grab || state !== 'tied') return; const g = grab, p0 = p; grab = null; if (!g.moved || p0 > 0.6) { unwrap(p0); return; } run(260, t => { p = p0 * (1 - ease(t)); paint(0, 0, p * PULL); }); };
  pkt.addEventListener('pointerup', drop); pkt.addEventListener('pointercancel', () => { if (grab) { grab.moved = true; p = Math.min(p, 0.5); drop(); } });
  btn.addEventListener('click', () => unwrap());
  // 누른 손을 떼며 오는 click 이 뒤 배경에 닿으면 카드가 닫힌다 → 꾸러미가 덮고 있는 동안 여기서 받는다. 바깥(배경)을 누르면 지금 카드처럼 닫는다
  box.addEventListener('click', e => { e.stopPropagation(); if (e.target === box && state === 'tied') onDismiss(); });
  paint(); host.classList.remove('unwrapped'); host.classList.add('wrapped'); host.append(box);
  // 키보드로 열었을 때만 단추에 초점(테두리)을 둔다. 손으로 열었으면 꾸러미가 초점을 받고 Enter·스페이스로도 열린다
  if (keyboard) btn.focus({ preventScroll: true }); else { box.tabIndex = -1; box.focus({ preventScroll: true }); }
  box.addEventListener('keydown', e => { if (e.target === box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); unwrap(); } });
  if (!calm) anim(pkt, [{ opacity: 0, transform: 'translateY(16px) rotate(2deg)' }, { opacity: 1, transform: 'none' }], 420);
  return { remove: () => { state = 'done'; cancelAnimationFrame(raf); box.remove(); host.classList.remove('wrapped', 'unwrapped'); } };
}
