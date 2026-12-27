// painted/gamewater.js — 게임용 「새 물」: 설정 › 화면 › 3D 그래픽의 맨 아래 그림 층(모래·물)을 대신 그린다. 키위·발자국 글씨·생물·날씨는 게임 2D 그대로
//  사용자 2026-11-25
//   "키위 글씨는 이전이랑 같게하고 바다랑 물가부분만 바꾸란건데"
//   "바다~해안선 부분 파도 형태가 너무 기계적이야. 바위도 3d나 2.5로 만들자"
//  해변 3D(src/beach3d)와 같은 약속으로 게임에 붙는다 (src/beach3d/game.js 가 부른다):
//   load() · ready · resize(W, H, dpr) · setHour · setWeatherNow · setGlitter · setEdge(d, x0, x1) · frame() · dispose() · u
//  · 그림이 화면을 꽉 채우게(cover) 위에서 내려다본다 — 게임의 2D 키위·글씨와 칸까지 겹쳐야 해서 시점은 기울이지 않는다
//  · 물은 공용 시뮬레이션(src/sandsim, 모래 고정)이 흐르게 하고, 게임이 넘긴 물가선 쪽으로 당긴다 → 글씨를 지우는 자리와 물이 맞다
//  · 바다 색은 그림에서 뽑은 얕은·중간·깊은 세 빛깔. 너울은 방향·길이·빠르기가 다른 세 갈래가 묶음(세트)으로 들쭉날쭉 온다 (기계적인 줄무늬 X)
//  · 바위 2.5D: 바위 있는 땅 ÷ 바위 없는 모래의 밝기 비율을 그림에 곱한다 (윗면·해 쪽 밝게, 반대쪽·드리운 그림자 짙게) + 들이치는 물의 물보라
import * as THREE from 'three';
import { Sim } from '../sandsim/sim.js?v=v30.53.0-44090ec';
import { makeWaveSlopes, WAVE_TEX } from '../beach3d/water/normals.js?v=v30.53.0-44090ec';
import { PB, gridOf, shoreFn, buildBase, pixelsOf, sandH } from './base.js?v=v30.53.0-44090ec';
import { WATER_KINDS, SIM_MAPS, ROCK25, DAY_FOAM } from './kinds.js?v=v30.53.0-44090ec';
import { buildRocks } from './rocks3d.js?v=v30.53.0-44090ec';
import { RockSplash } from './rock-splash.js?v=v30.53.0-44090ec';
import { unpackImage, nextFrame } from '../plate.js?v=v30.53.0-44090ec';   // 큰 그림을 다른 스레드에서 풀기
import { rockFree } from './rock-fill.js?v=v30.53.0-44090ec';   // 3D 바위가 없는 장소: 노을·밤·새벽에 바위 자리를 메울 바다
import { artAt } from '../atmos.js?v=v30.53.0-44090ec';        // 시간대 그림 가중치 — 2D 게임·해변 3D 와 같은 식
import { skyAt } from '../gfx3d/sky.js?v=v30.53.0-44090ec';    // 시간대의 밤·노을 정도

const CALM_PHASES = ['dawn', 'sunset', 'night'];
const PHASE_FOAM = {
  tall: ['night'],
  fall: CALM_PHASES, 'fall-tall': CALM_PHASES,
  oasis: CALM_PHASES, 'oasis-tall': CALM_PHASES,
  nz: CALM_PHASES, 'nz-tall': CALM_PHASES,
  glacier: CALM_PHASES, 'glacier-tall': CALM_PHASES,
};
const ART = { day: '', sunset: '-sunset', night: '-night', dawn: '-dawn' };   // 시간대 그림 파일 꼬리표
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const SUN = new THREE.Vector3(0.45, 0.78, -0.45).normalize();   // 그림의 빛 (오른쪽 위에서)
//  너울 세 갈래의 [방향 x, 방향 z, 물결 수 K, 빠르기 S] — 아래 셰이더 swells() 와 같은 값 (윤슬이 물마루를 타는 데 쓴다 — glintAt)
//  물가 거품 띠 (계획 2단계): on = 0 이면 예전처럼 그림을 통째로 민다 · gap = 거품이 물가선에서 이만큼(세계) 뒤처지면 다 스러진다
export const FOAM = { on: 1, gap: 0.6 };
//  물 건드리기 (2026-11-30): 물을 누르면 그 자리에서 물결 고리가 퍼진다. life = 고리가 스러지기까지(초) · max = 한꺼번에 그리는 수
//  rain = 비가 한창일 때 빗방울이 1초에 몇 번 물결을 일으키나 (작고 옅은 고리 — 누른 것보다 약하다)
export const POKE = { life: 4.0, max: 16, rain: 3.2 };
export { WATER_KINDS, SIM_MAPS };   // 물의 성격 · 새 물을 쓰는 장소 (src/painted/kinds.js — 게임 쪽이 이 무거운 모듈을 읽기 전에도 알아야 한다)
export const SWELLS = [[0.32, -1, 1.05, 1.7], [-0.32, -1, 1.2, 1.85], [-0.06, -1, 0.75, 1.3]];

const GRID_GLSL = (g) => /* glsl */`
  const vec2 GRID = vec2(${g.nx}., ${g.nz}.);
  const float CELL = ${g.cell};
  vec4 at(sampler2D t, ivec2 p) { return texelFetch(t, clamp(p, ivec2(0), ivec2(GRID) - 1), 0); }
  vec4 bilin(sampler2D t, vec2 uv) {
    vec2 q = uv * GRID - .5; ivec2 i = ivec2(floor(q)); vec2 r = q - floor(q);
    return mix(mix(at(t, i), at(t, i + ivec2(1, 0)), r.x), mix(at(t, i + ivec2(0, 1)), at(t, i + ivec2(1, 1)), r.x), r.y);
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  //  너울 세 갈래 — 방향·길이·빠르기가 다르고, 갈래마다 느린 무늬로 세졌다 약해졌다 한다(파도 묶음). 바다 쪽(+z)에서 뭍 쪽으로 온다
  //  돌려주는 값: xy = 물 면 기울기, z = 높이 (-1~1 쯤)
  vec3 swells(vec2 xz, float t) {
    vec3 o = vec3(0.);
    vec2 D[3]; D[0] = normalize(vec2(.32, -1.)); D[1] = normalize(vec2(-.32, -1.)); D[2] = normalize(vec2(-.06, -1.));   // 왼쪽·오른쪽 비스듬히 대칭 + 거의 곧게 — 마루가 엇갈린다
    float K[3]; K[0] = 1.05; K[1] = 1.2; K[2] = .75;
    float S[3]; S[0] = 1.7; S[1] = 1.85; S[2] = 1.3;
    float A[3]; A[0] = .36; A[1] = .34; A[2] = .24;
    for (int i = 0; i < 3; i++) {
      float ph = dot(xz, D[i]) * K[i] - t * S[i] + float(i) * 2.1;
      float env = smoothstep(.2, .85, vnoise(vec2(dot(xz, vec2(D[i].y, -D[i].x)) * .07 + float(i) * 7.3, (dot(xz, D[i]) - t * S[i] / K[i]) * .045)));
      float a = A[i] * env;
      o.xy += a * K[i] * cos(ph) * D[i]; o.z += a * sin(ph);
    }
    return o;
  }
`;

//  땅·물 면은 높이를 가진다 (위에서 보면 모양은 같고, 3D 바위가 물 면보다 높은 부분만 보이게 깊이로 가린다)
const VERT = (g) => /* glsl */`
  uniform sampler2D uS; varying vec2 vUv;
  void main() { vUv = uv; ivec2 c = clamp(ivec2(floor(vec2(uv.x, 1. - uv.y) * vec2(${g.nx}., ${g.nz}.))), ivec2(0), ivec2(${g.nx - 1}, ${g.nz - 1}));
    vec4 st = texelFetch(uS, c, 0); vec3 p = position; p.y = st.r + (st.g > .002 ? st.g : 0.);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const FRAG = (g) => GRID_GLSL(g) + /* glsl */`
  uniform sampler2D uS, uV, uBase, uDry, uWave, uRockM, uR25;   // uR25 = 물속 돌 2.5D 판 (1600px — R 돌 자리 · G 높이)
  uniform sampler2D uDryB, uArtB, uSeaPB; uniform float uMixB, uCaus;   // 시간대 그림: 지금 판(uDry·uArt·uSeaP)에 넘어가는 판(…B)을 uMixB 만큼 섞는다 (2026-11-28 — 노을·밤에도 새 물)
  vec4 dryT(vec2 uv) { vec4 a = texture(uDry, uv); return uMixB > .002 ? mix(a, texture(uDryB, uv), uMixB) : a; }
  uniform sampler2D uArt, uSeaP, uEdgeOff;   // 원래 그림 · 바위 지운 바다 판 · 칸 줄마다 물가선이 그려진 물가선에서 밀린 거리(세계, + = 바다 쪽)
  //  r = 빠질 때는 천천히 따라가는 물가선(거품이 남는 자리) · g = 지금 물가선
  vec2 edgeOff2(float x) { float f = x * GRID.x - .5; int i = int(floor(f)); float r = f - floor(f);
    return mix(texelFetch(uEdgeOff, ivec2(clamp(i, 0, int(GRID.x) - 1), 0), 0).rg, texelFetch(uEdgeOff, ivec2(clamp(i + 1, 0, int(GRID.x) - 1), 0), 0).rg, r); }
  float shoreTop(float x) { float f = x * GRID.x - .5; int i = int(floor(f)); float r = f - floor(f);   // b = 그려진 물가선이 판 위 끝에서 떨어진 거리(세계)
    return mix(texelFetch(uEdgeOff, ivec2(clamp(i, 0, int(GRID.x) - 1), 0), 0).b, texelFetch(uEdgeOff, ivec2(clamp(i + 1, 0, int(GRID.x) - 1), 0), 0).b, r); }
  //  큰 파도(글자 지우기)는 물가선을 8칸쯤 밀어 올리는데 미는 폭은 6칸 남짓 → 그림이 세로로 늘어나다 거울처럼 접혔다 (2026-12-24).
  //  많이 밀 때는 물가선 아래 2칸부터 판 아래 끝까지 고르게 풀어 읽는다: 늘어나기만 하고 접히지 않으며, 판 밖을 읽지 않는다. e = 밀린 거리(+ = 뭍 쪽)
  vec2 pushK(float shiftK, vec2 e, float dS, float sea) {
    vec2 wide = max(min(2.4 * e, e + sea - 2.), .5);
    return mix(vec2(shiftK), 1. - clamp((dS + e - 2.) / wide, 0., 1.), smoothstep(2., 3.5, e));
  }
  //  거품 띠 판 (assets/<판>-foam.webp — tools/foam-layer.py, 2026-11-29): 위 칸 = 거품을 지운 바다 색 · 아래 칸 = 거품인 정도(옅은 물막 ~ 흰 가닥).
  //  거품의 모습 = 원래 바다 판 − 거품 지운 색. 그 차이를 그대로 얹으면 원래 그림, 덜 얹으면 거품이 스러진다 → 물빛과 거품을 따로 움직일 수 있다
  uniform sampler2D uFoamT, uAltFoamT; uniform float uFoamOk;
  uniform vec2 uFoamMode;   // 그림 벌 A·B가 읽을 거품 판: 0 없음 · 1 기본 슬롯 · 2 다른 슬롯
  uniform float uNightShare;
  uniform vec3 uKind;   // x 너울 · y 부서지는 거품 · z 햇빛 반짝임
  uniform vec4 uCurrent;   // xy 흐름 · z 너울의 빠르기 · w 물가선 밝기
  uniform vec4 uPoke[${POKE.max}]; uniform int uPokeN;   // 누른 자리: (x, z — 세계 · 누른 때 · 세기)
  uniform vec4 uRipple;   // x 고리 수 · y 크기 · z 수명(초) · w 흐르는 방향으로 늘어나는 비율
  const float FOAM_GAP = ${FOAM.gap.toFixed(3)};   // 거품이 물가선에서 이만큼(세계) 뒤처지면 다 스러진다
  vec3 foamSea(sampler2D foam, vec2 uv) { return texture(foam, vec2(uv.x, .5 + clamp(uv.y, .003, .997) * .5)).rgb; }
  float foamAmt(sampler2D foam, vec2 uv, float lod) { return sqrt(texture(foam, vec2(uv.x, clamp(uv.y, .02, .98) * .5), lod).r); }
  vec4 artT(vec2 uv) { vec4 a = texture(uArt, uv); return uMixB > .002 ? mix(a, texture(uArtB, uv), uMixB) : a; }
  //  바위 지운 바다 판은 낮 것만 원래 그림과 색이 맞다. 노을·밤 판은 색조가 달라(청록) 돌 둘레에 얼룩이 졌다 (2026-11-28)
  //  → 낮이 아닌 판은 그 시간의 원래 그림을 넓게 흐려 읽는다 (돌이 둘레 물빛에 섞여 옅은 그늘처럼 남는다 — 그 위에 3D 바위가 선다)
  uniform float uSeaOk, uSeaOkB, uRock3D;
  float gMove = 0.;   // 바다 그림이 많이 밀렸나 (0 제자리 ~ 1). 3D 바위 없는 장소: 제자리일 땐 원본 그대로, 밀릴 땐 바위를 지운 물만 밀고 바위는 제자리에 다시 그린다 (2026-12-24)
  float rockAround(vec2 uv) { return smoothstep(.02, .2, texture(uRockM, uv, 3.5).a); }   // 바위와 그 둘레 (그림 속 물결 고리까지 — 틀만 지우면 밀린 자리에 테두리가 남는다)
  vec3 paintedSea(sampler2D art, sampler2D sea, float seaOk, vec2 uv) {
    float gone = max(uRock3D, gMove);   // 바위를 지우는 정도 — 3D 바위가 서지 않는데 늘 지우면 낮에만 바위가 사라졌다 (2026-12-24)
    vec3 c = texture(art, uv).rgb;
    if (gone < .002) return c;
    vec3 fill = seaOk > .5 ? texture(sea, uv).rgb : texture(art, uv, 5.5).rgb;
    return mix(c, fill, max(smoothstep(.15, .6, texture(uRockM, uv).a) * uRock3D, rockAround(uv) * gMove));
  }
  // 파도가 빠질 때 거품은 뒤에 남고 옅은 물막부터 스러진다. 시간대마다 같은 판에서 색과 거품 차이를 구한다.
  //  3D 바위가 없는 장소: 거품 띠 판이 바위의 흰 반짝임까지 거품으로 잡아 그 둘레가 네모나게 바뀌었다 → 바위 둘레는 원래 그림 그대로 (2026-12-24)
  float offRock(vec2 uv) { return 1. - (1. - uRock3D) * smoothstep(.0, .22, texture(uRockM, uv, 4.).a); }
  //  거품 띠의 넓이. 제곱근 값은 0 바로 위에서 뛰어 넓게 흐린 거품 판의 칸이 네모난 경계로 보였다 (자갈이 비치는 장소, 2026-12-24) → 네 번 비껴 읽어 천천히 번지게
  float foamNear(sampler2D foam, vec2 uv) {
    float a = 0.;
    if (uRock3D > .5) a = smoothstep(.01, .08, foamAmt(foam, uv, 4.5));
    else {
      for (int i = 0; i < 4; i++) { float f = foamAmt(foam, uv + vec2(i % 2 == 0 ? -.008 : .008, i < 2 ? -.014 : .014), 4.5); a += f * f; }
      a = smoothstep(.0, .4, a);
    }
    return a;
  }
  vec3 splitSurf(sampler2D art, sampler2D sea, sampler2D foam, float seaOk, vec2 sN, vec2 sF, float retreat, float lace) {
    float off = offRock(sN);
    vec3 clean = mix(paintedSea(art, sea, seaOk, sN), foamSea(foam, sN), foamNear(foam, sN) * off);
    if (uKind.y <= .001) return clean;
    float keep = foamAmt(foam, sF, 0.) * .8 + lace * .4;
    return clean + (texture(sea, sF).rgb - foamSea(foam, sF)) * foamNear(foam, sF) * (1. - smoothstep(keep, keep + .3, retreat * 1.1)) * uKind.y * off;
  }
  vec3 surf(sampler2D art, sampler2D sea, float seaOk, float mode, vec2 su, vec2 sN, vec2 sF, float retreat, float lace) {
    if (mode > 1.5) return splitSurf(art, sea, uAltFoamT, seaOk, sN, sF, retreat, lace);
    if (mode > .5) return splitSurf(art, sea, uFoamT, seaOk, sN, sF, retreat, lace);
    return paintedSea(art, sea, seaOk, su);
  }
  float foamPrint(float mode, vec2 uv, float legacy, float wetLace) {
    if (mode < .5) return legacy;
    float amt = mode > 1.5 ? foamAmt(uAltFoamT, uv, 0.) : foamAmt(uFoamT, uv, 0.);
    return smoothstep(.35, .8, amt) * wetLace * uKind.y;
  }
  //  물 무늬 그림 (assets/water-tex.webp — 손으로 그린 듯한 무늬, tools/water-tex.py): r 거품 그물 · g 빛 그물 · b 잔물결 높이. 이음새 없이 반복된다
  //  (2026-11-28: 식으로 만든 무늬는 기계적으로 보였다 → 그린 무늬를 읽는다. 색은 여기서 시간대에 맞춰 입힌다)
  uniform sampler2D uWTex;
  const mat2 ROT = mat2(.8, .6, -.6, .8);
  uniform float uT, uRain, uFog;
  uniform vec2 uGlit;    // 윤슬 세기: x 노을 금빛 · y 밤 달빛 (게임이 준다 — setGlitter)
  uniform vec3 uGlitP;   // 빛길: x = 화면 폭 / 판 폭 · y = 판 높이 / 판 폭 · z = 가운데 물가선의 세로 자리(0 위 ~ 1 아래)
  uniform vec3 uSun, uSunCol, uSky, uPalS, uPalM, uPalD, uFoamCol;
  varying vec2 vUv;
  float Ws(vec2 s) { vec4 v = bilin(uS, s); return v.r + v.g; }
  vec2 wave(vec2 uv, float b) { return (texture(uWave, uv, b).rg - .5) * 6.; }
  void main() {
    vec2 s = vec2(vUv.x, 1. - vUv.y);
    vec4 st = bilin(uS, s), vv = bilin(uV, s);
    float w = st.g, h0 = bilin(uBase, s).r;
    vec2 xz = s * GRID * CELL;
    vec3 col = dryT(vUv).rgb;
    // 밤 물 뺀 판에는 예전 물가선이 그려져 있다. 뭍의 좁은 띠는 같은 위치의 밤 본판 모래를 쓴다.
    float cleanSand = uNightShare * smoothstep(.10, .24, h0) * (1. - smoothstep(.58, .86, h0));
    if (cleanSand > .002) {
      vec3 sand = artT(vUv).rgb;
      float shine = dot(col - sand, vec3(.21, .72, .07));
      col = mix(col, sand, cleanSand * smoothstep(.005, .036, shine));
    }
    //  바위 (사용자 2026-11-25 "바위가 화질이 되게 안좋네" → 원본 그림에서 선명하게): 물속 돌은 1600px 2.5D 판, 모래 위 바위는 바위 가림막으로 오린다
    //  (예전엔 물 계산 격자 384칸에서 빛·그림자를 구해 화면에서 뭉개졌다)
    vec4 r25 = texture(uR25, vUv);
    float rSea = smoothstep(.35, .65, r25.r);
    //  바위 틀(가림막)이 물가의 거품 조각을 바위로 잘못 잡은 곳이 있다 — 그 자리의 거품 그림이 바위처럼 제자리에 박혀 흰 알약처럼 보였다 (세로 판, 2026-11-29).
    //  거품 띠 판이 거품이라고 하는 자리는 바위가 아니다
    float notFoam = 1. - uFoamOk * smoothstep(.2, .6, foamAmt(uFoamT, vUv, 1.5));
    float rLand = smoothstep(.35, .65, texture(uRockM, vUv).a) * (1. - smoothstep(.05, .3, texture(uR25, vUv, 3.).r)) * smoothstep(-.15, -.02, h0) * notFoam;   // 넓은 가림막은 뭍에서만 — 물속에선 둘레의 그림 속 물까지 붙어 동그란 테두리가 생겼다
    float rockA = max(rSea, rLand);
    // 바위가 드리우는 그림자: 해 쪽으로 비낀 자리의 바위 틀 (바위 밖에만)
    vec2 toSun = normalize(vec2(uSun.x, -uSun.z)) * vec2(.006, .0107);
    float shd = max(smoothstep(.3, .7, texture(uR25, vUv + toSun, 1.).r), smoothstep(.3, .7, texture(uRockM, vUv + toSun, 1.).a) * (1. - smoothstep(.05, .3, texture(uR25, vUv + toSun, 3.).r)) * smoothstep(-.15, -.02, h0) * notFoam * (1. - uFoamOk * smoothstep(.15, .5, foamAmt(uFoamT, vUv + toSun, 2.5))));   // 그림자도 — 거품 조각의 그림자 테두리가 남았다
    col *= 1. - .28 * shd * (1. - rockA);
    //  젖은 모래의 가장자리: 물 계산 칸(384칸) 하나에 딱 끊겨 계단져 보였다 → 둘레 네 칸과 고르게 읽어 부드럽게 (2026-11-28)
    vec2 e1 = 1.3 / GRID;
    float wa = (st.a + bilin(uS, s + vec2(e1.x, 0.)).a + bilin(uS, s - vec2(e1.x, 0.)).a + bilin(uS, s + vec2(0., e1.y)).a + bilin(uS, s - vec2(0., e1.y)).a) * .2;
    float under = smoothstep(.0, .012, w), wet = max(smoothstep(.05, 1., min(wa, 1.)) * .85, under);
    col *= mix(vec3(1.), vec3(.7, .67, .66), wet);
    col = mix(col, col * .9 + uSky * .16, smoothstep(.75, 1., st.a) * (1. - under) * .7);   // 막 물이 빠진 자리의 번들거림
    float rockish = clamp(max(texture(uR25, vUv, 2.).r * 1.6, texture(uRockM, vUv, 2.).a * 1.2 * notFoam), 0., 1.);   // 돌 둘레 (조금 번진 틀) — 고요할 땐 흰 테두리 막기
    vec2 drift = xz - uCurrent.xy * uT;
    float waterT = uT * uCurrent.z;
    vec3 sw = swells(drift, waterT) * uKind.x;
    float shiftK = 1. - smoothstep(.12, .5, -h0);   // 그림 바다를 물가선만큼 미는 것은 물가 가까이만 — 깊은 바다는 제자리
    float deepK = smoothstep(.2, 1.1, max(w, -h0));
    vec2 edge = edgeOff2(vUv.x); float shoreT = shoreTop(vUv.x), retreat = clamp(max(edge.g - edge.r, 0.) * shiftK / FOAM_GAP, 0., 1.);
    edge *= pushK(shiftK, max(-edge, 0.), xz.y - shoreT, GRID.y * CELL - shoreT);
    vec2 eo = edge / (GRID.y * CELL);
    vec2 fw = drift + vv.rg * .1;
    float lace = max(texture(uWTex, fw / 4.6).r, texture(uWTex, ROT * fw / 7.3 + .37).r * .85);   // 그린 거품 그물 두 겹 — 가닥과 구멍
    if (w > .0015) {
      vec2 e = 1. / GRID;
      vec2 sl = vec2(Ws(s + vec2(e.x, 0.)) - Ws(s - vec2(e.x, 0.)), Ws(s + vec2(0., e.y)) - Ws(s - vec2(0., e.y))) / (2. * CELL);
      float surfaceK = mix(.38, 1., clamp(uKind.x, 0., 1.));
      vec2 rp = (wave(drift / 11. + waterT * vec2(.012, .03), 2.) * .6
        + wave(mat2(.8, .6, -.6, .8) * drift / 7.5 + waterT * vec2(-.02, .025), 2.) * .45) * .05 * surfaceK * smoothstep(.0, .25, w);
      vec2 slope = sl * 2. + rp + sw.xy * deepK;
      vec3 n = normalize(vec3(-slope.x, 1., -slope.y));
      vec2 off = n.xz * min(w, .8) * .014;
      vec3 bed = dryT(vUv + vec2(off.x, -off.y)).rgb * vec3(.74, .71, .69);
      //  바닥 빛 그물 — 그린 빛 그물 두 겹이 서로 다른 쪽으로 천천히 흐른다. 둘이 겹치는 자리만 밝아 빛줄이 일렁인다 (크고 느리게 — 사용자 "자글자글한데, 좀 더 크게")
      vec2 bedDrift = mix(xz, drift, .55);
      float c1 = texture(uWTex, bedDrift / 7.5 + waterT * vec2(.011, .017) + n.xz * .12).g;
      float c2 = texture(uWTex, ROT * bedDrift / 9.7 - waterT * vec2(.014, .006) + .31).g;
      bed *= 1. + .7 * uKind.z * uCaus * smoothstep(.5, 1.05, min(c1, c2) * 1.5 + c1 * c2 * .6) * (1. - smoothstep(.08, .9, w)) * smoothstep(.01, .07, w);   // 물막 끝에서는 없다 (모래가 누렇게 뜬다)
      //  물빛 = 원래 그림의 바다를 지금 물가선만큼 밀어 읽는다 → 그림 속 물가 거품 띠·청록 띠·붓결이 물가선을 따라 오르내린다
      //  (바위 자리는 바위 지운 판 — 바위는 바닥 그림으로 제자리에 비친다). 너울만큼 조금 일렁인다
      vec2 wob = sw.xy * deepK * vec2(.0025, -.0025) + vec2(off.x, -off.y) * .5;
      vec2 su = vec2(vUv.x, vUv.y + eo.r) + wob;
      vec2 sN = vec2(vUv.x, vUv.y + eo.g) + wob;
      vec2 sF = vec2(vUv.x, vUv.y + mix(eo.r, eo.g, smoothstep(.0, .07, w))) + wob;
      gMove = (1. - uRock3D) * smoothstep(.15, 1.2, max(abs(edge.r), abs(edge.g)));
      vec3 seaP = surf(uArt, uSeaP, uSeaOk, uFoamMode.x, su, sN, sF, retreat, lace);
      if (uMixB > .002) seaP = mix(seaP, surf(uArtB, uSeaPB, uSeaOkB, uFoamMode.y, su, sN, sF, retreat, lace), uMixB);
      if (gMove > .002) seaP = mix(seaP, artT(vUv).rgb, rockAround(vUv) * gMove);
      float op = 1. - exp(-w * 7.);                         // 조금 불투명하게 — 아주 얕은 물가에서만 모래가 비친다
      //  물속 돌 둘레: 돌의 밑동이 바닥을 높여 물이 얕게 잡히고, 그 자리로 모래가 비쳐 돌마다 희끄무레한 둥근 테가 생겼다.
      //  돌 바로 옆만 물빛으로 덮으면 그 바깥에 테가 남는다 → 넓게 번진 돌 틀(밑동이 닿는 데까지)로 덮는다 (2026-11-28)
      float skirt = max(smoothstep(.0, .35, texture(uR25, vUv, 2.).r), smoothstep(.015, .16, texture(uR25, vUv, 4.6).r));
      op = max(op, skirt * (1. - .5 * rSea));   // 돌 자리 가장자리에서 덮개가 끊기면 그 틈으로 바닥 그림의 모래색이 주황 테로 비친다 (밤에 특히) → 돌 자리 안쪽도 절반은 덮는다
      vec3 wc = mix(bed, seaP, .15 + .85 * op);
      wc *= clamp(1. + 1.6 * (dot(n, uSun) - uSun.y), .86, 1.16);
      wc *= 1. + (texture(uWTex, drift / 15. + waterT * vec2(.005, .011)).b + texture(uWTex, ROT * drift / 23. - waterT * vec2(.007, .003)).b - 1.) * .09 * surfaceK * deepK;
      wc += uSunCol * pow(max(reflect(-uSun, n).y, 0.), 45.) * .16 * uKind.z * (1. - .7 * rockish);   // 반짝임은 넓고 부드럽게 (잔 점으로 자글거리지 않게)
      //  윤슬 바탕 (2026-11-29): 빛길 안에서 물마루가 금빛(밤엔 달빛)으로 물든다 — 가로로 긴 붓 자국 결로 끊긴다.
      //  또렷한 빛 조각은 효과 층(src/glitter.js)이 이 물마루 위에 얹는다. 여기는 그 밑의 물빛만 (시간 빛 층 아래라 밤엔 은은하다)
      if (uGlit.x + uGlit.y > .01) {
        float gdy = max(s.y - uGlitP.z, 0.), gdx = vUv.x - .5;
        float qS = gdx / (.11 * uGlitP.x + .2 * uGlitP.y * gdy), qM = gdx / (.04 * uGlitP.x + .04 * uGlitP.y * gdy);   // 제곱은 곱으로 — 음수를 pow 에 넣으면 값이 정해져 있지 않다 (폰 그래픽 칩에서는 화면 왼쪽 절반의 물이 깨질 수 있다, 2026-11-29)
        float pS = exp(-.5 * qS * qS), pM = exp(-.5 * qM * qM);
        float gband = smoothstep(.05, .6, sw.z) * (.45 + .55 * smoothstep(.3, .7, texture(uWTex, vec2(drift.x / 26., drift.y / 7.) + uT * vec2(.006, -.02)).b));
        float gfar = smoothstep(.04, .3, -h0) * (1. - .8 * rockish);
        wc += (vec3(1., .74, .42) * uGlit.x * pS * (.09 + .4 * gband) + vec3(.62, .74, 1.) * uGlit.y * pM * (.08 + .36 * gband)) * gfar * uKind.z;
      }
      //  물 건드리기: 누른 자리에서 물결 고리 셋이 차례로 퍼진다 — 크고 느리게, 퍼질수록 굵고 옅게.
      //  반듯한 동그라미로 또렷하면 기계적으로 보인다 → 둘레가 일렁이고(노이즈), 거품 그물 결로 끊긴다. 해 쪽 비탈은 조금 밝고 반대쪽은 조금 짙다
      if (uPokeN > 0) {
        float ringA = 0., ringS = 0.;
        float wobR = (texture(uWTex, xz / 12.).b - .5) * 1.1;   // 둘레의 일렁임 — 화소마다 한 번만 읽는다 (고리마다 읽으면 비 올 때 폰에 무겁다)
        for (int i = 0; i < ${POKE.max}; i++) {
          if (i >= uPokeN) break;
          vec4 P = uPoke[i]; float a = uT - P.z; if (a < 0. || a > uRipple.z) continue;
          vec2 dv = xz - P.xy - uCurrent.xy * (a * .62);
          dv.x /= uRipple.w;
          float d = length(dv); if (d > 7.) continue;
          float lit = dot(dv / max(d, .05), normalize(vec2(uSun.x, uSun.z)));
          d += wobR * min(a * 1.4, 1.);   // 둘레가 느리게 일렁인다 (그린 잔물결 무늬의 큰 결로 — 노이즈는 각이 졌고, 잔 결까지 넣으면 고리가 구불구불 엉켰다)
          float fade = pow(1. - a / uRipple.z, 1.25) * min(P.w * 1.7, 1.);   // 약하게 건드린 것(빗방울·끌기)은 작지만 너무 옅지는 않게
          for (int j = 0; j < 3; j++) {
            if (float(j) >= uRipple.x) break;
            float aj = a - float(j) * .36; if (aj <= 0.) break;
            float R = .25 + 3.6 * uRipple.y * (.45 + .55 * min(P.w, 1.)) * (1. - exp(-aj * .8)), q = (d - R) / (.1 + .09 * aj), band = exp(-q * q) * fade * (j == 0 ? 1. : j == 1 ? .62 : .36 * step(.8, P.w));   // 약하게 건드린 것(끌기)은 고리 둘만
            ringA += band; ringS -= q * band * lit;
          }
          ringA += exp(-d * d / .22) * exp(-a * 3.5) * P.w;   // 닿은 자리의 흰 물방울
        }
        float rk = smoothstep(.02, .1, w) * (1. - rockish);
        wc *= 1. + .22 * clamp(ringS, -.6, .6) * rk;
        //  고리의 빛깔: 낮엔 거품 빛. 밤엔 어두운 물 위에 흰 고리가 누런 도넛처럼 떴다 → 그 자리 물빛을 밝힌 색에 거품 빛을 조금만 (uCaus = 낮인 정도)
        wc = mix(wc, mix(wc * 1.8 + vec3(.02, .03, .05), uFoamCol * (uSky * .45 + uSunCol * .7), .3 + .5 * uCaus), clamp(ringA * (.5 + .5 * smoothstep(.12, .6, lace)), 0., 1.) * (.42 + .18 * uCaus) * rk);
      }
      col = mix(col, wc, smoothstep(.0015, .008, w));
    }
    // 바위를 원본 그림에서 선명하게 얹는다 + 고해상도 높이로 입체 빛 (해 쪽 밝게 · 반대쪽 짙게). 물이 덮으면 아래부터 잠긴다
    if (rockA > .002) {
      vec2 px = vec2(1. / 1600., 1. / 893.);
      float hL = texture(uRockM, vUv, 1.5).a * rLand;
      float hx = texture(uR25, vUv + vec2(px.x, 0.)).g - texture(uR25, vUv - vec2(px.x, 0.)).g + (texture(uRockM, vUv + vec2(px.x * 2., 0.), 1.5).a - texture(uRockM, vUv - vec2(px.x * 2., 0.), 1.5).a) * rLand;
      float hz = texture(uR25, vUv - vec2(0., px.y)).g - texture(uR25, vUv + vec2(0., px.y)).g + (texture(uRockM, vUv - vec2(0., px.y * 2.), 1.5).a - texture(uRockM, vUv + vec2(0., px.y * 2.), 1.5).a) * rLand;
      vec3 rn = normalize(vec3(-hx * 5., 1., -hz * 5.));
      float rlit = clamp((.55 + .6 * max(dot(rn, uSun), 0.)) / (.55 + .6 * uSun.y), .78, 1.22);
      vec3 rockC = artT(vUv).rgb * rlit;
      float top = max(r25.g, hL);
      float cover = smoothstep(.03, .3, w) * (1. - smoothstep(.55, .95, top));   // 꼭대기는 잘 안 잠긴다
      col = mix(col, rockC, (uRock3D > .5 ? rLand : rockA) * (1. - .85 * cover));   // 물속 돌은 3D 모델이 맡는다
    }
    // 파도가 빠진 자리: 그림 거품 띠가 있던 자리에 거품 자국이 옅게 남았다가 스민다 (사용자 "파도가 올라와서 다시 내려올때 뭔가 어색해 거품같은게")
    {
      vec2 su2 = vec2(vUv.x, vUv.y + eo.r);
      vec3 a2 = artT(su2).rgb;
      float white = smoothstep(.78, .93, dot(a2, vec3(.3, .59, .11))) * smoothstep(.55, .95, st.a) * (1. - under) * smoothstep(.4, .75, vnoise(xz * 3.1 + 7.));
      //  거품 띠 판이 있으면 거품인 정도에서: 흰 가닥 자리에만 남고, 모래가 마를수록 그물 결로 구멍이 커지며 스민다
      float wetLace = smoothstep(.45, .95, st.a) * (1. - under) * smoothstep(1.02 - st.a, 1.3 - st.a, lace + .45) * (.5 + .5 * lace);
      float printA = foamPrint(uFoamMode.x, su2, white, wetLace);
      white = uMixB > .002 ? mix(printA, foamPrint(uFoamMode.y, su2, white, wetLace), uMixB) : printA;
      col = mix(col, mix(col, uFoamCol * (uSky * .45 + uSunCol * .7), .55), white);
    }
    // 거품: 흐름에 실린 레이스 + 물 가장자리 가는 줄 + 너울 마루가 물가 가까이서 부서지는 흰 물결 (들쭉날쭉) + 바위에 들이친 거품
    float pat = lace * .72 + vnoise(fw * 2.4 + uT * .1) * .28;
    float fa = clamp(vv.b, 0., 1.2) * (1. - smoothstep(.2, .5, w));   // 흐르는 물 거품은 얕은 물에서만 — 깊은 물에 하얀 구름처럼 떠다녔다 (사용자 2026-11-25)
    float brk = smoothstep(-.6, -.38, h0) * (1. - smoothstep(-.25, -.08, h0));
    //  물마루가 부서지는 거품은 따로 구한다: 덩어리로 칠하면 물 한가운데 흰 구름처럼 떴다 → 물마루를 따라 가는 줄로, 방울이 맞닿은 그물 결로
    float crest = uKind.y * smoothstep(.5, .85, sw.z / max(uKind.x, .05)) * brk * smoothstep(.4, .72, vnoise(xz * .35 + uT * .15)) * (1. - rockish);
    fa = max(fa, smoothstep(.2, .9, vv.a));
    float fm = smoothstep(.22, .6, fa * (.35 + .95 * pat)) * mix(.75, 1., under) * .65;   // 그림 속 거품 띠를 거든다
    // 밤에는 빠지는 물의 가는 선을 낮춰 젖은 모래의 거품 자국과 겹쳐 보이지 않게 한다.
    float rimFade = uCurrent.w * (1. - .82 * uNightShare * smoothstep(.06, .85, retreat));
    float rim = (1. - smoothstep(.003, .022, w)) * under * smoothstep(.3, .62, vnoise(xz * .8 + uT * .04) * .75 + lace * .25) * .5 * (1. - rockish);
    fm = max(fm, rim * rimFade);
    fm *= 1. - .85 * rockish * (1. - smoothstep(.15, .7, vv.a));
    float web = texture(uWTex, fw / 5.4 + .21).r;
    fm = max(fm, crest * mix(web, 1., smoothstep(.8, 1., crest)) * (.3 + .25 * pat));
    col = mix(col, uFoamCol * (uSky * .45 + uSunCol * .7), fm);
    #ifdef SPRING_MIST
      // 물가의 김은 물 얕은 곳에서만 길고 옅게 흐른다.
      float mistBed = smoothstep(.025, .09, w) * (1. - smoothstep(.42, .95, w));
      if (mistBed > .002) {
        vec2 mv = xz * vec2(.14, .26) + uT * vec2(-.047, .10);
        float smear = vnoise(mv * .61 + 17.);
        float mist = smoothstep(.51, .84, vnoise(mv + vec2(0., smear * .8))) * (.58 + .42 * smear);
        vec3 vapor = uSky * .52 + uSunCol * .48;
        col = mix(col, vapor, .28 * mist * mistBed * (1. - .75 * max(uRain, uFog)));
      }
    #endif
    // 날씨: 비는 회청 톤 · 안개는 옅게 (게임이 위에 날씨 층을 더 그린다)
    col = mix(col, vec3(dot(col, vec3(.3, .59, .11))) * vec3(.9, .95, 1.02), .3 * uRain) * (1. - .1 * uRain);
    col = mix(col, vec3(.86, .89, .9), .25 * uFog);
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
  }`;

// 물보라 — 위에서 내려다보므로 튀어 오르는 높이를 화면 위쪽(-z)으로 비껴 보인다 (그림이 비스듬히 그려진 시점에 맞춤)
const SPRAY_VERT = (g) => GRID_GLSL(g) + /* glsl */`
  uniform sampler2D uV; uniform float uT, uPx;
  attribute vec2 aEm; attribute vec2 aDir; attribute float aSeed;
  varying float vA;
  void main() {
    vec2 s = vec2(aEm.x / float(${g.wx}) + .5, aEm.y / float(${g.wz}) + .5);
    float hit = bilin(uV, s).a, vis = smoothstep(.08, .5, hit);
    float t = fract(uT * .85 + aSeed * 7.13), sp = .6 + fract(aSeed * 13.7) * .9;
    vec2 side = vec2(-aDir.y, aDir.x) * (fract(aSeed * 31.7) - .5) * 1.4;
    vec2 xz = aEm + (aDir * .7 + side) * t * sp;
    float y = max(0., 3.2 * sp * t - 3.6 * t * t);
    xz.y -= y * .55;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(xz.x, 1., xz.y, 1.);
    gl_PointSize = uPx * (.09 + .1 * fract(aSeed * 5.3)) * (1. - .45 * t) * step(.01, vis);
    vA = vis * (1. - t * t);
  }`;
const SPRAY_FRAG = /* glsl */`
  uniform vec3 uSky, uSunCol;
  varying float vA;
  void main() { float d = length(gl_PointCoord - .5); float a = (1. - smoothstep(.12, .5, d)) * vA; if (a < .01) discard;
    gl_FragColor = vec4(uSky * .45 + uSunCol * .8, a);
    #include <colorspace_fragment>
  }`;

//  큰 그림을 다른 스레드에서 풀어 비트맵으로 (2026-12-24): <img> 를 그대로 올리면 3200px 한 장에 65~77ms 멈추고, 미리 푼 비트맵은 12ms 다.
//  뒤집기 옵션을 모르는 브라우저는 그림이 거꾸로 서므로 한 번 확인하고, 안 되면 <img> 그대로 올린다 (예전과 같음)
let flipOk = null;
const canFlip = () => (flipOk ||= (async () => {
  try {
    const c = document.createElement('canvas'); c.width = 1; c.height = 2; const q = c.getContext('2d', { willReadFrequently: true });
    q.fillStyle = '#fff'; q.fillRect(0, 0, 1, 1); q.fillStyle = '#000'; q.fillRect(0, 1, 1, 1);
    const b = await createImageBitmap(await new Promise(ok => c.toBlob(ok)), { imageOrientation: 'flipY' }); q.drawImage(b, 0, 0); b.close();
    return q.getImageData(0, 0, 1, 1).data[0] < 128;
  } catch (e) { return false; }
})());

export class SimWater {
  constructor(canvas, { base = 'assets/', map = 'beach', plate = null, game = true } = {}) {
    this.cv = canvas; this.base = base; this.mapId = map; this.plate = plate; this.game = game; this.ready = false; this.t = 0;
    this.kindOf = WATER_KINDS[SIM_MAPS[map]] || WATER_KINDS.sea;
  }
  static supportsHour() { return true; }   // 2026-11-28: 노을·밤·새벽도 그 시간 그림 판으로 그린다 (앞에는 낮 7~17.5시만)
  async load() {
    const plate = this.plate; if (!plate) throw new Error('판(plate)이 없어요');
    this.pw = plate.pw; this.ph = plate.ph; this.u = plate.ph / 800;
    const g = this.g = gridOf(plate.pw, plate.ph);
    this.shoreZ = shoreFn(plate.shoreP, plate.pw, plate.ph, g);
    const loadImg = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = this.base + src; });
    const pn = plate.name || 'plate', r25img = ROCK25.has(pn) ? await loadImg(pn + '-rock25.webp?v=v30.53.0-44090ec').catch(() => null) : null, rock25 = r25img ? pixelsOf(r25img, g.nx, g.nz) : null;
    const rockA = plate.rockArt ? pixelsOf(plate.rockArt, g.nx, g.nz) : null;
    //  거품 띠 판: 없으면(다른 판·못 읽음) 예전 방식 그대로
    const foamImg = FOAM.on && DAY_FOAM.has(pn) ? await loadImg(pn + '-foam.webp?v=v30.53.0-44090ec').catch(() => null) : null;
    //  바위 틀이 바위로 잘못 잡은 거품 조각(거품 띠 판이 거품이라고 하는 자리)은 땅 높이에서도 뺀다 — 안 빼면 그 자리가 솟아 물이 비켜 흐르고, 알약 모양 모래 섬이 남는다
    if (rockA && foamImg) { const fa = pixelsOf(foamImg, g.nx, g.nz * 2), n = g.nx * g.nz; for (let k = 0; k < n; k++) if (fa[(n + k) * 4] > 60) rockA[k * 4 + 3] = 0; }
    this.baseArr = buildBase(g, this.shoreZ, { rock25, rockA });
    this.rock25 = rock25;   // 물속 돌 자리 (R) — 윤슬이 바위 위를 비우는 데 쓴다
    this.palette(pixelsOf(plate.img, g.nx, g.nz), rockA);
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.cv, antialias: true });   // 3D 바위의 가장자리가 계단지지 않게 (2026-11-28)
    r.outputColorSpace = THREE.SRGBColorSpace;
    this.sim = new Sim(r, g, this.baseArr); this.sim.freezeSand(); this.sim.setFoam(1.1, 1.6);
    this.sim.setOpenWater(this.kindOf.swell, this.kindOf.tempo);
    const tex = this.texOf = (im, mips = false) => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mips; t.needsUpdate = true; return t; };
    const wt = this.waveTex = new THREE.DataTexture(makeWaveSlopes(), WAVE_TEX, WAVE_TEX);
    wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.generateMipmaps = true; wt.minFilter = THREE.LinearMipmapLinearFilter; wt.magFilter = THREE.LinearFilter; wt.needsUpdate = true;
    const wtImg = await loadImg('water-tex.webp?v=v30.53.0-44090ec').catch(() => null);
    let wtex; if (wtImg) { wtex = new THREE.Texture(wtImg); wtex.generateMipmaps = true; wtex.minFilter = THREE.LinearMipmapLinearFilter; wtex.magFilter = THREE.LinearFilter; } else { wtex = new THREE.DataTexture(new Uint8Array([110, 60, 128, 255]), 1, 1); }   // 그림이 없으면 밋밋한 값
    wtex.wrapS = wtex.wrapT = THREE.RepeatWrapping; wtex.needsUpdate = true;
    let r25t; if (r25img) { r25t = new THREE.Texture(r25img); r25t.generateMipmaps = true; r25t.minFilter = THREE.LinearMipmapLinearFilter; r25t.needsUpdate = true; } else { r25t = new THREE.DataTexture(new Uint8Array(4), 1, 1); r25t.needsUpdate = true; }
    let rm; if (plate.rockArt) { rm = new THREE.Texture(plate.rockArt); rm.generateMipmaps = true; rm.minFilter = THREE.LinearMipmapLinearFilter; rm.magFilter = THREE.LinearFilter; rm.needsUpdate = true; } else { rm = new THREE.DataTexture(new Uint8Array(4), 1, 1); rm.needsUpdate = true; }
    this.edgeOffTex = new THREE.DataTexture(new Float32Array(g.nx * 4), g.nx, 1, THREE.RGBAFormat, THREE.FloatType); this.edgeOffTex.needsUpdate = true;   // 칸마다 [뒤처진 물가선, 지금 물가선, 그려진 물가선]
    for (let i = 0; i < g.nx; i++) this.edgeOffTex.image.data[i * 4 + 2] = this.shoreZ((i + 0.5) * g.cell - g.wx / 2) + g.wz / 2;
    let foamT; if (foamImg) { foamT = tex(foamImg, true); foamT.magFilter = THREE.LinearFilter; } else { foamT = new THREE.DataTexture(new Uint8Array(4), 1, 1); foamT.needsUpdate = true; }
    this.dayFoam = foamT;
    this.hasDayFoam = !!foamImg;
    const C = (v) => ({ value: v });
    const ripple = this.kindOf.ripple;
    this.uni = {
      uS: C(this.sim.state), uV: C(this.sim.vel), uBase: C(this.sim.baseTex), uDry: C(tex(plate.dry)), uWave: C(wt), uRockM: C(rm), uR25: C(r25t), uWTex: C(wtex),
      uArt: C(tex(plate.img)), uSeaP: C(tex(plate.sea)), uEdgeOff: C(this.edgeOffTex), uFoamT: C(foamT), uAltFoamT: C(foamT), uFoamOk: C(foamImg && this.mapId === 'beach' ? 1 : 0), uFoamMode: C(new THREE.Vector2(foamImg ? 1 : 0, 0)), uNightShare: C(0),
      uPoke: C(Array.from({ length: POKE.max }, () => new THREE.Vector4(0, 0, -99, 0))), uPokeN: C(0), uKind: C(new THREE.Vector3(this.kindOf.swell, this.kindOf.crest, this.kindOf.glint)),
      uCurrent: C(new THREE.Vector4(...this.kindOf.current, this.kindOf.tempo, this.kindOf.rim)),
      uRipple: C(new THREE.Vector4(ripple.rings, ripple.size, POKE.life * ripple.life, ripple.stretch)),
      uDryB: C(null), uArtB: C(null), uSeaPB: C(null), uMixB: C(0), uSeaOk: C(1), uSeaOkB: C(1), uCaus: C(1), uTone: C(new THREE.Color(1, 1, 1)), uGlit: C(new THREE.Vector2(0, 0)), uGlitP: C(new THREE.Vector3(1, 0.56, 0.5)),
      uT: C(0), uRain: C(0), uFog: C(0), uPx: C(600), uRock3D: C(r25img ? 1 : 0),
      uSun: C(SUN.clone()), uSunCol: C(new THREE.Color(1.0, 0.97, 0.9)), uSky: C(new THREE.Color(0.78, 0.9, 0.95)),
      uPalS: C(this.pal[0]), uPalM: C(this.pal[1]), uPalD: C(this.pal[2]), uFoamCol: C(new THREE.Color(1, 1, 1)),
    };
    //  시간대 그림 벌: 낮은 게임이 준 그림 그대로. 노을·밤·새벽은 그 시간이 되면 읽는다 (setHour)
    this.sets = { day: { dry: this.uni.uDry.value, art: this.uni.uArt.value, sea: this.uni.uSeaP.value, seaOk: 1, dayFoam: this.hasDayFoam } }; this.loadingSet = {};
    for (const k of ['uDryB', 'uArtB', 'uSeaPB']) this.uni[k].value = this.sets.day[k === 'uDryB' ? 'dry' : k === 'uArtB' ? 'art' : 'sea'];
    this.loadImg = loadImg;
    this.scene = new THREE.Scene();
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(g.wx, g.wz, g.nx - 1, g.nz - 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      vertexShader: VERT(g), fragmentShader: FRAG(g), uniforms: this.uni,
      defines: this.kindOf === WATER_KINDS.spring ? { SPRING_MIST: 1 } : {},
    }));
    this.ground.frustumCulled = false;
    //  물속 바위는 3D 모델로 (그림 속 돌 자리·크기·색을 재서) — 2D 로 오려 얹던 물속 돌은 뺀다
    //  바위 결 그림: 없으면 밋밋한 값(결 없음 · 이끼 없음)
    const rtImg = r25img ? await loadImg('rock-tex.webp?v=v30.53.0-44090ec').catch(() => null) : null;
    let rockT; if (rtImg) { rockT = new THREE.Texture(rtImg); rockT.generateMipmaps = true; rockT.minFilter = THREE.LinearMipmapLinearFilter; rockT.magFilter = THREE.LinearFilter; } else { rockT = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); }
    rockT.wrapS = rockT.wrapT = THREE.RepeatWrapping; rockT.needsUpdate = true; this.uni.uRockT = { value: rockT };
    //  바위 모양: 블렌더로 깎은 것 (assets/rocks.json). 못 읽으면 예전 모양
    const rockShapes = r25img ? await fetch(this.base + 'rocks.json').then(r => r.ok ? r.json() : null).then(j => (j && j.rocks) || null).catch(() => null) : null;
    if (r25img) { this.rocks = buildRocks(r25img, plate.dry, g, this.uni, { shapes: rockShapes }); this.scene.add(this.rocks); }
    this.scene.add(this.ground);
    this.camera = new THREE.OrthographicCamera(-g.wx / 2, g.wx / 2, g.wz / 2, -g.wz / 2, 0.1, 100);
    this.camera.position.set(0, 50, 0); this.camera.up.set(0, 0, -1); this.camera.lookAt(0, 0, 0);
    this.makeSpray();
    this.levels = new Float32Array(g.nx); this.offLag = null; this.lastEdgeT = 0; this.edgeNow = new Float32Array(g.nx); this.pokes = [];
    await this.upload(Object.values(this.uni).map(u => u.value));
    this.renderer.setRenderTarget(null);
    await Promise.race([Promise.all([this.sim.warmed, this.renderer.compileAsync?.(this.scene, this.camera)]).catch(() => {}), new Promise(ok => setTimeout(ok, 4000))]);
    this.timer = new THREE.Timer(); this.ready = true;
    if (this.hour != null) this.setHour(this.hour);
    return this;
  }
  palette(art, rockA) {
    const g = this.g, bands = [[2.6, 4.2], [6, 8.5], [12, 15]];
    this.pal = bands.map(([a, b]) => {
      const sum = [0, 0, 0]; let n = 0;
      for (let i = 0; i < g.nx; i += 2) {
        const x = (i + 0.5) * g.cell - g.wx / 2, z0 = this.shoreZ(x);
        for (let z = z0 + a; z < z0 + b; z += g.cell) {
          const j = Math.round((z + g.wz / 2) / g.cell - 0.5); if (j < 0 || j >= g.nz) continue;
          const k = (j * g.nx + i) * 4; if (rockA && rockA[k + 3] > 60) continue;
          sum[0] += art[k]; sum[1] += art[k + 1]; sum[2] += art[k + 2]; n++;
        }
      }
      const c = new THREE.Color().setRGB(sum[0] / Math.max(1, n) / 255, sum[1] / Math.max(1, n) / 255, sum[2] / Math.max(1, n) / 255, THREE.SRGBColorSpace), hsl = {};
      c.getHSL(hsl); return c.setHSL(hsl.h, Math.min(1, hsl.s * 1.35), hsl.l);
    });
  }
  //  첫 장면이 멈추지 않게 미리 준비한다 (2026-12-24): 큰 그림을 한 프레임에 한 장씩 올리고, 셰이더 번역은 다른 스레드에서 끝나기를 기다린다.
  //  예전에는 처음 그리는 한 프레임에 몰려 0.4~0.9초 멈췄다. 준비하는 동안에는 2D 물(또는 지금 시간대 그림)이 그대로 보인다
  async upload(list) {
    for (const t of new Set(list.filter(v => v?.isTexture && typeof HTMLImageElement !== 'undefined' && (v.image instanceof HTMLImageElement || v.image instanceof HTMLCanvasElement)))) {
      if (t.image instanceof HTMLCanvasElement) t.onUpdate = () => { t.onUpdate = null; t.image.width = t.image.height = 0; };   // 올린 뒤에는 비운다
      else if (await canFlip()) {
        const b = await unpackImage(t.image, { imageOrientation: 'flipY' });
        if (b) { t.image = b; t.flipY = false; t.onUpdate = () => { t.onUpdate = null; b.close(); }; }
      }
      if (this.gone) return;
      this.renderer.initTexture(t); await nextFrame();
      if (this.gone) return;
    }
  }
  makeSpray() {
    const g = this.g, B = this.baseArr, em = [];
    for (let j = 1; j < g.nz - 1; j += 2) for (let i = 1; i < g.nx - 1; i += 2) {
      const k = j * g.nx + i, gx = (B[k + 1] - B[k - 1]) / (2 * g.cell), gz = (B[k + g.nx] - B[k - g.nx]) / (2 * g.cell), gl = Math.hypot(gx, gz);
      const x = (i + 0.5) * g.cell - g.wx / 2, z = (j + 0.5) * g.cell - g.wz / 2;
      if (gl > 0.35 && B[k] < 0.75 && z > this.shoreZ(x) - 1.5) em.push([x, z, -gx / gl, -gz / gl]);
    }
    const per = 10, cnt = Math.min(em.length, 520), n = cnt * per;
    const aEm = new Float32Array(n * 2), aDir = new Float32Array(n * 2), aSeed = new Float32Array(n), step = em.length / Math.max(1, cnt);
    for (let q = 0; q < n; q++) { const e = em[Math.floor(Math.floor(q / per) * step)]; aEm.set([e[0], e[1]], q * 2); aDir.set([e[2], e[3]], q * 2); aSeed[q] = ((q * 0.6180339) % 1 + (q % per) * 0.137) % 1; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('aEm', new THREE.BufferAttribute(aEm, 2)); geo.setAttribute('aDir', new THREE.BufferAttribute(aDir, 2)); geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
    this.spray = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: SPRAY_VERT(g), fragmentShader: SPRAY_FRAG, uniforms: this.uni, transparent: true, depthTest: false, depthWrite: false }));
    this.spray.frustumCulled = false; this.spray.renderOrder = 2; this.scene.add(this.spray);
  }
  // 그림이 화면을 꽉 채우게 (게임의 기본 그림과 같은 cover 맞춤: 판 px × s + ox)
  resize(W, H, dpr = 1) {
    this.W = W; this.H = H; this.renderer.setPixelRatio(Math.min(dpr, 2)); this.renderer.setSize(W, H, false);
    const g = this.g, s = Math.max(W / this.pw, H / this.ph), ox = (W - this.pw * s) / 2, oy = (H - this.ph * s) / 2;
    const wxOf = (px) => (px / this.pw - 0.5) * g.wx, wzOf = (py) => (py / this.ph - 0.5) * g.wz, c = this.camera;
    c.left = wxOf(-ox / s); c.right = wxOf((W - ox) / s); c.top = -wzOf(-oy / s); c.bottom = -wzOf((H - oy) / s); c.updateProjectionMatrix();
    this.uni.uPx.value = H * this.renderer.getPixelRatio() / (c.top - c.bottom);   // 세계 1 = 화면 몇 px
    this.fitS = s; this.fitX = ox; this.fitY = oy;
    this.uni.uGlitP.value.set(W / (this.pw * s), this.ph / this.pw, (this.shoreZ(0) + g.wz / 2) / g.wz);   // 윤슬 빛길 (화면 가운데 = 판 가운데)
  }
  // 시간대: 그림 판을 그 시간 것으로 (낮 ↔ 노을·새벽 ↔ 밤, 넘어갈 때는 두 벌을 섞는다) + 빛·거품의 색
  setHour(h) {
    this.hour = h; if (!this.ready) return;
    const a = artAt(h);
    //  세 벌을 한꺼번에 섞지 않는다(그림 읽는 칸 수를 아낀다): 밤 기운이 있으면 「노을·새벽 → 밤」, 없으면 「낮 → 노을·새벽」
    let A = a.n > 0.001 ? a.kind : 'day', B = a.n > 0.001 ? 'night' : a.kind, k = a.n > 0.001 ? a.n : a.w;
    if (k > 0.998) { A = B; k = 0; } else if (k < 0.002) { B = A; k = 0; }
    this.want = { A, B, k }; this.needSet(A); this.needSet(B);
    const s = skyAt(h), n = s.night, warm = s.warm, u = this.uni;
    u.uSunCol.value.setRGB(...mix3(mix3([1, 0.97, 0.9], [1, 0.8, 0.5], warm), [0.8, 0.88, 1], n));
    u.uSky.value.setRGB(...mix3(mix3([0.78, 0.9, 0.95], [1, 0.72, 0.5], warm), [0.1, 0.16, 0.3], n));
    u.uFoamCol.value.setRGB(...mix3(mix3([1, 1, 1], [1, 0.9, 0.8], warm), [0.55, 0.66, 0.85], n));
    u.uTone.value.setRGB(...mix3(mix3([1, 1, 1], [1, 0.85, 0.75], warm), [0.32, 0.38, 0.6], n));   // 3D 바위의 평균색에 곱한다 (그림 밖 가장자리)
    u.uCaus.value = (1 - n) * (1 - 0.5 * warm);
    this.applySets();   // 색조를 정한 뒤에: 바위 가장자리 색이 그것을 쓸 때가 있다
  }
  //  그 시간대 그림 한 벌(물 뺀 판 · 원래 그림 · 바위 지운 바다)을 필요해질 때 읽는다. 읽는 동안은 지금 보이는 벌 그대로
  needSet(kind) {
    if (this.sets[kind] || this.loadingSet[kind] || this.missing?.[kind] > performance.now()) return;
    const name = this.plate.name || 'plate', p = this.plate;
    if (kind === 'day') { this.sets.day = { rock: this.rocks?.userData.dayColors, dry: this.texOf(p.dry), art: this.texOf(p.img), sea: this.texOf(p.sea), seaOk: 1, dayFoam: this.hasDayFoam }; return; }
    // 시간대가 바뀌면 그 판의 거품도 같이 준비한다. 바닷가 밤만 별도의 바다 판으로 거품 차이를 읽는다.
    const phaseFoam = FOAM.on && PHASE_FOAM[name]?.includes(kind)
      ? Promise.all([
        this.loadImg(`${name}${ART[kind]}-foam.webp?v=v30.53.0-44090ec`),
        name === 'tall' ? this.loadImg(`${name}-sea${ART[kind]}.webp?v=v30.53.0-44090ec`) : null,
      ]).catch(() => [])
      : [];
    // 그림 속 바위를 그대로 쓰는 장소(3D 바위 없음)는 그 시간의 바위 지운 판도 읽는다 — 없으면 예전처럼 흐려 메운다 (2026-12-25)
    const still = !this.rock25 && p.rockArt ? this.loadImg(`${name}-sea${ART[kind]}.webp?v=v30.53.0-44090ec`).catch(() => null) : null;
    this.loadingSet[kind] = Promise.all([this.loadImg(`${name}-dry${ART[kind]}.webp?v=v30.53.0-44090ec`), this.loadImg(`${name}${ART[kind]}.webp?v=v30.53.0-44090ec`), phaseFoam, still])
      .then(async ([dry, art, [foam, sea], bare]) => {
        if (!this.ready) return;
        const fill = bare && await rockFree(art, bare, p.rockArt); if (!this.ready) return;
        const a = this.texOf(art, true);
        const set = { dry: this.texOf(dry), art: a, sea: a, seaOk: 0 };
        if (foam) {
          set.phaseFoam = this.texOf(foam, true);
          set.phaseFoam.magFilter = THREE.LinearFilter;
          if (sea) set.sea = this.texOf(sea);
        }
        if (fill && set.sea === a) { set.sea = this.texOf(fill); set.seaOk = 1; }
        if (this.rocks) set.rock = await this.rocks.userData.colors(dry).catch(() => null);   // 못 재면 예전처럼 낮 색에 색조를 곱한다
        await this.upload([set.dry, set.art, set.sea, set.phaseFoam]);
        if (!this.ready) { for (const t of Object.values(set)) t.dispose?.(); return; }
        this.sets[kind] = set;
      }, () => { this.missing = { ...(this.missing || {}), [kind]: performance.now() + 30_000 }; })
      .then(() => { delete this.loadingSet[kind]; if (this.ready) this.applySets(); });
  }
  applySets() {
    const w = this.want; if (!w) return;
    const u = this.uni, cur = this.sets[this.shown] || this.sets.day || Object.values(this.sets)[0];
    const A = this.sets[w.A] || (this.missing?.[w.A] ? cur : null), B = this.sets[w.B] || (this.missing?.[w.B] ? A : null);
    if (!A) return;   // 아직 읽는 중 — 지금 보이는 벌 그대로 둔다
    u.uDry.value = A.dry; u.uArt.value = A.art; u.uSeaP.value = A.sea; this.shown = w.A;
    const b = B || A; u.uDryB.value = b.dry; u.uArtB.value = b.art; u.uSeaPB.value = b.sea; u.uMixB.value = B && B !== A ? w.k : 0;
    u.uSeaOk.value = A.seaOk; u.uSeaOkB.value = b.seaOk;
    this.rocks?.userData.paint(A.rock, b.rock, u.uTone.value);
    const day = this.dayFoam;
    if (this.mapId === 'beach') {
      // 낮 거품 판은 바닷가의 바위 틀 정리에도 쓰므로 계속 같은 자리에 둔다.
      u.uFoamT.value = day;
      u.uAltFoamT.value = A.phaseFoam || b.phaseFoam || day;
      u.uFoamMode.value.set(A.phaseFoam ? 2 : Number(!!A.dayFoam), b.phaseFoam ? 2 : Number(!!b.dayFoam));
      const blend = u.uMixB.value;
      u.uNightShare.value = Number(!!A.phaseFoam) * (1 - blend) + Number(!!b.phaseFoam) * blend;
    } else {
      const aFoam = A.phaseFoam || (A.dayFoam ? day : null), bFoam = b.phaseFoam || (b.dayFoam ? day : null);
      u.uFoamT.value = aFoam || day;
      u.uAltFoamT.value = bFoam || day;
      u.uFoamMode.value.set(aFoam ? 1 : 0, bFoam ? 2 : 0);
    }
    if (u.uNightShare.value > .02 && this.mapId === 'beach' && this.rock25 && !this.rockSplashLoad) {
      this.rockSplashLoad = this.loadImg('rock-splash.webp?v=v30.53.0-44090ec').then(img => {
        if (this.ready) this.rockSplash = new RockSplash(this.scene, this.g, this.sim.type, img, u);
      }).catch(() => {});   // 에셋을 못 읽으면 기존 물보라 점으로 그린다.
    }
    //  쓰지 않는 벌은 내려놓는다 (그림 한 장이 크다 — 폰 메모리)
    for (const kind of Object.keys(this.sets)) if (this.sets[kind] !== A && this.sets[kind] !== b) { for (const t of Object.values(this.sets[kind])) t.dispose?.(); delete this.sets[kind]; }
  }
  setWeatherNow(rain, fog) { this.uni.uRain.value = rain; this.uni.uFog.value = fog; }
  // 윤슬: 또렷한 빛 조각은 게임이 효과 층에 그린다(src/glitter.js). 여기는 빛길의 물빛(셰이더)과, 그 조각이 탈 물마루를 알려 준다
  setGlitter(on, g = null) { this.uni.uGlit.value.set(g ? g.sun || 0 : 0, g ? g.moon || 0 : 0); }
  //  화면 점 (x, y) 둘레에서 너울 한 갈래의 가장 가까운 물마루 자리 + 그 물마루가 가는 빠르기(화면 px/초) + 바위 위인가. pick(0~1) = 어느 갈래
  glintAt(x, y, pick = Math.random()) {
    if (!this.ready || !this.fitS) return null;
    const g = this.g, kx = g.wx / (this.pw * this.fitS), kz = g.wz / (this.ph * this.fitS);   // 화면 px → 세계 (셰이더의 xz 와 같은 자)
    const i = pick < 0.4 ? 0 : pick < 0.75 ? 1 : 2, [dx, dz, K, S] = SWELLS[i], dl = Math.hypot(dx, dz), Dx = dx / dl, Dz = dz / dl;
    const { current: [flowX, flowZ], tempo } = this.kindOf;
    const t = this.sim.t, X = (x - this.fitX) * kx - flowX * t, Z = (y - this.fitY) * kz - flowZ * t;
    const ph = (X * Dx + Z * Dz) * K - t * S * tempo + i * 2.1;
    let d = (Math.PI / 2 - ph) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    const px = x + Dx * d / K / kx, py = y + Dz * d / K / kz, sp = S * tempo / K;
    return { x: px, y: py, vx: (Dx * sp + flowX) / kx, vy: (Dz * sp + flowZ) / kz, rock: this.rockAt(px, py) };
  }
  //  화면 점이 물속 돌 위(둘레 포함)인가
  rockAt(x, y) {
    if (!this.rock25 || !this.fitS) return false;
    const g = this.g, cx = Math.floor((x - this.fitX) / (this.pw * this.fitS) * g.nx), cz = Math.floor((y - this.fitY) / (this.ph * this.fitS) * g.nz), R = this.rock25;
    if (cx < 2 || cz < 2 || cx >= g.nx - 2 || cz >= g.nz - 2) return false;
    const at = (i, j) => R[((cz + j) * g.nx + cx + i) * 4];
    return Math.max(at(0, 0), at(-2, 0), at(2, 0), at(0, -1), at(0, 1)) > 40;   // 빛 조각이 가로로 길다 → 좌우를 넓게 본다
  }
  //  물 건드리기: 화면 점 (x, y) 가 물 위면 그 자리에서 물결 고리가 퍼지고(셰이더), 물 계산의 수면도 톡 솟았다 출렁인다. 물이 아니면(모래·바위) false
  //  세계 점 (X, Z — 0 ~ wx, 0 ~ wz)이 지금 물 위인가 (물가선 아래 · 돌 위가 아님)
  waterAt(X, Z) {
    const g = this.g; if (!(X >= 0 && X <= g.wx && Z >= 0 && Z <= g.wz)) return false;
    const i = Math.min(g.nx - 1, Math.floor(X / g.wx * g.nx)), j = Math.min(g.nz - 1, Math.floor(Z / g.wz * g.nz));
    if (Z - g.wz / 2 < this.shoreZ(X - g.wx / 2) + this.edgeNow[i] + 0.25) return false;
    return !(this.rock25 && this.rock25[(j * g.nx + i) * 4] > 40);
  }
  poke(x, y, k = 1, drag = false) {
    if (!this.ready || !this.fitS) return false;
    const g = this.g, X = (x - this.fitX) * g.wx / (this.pw * this.fitS), Z = (y - this.fitY) * g.wz / (this.ph * this.fitS);   // 셰이더의 xz 와 같은 자 (0 ~ wx, 0 ~ wz)
    if (!(X >= 0 && X <= g.wx && Z >= 0 && Z <= g.wz)) return false;
    const i = Math.min(g.nx - 1, Math.floor(X / g.wx * g.nx)), xc = X - g.wx / 2, zc = Z - g.wz / 2;
    if (zc < this.shoreZ(xc) + this.edgeNow[i] + 0.25 || this.rockAt(x, y)) return false;
    //  끄는 동안(drag)에는 띄엄띄엄: 앞의 것에서 0.4초·2.6칸은 떨어져야 한다 (다닥다닥 붙으면 지저분하고, 한꺼번에 그리는 수를 넘겨 앞의 고리가 툭 사라진다)
    const last = this.pokes[this.pokes.length - 1];
    if (drag && last && (this.sim.t - last.t < 0.4 || Math.hypot(X - last.x, Z - last.z) < 2.6)) return true;
    this.pokes.push({ x: X, z: Z, t: this.sim.t, k: Math.max(0.3, Math.min(1.4, k)) }); this.syncPokes();
    const size = this.kindOf.ripple.size;
    this.sim.splash(xc, zc, 0.45 * size, 0.2 * k * size);
    return true;
  }
  //  빗방울: 비가 오면 화면에 보이는 물 위 아무 데나 작은 고리가 드문드문 생긴다 (고리만 — 물 계산은 건드리지 않는다).
  //  누른 고리가 살아 있는 동안에는 자리를 남겨 둔다 (한꺼번에 그리는 수를 넘기면 누른 고리가 툭 사라진다)
  rainPokes(dt) {
    const rain = this.uni.uRain.value; if (rain < 0.08 || !this.fitS) { this.rainAcc = 0; return; }
    this.rainAcc = (this.rainAcc || 0) + POKE.rain * rain * dt;
    const g = this.g, x0 = -this.fitX / (this.pw * this.fitS) * g.wx, x1 = (this.W - this.fitX) / (this.pw * this.fitS) * g.wx, z1 = (this.H - this.fitY) / (this.ph * this.fitS) * g.wz;
    while (this.rainAcc >= 1) {
      this.rainAcc -= 1; if (this.pokes.length >= POKE.max - 4) continue;
      const X = x0 + Math.random() * (x1 - x0), zs = this.shoreZ(X - g.wx / 2) + g.wz / 2, Z = zs + Math.random() * Math.max(0, z1 - zs);
      if (this.waterAt(X, Z)) this.pokes.push({ x: X, z: Z, t: this.sim.t, k: 0.26 + Math.random() * 0.2 });
    }
  }
  syncPokes() {
    const now = this.sim.t, life = this.uni.uRipple.value.z;
    this.pokes = this.pokes.filter(p => now - p.t < life).slice(-POKE.max);
    this.pokes.forEach((p, i) => this.uni.uPoke.value[i].set(p.x, p.z, p.t, p.k)); this.uni.uPokeN.value = this.pokes.length;
  }
  // 게임 물가선: d = 그려진 물가선에서의 거리(u) 128칸, x0~x1 = 그 값이 덮는 판 px → 칸 줄마다 그 자리 모래 높이(= 물이 닿을 수면)
  setEdge(d, x0, x1, dt) {
    const now = performance.now() / 1000; this.edgeDt = dt ?? (this.lastEdgeT ? Math.min(0.1, now - this.lastEdgeT) : 1 / 60); this.lastEdgeT = now;
    const g = this.g, n = d.length - 1, toW = g.wz / 800;   // u → 세계 (u = 판 높이 / 800)
    for (let i = 0; i < g.nx; i++) {
      const px = (i + 0.5) / g.nx * this.pw, f = Math.min(n, Math.max(0, (px - x0) / Math.max(1, x1 - x0) * n)), a = Math.floor(f), b = Math.min(n, a + 1);
      const dw = (d[a] + (d[b] - d[a]) * (f - a)) * toW;
      this.levels[i] = sandH(dw);
      //  그림 거품 띠를 미는 거리: 물이 올라오면(dw 작아짐) 바로 따라가고, 빠질 때는 천천히 — 띠가 통째로 미끄러져 내려가지 않게
      if (!this.offLag) this.offLag = new Float32Array(g.nx).fill(dw);
      const o = this.offLag[i]; this.offLag[i] = dw < o ? dw : o + (dw - o) * Math.min(1, this.edgeDt * 0.9);
      this.edgeOffTex.image.data[i * 4] = this.offLag[i]; this.edgeOffTex.image.data[i * 4 + 1] = dw; this.edgeNow[i] = dw;
    }
    this.edgeOffTex.needsUpdate = true;
    this.sim.setEdgeLevels(this.levels);
  }
  frame(step) {
    if (!this.ready) return;
    this.timer.update();
    const dt = step ?? Math.min(0.05, this.timer.getDelta());
    this.t += dt; this.sim.step(dt);
    this.rainPokes(dt); if (this.pokes.length) this.syncPokes();
    this.uni.uT.value = this.sim.t; this.uni.uS.value = this.sim.state; this.uni.uV.value = this.sim.vel;
    this.rockSplash?.frame(this.renderer, this.sim.vel, dt);
    this.renderer.setRenderTarget(null); this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    this.ready = false; this.gone = true; this.rockSplash?.dispose(); this.sim?.dispose(); this.waveTex?.dispose();
    this.dayFoam?.dispose();
    for (const k of ['uRockM', 'uR25', 'uEdgeOff', 'uWTex', 'uRockT']) this.uni?.[k].value.dispose();
    for (const set of Object.values(this.sets || {})) for (const t of Object.values(set)) t.dispose?.();
    this.sets = {};
    this.ground?.geometry.dispose(); this.ground?.material.dispose(); this.rocks?.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.spray?.geometry.dispose(); this.spray?.material.dispose();
    this.renderer?.dispose(); this.renderer?.forceContextLoss?.();   // 장소를 바꿀 때마다 새 화면을 만든다 → 앞 화면의 GPU 메모리를 바로 돌려준다 (2026-12-24)
  }
}
