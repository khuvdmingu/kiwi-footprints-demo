// fresh.js — 다른 창이 저장한 것을 지우지 않기 (2026-12-27)
//
//  같은 기기에서 게임을 두 곳에 열어 두면(홈 화면 앱과 브라우저 탭) 저장하는 곳은 하나인데, 창마다 켤 때 읽은 목록을 통째로
//  다시 저장해서 나중에 저장한 쪽이 다른 쪽이 더한 편지를 지웠다. 목록을 고치기 전에 sync 를 부르면, 저장된 글이
//  내가 마지막으로 본 것과 다를 때만 다시 읽는다. 저장한 뒤에는 mark 를 부른다.
export function fresh(load, key, read) {
  let seen = load(key);
  return {
    sync() {
      const now = load(key); if (now == null || now === seen) return;
      seen = now; let s; try { s = JSON.parse(now); } catch (e) { return; }
      if (s && typeof s === 'object') read(s);
    },
    mark() { seen = load(key); },
  };
}
// 켤 때 한 번 읽고(없거나 깨졌으면 빈 것으로), 그 뒤로는 위의 sync, mark 로 지킨다
export function keep(load, key, read) {
  let s = null; try { s = JSON.parse(load(key) || '{}'); } catch (e) { /* 깨진 기록은 빈 것으로 */ }
  read(s && typeof s === 'object' ? s : {});
  return fresh(load, key, read);
}
// 저장된 목록에서 모양이 깨진 줄(null, 숫자)만 뺀다. 목록이 아니면 빈 목록 (2026-12-28)
export const rows = v => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
export const list = v => (Array.isArray(v) ? v : []);
// 숫자 하나짜리 기록(가장 길게 이은 수 따위): 다른 창이 더 큰 값을 남겼으면 그 값을 지킨다
export const topScore = (load, key, mine) => Math.max(mine, +load(key) || 0);
