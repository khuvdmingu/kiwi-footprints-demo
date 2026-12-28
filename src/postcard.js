// postcard.js — 모래 엽서 (2026-12-27): 지금 모래에 있는 글이나 그림을 찍어 엽서 한 장으로 만든다
//
//  찍기는 집중 일지와 같은 길(album.js capture)이고, 보내기는 기기의 공유 창(album-view.js shareFile)에 맡긴다.
//  우리 쪽으로 보내거나 저장하는 것은 없다. 소인은 항해 일기의 섬 도장 그림.
import { photoDate } from './album.js?v=v30.53.1-88fa622';

export const NOTE_MAX = 40;
export const CARD_W = 1200, PAD = 44, BAND = 236;

// 찍을 자리: 글씨(b)와 그 아래(자리가 없으면 위)에 줄 선 키위가 다 들어오고, 가로로 조금 긴 엽서 모양. 화면 밖으로는 나가지 않는다
export function cardCrop(b, W, H, S) {
  const m = Math.max(28, S * 0.7), bw = b.x1 - b.x0 + m * 2, bh = b.y1 - b.y0 + m * 1.7 + Math.max(m, S * 1.4);
  const w = Math.min(W, Math.max(bw, bh * 1.2, 340)), h = Math.min(H, Math.max(bh, w / 1.3));
  const cx = (b.x0 + b.x1) / 2, top = b.y0 - m * 1.7 - (h - bh) * 0.35;   // 남는 자리는 아래(바다 쪽)에 더 준다
  const at = (v, max) => Math.max(0, Math.min(max, v));
  return { x: at(cx - w / 2, W - w), y: at(top, H - h), w, h };
}

// 한마디를 두 줄까지: 낱말 사이에서 나누고, 한 낱말이 한 줄보다 길 때만 글자에서 나눈다. measure(글) = 폭
export function noteLines(text, max, measure, rows = 2) {
  const out = []; let cur = '';
  for (let w of String(text || '').replace(/\s+/g, ' ').trim().split(' ')) {
    if (!w) continue;
    if (cur && measure(cur + ' ' + w) <= max) { cur += ' ' + w; continue; }
    if (cur) { out.push(cur); cur = ''; }
    while (measure(w) > max) { let n = [...w].length - 1; while (n > 1 && measure([...w].slice(0, n).join('')) > max) n--; out.push([...w].slice(0, n).join('')); w = [...w].slice(n).join(''); }
    cur = w;
  }
  if (cur) out.push(cur);
  if (out.length <= rows) return out;
  let last = out[rows - 1]; while (last && measure(last + '…') > max) last = [...last].slice(0, -1).join('');
  return [...out.slice(0, rows - 1), last + '…'];
}

// 엽서를 캔버스에 그린다. 위는 사진, 아래는 한마디와 날짜와 소인
export function drawCard(c, { img, note = '', at = Date.now(), place = '', seal = null, hand = 'sans-serif', sans = 'sans-serif' }) {
  const pw = CARD_W - PAD * 2, ph = Math.round(pw * img.height / img.width), y0 = PAD + ph;
  c.width = CARD_W; c.height = y0 + BAND;
  const g = c.getContext('2d');
  g.fillStyle = '#fffdf7'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high'; g.drawImage(img, PAD, PAD, pw, ph);
  g.strokeStyle = 'rgba(60, 40, 20, 0.08)'; g.lineWidth = 2; g.strokeRect(PAD, PAD, pw, ph);
  const s = 172, textW = pw - s - 48;
  if (seal) { g.save(); g.globalAlpha = 0.86; g.translate(CARD_W - PAD - s / 2, y0 + BAND / 2); g.rotate(-0.14); g.drawImage(seal, -s / 2, -s / 2 * seal.height / seal.width, s, s * seal.height / seal.width); g.restore(); }
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = '#3a2c1c'; g.font = `700 58px ${hand}`;
  const lines = noteLines(note, textW, t => g.measureText(t).width);
  const top = lines.length > 1 ? 72 : 98;
  lines.forEach((t, i) => g.fillText(t, PAD + 6, y0 + top + i * 62));
  g.fillStyle = '#8a6a48'; g.font = `400 32px ${sans}`;
  g.fillText([photoDate(at), place, '발자국 한글'].filter(Boolean).join(', '), PAD + 6, lines.length ? y0 + BAND - 44 : y0 + BAND / 2 + 11);
  return c;
}
