// painted/rocks3d.js — 물속 바위를 3D 모델로 (사용자 2026-11-25 "현재 바위가 화질이 되게 안좋네" → "아예 새로 만들어봐" · "3d나 2.5d로")
//  그림 속 물속 돌 자리(2.5D 판 <판>-rock25.webp 의 R)를 덩어리로 나눠, 덩어리마다
//   · 자리(가운데) · 크기와 방향(퍼진 모양의 긴 축·짧은 축) · 높이(G 의 가장 높은 값) · 색(물 뺀 판에서 그 자리의 평균)
//  을 재고, 각진 바위(레퍼런스의 로우폴리 바위처럼 면이 보이는)를 세운다. 물 면이 실제 높이를 가지므로 물보다 높은 부분만 보이고,
//  파도가 오면 아랫부분부터 진짜로 잠긴다. 물이 닿는 선에는 젖은 띠와 거품 줄.
import * as THREE from 'three';

const ROCK_VERT = /* glsl */`
  varying vec3 vN; varying vec3 vW;
  void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const ROCK_FRAG = /* glsl */`
  uniform vec3 uCol, uColB, uSun, uSunCol, uSky, uTone; uniform sampler2D uS, uDry, uDryB, uR25, uRockT; uniform vec2 uWorld; uniform float uMixB;
  varying vec3 vN; varying vec3 vW;
  void main() {
    vec3 n = normalize(vN); float d = dot(n, uSun);
    float t = smoothstep(-.05, .15, d) * .55 + smoothstep(.42, .62, d) * .45;   // 세 단 명암 (그림 같은 면)
    vec2 s = vW.xz / uWorld + .5; vec4 st = texture(uS, vec2(s.x, s.y));
    //  색: 덩어리 평균색 한 가지로 칠하면 납작한 회색 덩어리로 보였다 (2026-11-28 다듬기) → 위에서 내려다본 자리의 원본 그림을 그대로 입힌다.
    //  그림 속 돌의 붓결·면 나눔이 살고, 3D 면의 명암은 그 위에 옅게만 얹는다. 그림의 돌 밖으로 나온 가장자리는 평균색으로 (모래·물빛이 묻지 않게)
    vec2 auv = vec2(s.x, 1. - s.y);
    float inArt = smoothstep(.5, .82, texture(uR25, auv).r);   // 돌 안쪽만 — 가장자리까지 그림을 입히면 둘레의 모래색이 묻어 주황 테가 됐다 (밤에 특히)
    vec3 flat3 = mix(uCol, uColB, uMixB) * mix(vec3(.46, .48, .64), vec3(1.25, 1.18, 1.06), t);
    vec3 artC = texture(uDry, auv).rgb; if (uMixB > .002) artC = mix(artC, texture(uDryB, auv).rgb, uMixB);   // 시간대 그림 두 벌
    vec3 art = artC * mix(vec3(.8, .82, .92), vec3(1.12, 1.08, 1.02), t);
    //  바위 결 (assets/rock-tex.webp — 그린 결, tools/rock-tex.py, 2026-11-30): r 마른 결 · g 젖은 결 · b 이끼·따개비 얼룩. 면이 보는 쪽에 따라 세 방향에서 읽어 늘어지지 않는다.
    //  그림 밖으로 나온 가장자리·옆면은 평균색 한 가지라 납작했다 → 결을 곱한다. 그림이 입혀진 윗면에는 옅게만 (그림의 붓결이 먼저다)
    vec3 aw = pow(abs(n), vec3(3.)); aw /= aw.x + aw.y + aw.z;
    vec3 rt = texture(uRockT, vW.zy / 2.6).rgb * aw.x + texture(uRockT, vW.xz / 2.6).rgb * aw.y + texture(uRockT, vW.xy / 2.6).rgb * aw.z;
    flat3 *= .62 + .76 * rt.r; art *= .9 + .2 * rt.r;
    vec3 c = mix(flat3, art, inArt);
    c += uSky * .08 * smoothstep(.2, .9, n.y) * (1. - .6 * inArt);
    float surf = st.r + st.g, above = vW.y - surf;
    float wetK = 1. - smoothstep(.0, .28, above);
    c *= mix(1., .7 * (.78 + .44 * rt.g), wetK);                               // 물이 막 닿는 아랫부분은 젖어 짙다 — 젖은 결로 번들거리는 줄이 보인다
    c = mix(c, c * vec3(.7, .98, .66) + vec3(.0, .03, .0) * uTone, rt.b * (1. - inArt * .6) * smoothstep(.02, .1, above) * (1. - smoothstep(.22, .5, above)) * .6);   // 물가 바로 위의 이끼·따개비
    c = mix(c, vec3(.97, .98, 1.) * (uSky * .45 + uSunCol * .7), (1. - smoothstep(.0, .07, abs(above))) * smoothstep(.002, .02, st.g) * .7);   // 물에 닿는 선의 거품
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`;

function hash(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

// 덩어리 찾기 (R > 128, 네 이웃) — 작은 점은 버린다
export function findRocks(px, w, h, minArea = 6) {
  const seen = new Uint8Array(w * h), out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k0 = y * w + x; if (seen[k0] || px[k0 * 4] < 128) continue;
    const st = [k0]; seen[k0] = 1; let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, top = 0; const cells = [];
    while (st.length) {
      const k = st.pop(), cx = k % w, cy = (k - cx) / w; n++; sx += cx; sy += cy; sxx += cx * cx; syy += cy * cy; sxy += cx * cy; top = Math.max(top, px[k * 4 + 1]); cells.push(k);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const kk = ny * w + nx; if (!seen[kk] && px[kk * 4] >= 128) { seen[kk] = 1; st.push(kk); } }
    }
    if (n < minArea) continue;
    const mx = sx / n, my = sy / n, a = sxx / n - mx * mx, b = syy / n - my * my, c = sxy / n - mx * my;
    const tr = (a + b) / 2, det = Math.sqrt(Math.max(0, ((a - b) / 2) ** 2 + c * c)), l1 = tr + det, l2 = Math.max(0.3, tr - det);
    const ang = 0.5 * Math.atan2(2 * c, a - b);
    out.push({ x: mx + 0.5, y: my + 0.5, r1: 2 * Math.sqrt(l1), r2: 2 * Math.sqrt(l2), ang, top: top / 255, n, cells });
  }
  return out;
}

// 각진 바위 한 개 (반지름 1, 아래는 평평하게 묻힌다)
//  shapes = 블렌더로 깎은 모양들(assets/rocks.json — tools/rocks-blender.py, 2026-11-30): 평면으로 잘라 낸 넓은 면과 작은 면이 섞여 깎인 돌처럼 보인다.
//  없으면(못 읽음) 예전처럼 20면체의 꼭짓점을 밀어 만든다 (면이 다 비슷한 크기라 납작한 판·조약돌처럼 보였다)
function rockGeometry(seed, shapes = null) {
  if (shapes && shapes.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(shapes[Math.floor(hash(seed * 3.3) * shapes.length) % shapes.length]), 3));
    g.rotateY(Math.floor(hash(seed * 5.7) * 8) * Math.PI / 4); g.computeVertexNormals();   // 꼭짓점을 나눠 쓰지 않는다 → 면마다 따로 빛을 받는다
    return g;
  }
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.34 * (hash(seed * 13.1 + Math.round(v.x * 7) * 3.7 + Math.round(v.y * 7) * 11.3 + Math.round(v.z * 7) * 5.9) - 0.5) * 2;   // 울퉁불퉁하게 (둥글면 조약돌처럼 보였다)
    v.multiplyScalar(k); v.y = v.y > 0 ? Math.pow(v.y, 0.85) : v.y;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const ng = g.index ? g.toNonIndexed() : g; ng.computeVertexNormals(); if (ng !== g) g.dispose();   // 면마다 따로 — 각진 면이 보인다
  return ng;
}

// 덩어리마다 그림에서 그 자리의 평균색 (px = RGBA)
export function rockColors(rocks, px) {
  return rocks.map(r => { let R = 0, G = 0, B = 0; for (const k of r.cells) { R += px[k * 4]; G += px[k * 4 + 1]; B += px[k * 4 + 2]; } const n = r.cells.length * 255; return [R / n, G / n, B / n]; });
}
// 바위 무리 만들기: r25 = 2.5D 판 그림, dry = 물 뺀 판 그림, g = 격자(세계 크기), uni = 해·하늘·물 상태(공유)
export function buildRocks(r25, dry, g, uni, { RW = 400, shapes = null } = {}) {
  const RH = Math.round(RW * r25.height / r25.width);
  const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH; const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(r25, 0, 0, RW, RH); const px = c.getImageData(0, 0, RW, RH).data;
  c.drawImage(dry, 0, 0, RW, RH); const col = c.getImageData(0, 0, RW, RH).data;
  const rocks = findRocks(px, RW, RH), dayCol = rockColors(rocks, col), group = new THREE.Group(), kx = g.wx / RW, kz = g.wz / RH;
  rocks.forEach((r, i) => {
    const color = new THREE.Color().setRGB(...dayCol[i], THREE.SRGBColorSpace);
    const top = 0.6 * Math.sqrt(r.top) + 0.14, base = -1.2;
    const m = new THREE.Mesh(rockGeometry(i + 1, shapes), new THREE.ShaderMaterial({ vertexShader: ROCK_VERT, fragmentShader: ROCK_FRAG,
      uniforms: { uCol: { value: color }, uColB: { value: color.clone() }, uSun: uni.uSun, uSunCol: uni.uSunCol, uSky: uni.uSky, uS: uni.uS, uDry: uni.uDry, uDryB: uni.uDryB, uMixB: uni.uMixB, uTone: uni.uTone, uR25: uni.uR25, uRockT: uni.uRockT, uWorld: { value: new THREE.Vector2(g.wx, g.wz) } } }));
    m.position.set((r.x / RW - 0.5) * g.wx, (top + base) / 2, (r.y / RH - 0.5) * g.wz);
    const fit = shapes ? 1.14 : 1.1;   // 깎은 모양은 허리의 평균 굵기가 반지름 1 — 땅 높이의 돌 자리(칸 단위라 각졌다)를 다 덮어야 윤곽이 깔끔하다
    m.scale.set(r.r1 * kx * fit, (top - base) / 2, r.r2 * kz * fit);   // 그림 속 돌을 다 덮을 만큼
    m.rotation.y = -r.ang;
    m.renderOrder = 1; group.add(m);
  });
  // 가장자리의 평균색도 시간대 그림에서 잰다. 낮의 갈색에 밤 색조를 곱하면 푸른 밤 그림 둘레에 갈색 테가 남았다 (2026-12-28)
  group.userData.colors = async dryImg => {
    let im = dryImg; try { im = await createImageBitmap(dryImg, { resizeWidth: RW, resizeHeight: RH, resizeQuality: 'medium' }); } catch (e) { /* 그대로 줄여 그린다 */ }
    c.drawImage(im, 0, 0, RW, RH); if (im !== dryImg) im.close();
    return rockColors(rocks, c.getImageData(0, 0, RW, RH).data).map(v => new THREE.Color().setRGB(...v, THREE.SRGBColorSpace));
  };
  group.userData.dayColors = group.children.map(m => m.material.uniforms.uCol.value.clone());
  group.userData.paint = (a, b, tone) => group.children.forEach((m, i) => { const u = m.material.uniforms, d = group.userData.dayColors[i]; for (const [k, set] of [['uCol', a], ['uColB', b]]) { if (set) u[k].value.copy(set[i]); else u[k].value.copy(d).multiply(tone); } });
  group.userData.count = rocks.length; group.userData.carved = !!(shapes && shapes.length);
  return group;
}
