// jump.js — 긴 칸의 「바로 가기」 줄 (2026-12-28 화면 구조 검토)
//  꾸미기 › 키위는 옷 163벌 아래로 화면 열두 배를 내려가야 「내 키위」(이름 바꾸기)가 나왔다. 둘째 제목(h2.k-h)부터 단추 하나씩을 칸 맨 위에 둔다.
//  지금 보이는 제목만 보이고, 제목이 하나뿐이거나 칸이 화면 두 배보다 짧으면 줄 자체를 숨긴다.
const label = h => (h.firstChild?.nodeType === 3 ? h.firstChild.data : h.textContent).replace(/[\d,/×]+.*$/, '').trim();
export function mountJump(pane) {
  const row = document.createElement('div'); row.className = 'k-jump k-chips'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', '바로 가기'); row.hidden = true; 
  const heads = [...pane.querySelectorAll('h2.k-h')]; if (heads[0]) heads[0].before(row); else pane.prepend(row);   // 미리보기 그림이 앞에 있으면 그 아래
  const paint = () => {
    if (pane.hidden || !pane.offsetWidth) return;
    const seen = heads.filter(h => h.offsetWidth > 0 && label(h)), long = pane.scrollHeight > pane.clientHeight * 2;
    row.textContent = ''; row.hidden = !(long && seen.length > 1); if (row.hidden) return;
    for (const h of seen.slice(1)) {   // 첫 묶음은 이미 보인다
  const b = document.createElement('button'); b.type = 'button'; b.textContent = label(h);
      b.addEventListener('click', () => { pane.scrollTo({ top: h.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); h.tabIndex = -1; h.focus({ preventScroll: true }); });
      row.append(b); }
  };
  return paint;
}
