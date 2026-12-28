// voyage-water.js — 항해 바다 물 셰이더 (WebGL2, 자기 캔버스 한 장 → voyage-scene 이 2D 로 옮겨 그린다)
//
//  섬의 물(water.js)은 그림 속 해안선에 묶여 있어서, 탁 트인 바다는 따로 그린다.
//  앞으로 가는 느낌 = 바다 판 자체가 배 뒤로 계속 흘러간다(거울 반복으로 이음매 없이) + 그 위를 흐르는 잔물결 빛·반짝임·거품 줄.
//  배에 붙은 것: 뒤로 벌어지는 V 자 물살, 고물 뒤 흰 물보라, 뱃머리 물결. 이건 배를 따라오지만 물살 결은 물과 함께 흐른다.
//  밤(night 0~1)엔 밤바다 판(sea-night)으로 바꾸고, 달빛 물길 · 은빛 반짝임 · 물에 떠 흐르는 야광 점 · 배가 휘저은 물의 야광 플랑크톤 · 뱃머리 등불 빛 웅덩이를 더한다.
//  WebGL2 가 없거나 연결을 잃어도 drawSea2D 로 흐름을 이어 간다.
import { breathe, nextFrame, unpackImage } from './plate.js?v=v30.56.0-99fcbd8';

// 같은 바다 그림을 아래로 흘려 보낸다. 가장자리는 거울 반복해 빈틈/끝 점프를 막는다.
// 별도 큰 캔버스나 픽셀 읽기 없이 화면당 그림 2~3장과 작은 물결만 그린다.
export function drawSea2D(c, img, W, H, { time = 0, travel = 0, nightImg = img, imageMix = 0, night = 0, boat = [W / 2, H * .6], boatSize = [W * .15, H * .2] } = {}) {
  const u = Math.min(W, H);
  const layer = (im, alpha) => {
    const k = Math.max(W / im.width, H / im.height) * 1.08, sw = im.width * k, sh = im.height * k;
    const offset = ((travel * u) % (sh * 2) + sh * 2) % (sh * 2);
    const origin = (H - sh) / 2 + offset, x = (W - sw) / 2 + Math.sin(time * .29) * u * .004;
    c.save(); c.globalAlpha = alpha;
    for (let i = Math.floor(-origin / sh); origin + i * sh < H; i++) {
      const flip = Math.abs(i % 2) === 1;
      c.save(); c.translate(x, origin + i * sh + (flip ? sh : 0)); c.scale(1, flip ? -1 : 1);
      c.drawImage(im, 0, 0, sw, sh); c.restore();
    }
    c.restore();
  };
  layer(img, 1);
  if (nightImg !== img && imageMix > 0) layer(nightImg, imageMix);
  c.save(); c.strokeStyle = night > .5 ? '#a8cbdc' : '#e2f2ee'; c.lineWidth = Math.max(.6, u * .0015); c.lineCap = 'round';
  // 그림에 붙어 흐르는 잔물결 — 격자로 보이지 않게 서로 다른 위치/박자.
  for (let i = 0; i < 28; i++) {
    const x = ((i * .61803399) % 1) * W, y = (((i * .38196601 + travel * u / H) % 1) + 1) % 1 * H;
    const s = u * (.009 + .005 * Math.sin(i * 2.3));
    c.globalAlpha = (.10 + .09 * Math.sin(time * 1.3 + i * 2.1)) * (1 - night * .35);
    c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x, y - s * .3, x + s, y); c.stroke();
  }
  // 배 뒤 물살도 끊임없이 생겨 아래로 멀어진다.
  for (let i = 0; i < 12; i++) {
    const p = ((time * .22 + i / 12) % 1 + 1) % 1, y = boat[1] + boatSize[1] * .4 + p * u * .45;
    const spread = boatSize[0] * .26 + p * u * .14, s = u * .018;
    c.globalAlpha = (1 - p) * .3 * (1 - night * .4);
    for (const side of [-1, 1]) { const x = boat[0] + side * spread; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x, y - s * .5, x + s, y); c.stroke(); }
  }
  c.restore();
}

const VS = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tex, texN; uniform vec2 res, texSize, boat, boatSize; uniform float time, travel, calm, night, imageMix, sunset, lod;
// 부동소수 해시: 일부 모바일 드라이버의 uint overflow/변환 경로를 피한다.
// 중간값은 작은 범위에 유지한다 (sin에 큰 수를 넣는 해시도 사용하지 않는다).
float h1(vec2 c, float seed){
  vec3 p = fract(vec3(c.x, c.y, c.x) * vec3(.1031, .1030, .0973) + seed * .0137);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float hash(vec2 p){ return h1(floor(p), 0.); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);   // 5차 보간 — 칸 경계가 띠·네모로 드러나지 않게
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
// smoothstep 은 경계를 거꾸로(큰 값, 작은 값) 넣으면 GLSL 규칙상 결과가 정해져 있지 않아 일부 GPU 에서 검은 사각형이 생겼다 → 방향 상관없이 직접 계산
float sm(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
mat2 rot(float a){ float c = cos(a), n = sin(a); return mat2(c, -n, n, c); }
// 흩뿌린 점 — 칸마다 있을 수도 없을 수도 있고, 자리·크기·깜빡이는 박자가 제각각이며 천천히 떠다닌다 (격자로 안 보이게)
float dots(vec2 p, float keep, float r, float s){
  vec2 c = floor(p); vec2 f = fract(p);
  if (h1(c, s) > keep) return 0.;
  vec2 o = vec2(h1(c, s + 1.), h1(c, s + 2.)) * .66 + .17;
  o += .07 * vec2(sin(time * .5 + h1(c, s + 3.) * 20.), cos(time * .4 + h1(c, s + 4.) * 20.));
  float rr = r * (.45 + h1(c, s + 5.));
  float tw = .3 + .7 * (.5 + .5 * sin(time * (.7 + 1.6 * h1(c, s + 6.)) + h1(c, s + 7.) * 40.));
  return sm(rr, 0., length(f - o)) * tw;
}
void main(){
  vec2 px = vUv * res; float u = min(res.x, res.y);
  vec2 w = px / u;                       // 짧은 변 = 1
  vec2 wp = vec2(w.x, w.y - travel);     // 물에 붙은 좌표 (물은 화면 아래로 흐른다)
  // 물결 일렁임: 그림 판을 읽는 자리를 천천히 비튼다
  vec2 d = vec2(fbm(wp * 2.6 + vec2(time * .06, 0.)) - .5, fbm(wp * 2.6 + 9.2 - vec2(0., time * .05)) - .5);
  float k = max(res.x / texSize.x, res.y / texSize.y) * 1.08;
  vec2 tuv = (px - .5 * res) / (texSize * k) + .5;
  tuv.y -= travel * u / (texSize.y * k);
  tuv += d * .03;
  vec3 col = mix(textureLod(tex, tuv, lod).rgb, textureLod(texN, tuv, lod).rgb, imageMix);
  col = mix(col, col * vec3(.94, 1.0, 1.03), .5 * (1. - sunset));
  vec3 foamC = mix(vec3(.93, .97, .98), vec3(.52, .66, .8), night);       // 밤 거품은 달빛 받은 푸른 회색
  foamC = mix(foamC, vec3(1., .81, .62), sunset * .65);
  vec3 glow = vec3(.22, .95, 1.);                                          // 야광 플랑크톤
  // 흐르는 잔물결 빛 (두 겹이 엇갈려 지나갈 때만 밝다)
  float r1 = sin(wp.x * 1.7 + wp.y * 11. + fbm(wp * 2.2) * 7. + time * 1.3);
  float r2 = sin(-wp.x * 2.6 + wp.y * 16. + fbm(wp * 3.1 + 3.) * 6. - time * 1.7);
  col += mix(mix(vec3(.85, 1., 1.), vec3(.55, .7, 1.), night), vec3(1., .78, .46), sunset) * pow(max(0., r1 * r2), 7.) * mix(.22, .14, night) * calm;
  // 반짝임 (물에 붙어 같이 흐르며 깜빡) — 크기·각도가 다른 두 겹
  float gl = dots(rot(.5) * wp * 26., mix(.07, .025, night), .13, 1.) + dots(rot(-.9) * wp * 15. + 3.7, mix(.04, .015, night), .11, 11.);
  col += mix(mix(vec3(1.), vec3(.8, .88, 1.), night), vec3(1., .79, .5), sunset) * gl * .6 * calm;
  // 밤: 달빛 물길 (화면 오른쪽 위에서 비스듬히 — 반짝임이 모여 흐른다)
  float path = sm(.2, .0, abs(w.x - res.x / u * .68 + (w.y - .3) * .18 + .03 * sin(wp.y * 5. + time * .4)));
  float ms = dots(rot(.3) * wp * 44., .14, .18, 21.) + dots(rot(-.6) * wp * 29. + 1.3, .1, .15, 27.);
  col += vec3(.85, .9, 1.) * night * path * (.1 + ms * 1.1);
  // 밤: 물에 떠 흐르는 야광 점 — 무리 지어 몰렸다 비었다 하게
  float clump = sm(.42, .72, fbm(wp * 1.4 + vec2(time * .02, 0.)));
  float pl = (dots(rot(.7) * wp * 13., .22, .13, 31.) + .7 * dots(rot(-.4) * wp * 21. + 5.1, .2, .1, 41.)) * (.2 + clump);
  col += glow * night * pl * .6;
  // 지나가는 물마루 거품 (가로로 짧게 끊긴 흰 결 — 물과 함께 아래로 흐른다)
  vec2 cp = rot(.22) * wp;                                    // 살짝 비스듬히, 덜 늘여서 (늘인 칸이 긴 네모로 보였다)
  float f = fbm(vec2(cp.x * 3.4, cp.y * 6.) + vec2(0., fbm(wp * 2.) * 1.5));
  float crest = sm(.58, .66, f) * sm(.76, .66, f) * sm(.42, .72, fbm(wp * 9. + 4.));
  col = mix(col, foamC, crest * mix(.35, .22, night));
  // 배에 붙은 물살 — 선이 아니라 부서지는 거품 알갱이로
  vec2 b = (px - boat) / u, bs = boatSize / u;
  vec2 s = vec2(b.x, b.y - bs.y * .44);                 // 고물 기준, s.y > 0 = 배 뒤
  float along = max(s.y, 0.);
  if (s.y > -.02) {
    float grain = fbm(vec2(s.x * 30., (s.y - travel) * 22.));
    float arm = abs(abs(s.x) - bs.x * .28 - along * .3 - .015 * sin(along * 40. - time * 3.));
    float wake = sm(.016 + along * .035, 0., arm) * sm(.5, .0, along) * sm(.38, .62, grain + .2 * (1. - along * 2.));
    float churn = sm(bs.x * .32 + along * .06, 0., abs(s.x)) * sm(.3, .0, along) * sm(.42, .66, grain);
    col = mix(col, mix(vec3(.96, .99, 1.), foamC, night), clamp(wake * .8 + churn * .85, 0., .9) * mix(1., .55, night));
    // 밤: 배가 휘저은 물에 플랑크톤이 깨어나 푸르게 빛난다
    float spark = sm(.55, .8, fbm(vec2(s.x * 40., (s.y - travel) * 30.) + time * .3));
    col += glow * night * clamp(wake * 1.1 + churn * 1.3 + spark * sm(bs.x * .5 + along * .3, 0., abs(s.x)) * sm(.7, 0., along) * .8, 0., 1.) * .55;
    col += vec3(.04, .07, .07) * sm(bs.x * .45 + along * .3, 0., abs(s.x)) * sm(.6, .0, along);   // 휘저은 물은 조금 밝다
  }
  // 뱃머리 · 옆구리 물결 (배 둘레를 감싸는 얇은 거품, 앞쪽일수록 진하게)
  float e = length(b / vec2(bs.x * .5, bs.y * .5));
  float hug = sm(.16, .0, abs(e - 1.08)) * sm(.3, -.5, b.y / (bs.y * .5)) * sm(.4, .65, fbm(b * 34. + vec2(0., -travel * 34.)));
  col = mix(col, mix(vec3(.96, .99, 1.), foamC, night), hug * mix(.7, .4, night));
  col += glow * night * hug * .5;
  // 배 둘레 물 그늘
  col *= 1. - .16 * sm(1.6, .9, e) * (1. - night * .7);
  // 밤: 뱃머리 등불이 물에 따뜻한 빛 웅덩이를 만든다
  float lamp = length((b - vec2(0., -bs.y * .5)) / vec2(1., 1.3));
  col += vec3(1., .72, .38) * night * (sm(bs.x * 1.9, 0., lamp) * .2 + sm(bs.x * .7, 0., lamp) * .12);
  o = vec4(clamp(col, 0., 1.), 1.);
}`;

export class SeaGL {
  // (2026-11-22 최적화) GPU 연결·셰이더 번역은 앱을 켤 때가 아니라 처음 항해 그림을 읽을 때(start) 시작한다.
  //  예전엔 항해하지 않아도 켤 때마다 이 셰이더를 번역하느라 화면이 1초 넘게 멈췄다(데스크톱 D3D 기준 약 1.2초).
  //  셰이더·그리기 설정은 그대로라 그림은 같다. 그리기 전에는 ensure() 가 준비를 끝낸다(덜 됐으면 그 자리에서 기다린다).
  constructor() {
    this.cv = document.createElement('canvas');
    this.gl = null; this.ok = false; this.tex = new Map(); this.pending = null;
    this.hold = null; this.shown = null; this.epoch = 0;   // 미리 올리는 중인 그림 · 화면에 마지막으로 그린 값 · 놓아준 횟수
  }
  // GPU 연결을 만들고 셰이더 번역을 시작만 한다 — 결과(성공 여부)는 묻지 않아서, 그동안 기다리지 않는다
  start() {
    if (this.tried || this.gl) return;   // 한 번만 — WebGL2 가 없는 기기에서 매 프레임 다시 만들려 하지 않게 (예전에도 만들 때 한 번이었다)
    this.tried = true;
    // 여기서 던지면 항해 그림 읽기(VoyageScene.load)까지 실패한다 → 연결을 못 만들면 2D 물로 (예전과 같은 결과)
    try { this.gl = this.cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true }); } catch (e) { this.gl = null; }
    if (!this.gl) return;
    this.par = this.gl.getExtension?.('KHR_parallel_shader_compile');   // 되는 기기는 번역을 다른 스레드에서 (그림 결과는 같다)
    // GPU 가 화면을 잃으면(오래 숨김·메모리 부족) 움직이는 2D 로 내려갔다가, 돌아오면 다시 만든다.
    this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; this.pending = null; this.tex = new Map(); this.hold = null; });
    this.cv.addEventListener('webglcontextrestored', () => this.init());
    this.init();
  }
  // 그리기 직전: 아직 안 만들었으면 만들고, 번역 중이면 끝을 기다려 마무리한다
  ensure() {
    this.start();
    if (this.pending) this.finish();
    return this.ok;
  }
  // 번역이 끝날 때까지 화면을 세우지 않고 프레임마다 묻는다 (2026-12-27: 느린 기기에서 첫 바다 그리기가 1.4초 멈췄다).
  //  물을 수 없는 기기이거나 너무 오래 걸리면 예전처럼 그 자리에서 기다린다
  async built(tries = 240) {
    this.start();
    const busy = () => this.pending && this.par && !this.gl.isContextLost() && this.gl.getProgramParameter(this.pending.pr, this.par.COMPLETION_STATUS_KHR) === false;
    while (busy() && tries-- > 0) await nextFrame();
    return this.ensure();
  }
  init() {
    const gl = this.gl; if (!gl || gl.isContextLost()) return;
    try {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const pr = this.pr = gl.createProgram();
      const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
      gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
      this.pending = { pr, vs, fs };
    } catch (e) { console.warn('voyage water', e); this.ok = false; this.pending = null; }
  }
  finish() {
    const gl = this.gl, p = this.pending; this.pending = null;
    if (!gl || !p || gl.isContextLost()) return;
    try {
      // 예전 순서와 같은 오류: 꼭짓점 → 조각 번역 실패 → 연결 실패
      for (const s of [p.vs, p.fs]) if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      const pr = p.pr;
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this.U = {}; for (const n of ['tex', 'texN', 'res', 'texSize', 'boat', 'boatSize', 'time', 'travel', 'calm', 'night', 'imageMix', 'sunset', 'lod']) this.U[n] = gl.getUniformLocation(pr, n);
      this.ok = true;
    } catch (e) { console.warn('voyage water', e); this.ok = false; }
  }
  // 항해가 끝나면 큰 바다 텍스처(4k + 밉맵)와 그리기 버퍼를 돌려준다. 다음 render 가 다시 올린다 (2026-10-19)
  release() {
    const gl = this.gl;
    if (gl && !gl.isContextLost()) for (const t of this.tex.values()) gl.deleteTexture(t);
    this.tex.clear();
    this.hold = this.shown = null; this.epoch = (this.epoch || 0) + 1;
    this.cv.width = 1; this.cv.height = 1;
  }
  // 바다 판을 거울 반복 텍스처로 (흘려도 이음매가 안 보이게)
  //  from: 다른 스레드에서 미리 푼 같은 그림 (prepare). 없으면 이 자리에서 푼다
  texture(img, from = img) {
    if (this.tex.has(img)) return this.tex.get(img);
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    this.tex.set(img, t); return t;
  }
  // 바다 판을 다른 스레드에서 풀어 한 장씩 올려 둔다 (2026-12-27: 4k 두 장을 첫 프레임에 풀고 올리느라 느린 기기에서 0.9초 멈췄다)
  async prepare(imgs) {
    const epoch = this.epoch, hold = this.hold = new Set(imgs.filter(Boolean));
    for (const im of hold) {
      if (this.tex.has(im)) continue;
      const b = await unpackImage(im);
      if (this.epoch === epoch && this.ok && !this.gl.isContextLost() && !this.tex.has(im)) this.texture(im, b || im);
      b?.close();
      await breathe();
      if (this.epoch !== epoch || this.hold !== hold) return false;
    }
    return true;
  }
  // 이 그림들로 지금 그릴 수 있나. 아니면 뒤에서 올리기 시작한다 — 그동안 부르는 쪽은 앞의 그림으로 이어 그린다
  want(imgs) {
    if (this.now || this.has(imgs)) { this.hold = null; return true; }
    if (!this.hold || !imgs.every(im => this.hold.has(im))) this.prepare(imgs).catch(() => { this.now = true; });   // 미리 올리기가 안 되는 기기: 예전처럼 그리는 자리에서
    return false;
  }
  has(imgs) { return imgs.every(im => this.tex.has(im)); }
  // 같은 캔버스로 사진을 그린 뒤, 화면에 보이던 물을 도로 그려 둔다 (사진용 연결을 따로 만들지 않는다)
  back() {
    const s = this.shown;
    if (s && this.has([s[0], s[3].nightImg || s[0]])) this.render(s[0], s[1], s[2], { ...s[3], keep: true });
  }
  // w,h = 그릴 픽셀 크기. travel = 지금까지 흘러간 거리(짧은 변 단위). boat·boatSize 는 같은 픽셀 좌표
  render(img, w, h, options) {
    if (!this.ok || this.gl.isContextLost()) return null;
    try { return this.draw(img, w, h, options); }
    catch (e) { this.ok = false; console.warn('항해 물을 2D로 이어 그립니다:', e); return null; }
  }
  // keep: 화면이 아니라 사진을 그린다. 마지막 화면 값(shown)을 바꾸지 않고, 그 텍스처도 지우지 않는다
  draw(img, w, h, options) {
    const { time, travel, boat, boatSize, calm = 1, night = 0, nightImg = null, imageMix = night, sunset = 0, keep = false } = options;
    const gl = this.gl;
    if (!keep) this.shown = [img, w, h, options];
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    gl.viewport(0, 0, w, h); gl.useProgram(this.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texture(img));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.texture(nightImg || img));
    // 시간대/화면 방향을 바꾸면 더 이상 쓰지 않는 큰 텍스처는 반환한다. 곧 쓰려고 올리는 중인 것과, 사진을 그리는 동안 화면에 보이던 것은 둔다
    const s = this.shown, use = new Set([img, nightImg || img, ...(s ? [s[0], s[3].nightImg || s[0]] : [])]);
    for (const [source, texture] of this.tex) if (!use.has(source) && !this.hold?.has(source)) { gl.deleteTexture(texture); this.tex.delete(source); }
    const U = this.U;
    gl.uniform1i(U.tex, 0); gl.uniform1i(U.texN, 1); gl.uniform1f(U.night, nightImg ? night : 0); gl.uniform2f(U.res, w, h); gl.uniform2f(U.texSize, img.width, img.height);
    gl.uniform1f(U.imageMix, nightImg ? imageMix : 0); gl.uniform1f(U.sunset, sunset);
    gl.uniform2f(U.boat, boat[0], boat[1]); gl.uniform2f(U.boatSize, boatSize[0], boatSize[1]);
    // 그림 크기로 LOD를 정해 노이즈 경계의 미분이 큰 사각형 밉을 고르지 않게 한다.
    const scale = Math.max(w / img.width, h / img.height) * 1.08;
    gl.uniform1f(U.lod, Math.max(0, Math.log2(1 / scale)));
    gl.uniform1f(U.time, time); gl.uniform1f(U.travel, travel); gl.uniform1f(U.calm, calm);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return this.cv;
  }
}
