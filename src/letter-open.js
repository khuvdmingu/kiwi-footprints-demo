// letter-open.js — 편지를 여는 움직임 (2026-12-28)
//
//  지금까지는 모래 위 쪽지를 누르면 쪽지가 사라지고 0.3초 뒤에 다 펴진 카드가 툭 떴다. 이제 누른 그것이 눈앞으로 와서 풀리고 펴진다.
//   · leaf   잎으로 묶은 봉투: 날아와 바로 서고 → 매듭과 잎이 떨어지고 → 덮개가 열리고 → 편지지가 올라와 카드의 편지지 자리에 앉는다
//   · pebble 조약돌과 두루마리: 끈이 풀리고 돌이 굴러 나가고 → 두루마리가 아래로 펼쳐진다
//   · clear · green · amber 유리병: 마개가 빠지고 두루마리가 병목으로 나와 펼쳐진다
//   · box    상자 · 소라: 눈앞에서 두 번 들썩이고 안의 것이 나온다
//
//  올라오는 편지지는 따로 만든 그림이 아니라 카드의 편지지(.paper) 그 자체다. 끝나면 조각만 걷고 카드는 손대지 않은 그대로 남는다.
//  화면은 전부 Web Animations 한 벌이라 언제든 건너뛸 수 있다: 아무 데나 누르거나 단추를 누르면(키보드) 곧바로 다 펴진 카드가 된다.
//  움직임 줄이기를 켰거나, 조각 그림이 아직 없거나, 오래된 브라우저면 부르는 쪽이 예전처럼 바로 카드를 연다(canOpen).
//  조각: assets/letter-parts.webp (tools/make-letter-parts.py 가 이미 있는 그림에서 오려 낸다)
import { PARTS, SHEET, AT } from './letter-parts.js?v=v30.56.0-99fcbd8';

const SRC = 'assets/letter-parts.webp?v=v30.56.0-99fcbd8';
const OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)', INOUT = 'cubic-bezier(0.5, 0, 0.3, 1)', POP = 'cubic-bezier(0.3, 1.4, 0.5, 1)', FALL = 'cubic-bezier(0.5, 0, 0.9, 0.6)';
const HOLD = 260;        // ms: 여는 그 손짓의 끝이 건너뛰기로 읽히지 않게
const AGAIN = 45000;     // ms: 잇달아 여는 편지는 조금 빠르게
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const RETRY = 30000;     // ms: 조각 그림을 못 받았으면(인터넷이 끊김) 이만큼 뒤에 다시. 부르는 쪽이 매 프레임이라 쉬지 않으면 끊긴 동안 내내 조른다
let ready = false, asked = false, retryAt = 0, live = null, lastAt = -Infinity;
// 모래나 물가에 열 것이 생기면 미리 받아 둔다
export function warmLetterOpen() {
  if (asked || performance.now() < retryAt) return; asked = true;
  const im = new Image(); im.src = SRC;
  (im.decode ? im.decode() : new Promise((r, x) => { im.onload = r; im.onerror = x; })).then(() => { ready = im; }, () => { asked = false; retryAt = performance.now() + RETRY; });
}
export const canOpen = how => (how === 'box' || !!ready) && !calm() && !document.hidden && typeof Element.prototype.animate === 'function';
export const opening = () => !!live;
// 다 펴진 모습으로 바로. 카드를 닫거나 다른 것을 열 때도 부른다
//  is-opened = 여는 움직임으로 이미 나타난 카드. 창의 보통 나타남(튀어 오름)이 뒤늦게 한 번 더 돌지 않게 한다.
//  떠 있는 동안(다른 편지로 넘길 때, 옅어지며 닫힐 때) 떼면 그 자리에서 튀어 오르므로 닫힌 뒤에 뗀다(main.js resetFound)
export function finishOpen() { live?.done(); }

// 건너뛰기: 여는 동안의 누름은 모두 여기서 받는다 (아직 보이지 않는 단추가 눌리지 않게). 돌려주는 것 = 다 펴졌다고 알리는 함수
//  누른 손짓은 끝까지(뗌, 클릭) 받는다: 누르고 있는 사이 카드가 다 펴지면 떼면서 오는 클릭이 배경이나 단추에 닿아 방금 온 편지가 닫혔다
export function guardTaps(host, skip) {
  const kinds = ['pointerdown', 'pointerup', 'pointercancel', 'click', 'keydown', 'keyup'], t0 = performance.now();
  let on = true, held = false, late = 0;
  const off = () => { clearTimeout(late); for (const k of kinds) host.removeEventListener(k, take, { capture: true }); };
  const take = e => {
    const { type } = e, down = type === 'pointerdown' || type === 'keydown';
    if (type.startsWith('key') && !['Enter', ' '].includes(e.key)) return;
    if (!on && down && !e.repeat) { off(); return; }   // 다 펴진 뒤의 새 손짓은 카드의 것
    e.preventDefault(); e.stopImmediatePropagation(); held = down;   // 배경(host)에 바로 닿은 누름도 닫기로 읽히지 않게
    if (on) { if ((down || type === 'click') && !e.repeat && performance.now() - t0 > HOLD) skip(); }
    else if (type === 'pointerup') { clearTimeout(late); late = setTimeout(off, 400); }   // 클릭은 뗀 다음에 온다 (안 오는 손짓도 있다)
    else if (!down) off();
  };
  for (const k of kinds) host.addEventListener(k, take, { capture: true });
  return () => { on = false; if (!held) late = setTimeout(off, 60); };   // 누르는 중이면 그 손짓이 끝날 때 뗀다
}

// 조각 하나: k = 화면에서 1칸이 몇 px 인가
function part(name, k) {
  const [x, y, w, h] = PARTS[name], e = document.createElement('i');
  e.style.cssText = `width:${w * k}px;height:${h * k}px;background:url('${SRC}') ${-x * k}px ${-y * k}px / ${SHEET[0] * k}px ${SHEET[1] * k}px no-repeat`;
  return e;
}
const put = (e, x, y, origin) => { e.style.left = x + 'px'; e.style.top = y + 'px'; if (origin) e.style.transformOrigin = origin; return e; };

/** 연다.
 *  host = 카드 창(#found, 이미 보이는 상태) · how = 위의 종류 · from = { x, y, w, turn } 누른 것의 화면 자리(그림 가운데)와 그림 폭(병은 키), 기운 각도(도: 병 · 상자)
 *  src = box 일 때 그 그림 주소 · done() = 다 펴졌을 때(건너뛰었을 때도) · cue(name) = 소리 낼 때('untie' · 'cork' · 'unfold' · 'knock' · 'out') */
export function playOpen({ host, how, from, src, cue = () => {}, done = () => {} }) {
  live?.done();
  const card = host.querySelector('.k-dialog'), paper = host.querySelector('.art .paper');
  if (!card || (how !== 'box' && !paper)) return false;
  host.classList.add('is-opening', 'is-opened');
  const layer = cls => { const d = document.createElement('div'); d.className = 'k-open ' + cls; d.setAttribute('aria-hidden', 'true'); return d; };
  const back = layer('k-open--back'), front = layer('k-open--front');
  host.prepend(back); host.append(front);
  const rate = performance.now() - lastAt < AGAIN ? 1.4 : 1, anims = [], timers = [], t0 = performance.now();
  const go = (el, frames, delay, duration, easing = OUT, fill = 'both') => { const a = el.animate(frames, { delay, duration, easing, fill }); a.playbackRate = rate; anims.push(a); return a; };
  const say = (name, at) => timers.push(setTimeout(() => cue(name), at / rate));
  const at = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top });
  const C = at(card.getBoundingClientRect()), vw = innerWidth, vh = innerHeight;

  // 카드 바탕은 편지지보다 늦게 스며든다: 같은 부품으로 만든 빈 카드를 뒤에 깔고, 진짜 카드는 그동안 바탕 없이
  const base = document.createElement('div'); base.className = 'card k-dialog k-open-card';
  base.style.cssText = `left:${C.l}px;top:${C.t}px;width:${C.w}px;height:${C.h}px`;
  back.append(base);
  const scrim = getComputedStyle(host).backgroundColor;
  go(host, [{ backgroundColor: 'transparent' }, { backgroundColor: scrim }], 0, 320, 'linear');
  const rest = [...card.querySelectorAll(':scope > .art > *')].filter(e => e !== paper).concat([...card.children].filter(e => !e.classList.contains('art')));
  const reveal = t => {
    go(base, [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], t, 260);
    rest.forEach((e, i) => go(e, [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], t + 60 + Math.min(i, 5) * 40, 240, OUT, 'backwards'));
    return t + 60 + Math.min(rest.length, 6) * 40 + 200;
  };
  let end = 0;

  if (how === 'leaf') end = envelope(); else if (how === 'pebble') end = pebble(); else if (how === 'box') end = box(); else end = bottle(how);

  function envelope() {
    const P = at(paper.getBoundingClientRect()), [EW, EH] = AT.env, w = Math.min(232, vw * 0.6, vh * 0.5), k = w / EW, h = EH * k;
    const cx = P.x, cy = Math.min(vh - h * 0.6, Math.max(h * 1.15, P.y + h * 0.3));
    const hold = l => { const d = document.createElement('div'); d.style.cssText = `left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px`; l.append(d); return d; };
    const eb = hold(back), ef = hold(front);
    const bk = part('back', k), inner = put(part('flapIn', k), 0, 0, '50% 0'), pocket = part('pocket', k), flap = put(part('flap', k), 0, 0, '50% 0');
    const kn = `${AT.knot[0] * k}px ${AT.knot[1] * k}px`, twine = put(part('twine', k), 0, 0, kn);
    const bow = put(part('bow', k), AT.bow[0] * k, AT.bow[1] * k, `${(AT.knot[0] - AT.bow[0]) * k}px ${(AT.knot[1] - AT.bow[1]) * k}px`), leaf = put(part('leaf', k), AT.leaf[0] * k, AT.leaf[1] * k);
    bk.className = 'k-open-shade';
    eb.append(bk, inner); ef.append(pocket, flap, twine, bow, leaf);
    // 날아와 바로 선다 → 편지지가 나온 뒤에는 아래로 물러난다
    const f = from.w / AT.art, s0 = AT.envW * f / w, turn = AT.envTurn, dx = from.x + (AT.envC[0] - AT.art / 2) * f - cx, dy = from.y + (AT.envC[1] - AT.art / 2) * f - cy;
    for (const e of [eb, ef]) {
      go(e, [{ transform: `translate(${dx}px, ${dy}px) rotate(${turn}deg) scale(${s0})` }, { transform: `translate(${dx * 0.35}px, ${dy * 0.42 - 18}px) rotate(${turn * 0.5}deg) scale(${s0 + (1 - s0) * 0.7})`, offset: 0.5 }, { transform: 'none' }], 0, 380, 'cubic-bezier(0.3, 0.6, 0.3, 1)');
      go(e, [{ translate: '0 0', opacity: 1 }, { translate: `0 ${h * 0.55}px`, opacity: 0 }], 950, 260, INOUT, 'forwards');
    }
    // 고리가 당겨지고, 끈이 헐거워지며 떨어지고, 잎은 천천히 날린다
    go(bow, [{ transform: 'none' }, { transform: 'scale(1.12) rotate(-6deg)', offset: 0.35 }, { transform: 'scale(0.1) rotate(10deg)', opacity: 0 }], 310, 180, INOUT);
    go(twine, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.07)', opacity: 1, offset: 0.35 }, { transform: `translateY(${h * 0.32}px) scale(1.12) rotate(5deg)`, opacity: 0 }], 390, 230, FALL);
    go(leaf, [{ transform: 'none', opacity: 1 }, { transform: `translate(${w * 0.16}px, ${-h * 0.14}px) rotate(38deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${w * 0.36}px, ${h * 0.42}px) rotate(118deg)`, opacity: 0 }], 370, 700, 'ease-out');
    // 덮개: 앞면이 90도까지, 그다음은 안쪽 면이 편지지 뒤에서 마저 넘어간다
    go(flap, [{ transform: 'perspective(700px) rotateX(0deg)', opacity: 1 }, { transform: 'perspective(700px) rotateX(89deg)', opacity: 1, offset: 0.999 }, { transform: 'perspective(700px) rotateX(89deg)', opacity: 0 }], 560, 110, 'ease-in');
    go(inner, [{ transform: 'perspective(700px) rotateX(91deg)', opacity: 0 }, { transform: 'perspective(700px) rotateX(92deg)', opacity: 1, offset: 0.001 }, { transform: 'perspective(700px) rotateX(180deg)', opacity: 1 }], 670, 170, 'ease-out');
    // 편지지: 주머니 안 → 위로 → 제자리
    const s = Math.min(w * 0.9 / P.w, h * 0.86 / P.h), y0 = cy + h * 0.02 - P.y, y1 = cy - h * 0.98 - P.y;
    const T = (y, z) => `translate(${cx - P.x}px, ${y}px) scale(${z})`;
    go(paper, [{ transform: T(y0, s), opacity: 0 }, { transform: T(y0, s), opacity: 1, offset: 0.02 }, { transform: T(y1, s), opacity: 1, offset: 0.5, easing: 'cubic-bezier(0.4, 0, 0.25, 1)' }, { transform: 'none', opacity: 1 }], 670, 560, 'ease-out', 'backwards');
    go(front, [{ zIndex: 2 }, { zIndex: 0 }], 940, 1, 'step-end', 'forwards');   // 다 빠져나온 편지지는 봉투 앞으로
    say('untie', 330); say('unfold', 690);
    return reveal(1060);
  }

  // 두루마리가 펼쳐진다: 위에 말린 종이가 남고, 아래 두루마리가 내려가며 편지지가 드러난다. (x, y, 폭, 각도)에서 온다
  function unroll(t, r, came) {
    const P = at(paper.getBoundingClientRect()), w = P.w + 28, sx = w / r.w, sy = 34 / r.h, y0 = P.t + 10, y1 = P.t + P.h - 4;
    const place = (x, y, z) => `translate(${x - r.w / 2}px, ${y - r.h / 2}px) ${z}`;
    go(r.el, [{ transform: came }, { transform: place(P.x, y0, `rotate(0deg) scale(${sx}, ${sy * 1.1})`) }], t, 260, INOUT, 'forwards');
    const lip = document.createElement('i'); lip.className = 'k-open-lip'; const [bx, by, bw, bh] = PARTS.bar; void bw;
    lip.style.cssText = `left:${P.l - 4}px;top:${P.t - 5}px;width:${P.w + 8}px;height:12px;background:url('${SRC}') ${-bx * 40}px ${-by * (12 / bh)}px / ${SHEET[0] * 40}px ${SHEET[1] * (12 / bh)}px no-repeat`;
    front.append(lip);
    go(lip, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'scaleY(0.2)' }], t + 230, 560, 'linear');
    const D = 380, ROLL = 'cubic-bezier(0.35, 0, 0.3, 1)';   // 편지지가 드러나는 것과 두루마리가 내려가는 것은 한 박자로
    go(paper, [{ clipPath: 'inset(-12px -12px calc(100% - 10px) -12px)' }, { clipPath: 'inset(-12px -12px 4px -12px)' }], t + 260, D, ROLL, 'backwards');
    go(paper, [{ opacity: 0 }, { opacity: 0 }], 0, t + 260, 'linear', 'none');
    go(r.el, [{ transform: place(P.x, y0, `scale(${sx}, ${sy * 1.1})`) }, { transform: place(P.x, y1, `scale(${sx}, ${sy * 0.62})`) }], t + 260, D, ROLL, 'forwards');
    go(r.el, [{ transform: place(P.x, y1, `scale(${sx}, ${sy * 0.62})`), opacity: 1 }, { transform: place(P.x, y1, `scale(${sx}, ${sy * 0.1})`), opacity: 0 }], t + 260 + D, 130, 'ease-in', 'forwards');
    say('unfold', t + 250);
    return reveal(t + 420);
  }
  function rollAt(k) { const [, , w, h] = PARTS.roll, el = put(part('roll', k), 0, 0, '50% 50%'); return { el, w: w * k, h: h * k }; }

  function pebble() {
    const P = at(paper.getBoundingClientRect()), k = Math.min(180, P.w * 0.64) / PARTS.roll[2], r = rollAt(k), cx = P.x, cy = P.t + P.h * 0.3;
    const f = from.w / AT.art, g = k * 4.05;   // 모래 위 그림 한 칸 → 화면 px, 눈앞에서 커지는 비율
    const stone = put(part('stone', g / 3), 0, 0, '50% 50%'), sw = PARTS.stone[2] * g / 3, sh = PARTS.stone[3] * g / 3;
    const rib = put(part('ribbon', k), 0, 0, `${r.w / 2 - AT.ribbonAt[0] * k}px ${r.h / 2 - AT.ribbonAt[1] * k}px`);
    front.append(stone, r.el, rib);
    // 원본 그림(300칸)에서 돌과 두루마리의 가운데
    const S = AT.stoneC.map(v => v - AT.art / 2), R = AT.rollC.map(v => v - AT.art / 2), lean = AT.rollTurn;
    const rs = (x, y, a, z) => `translate(${x - r.w / 2}px, ${y - r.h / 2}px) rotate(${a}deg) scale(${z})`;
    const bs = (x, y, a, z) => `translate(${x - r.w / 2 + AT.ribbonAt[0] * k}px, ${y - r.h / 2 + AT.ribbonAt[1] * k}px) rotate(${a}deg) scale(${z})`;
    const ss = (x, y, a, z) => `translate(${x - sw / 2}px, ${y - sh / 2}px) rotate(${a}deg) scale(${z})`;
    const z0 = f / g, arc = 'cubic-bezier(0.3, 0.6, 0.3, 1)';
    go(stone, [{ transform: ss(from.x + S[0] * f, from.y + S[1] * f, 0, z0) }, { transform: ss(cx + S[0] * g, cy + S[1] * g, 0, 1) }], 0, 360, arc);
    go(r.el, [{ transform: rs(from.x + R[0] * f, from.y + R[1] * f, lean, z0) }, { transform: rs(cx + R[0] * g, cy + R[1] * g, lean, 1) }], 0, 360, arc);
    go(rib, [{ transform: bs(from.x + R[0] * f, from.y + R[1] * f, lean, z0) }, { transform: bs(cx + R[0] * g, cy + R[1] * g, lean, 1) }], 0, 360, arc);
    // 끈이 느슨해져 떨어지고, 돌은 왼쪽으로 굴러 나간다
    go(rib, [{ transform: bs(cx + R[0] * g, cy + R[1] * g, lean, 1), opacity: 1 }, { transform: bs(cx + R[0] * g, cy + R[1] * g - 2, lean - 4, 1.16), opacity: 1, offset: 0.3 }, { transform: bs(cx + R[0] * g + 16, cy + R[1] * g + 64, 14, 1.05), opacity: 0 }], 360, 320, FALL, 'forwards');
    go(stone, [{ transform: ss(cx + S[0] * g, cy + S[1] * g, 0, 1), opacity: 1 }, { transform: ss(cx - Math.max(150, P.w * 0.6), cy + 46, -120, 0.9), opacity: 0 }], 450, 420, 'cubic-bezier(0.5, 0, 0.6, 1)', 'forwards');
    say('untie', 370);
    return unroll(560, r, rs(cx + R[0] * g, cy + R[1] * g, lean, 1));
  }

  function bottle(kind) {
    const P = at(paper.getBoundingClientRect()), A = AT[kind], [, , bw, bh] = PARTS[kind], k = Math.min(200, vh * 0.34) / bh, w = bw * k, h = bh * k;
    const cx = P.x, cy = Math.min(vh - h * 0.55, Math.max(h * 0.95, P.y + h * 0.12)), mx = cx - w / 2 + A.mouth[0] * k, my = cy - h / 2 + A.mouth[1] * k;
    const glass = put(part(kind, k), 0, 0, '50% 50%'), cork = put(document.createElement('div'), 0, 0, `${w / 2 - A.cork[0] * k}px ${h / 2 - A.cork[1] * k}px`), stop = part(kind + 'Cork', k);
    cork.append(stop);
    const rk = h * 0.56 / PARTS.roll[2], r = rollAt(rk), rib = put(part('ribbon', rk), 0, 0, `${r.w / 2 - AT.ribbonAt[0] * rk}px ${r.h / 2 - AT.ribbonAt[1] * rk}px`);
    // 두루마리는 처음엔 유리 뒤(병 안), 병목을 나온 뒤에는 카드 앞
    back.append(r.el, rib); front.append(glass, cork);
    const z0 = from.w / h, arc = 'cubic-bezier(0.3, 0.6, 0.3, 1)';
    const gs = (x, y, a, z) => `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${a}deg) scale(${z})`;
    const cs = (x, y, a, z) => `translate(${x - w / 2 + A.cork[0] * k}px, ${y - h / 2 + A.cork[1] * k}px) rotate(${a}deg) scale(${z})`;
    // 병 안에서 두루마리의 자리: 병을 따라 기울고 함께 커진다
    const inY = h * 0.12, rad = from.turn * Math.PI / 180;
    const rs = (x, y, a, z) => `translate(${x - r.w / 2}px, ${y - r.h / 2}px) rotate(${a}deg) scale(${z})`;
    const bs = (x, y, a, z) => `translate(${x - r.w / 2 + AT.ribbonAt[0] * rk}px, ${y - r.h / 2 + AT.ribbonAt[1] * rk}px) rotate(${a}deg) scale(${z})`;
    const x0 = from.x - Math.sin(rad) * inY * z0, yy = from.y + Math.cos(rad) * inY * z0;
    go(glass, [{ transform: gs(from.x, from.y, from.turn, z0) }, { transform: gs(cx, cy, 0, 1) }], 0, 370, arc);
    go(cork, [{ transform: cs(from.x, from.y, from.turn, z0) }, { transform: cs(cx, cy, 0, 1) }], 0, 370, arc);
    go(r.el, [{ transform: rs(x0, yy, from.turn - 90, z0) }, { transform: rs(cx, cy + inY, -90, 1) }], 0, 370, arc);
    go(rib, [{ transform: bs(x0, yy, from.turn - 90, z0) }, { transform: bs(cx, cy + inY, -90, 1) }], 0, 370, arc);
    // 마개: 한 번 비틀리고 퐁
    go(cork, [{ transform: cs(cx, cy, 0, 1), opacity: 1 }, { transform: cs(cx, cy + 1, 0, 1), opacity: 1, offset: 0.28, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' }, { transform: cs(cx + 26, cy - h * 0.4, 0, 1), opacity: 1, offset: 0.66, easing: 'ease-in' }, { transform: cs(cx + 52, cy - h * 0.2, 0, 1), opacity: 0 }], 360, 500, 'linear', 'forwards');
    go(stop, [{ transform: 'none' }, { transform: 'rotate(7deg)', offset: 0.24 }, { transform: 'rotate(200deg)' }], 360, 500, 'ease-out', 'forwards');
    // 두루마리가 병목으로 나온다. 병목보다 굵지 않게 잠깐 홀쭉해진다
    const thin = Math.min(1, (PARTS[kind + 'Cork'][2] * k * 0.62) / r.h), up = my - r.w * 0.62;
    const out = [[rs, r.el], [bs, rib]];
    for (const [fn, el] of out) go(el, [{ transform: fn(cx, cy + inY, -90, 1) }, { transform: fn(mx, my + r.w * 0.5, -90, `1, ${thin}`), offset: 0.45 }, { transform: fn(mx, up, -90, `1, ${thin}`) }], 480, 320, INOUT, 'forwards');
    go(rib, [{ opacity: 1 }, { opacity: 0 }], 740, 60, 'linear', 'forwards');
    go(glass, [{ translate: '0 0', opacity: 1 }, { translate: `0 ${h * 0.4}px`, opacity: 0 }], 780, 260, INOUT, 'forwards');
    // 병목을 다 나오면 카드 앞 겹의 두루마리가 이어받는다 (뒤 겹에 두면 펴지는 편지지에 가려진다)
    const r2 = rollAt(rk); front.append(r2.el);
    go(r.el, [{ opacity: 1 }, { opacity: 0 }], 800, 1, 'step-end', 'forwards'); go(r2.el, [{ opacity: 0 }, { opacity: 1 }], 799, 1, 'step-end', 'both');
    say('cork', 480);
    return unroll(800, r2, rs(mx, up, -90, `1, ${thin}`));
  }

  // 상자 · 소라: 들고 와서 두 번 들썩, 안의 것이 튀어나온다
  function box() {
    const art = card.querySelector('.art > img, .art > i') || card, A = at(art.getBoundingClientRect()), w = Math.min(150, vw * 0.42);
    const im = document.createElement('img'); im.src = src; im.alt = ''; im.style.cssText = `width:${w}px;height:${w}px;object-fit:contain`;
    front.append(im);
    const bt = (x, y, a, z, sy = z) => `translate(${x - w / 2}px, ${y - w / 2}px) rotate(${a}deg) scale(${z}, ${sy})`, z0 = from.w / w, X = A.x, Y = A.y;
    go(im, [{ transform: bt(from.x, from.y, from.turn, z0) }, { transform: bt(X, Y, 0, 1) }], 0, 360, 'cubic-bezier(0.3, 0.6, 0.3, 1)');
    go(im, [{ transform: bt(X, Y, 0, 1), opacity: 1 }, { transform: bt(X, Y - 6, -5, 1.03), offset: 0.2 }, { transform: bt(X, Y, 0, 1.04, 0.95), offset: 0.38 }, { transform: bt(X, Y - 8, 6, 1.04), offset: 0.6 }, { transform: bt(X, Y + 3, 0, 1.1, 0.88), opacity: 1, offset: 0.82 }, { transform: bt(X, Y, 0, 1.18, 1.18), opacity: 0 }], 380, 480, 'ease-in-out', 'forwards');
    if (art !== card) go(art, [{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 790, 320, POP, 'backwards');
    const i = rest.indexOf(art); if (i >= 0) rest.splice(i, 1);
    say('knock', 420); say('knock', 610); say('out', 800);
    return Math.max(reveal(860), 1120);
  }

  const opened = guardTaps(host, () => me.done());
  const me = {
    done() {
      if (live !== me) return; live = null; lastAt = performance.now();
      for (const t of timers) clearTimeout(t);
      for (const a of anims) a.cancel();
      back.remove(); front.remove(); host.classList.remove('is-opening');
      opened(); done();
    },
  };
  live = me;
  timers.push(setTimeout(() => me.done(), end / rate + 40));
  return true;
}

// 이미 읽은 편지를 다시 꺼낼 때: 접힌 편지지가 가볍게 펴진다
export function unfoldAgain(paper) {
  if (!paper || calm() || typeof paper.animate !== 'function') return;
  paper.animate([{ transform: 'perspective(900px) rotateX(-72deg)', opacity: 0.2 }, { transform: 'perspective(900px) rotateX(9deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: OUT });
}

// 처음 읽은 편지를 닫으면 접힌 편지가 바구니로 들어간다: 어디에 남는지 보이게
export function tuckAway(paper, basket, cue = () => {}) {
  if (!paper || !basket || !ready || calm() || typeof basket.animate !== 'function') return false;
  const p = paper.getBoundingClientRect(), b = basket.getBoundingClientRect();
  if (!p.width || !b.width || b.bottom < 0 || b.top > innerHeight || getComputedStyle(basket).visibility === 'hidden') return false;
  const w = 92, k = w / AT.env[0], h = AT.env[1] * k, e = document.createElement('div');
  e.className = 'k-open k-open--tuck'; e.setAttribute('aria-hidden', 'true'); e.style.width = w + 'px'; e.style.height = h + 'px';
  e.append(part('pocket', k), part('flap', k)); document.body.append(e);
  const x0 = p.left + p.width / 2 - w / 2, y0 = p.top + p.height / 2 - h / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
  const a = e.animate([
    { transform: `translate(${x0}px, ${y0}px) scale(1.5, 1.1)`, opacity: 0 },
    { transform: `translate(${x0}px, ${y0 - 6}px) scale(1)`, opacity: 1, offset: 0.26 },
    { transform: `translate(${x0 + (x1 - x0) * 0.62}px, ${y0 + (y1 - y0) * 0.8}px) rotate(10deg) scale(0.62)`, opacity: 1, offset: 0.72 },
    { transform: `translate(${x1}px, ${y1}px) rotate(16deg) scale(0.24)`, opacity: 0.4 },
  ], { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.5, 1)' });
  a.finished.then(() => {
    cue();
    basket.animate([{ scale: '1' }, { scale: '1.16', offset: 0.35 }, { scale: '0.96', offset: 0.7 }, { scale: '1' }], { duration: 320, easing: 'ease-out' });
  }, () => {}).then(() => e.remove());
  return true;
}
