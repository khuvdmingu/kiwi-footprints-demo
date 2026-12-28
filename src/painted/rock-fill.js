// rock-fill.js — 새 물: 3D 바위가 없는 장소의 노을·밤·새벽에 바위 자리를 메울 바다 그림 (2026-12-25)
//  큰 파도가 오면 바다 그림을 밀어 읽는다. 바위까지 밀리면 안 되니 바위를 지운 그림에서 읽는데, 낮이 아닐 때는 원래 그림을
//  크게 흐린 것으로 메워 바위 자리에 얼룩이 보였다. 이제 그 시간의 바위 지운 판(-sea-night …)을 읽는다.
//  · 바위 둘레 밖은 원래 그림, 바위 둘레 안만 바위 지운 판 → 거품 차이를 구하는 쪽(splitSurf)은 앞과 같은 색을 읽는다
//  · 두 판의 색이 조금 다른 곳(숲 개울·벚꽃 강변의 노을 등)은 바위 둘레에서 잰 색 차이를 안쪽으로 번지게 해 맞춘다
//  · 절반 크기로 만든다: 바위 둘레에서만 쓰이고, 그림 한 장(23MB) 대신 6MB 다
//  · 바위 둘레 띠만 몇 줄씩 읽고 고치며 사이사이 화면에 자리를 내준다 (한 번에 하면 PC 에서도 110ms 멈췄다)
import { unpackImage, nextFrame } from '../plate.js?v=v30.54.0-144554e';

export const CELL = 10;   // 색 차이를 재는 칸 (절반 크기 그림의 픽셀)

// 상자 흐림 세 번 (ch 채널). 가장자리는 끝 값
function soften(a, w, h, ch, r) {
  const t = new Float32Array(a.length), n = 2 * r + 1, at = (v, m) => (v < 0 ? 0 : v > m ? m : v);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) for (let c = 0; c < ch; c++) { let s = 0; for (let x = -r; x <= r; x++) s += a[(y * w + at(x, w - 1)) * ch + c]; for (let x = 0; x < w; x++) { t[(y * w + x) * ch + c] = s / n; s += a[(y * w + at(x + r + 1, w - 1)) * ch + c] - a[(y * w + at(x - r, w - 1)) * ch + c]; } }
    for (let x = 0; x < w; x++) for (let c = 0; c < ch; c++) { let s = 0; for (let y = -r; y <= r; y++) s += t[(at(y, h - 1) * w + x) * ch + c]; for (let y = 0; y < h; y++) { a[(y * w + x) * ch + c] = s / n; s += t[(at(y + r + 1, h - 1) * w + x) * ch + c] - t[(at(y - r, h - 1) * w + x) * ch + c]; } }
  }
  return a;
}
function spread(on, w, h, r) {   // 칸을 r 만큼 넓힌다
  const o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on[y * w + x]) for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++) o.fill(1, j * w + Math.max(0, x - r), j * w + Math.min(w - 1, x + r) + 1);
  return o;
}

// rock = 칸마다 바위 정도 0~1 (gw×gh, 칸 = CELL 픽셀). measure 로 띠마다 색 차이를 재고, solve 뒤에 apply 로 띠마다 고친다.
//  띠 = 그림의 y0 줄부터 h 줄 (y0 · h 는 CELL 의 배수, 마지막 띠만 모자랄 수 있다), art · sea = 그 띠의 RGBA 픽셀
export function mender(rock, gw, gh) {
  const core = new Uint8Array(gw * gh); let any = false;
  for (let i = 0; i < core.length; i++) if (rock[i] > 0.004) { core[i] = 1; any = true; }
  if (!any) return null;
  const near = spread(core, gw, gh, 1), zone = spread(core, gw, gh, 5), reach = spread(zone, gw, gh, 2);   // near = 색을 재지 않는 곳(바위), zone = 메울 곳 (셰이더의 rockAround 보다 넓게)
  const D = new Float32Array(gw * gh * 4), M = Float32Array.from(zone);
  const rows = []; for (let j = 0; j < gh; j++) if (reach.subarray(j * gw, (j + 1) * gw).includes(1)) rows.push(j);
  return {
    rows,
    measure(art, sea, W, y0, h) {
      for (let j = y0 / CELL; j * CELL < y0 + h; j++) for (let i = 0; i < gw; i++) {
        const g = j * gw + i; if (near[g] || !zone[g]) continue;   // 바위 둘레 고리에서만 잰다
        let r = 0, gg = 0, b = 0, n = 0;
        for (let y = j * CELL; y < Math.min(y0 + h, (j + 1) * CELL); y += 2) for (let x = i * CELL; x < Math.min(W, (i + 1) * CELL); x += 2) { const k = ((y - y0) * W + x) * 4; r += art[k] - sea[k]; gg += art[k + 1] - sea[k + 1]; b += art[k + 2] - sea[k + 2]; n++; }
        if (n) { D[g * 4] = r / n; D[g * 4 + 1] = gg / n; D[g * 4 + 2] = b / n; D[g * 4 + 3] = 1; }
      }
    },
    solve() {   // 고리에서 잰 차이를 바위 자리 안쪽까지 번지게
      soften(D, gw, gh, 4, 3); soften(M, gw, gh, 1, 1);
      for (let g = 0; g < gw * gh; g++) { const w = D[g * 4 + 3] || 1; D[g * 4] /= w; D[g * 4 + 1] /= w; D[g * 4 + 2] /= w; }
    },
    apply(art, sea, W, y0, h) {
      for (let j = y0 / CELL; j * CELL < y0 + h; j++) for (let i = 0; i < gw; i++) {
        if (!reach[j * gw + i]) continue;
        for (let y = j * CELL; y < Math.min(y0 + h, (j + 1) * CELL); y++) {
          const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / CELL - 0.5)), yc = Math.min(gh - 2, Math.floor(fy)), ty = fy - yc;
          for (let x = i * CELL; x < Math.min(W, (i + 1) * CELL); x++) {
            const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / CELL - 0.5)), xc = Math.min(gw - 2, Math.floor(fx)), tx = fx - xc;
            const a = yc * gw + xc, c = a + gw, wa = (1 - tx) * (1 - ty), wb = tx * (1 - ty), wc = (1 - tx) * ty, wd = tx * ty;
            const m = Math.min(1, (M[a] * wa + M[a + 1] * wb + M[c] * wc + M[c + 1] * wd) * 1.6); if (m < 0.004) continue;
            const k = ((y - y0) * W + x) * 4;
            for (let q = 0; q < 3; q++) { const d = D[a * 4 + q] * wa + D[a * 4 + 4 + q] * wb + D[c * 4 + q] * wc + D[c * 4 + 4 + q] * wd; art[k + q] += (sea[k + q] + d - art[k + q]) * m; }
          }
        }
      }
    },
  };
}

// 그 시간의 원래 그림과 바위 지운 판, 바위 가림막 → 바위 없는 바다 (캔버스). 못 만들면 null — 부르는 쪽은 예전처럼 흐려 읽는다
export async function rockFree(artImg, seaImg, rockImg) {
  const W = artImg.naturalWidth >> 1, H = artImg.naturalHeight >> 1, o = { resizeWidth: W, resizeHeight: H, resizeQuality: 'medium' };
  const gw = Math.ceil(W / CELL), gh = Math.ceil(H / CELL);
  const [a, s, m] = await Promise.all([unpackImage(artImg, o), unpackImage(seaImg, o), unpackImage(rockImg, { resizeWidth: gw * 4, resizeHeight: gh * 4, resizeQuality: 'high' })]);   // 푸는 일과 줄이는 일은 다른 스레드에서
  try {
    if (!a || !s || !m) return null;
    const r = document.createElement('canvas'); r.width = gw; r.height = gh;
    const rg = r.getContext('2d', { willReadFrequently: true }); rg.imageSmoothingQuality = 'high'; rg.drawImage(m, 0, 0, W / CELL, H / CELL);
    const rp = rg.getImageData(0, 0, gw, gh).data, rock = new Float32Array(gw * gh); for (let i = 0; i < rock.length; i++) rock[i] = rp[i * 4 + 3] / 255;
    const job = mender(rock, gw, gh); if (!job) return null;
    const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const [c, g] = cv(), [c2, g2] = cv();
    let t = performance.now(); const breathe = async () => { if (performance.now() - t > 5) { await nextFrame(); t = performance.now(); } };
    for (let y = 0; y < H; y += 60) { await breathe(); const h = Math.min(60, H - y); g.drawImage(a, 0, y, W, h, 0, y, W, h); g.getImageData(0, y, 1, 1); if (job.rows.some(j => j >= y / CELL && j < (y + h) / CELL)) { g2.drawImage(s, 0, y, W, h, 0, y, W, h); g2.getImageData(0, y, 1, 1); } }   // getImageData 1칸 = 그리기를 미루지 말고 여기서 끝내라
    const each = async f => { for (const j of job.rows) { await breathe(); const y = j * CELL, h = Math.min(CELL, H - y), px = g.getImageData(0, y, W, h); if (f.call(job, px.data, g2.getImageData(0, y, W, h).data, W, y, h) !== false) g.putImageData(px, 0, y); } };
    await each((...v) => (job.measure(...v), false)); job.solve(); await each(job.apply);
    c2.width = c2.height = 0;
    return c;
  } catch (e) { return null; } finally { a?.close(); s?.close(); m?.close(); }
}
