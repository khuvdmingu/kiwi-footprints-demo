// act-cues.js — v30.43 세상에 반응하는 키위 동작 (2026-11-29)
//  지금까지 키위는 별똥별·누름·집중 끝·손님에만 반응했다. 물가 생물·잠자리·갈매기·날씨에도 몸짓으로 답하게 한다.
//   · 작은 게·소라게가 가까이 오면 → 움찔(wary): 뒤로 몸을 뺐다가 부리로 조심스레 콕
//   · 잠자리 떼가 가까이 오면 → 따라보기(follow): 고개를 들어 부리 끝으로 좇다가 갸웃
//   · 갈매기가 울면 → 가까운 키위 하나가 따라 울기(call) — 소리는 sound.call (휘파람 2~3번)
//   · 물가에 가까운 키위는 가끔 → 물 마시기: 물가로 걸어가 땅 파기(probe)로 부리를 담그고 이어서 꿀꺽(gulp)
//   · 비가 그치면 → 안도의 숨(sigh) · 손님이 오면 → 한 마리는 인사(bow), 나머지는 두리번
//   · 비가 오기 시작하면 → 고개 젓기(no) · 글을 보내면 → 구경하던 키위가 끄덕(yes) · 빠르게 세 번 누르면 간지럼(tickle), 다섯 번부터 고개 젓기
//   · 킁킁·땅 파기 뒤엔 가끔 부리 닦기(beakwipe) — 햇볕 쬐기(sunbathe)·헛디딤(trip)은 acts.js 쉬는 동작 가중치
//   · 둘이 가까이 있으면 → 마주 보고 주고받기(duet, 2026-12-28): 인사에 인사, 노래에 춤, 하품은 옮는다
//  변형으로 붙은 것(acts.js variantOf): 부끄러움 = 숨기 · 빙글 = 통통 · 노래 = 울음 — 같은 사건에서 모습만 무작위로 바뀐다
//  눈송이 받아먹기(snowcatch)·밤 울음(call)·딸꾹(hiccup)은 acts.js 의 쉬는 동작 가중치로 고른다 (사건 없음).
//  main.js 는 매 프레임 cueTick 과 사건 함수(gullCalled·guestsCame)·onCueAct 만 부른다. 그림 자리 값은 acts.js.
import { ACTS } from './acts.js?v=v30.54.0-144554e';

const rnd = (a, b) => a + Math.random() * (b - a);
const IDLE = ['idle', 'free', 'wander'];
const ready = k => !k.gone && !k.asleep && !k.job && !k.focus && !k.flying && !k.busy && !k.boarding && !k.photoAt && IDLE.includes(k.state) && !k.cueChain;
const has = id => !!ACTS[id];
const SHY = ['crab', 'hermit'];   // 키위가 움찔하는 물가 생물 (모래 위를 걷는 것만)

const T = { wary: 0, follow: 0, drink: 25, sigh: 0, no: 0, prints: 0, duet: 14 };   // 다음에 그 반응을 허락하는 시각(초, cueTick 누적)
let clock = 0, wetPeak = 0, lastWet = 0;

// 가장 가까운 한가한 키위 (거리 상한은 키위 몸 크기 k 의 배수)
function nearest(kiwis, x, y, reach) {
  let best = null, bd = Infinity;
  for (const k of kiwis) {
    if (!ready(k)) continue;
    const d = Math.hypot(k.x - x, k.y - y) / (k.k || 1);
    if (d < reach && d < bd) { bd = d; best = k; }
  }
  return best;
}
const faceTo = (k, x) => { k.face = x >= k.x ? 1 : -1; };

// 동작을 이어서: 첫 동작을 시작했고, 그것이 끝나 한가해지면 다음 것 (중간에 도망·일감이 끼면 그만)
function chain(k, ids, walkFirst = false) {
  k.cueChain = { ids: ids.slice(), saw: false, until: clock + 20, walk: walkFirst };
  if (!walkFirst) { if (k.act(ids[0])) k.cueChain.saw = true; k.cueChain.ids.shift(); }
}
function runChains(kiwis) {
  for (const k of kiwis) {
    const c = k.cueChain;
    if (!c) continue;
    if (k.gone || k.job || k.state === 'flee' || clock > c.until) { k.cueChain = null; continue; }
    if (c.walk) {   // digAt 로 걸어가 첫 동작을 하는 중 — 그 동작이 시작되면 본 것으로
      if (k.state === 'act' && k.actId === c.ids[0]) { c.walk = false; c.saw = true; c.ids.shift(); }
      continue;
    }
    if (k.state === 'act') continue;
    const next = c.ids.shift();
    if (!next || !c.saw) { k.cueChain = null; continue; }
    if (!k.act(next)) k.cueChain = null;
    else if (!c.ids.length) k.cueChain = null;
  }
}

// 둘이 마주 보고 주고받기: [먼저, 답] · 답은 앞 동작이 반쯤 지났을 때. 밤에는 졸린 것만
export const DUETS = [['bow', 'bow'], ['sing', 'groove'], ['nuzzle', 'joy'], ['tilt', 'tilt'], ['giggle', 'giggle'], ['sneeze', 'startle'], ['ideapop', 'yes'], ['yawn', 'yawn']];
const NIGHT_DUETS = [['yawn', 'yawn'], ['nuzzle', 'nuzzle'], ['doze', 'nuzzle']];
export function duetPair(kiwis, reach = 2.4) {
  const free = kiwis.filter(ready); let best = null, bd = reach;
  for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
    const a = free[i], b = free[j], k = a.k || 1, d = Math.hypot(a.x - b.x, a.y - b.y) / k;
    if (d > 0.7 && d < bd && Math.abs(a.y - b.y) < k) { bd = d; best = Math.random() < 0.5 ? [a, b] : [b, a]; }   // 너무 겹치면 하나로 보이고, 위아래로 떨어지면 마주 보는 것 같지 않다
  }
  return best;
}
function duet(kiwis, night, reach) {
  const p = duetPair(kiwis, reach); if (!p) return false;
  const list = (night > 0.6 ? NIGHT_DUETS : DUETS).filter(x => x.every(has)), d = list[Math.floor(Math.random() * list.length)]; if (!d) return false;
  const [a, b] = p; faceTo(a, b.x); faceTo(b, a.x);
  if (!a.act(d[0])) return false;
  const wait = ACTS[d[0]].n / ACTS[d[0]].fps * rnd(0.35, 0.5);
  b.state = 'idle'; b.timer = wait + 0.6; b.v = 0; b.later(d[1], wait); return true;   // 답할 때까지 마주 보고 서 있는다
}

// 매 프레임 — o = { kiwis, critters, darters, beach, mood, water }
//  water: 이 장소에 물가선이 있는가 (모래 정원처럼 갈퀴로 지우는 곳은 false)
export function cueTick(dt, o) {
  clock += dt;
  const { kiwis } = o;
  runChains(kiwis);

  // 글씨를 다 쓴 키위: 일감이 끝난 순간 가끔(15초에 한 번까지) 뒤돌아 자기 발자국을 보고 끄덕 (v30.53)
  for (const k of kiwis) {
    if (k._job && !k.job && !k.gone && has('footprints') && clock > T.prints && Math.random() < 0.3) { k.later('footprints', rnd(0.4, 1.2)); T.prints = clock + 15; }
    k._job = k.job;
  }

  // 게·소라게: 모래 위에 나와 있는 것이 키위 1.6 몸 안으로 오면
  if (has('wary') && clock > T.wary && o.critters?.tracks) {
    for (const t of o.critters.tracks) {
      if (!SHY.includes(t.kind)) continue;
      for (const c of t.list || []) {
        if (c.st !== 'up') continue;
        const k = nearest(kiwis, c.x, c.y, 1.6);
        if (k) { faceTo(k, c.x); k.act('wary'); T.wary = clock + rnd(14, 26); break; }
      }
      if (clock < T.wary) break;
    }
  }

  // 잠자리 떼: 떼 가운데가 키위 3 몸 안이면 그 키위가 고개로 좇는다 (떼 하나에 한두 번)
  const sw = o.darters?.swarm;
  if (has('follow') && sw && clock > T.follow) {
    const k = nearest(kiwis, sw.x, sw.y, 3 + (sw.r || 0) / ((kiwis[0]?.k) || 40));
    if (k) { faceTo(k, sw.x); k.act('follow'); T.follow = clock + rnd(12, 22); }
  }

  // 둘이 주고받기: 35~80초에 한 번. 마땅한 둘이 없으면 6초 뒤에 다시 본다
  if (clock > T.duet) T.duet = clock + (duet(kiwis, o.mood?.night || 0) ? rnd(35, 80) : 6);

  // 물 마시기: 70~140초에 한 번, 물가선에서 3 몸 안의 한가한 키위를 물가로 보내 부리를 담그고 꿀꺽
  if (o.water && clock > T.drink && o.beach?.edge) {
    T.drink = clock + rnd(70, 140);
    sendToDrink(kiwis, o.beach, 3);
  }

  // 비가 오기 시작하면: 빗줄기가 0.3 을 넘는 순간 한두 마리가 고개를 젓는다 (아니 — 싫어, 비)
  const wet = o.mood?.wet || 0;
  if (has('no') && lastWet < 0.3 && wet >= 0.3 && clock > T.no) {
    let n = 0;
    for (const k of kiwis) if (ready(k) && n < 2 && Math.random() < 0.5) { k.later('no', rnd(0.3, 2)); n++; }
    T.no = clock + 120;
  }
  lastWet = wet;
  // 비가 그치면: 많이 오던 비가 거의 멎은 순간 두세 마리가 후 — 안도의 숨
  wetPeak = Math.max(wetPeak * Math.pow(0.5, dt / 120), wet);
  if (has('sigh') && wetPeak > 0.5 && wet < 0.12 && clock > T.sigh) {
    let n = 0;
    for (const k of kiwis) if (ready(k) && n < 3 && Math.random() < 0.6) { k.later('sigh', rnd(0.5, 3)); n++; }
    wetPeak = 0; T.sigh = clock + 60;
  }
}

// 물가선에서 reach 몸 안의 한가한 키위 하나를 물가로 걸어 보내 땅 파기(부리 담그기) → 꿀꺽
function sendToDrink(kiwis, beach, reach) {
  if (!has('probe') || !has('gulp') || !beach?.edge) return false;
  let pick = null, bd = Infinity;
  for (const k of kiwis) {
    if (!ready(k)) continue;
    const e = beach.edge(k.x), d = (e - k.y) / (k.k || 1);   // 물은 물가선 아래(y 가 큰 쪽)
    if (Number.isFinite(e) && d > 0 && d < reach && d < bd) { bd = d; pick = k; }
  }
  if (!pick) return false;
  const x = pick.x + rnd(-0.6, 0.6) * pick.k, y = beach.edge(x) - 0.25 * pick.k;
  pick.digAt(x, y, 'probe');
  chain(pick, ['probe', 'gulp'], true);
  return true;
}

// 테스트 탭 「동작 장면」 — 사건 반응을 지금 일으킨다 (v30.53). 할 수 있는 키위가 없으면 false
//  crab·darter 는 생물을 띄우지 않고 키위 반응만 · drink 는 거리 상관없이 물가에서 가장 가까운 키위 · gull·text 는 실제 사건 함수 그대로
export function cueScene(name, kiwis, o = {}) {
  const free = kiwis.filter(ready), k = free[Math.floor(Math.random() * free.length)];
  if (name === 'gull') return gullCalled(kiwis, o.x ?? (k ? k.x : 0), true);
  if (name === 'text') { if (!k) return false; textSent(kiwis); return true; }
  if (name === 'duet') return duet(kiwis, 0, Infinity);
  if (name === 'drink') return !!o.water && sendToDrink(kiwis, o.beach, Infinity);
  if (!k) return false;
  if (name === 'crab' && has('wary')) { faceTo(k, k.x + (Math.random() < 0.5 ? -1 : 1) * k.k); return k.act('wary'); }
  if (name === 'darter' && has('follow')) return k.act('follow');
  if (name === 'tickle' && has('tickle')) return k.act('tickle');
  return false;
}

// 갈매기가 울었다 (gulls.update 의 onCall) — 둘에 하나꼴로 가장 가까운 한가한 키위가 따라 운다
export function gullCalled(kiwis, x, force = false) {
  if (!has('call') || (!force && Math.random() > 0.5)) return false;
  let best = null, bd = Infinity;
  for (const k of kiwis) if (ready(k) && Math.abs(k.x - x) < bd) { bd = Math.abs(k.x - x); best = k; }
  if (best) { faceTo(best, x); best.later('call', rnd(0.6, 1.4)); }
  return !!best;
}

// 손님이 다녀갔다 — 한 마리는 꾸벅 인사, 나머지는 두리번 (원래는 모두 두리번)
export function guestsCame(kiwis) {
  const free = kiwis.filter(k => !k.gone && !k.job);
  const bow = has('bow') ? free[Math.floor(Math.random() * free.length)] : null;
  for (const k of free) k.later(k === bow ? 'bow' : 'lookaround', 0.6 + Math.random() * 2);
}

// 글을 보냈다 (입력창) — 일감이 없는 한가한 키위 하나가 끄덕 (응, 알았어)
export function textSent(kiwis) {
  if (!has('yes')) return;
  const free = kiwis.filter(ready);
  const k = free[Math.floor(Math.random() * free.length)];
  if (k) k.later('yes', rnd(0.2, 0.8));
}

// 키위를 눌렀다 — 2.5초 안에 빠르게 세 번째면 간지럼, 다섯 번째부터는 고개 젓기(그만!). 아니면 null (원래 반응대로)
export function tapReact(k, t) {
  const quick = k.tapAt != null && t - k.tapAt < 2.5;
  k.tapN = quick ? (k.tapN || 1) + 1 : 1; k.tapAt = t;
  if (k.tapN === 3 && has('tickle')) return 'tickle';
  if (k.tapN >= 5 && has('no')) return 'no';
  return null;
}

// 동작이 시작될 때 (kiwi.js setKiwiOnAct) — 울음에는 소리를 붙인다
export function onCueAct(kw, id, sound) {
  if (id === 'call') sound?.call?.(0.35, kw.x);
  // 킁킁·땅 파기를 끝내면 셋에 하나꼴로 부리를 땅에 쓱쓱 닦는다 (물 마시기처럼 이미 이어지는 동작이 있으면 그대로)
  if ((id === 'sniff' || id === 'probe') && has('beakwipe') && !kw.cueChain && Math.random() < 0.35)
    kw.cueChain = { ids: ['beakwipe'], saw: true, until: clock + 20, walk: false };
}

// 시험용 (node --test)
export const _cue = { reset() { clock = 0; wetPeak = 0; lastWet = 0; Object.assign(T, { wary: 0, follow: 0, drink: 25, sigh: 0, no: 0, prints: 0, duet: 14 }); }, T };
