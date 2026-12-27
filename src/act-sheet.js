// act-sheet.js — 큰 동작 그림 묶음을 다른 스레드에서 풀어 두고 그린다 (2026-12-27)
//
//  동작 묶음 한 장은 풀면 14~50MB 다. <img> 를 캔버스에 처음 그리는 순간 브라우저가 화면 스레드에서 그림을 풀어서,
//  키위가 새 몸짓을 시작할 때마다 화면 전체가 0.1초쯤 멈췄다(docs/HANDOFF_2026-12-09_PERF.md 1-1·1-3).
//  여기서는 파일(Blob)만 들고 있다가 쓸 때 createImageBitmap 으로 푼다. 푸는 동안(폰 0.1~0.3초) 화면은 계속 움직이고,
//  부르는 쪽은 그동안 쉬는 그림을 그린다. 다 쓴 묶음은 곧 놓아 준다.
//  createImageBitmap 이 없는 기기·실패한 그림은 예전처럼 <img> 로 그린다.

export const KEEP = 1;           // 쉬는 묶음은 이만큼만 풀어 둔 채 둔다 (지금 그리는 묶음은 몇 장이든 그대로). 다시 푸는 일은 다른 스레드라 싸다
export const IDLE_MS = 1500;     // 마지막으로 그린 지 이만큼 지나야 쉬는 묶음으로 본다
const CUTS = 4;                  // 묶음 하나에서 떠 둔 칸 수 (같은 몸짓을 여러 마리가 할 때)
export const CAP = 256e6;        // 풀어 둔 묶음의 합. 이걸 넘으면 새 묶음은 <img> 로 연다: 열 마리가 탄 배에서 400MB 까지 갔는데,
                                 // 풀어 둔 그림(ImageBitmap)은 메모리가 모자라도 브라우저가 치울 수 없고 <img> 는 치울 수 있다
                                 // 딱 막는 벽이 아니라 문턱이다: 넘는 순간의 마지막 한 장까지는 연다. 40MB 짜리로 280MB, 가장 큰 묶음만 처음 한꺼번에 열어도 317MB
const live = new Set();          // 지금 풀려 있는 묶음
const heavy = () => { let s = 0; for (const x of live) s += x.im.width * x.im.height * 4; return s; };
let opening = 0;                 // 지금 푸는 중인 묶음의 합. 안 세면 한꺼번에 열 때 모두 「아직 비었다」로 보여 열두 장이 480MB 까지 풀렸다 (2026-12-27)
const GUESS = 40e6;              // 한 번도 안 풀어 본 묶음의 크기 짐작 (항해 동작은 33~52MB, 섬 동작은 대개 그 아래)
const now = () => performance.now();

// 서비스 워커(sw.js)가 이 파일을 기기에 저장해 두었나 — 그러면 풀 때마다 거기서 다시 꺼내면 되므로 파일을 메모리에 들고 있지 않는다
//  (동작 묶음 전부면 31MB). 워커가 없거나 아직 안 켜진 첫 방문에는 들고 있는다: 인터넷이 끊겨도 몸짓이 나오게
const stored = () => !!globalThis.navigator?.serviceWorker?.controller;
const AGAIN_MS = 5000;           // 다시 꺼내지 못했을 때 매 프레임 조르지 않게

export class ActSheet {
  constructor(blob, url = '') { this.blob = blob; this.url = url; this.after = 0; this.im = null; this.wait = null; this.at = 0; this.stop = false; this.cuts = new Map(); this.turn = 0; this.link = null; this.bytes = 0; }
  // 지금은 그림을 기다려도 소용없나 (못 푸는 그림 · 방금 꺼내지 못한 그림)
  get skip() { return this.stop || now() < this.after; }
  // 그릴 수 있으면 그림, 아직이면 null (풀기를 시작해 둔다)
  get() {
    this.at = now();
    if (!this.im && !this.wait && !this.stop && this.at >= this.after) this.open();
    return this.im;
  }
  open() {
    const turn = this.turn;   // 푸는 동안 놓아 버렸으면(항해가 끝났다) 풀린 그림도 바로 버린다
    const keep = b => { if (turn !== this.turn) { b.close?.(); return; } this.im = b; live.add(this); trim(); };
    const show = blob => {
      if (heavy() + opening > CAP) return this.plain(blob, turn);
      const size = this.bytes || GUESS; opening += size;
      return createImageBitmap(blob).then(b => { opening -= size; this.bytes = b.width * b.height * 4; keep(b); }, () => { opening -= size; return this.plain(blob); });
    };
    this.wait = (this.blob ? show(this.blob) : getBlob(this.url).then(show, () => { this.after = now() + AGAIN_MS; })).finally(() => { this.wait = null; });
  }
  // 풀기에 실패하면 예전 길 (<img>). turn 이 있으면 CAP 을 넘어 잠깐 이 길로 연 것 → 쉬면 놓고 다음에 다시 고른다
  plain(blob, turn = null) {
    return new Promise(done => {
      const im = new Image(), url = URL.createObjectURL(blob);
      im.onload = () => {
        if (turn === null) this.im = im;
        else if (turn !== this.turn) URL.revokeObjectURL(url);
        else { this.im = im; this.link = url; live.add(this); trim(); }
        done();
      };
      im.onerror = () => { this.stop = true; done(); };
      im.src = url;
    });
  }
  // 한 칸만 떠낸 작은 캔버스. 묶음째 그리면 14~50MB 를 그래픽 카드로 한꺼번에 올려 또 멈춘다 → 화면에 나올 칸(0.2~0.7MB)만 올린다
  //  willReadFrequently = 이 캔버스는 CPU 쪽에 둔다(떠내기가 곧 메모리 복사). 같은 크기로 떠내므로 그림은 같다
  cut(x, y, w, h) {
    const im = this.get(); if (!im) return null;
    const key = x + ',' + y; let cv = this.cuts.get(key);
    if (cv) return cv;
    if (this.cuts.size >= CUTS) { const [k0, old] = this.cuts.entries().next().value; this.cuts.delete(k0); cv = old; } else cv = document.createElement('canvas');
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.clearRect(0, 0, w, h); c.drawImage(im, x, y, w, h, 0, 0, w, h);
    this.cuts.set(key, cv); return cv;
  }
  free() {
    this.turn++; this.cuts.clear(); live.delete(this);
    if (this.link) { URL.revokeObjectURL(this.link); this.link = null; this.im = null; }
    else if (this.im?.close) { this.im.close(); this.im = null; }
  }
}

// 쉬는 묶음이 KEEP 장을 넘으면 오래된 것부터 놓는다. 넘게 남아 있으면 조금 뒤 다시 본다
let timer = 0;
function trim() {
  const t = now(), idle = [...live].filter(s => t - s.at > IDLE_MS).sort((a, b) => a.at - b.at);
  while (idle.length > KEEP) idle.shift().free();
  if (live.size > KEEP && !timer) { timer = setTimeout(() => { timer = 0; trim(); }, IDLE_MS); timer?.unref?.(); }
}
export const liveSheets = () => live.size;

const plainImg = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = url; });
async function getBlob(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('그림을 못 읽었다: ' + url);
  return r.blob();
}
// 파일만 받아 둔다. 못 받으면 던진다 (<img> 의 onerror 와 같게)
export async function loadActSheet(url) {
  if (typeof createImageBitmap !== 'function' || typeof fetch !== 'function') return plainImg(url);
  const blob = await getBlob(url);
  return new ActSheet(stored() ? null : blob, url);
}
// 묶음이든 <img> 든 그릴 그림을 꺼낸다 (아직이면 null)
export const sheetIm = s => (s instanceof ActSheet ? s.get() : s || null);
// 이 묶음들이 모두 풀릴 때까지 (못 푸는 그림은 기다리지 않고, 길어도 ms 만). 기다리는 동안 계속 찾아서 먼저 풀린 것이 도로 놓이지 않게 한다
export async function sheetsReady(list, ms = 3000) {
  const end = now() + ms, busy = () => list.filter(s => !sheetIm(s) && !s?.skip).length;
  while (busy() && now() < end) await new Promise(r => setTimeout(r, 40));
}
// 칸 하나를 그린다. 아직 못 풀었으면 false (부르는 쪽이 쉬는 그림을 그린다)
export function drawCell(ctx, s, x, y, w, h, dx, dy, dw, dh) {
  if (s instanceof ActSheet) { const im = s.cut(x, y, w, h); if (!im) return false; ctx.drawImage(im, 0, 0, w, h, dx, dy, dw, dh); return true; }
  if (!s) return false;
  ctx.drawImage(s, x, y, w, h, dx, dy, dw, dh); return true;
}
