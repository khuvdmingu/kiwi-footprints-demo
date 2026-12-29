// place-props.js — 장소마다 숲 가장자리에 놓인 소품 두세 가지 (2026-12-25)
//
//  섬에 배경처럼 처음부터 있는 물건이다. 모으거나 누르지 않는다. 키위가 앞을 지나간다.
//  그림: 블렌더로 만든 모양을 맵 그림의 붓질로 다시 칠한 것(2026-12-02, work/_blender-kiwi/props/paintover)
//   → assets/props/<그림체>-<물건>.webp. 그 장소에 갈 때만 읽는다.
//  자리: x = 화면 폭 비율. 지은 것(build.js), 계절 장식(seasons.js), 할로윈 장식과 겹치면 그 동안은 비켜 준다.
//  밤과 노을은 따로 그린 그림이 없다. 지은 것, 계절 장식과 같이 화면 위에 덮이는 시간 빛으로 어두워진다.
//  ?props=0 이면 끈다 (견주어 보기).
import { dropShadow } from './shadow.js?v=v30.57.0-154e1b3';
import { MAPS } from './maps.js?v=v30.57.0-154e1b3';

// 물건 높이 (화면 짧은 변 비율)
export const PROP_H = {
  signpost: 0.088, anchor: 0.07, glassfloat: 0.042, mushrooms: 0.05, well: 0.066, snowbunny: 0.042, sotdae: 0.12, leafpile: 0.036,
  pagoda: 0.108, petalpile: 0.036, cactus: 0.078, jangdok: 0.066, doldam: 0.046, beehive: 0.06, bamboo: 0.11, sunflower: 0.1,
  scarecrow: 0.1, haybale: 0.06, hareubang: 0.096, stonegate: 0.07, bench: 0.062,
};
const A = 0.365, B = 0.58, C = 0.65;   // 기본 자리 둘, 셋째 자리 (가운데 아래는 글씨 쓰는 곳이라 비운다)
const two = (a, b, c) => [[a, A], [b, B], ...(c ? [[c, C]] : [])].map(([k, x]) => ({ k, x }));

// 장소 → 소품 (그림체-물건). 그 장소의 풍경에 있을 법한 것만 골랐다
export const PLACE_PROPS = {
  beach: two('beach-signpost', 'misc-glassfloat', 'beach-anchor'),
  nz: two('nz-mushrooms', 'nz-well'),
  snow: two('snow-snowbunny', 'snow-sotdae'),
  fall: two('fall2-leafpile', 'fall2-jangdok'),
  zen: two('zen-pagoda', 'zen-sotdae'),
  cherry: two('cherry-petalpile', 'cherry-sotdae'),
  oasis: two('oasis-cactus', 'oasis-jangdok'),
  glacier: two('oasis-signpost', 'snow-doldam'),
  fjord: two('misc2-anchor', 'snow-doldam'),
  maple: two('fall2-leafpile', 'a_fall-pagoda'),
  wisteria: two('a_fall-well', 'cherry-pagoda'),
  savanna: two('oasis-signpost', 'oasis-doldam'),
  lotus: two('cherry-pagoda', 'zen-jangdok'),
  heather: two('oasis-signpost', 'zen-doldam'),
  lavender: two('misc-beehive', 'oasis-signpost'),
  alpine: two('oasis-signpost', 'snow-doldam'),
  bamboo: two('nz-bamboo', 'zen-jangdok'),
  birch: two('nz-mushrooms', 'fall2-leafpile'),
  sunflower: two('misc-sunflower', 'fall2-scarecrow'),
  tulip: two('misc-beehive', 'oasis-signpost'),
  paddy: two('fall2-scarecrow', 'zen-sotdae', 'fall2-haybale'),
  pinecove: two('misc2-anchor', 'nz-mushrooms'),
  lagoon: two('beach-signpost', 'misc-glassfloat'),
  pinksand: two('beach-anchor', 'misc-glassfloat'),
  ginkgo: two('fall2-hareubang', 'fall2-jangdok'),
  canyon: two('oasis-cactus', 'oasis-signpost'),
  basalt: two('zen-hareubang', 'misc-glassfloat'),
  hydrangea: two('zen-hareubang', 'zen-doldam'),
  mangrove: two('beach-signpost', 'misc-glassfloat'),
  rainforest: two('nz-mushrooms', 'cherry-stonegate'),
  cypress: two('a_fall-signpost', 'nz-mushrooms'),
  'hydrangea-cove': two('zen-hareubang', 'misc-glassfloat'),
  'hot-spring': two('zen-jangdok', 'snow-doldam'),
  hangang: two('cherry-bench', 'zen-sotdae'),
  'bamboo-bay': two('nz-bamboo', 'cherry-stonegate'),
  'lavender-sandbar': two('misc-beehive', 'oasis-signpost'),
  'shell-cove': two('beach-signpost', 'misc-glassfloat'),
  'sand-point': two('beach-anchor', 'misc-glassfloat'),
  'lighthouse-point': two('misc2-anchor', 'beach-signpost'),
  'glow-bay': two('zen-doldam', 'misc-glassfloat'),
  'winter-shore': two('snow-snowbunny', 'snow-sotdae'),
};
export const propsFor = map => PLACE_PROPS[map] || PLACE_PROPS[MAPS[map]?.like] || [];
export const propHeight = k => PROP_H[k.split('-').pop()];

const IM = {};   // 이름 → 그림 (읽기 전엔 null). 다녀간 장소 것은 남겨 둔다 (한 장 10KB 안팎)
function image(k) {
  if (!(k in IM)) { IM[k] = null; const i = new Image(); i.onload = () => { IM[k] = i; }; i.src = `assets/props/${k}.webp?v=v30.57.0-154e1b3`; }
  return IM[k];
}

// 서는 자리 [{ k, im, x, y(바닥), w, h }]. busy = 먼저 자리 잡은 것 [{ x, w }] (지은 것, 계절 장식) — 겹치면 안 놓는다
export function propSpots(beach, map, plate = null, busy = []) {
  const { W, H } = beach, S = Math.min(W, H), out = [];
  for (const p of propsFor(map)) {
    const im = image(p.k); if (!im) continue;
    const x = W * p.x, h = S * propHeight(p.k), w = h * im.width / im.height, y0 = (beach.standAt?.(x) ?? beach.grass(x)) + S * 0.05;
    if (busy.some(b => Math.abs(b.x - x) < (b.w + w) / 2)) continue;
    const y = Math.min(y0 + S * 0.09, Math.max(y0, plate?.clearOfLeaves?.(x, w, h) ?? y0));   // 잎에 묻히는 만큼만 앞으로 (seasons.js 와 같은 규칙)
    if (isFinite(x) && isFinite(y)) out.push({ k: p.k, im, x, y, w, h });
  }
  return out;
}

export function drawProps(ctx, spots) {
  for (const { im, x, y, w, h } of spots) {
    dropShadow(ctx, im, x, y, w, h, { alpha: 0.24, squash: 0.2, lean: 0.8, contact: 0.8 });
    ctx.drawImage(im, x - w / 2, y - h, w, h);
  }
}
