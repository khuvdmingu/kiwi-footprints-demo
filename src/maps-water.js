// 2026-10-23 water plates, integrated without replacing the existing stock places.
// IDs are persistent save keys. Keep the stock hydrangea/bamboo/lavender IDs intact.
export const WATER_PLACES = [
  { id: 'hydrangea-cove', ko: '수국 꽃해변', en: 'the hydrangea cove', plate: 'hydrangea-water',
    step: 'sand', like: 'cherry', isleLike: 'hydrangea', at: [0.92, 0.55], ink: ['#e9d9b8', '#889fc2'],
    note: '수국 연못과는 다른 밝은 모래 해변. 옥빛 파도가 밀려와요.' },
  { id: 'hot-spring', ko: '화산 온천', en: 'the volcanic hot spring', plate: 'hot-spring-water',
    step: 'zengravel', like: 'zen', isleLike: 'basalt', at: [0.77, 0.08], ink: ['#c8c2ab', '#77986b'], moss: true,
    note: '화산 바위 아래 맑은 온천. 물가의 돌들이 따뜻해요.' },
  { id: 'hangang', ko: '한강 버드나무 둔치', en: 'the willow riverbank', plate: 'hangang-water',
    step: 'sand', like: 'nz', isleLike: 'ginkgo', at: [0.55, 0.43], ink: ['#eadab7', '#739a68'],
    note: '버드나무 그늘 아래 넓은 둔치. 강물이 천천히 밀려와요.' },
  { id: 'bamboo-bay', ko: '대나무 작은 만', en: 'the bamboo bay', plate: 'bamboo-water',
    step: 'sand', like: 'nz', isleLike: 'bamboo', at: [0.78, 0.75], ink: ['#e5d7ac', '#739866'],
    note: '대숲 개울 너머의 작은 만. 잎 그늘 아래 넓은 모래와 옥빛 물.' },
  { id: 'lavender-sandbar', ko: '라벤더 모래톱', en: 'the lavender sandbar', plate: 'lavender-water',
    step: 'sand', like: 'cherry', isleLike: 'lavender', at: [0.23, 0.69], ink: ['#ecdbbc', '#a496c5'],
    note: '라벤더 언덕을 내려오면 만나는 밝은 모래톱. 꽃 아래 바다가 반짝여요.' },
  // v30.28 굽은 물가 2곳 (2026-11-22 사용자: "물이 일자거나 비스듬한 경우가 많은데 해안선이 볼록하거나 오목한 버전도")
  //  curve: 물가선이 크게 굽어 있다 — 판 읽기에서 「중앙값에서 10% 넘게 벗어난 칸 메우기」를 하지 않는다 (plate.js)
  //  shoreFrom: 물가선을 찾기 시작하는 높이 — 모래곶은 양옆 물이 화면 40% 까지 올라온다
  { id: 'shell-cove', ko: '초승달 조개 만', en: 'the crescent shell cove', plate: 'shellcove-water',
    step: 'sand', like: 'beach', isleLike: 'pinksand', at: [0.19, 0.5], ink: ['#f1e3c4', '#7f9f6a'], curve: true, shoreFrom: 0.42,
    note: '바다가 모래 쪽으로 둥글게 파고든 작은 만. 양 끝 갯바위가 초승달 뿔 같아요.' },
  { id: 'sand-point', ko: '둥근 모래곶', en: 'the round sand point', plate: 'sandpoint-water',
    step: 'sand', like: 'beach', isleLike: 'lagoon', at: [0.94, 0.94], ink: ['#ecd39a', '#7fa35a'], curve: true, shoreFrom: 0.3,
    note: '모래가 바다 쪽으로 둥글게 튀어나온 곶. 끝에는 작은 물웅덩이 바위가 있어요.' },
  // 2026-11-29 새 물가 3곳 (사용자: "코덱스랑 힉스필드로 새로운 맵을 추가" → 고른 네 곳 중 산호초 석호는 기존 「산호 석호」와 겹쳐 뺌)
  //  그림·문장·도구: stock/new-places-2026-11-29/ (Codex 내장 image_gen, 크레딧 0)
  { id: 'lighthouse-point', ko: '등대 바위 곶', en: 'the lighthouse point', plate: 'lighthouse-water',
    step: 'sand', like: 'beach', isleLike: 'pinecove', at: [0.81, 0.49], ink: ['#efd39a', '#8a9a6a'],
    note: '빨간 지붕 등대 아래 작은 모래 만. 오른쪽 갯바위 줄에 파도가 부서져요.' },
  { id: 'glow-bay', ko: '야광 해변', en: 'the glowing tide beach', plate: 'glowbay-water', seaGlow: true,
    step: 'sand', like: 'beach', isleLike: 'lagoon', at: [0.48, 0.17], ink: ['#f2e6cc', '#5f9a64'],
    note: '낮엔 조용한 열대 해변. 밤이 되면 밀려오는 파도와 발자국이 푸르게 빛나요.' },
  { id: 'winter-shore', ko: '눈 내린 바닷가', en: 'the snowy seashore', plate: 'winter-water',
    step: 'snowwalk', like: 'snow', isleLike: 'glacier', at: [0.26, 0.05], ink: ['#eee6d8', '#6f8f86'],
    note: '눈 덮인 솔숲 아래 차가운 바다. 물가에 얇은 얼음 조각이 떠다녀요.' },
];
export const WATER_IDS = new Set(WATER_PLACES.map(p => p.id));
// Continue after the 24 stock goals (55,000–239,000, v30.2 낮춤); keep water goals after them.
export const WATER_STEPS0 = 250000, WATER_STEP = 10000;
