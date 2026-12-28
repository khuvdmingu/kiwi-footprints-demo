// chain.js — 글 모드 「끝말잇기」: 내가 낱말을 적으면 키위들이 이어서 답한다 (2026-12-27)
//
//  모래에는 내 낱말과 키위 낱말을 두 줄로 함께 쓴다(한 차례에 파도 한 번). 키위가 못 이으면 내가 이긴다.
//  내 낱말이 진짜 있는 말인지는 따지지 않는다: 사전을 싣지 않았고, 틀렸다고 막는 쪽이 더 답답하다. 화면에도 그렇게 적는다.
//  두음법칙: 「리」로 끝나면 「이」로, 「녀」로 끝나면 「여」로 시작해도 된다 (heads).
//  키위 낱말(NOUNS)은 손으로 고른 쉬운 이름씨. 더할 때는 두 글자에서 네 글자, 사람을 놀리거나 무서운 말은 빼고, 중복 없이.
import { topScore } from './fresh.js?v=v30.54.0-144554e';

export const NOUNS = `
가게 가구 가을 가지 가방 가위 가랑비 각도 간식 간판 갈매기 갈대 감자 감귤 강아지 강물 강가 개구리 개나리 개미 거리 거미 거북이 거울 거품 건물 건포도 걸음 검정 겨울 결심 경치 계단 계절 고구마 고래 고사리 고양이 고요 고리 곡식 곰돌이 공기 공원 공책 과일 과자 관람차 교실 교문 구두 구름 구슬 국수 국화 군밤 굴뚝 귀마개 귤 그네 그릇 그림 그림자 극장 글씨 금요일 금붕어 기차 기린 기타 기와집 길잡이 김밥 김치 깃발 깃털 까치 깨 꼬리 꽃잎 꽃병 꿀벌 꿈나라
나그네 나무 나비 나들이 나팔꽃 낙엽 낙타 난로 날개 날씨 남쪽 낮잠 냄비 냇가 너구리 너울 넝쿨 노랑 노래 노을 녹차 논두렁 놀이터 농장 누나 누룽지 눈사람 눈꽃 눈썹 느티나무 능선 다락방 다람쥐 다리 다리미 다시마 단추 단풍 달걀 달력 달빛 달팽이 담요 당근 대나무 대문 대추 댓잎 더위 덤불 도깨비 도라지 도로 도서관 도시락 도토리 독수리 돌고래 돌담 돌다리 동굴 동네 동백꽃 동화 돛단배 두루미 두부 둥지 뒤뜰 드럼 들판 들꽃 등대 등산 등불 디딤돌 딸기 땅콩 떡국 뚜껑 뜨개질
라디오 라면 라일락 램프 레몬 로봇 리본 리코더 마당 마루 마을 마음 마늘 만두 만화 말뚝 맛집 망고 망원경 매미 매화 머리 머리띠 먼지 메아리 메뚜기 메모 며칠 멸치 명절 모과 모기 모닥불 모래 모래성 모자 목도리 목소리 목련 몽돌 무지개 무릎 무대 문어 문제 문고리 물감 물개 물결 물고기 물병 물방울 미나리 미소 미역 미역국 민들레 밀물 밀가루
바구니 바깥 바늘 바다 바닥 바둑 바람 바람개비 바위 바지 박물관 박수 반지 반딧불 발가락 발자국 발바닥 밤송이 밤하늘 밥상 방울 방학 방패연 배낭 배추 백합 버드나무 버섯 버스 번개 벌집 벚꽃 베개 벤치 벽돌 벽시계 별빛 별자리 병아리 보름달 보리 보물 보자기 복숭아 볶음밥 봄비 봄나물 봉투 부엌 부채 부리 북극 북소리 분수 불꽃 붓꽃 비누 비둘기 비밀 비행기 빗방울 빙수 빨래 빵집
사과 사다리 사슴 사진 사탕 산길 산들바람 산책 살구 삼촌 상자 상추 새벽 새싹 색종이 샘물 생각 생일 서랍 서리 석류 선물 선인장 설탕 섬마을 성냥 세모 세수 소금 소나기 소나무 소라 소리 소풍 손님 손수건 솜사탕 송편 수박 수레 수건 수영 수평선 숟가락 술래 숨바꼭질 숲길 스웨터 스케치북 시계 시금치 시냇물 시루떡 시장 식물 식탁 신발 신문 실타래 실내화 썰매 쌍안경 쑥떡 씨앗
아기 아궁이 아몬드 아이 아침 악기 안개 안경 앞치마 야구 야자수 약속 양말 양파 어깨 어부 어린이 얼굴 얼음 엄마 여름 여우 여우비 여행 역사 연꽃 연필 연못 열매 열쇠 염소 엽서 영화 옆집 예감 오디 오리 오솔길 오이 오후 옥수수 온도 온실 올챙이 옷장 완두콩 왕관 외투 요리 요정 욕조 용기 우물 우비 우산 우유 우표 운동장 울타리 웃음 원두막 위로 유리 유리병 유자차 윤슬 은하수 은행잎 음악 응원 의자 이불 이끼 이름 이슬 이야기 이웃 인사 인형 일기 일요일 입김 잉어
자갈 자두 자명종 자전거 작약 잔디 잠자리 잠꼬대 장갑 장독 장미 장화 재채기 저녁 저울 전등 전화 절벽 점심 접시 정거장 정원 제비 제비꽃 조개 조약돌 종이 종이배 종소리 주머니 주전자 주말 줄넘기 줄무늬 중심 쥐포 지갑 지게 지구 지도 지붕 지우개 지팡이 직선 진달래 진주 집게 집배원 징검다리 짝꿍 찐빵 차례 찻잔 참새 참외 창고 창문 채소 책갈피 책상 처마 천둥 철새 첫눈 청소 체조 초가집 초롱 초대 촛불 추석 추억 축제 춤 층계 치마 치즈 친구 칠판 침대 칫솔
카드 카메라 칼국수 캥거루 커튼 커피 컵 코끼리 코스모스 콩나물 콩국수 쿠키 크레용 크림 키위 키다리 타조 타일 탁자 탈춤 탐험 태양 택배 탱자 터널 털실 털모자 테이프 텃밭 텐트 토끼 토마토 토요일 톱니 통나무 통통배 튤립 트럭 튀김 티셔츠 파도 파랑 파랑새 파리 파인애플 판다 팔찌 팥죽 팝콘 퍼즐 펭귄 편지 평화 포도 포옹 폭포 표범 표지판 푸른색 풀밭 풀잎 품 풍선 풍경 풍차 프라이팬 피리 피아노 피자 필통
하늘 하늬바람 하모니카 하품 학교 학용품 한복 한숨 할머니 함박눈 합창 항구 항아리 해녀 해바라기 해변 해파리 햇살 햇빛 행복 향기 허수아비 헛간 헤엄 현관 형제 호두 호랑이 호박 호수 호미 혼잣말 홍시 화분 화요일 황소 회오리 효도 후추 훈장 휘파람 휴일 휴지 흔들의자 흙길 희망 흰색 내일 내복 잎사귀 늘보 게시판 게임 게걸음 품앗이 심장 심부름 심술 슬기 슬리퍼 네모 네잎클로버 빛줄기 빛깔 탕수육 뚝배기 임금 임금님 낭만 낭떠러지 질문 질경이 닥나무 투수 투표 끼니 갑옷 갑판 밭고랑 귤나무 귤껍질 쪽지 쪽배 쪽빛 근육 뜰채 면도기 면장갑 봇짐 본보기 본부 둑길 촌장 속담 속삭임 깨소금 깨강정 못자리 못난이 쇠고리 쇠똥구리 막대기 막내 붕어빵 붕대 억새 솔방울 솔잎 춤사위 널뛰기 널빤지 넉가래 플루트 플라스틱 찌개 죽순 콘서트 즐거움 옹달샘 옹기 범고래 팬지 팬케이크 변신 변두리 이발소 소꿉놀이 기지개 개울 나침반 반달 달맞이꽃 꽃다발 발걸음 지느러미 미끄럼틀 틀니 니트 트리 용마루 상어 어항 우체국 국자 자석 석양 양탄자 장난감 장독대 장승 승강기 물레방아 아지랑이 이름표 힘
`.trim().split(/\s+/).filter(w => [...w].length >= 2);

const BASE = 0xac00;
const parts = ch => { const c = ch.charCodeAt(0) - BASE; return c >= 0 && c < 11172 ? [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28] : null; };
const join = (a, b, c) => String.fromCharCode(BASE + a * 588 + b * 28 + c);
const ㄴ = 2, ㄹ = 5, ㅇ = 11, 야여요유예이 = new Set([2, 6, 7, 12, 17, 20]);

// 이 글자로 끝났을 때 이어 갈 수 있는 첫 글자들 (두음법칙): 리 → 리, 이 · 라 → 라, 나 · 녀 → 녀, 여
export function heads(ch) {
  const p = parts(ch); if (!p) return [ch];
  const [a, b, c] = p, out = [ch];
  if (a === ㄹ) out.push(join(야여요유예이.has(b) ? ㅇ : ㄴ, b, c));
  else if (a === ㄴ && 야여요유예이.has(b)) out.push(join(ㅇ, b, c));
  return out;
}
const last = w => [...w].pop();
export const WORD_MAX = 8;
export const cleanWord = t => String(t || '').normalize('NFC').replace(/[\s.,!?~]+/g, '');
export const isHangulWord = w => /^[가-힣]{2,}$/.test(w) && [...w].length <= WORD_MAX;

export class Chain {
  // best = 가장 길게 이은 횟수. load, save 를 주면 이 기기에 남긴다 (localStorage 'chainBest')
  constructor({ words = NOUNS, rnd = Math.random, load = () => null, save = () => {} } = {}) { this.words = [...new Set(words)]; this.rnd = rnd; this.load = load; this.save = save; this.best = +load('chainBest') || 0; this.start(); }
  // 새 판: 다음 낱말이 넉넉한 말로 시작한다
  start() {
    this.used = new Set(); this.turns = 0; this.over = '';
    const easy = this.words.filter(w => this.nexts(last(w)).length >= 4);
    this.word = this.pick(easy.length ? easy : this.words); this.used.add(this.word);
    this.text = this.word;
    return this.word;
  }
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  nexts(ch) { const h = heads(ch); return this.words.filter(w => !this.used.has(w) && h.includes(w[0])); }
  // 다음 사람이 써야 할 첫 글자 「리」 또는 「리」나 「이」
  need() { return heads(last(this.word)); }
  hint() { const h = this.need(); return `「${h.join(`」${final(h[0]) ? '이나' : '나'} 「`)}」${ro(h[h.length - 1])}`; }   // 「력」이나 「역」으로
  // 내 차례. { error } 또는 { mine, kiwi } (키위가 못 이으면 kiwi 는 null, 판이 끝난다)
  play(text) {
    const w = cleanWord(text);
    if (!isHangulWord(w)) return { error: [...w].length > WORD_MAX ? `${WORD_MAX}글자까지 쓸 수 있어요` : '한글 두 글자 이상인 낱말로 적어 주세요' };
    const h = this.need(), fresh = !!this.over;   // 판이 끝난 뒤에는 아무 낱말로나 새 판을 연다
    if (fresh) { this.used = new Set(); this.turns = 0; this.over = ''; }
    else if (!h.includes(w[0])) return { error: `${this.hint()} 시작하는 낱말을 적어 주세요` };
    if (this.used.has(w)) return { error: '이 판에서 이미 나온 낱말이에요' };
    this.used.add(w); this.word = w; this.turns++;
    if (this.turns > this.best) { this.best = topScore(this.load, 'chainBest', this.turns); this.save('chainBest', String(this.best)); }
    // 이어 갈 말이 하나도 없는 낱말보다는 이을 수 있는 낱말을 먼저 고른다: 키위는 이기려고 하지 않는다
    const list = this.nexts(last(w)), kind = list.filter(x => this.nexts(last(x)).some(y => y !== x));
    const k = list.length ? this.pick(kind.length ? kind : list) : null;
    if (!k) { this.over = 'win'; this.text = `${w}/내가 이겼다!`; return { mine: w, kiwi: null, turns: this.turns }; }
    this.used.add(k); this.word = k; this.text = `${w}/${k}`;
    return { mine: w, kiwi: k, turns: this.turns };
  }
  // 모래에 쓸 글과 캡션 (다른 글이 끼어들었다 돌아올 때도 지금 판을 그대로 보여 준다)
  line() {
    if (this.over) return [this.text, { main: '키위들이 다음 낱말을 못 찾았어요', sub: `${this.turns}번 이었어요. 아무 낱말이나 적으면 새 판이에요` }];
    return [this.text, { main: `${this.hint()} 시작하는 낱말은?`, sub: this.turns ? `지금까지 ${this.turns}번 이었어요${this.best > this.turns ? `. 가장 길게는 ${this.best}번` : ''}` : '아래 칸에 적으면 키위들이 이어서 답해요' }];
  }
}
// 「가」로, 「강」으로, 「길」로
const final = ch => parts(last(ch))?.[2] || 0;
export function ro(ch) { const p = parts(last(ch)); return !p || p[2] === 0 || p[2] === 8 ? '로' : '으로'; }
