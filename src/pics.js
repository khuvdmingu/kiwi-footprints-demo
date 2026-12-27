// pics.js — 글 모드 「그림」: 키위들이 발자국으로 그리는 그림 (2026-12-27)
//
//  그림 하나 = 선 여러 개. 선은 가로 100, 세로 80 칸에 적은 짧은 길이다.
//   M x y 시작 · L x y 곧은 선 · C x1 y1 x2 y2 x y 굽은 선 · O cx cy rx ry 동그라미 · M 만 있으면 콕 찍는 점
//  글과 같은 길로 다닌다: picText(id) 를 글처럼 넘기면 main.js layout 이 획 대신 이 선을 놓는다.
//  months = 그 달에만 나오는 그림. 다 그리기 전에는 무엇인지 알려 주지 않는다(맞혀 보는 재미).

export const PIC_W = 100, PIC_H = 80;
const circle = (cx, cy, r, n, to = r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = v => v.toFixed(1); return `M ${f(cx + c * r)} ${f(cy + s * r)} L ${f(cx + c * to)} ${f(cy + s * to)}`; });

export const PICS = [
  { id: 'heart', t: '하트', say: '오늘도 와 줘서 고맙다는 뜻이에요', d: ['M 50 26 C 44 8 16 6 14 30 C 12 48 34 60 50 76', 'M 50 26 C 56 8 84 6 86 30 C 88 48 66 60 50 76'] },
  { id: 'kiwi', t: '키위', say: '거울 없이 그린 자화상이에요', d: ['M 30 14 C 40 13 43 21 49 23 C 66 15 90 25 90 44 C 90 63 66 66 52 60 C 42 56 41 46 35 40 C 24 40 18 34 18 26 C 18 18 23 14 30 14', 'M 18 30 C 12 34 8 41 5 51', 'M 29 25', 'M 60 63 L 58 76 L 49 77', 'M 74 61 L 74 75 L 65 77'] },
  { id: 'whale', t: '고래', say: '어제 물 위로 올라온 친구예요', d: ['M 84 40 C 78 52 70 46 62 38 C 50 26 16 26 12 50 C 10 66 30 70 48 70 C 68 70 82 60 84 40', 'M 84 40 C 76 36 72 30 72 22 C 79 22 84 26 86 33 C 88 26 92 22 98 22 C 98 32 92 38 84 40', 'M 34 24 C 34 17 31 12 24 11', 'M 34 24 C 34 17 37 12 44 11', 'M 26 48', 'M 14 57 C 20 61 28 61 34 57'] },
  { id: 'star', t: '별', say: '밤마다 세어 보다가 꼭 잠들어요', d: ['M 50 5 L 61 30 L 88 32 L 67 49 L 74 75 L 50 60', 'M 50 5 L 39 30 L 12 32 L 33 49 L 26 75 L 50 60'] },
  { id: 'boat', t: '돛단배', say: '이걸 타고 다른 섬에 가요', d: ['M 12 57 L 88 57 L 76 74 L 24 74 L 12 57', 'M 50 57 L 50 6', 'M 50 9 C 70 18 80 34 81 48 L 50 48', 'M 50 16 C 40 28 32 38 22 48 L 50 48'] },
  { id: 'fish', t: '물고기', say: '간식이 아니라 이웃이에요', d: ['M 72 40 C 60 18 28 16 14 40 C 28 64 60 62 72 40', 'M 72 40 L 93 22 L 87 40 L 93 58 L 72 40', 'M 28 36', 'M 40 26 C 46 35 46 45 40 54', 'O 7 18 4 4'] },
  { id: 'house', t: '집', say: '지붕이 있으면 비 오는 날이 좋아져요', d: ['M 10 40 L 50 10 L 90 40', 'M 20 35 L 20 75 L 80 75 L 80 35', 'M 34 75 L 34 53 L 50 53 L 50 75', 'M 59 50 L 71 50 L 71 61 L 59 61 L 59 50', 'M 68 21 L 68 9 L 77 9 L 77 28'] },
  { id: 'flower', t: '꽃', say: '모래에서도 피었어요', d: ['O 50 11 8 8', 'O 64 21 8 8', 'O 59 37 8 8', 'O 41 37 8 8', 'O 36 21 8 8', 'M 50 26', 'M 50 48 L 50 77', 'M 50 68 C 56 54 68 52 76 55 C 72 66 62 71 50 68'] },
  { id: 'butterfly', t: '나비', say: '가만히 서 있으면 부리에 앉아요', d: ['M 50 38 C 42 8 10 4 11 26 C 12 41 34 43 50 38', 'M 50 38 C 58 8 90 4 89 26 C 88 41 66 43 50 38', 'M 50 40 C 34 42 20 54 28 67 C 37 76 48 60 50 40', 'M 50 40 C 66 42 80 54 72 67 C 63 76 52 60 50 40', 'M 49 28 C 47 19 43 13 37 10', 'M 51 28 C 53 19 57 13 63 10'] },
  { id: 'umbrella', t: '우산', say: '급할 때는 큰 잎을 써도 돼요', d: ['M 9 42 C 12 2 88 2 91 42', 'M 9 42 C 16 34 29 34 36 42 C 42 34 58 34 64 42 C 71 34 84 34 91 42', 'M 50 38 L 50 68 C 50 80 34 80 34 68'] },
  { id: 'sun', t: '해', say: '오늘 볕이 딱 좋아요', d: ['O 50 40 17 17', ...circle(50, 40, 24, 8, 35)] },
  { id: 'moon', t: '달', say: '달이 밝은 밤에는 발자국이 잘 보여요', d: ['M 60 6 C 32 6 17 24 17 41 C 17 62 36 78 62 73 C 44 64 37 53 37 39 C 37 25 45 13 60 6', 'M 80 16 L 80 32', 'M 72 24 L 88 24'] },
  { id: 'shell', t: '조개', say: '귀에 대면 바다가 들려요', d: ['M 40 64 C 20 58 7 44 11 29 C 18 5 82 5 89 29 C 93 44 80 58 60 64', 'M 40 64 L 36 74 L 64 74 L 60 64 L 40 64', 'M 45 62 L 28 24', 'M 50 62 L 50 14', 'M 55 62 L 72 24'] },
  { id: 'palm', t: '야자수', say: '그늘은 먼저 온 키위 차지예요', d: ['M 46 72 C 48 56 50 44 57 30', 'M 57 30 C 46 12 28 14 20 27', 'M 57 30 C 42 24 30 34 28 48', 'M 57 30 C 60 12 74 6 87 13', 'M 57 30 C 74 20 89 28 91 42', 'M 57 30 C 68 33 75 43 73 56', 'M 14 76 C 30 69 72 69 88 76'] },
  { id: 'cup', t: '따뜻한 차', say: '한 모금 마시고 하세요', d: ['M 18 32 L 64 32 L 60 64 C 58 74 24 74 22 64 L 18 32', 'M 63 38 C 84 34 84 60 61 58', 'M 32 24 C 27 18 37 13 32 5', 'M 48 24 C 43 18 53 13 48 5'] },
  { id: 'smile', t: '웃는 얼굴', say: '따라 웃으면 우리가 이긴 거예요', d: ['M 50 7 C 28 7 15 22 15 41 C 15 61 30 75 50 75', 'M 50 7 C 72 7 85 22 85 41 C 85 61 70 75 50 75', 'M 38 32', 'M 62 32', 'M 32 48 C 38 64 62 64 68 48'] },
  { id: 'letter', t: '편지', say: '병에 넣어 띄우면 언젠가 닿아요', d: ['M 10 14 L 90 14 L 90 68 L 10 68 L 10 14', 'M 10 16 L 50 46 L 90 16'] },
  { id: 'cat', t: '고양이', say: '멀리서 볼 때만 귀여워요', d: ['M 22 32 L 21 7 L 38 19 C 46 16 54 16 62 19 L 79 7 L 78 32', 'M 22 32 C 13 53 27 72 50 72 C 73 72 87 53 78 32', 'M 38 40', 'M 62 40', 'M 50 50 C 48 59 40 59 37 54', 'M 50 50 C 52 59 60 59 63 54', 'M 4 44 L 14 46', 'M 96 44 L 86 46'] },
  { id: 'turtle', t: '거북이', say: '느려도 바다까지 다 가요', d: ['M 16 52 C 18 18 76 18 80 52 L 16 52', 'M 80 48 C 82 32 98 34 97 45 C 96 53 88 54 80 52', 'M 26 52 L 24 66 L 36 66 L 38 52', 'M 58 52 L 60 66 L 72 66 L 70 52', 'M 35 50 L 41 36 L 55 36 L 61 50', 'M 16 52 L 6 57'] },
  { id: 'gull', t: '갈매기', say: '높이 날면 이 그림도 보일 거예요', d: ['M 4 44 C 14 22 30 22 44 44 C 56 22 74 20 86 38', 'M 54 20 C 60 9 68 9 75 20 C 81 9 90 8 97 17', 'M 18 70 C 23 61 30 61 35 70 C 40 61 48 60 53 67'] },
  { id: 'note', t: '음표', say: '발소리를 이어 붙이면 노래가 돼요', d: ['O 30 65 11 9', 'M 41 63 L 41 15 L 78 7 L 78 55', 'O 67 57 11 9', 'M 41 27 L 78 19'] },
  { id: 'cloud', t: '비구름', say: '저 구름이 오면 덤불로 뛰어요', d: ['M 26 50 C 8 50 6 30 23 29 C 23 9 50 5 56 21 C 71 11 87 26 79 35 C 93 38 88 51 74 50 L 26 50', 'M 32 59 L 27 71', 'M 51 59 L 46 71', 'M 70 59 L 65 71'] },
  { id: 'tree', t: '트리', say: '선물은 발자국으로 받을게요', months: [12], d: ['M 50 8 L 33 30 L 42 30 L 25 50 L 36 50 L 16 69 L 50 69', 'M 50 8 L 67 30 L 58 30 L 75 50 L 64 50 L 84 69 L 50 69', 'M 43 69 L 43 79 L 57 79 L 57 69', 'M 50 36', 'M 42 57', 'M 60 58'] },
  { id: 'snowman', t: '눈사람', say: '모래로 만들어서 안 녹아요', months: [12, 1, 2], d: ['O 50 25 14 13', 'O 50 58 22 20', 'M 45 23', 'M 55 23', 'M 50 52', 'M 50 63', 'M 28 52 L 10 42', 'M 72 52 L 90 42', 'M 36 11 L 64 11', 'M 41 11 L 41 1 L 59 1 L 59 11'] },
  { id: 'melon', t: '수박', say: '씨는 콕콕 찍어서 그렸어요', months: [6, 7, 8], d: ['M 8 24 L 92 24', 'M 8 24 C 12 84 88 84 92 24', 'M 20 24 C 26 64 74 64 80 24', 'M 38 34', 'M 50 34', 'M 62 34', 'M 44 45', 'M 56 45'] },
];

// 선 하나 → 점들. 모서리는 그대로 두고 굽은 데만 잘게 나눈다
export function trace(d) {
  const w = d.trim().split(/\s+/), out = []; let i = 0, x = 0, y = 0;
  const n = () => +w[i++];
  while (i < w.length) {
    const c = w[i++];
    if (c === 'M') { x = n(); y = n(); out.push([x, y]); }
    else if (c === 'L') { const x1 = n(), y1 = n(), k = Math.max(1, Math.round(Math.hypot(x1 - x, y1 - y) / 4)); for (let j = 1; j <= k; j++) out.push([x + ((x1 - x) * j) / k, y + ((y1 - y) * j) / k]); x = x1; y = y1; }
    else if (c === 'C') {
      const a = n(), b = n(), e = n(), f = n(), x1 = n(), y1 = n(), k = Math.max(4, Math.round((Math.hypot(a - x, b - y) + Math.hypot(e - a, f - b) + Math.hypot(x1 - e, y1 - f)) / 3));
      for (let j = 1; j <= k; j++) { const t = j / k, u = 1 - t; out.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * e + t * t * t * x1, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * f + t * t * t * y1]); }
      x = x1; y = y1;
    }
    else if (c === 'O') { const cx = n(), cy = n(), rx = n(), ry = n(), k = Math.max(8, Math.round(rx + ry)); for (let j = 0; j <= k; j++) { const t = (j / k) * Math.PI * 2 - Math.PI / 2; out.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } }
    else throw new Error('모르는 글자 ' + c);
  }
  return out;
}

// 글처럼 넘기는 이름. 앞의 보이지 않는 글자 덕분에 사람이 적은 글과 섞이지 않는다
const MARK = '\u2063';
export const picText = id => MARK + id;
export const picOf = text => (typeof text === 'string' && text[0] === MARK ? PICS.find(p => p.id === text.slice(1)) || null : null);

// 섞어서 한 바퀴씩. 그 달에만 나오는 그림은 앞쪽 세 장 안에 넣는다
export class PicReader {
  constructor(rnd = Math.random) { this.rnd = rnd; this.queue = []; this.last = ''; }
  next(now = new Date()) {
    const m = now.getMonth() + 1;
    if (!this.queue.length) {
      const all = PICS.filter(p => !p.months || p.months.includes(m));
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const own = all.filter(p => p.months), rest = all.filter(p => !p.months); own.forEach((p, i) => rest.splice(Math.min(rest.length, i + Math.floor(this.rnd() * 2) + 1), 0, p));
      if (rest[0].id === this.last) rest.push(rest.shift());
      this.queue = rest;
    }
    const it = this.queue.shift(); this.last = it.id; return it;
  }
}
