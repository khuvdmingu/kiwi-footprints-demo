// mode-ui.js — 글 모드에 딸린 창 조각 (2026-12-27): 「기다리는 날」 칸, 「나중의 나에게」 편지지와 목록
//
//  DOM 만 만든다. 어디에 붙이고 저장한 뒤 무엇을 할지는 main.js 가 정한다.
//  부품은 있는 것을 쓴다: 입력 줄 km-add, 목록 k-entries, 고르기 k-opts, 글 칸 k-field (docs/DESIGN_SYSTEM.md)
import { MAX_DAYS, DAY_NAME_MAX, longDay } from './day.js?v=v30.57.0-154e1b3';
import { LETTER_MAX, WHEN, dateAfter, dayName } from './later.js?v=v30.57.0-154e1b3';
import { NOTE_MAX } from './postcard.js?v=v30.57.0-154e1b3';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const row = (title, note, act, label, onClick) => {
  const d = el('div'), b = el('button', '', act); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', onClick);
  d.append(el('b', '', title), b, el('span', '', note)); return d;
};

// 설정 › 시계와 메모 › 기다리는 날
export function mountDaysPanel(host, days, { onChange = () => {} } = {}) {
  host.classList.add('km-memos', 'k-days'); host.textContent = '';
  const form = el('form', 'km-add'); form.setAttribute('aria-label', '기다리는 날 더하기'); form.autocomplete = 'off';
  const date = el('input'); date.type = 'date'; date.required = true; date.min = '1900-01-01'; date.max = '2199-12-31'; date.setAttribute('aria-label', '날짜');
  const name = el('input'); name.type = 'text'; name.maxLength = DAY_NAME_MAX; name.placeholder = '생일, 여행, 시험'; name.setAttribute('aria-label', '이름');
  const rep = el('label', 'km-rep'), every = el('input'); every.type = 'checkbox'; rep.append(every, el('span', null, '매년'));
  const add = el('button', 'km-go', '더하기'); add.type = 'submit';
  form.append(date, rep, name, add);
  const err = el('p', 'km-err'); err.setAttribute('role', 'status');
  const list = el('div', 'k-entries');
  host.append(form, err, list, el('p', 'km-hint', '글 모드에서 「날짜」를 고르면 오늘 날짜와 이날까지 남은 날을 키위들이 번갈아 써요. 지나간 날은 며칠째인지 세어 줘요. 이 기기에만 저장돼요.'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const r = days.add({ name: name.value, date: date.value, yearly: every.checked });
    err.textContent = r.error || ''; if (r.error) return;
    name.value = ''; date.value = ''; every.checked = false; paint(); onChange();
  });
  form.addEventListener('input', () => { err.textContent = ''; });
  function paint() {
    list.textContent = ''; add.disabled = days.list.length >= MAX_DAYS;
    for (const d of days.near()) list.append(row(d.name, `${longDay(d.at)}${d.yearly ? ', 매년' : ''}, ${d.left > 0 ? `${d.left}일 남음` : d.left === 0 ? '오늘' : `${1 - d.left}일째`}`, '지우기', `${d.name} 지우기`, () => { days.remove(d.id); paint(); onChange(); }));
    list.hidden = !days.list.length;
  }
  paint();
  return { paint };
}

// 편지지: 발견 카드 자리에 띄운다. onSend({ text, due, sand }) 가 { error } 를 돌려주면 그 자리에서 알려 준다
export function letterCard({ onSend, onClose, now = () => new Date(), draft = '', onDraft = () => {} }) {
  const box = el('form', 'km-letter'); box.setAttribute('aria-label', '나중의 나에게 보내는 편지'); box.autocomplete = 'off';
  const text = el('textarea', 'k-field'); text.rows = 5; text.maxLength = LETTER_MAX; text.placeholder = '잘 지내고 있어?'; text.value = draft; text.setAttribute('aria-label', '편지 내용');
  const left = el('p', 'k-hint km-count');
  const count = () => { left.textContent = `${text.value.length} / ${LETTER_MAX}`; };
  text.addEventListener('input', () => { count(); onDraft(text.value); });
  const opts = el('div', 'k-opts k-opts--2'); opts.setAttribute('role', 'radiogroup'); opts.setAttribute('aria-label', '도착하는 날');
  const picks = WHEN.map((w, i) => { const l = el('label'), r = el('input'); r.type = 'radio'; r.name = 'later'; r.value = w.id; r.checked = i === 0; l.append(r, el('span', '', w.name)); opts.append(l); return r; });
  const date = el('input', 'k-field'); date.type = 'date'; date.min = dateAfter('day', now()); date.setAttribute('aria-label', '도착하는 날을 직접 고르기');
  const pick = id => { date.value = dateAfter(id, now()); };
  opts.addEventListener('change', e => pick(e.target.value));
  date.addEventListener('input', () => { for (const r of picks) r.checked = dateAfter(r.value, now()) === date.value; });
  const sand = el('label', 'k-trow'), sandIn = el('input'); sandIn.type = 'checkbox'; sandIn.checked = true; sand.append(el('span', '', '모래에도 옮겨 쓰기'), sandIn);
  const err = el('p', 'km-err'); err.setAttribute('role', 'alert');
  const line = el('div', 'km-row'), no = el('button', '', '닫기'), go = el('button', 'k-btn--primary', '바다에 띄우기'); no.type = 'button'; go.type = 'submit'; line.append(no, go);
  no.addEventListener('click', onClose);
  box.append(el('b', 'km-letter-title', '나중의 나에게'), text, left, opts, date, sand, err, line);
  box.addEventListener('submit', e => { e.preventDefault(); const r = onSend({ text: text.value, due: date.value, sand: sandIn.checked }); err.textContent = r?.error || ''; if (r?.error) (text.value.trim() ? date : text).focus(); });
  box.addEventListener('input', () => { err.textContent = ''; });   // 글이든 날짜든 고치면 안내를 거둔다
  pick(WHEN[0].id); count();
  return box;
}

// 모래 엽서: 찍은 엽서를 미리 보고 한마디를 적어 보낸다. paint(캔버스, 한마디) 가 그리고, onSend 가 돌려준 말은 그 자리에 보인다
export function postcardForm({ paint, share, onSend, onClose }) {
  const box = el('form', 'km-letter km-postcard'); box.setAttribute('aria-label', '모래 엽서'); box.autocomplete = 'off';
  const pic = el('canvas'); pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', '모래에 쓴 글을 찍은 엽서');
  const note = el('input', 'k-field'); note.type = 'text'; note.maxLength = NOTE_MAX; note.placeholder = '한마디 적기 (비워 두어도 돼요)'; note.setAttribute('aria-label', '엽서에 적을 한마디');
  const err = el('p', 'km-err'); err.setAttribute('role', 'alert');
  const line = el('div', 'km-row'), no = el('button', '', '닫기'), go = el('button', 'k-btn--primary', share ? '보내기' : '내려받기'); no.type = 'button'; go.type = 'submit'; line.append(no, go);
  let wait = 0; note.addEventListener('input', () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => paint(pic, note.value)); });
  no.addEventListener('click', onClose);
  box.append(el('b', 'km-letter-title', '모래 엽서'), pic, note, err, line);
  box.addEventListener('submit', async e => {
    e.preventDefault(); if (go.disabled) return;
    go.disabled = true; err.textContent = '';
    try { err.textContent = (await onSend(pic, note.value)) || ''; } catch (x) { err.textContent = '보내지 못했어요. 다시 눌러 주세요'; }
    go.disabled = false;
  });
  paint(pic, '');
  return box;
}

// 따라 그리기의 밑그림 고르기. 다 그린 그림만 색이 있고, 나머지는 선으로 보인다
export function tracePicker({ list, now, done, onPick, onClose }) {
  const box = el('div', 'km-letter km-trace'), grid = el('div', 'k-grid'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', '밑그림');
  for (const p of list) {
    const b = el('button', p.id === now ? 'on' : ''), full = done.includes(p.id); b.type = 'button';
    b.setAttribute('aria-pressed', String(p.id === now)); b.setAttribute('aria-label', full ? `${p.t}, 다 그렸어요` : p.t); b.title = p.t;
    if (full) { const im = el('img'); im.src = `assets/trace-${p.id}.webp?v=v30.57.0-154e1b3`; im.alt = ''; b.append(im); }
    else { const i = el('i', 'line'), u = `url("assets/trace-${p.id}-line.webp")`; i.style.webkitMaskImage = u; i.style.maskImage = u; b.append(i); }
    b.addEventListener('click', () => onPick(p.id)); grid.append(b);
  }
  const line = el('div', 'km-row'), no = el('button', '', '닫기'), free = el('button', '', '밑그림 없이'); no.type = 'button'; free.type = 'button'; line.append(no, free);
  no.addEventListener('click', onClose); free.addEventListener('click', () => onPick(null));
  box.append(el('b', 'km-letter-title', '밑그림'), el('p', 'k-hint', '고른 그림이 모래에 옅게 깔려요. 선을 따라 그으면 키위들이 발자국으로 걷고, 다 그리면 색이 들어와요.'), grid, el('p', 'k-hint km-count', `${done.length} / ${list.length}장 그렸어요`), line);
  return box;
}

// 바구니 › 편지 › 나중의 나에게: 아직 바다에 있는 편지 (내용은 도착할 때까지 보여 주지 않는다)
export function mountLaterPanel(host, later, { onWrite, onRemove = () => {} }) {
  host.classList.add('k-later'); host.textContent = '';
  const write = el('button', 'k-btn k-btn--block', '편지 쓰기'); write.type = 'button'; write.addEventListener('click', onWrite);
  const list = el('div', 'k-entries'); host.append(write, list);
  let sure = null;   // 거둬들이기는 되돌릴 수 없어서 한 번 더 묻는다
  function paint() {
    list.textContent = '';
    for (const m of later.waiting()) {
      const w = new Date(m.at), asked = sure === m.id;
      list.append(row(`${dayName(m.due)} 도착`, `${w.getFullYear()}년 ${w.getMonth() + 1}월 ${w.getDate()}일에 띄움, ${m.left ? `${m.left}일 남음` : '곧 물가에 닿아요'}`, asked ? '정말 거둘까요?' : '거두기', `${dayName(m.due)}에 도착할 편지 거두기`, () => {
        if (!asked) { sure = m.id; paint(); return; }
        sure = null; later.remove(m.id); onRemove(m); paint();
      }));
    }
    list.hidden = !later.list.length;
  }
  paint();
  return { paint };
}
