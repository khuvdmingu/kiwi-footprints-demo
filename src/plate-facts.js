// plate-facts.js — 그림 판에서 잰 값(물가선, 숲 줄, 잎 가림막, 모래 위 바위, 그늘)을 미리 재어 둔 파일 (2026-12-27)
//  켤 때마다, 장소를 바꿀 때마다 판 세 장을 훑어 재느라 느린 폰에서 1.5초쯤 바빴다. 값은 그림이 같으면 늘 같으므로
//  tools/plate-facts.mjs 가 게임 코드(plate.js analyze)로 한 번 재어 assets/facts/<판>.bin 에 넣어 둔다.
//  FACTS: 판 이름 → 지문(그림 세 장, 재는 코드, 그 장소의 재는 설정). 그림이나 설정을 바꾸고 다시 안 재면 test/plate-facts.test.mjs 가 실패한다.
//  파일이 없거나 지문이 다르거나 못 읽으면 예전처럼 그 자리에서 잰다.
import { FACTS } from './plate-facts-list.js?v=v30.53.1-88fa622';

const HEAD = 9;   // aw ah mw mh gw gh, 잎 토막 바이트, 바위 토막 바이트, 바위 가림막 그림이 있을 때 잰 것인지
// 0/1 칸들을 이어진 길이로 (0 부터 시작, 7비트씩)
export function runs(a) {
  const o = []; let v = 0, n = 0;
  const put = k => { while (k > 127) { o.push(k & 127 | 128); k >>>= 7; } o.push(k); };
  for (let i = 0; i < a.length; i++) { if ((a[i] ? 1 : 0) !== v) { put(n); v ^= 1; n = 0; } n++; }
  if (v) put(n);
  return Uint8Array.from(o);
}
export function unruns(b, len) {
  const a = new Uint8Array(len); let v = 0, at = 0, n = 0, sh = 0;
  for (const c of b) { n |= (c & 127) << sh; sh += 7; if (c < 128) { if (v) a.fill(1, at, at + n); at += n; v ^= 1; n = sh = 0; } }
  return a;
}
// f: { key, art, aw, ah, mw, mh, gw, gh, shoreP, shoreSeaP, forestP, leafLow, shade, leaf, rock } ↔ 바이트 (압축 전)
export function pack(f) {
  const leaf = runs(f.leaf), rock = runs(f.rock), lines = [f.shoreP, f.forestP, f.leafLow, f.shoreSeaP];
  const at = 12 + HEAD * 4, out = new Uint8Array(at + f.aw * 16 + f.gw * f.gh + leaf.length + rock.length), dv = new DataView(out.buffer);
  for (let i = 0; i < 12; i++) out[i] = f.key.charCodeAt(i);
  [f.aw, f.ah, f.mw, f.mh, f.gw, f.gh, leaf.length, rock.length, f.art ? 1 : 0].forEach((v, i) => dv.setUint32(12 + i * 4, v, true));
  lines.forEach((l, j) => { for (let i = 0; i < f.aw; i++) dv.setFloat32(at + (j * f.aw + i) * 4, l[i], true); });
  let p = at + f.aw * 16;
  for (let y = 0; y < f.gh; y++) for (let x = 0; x < f.gw; x++, p++) out[p] = f.shade[y * f.gw + x] - (x ? f.shade[y * f.gw + x - 1] : 0);   // 옆 칸과의 차이 → 잘 눌린다
  out.set(leaf, p); out.set(rock, p + leaf.length);
  return out;
}
export function unpack(b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), at = 12 + HEAD * 4, [aw, ah, mw, mh, gw, gh, nl, nr, art] = Array.from({ length: HEAD }, (_, i) => dv.getUint32(12 + i * 4, true));
  if (b.length !== at + aw * 16 + gw * gh + nl + nr) throw new Error('판 값 파일의 길이가 다르다');
  const line = j => Float32Array.from({ length: aw }, (_, i) => dv.getFloat32(at + (j * aw + i) * 4, true)), shade = new Uint8Array(gw * gh);
  let p = at + aw * 16;
  for (let y = 0; y < gh; y++) for (let x = 0, v = 0; x < gw; x++, p++) shade[y * gw + x] = v = (v + b[p]) & 255;
  return { key: String.fromCharCode(...b.subarray(0, 12)), art: !!art, aw, ah, mw, mh, gw, gh, shoreP: line(0), forestP: line(1), leafLow: line(2), shoreSeaP: line(3), shade, leaf: unruns(b.subarray(p, p + nl), aw * ah), rock: unruns(b.subarray(p + nl, p + nl + nr), mw * mh) };
}

export async function loadFacts(base, name) {
  try {
    if (!FACTS[name] || typeof DecompressionStream === 'undefined') return null;
    const r = await fetch(base + 'facts/' + name + '.bin?v=v30.53.1-88fa622');
    if (!r.ok) return null;
    const f = unpack(new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()));
    return f.key === FACTS[name] ? f : null;
  } catch (e) { return null; }
}
