// 창은 장면과 함께 쓰는 비모달이다. 모달 카드만 Tab을 가두고, 닫을 때만 초점을 돌린다.
const openers = new WeakMap();
const visible = el => !!el?.isConnected && !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
export function rememberOpener(panel, fallback) {
  const current = document.activeElement;
  openers.set(panel, current && current !== document.body && !panel.contains(current) ? current : fallback);
}
export function returnFocus(panel, fallback) {
  const hadFocus = panel.contains(document.activeElement) || document.activeElement === document.body;
  if (!hadFocus) return;
  queueMicrotask(() => {
    if (document.activeElement !== document.body && !panel.contains(document.activeElement)) return;
    const opener = openers.get(panel); (visible(opener) ? opener : visible(fallback) ? fallback : null)?.focus();
  });
}
export function wireTabs(panel, key, { load, save, first } = {}) {
  const tabs = [...panel.querySelectorAll(':scope > [role="tablist"] [role="tab"], :scope > .bagHead > [role="tablist"] [role="tab"], :scope > .k-win-head > [role="tablist"] [role="tab"]')];
  const panes = [...panel.querySelectorAll(':scope > .pane')];
  for (const tab of tabs) {
    const pane = panes.find(p => p.dataset.pane === tab.dataset.tab); if (!pane) continue;
    tab.id ||= `${panel.id}-tab-${tab.dataset.tab}`; pane.id ||= `${panel.id}-pane-${tab.dataset.tab}`;
    tab.setAttribute('aria-controls', pane.id); pane.setAttribute('aria-labelledby', tab.id);
  }
  // 탭마다 내용 길이가 달라 창이 한 번에 늘고 줄었다 → 높이가 이어지게 (2026-12-28). 움직임 줄이기에서는 바로 바뀐다
  const glide = from => { const to = panel.getBoundingClientRect().height; if (!panel.animate || from < 1 || Math.abs(to - from) < 8 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; panel.animate([{ height: from + 'px', overflow: 'hidden' }, { height: to + 'px', overflow: 'hidden' }], { duration: 220, easing: 'cubic-bezier(.2, .7, .3, 1)' }); };
  const show = name => {
    const from = panel.hidden ? 0 : panel.getBoundingClientRect?.().height || 0;
    if (!tabs.some(t => t.dataset.tab === name)) name = first || tabs[0].dataset.tab;
    for (const t of tabs) { const on = t.dataset.tab === name; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }
    for (const p of panes) { p.hidden = p.dataset.pane !== name; p.scrollTop = 0; }
    panel.scrollTop = 0; if (from) glide(from); save?.('tab.' + key, name);
  };
  for (const t of tabs) t.addEventListener('click', () => show(t.dataset.tab));
  panel.querySelector(':scope > [role="tablist"], :scope > .bagHead > [role="tablist"], :scope > .k-win-head > [role="tablist"]').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const next = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs.at(-1) : tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    show(next.dataset.tab); next.focus(); e.preventDefault();
  });
  show(load?.('tab.' + key) || first || tabs[0].dataset.tab);
  return show;
}
// Tab 이 닿는 것. summary(접는 줄)가 빠져 있으면 그것이 마지막 자리일 때 그 앞에서 처음으로 돌려 버려 닿을 수 없다 (해도의 「목록」, 2026-12-28)
export const FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex="0"]';
export function installDialogKeyboard(dialogs) {
  document.addEventListener('keydown', e => {
    if (document.querySelector('#photoViewer[open]')) return; // 네이티브 dialog의 조작을 보존한다.
    const active = dialogs.find(d => !d.panel.hidden && visible(d.panel));
    if (!active) return;
    if (e.key === 'Escape' && e.target?.dataset?.esc === 'own') return;   // 이름을 고치던 칸: Esc 는 창을 닫지 않고 고치기만 그만둔다
    if (e.key === 'Escape') { active.close(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key !== 'Tab' || active.panel.getAttribute('aria-modal') !== 'true') return;
    const list = [...active.panel.querySelectorAll(FOCUSABLE)].filter(visible);
    const first = list[0], last = list.at(-1); if (!first) return;
    const outside = !active.panel.contains(document.activeElement) || document.activeElement.tabIndex < 0;   // 카드 자체에 초점이 있을 때도 끝에서 돈다
    if (e.shiftKey && (document.activeElement === first || outside)) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && (document.activeElement === last || outside)) { first.focus(); e.preventDefault(); }
  }, true);
}
