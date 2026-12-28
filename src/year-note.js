// year-note.js — 한 해 편지 (2026-12-28): 가장 오래 함께한 무리 키위가 12월 30일 ~ 1월 6일에 한 해 한 번, 쪽지로 두고 간다
//
//  · 숫자는 이 기기에 저장된 기록에서만 센다. 없는 것은 0 으로 적지 않고 줄째 뺀다. 함께 걸은 날이 두 주가 안 되면 보내지 않는다.
//  · 해는 숫자로 적는다(「2026년」): 12월에 놓인 것을 1월에 열거나 몇 해 뒤 받은 쪽지함에서 다시 읽어도 맞게. 번호는 year-<해> 하나라 12월에 받았으면 1월에 다시 오지 않는다.
//  · 글이 사람마다 다르므로 번호만이 아니라 글도 쪽지에 함께 남긴다 (bottles.js 의 text 칸, 목록에 없는 번호와 같은 길).
import { WORDS } from './letters/ko/kiwi/year.js?v=v30.56.0-99fcbd8';

export const MIN_WALK_DAYS = 14;
// 어느 해의 편지를 보낼 때인가 (아니면 0)
export function yearDue(d = new Date()) {
  const mo = d.getMonth() + 1, day = d.getDate();
  return mo === 12 && day >= 30 ? d.getFullYear() : mo === 1 && day <= 6 ? d.getFullYear() - 1 : 0;
}
const yearOf = key => Number(String(key || '').split('-')[0]) || 0;   // 'Y-M-D'
const num = v => Number.isFinite(v) && v > 0 ? v : 0;
// 처음 온 키위 (같은 날이면 먼저 적힌 쪽)
export function eldest(members) {
  const t = m => { const [y, mo, d] = String(m.day || '').split('-').map(Number); return new Date(y, mo - 1, d).getTime() || Infinity; };
  return members.reduce((a, m) => !a || t(m) < t(a) ? m : a, null);
}
// voyages: 도착한 항해 일기, voyFull: 일기가 가득 차 오래된 것이 지워졌을 수 있나
export function yearFacts(year, { log = {}, voyages = [], voyFull = false, members = [] } = {}) {
  const f = { days: 0, runs: 0, min: 0, voyages: 0, mates: 0 };
  for (const [k, v] of Object.entries(log)) {
    if (yearOf(k) !== year || !v) continue;
    if (num(v.s) || num(v.i) || num(v.n)) f.days++;
    f.runs += num(v.n); f.min += num(v.m);
  }
  const at = e => new Date(e.landed || e.at).getFullYear();
  if (!(voyFull && voyages.length && at(voyages[0]) === year)) f.voyages = voyages.filter(e => at(e) === year).length;   // 다 세지 못하면 적지 않는다
  f.mates = members.filter(m => yearOf(m.day) === year).length;
  return f;
}
export function yearNote(now, data) {
  const year = yearDue(now), who = year && eldest(data.members || []); if (!who) return null;
  const f = yearFacts(year, data); if (f.days < MIN_WALK_DAYS) return null;
  const w = WORDS[who.p] || WORDS.todak, n = v => Math.round(v).toLocaleString('ko-KR');
  const time = f.min >= 60 ? `${n(Math.floor(f.min / 60))}시간` : f.min >= 1 ? `${n(f.min)}분` : '';
  const lines = [
    `함께 걸은 날 ${n(f.days)}일`,
    f.runs ? `집중 ${n(f.runs)}번${time ? `, ${time}` : ''}` : '',
    f.voyages ? `항해 ${n(f.voyages)}번` : '',
    f.mates ? `새로 온 키위 ${n(f.mates)}마리` : '',
  ].filter(Boolean);
  return { id: `year-${year}`, kind: 'cheer', box: 'cheer', by: who.name, p: who.p, text: [w.head.replace('{해}', `${year}년`), ...lines, w.tail].join('\n') };
}
