// Water characteristics for the experimental renderer. Current is in world units per second.
export const WATER_KINDS = {
  sea: { swell: 1, crest: 1, glint: 1, tempo: 1, current: [0, 0], rim: 1, ripple: { rings: 3, size: 1, life: 1, stretch: 1 } },
  lake: { swell: 0.40, crest: 0.20, glint: 0.78, tempo: 0.58, current: [0.16, 0.02], rim: 0.56, ripple: { rings: 2, size: 1.02, life: 1, stretch: 1 } },
  glacier: { swell: 0.24, crest: 0.06, glint: 0.44, tempo: 0.52, current: [0.12, 0.02], rim: 0.33, ripple: { rings: 2, size: 0.88, life: 1.06, stretch: 1 } },
  river: { swell: 0.51, crest: 0.14, glint: 0.70, tempo: 0.81, current: [1.05, 0.12], rim: 0.38, ripple: { rings: 2, size: 0.9, life: 0.82, stretch: 1.23 } },
  wideRiver: { swell: 0.35, crest: 0.12, glint: 0.63, tempo: 0.63, current: [0.72, 0.06], rim: 0.35, ripple: { rings: 2, size: 1.04, life: 0.9, stretch: 1.2 } },
  pond: { swell: 0.16, crest: 0, glint: 0.52, tempo: 0.46, current: [0, 0], rim: 0.17, ripple: { rings: 1, size: 0.74, life: 0.92, stretch: 1 } },
  spring: { swell: 0.12, crest: 0, glint: 0.39, tempo: 0.62, current: [0.08, 0], rim: 0.14, ripple: { rings: 1, size: 0.63, life: 0.74, stretch: 1 } },
  stream: { swell: 0.29, crest: 0.10, glint: 0.70, tempo: 1.15, current: [1.48, 0.22], rim: 0.25, ripple: { rings: 2, size: 0.68, life: 0.72, stretch: 1.3 } },
};

export const SIM_MAPS = {
  beach: 'sea', fall: 'lake', cherry: 'river', oasis: 'pond', nz: 'stream',
  hangang: 'wideRiver', 'hot-spring': 'spring', lotus: 'pond', glacier: 'glacier',
  alpine: 'lake', birch: 'lake', hydrangea: 'pond',
};
// 있으면 쓰는 판: 물속 돌(<판>-rock25.webp)과 거품 띠(<판>-foam.webp). 없는 장소에서 매번 물어보면 헛 요청과 콘솔 오류가 남는다 (2026-12-28).
//  그림을 더하거나 빼면 여기도 고친다 (test/painted.test.mjs 가 assets 와 견준다)
export const ROCK25 = new Set(['plate', 'tall']);
export const DAY_FOAM = new Set(['plate', 'tall', 'fall', 'fall-tall', 'glacier', 'glacier-tall', 'nz', 'nz-tall', 'oasis', 'oasis-tall', 'alpine-tall', 'birch-tall', 'cherry-tall', 'hydrangea-tall', 'hangang-water-tall', 'hot-spring-water-tall']);
