// voyage-extras.js — v28 해도 · 낚싯줄 · 섬 짓기를 앱에 잇는 곳
//
//  main.js 는 이 파일의 mountExtras() 한 번 + 연결 줄 몇 개만 갖는다 (다른 세션이 main.js 를 같이 고치므로 덩어리는 여기에):
//   · voyage.complete(now, ctx, extras.extra)  — 일기에 낚은 것·지나간 섬·새로 찾은 곳 줄을 덧붙인다
//   · extras.arrived(entry)                    — 도착한 섬에 공사(항해 분 + 재료)를 더하고 알린다
//   · extras.focusDone(mapId, min)             — 섬에서 보기를 끝까지 하면 그 섬 공사
//   · extras.drawIsland(ctx, beach, mapId, night) — 섬 장면에 지은 것을 그린다
//  규칙·저장은 chart.js · fishing.js · build.js 에, 화면 칸(바구니 › 해도 · 장소·소리 · 도감, 집중 창 안내)은 index.html 에.

import { nextFrame } from './plate.js?v=v30.56.0-99fcbd8';
import { Chart, ISLET, SPOT, BIG, STOCK_ISLE_SHEETS, tally, drawChart, drawIsle, drawChartLabel, drawChartNames, drawVoyageMark, voyagePoint, mutedSea, nightTone, nightSparkles, moonGlow, mapDim, NIGHT_OUT, routeLine, josa, SHEET as CHART_SHEET, CHART_B, BIG_ART } from './chart.js?v=v30.56.0-99fcbd8';
import { Catches, CATCHES, CATCH, rollCatch, catchLine, drawCatch, drawLine, MATERIAL_MIN, RARITY, SHEET as CATCH_SHEET } from './fishing.js?v=v30.56.0-99fcbd8';
import { Builds, BUILDS, buildFor, buildSpots, drawBuilds, nextText } from './build.js?v=v30.56.0-99fcbd8';
import { loadSheet } from './sheet.js?v=v30.56.0-99fcbd8';

// 그림 격자가 assets/ 에 들어오면 true 로 (없을 때 404 를 내지 않게 — 그동안은 코드 그림)
export const ART = { chart: true, catch: true, extra: true, kit: true, isles: true };   // isles: 재고 24곳 섬 그림 격자 chart-isles-a/b.webp (v29.4.1 Codex 그림)   // 2026-10-21 Higgsfield 격자 2장 (docs/GRAPHICS-PROMPTS.md v28)

export function mountExtras(env) {
  const { saved, save, voyage, voyScene, mapOpen, placeName, toast, unlockAll = false } = env;
  const chart = new Chart(() => saved('chart'), v => save('chart', v));
  const catches = new Catches(() => saved('catch'), v => save('catch', v));
  const builds = new Builds(() => saved('builds'), v => save('builds', v));
  const base = new URL('../assets/', import.meta.url).href;
  const sheets = { chart: null, catch: null, extra: null, kit: null, chartB: null, paper: null };
  // 그림이 한 장 올 때마다 해도, 낚은 것, 짓기를 통째로 다시 그렸다(켤 때 스무 번 남짓) → 한 프레임에 온 것은 모아서 한 번만 (2026-12-27)
  let soon = false;
  const paintSoon = () => { if (soon) return; soon = true; nextFrame().then(() => { soon = false; paintAll(); }); };
  const load = (k, f) => { if (ART[k]) loadSheet(base + f).then(s => { if (s) { sheets[k] = s; paintSoon(); } }); };
  load('catch', CATCH_SHEET); load('extra', 'extra-sheet.webp?v=v30.56.0-99fcbd8'); load('kit', 'build-sheet-2.webp?v=v30.56.0-99fcbd8');   // v28.20 벚꽃 강변·오아시스 건물   // v28.3 보충 격자 (작은 섬 4 · 바다 위의 곳 4 · 장소별 건물 8)
  // 해도에서만 쓰는 그림(1.8MB)은 해도를 처음 열 때, 안 열어도 첫 화면이 걷힌 뒤에 받는다 (main.js afterVeil).
  //  켤 때 섬 그림과 함께 부르면 느린 망에서 첫 화면이 그만큼 늦었다 (2026-12-27)
  let chartAsked = false;
  function chartArt() {
    if (chartAsked) return; chartAsked = true;
    load('chart', CHART_SHEET);
    // v28.19 해도 그림 B — 양피지 + 새 아이콘 (못 읽으면 지금 그림 그대로)
    loadSheet(base + CHART_B.sheet).then(s => { if (s) { sheets.chartB = s; paintSoon(); } });
    // v29.4.5: 양피지 종이(틀 있는 그림)는 해도 창에서 안 쓴다 — 바탕이 화면 끝까지
    // v29.4.8 해도 바다 = Codex 가 섬 그림과 같은 붓질로 그린 물 한 장 (stock/chart-sea) — 해도 전체에 한 장으로 편다
    //  2026-11-22 (사용자 「해도 바깥 경계가 선이 너무 잘 보인다」): 이 그림은 끝과 끝이 이어지는 한 장(stock/chart-sea/sea-b.png)이라 해도 밖에 그대로 이어 붙인다
    { const im = new Image(); im.fetchPriority = 'low'; im.onload = () => { sheets.sea = im; paintSoon(); }; im.src = base + 'chart-sea.webp?v=v30.56.0-99fcbd8'; }
    if (ART.isles) STOCK_ISLE_SHEETS.forEach((f, i) => loadSheet(base + f).then(s => { if (s) { sheets.isles[i] = s; paintSoon(); } }));
    for (const [id, f] of Object.entries(BIG_ART)) { const im = new Image(); im.fetchPriority = 'low'; im.onload = () => { sheets.bigArt[id] = im; paintSoon(); }; im.src = base + f; }
  }
  sheets.isles = [];   // v29.4 재고 24곳 섬 그림 격자 두 장
  sheets.bigArt = {};   // v28.20 격자 칸이 없는 큰 섬 (벚꽃 강변·오아시스)
  const stump = new Image(); stump.fetchPriority = 'low';
  stump.onload = () => { sheets.stump = stump; };
  stump.src = base + 'harbor-stump.webp?v=v30.56.0-99fcbd8';
  // 같은 판의 다른 그림 묶음 (2026-11-22) — 밤(-night: 달밤으로 다시 칠함, 사용자 「밤일 때 섬들만 낮이라 어색하다」) ·
  //  옛 해도(-map: 잉크·수채 옛 지도 그림, 사용자 「해도 버전 / 지금 같은 그림 버전을 눌러서 다르게 보이게」).
  //  Codex 가 같은 판을 다시 그리고 낮 판의 투명 모양으로 오려 낸 것(stock/chart-night · stock/chart-map). 쓸 때 처음 읽고, 다 오기 전엔 낮 판
  let chartStyle = saved('chartStyle') === 'map' ? 'map' : 'real';
  const artSet = (sfx, sea) => {
    const s = { asked: false, chart: null, chartB: null, isles: [], bigArt: {}, sea: null };
    const file = f => f.replace(/\.webp$/, `-${sfx}.webp?v=v30.56.0-99fcbd8`);
    s.ready = () => !!(s.chart && s.chartB && STOCK_ISLE_SHEETS.every((_, i) => s.isles[i]) && Object.keys(BIG_ART).every(id => s.bigArt[id]) && (!sea || s.sea));
    s.load = () => {
      if (s.asked) return; s.asked = true;
      const got = () => { if (s.ready()) { worldStale = true; paintAll(); } };
      loadSheet(base + file(CHART_SHEET)).then(v => { if (v) { s.chart = v; got(); } });
      loadSheet(base + file(CHART_B.sheet)).then(v => { if (v) { s.chartB = v; got(); } });
      STOCK_ISLE_SHEETS.forEach((f, i) => loadSheet(base + file(f)).then(v => { if (v) { s.isles[i] = v; got(); } }));
      for (const [id, f] of Object.entries(BIG_ART)) { const im = new Image(); im.onload = () => { s.bigArt[id] = im; got(); }; im.src = base + file(f); }
      if (sea) { const im = new Image(); im.onload = () => { s.sea = im; got(); }; im.src = base + sea; }
    };
    return s;
  };
  const nightArt = artSet('night'), mapArt = artSet('map', 'chart-sea-map.webp?v=v30.56.0-99fcbd8');
  // 지금 그릴 그림: 옛 해도면 옛 해도 판(밤엔 종이째 어둡게) · 그림이면 밤엔 밤 판 · 아직 안 왔으면 낮 판
  const artNow = () => {
    const nt = isNight(), map = chartStyle === 'map';
    if (map) mapArt.load(); else if (nt) nightArt.load();
    const mp = map && mapArt.ready(), na = !map && nt && nightArt.ready();
    return { nt, mp, na, art: mp ? mapArt : na ? nightArt : sheets };
  };
  const $ = id => document.getElementById(id);
  const later = []; let busy = false;   // 알림 줄 (도착 알림 뒤에 차례로)
  const say = (text, ms = 3200, snd = '') => { later.push([text, ms, snd]); if (!busy) { busy = true; setTimeout(next, 4400); } };
  function next() { const it = later.shift(); if (!it) { busy = false; return; } toast(it[0], it[1]); if (it[2]) env.sound?.ui(it[2]); setTimeout(next, it[1] + 300); }
  let pop = null;   // 새로 선 것의 뿅

  // 항해 중 배 뒤 낚싯줄
  if (voyScene) voyScene.overlay = (c, b) => { if (voyage.atSea && voyScene.line !== false) drawLine(c, b); };   // v29.15 꾸미기 › 배에서 낚싯줄을 걷으면 안 그린다

  // ── 도착할 때 일기에 덧붙일 줄 (voyage.complete 의 extra) ──
  function extra(trip, sailedMs) {
    const lines = [], from = trip.from || voyage.at || 'beach', min = Math.round(trip.dur / 60000);
    const passed = chart.onRoute(from, trip.to);
    const rl = routeLine(chart, from, trip.to, parseInt(String(trip.id).slice(-4), 10) || 0); if (rl) lines.push(rl);
    const item = rollCatch(trip.id, min, { reef: passed.includes('s-reef') });
    const got = voyScene?.line === false ? null : catches.take(trip.id, item);   // 줄을 걷고 간 항해엔 아무것도 안 걸린다
    if (got) { lines.push(catchLine(item, trip.id)); if (item.bonus) chart.addBonus(item.bonus); }
    const found = chart.discover(sailedMs, { ...trip, from });
    for (const f of found) lines.push(f.kind === 'islet'
      ? { ko: `지도에 없던 작은 섬을 봤다. 해도에 「${chart.name(f.id)}」${josa(chart.name(f.id), '이라고', '라고')} 적어 뒀다. 눌러서 바꿀 수 있다.`, en: 'We saw a little island that is not on the map. It is on the chart now — tap it to rename.' }
      : { ko: `처음 보는 바다를 지났다. ${SPOT[f.id].ko}${josa(SPOT[f.id].ko, '이었다', '였다')}.`, en: '' });
    return { lines, catch: got ? item.id : null, found: found.map(f => f.id) };
  }
  // ── 도착 뒤 (기록이 생긴 다음) ──
  //  lost: 저장 공간이 꽉 차 기록이 안 남았다 → 「생겼어요」를 말하지 않는다 (다음에 켜면 없다)
  function arrived(e, lost = false) {
    if (!e) return;
    if (lost) { paintAll(); return; }
    const item = e.catch && CATCH[e.catch];
    if (item) say(`낚싯줄에 ${item.ko}${josa(item.ko, '이', '가')} 걸려 왔어요${item.material ? `. 섬 짓기에 ${MATERIAL_MIN}분어치 보태졌어요` : ''}${item.bonus ? '. 해도 안개가 조금 걷혔어요' : ''}`);
    for (const id of e.found || []) say(ISLET[id] ? '해도에 새 섬이 나타났어요. 해도에서 이름을 지어 주세요' : `해도에 「${SPOT[id].ko}」${josa(SPOT[id].ko, '이', '가')} 생겼어요`, 3600, 'news');
    const done = builds.add(e.to, e.min + (item?.material ? MATERIAL_MIN : 0));
    tellBuilt(e.to, done);
    paintAll();
  }
  function focusDone(map, min, lost = false) { if (lost) return; const done = builds.add(map, min); tellBuilt(map, done); paintAll(); }
  function tellBuilt(map, done) {
    for (const b of done) say(`${placeName(map)}에 ${b.ko}${josa(b.ko, '이', '가')} 생겼어요`, 3200);
    if (done.length) setTimeout(() => env.sound?.moreFx(done.some(b => b.id === 'fire') ? 'fire' : 'build', done.some(b => b.id === 'fire') ? 0.35 : 0.7), 900);   // 집중 끝의 합창, 도착 종과 겹치지 않게 조금 뒤에   // v30.22 망치 톡톡 · 모닥불은 성냥
    if (!done.length) { const n = builds.next(map); if (n && n.left <= 30) say(`${placeName(map)}, ${nextText(builds, map)}`, 2600); }
  }
  // ── 섬 장면 ──
  let countedLog, countedLast, visitCounts = {};
  function visitsTo(id) {
    const log = voyage.log, last = log.at(-1);
    if (log !== countedLog || last !== countedLast) {
      countedLog = log; countedLast = last;
      visitCounts = tally(log).visits;
    }
    return visitCounts[id] || 0;
  }
  const islandLevel = map => Math.max(builds.level(map), visitsTo(map) > 0 ? 1 : 0);
  const islandSpots = (beach, map) => buildSpots(beach, map, islandLevel(map));
  function drawIsland(ctx, beach, map, night) {
    const visits = visitsTo(map), lv = Math.max(builds.level(map), visits > 0 ? 1 : 0);
    if (!lv) return;
    if (builds.fresh[map]) { pop = { id: builds.fresh[map], t0: beach.t }; builds.seenFresh(map); }
    ctx.save();
    try { drawBuilds(ctx, beach, map, lv, sheets, night, pop, visits); }
    catch (e) { if (!drawIsland.warned) { drawIsland.warned = true; console.warn('지은 것 그리기를 건너뜁니다:', e); } }   // 장면은 멈추지 않는다
    ctx.restore();
  }

  // ── 해도 창 (2026-10-24 개편: 바구니 안 작은 칸 → 위 버튼 하나, 창 전체를 쓴다) ──
  //  열린 섬 · 지금 있는 곳 · 찾은 곳만 들어오게 맞춰 보여 준다 → 섬이 열릴수록 지도가 넓어진다(사용자 2026-10-24).
  //  잠긴 섬도 안개 밑에 흐리게 다 있다 — 넓어질 때 가장자리에서 하나씩 드러난다.
  // v29.4 (사용자 2026-10-24 「해도를 창 전체로」): 종이가 늘 화면을 다 덮는다(cover) — 빈 띠 없이.
  //  보는 범위 = { cx, cy, z } · cx·cy = 화면 가운데의 해도 좌표(0~1), z = 종이 한 변 / 화면 긴 변(≥1).
  //  처음엔 열린 섬이 다 들어오게 맞추되(그래도 종이가 화면을 덮는 크기 이상), 손가락으로 끌어 둘러보고 두 손가락·휠로 확대.
  // v29.4.5 (사용자 「스크롤이 끊긴다 · 종이 틀 없애 · 섬 사이 더 넓게」):
  //  K = 섬 자리를 넓히는 배수(섬 그림 크기는 그대로, 자리만 K배 멀리) · 종이 틀 없이 바탕이 화면 끝까지 · 바깥은 안개 색.
  //  보는 범위 = { cx, cy, z } · z = 해도 한 변(px) / 화면 긴 변. 섬 크기 = 해도 한 변 / K 기준.
  const VIEW_KEY = 'chartView3', K = 1.7, PAD = 0.13 / K, COMFY = 1370, SW_MAX = 3600, OUT = '#d8e9e9';
  let view = null, anim = 0, layout = null, userMoved = false, sel = null;   // sel = 누른 곳 { id, text } — 해도엔 그 이름만 쓴다
  const home = () => voyage.at || env.mapId();
  const boxSize = () => { const box = $('chartBox'); return [Math.max(120, box.clientWidth), Math.max(120, box.clientHeight)]; };
  const zMin = () => 1;   // v29.4.5: 해도가 늘 화면을 덮는 데까지만 물러선다 — 가장자리(틀)가 보이지 않게. 섬 자리를 넓혀서 다 물러서도 섬이 겹치지 않는다
  const zMax = () => { const [W, H] = boxSize(); return SW_MAX / Math.max(W, H); };
  const dprOf = () => Math.min(2, devicePixelRatio || 1);
  function fitView() {
    const [W, H] = boxSize(), L = Math.max(W, H), pts = [];
    for (const id of Object.keys(BIG)) if (mapOpen(id) || id === home()) pts.push(BIG[id]);
    for (const v of Object.values(chart.found)) pts.push(v);
    if (!pts.length) return clampView({ cx: 0.5, cy: 0.5, z: COMFY / L });
    let x0 = 1, x1 = 0, y0 = 1, y1 = 0; for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    // 위 제목 줄·아래 안내 판이 지도를 덮으므로, 그 사이의 보이는 칸에 맞춘다
    const head = ($('chartView').querySelector('.cvHead')?.getBoundingClientRect().bottom || 0) - $('chartBox').getBoundingClientRect().top;
    const foot = $('chartBox').getBoundingClientRect().bottom - ($('chartView').querySelector('.cvFoot')?.getBoundingClientRect().top || H);
    const top = Math.max(0, head) + 8, bot = Math.max(0, foot) + 8, Hv = Math.max(120, H - top - bot);
    const bw = Math.max(0.3, x1 - x0 + 2 * PAD), bh = Math.max(0.3, y1 - y0 + 2 * PAD);
    // v29.4.4: 다 넣으려고 물러서지 않는다 — 섬 지름 ≈ 110px 가 되는 배율로, 지금 섬을 가운데 두고 연다
    const fit = Math.min(W / bw, Hv / bh), S = Math.min(SW_MAX, Math.max(COMFY, fit));
    const c = boatAt() || BIG[home()] || { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };   // 항해 중이면 배를 가운데로
    return clampView({ cx: S > fit ? c.x : (x0 + x1) / 2, cy: (S > fit ? c.y : (y0 + y1) / 2) + (bot - top) / 2 / S, z: S / L });
  }
  // 해도 밖으로 너무 나가지 않게: 화면 가운데가 갈 수 있는 범위를 줄인다 (해도가 화면보다 좁은 쪽은 가운데)
  // v29.4.8 (사용자 「아래 있는 섬은 접근이 안 된다 — 지도 마진을 넓게」): 해도 끝이 화면 끝에서 멈추면 아래 안내 판·섬 카드에 가린 섬을 끌어올릴 수 없었다.
  //  해도 가장자리를 화면 안쪽까지 끌어들일 수 있게 — 위는 제목 줄 + 15%, 아래는 안내 판 + 섬 카드 자리(화면 35%), 좌우 20%. 바깥은 물안개.
  let chrome = { top: 64, bot: 110 };
  const measureChrome = () => {
    const box = $('chartBox')?.getBoundingClientRect(); if (!box) return;
    const head = $('chartView').querySelector('.cvHead')?.getBoundingClientRect(), foot = $('chartView').querySelector('.cvFoot')?.getBoundingClientRect();
    chrome = { top: Math.max(0, (head?.bottom || box.top) - box.top), bot: Math.max(0, box.bottom - (foot?.top || box.bottom)) };
  };
  function clampView(v) {
    const [W, H] = boxSize(), z = Math.min(zMax(), Math.max(zMin(), v.z)), S = z * Math.max(W, H);
    const mL = W * 0.2, mR = W * 0.2, mT = chrome.top + H * 0.15, mB = chrome.bot + H * 0.35;
    const x0 = (W / 2 - mL) / S, x1 = 1 - (W / 2 - mR) / S, y0 = (H / 2 - mT) / S, y1 = 1 - (H / 2 - mB) / S;
    return { z, cx: x0 > x1 ? 0.5 : Math.min(x1, Math.max(x0, v.cx)), cy: y0 > y1 ? 0.5 : Math.min(y1, Math.max(y0, v.cy)) };
  }
  const geom = v => { const [W, H] = boxSize(), S = v.z * Math.max(W, H); return { S, ox: W / 2 - v.cx * S, oy: H / 2 - v.cy * S }; };
  let showRouteHistory = false;
  const chartOpts = () => {
    const { nt, mp, na, art } = artNow();   // 밤 판이면 낮 그림 어둡게 하던 거름을 chart.js 가 끈다(nightArt) · 옛 해도는 밤에 종이째 어둡게(mapNight)
    return { chart, log: voyage.log, home: home(), sailedMs: voyage.sailedMs, open: mapOpen, placeName, sheet: art.chart, extra: sheets.extra, bigArt: art.bigArt, alt: art.chartB && { ...CHART_B, sheet: art.chartB }, builds: id => builds.level(id), t: 0, all: true, isles: art.isles, spread: K, frameless: true, sea: mp ? mapArt.sea : sheets.sea, seaMuted: !mp && sheets.sea ? prep.sea || (prep.sea = mutedSea(sheets.sea)) : null, label: null, atSea: !!voyage.trip, activeTo: voyage.trip?.to, night: nt && !mp, nightArt: na, mapStyle: mp, mapNight: mp && nt, compass: mp, history: showRouteHistory };
  };
  // v30.7 밤 해도 — 창이 남색 종이일 때(main.js burnTick 이 --k-night 를 0/1 로 정한다)
  const isNight = () => document.documentElement.style.getPropertyValue('--k-night').trim() === '1';
  let drawnNight = null;
  function prep(g) {
    const cv = $('chartCv'), [W, H] = boxSize(), dpr = dprOf();
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    const night = isNight(); if (night !== drawnNight) { drawnNight = night; worldStale = true; }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = night ? NIGHT_OUT : OUT; c.fillRect(0, 0, W, H);
    // 해도 밖: 같은 바다를 그대로 이어 붙인다 — 마진으로 끌어들여도 틀이 안 보이게
    //  2026-11-22: 거울로 뒤집어 붙이던 것을 그대로 잇기로 — 바다 그림이 끝과 끝이 이어지는 한 장(stock/chart-sea/sea-b.png)이라 경계에 대칭 줄(접힌 자국)이 생기지 않는다
    if (sheets.sea && g) {
      const mp = chartStyle === 'map' && mapArt.ready();   // 옛 해도: 종이 바다를 그대로 잇는다 (밤엔 아래에서 종이째 어둡게)
      const day = mp ? mapArt.sea : prep.sea || (prep.sea = mutedSea(sheets.sea));
      //  밤 바다 한 장: 해도 안처럼 남색을 곱하고, 물 위 별빛도 뿌린다 (해도 안은 가장자리 띠에만 있어 밖에서 뚝 끊겼다)
      const out = mp || !night ? day : prep.seaN || (prep.seaN = (() => { const n = document.createElement('canvas'); n.width = day.width; n.height = day.height; const x = n.getContext('2d'); x.drawImage(day, 0, 0); nightTone(x, n.width, n.height); nightSparkles(x, n.width, n.width / K, { seed: 2027, middle: false }); return n; })());
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        if (!i && !j) continue;
        c.drawImage(out, g.ox + i * g.S - 1, g.oy + j * g.S - 1, g.S + 2, g.S + 2);   // 1px 겹쳐 틈 없이
      }
      if (mp && night) mapDim(c, W, H); else if (night) moonGlow(c, g.S, g.ox, g.oy, W, H);   // 달빛도 해도 안과 같은 자리에서 밖으로 이어 퍼진다 (해도 한 장은 이 위에 덮인다)
    }
    return c;
  }
  // 손이 움직이는 동안 쓰는 해도 한 장 — 한 번 그려 두고 옮기고 늘이기만 한다 (그리기는 무겁다: 안개·섬 그림 31장·항로)
  //  열 때마다 다시 그리면 느린 폰에서 약 1초 멈췄다 → 그림에 들어가는 것이 그대로면 그려 둔 것을 쓴다 (2026-12-28)
  let world = null, worldStale = true, worldSig = null;
  const worldR = () => Math.round(Math.min(3000, Math.max(1600, COMFY * dprOf())));
  const imgs = v => !v || typeof v !== 'object' ? [v] : v.nodeType || typeof ImageBitmap !== 'undefined' && v instanceof ImageBitmap || typeof OffscreenCanvas !== 'undefined' && v instanceof OffscreenCanvas ? [v, v.complete, v.width] : Object.values(v).flatMap(imgs);
  function sigOf(o) {
    const big = Object.keys(BIG);
    return [worldR(), o.home, o.atSea, o.activeTo, o.night, o.nightArt, o.mapStyle, o.mapNight, o.history, big.map(id => (o.open(id) ? 1 : 0) + ':' + o.builds(id)).join(), JSON.stringify([o.chart.found, o.chart.names]),
      o.log.map(e => `${e.from}>${e.to}`).join(), ...[o.sheet, o.extra, o.bigArt, o.alt?.sheet, o.isles, o.sea].flatMap(imgs)];
  }
  const worldChanged = () => { const a = sigOf(chartOpts()), b = worldSig; return !b || a.length !== b.length || a.some((v, i) => v !== b[i]); };
  function buildWorld() {
    const R = worldR(); worldSig = sigOf(chartOpts());
    world = world || document.createElement('canvas'); world.width = R; world.height = R;
    drawChart(world.getContext('2d'), R / K, chartOpts());
    worldStale = false;
  }
  // 지금 항해 (내비게이션) — 해도 한 장 위에 매번 얹는다 (가볍다: 선 두 줄·배 하나)
  const seaTrip = () => { const r = voyage.trip; return r && BIG[r.to] ? { from: r.from || 'beach', to: r.to, frac: voyage.frac() } : null; };
  const navText = () => { const r = voyage.trip; if (!r) return ''; const m = Math.ceil(voyage.left() / 60000); return `${placeName(r.to)}까지 ${m}분${voyage.active ? '' : ', 멈춤'}`; };
  const overlay = (c, g) => {
    c.save(); c.translate(g.ox, g.oy);
    const s = seaTrip(); if (s) drawVoyageMark(c, g.S / K, { ...s, spread: K, t: performance.now() / 1000, sheet: artNow().art.chart, text: navText(), night: isNight(), visits: visitsTo(s.to) });
    // 확대하면 보이는 섬마다 이름표 (2026-11-22 사용자 「해도 확대하면 어떤 섬인지 네임 태그가 뜨도록」):
    //  처음 여는 배율(섬 지름 ≈ 100px)에선 그림만, 섬이 화면에서 반지름 56px 를 넘으면 스며들기 시작해 66px 에서 다 보인다
    const tags = nameTags(g);
    if (tags > 0) {
      const [W, H] = boxSize(), m = 0.03, view = { x0: -g.ox / g.S - m, y0: -g.oy / g.S - m, x1: (W - g.ox) / g.S + m, y1: (H - g.oy) / g.S + m };
      c.globalAlpha = tags; drawChartNames(c, g.S / K, { chart, spread: K, night: isNight(), open: mapOpen, placeName, view, sel: tags >= 1 ? sel : null }); c.globalAlpha = 1;
    }
    if (tags < 1) drawChartLabel(c, g.S / K, { chart, label: sel, spread: K, night: isNight() });
    c.restore();
  };
  const nameTags = g => { const r = g.S / K * 0.062; return Math.max(0, Math.min(1, (r - 56) / 10)); };
  // 항해 중 해도가 열려 있으면 배가 움직이는 걸 보여 준다 — 손을 안 댔으면 배를 따라가고(내비), 둘러보는 중이면 그 자리에서 배만 움직인다
  { let last = 0;
    const tick = now => {
      if (!$('chartView').hidden && seaTrip() && view && !kin && !frame) {
        if (now - last > 66) { last = now;
          if (!userMoved) { const p = boatAt(); if (p) view = clampView({ ...view, cx: p.x, cy: p.y + navShift() }); }
          view = blit(view);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); }
  function boatAt() { const s = seaTrip(); return s && voyagePoint(s.from, s.to, s.frac); }
  function navShift() { const [, H] = boxSize(), g = geom(view); return 40 / g.S * (H > 500 ? 1 : 0.5); }   // 배를 화면 가운데보다 조금 아래에 (위로 갈 길이 보이게)
  // 빠른 그리기: 해도 한 장 붙이기 + 누른 곳 이름
  function blit(v) {
    v = clampView(v); const g = geom(v), c = prep(g); layout = g;   // prep 이 밤/낮 바뀜을 먼저 알아챈다
    if (!world || worldStale) buildWorld();
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(world, g.ox, g.oy, g.S, g.S); overlay(c, g);
    return v;
  }
  // 또렷하게 다시 그리기 (멈췄을 때 · 해도 한 장보다 더 확대했을 때만)
  function drawView(v) {
    v = clampView(v); const g = geom(v), c = prep(g); layout = g;
    c.save(); c.translate(g.ox, g.oy); drawChart(c, g.S / K, chartOpts()); c.restore(); overlay(c, g);
    return v;
  }
  let frame = 0, idle = 0, kin = 0;
  const sharpen = () => { if (!view || kin || !world) return; if (geom(view).S * dprOf() > world.width * 1.05) view = drawView(view); };
  // 손 입력은 view 만 바꾸고, 그리기는 화면 한 번(rAF)에 한 번만 — 손가락 이벤트가 한 화면에 여러 번 와도 한 번 그린다
  const show = v => { view = clampView(v); if (!frame) frame = requestAnimationFrame(() => { frame = 0; view = blit(view); clearTimeout(idle); idle = setTimeout(sharpen, 160); }); };
  const repaint = () => { if (view) show(view); };
  function paintChart() {
    const box = $('chartBox'); if (!$('chartCv') || !box || box.closest('[hidden]')) return;
    chartArt();
    // 아래 안내 판을 먼저 채운다 — 빈 판 높이로 재면 처음 연 해도만 섬이 40px 쯤 아래로 내려가 있었다 (2026-12-28)
    const opened = Object.keys(BIG).filter(id => mapOpen(id)).length;
    $('chartCount').textContent = `열린 섬 ${opened} / ${Object.keys(BIG).length}`;
    const n = chart.next(voyage.sailedMs), tot = chart.total(voyage.sailedMs);
    const note = `지금까지 ${tot.toFixed(1)}해리, 찾은 섬 ${chart.islets.length}, 바다 위의 곳 ${chart.spots.length}` + (n ? `, 다음 ${n.kind === 'islet' ? '섬' : '곳'}까지 ${n.left.toFixed(1)}해리` : '. 지도를 다 그렸어요');
    // 2026-11-22 (사용자 「해도 아래 UI 사용성이 떨어진다」): 긴 한 문장 → 숫자 칸 셋(부품 k-stats) + 다음 섬까지 한 줄,
    //  항해 기록이 없을 땐 흐린 「지난 항로 보기」 대신 단추를 숨긴다. 읽기 도구는 지금처럼 한 문장(아래 aria-label)
    const stats = $('chartStats');
    if (stats) {
      stats.textContent = '';
      for (const [v, k] of [[tot.toFixed(1), '해리 항해'], [chart.islets.length, '찾은 섬'], [chart.spots.length, '바다 위의 곳']]) {
        const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
        b.textContent = v; s.textContent = k; d.append(b, s); stats.append(d);
      }
    }
    $('chartNote').textContent = stats ? (n ? `다음 ${n.kind === 'islet' ? '섬' : '곳'}까지 ${n.left.toFixed(1)}해리 더 가면 지도에 나타나요` : '지도를 다 그렸어요') : note;
    $('chartRoutesBtn').hidden = !voyage.log.length;
    measureChrome();
    const want = fitView();
    let last = null; try { last = JSON.parse(saved(VIEW_KEY) || 'null'); } catch (e) { last = null; }
    if (!view) view = last && isFinite(last.z) ? last : want;
    if (worldChanged()) worldStale = true;   // 그림이 늦게 왔거나 열린 섬이 바뀌었다 → 해도 한 장을 다시
    // 그려 둔 한 장이 있고 충분히 또렷한 배율이면 붙이기만 한다. 없으면 보이는 만큼만 먼저 그린다(한 장은 창이 다 열린 뒤에)
    const put = v => !world || worldStale || drawnNight !== isNight() || geom(clampView(v)).S * dprOf() > world.width * 1.05 ? drawView(v) : blit(v);
    if (userMoved) { view = put(view); }   // 둘러보는 중에 그림이 늦게 오면 그 자리 그대로 다시 그린다
    else {
      const same = Math.abs(view.z - want.z) < 0.005 && Math.abs(view.cx - want.cx) < 0.005 && Math.abs(view.cy - want.cy) < 0.005;
      cancelAnimationFrame(anim);
      if (same || matchMedia('(prefers-reduced-motion: reduce)').matches) { view = put(want); save(VIEW_KEY, JSON.stringify(want)); }
      else {   // 지난번 본 범위에서 지금 범위로 천천히 움직인다
        const from = view; view = put(from);
        let t0 = 0;
        const step = now => {
          if (box.closest('[hidden]') || userMoved) return;
          t0 = t0 || now; const u = Math.min(1, (now - t0) / 1200), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          view = blit({ cx: from.cx + (want.cx - from.cx) * e, cy: from.cy + (want.cy - from.cy) * e, z: from.z + (want.z - from.z) * e });
          if (u < 1) anim = requestAnimationFrame(step); else { save(VIEW_KEY, JSON.stringify(want)); sharpen(); }
        };
        setTimeout(() => { anim = requestAnimationFrame(step); }, 300);
      }
    }
    if (worldStale) setTimeout(() => { if (worldStale && !$('chartView')?.hidden) buildWorld(); }, 320);   // 첫 끌기 때 멈칫하지 않게 미리 (창이 떠오르는 0.22초 뒤에)
    $('chartCv').setAttribute('aria-label', `해도: ${note}`);
    const list = $('chartList'); list.textContent = '';
    for (const i of chart.islets) {
      const row = document.createElement('div'); row.className = 'chartRow';
      const nm = document.createElement('b'); nm.textContent = chart.name(i.id);
      const sub = document.createElement('span'); sub.textContent = i.note;
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'quiet'; btn.textContent = '이름 바꾸기';
      btn.addEventListener('click', () => {
        const inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 16; inp.dataset.esc = 'own'; inp.value = chart.name(i.id); inp.placeholder = chart.autoName(i.id); inp.setAttribute('aria-label', '섬 이름');
        let done = false; const ok = keep => { if (done) return; done = true; if (keep) chart.rename(i.id, inp.value); paintChart(); };   // 칸을 치울 때도 blur 가 와서, 그만두어도 이름이 바뀌었다
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') ok(true); if (ev.key === 'Escape') ok(false); ev.stopPropagation(); });
        inp.addEventListener('blur', () => ok(true));
        btn.replaceWith(inp); inp.focus();
      });
      row.append(nm, btn, sub); list.append(row);
    }
    for (const s of chart.spots) { const row = document.createElement('div'); row.className = 'chartRow spot'; const nm = document.createElement('b'); nm.textContent = s.ko; const sub = document.createElement('span'); sub.textContent = s.note; row.append(nm, sub); list.append(row); }
    const vn = $('voyChartNote'); if (vn) vn.textContent = n ? `해도: ${tot.toFixed(1)}해리 왔어요. 다음 ${n.kind === 'islet' ? '섬' : '곳'}까지 ${n.left.toFixed(1)}해리` : `해도: ${tot.toFixed(1)}해리. 지도를 다 그렸어요`;
  }
  function paintCatch() {
    const grid = $('catchGrid'); if (!grid) return;
    $('catchTitle').textContent = `낚은 것 ${catches.kinds} / ${CATCHES.length}`;
    grid.textContent = '';
    for (const c of CATCHES) {
      const b = document.createElement('button'); b.type = 'button';
      const have = unlockAll || catches.has(c.id), n = catches.count(c.id);
      if (!have) { b.className = 'locked'; b.textContent = '?'; b.setAttribute('aria-label', `아직 안 걸림, ${RARITY[c.r]}`); b.title = RARITY[c.r]; b.addEventListener('click', () => toast(`아직 안 걸렸어요 (${RARITY[c.r]})`, 2000)); }
      else {
        const cv = document.createElement('canvas'), px = 112; cv.width = cv.height = px; cv.className = 'catchIcon';
        drawCatch(cv.getContext('2d'), sheets.catch, c, px / 2, px / 2, px * 0.9); b.append(cv);
        const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = c.ko; b.append(nm);
        b.append(env.itemChip(n, c.material ? '섬' : c.bonus ? '해도' : '', n > 0));   // v29.19 칸 아래 칩 (주운 것·손님 칸과 같은 모양)
        b.classList.toggle('rare', c.r >= 2);
        b.setAttribute('aria-label', `${c.ko}, ${RARITY[c.r]}, ${n}개`); b.title = `${c.ko}, ${RARITY[c.r]}`;
        b.addEventListener('click', () => env.showItem(`c:${c.id}`));   // v29.8 쓰임 · 손님에게 주기 카드
      }
      grid.append(b);
    }
  }
  function paintBuilds() {
    const list = $('buildList'); if (!list) return;
    list.textContent = '';
    for (const map of Object.keys(env.places)) if (mapOpen(map)) list.append(buildRow(map));
  }
  // 섬 하나의 지은 것: 이름 · ●●○○○○ · 다음까지 막대 · 지은 것 이름과 다음 것
  function buildRow(map) {
    {
      const lv = builds.level(map), n = builds.next(map), row = document.createElement('div'); row.className = 'buildRow';
      const nm = document.createElement('b'); nm.textContent = placeName(map);
      const icons = document.createElement('span'); icons.className = 'buildIcons';
      icons.textContent = BUILDS.map((b, i) => (i < lv ? '●' : '○')).join('');
      icons.setAttribute('aria-label', `${BUILDS.length}개 중 ${lv}개 지음`);
      const bar = document.createElement('i'); bar.className = 'buildBar'; bar.style.setProperty('--f', n ? n.frac.toFixed(3) : '1');
      const tx = document.createElement('span'); tx.className = 'buildText';
      tx.textContent = (lv ? BUILDS.slice(0, lv).map(b => buildFor(b, map).ko).join(', ') + ' — ' : '') + nextText(builds, map);
      row.append(nm, icons, bar, tx); return row;
    }
  }
  $('chartRoutesBtn').addEventListener('click', e => {
    showRouteHistory = !showRouteHistory;
    e.currentTarget.setAttribute('aria-pressed', String(showRouteHistory));
    e.currentTarget.textContent = showRouteHistory ? '지난 항로 접기' : '지난 항로 보기';
    paintChart();
  });

  // 해도 보기: 그림(지금) · 옛 해도 — 고른 것은 기억한다 (2026-11-22)
  //  사용자 「보는 방법 바꾸는 버튼을 우하단 같은 곳에」: 자주 바꾸지 않아 아래 판 한 줄을 차지하던 것을 판 위 오른쪽 끝에 뜬 미리보기 버튼 하나로.
  //  버튼엔 지금이 아닌 쪽의 작은 그림과 이름이 보인다 (누르면 그쪽으로 바뀐다)
  const styleBtn = $('chartStyleBtn');
  const paintStyle = () => {
    if (!styleBtn) return;
    const to = chartStyle === 'map' ? 'real' : 'map', nm = to === 'map' ? '옛 해도' : '그림';
    styleBtn.dataset.to = to; styleBtn.querySelector('.nm').textContent = nm;
    styleBtn.setAttribute('aria-label', to === 'map' ? '옛 해도로 보기' : '그림으로 보기');
  };
  styleBtn?.addEventListener('click', () => {
    chartStyle = chartStyle === 'map' ? 'real' : 'map'; save('chartStyle', chartStyle); paintStyle(); worldStale = true; paintChart();
  });
  paintStyle();
  // 아래 판 높이(목록을 펼치면 커진다)를 늘 재 둔다 — 보기 버튼 · 섬 카드가 그 바로 위에 뜬다
  { const foot = $('chartView')?.querySelector('.cvFoot');
    if (foot && typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { measureChrome(); $('chartView').style.setProperty('--cv-foot', `${Math.round(chrome.bot)}px`); }).observe(foot); }

  function paintAll() { paintChart(); paintCatch(); paintBuilds(); }
  // 해도는 보일 때 그린다 (창 크기를 알아야 하므로) — 해도 창이 열릴 때 · 창 크기가 바뀔 때
  addEventListener('resize', () => { if (!$('chartView')?.hidden) { if (userMoved && view) repaint(); else { view = null; paintChart(); } } });
  // 해도 창을 열 때마다 「열린 섬 맞춤」부터 (둘러본 자리는 기억하지 않는다)
  new MutationObserver(() => {
    if (!$('chartView').hidden) return;
    userMoved = false; cancelAnimationFrame(anim);
    showRouteHistory = false;
    const button = $('chartRoutesBtn');
    button.setAttribute('aria-pressed', 'false'); button.textContent = '지난 항로 보기';
  }).observe($('chartView'), { attributes: true, attributeFilter: ['hidden'] });
  // ── 손으로: 한 손가락 끌기 = 둘러보기(놓으면 미끄러짐) · 두 손가락 = 확대·축소 · 마우스 휠 = 확대 · 두 번 누르기 = 처음 자리로 ──
  //  놓을 때 미끄러지기는 anvaka/panzoom(MIT) 의 kinetic.js 방식을 따랐다: 속도는 이동평균(새 값 0.8 · 이전 0.2),
  //  놓는 순간 속도 × 0.3 만큼 더 가고 남은 거리가 지수로 줄어든다(시간 상수 342ms), 남은 거리 0.5px 아래면 멈춘다.
  { const cv = $('chartCv'), pts = new Map(); let moved = 0, lastTap = 0, vel = [0, 0], lastT = 0, pinched = false;
    const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const toMap = ([x, y]) => { const g = geom(view); return [(x - g.ox) / g.S, (y - g.oy) / g.S]; };
    // 화면 점 p 아래의 해도 점 m 이 그대로 남도록 z 를 바꾼다
    const zoomAt = (p, z) => { const [W, H] = boxSize(), L = Math.max(W, H), m = toMap(p), S = Math.min(zMax(), Math.max(zMin(), z)) * L;
      show({ z: S / L, cx: m[0] - (p[0] - W / 2) / S, cy: m[1] - (p[1] - H / 2) / S }); };
    const panBy = (dx, dy) => { const S = geom(view).S; show({ ...view, cx: view.cx - dx / S, cy: view.cy - dy / S }); };
    const stopKin = () => { if (kin) { cancelAnimationFrame(kin); kin = 0; } };
    const glide = () => {
      const ax = vel[0] * 0.3, ay = vel[1] * 0.3; if (Math.hypot(ax, ay) < 8) return;
      const t0 = performance.now(); let done = [0, 0];
      const step = now => {
        const r = Math.exp(-(now - t0) / 342), gx = ax * (1 - r), gy = ay * (1 - r);
        panBy(gx - done[0], gy - done[1]); done = [gx, gy];
        if (Math.hypot(ax, ay) * r > 0.5 && !$('chartView').hidden) kin = requestAnimationFrame(step); else { kin = 0; clearTimeout(idle); idle = setTimeout(sharpen, 160); }
      };
      kin = requestAnimationFrame(step);
    };
    const begin = () => { userMoved = true; cancelAnimationFrame(anim); $('isleCard').hidden = true; if (!saved('chartHinted')) { save('chartHinted', '1'); $('chartView').querySelector('.cvHint')?.setAttribute('hidden', ''); } };
    if (saved('chartHinted')) $('chartView').querySelector('.cvHint')?.setAttribute('hidden', '');   // 손으로 둘러본 적이 있으면 안내 줄은 처음부터 숨긴다 (아래 판을 낮게)
    cv.addEventListener('pointerdown', e => { if (!view) return; stopKin(); try { cv.setPointerCapture?.(e.pointerId); } catch { /* 이미 끝난 손가락 */ } pts.set(e.pointerId, local(e));
      if (pts.size === 1) { moved = 0; pinched = false; vel = [0, 0]; lastT = performance.now(); } });
    cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !view) return; const prev = pts.get(e.pointerId), now = local(e);
      if (pts.size === 1) { const dx = now[0] - prev[0], dy = now[1] - prev[1]; moved += Math.hypot(dx, dy); pts.set(e.pointerId, now);
        const t = performance.now(), dt = t - lastT; lastT = t;
        vel = [0.8 * 1000 * dx / (1 + dt) + 0.2 * vel[0], 0.8 * 1000 * dy / (1 + dt) + 0.2 * vel[1]];
        if (moved < 6) return; begin(); panBy(dx, dy); return; }
      const [a, b] = [...pts.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); pts.set(e.pointerId, now);
      const [c, d] = [...pts.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]); if (!d0 || !d1) return; moved = 99; pinched = true; begin();
      const mid = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], pmid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      panBy(mid[0] - pmid[0], mid[1] - pmid[1]); zoomAt(mid, view.z * d1 / d0); });
    const end = e => { const had = pts.delete(e.pointerId);
      if (pts.size === 1) { moved = 99; lastT = performance.now(); vel = [0, 0]; }   // 두 손가락 중 하나만 뗐다 — 남은 손가락으로 이어서 끌기
      else if (had && !pts.size && moved >= 6 && !pinched && e.type === 'pointerup' && performance.now() - lastT < 80) glide();
      else if (!pts.size) { clearTimeout(idle); idle = setTimeout(sharpen, 160); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', e => { if (!view) return; e.preventDefault(); stopKin(); begin(); zoomAt(local(e), view.z * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    // 끌었으면 섬 누르기로 치지 않는다 · 빈 바다를 두 번 누르면 처음 자리로 돌아간다
    cv.addEventListener('click', e => { if (moved >= 6) { e.stopImmediatePropagation(); return; }
      const t = performance.now(); if (t - lastTap < 320) { userMoved = false; stopKin(); view = drawView(fitView()); lastTap = 0; e.stopImmediatePropagation(); return; } lastTap = t; }, true);
  }
  // 떠나기 창 「해도에서 고르기」: 해도를 열고, 섬을 누르면 그 섬으로 항해 준비
  $('voyChartBtn')?.addEventListener('click', () => { env.closeFocus?.(); env.openChart?.(); });
  // 섬 누르기 → 아래 카드 (항해로 가기 · 여기 있어요 · 안개 너머)
  const card = $('isleCard');
  $('chartCv')?.addEventListener('click', e => {
    if (!layout) return;
    const r = e.currentTarget.getBoundingClientRect(), { S, ox, oy } = layout;
    const mx = (e.clientX - r.left - ox) / S, my = (e.clientY - r.top - oy) / S;
    let best = null, bd = Infinity;
    const near = (id, p, kind, rad) => { const d = Math.hypot(p.x - mx, p.y - my); if (d < rad && d < bd) { bd = d; best = { id, kind }; } };
    for (const [id, p] of Object.entries(BIG)) near(id, p, 'big', 0.075 / K);   // 섬 자리만 K배로 넓혔으니 누르는 둘레는 섬 크기대로
    for (const [id, p] of Object.entries(chart.found)) near(id, p, ISLET[id] ? 'islet' : 'spot', 0.05 / K);
    if (!best) { card.hidden = true; return; }   // 빈 바다 → 카드와 이름이 같이 사라진다 (아래 감시)
    showIsle(best);
  });
  card?.querySelector('.x').addEventListener('click', () => {
    const keyboard = card.contains(document.activeElement); card.hidden = true;
    if (keyboard) $('chartClose')?.focus();
  });
  function showIsle({ id, kind }) {
    const nm = card.querySelector('.nm'), tx = card.querySelector('.tx'), go = card.querySelector('.go'), jump = card.querySelector('.jump');
    go.hidden = true; go.onclick = null; go.disabled = false;
    if (jump) { jump.hidden = true; jump.onclick = null; }
    // v29.7.1 섬에서 지은 것은 그 섬 카드에서 (예전 바구니 › 모은 것) — 연 큰 섬만
    let bl = card.querySelector('.buildRow'); if (bl) bl.remove();
    if (kind === 'big' && mapOpen(id)) { bl = buildRow(id); bl.querySelector('b').textContent = '섬에서 지은 것'; tx.after(bl); }
    if (kind === 'big') {
      const open = mapOpen(id), visits = voyage.log.filter(v => v.to === id).length, lv = builds.level(id);
      nm.textContent = open ? placeName(id) : '안개 너머 섬';
      if (!open) tx.textContent = env.lockText?.(id) || '아직 안개에 싸여 있어요';
      else if (id === home()) tx.textContent = ['지금 여기 있어요', visits ? visits + '번 닿았어요' : '', lv ? '지은 것 ' + lv : ''].filter(Boolean).join(', ');
      else {
        tx.textContent = (visits ? `${visits}번 닿았어요` : '아직 안 가 본 섬') + (lv ? `, 지은 것 ${lv}` : '');
        go.hidden = false;
        if (voyage.active) { go.textContent = '항해 중이에요'; go.disabled = true; }
        else if (voyage.paused) { go.textContent = '멈춘 배가 있어요. 이어 가거나 그만두기'; go.onclick = () => env.planVoyage?.(voyage.paused.to); }
        else { go.textContent = '항해로 가기'; go.onclick = () => env.planVoyage?.(id); }
        // 바로 가기 (2026-11-02, 사용자 「섬으로 가는 게 힘드니까 점프로 한번에」): 연 섬이면 항해 없이 바로 — 바다 위에 배가 있을 땐 안 됨
        if (jump && !voyage.atSea) { jump.hidden = false; jump.onclick = () => env.jump?.(id); }
      }
    } else if (kind === 'islet') {
      const task = String(chart.found[id]?.task || '').trim();
      nm.textContent = chart.name(id); tx.textContent = ISLET[id].note + (task ? ` 「${task.slice(0, 24)}」 하던 항해에서 찾았어요` : '');
      // 눌러서 이름 바꾸기 — 카드 안에서 바로 (비우면 기본 이름으로)
      go.hidden = false; go.textContent = '이름 바꾸기';
      go.onclick = () => {
        const inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 16; inp.dataset.esc = 'own'; inp.className = 'nmEdit'; inp.value = chart.name(id); inp.placeholder = chart.autoName(id); inp.setAttribute('aria-label', '섬 이름');
        let done = false; const ok = keep => { if (done) return; done = true; if (keep) chart.rename(id, inp.value); inp.replaceWith(nm); paintChart(); if (!card.hidden) showIsle({ id, kind }); };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') ok(true); if (ev.key === 'Escape') ok(false); ev.stopPropagation(); });
        inp.addEventListener('blur', () => ok(true));
        nm.replaceWith(inp); inp.focus(); inp.select();
      };
    }
    else { nm.textContent = SPOT[id].ko; tx.textContent = SPOT[id].note; }
    measureChrome(); $('chartView').style.setProperty('--cv-foot', `${Math.round(chrome.bot)}px`);   // 섬 카드는 아래 안내 판 바로 위에 (판 높이가 내용 따라 바뀐다)
    sel = { id, text: nm.textContent }; card.hidden = false; repaint();
  }
  // 카드가 닫히면(✕·빈 바다·끌기·창 닫기) 지도 위 이름도 지운다
  new MutationObserver(() => { if (card.hidden && sel) { sel = null; repaint(); } }).observe(card, { attributes: true, attributeFilter: ['hidden'] });
  // v29.4.7: 예전에 찾은 작은 섬엔 작업명이 안 적혀 있다 — 같은 때 끝난 항해 기록에서 찾아 채운다 (없으면 기본 이름 그대로)
  { let fill = false;
    for (const [id, f] of Object.entries(chart.found)) {
      if (!ISLET[id] || 'task' in f) continue;
      const e = voyage.log.filter(v => Math.abs((v.at || 0) - (f.at || 0)) < 120000).sort((a, b) => Math.abs(a.at - f.at) - Math.abs(b.at - f.at))[0];
      f.task = String(e?.reason || '').trim().slice(0, 80); fill = true;
    }
    if (fill) chart.store(); }
  paintAll();
  // v29.6 답장 선물 고르기 칸에 쓰는 낚은 것 그림
  const catchIcon = (id, px = 112) => { const cv = document.createElement('canvas'); cv.width = cv.height = px; cv.className = 'catchIcon'; drawCatch(cv.getContext('2d'), sheets.catch, CATCH[id], px / 2, px / 2, px * 0.9); return cv; };
  // 장소 섬 그림 (항해의 떠나온 섬·닿을 섬 — 2026-11-22). 그림이 아직 없으면 false
  const isle = (ctx, id, x, y, size) => drawIsle(ctx, id, x, y, size, { bigArt: sheets.bigArt, sheet: sheets.chart, isles: sheets.isles });
  return { chart, catches, builds, extra, arrived, focusDone, drawIsland, islandSpots, paintAll, paintChart, chartArt, catchIcon, isle };
}
