// bodywear.js — 몸에 두르는 옷도 동작하게 (2026-12-11)
//
//  목도리·스웨터·담요 같은 옷 9벌은 키위 몸째 그린 그림(kiwi-<id>.webp)뿐이라, 입으면 동작 80개를 하나도 하지 않았다(kiwi.js stiffSkin).
//  몸째 그림과 맨 키위(kiwi.webp)가 픽셀째 겹쳐서, 다른 곳만 오려 「옷만」 그림을 만들었다(wear-<id>.webp, 2026-12-11 — 새로 그린 것 없음).
//  쉬는 동안은 예전처럼 몸째 그림을 그리고, 동작 중에는 그 프레임 위에 옷만 그림을 얹는다.
//  동작마다 옷을 어떻게 옮길지는 tools/wear-track.py 가 프레임을 재서 정한다 → act-wear.js (손으로 고치지 않는다)
//  x·y·w·h = 쉬는 키위(kiwi.webp 640 픽셀)에서 옷만 그림의 자리 — 오린 상자 그대로
//  part: neck(목에 거는 것) · back(등에 메는 것) · wrap(몸을 감싸는 것) — 재기·되돌아보기용 이름표

import { MORE_BODY } from './wear-more.js?v=v30.57.0-154e1b3';

export const BODYWEAR = {
  scarf: { file: 'wear-scarf.webp?v=v30.57.0-154e1b3', x: 274, y: 165, w: 180, h: 329, part: 'neck' },
  desertscarf: { file: 'wear-desertscarf.webp?v=v30.57.0-154e1b3', x: 248, y: 161, w: 199, h: 353, part: 'neck' },
  necklace: { file: 'wear-necklace.webp?v=v30.57.0-154e1b3', x: 286, y: 220, w: 146, h: 177, part: 'neck' },
  pendant: { file: 'wear-pendant.webp?v=v30.57.0-154e1b3', x: 296, y: 202, w: 130, h: 253, part: 'neck' },
  backpack: { file: 'wear-backpack.webp?v=v30.57.0-154e1b3', x: 117, y: 164, w: 212, h: 258, part: 'back' },
  sweater: { file: 'wear-sweater.webp?v=v30.57.0-154e1b3', x: 126, y: 164, w: 311, h: 312, part: 'wrap' },
  blanket: { file: 'wear-blanket.webp?v=v30.57.0-154e1b3', x: 49, y: 167, w: 406, h: 287, part: 'wrap' },
  vest: { file: 'wear-vest.webp?v=v30.57.0-154e1b3', x: 137, y: 165, w: 307, h: 319, part: 'wrap' },
  cape: { file: 'wear-cape.webp?v=v30.57.0-154e1b3', x: 81, y: 160, w: 355, h: 265, part: 'wrap' },
};
Object.assign(BODYWEAR, MORE_BODY);   // 2026-12-25 새 옷 (wear-more.js). 더하면 python tools/wear-track.py 를 다시 돌린다
