// illus.js — v28.18 키위가 그린 이야기 그림 (항해 일지 · 손님 편지)
//
//  그림: assets/illus-*.webp — Claude 재고 stock/diary/scene (2026-10-22, nano_banana_pro) + Codex 재고 stock/stories/2026-10-21 (gpt_image_2_5)
//  같은 사건에 두 판이 있으면(고래 · 잎 우산) 이름을 달리해 둘 다 쓴다 (사용자 2026-10-24 "중복되어도 다른 이름으로 다 쓰자")
//  고르는 법: 같은 기록은 언제 열어도 같은 그림 (기록 시각으로 정한다)

export const ILLUS = {
  whale: ['illus-whale.webp?v=v30.52.0-8e405d0', 'illus-whale-b.webp?v=v30.52.0-8e405d0'],
  meteor: ['illus-meteor.webp?v=v30.52.0-8e405d0'],
  lighthouse: ['illus-lighthouse.webp?v=v30.52.0-8e405d0'],
  seabird: ['illus-seabird.webp?v=v30.52.0-8e405d0'],
  doze: ['illus-doze.webp?v=v30.52.0-8e405d0'],
  leaf: ['illus-leaf.webp?v=v30.52.0-8e405d0', 'illus-leaf-b.webp?v=v30.52.0-8e405d0'],
  // 아무 일 없던 바다(quiet) — 키위가 상상으로 그린 바다
  quiet: ['illus-flyingfish.webp?v=v30.52.0-8e405d0', 'illus-dolphins.webp?v=v30.52.0-8e405d0', 'illus-bottle.webp?v=v30.52.0-8e405d0', 'illus-plankton.webp?v=v30.52.0-8e405d0', 'illus-rainbow.webp?v=v30.52.0-8e405d0', 'illus-flyinghat.webp?v=v30.52.0-8e405d0'],
};
// 도착: 장소마다 (없으면 기본)
export const ARRIVE = { snow: 'illus-snowkiwi.webp?v=v30.52.0-8e405d0', fall: 'illus-leafpile.webp?v=v30.52.0-8e405d0', default: 'illus-arrive.webp?v=v30.52.0-8e405d0' };
// 손님의 마지막 편지에 손님 그림 대신
export const GUEST_STORY = { gull: 'illus-gull.webp?v=v30.52.0-8e405d0', weka: 'illus-weka.webp?v=v30.52.0-8e405d0', cat: 'illus-cat.webp?v=v30.52.0-8e405d0', crab: 'illus-crab.webp?v=v30.52.0-8e405d0',
  // 2026-12-06 그림이 없던 16 — 코덱스 재고 kiwi-assets/codex-night-2026-12-02/out/story-<id>.png (1100 폭 webp)
  hedgehog: 'illus-hedgehog.webp?v=v30.52.0-8e405d0', duck: 'illus-duck.webp?v=v30.52.0-8e405d0', fox: 'illus-fox.webp?v=v30.52.0-8e405d0', rabbit: 'illus-rabbit.webp?v=v30.52.0-8e405d0', deer: 'illus-deer.webp?v=v30.52.0-8e405d0', sparrow: 'illus-sparrow.webp?v=v30.52.0-8e405d0', squirrel: 'illus-squirrel.webp?v=v30.52.0-8e405d0', whiteeye: 'illus-whiteeye.webp?v=v30.52.0-8e405d0', frog: 'illus-frog.webp?v=v30.52.0-8e405d0', egret: 'illus-egret.webp?v=v30.52.0-8e405d0', fennec: 'illus-fennec.webp?v=v30.52.0-8e405d0', hoopoe: 'illus-hoopoe.webp?v=v30.52.0-8e405d0', gecko: 'illus-gecko.webp?v=v30.52.0-8e405d0', gerbil: 'illus-gerbil.webp?v=v30.52.0-8e405d0', camel: 'illus-camel.webp?v=v30.52.0-8e405d0', raccoon: 'illus-raccoon.webp?v=v30.52.0-8e405d0' };
Object.assign(GUEST_STORY, { penguin: 'illus-penguin.webp?v=v30.52.0-8e405d0', seaotter: 'illus-seaotter.webp?v=v30.52.0-8e405d0', seal: 'illus-seal.webp?v=v30.52.0-8e405d0', seaturtle: 'illus-seaturtle.webp?v=v30.52.0-8e405d0', hermit: 'illus-hermit.webp?v=v30.52.0-8e405d0', sandpiper: 'illus-sandpiper.webp?v=v30.52.0-8e405d0', pelican: 'illus-pelican.webp?v=v30.52.0-8e405d0', puffin: 'illus-puffin.webp?v=v30.52.0-8e405d0', oystercatcher: 'illus-oystercatcher.webp?v=v30.52.0-8e405d0', tui: 'illus-tui.webp?v=v30.52.0-8e405d0', kea: 'illus-kea.webp?v=v30.52.0-8e405d0', fantail: 'illus-fantail.webp?v=v30.52.0-8e405d0', pukeko: 'illus-pukeko.webp?v=v30.52.0-8e405d0', ruru: 'illus-ruru.webp?v=v30.52.0-8e405d0', tuatara: 'illus-tuatara.webp?v=v30.52.0-8e405d0', snowyowl: 'illus-snowyowl.webp?v=v30.52.0-8e405d0', ptarmigan: 'illus-ptarmigan.webp?v=v30.52.0-8e405d0', ermine: 'illus-ermine.webp?v=v30.52.0-8e405d0', reindeer: 'illus-reindeer.webp?v=v30.52.0-8e405d0', snowmonkey: 'illus-snowmonkey.webp?v=v30.52.0-8e405d0', crane: 'illus-crane.webp?v=v30.52.0-8e405d0', swan: 'illus-swan.webp?v=v30.52.0-8e405d0', marten: 'illus-marten.webp?v=v30.52.0-8e405d0', pondturtle: 'illus-pondturtle.webp?v=v30.52.0-8e405d0', riverotter: 'illus-riverotter.webp?v=v30.52.0-8e405d0', kingfisher: 'illus-kingfisher.webp?v=v30.52.0-8e405d0', swallow: 'illus-swallow.webp?v=v30.52.0-8e405d0', wagtail: 'illus-wagtail.webp?v=v30.52.0-8e405d0', waterdeer: 'illus-waterdeer.webp?v=v30.52.0-8e405d0', chipmunk: 'illus-chipmunk.webp?v=v30.52.0-8e405d0', meerkat: 'illus-meerkat.webp?v=v30.52.0-8e405d0', tortoise: 'illus-tortoise.webp?v=v30.52.0-8e405d0', sandcat: 'illus-sandcat.webp?v=v30.52.0-8e405d0' });   // 2026-12-06 새 손님
Object.assign(GUEST_STORY, { octopus: 'illus-octopus.webp?v=v30.52.0-8e405d0', albatross: 'illus-albatross.webp?v=v30.52.0-8e405d0', cormorant: 'illus-cormorant.webp?v=v30.52.0-8e405d0', kereru: 'illus-kereru.webp?v=v30.52.0-8e405d0', takahe: 'illus-takahe.webp?v=v30.52.0-8e405d0', badger: 'illus-badger.webp?v=v30.52.0-8e405d0', mole: 'illus-mole.webp?v=v30.52.0-8e405d0', mandarin: 'illus-mandarin.webp?v=v30.52.0-8e405d0', woodpecker: 'illus-woodpecker.webp?v=v30.52.0-8e405d0', magpie: 'illus-magpie.webp?v=v30.52.0-8e405d0', pheasant: 'illus-pheasant.webp?v=v30.52.0-8e405d0', boarlet: 'illus-boarlet.webp?v=v30.52.0-8e405d0', ibis: 'illus-ibis.webp?v=v30.52.0-8e405d0', ostrich: 'illus-ostrich.webp?v=v30.52.0-8e405d0', gazelle: 'illus-gazelle.webp?v=v30.52.0-8e405d0' });   // 2026-12-06 새 손님
// 2026-12-06 사이 단계 편지(선물 3·7·15번째)에 손님 그림 대신 — 코덱스 재고 bond1~3-<id>.png (1 선물 받기 · 2 같이 놀기 · 3 가까운 사이)
export const GUEST_BOND = Object.fromEntries(['octopus', 'albatross', 'cormorant', 'kereru', 'takahe', 'badger', 'mole', 'mandarin', 'woodpecker', 'magpie', 'pheasant', 'boarlet', 'ibis', 'ostrich', 'gazelle', 'penguin', 'seaotter', 'seal', 'seaturtle', 'hermit', 'sandpiper', 'pelican', 'puffin', 'oystercatcher', 'tui', 'kea', 'fantail', 'pukeko', 'ruru', 'tuatara', 'snowyowl', 'ptarmigan', 'ermine', 'reindeer', 'snowmonkey', 'crane', 'swan', 'marten', 'pondturtle', 'riverotter', 'kingfisher', 'swallow', 'wagtail', 'waterdeer', 'chipmunk', 'meerkat', 'tortoise', 'sandcat', 'gull', 'crab', 'weka', 'hedgehog', 'duck', 'fox', 'rabbit', 'deer', 'sparrow', 'cat', 'squirrel', 'whiteeye', 'frog', 'egret', 'fennec', 'hoopoe', 'gecko', 'gerbil', 'camel', 'raccoon'].map(id => [id, [1, 2, 3].map(k => `illus-bond${k}-${id}.webp?v=v30.52.0-8e405d0`)]));

// v30.18 일지 크레용 낙서 · 잉크 도장 (재고 stock/diary 2026-10-22 → 2026-11-21 사용자 「그림체 확인하고 붙이자」)
//  낙서: 「키위의 그림」 쪽의 약 40%를 삽화 대신 크레용 낙서로 (같은 기록은 늘 같은 쪽)
//  도장: 사건 쪽·도착 쪽에 그 사건 도장. 그림(tools/diary-seals.py)은 잉크 모양(투명)만, 색은 ink 로 칠한다 — 밤 종이에선 밝게 섞음(parts.css .bookSeal)
//  doze(키위에 다리)·leaf(잎 대신 사람 우산) 도장은 그림이 게임과 어긋나 뺐다 — 다시 그리면 SEAL 에 더한다
export const DOODLE = {
  whale: 'diary-doodle-whale.webp?v=v30.52.0-8e405d0', meteor: 'diary-doodle-meteor.webp?v=v30.52.0-8e405d0', lighthouse: 'diary-doodle-lighthouse.webp?v=v30.52.0-8e405d0',
  seabird: 'diary-doodle-seabird.webp?v=v30.52.0-8e405d0', doze: 'diary-doodle-doze.webp?v=v30.52.0-8e405d0', leaf: 'diary-doodle-leaf.webp?v=v30.52.0-8e405d0', quiet: 'diary-doodle-calm.webp?v=v30.52.0-8e405d0',
};
export const DOODLE_ARRIVE = 'diary-doodle-island.webp?v=v30.52.0-8e405d0';   // 장소별 도착 그림이 없는 섬에서만
export const DOODLE_SHARE = 40;   // 100 중
export const SEAL = {
  whale: { file: 'diary-seal-whale.webp?v=v30.52.0-8e405d0', ink: '#194a56', ko: '고래' },
  meteor: { file: 'diary-seal-meteor.webp?v=v30.52.0-8e405d0', ink: '#1e2d4e', ko: '별똥별' },
  lighthouse: { file: 'diary-seal-lighthouse.webp?v=v30.52.0-8e405d0', ink: '#a04439', ko: '등대' },
  seabird: { file: 'diary-seal-seabird.webp?v=v30.52.0-8e405d0', ink: '#687149', ko: '바닷새' },
  quiet: { file: 'diary-seal-calm.webp?v=v30.52.0-8e405d0', ink: '#382115', ko: '잔잔한 바다' },
  arrive: { file: 'diary-seal-island.webp?v=v30.52.0-8e405d0', ink: '#ca6e59', ko: '섬' },
};

const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
export function pickIllus(kind, seed) {
  const list = ILLUS[kind];
  return list && list.length ? list[hash(seed) % list.length] : null;
}
export const arriveIllus = to => ARRIVE[to] || ARRIVE.default;
const doodled = seed => hash(seed + ':doodle') % 100 < DOODLE_SHARE;
// 사건 그림 한 쪽: { src, doodle } — 낙서가 있고 이 기록이 낙서 몫이면 낙서, 아니면 삽화
export function pickDrawn(kind, seed) {
  if (DOODLE[kind] && doodled(seed)) return { src: DOODLE[kind], doodle: true };
  const src = pickIllus(kind, seed); return src ? { src, doodle: false } : null;
}
export function arriveDrawn(to, seed) {
  if (!ARRIVE[to] && doodled(seed)) return { src: DOODLE_ARRIVE, doodle: true };
  return { src: arriveIllus(to), doodle: false };
}
// 도장: { file, ink, ko, tilt } — 기울기는 기록마다 고정 (−9° ~ 9°)
export function sealOf(kind, seed) {
  const s = SEAL[kind]; return s ? { ...s, tilt: (hash(seed + ':seal') % 19) - 9 } : null;
}
