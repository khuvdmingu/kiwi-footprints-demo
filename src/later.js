// later.js — 나중의 나에게 보내는 편지 (2026-12-27)
//
//  편지를 쓰면 키위들이 한 장씩 모래에 옮겨 쓰고, 파도가 가져간다. 고른 날이 되면 호박색 병에 담겨 돌아온다.
//  편지는 이 기기에만 저장한다(localStorage 'later'). 도착 전에는 내용을 보여 주지 않고, 거둬들일 수는 있다.
//  병 쪽지 빈도나 「내 글 돌려받기」를 꺼 두어도 온다: 날짜를 골라 직접 보낸 것이라서.
import { parseDay, dayDiff } from './day.js?v=v30.54.0-144554e';
import { fresh } from './fresh.js?v=v30.54.0-144554e';
import { handText } from './hangul.js?v=v30.54.0-144554e';

export const LETTER_MAX = 200;
export const LATER_MAX = 30;
export const WHEN = [
  { id: 'week', name: '일주일 뒤', add: d => d.setDate(d.getDate() + 7) },
  { id: 'month', name: '한 달 뒤', add: d => addMonths(d, 1) },
  { id: 'half', name: '반년 뒤', add: d => addMonths(d, 6) },
  { id: 'year', name: '일 년 뒤', add: d => addMonths(d, 12) },
];
// 1월 31일의 한 달 뒤는 3월 3일이 아니라 2월 마지막 날
function addMonths(d, n) { const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dateAfter = (id, now = new Date()) => { const d = new Date(now); d.setHours(12, 0, 0, 0); if (id === 'day') d.setDate(d.getDate() + 1); else if (id !== 'today') (WHEN.find(w => w.id === id) || WHEN[0]).add(d); return iso(d); };
export const dayName = s => { const d = parseDay(s); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; };

export const cleanLetter = t => String(t || '').normalize('NFC').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

export class Later {
  constructor(load, save) {
    this.save = save;
    let s = []; try { s = JSON.parse(load('later') || '[]'); } catch (e) { s = []; }
    this.read(s); this.disk = fresh(load, 'later', s => this.read(s));
  }
  read(s) { this.list = Array.isArray(s) ? s.filter(m => m && m.t && parseDay(m.due)) : []; }
  store() { const ok = this.save('later', JSON.stringify(this.list)) !== false; this.disk.mark(); return ok; }
  send(text, due, now = Date.now()) {
    const t = cleanLetter(text);
    if (!t) return { error: '편지를 적어 주세요' };
    if ([...t].length > LETTER_MAX) return { error: `${LETTER_MAX}자까지 쓸 수 있어요` };
    const d = parseDay(due);
    if (!d || dayDiff(new Date(now), d) < 1) return { error: '내일부터 뒤의 날짜를 골라 주세요' };
    this.disk.sync();
    if (this.list.length >= LATER_MAX) return { error: `바다에는 편지를 ${LATER_MAX}통까지 띄울 수 있어요` };
    const m = { id: now.toString(36), t, at: now, due };
    this.list.push(m);
    // 저장하지 못한 편지를 띄웠다고 하면 몇 달 뒤에 오지 않는다. 글은 카드에 그대로 두고 알린다
    if (!this.store()) { this.list.pop(); return { error: '이 기기에 저장하지 못해 편지를 띄우지 못했어요. 저장 공간을 비운 뒤 다시 눌러 주세요' }; }
    return m;
  }
  waiting(now = Date.now()) { return this.list.slice().sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.at - b.at)).map(m => ({ ...m, left: Math.max(0, dayDiff(new Date(now), parseDay(m.due))) })); }
  // 도착할 때가 된 편지 하나. 병을 열 때(remove)까지 목록에 남겨 두어, 떠 있는 동안 화면을 꺼도 편지를 잃지 않는다
  //  afloat(id): 그 편지가 이미 물 위나 물가에 있나
  arrive(now = Date.now(), afloat = () => false) {
    this.disk.sync();   // 다른 창에서 이미 연 편지는 다시 보내지 않는다
    const m = this.waiting(now).find(x => x.left === 0 && !afloat(x.id)); if (!m) return null;
    return { id: 'mine', kind: 'mine', box: 'mine', text: m.t, at: m.at, src: 'later', lid: m.id };
  }
  // 시험용(테스트 탭): 가장 먼저 올 편지를 오늘 도착하게 당긴다
  hurry(now = Date.now(), afloat = () => false) {
    this.disk.sync();
    const w = this.waiting(now).find(x => !afloat(x.id)), m = w && this.list.find(x => x.id === w.id); if (!m) return false;
    if (w.left > 0) { m.due = dateAfter('today', new Date(now)); this.store(); }
    return true;
  }
  remove(id) { this.disk.sync(); this.list = this.list.filter(m => m.id !== id); this.store(); }
}

// 편지를 모래에 쓸 장으로 나눈다: 낱말을 쪼개지 않고 한 줄 9자, 두 줄이 한 장. 줄바꿈이 두 번이면 새 장.
export function sandPages(text, width = 9, max = 6) {
  const lines = [];
  for (const row of handText(cleanLetter(text)).split('\n')) {
    let cur = '';
    if (!row.trim()) { if (lines.length && lines[lines.length - 1] !== null) lines.push(null); continue; }
    for (let w of row.trim().split(' ')) {
      while ([...w].length > width) { if (cur) { lines.push(cur); cur = ''; } lines.push([...w].slice(0, width).join('')); w = [...w].slice(width).join(''); }
      if (!w) continue;
      if (cur && [...cur].length + 1 + [...w].length > width) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) lines.push(cur);
  }
  const pages = [];
  for (let i = 0; i < lines.length;) {
    if (lines[i] === null) { i++; continue; }
    const two = lines[i + 1] != null; pages.push(two ? `${lines[i]}/${lines[i + 1]}` : lines[i]); i += two ? 2 : 1;
  }
  return { pages: pages.slice(0, max), cut: pages.length > max };
}

// 도착한 편지 카드의 그림: 쓴 때로 골라, 같은 편지는 바구니에서 다시 펼쳐도 같은 그림이다
const ART = [['later-day.webp?v=v30.54.0-144554e', '키위가 물가에서 병에 든 편지를 찾은 그림'], ['later-sunset.webp?v=v30.54.0-144554e', '키위 둘이 노을 아래에서 편지를 읽는 그림'], ['later-night.webp?v=v30.54.0-144554e', '키위가 등불 옆에서 편지를 읽는 그림'], ['later-dawn.webp?v=v30.54.0-144554e', '키위가 떠나가는 병을 바라보는 그림']];
export const laterArt = at => { const [src, alt] = ART[Math.floor((Number(at) || 0) / 1000) % ART.length]; return { src, alt }; };
