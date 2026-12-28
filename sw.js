// 발자국 한글 서비스 워커 — 한 번 받은 파일을 기기에 저장해 두고, 인터넷이 없어도 거기서 꺼내 준다.
//  - 첫 화면(index.html): 인터넷 먼저, 안 되면 저장본 → 새 버전을 올리면 다음에 열 때 바로 보인다.
//  - 새 버전의 코드를 다 받아야 새 워커가 켜진다. 그 전에 인터넷이 끊기면 옛 버전이 그대로 열린다 (2026-12-28).
//  - 나머지(모듈·그림·소리): 저장본 먼저, 없으면 받아서 저장 → 그림을 한꺼번에 받지 않고 본 것만 쌓인다.
//  - 코드(모듈·스타일)의 저장 이름에는 버전이 들어간다. 새 버전이 켜지면 옛 저장분은 통째로 지운다.
//    VERSION 은 tools/deploy-demo.sh 가 배포 버전(예: v18.0.0)으로 바꿔 넣는다.
//  - 그림·소리(assets/)는 버전과 상관없이 파일 내용의 지문으로 저장한다 (2026-12-27).
//    배포할 때 files.json 에 파일마다 지문을 적어 두고, 새 버전에서도 지문이 같으면 저장본을 그대로 쓴다.
//    → 새 버전이 나와도 바뀐 그림만 받는다(예전엔 켤 때마다 읽는 40MB 를 버전마다 다시 받았다).
//    files.json 이 없으면(개발 중·옛 배포) 예전처럼 버전 저장소에 넣는다.
//  - 새 버전을 올린 뒤 처음 열 때는 화면이 새 버전이고 워커는 아직 옛 버전이다. 그래서 주소의 꼬리표(?v=)가 가리키는
//    버전의 목록을 보고 찾는다 — 옛 목록으로 찾으면 새 코드가 옛 그림을 받는다.
const VERSION = 'v30.56.0-99fcbd8';
const CACHE = 'kiwi-footprints-' + VERSION, ASSETS = 'kiwi-footprints-assets', LIST = './files.json';

// 그 버전의 지문 목록. 이 버전 것은 설치할 때 받아 저장소에 넣어 둔다(워커가 다시 켜지면 거기서 읽고, 못 넣었으면 다시 받는다)
//  인터넷이 끊겨 못 읽었으면 다음에 다시 묻고, 서버에 목록이 없으면(false) 이 워커가 사는 동안 다시 묻지 않는다
const lists = new Map();
function files(v = VERSION) {
  if (!lists.has(v)) lists.set(v, readList(v).catch(() => { lists.delete(v); return null; }));
  return lists.get(v);
}
async function readList(v) {
  const c = await caches.open(CACHE), kept = v === VERSION && await c.match(LIST);
  if (kept) return kept.json();
  const r = await fetch(LIST + '?v=' + v, { cache: 'no-store' });
  if (!r.ok) return false;
  const map = await r.clone().json();
  // 배포가 퍼지는 동안 옛 목록이 오면 넣어 두지 않고 다음에 다시 묻는다 — 넣어 두면 이 버전 내내 옛 그림을 꺼내 준다 ('@' = 목록을 만든 버전)
  if (v === VERSION && map['@'] && map['@'] !== v) throw new Error('옛 목록');
  if (v === VERSION) await c.put(LIST, r);
  return map;
}
const ROOT = new URL('./', self.location).href;
// 이 파일의 저장 이름 (지문을 모르면 null)
const keyOf = (map, url) => { const u = new URL(url); u.search = ''; u.hash = ''; const p = u.href.startsWith(ROOT) ? decodeURIComponent(u.href.slice(ROOT.length)) : '', h = map && Object.hasOwn(map, p) ? map[p] : null; return h ? u.href + '?h=' + h : null; };

// 이 첫 화면이 이 버전 것인가. 배포할 때 main.js 주소에 버전이 붙는다(없으면 개발 중이거나 다른 페이지라 그대로 받는다)
//  워커와 다른 버전의 첫 화면을 저장하면, 그 화면이 부르는 코드는 이 저장소에 다 없어서 인터넷 없이 열 때 켜지지 않는다
const own = html => { const v = /src="src\/main\.js\?v=([^"]+)"/.exec(html)?.[1]; return !v || v === VERSION; };
const isPage = key => /(\/|\.html)$/.test(new URL(key.url || key, self.location).pathname);
async function put(c, key, res) {
  if (isPage(key) && !own(await res.clone().text())) return false;
  await c.put(key, res); return true;
}

// 첫 화면은 꼬리표를 붙여 서버에서 새로 받는다 (2026-12-28). c.add 는 브라우저나 길목에 최대 10분 남은 옛 첫 화면을 이 버전 저장소에 넣을 수 있었다
//  → 옛 화면이 부르는 옛 모듈은 이미 지워져서, 새 버전을 처음 연 뒤 인터넷 없이 다시 열면 앱이 켜지지 않았다
async function first(c, u) {
  const r = await fetch(u + '?_sw=' + Date.now(), { cache: 'no-store' });
  if (r.ok && !await put(c, u, r.clone())) throw new Error('옛 첫 화면');   // 배포가 퍼지는 중이다. 다음에 다시 설치한다
  return r;
}
// 첫 화면이 켜지는 데 필요한 코드(모듈과 스타일)의 주소. 첫 화면이 모두 적어 둔다(modulepreload)
const codeOf = html => [...new Set([...html.matchAll(/(?:href|src)="([^"]+\.(?:js|css)\?v=([^"]+))"/g)].filter(m => m[2] === VERSION).map(m => m[1]))];
async function code(c, u) {
  if (await c.match(u)) return;
  const r = await caches.match(u) || await fetch(u);   // 새 화면이 옛 워커를 거쳐 이미 받아 둔 것은 옮겨 담는다
  if (r.ok) await c.put(u, r);
}
// 코드를 다 받은 뒤에만 켜진다 (2026-12-28). 켜지면 옛 저장본을 지우므로, 받다가 인터넷이 끊기면 설치를 그만두고 옛 워커가 옛 버전을 그대로 열어 준다
//  받은 데까지는 남아 있어 다음에 이어서 받는다. 서버에 없는 파일(404)은 건너뛴다 — 하나 때문에 새 버전이 영영 켜지지 않으면 안 된다
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), page = await first(c, './index.html');
    await Promise.all([first(c, './'), first(c, './manifest.webmanifest'), files(), ...codeOf(page.ok ? await page.text() : '').map(u => code(c, u))]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('kiwi-footprints-') && k !== CACHE && k !== ASSETS).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => { sweep(); }));   // 지우기는 기다리지 않는다 — 첫 화면이 늦어지지 않게
});
// 지금 버전에 없는 그림·소리(바뀌었거나 빠진 것)를 지운다
async function sweep() {
  const map = await files(); if (!map) return;
  const c = await caches.open(ASSETS);
  for (const r of await c.keys()) if (keyOf(map, r.url) !== r.url) await c.delete(r);
}

// 같은 주소에서 온 GET 만 다룬다 (외부 요청·소리 일부 받기(Range)는 그냥 통과)
const mine = req => req.method === 'GET' && new URL(req.url).origin === location.origin && !req.headers.has('range');

// 저장은 화면에 돌려준 뒤에 이어진다. 브라우저에 알려 두지(waitUntil) 않으면 화면을 바로 닫을 때 워커가 먼저 꺼져 저장이 끊기고, 다음에 또 받는다
function store(e, res) {
  if (res && res.ok && res.type === 'basic') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => put(c, e.request, copy)).catch(() => {})); }
  return res;
}
// 버전 꼬리표(?v=)가 없는 주소는 브라우저가 최대 10분 옛 파일을 줄 수 있다 → 지문으로 저장할 때는 서버에 확인한다
const fresh = url => (new URL(url).searchParams.has('v') ? {} : { cache: 'no-cache' });
async function asset(e, req, url = req.url) {
  if (!url.startsWith(ROOT + 'assets/')) return null;   // 목록에는 그림과 소리만 있다 → 코드는 목록을 기다리지 않는다
  const key = keyOf(await files(new URL(url).searchParams.get('v') || VERSION), url);
  if (!key) return null;
  const hit = await (await caches.open(ASSETS)).match(key) || await (await caches.open(CACHE)).match(req);
  if (hit) return hit;
  const res = await fetch(req, fresh(url));
  if (res.ok && res.type === 'basic') e.waitUntil(keep(req, key, res.clone(), res.clone()).catch(() => {}));   // 저장 공간이 모자라도 그림은 보인다
  return res;
}
// 받은 내용이 목록의 지문과 같을 때만 지문으로 저장한다. 배포가 퍼지는 동안 옛 파일이 오면 그 그림이 다음 버전들까지 남기 때문이다
//  다르면(줄바꿈이 바뀐 글 파일도) 예전처럼 이 버전 저장소에 넣는다
async function keep(req, key, res, copy) {
  const same = (await gitHash(await copy.arrayBuffer())).startsWith(new URL(key).searchParams.get('h'));
  await (await caches.open(same ? ASSETS : CACHE)).put(same ? key : req, res);
}
// git 이 파일 내용에 붙이는 지문 (deploy-demo.sh 가 files.json 에 앞 열 자리를 적는다)
async function gitHash(buf) {
  const head = new TextEncoder().encode('blob ' + buf.byteLength + '\0'), all = new Uint8Array(head.length + buf.byteLength);
  all.set(head); all.set(new Uint8Array(buf), head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map(b => b.toString(16).padStart(2, '0')).join('');
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (!mine(req)) return;
  if (req.mode === 'navigate') {
    // GitHub Pages 는 첫 화면을 길에서 최대 10분 붙잡고 있어(브라우저·CDN 캐시) 새 버전을 올려도 옛 화면이 열렸다 (v18.3.2)
    //  → 매번 꼬리표를 붙여 서버에서 새로 받는다. 첫 화면 한 장뿐이라 부담이 없다
    const u = new URL(req.url); u.searchParams.set('_sw', Date.now());
    e.respondWith(fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(res => store(e, res))
      .catch(async () => { const c = await caches.open(CACHE); return await c.match(req, { ignoreSearch: true }) || await c.match('./index.html') || caches.match('./index.html'); }));
    return;
  }
  e.respondWith(asset(e, req).then(res => res || caches.open(CACHE).then(c => c.match(req)).then(hit => hit || fetch(req).then(r => store(e, r)))));
});

// 서비스 워커가 켜지기 전에 페이지가 이미 받은 파일(첫 방문)을 뒤늦게 저장한다 — 페이지가 목록을 보내 준다
self.addEventListener('message', e => {
  if (e.data?.type !== 'warm' || !Array.isArray(e.data.urls)) return;
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(e.data.urls
    .filter(u => { try { return new URL(u).origin === location.origin; } catch { return false; } })
    .map(async u => { try { if (await asset(e, u, u)) return; if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await put(c, u, r); } } catch {} }))));
});
