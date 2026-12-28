// illus.js — v28.18 키위가 그린 이야기 그림 (항해 일지 · 손님 편지)
//
//  그림: assets/illus-*.webp — Claude 재고 stock/diary/scene (2026-10-22, nano_banana_pro) + Codex 재고 stock/stories/2026-10-21 (gpt_image_2_5)
//  같은 사건에 두 판이 있으면(고래 · 잎 우산) 이름을 달리해 둘 다 쓴다 (사용자 2026-10-24 "중복되어도 다른 이름으로 다 쓰자")
//  고르는 법: 같은 기록은 언제 열어도 같은 그림 (기록 시각으로 정한다)

// 2026-12-26 밤 사용자 「편지 그림 톤과 이격이 있으면 다시」: 편지 그림(손님 편지의 illus-*)과 결이 다른 2026-10-22 재고 열두 장은 내지 않는다
//  (흰 여백이 있고 매끈하다. 파일은 assets 에 그대로: whale, meteor, lighthouse, seabird, doze, leaf, flyingfish, dolphins, bottle, plankton, rainbow, arrive)
export const ILLUS = {
  whale: ['illus-whale-b.webp?v=v30.55.0-f67e3ac'],
  leaf: ['illus-leaf-b.webp?v=v30.55.0-f67e3ac'],
  // 아무 일 없던 바다(quiet): 키위가 상상으로 그린 바다
  quiet: ['illus-flyinghat.webp?v=v30.55.0-f67e3ac'],
};
// 2026-12-26 사건 그림을 그때의 하늘로: assets/sea-<사건>-<때>-<번호>.webp (tools/sea-scenes.py). 숫자는 장수
//  빈 때는 그 사건이 그 시각에 거의 안 생기는 자리라 SEA_NEAR 의 때를 빌린다
export const SEA_ART = {
  whale: { day: 2, sunset: 2, night: 2, dawn: 1 },
  meteor: { night: 4, dawn: 1 },
  lighthouse: { sunset: 2, night: 3, dawn: 1 },
  seabird: { day: 3, sunset: 2, dawn: 2 },
  doze: { day: 2, sunset: 2, night: 2, dawn: 2 },
  leaf: { day: 2, sunset: 1, night: 2, dawn: 1 },
  quiet: { day: 11, sunset: 4, night: 5, dawn: 4 },
};
const SEA_NEAR = { day: 'sunset', sunset: 'night', night: 'sunset', dawn: 'night' };
// 먼저 있던 그림(ILLUS)은 모두 낮이라 낮 그림에 섞는다
// 도착: 장소마다 (없으면 기본)
export const ARRIVE = { snow: 'illus-snowkiwi.webp?v=v30.55.0-f67e3ac', fall: 'illus-leafpile.webp?v=v30.55.0-f67e3ac', default: 'arrive-beach-day.webp?v=v30.55.0-f67e3ac' };
// 2026-12-26 도착한 곳과 때에 맞는 그림: assets/arrive-<장소>-<때>.webp (tools/arrive-scenes.py, 코덱스 재고 2026-12-12와 12-26)
//  장소가 여기 없으면 ARRIVE.default 가 나온다
export const ARRIVE_PLACES = new Set(['beach', 'nz', 'snow', 'fall', 'zen', 'cherry', 'oasis', 'hangang',
  'bamboo', 'birch', 'lavender', 'sunflower', 'tulip', 'lotus', 'paddy', 'pinecove', 'lagoon', 'pinksand', 'ginkgo', 'savanna', 'canyon', 'basalt', 'hydrangea',
  'wisteria', 'mangrove', 'alpine', 'fjord', 'heather', 'cypress', 'maple', 'rainforest', 'glacier',
  'bamboo-bay', 'glow-bay', 'hot-spring', 'hydrangea-cove', 'lavender-sandbar', 'lighthouse-point', 'sand-point', 'shell-cove', 'winter-shore']);
// 때: 섬 그림이 바뀌는 시각(atmos.js artAt)의 한가운데에서 나눈다
export function dayPart(at) {
  const d = new Date(at), h = d.getHours() + d.getMinutes() / 60;
  return h < 4.9 || h >= 19.4 ? 'night' : h < 7 ? 'dawn' : h < 17.2 ? 'day' : 'sunset';
}
// 손님의 마지막 편지에 손님 그림 대신
export const GUEST_STORY = { gull: 'illus-gull.webp?v=v30.55.0-f67e3ac', weka: 'illus-weka.webp?v=v30.55.0-f67e3ac', cat: 'illus-cat.webp?v=v30.55.0-f67e3ac', crab: 'illus-crab.webp?v=v30.55.0-f67e3ac',
  // 2026-12-06 그림이 없던 16 — 코덱스 재고 kiwi-assets/codex-night-2026-12-02/out/story-<id>.png (1100 폭 webp)
  hedgehog: 'illus-hedgehog.webp?v=v30.55.0-f67e3ac', duck: 'illus-duck.webp?v=v30.55.0-f67e3ac', fox: 'illus-fox.webp?v=v30.55.0-f67e3ac', rabbit: 'illus-rabbit.webp?v=v30.55.0-f67e3ac', deer: 'illus-deer.webp?v=v30.55.0-f67e3ac', sparrow: 'illus-sparrow.webp?v=v30.55.0-f67e3ac', squirrel: 'illus-squirrel.webp?v=v30.55.0-f67e3ac', whiteeye: 'illus-whiteeye.webp?v=v30.55.0-f67e3ac', frog: 'illus-frog.webp?v=v30.55.0-f67e3ac', egret: 'illus-egret.webp?v=v30.55.0-f67e3ac', fennec: 'illus-fennec.webp?v=v30.55.0-f67e3ac', hoopoe: 'illus-hoopoe.webp?v=v30.55.0-f67e3ac', gecko: 'illus-gecko.webp?v=v30.55.0-f67e3ac', gerbil: 'illus-gerbil.webp?v=v30.55.0-f67e3ac', camel: 'illus-camel.webp?v=v30.55.0-f67e3ac', raccoon: 'illus-raccoon.webp?v=v30.55.0-f67e3ac' };
Object.assign(GUEST_STORY, { penguin: 'illus-penguin.webp?v=v30.55.0-f67e3ac', seaotter: 'illus-seaotter.webp?v=v30.55.0-f67e3ac', seal: 'illus-seal.webp?v=v30.55.0-f67e3ac', seaturtle: 'illus-seaturtle.webp?v=v30.55.0-f67e3ac', hermit: 'illus-hermit.webp?v=v30.55.0-f67e3ac', sandpiper: 'illus-sandpiper.webp?v=v30.55.0-f67e3ac', pelican: 'illus-pelican.webp?v=v30.55.0-f67e3ac', puffin: 'illus-puffin.webp?v=v30.55.0-f67e3ac', oystercatcher: 'illus-oystercatcher.webp?v=v30.55.0-f67e3ac', tui: 'illus-tui.webp?v=v30.55.0-f67e3ac', kea: 'illus-kea.webp?v=v30.55.0-f67e3ac', fantail: 'illus-fantail.webp?v=v30.55.0-f67e3ac', pukeko: 'illus-pukeko.webp?v=v30.55.0-f67e3ac', ruru: 'illus-ruru.webp?v=v30.55.0-f67e3ac', tuatara: 'illus-tuatara.webp?v=v30.55.0-f67e3ac', snowyowl: 'illus-snowyowl.webp?v=v30.55.0-f67e3ac', ptarmigan: 'illus-ptarmigan.webp?v=v30.55.0-f67e3ac', ermine: 'illus-ermine.webp?v=v30.55.0-f67e3ac', reindeer: 'illus-reindeer.webp?v=v30.55.0-f67e3ac', snowmonkey: 'illus-snowmonkey.webp?v=v30.55.0-f67e3ac', crane: 'illus-crane.webp?v=v30.55.0-f67e3ac', swan: 'illus-swan.webp?v=v30.55.0-f67e3ac', marten: 'illus-marten.webp?v=v30.55.0-f67e3ac', pondturtle: 'illus-pondturtle.webp?v=v30.55.0-f67e3ac', riverotter: 'illus-riverotter.webp?v=v30.55.0-f67e3ac', kingfisher: 'illus-kingfisher.webp?v=v30.55.0-f67e3ac', swallow: 'illus-swallow.webp?v=v30.55.0-f67e3ac', wagtail: 'illus-wagtail.webp?v=v30.55.0-f67e3ac', waterdeer: 'illus-waterdeer.webp?v=v30.55.0-f67e3ac', chipmunk: 'illus-chipmunk.webp?v=v30.55.0-f67e3ac', meerkat: 'illus-meerkat.webp?v=v30.55.0-f67e3ac', tortoise: 'illus-tortoise.webp?v=v30.55.0-f67e3ac', sandcat: 'illus-sandcat.webp?v=v30.55.0-f67e3ac' });   // 2026-12-06 새 손님
Object.assign(GUEST_STORY, { octopus: 'illus-octopus.webp?v=v30.55.0-f67e3ac', albatross: 'illus-albatross.webp?v=v30.55.0-f67e3ac', cormorant: 'illus-cormorant.webp?v=v30.55.0-f67e3ac', kereru: 'illus-kereru.webp?v=v30.55.0-f67e3ac', takahe: 'illus-takahe.webp?v=v30.55.0-f67e3ac', badger: 'illus-badger.webp?v=v30.55.0-f67e3ac', mole: 'illus-mole.webp?v=v30.55.0-f67e3ac', mandarin: 'illus-mandarin.webp?v=v30.55.0-f67e3ac', woodpecker: 'illus-woodpecker.webp?v=v30.55.0-f67e3ac', magpie: 'illus-magpie.webp?v=v30.55.0-f67e3ac', pheasant: 'illus-pheasant.webp?v=v30.55.0-f67e3ac', boarlet: 'illus-boarlet.webp?v=v30.55.0-f67e3ac', ibis: 'illus-ibis.webp?v=v30.55.0-f67e3ac', ostrich: 'illus-ostrich.webp?v=v30.55.0-f67e3ac', gazelle: 'illus-gazelle.webp?v=v30.55.0-f67e3ac' });   // 2026-12-06 새 손님
// 2026-12-27 바람, 달 같은 환경 손님 열둘의 마지막 편지 그림 — 코덱스 재고 kiwi-assets/envstory-2026-12-11 (편지 글이 이 장면에 맞춰 쓰였는데 연결만 빠져 있었다)
const ENV = ['wind', 'maple', 'ginkgo', 'petals', 'wave', 'raincloud', 'moon', 'snow', 'dandelion', 'conch', 'mushroom', 'star'];
for (const id of ENV) GUEST_STORY[id] = `illus-${id}.webp?v=v30.55.0-f67e3ac`;
// 2026-12-06 사이 단계 편지(선물 3·7·15번째)에 손님 그림 대신 — 코덱스 재고 bond1~3-<id>.png (1 선물 받기 · 2 같이 놀기 · 3 가까운 사이)
export const GUEST_BOND = Object.fromEntries(['octopus', 'albatross', 'cormorant', 'kereru', 'takahe', 'badger', 'mole', 'mandarin', 'woodpecker', 'magpie', 'pheasant', 'boarlet', 'ibis', 'ostrich', 'gazelle', 'penguin', 'seaotter', 'seal', 'seaturtle', 'hermit', 'sandpiper', 'pelican', 'puffin', 'oystercatcher', 'tui', 'kea', 'fantail', 'pukeko', 'ruru', 'tuatara', 'snowyowl', 'ptarmigan', 'ermine', 'reindeer', 'snowmonkey', 'crane', 'swan', 'marten', 'pondturtle', 'riverotter', 'kingfisher', 'swallow', 'wagtail', 'waterdeer', 'chipmunk', 'meerkat', 'tortoise', 'sandcat', 'gull', 'crab', 'weka', 'hedgehog', 'duck', 'fox', 'rabbit', 'deer', 'sparrow', 'cat', 'squirrel', 'whiteeye', 'frog', 'egret', 'fennec', 'hoopoe', 'gecko', 'gerbil', 'camel', 'raccoon', ...ENV /* 2026-12-27 kiwi-assets/envbond-2026-12-27 */].map(id => [id, [1, 2, 3].map(k => `illus-bond${k}-${id}.webp?v=v30.55.0-f67e3ac`)]));

// v30.18 일지 크레용 낙서 · 잉크 도장 (재고 stock/diary 2026-10-22 → 2026-11-21 사용자 「그림체 확인하고 붙이자」)
//  낙서: 「키위의 그림」 쪽의 약 20%를 삽화 대신 크레용 낙서로 (같은 기록은 늘 같은 쪽)
//  도장: 사건 쪽·도착 쪽에 그 사건 도장. 그림(tools/diary-seals.py)은 잉크 모양(투명)만, 색은 ink 로 칠한다 — 밤 종이에선 밝게 섞음(parts.css .bookSeal)
//  doze 와 leaf 도장은 예전 그림이 게임과 어긋나(키위에 다리, 사람 우산) 빼 두었다가 2026-12-26 에 다시 그려 넣었다
export const DOODLE = {
  whale: 'diary-doodle-whale.webp?v=v30.55.0-f67e3ac', meteor: 'diary-doodle-meteor.webp?v=v30.55.0-f67e3ac', lighthouse: 'diary-doodle-lighthouse.webp?v=v30.55.0-f67e3ac',
  seabird: 'diary-doodle-seabird.webp?v=v30.55.0-f67e3ac', doze: 'diary-doodle-doze.webp?v=v30.55.0-f67e3ac', leaf: 'diary-doodle-leaf.webp?v=v30.55.0-f67e3ac', quiet: 'diary-doodle-calm.webp?v=v30.55.0-f67e3ac',
};
export const DOODLE_ARRIVE = 'diary-doodle-island.webp?v=v30.55.0-f67e3ac';   // 장소별 도착 그림이 없는 섬에서만
export const DOODLE_SHARE = 20;   // 100 중 (2026-12-26 그림이 늘어 앞서 40 에서 줄임, 낙서는 사건마다 한 장이다)
export const ARRIVE_DOODLE_SHARE = 15;   // 도착 쪽은 장소 그림이 생겨 낙서를 덜 낸다 (2026-12-26, 앞서 40)
export const SEAL = {
  whale: { file: 'diary-seal-whale.webp?v=v30.55.0-f67e3ac', ink: '#194a56', ko: '고래' },
  meteor: { file: 'diary-seal-meteor.webp?v=v30.55.0-f67e3ac', ink: '#1e2d4e', ko: '별똥별' },
  lighthouse: { file: 'diary-seal-lighthouse.webp?v=v30.55.0-f67e3ac', ink: '#a04439', ko: '등대' },
  seabird: { file: 'diary-seal-seabird.webp?v=v30.55.0-f67e3ac', ink: '#687149', ko: '바닷새' },
  doze: { file: 'diary-seal-doze.webp?v=v30.55.0-f67e3ac', ink: '#5a4874', ko: '조는 키위' },
  leaf: { file: 'diary-seal-leaf.webp?v=v30.55.0-f67e3ac', ink: '#2f6242', ko: '나뭇잎 지붕' },
  quiet: { file: 'diary-seal-calm.webp?v=v30.55.0-f67e3ac', ink: '#382115', ko: '잔잔한 바다' },
  arrive: { file: 'diary-seal-island.webp?v=v30.55.0-f67e3ac', ink: '#ca6e59', ko: '섬' },
};

const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// 이 사건, 이 때에 나올 수 있는 그림 모두 (시각을 모르면 낮, 낮 그림이 없는 사건은 가까운 때)
export function seaList(kind, at = NaN) {
  const old = ILLUS[kind] || [], set = SEA_ART[kind];
  if (!set) return old;
  let part = Number.isNaN(+new Date(at)) ? 'day' : dayPart(at);
  for (let i = 0; i < 3 && !set[part]; i++) part = SEA_NEAR[part];
  return [...Array.from({ length: set[part] }, (_, i) => `sea-${kind}-${part}-${i + 1}.webp?v=v30.55.0-f67e3ac`), ...(part === 'day' ? old : [])];
}
export function pickIllus(kind, seed, at) {
  const list = seaList(kind, at);
  return list && list.length ? list[hash(seed) % list.length] : null;
}
// 도착 그림: 그곳의 그때 그림. 눈밭과 가을 호숫가의 먼저 있던 그림은 세 번에 한 번 나온다
export function arriveIllus(to, seed = '', at = NaN) {
  if (!ARRIVE_PLACES.has(to)) return ARRIVE.default;
  if (ARRIVE[to] && hash(seed + ':old') % 3 === 0) return ARRIVE[to];
  return `arrive-${to}-${Number.isNaN(+new Date(at)) ? 'day' : dayPart(at)}.webp?v=v30.55.0-f67e3ac`;   // 시각을 모르면 낮
}
const doodled = (seed, share = DOODLE_SHARE) => hash(seed + ':doodle') % 100 < share;
// 사건 그림 한 쪽: { src, doodle } — 낙서가 있고 이 기록이 낙서 몫이면 낙서, 아니면 삽화
export function pickDrawn(kind, seed, at) {
  if (DOODLE[kind] && doodled(seed)) return { src: DOODLE[kind], doodle: true };
  const src = pickIllus(kind, seed, at); return src ? { src, doodle: false } : null;
}
export function arriveDrawn(to, seed, at) {
  if (!ARRIVE[to] && doodled(seed, ARRIVE_DOODLE_SHARE)) return { src: DOODLE_ARRIVE, doodle: true };
  return { src: arriveIllus(to, seed, at), doodle: false };
}
// 도장: { file, ink, ko, tilt } — 기울기는 기록마다 고정 (−9° ~ 9°)
export function sealOf(kind, seed) {
  const s = SEAL[kind]; return s ? { ...s, tilt: (hash(seed + ':seal') % 19) - 9 } : null;
}
