// day.js — 글 모드 「날짜」: 오늘 날짜와 요일, 그리고 기다리는 날까지 남은 날 (2026-12-27)
//
//  차례: 오늘 → 내가 적어 둔 날(가까운 것부터) → 다가오는 명절이나 기념일 하나 → 다시 오늘. 모래에는 짧게, 자세한 날짜는 캡션으로.
//  내가 적어 둔 날은 이 기기에만 남는다 (localStorage 'days'). 지나간 날은 「며칠째」로 센다(그날이 1일째). 매년 오는 날은 다음 해 것으로 넘어간다.
//  음력 명절은 브라우저의 우리 음력 달력(Intl 'dangi')으로 찾는다. 그 달력이 없는 옛 브라우저에서는 음력 명절만 빠진다.

export const MAX_DAYS = 12;
export const DAY_NAME_MAX = 8;
const WEEK = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const LUNAR = (() => { try { const f = new Intl.DateTimeFormat('ko-KR-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }); return f.resolvedOptions().calendar === 'dangi' ? f : null; } catch (e) { return null; } })();
export const lunarOf = d => {
  if (!LUNAR) return '';
  // 세계 시각 3시 = 서울 낮 12시: 다른 나라에서 켜도 우리 날짜로 찾는다
  const p = LUNAR.formatToParts(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 3))), v = t => p.find(x => x.type === t)?.value;
  return `${v('month')}-${v('day')}`;   // 윤달은 달 이름에 글자가 붙어 자연히 걸러진다
};
const SOLAR = { '1-1': '새해 첫날', '3-1': '삼일절', '5-5': '어린이날', '5-8': '어버이날', '8-15': '광복절', '10-3': '개천절', '10-9': '한글날', '12-25': '크리스마스' };
const MOON = { '1-1': '설날', '8-15': '추석' };

// 날만 견준다: 서머타임이 있는 곳에서도 하루가 23시간이나 25시간이 되지 않게 UTC 날짜 수로 센다
const num = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const dayDiff = (from, to) => num(to) - num(from);
export const parseDay = s => {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], 12);
  return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;   // 2월 30일 같은 날은 받지 않는다
};
export const longDay = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}`;

import { fresh } from './fresh.js?v=v30.53.0-44090ec';
import { handText } from './hangul.js?v=v30.53.0-44090ec';
export class Days {
  constructor(load, save) {
    this.save = save;
    let s = []; try { s = JSON.parse(load('days') || '[]'); } catch (e) { s = []; }
    this.read(s); this.disk = fresh(load, 'days', s => this.read(s));
  }
  read(s) { this.list = Array.isArray(s) ? s.filter(d => d && d.name && parseDay(d.date)) : []; }
  store() { const ok = this.save('days', JSON.stringify(this.list)) !== false; this.disk.mark(); return ok; }
  add({ name, date, yearly = false }) {
    const n = String(name || '').replace(/[\s/]+/g, ' ').trim().slice(0, DAY_NAME_MAX);
    if (!n) return { error: '이름을 적어 주세요' };
    if (!parseDay(date)) return { error: '날짜를 골라 주세요' };
    this.disk.sync();
    if (this.list.length >= MAX_DAYS) return { error: `${MAX_DAYS}개까지 적을 수 있어요. 하나를 지우고 더해 주세요` };
    const d = { id: Date.now().toString(36) + this.list.length, name: n, date, yearly: !!yearly };
    this.list.push(d); if (this.store()) return d;
    this.list.pop(); return { error: '이 기기에 저장하지 못해 더하지 못했어요. 저장 공간을 비운 뒤 다시 눌러 주세요' };
  }
  remove(id) { this.disk.sync(); this.list = this.list.filter(d => d.id !== id); this.store(); }
  // 가까운 날부터 [{ ...d, at, left }] (지나간 날은 뒤로)
  near(now = new Date()) {
    return this.list.map(d => { const at = nextOf(d, now); return { ...d, at, left: dayDiff(now, at) }; })
      .sort((a, b) => (a.left < 0) - (b.left < 0) || Math.abs(a.left) - Math.abs(b.left));
  }
}
function nextOf(d, now) {
  const at = parseDay(d.date);
  if (!d.yearly) return at;
  for (let y = Math.max(now.getFullYear(), at.getFullYear()); ; y++) {
    const t = parseDay(`${y}-${at.getMonth() + 1}-${at.getDate()}`);   // 2월 29일은 있는 해까지 넘어간다
    if (t && dayDiff(now, t) >= 0) return t;
  }
}

// 다가오는 명절이나 기념일 (오늘 포함, 가장 가까운 하나)
export function nextHoliday(now = new Date()) {
  for (let i = 0; i <= 200; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const name = MOON[lunarOf(at)] || SOLAR[`${at.getMonth() + 1}-${at.getDate()}`];
    if (name) return { name, at, left: i };
  }
  return null;
}

// 한 날 → 모래에 쓸 글과 캡션
export function dayLine({ name, at, left }) {
  if (left > 0) return [`${handText(name)}/${left}일 남음`, { main: `${name}까지 ${left}일`, sub: longDay(at) }];
  if (left === 0) return [`오늘은/${handText(name)}`, { main: `오늘은 ${name}`, sub: longDay(at) }];
  return [`${handText(name)}/${1 - left}일째`, { main: `${name}, 오늘로 ${1 - left}일째`, sub: longDay(at) + '부터' }];
}
export function todayLine(now = new Date()) {
  const left = dayDiff(now, new Date(now.getFullYear(), 11, 31, 12));
  return [`${now.getMonth() + 1}월 ${now.getDate()}일/${WEEK[now.getDay()]}`, { main: longDay(now), sub: left ? `올해가 ${left}일 남았어요` : '올해의 마지막 날이에요' }];
}

export class DayReader {
  constructor(days) { this.days = days; this.queue = []; }
  next(now = new Date()) {
    if (this.on !== num(now)) { this.on = num(now); this.queue = []; }   // 켜 둔 채 자정을 넘기면 어제 세어 둔 것은 버린다
    if (!this.queue.length) {
      const own = this.days.near(now), h = nextHoliday(now);
      this.queue = [todayLine(now), ...own.map(dayLine), ...(h && !own.some(d => d.name === h.name) ? [dayLine(h)] : [])];
    }
    return this.queue.shift();
  }
  reset() { this.queue = []; }
}
