// quiz.js — 글 모드 「초성 맞히기」: 키위들이 첫소리만 모래에 쓰고, 도움말을 보고 낱말을 맞힌다 (2026-12-27)
//
//  맞히면 키위들이 그 낱말을 써 준다. 두 번 틀리면 첫 글자를 알려 주고, 「몰라」라고 적거나 한참 답이 없으면 답을 써 준다(켜 두기만 해도 넘어간다).
//  낱말 = 도움말 한 줄. 더할 때: 두 글자에서 다섯 글자, 도움말만 보고 하나로 정해질 것, 도움말에 답을 적지 않을 것, 겁주거나 놀리는 말은 빼기.
import { CHO } from './hangul.js?v=v30.57.0-154e1b3';
import { Deck } from './content.js?v=v30.57.0-154e1b3';
import { topScore } from './fresh.js?v=v30.57.0-154e1b3';

export const ITEMS = `
나비=꽃을 찾아 팔랑팔랑 날아다녀요
고래=바다에서 숨을 쉴 때 물을 높이 뿜어요
등대=밤바다의 배에게 불빛으로 길을 알려 줘요
소라=껍데기를 귀에 대면 바다 소리가 들려요
파도=모래에 쓴 글을 지우고 가요
조개=모래 속에 숨어서 입을 꼭 다물고 있어요
갈매기=바닷가에서 과자를 노리는 하얀 새예요
불가사리=별처럼 생겼는데 바다에 살아요
거북이=집을 등에 지고 느릿느릿 걸어요
문어=다리가 여덟 개이고 먹물을 뿜어요
해파리=바닷속을 둥둥 떠다니고, 만지면 따가워요
돌고래=물 위로 훌쩍 뛰어오르는 똑똑한 바다 동물이에요
모래성=바닷가에 쌓아 두면 파도가 가져가요
무지개=비가 그친 뒤 하늘에 뜨는 일곱 빛깔이에요
우산=비 오는 날 펴고, 그치면 접어요
장화=물웅덩이도 걱정 없는 신발이에요
소나기=갑자기 쏟아졌다가 금세 그쳐요
번개=천둥보다 먼저 번쩍해요
안개=이른 아침에 앞이 뿌옇게 안 보이게 해요
눈사람=겨울에 만들면 봄이 오기 전에 사라져요
고드름=추운 날 처마 끝에 거꾸로 자라요
함박눈=굵고 탐스럽게 펑펑 내려요
목도리=추운 날 목에 둘러요
장갑=추운 날 두 손에 하나씩 껴요
군고구마=겨울 길가에서 구워 파는 노랗고 달콤한 간식이에요
붕어빵=이름은 물고기인데 속에는 팥이 들었어요
단풍잎=가을이면 빨갛게 물들고, 손바닥처럼 생겼어요
은행나무=가을이면 노란 부채 모양 잎을 떨어뜨려요
도토리=다람쥐가 겨울을 나려고 모아 둬요
다람쥐=볼에 먹이를 가득 넣고 나무를 타요
허수아비=논 한가운데 서서 참새를 쫓아요
코스모스=가을 길가에서 하늘하늘 흔들리는 꽃이에요
해바라기=키가 크고 얼굴이 노란 여름꽃이에요
민들레=하얀 씨앗을 후 불면 멀리 날아가요
선인장=사막에 살고 온몸에 가시가 있어요
개나리=봄에 잎보다 먼저 피는 노란 꽃이에요
벚꽃=봄바람이 불면 분홍 비처럼 흩날려요
대나무=속이 텅 비었는데 곧게 자라요
개구리=어릴 때는 꼬리로 헤엄치고, 크면 폴짝 뛰어요
반딧불이=여름밤에 꽁무니를 반짝이며 날아요
매미=여름 낮에 나무에 붙어 크게 울어요
잠자리=날개가 네 장이고 눈이 아주 큰 가을 곤충이에요
달팽이=비 오는 날 집을 지고 천천히 나와요
펭귄=날지는 못하지만 헤엄을 잘 치는 새예요
부엉이=낮에는 자고, 밤에는 눈을 크게 떠요
고슴도치=놀라면 몸을 말아 밤송이처럼 돼요
토끼=귀가 길고 깡충깡충 뛰어요
기린=목이 길어서 높은 곳의 잎을 먹어요
코끼리=코로 물도 마시고 인사도 해요
고양이=상자만 보면 들어가고 싶어 해요
강아지=반가우면 꼬리를 흔들어요
키위=새 이름도 되고 과일 이름도 돼요
수박=겉은 초록 줄무늬, 속은 빨간 여름 과일이에요
호박=파서 등불을 만들기도 하는 채소예요
옥수수=수염이 있고, 알갱이를 줄지어 뜯어 먹어요
딸기=씨가 겉에 콕콕 박힌 빨간 열매예요
김밥=소풍날 도시락에 동글동글 들어 있어요
떡볶이=빨갛고 매콤하고 쫄깃한 간식이에요
비빔밥=여러 나물에 고추장을 넣고 섞어 먹어요
연필=깎을수록 짧아져요
지우개=틀린 글자를 없애 주고, 쓸수록 작아져요
가위=종이를 자르고, 보를 이겨요
시계=하루에 두 바퀴 도는 바늘이 있어요
거울=내가 웃으면 따라 웃어요
안경=코와 두 귀에 걸쳐요
양말=빨래를 하면 한 짝이 자꾸 사라져요
베개=잘 때 머리를 받쳐 줘요
이불=아침마다 나를 놓아주지 않아요
열쇠=자물쇠와 짝이에요
편지=하고 싶은 말을 적어 봉투에 넣어요
우체통=길가에 서서 봉투를 받아먹어요
달력=열두 장을 넘기면 한 해가 가요
풍선=바람을 넣으면 커지고, 놓치면 날아가요
종이배=접어서 시냇물에 띄워요
자전거=두 바퀴로 달리고, 발로 굴러요
기차=칙칙폭폭 긴 몸으로 달려요
비행기=구름 위를 날아 먼 나라로 가요
사다리=높은 곳에 오를 때 써요. 줄을 그어 뽑기도 해요
그네=놀이터에서 앞뒤로 흔들흔들 타요
미끄럼틀=계단으로 올라가서 앉아서 내려와요
그림자=해가 나면 나를 졸졸 따라다녀요
메아리=산에서 소리치면 똑같이 대답해요
별똥별=밤하늘에서 떨어질 때 소원을 빌어요
보름달=한 달에 한 번 가장 둥글게 떠요
은하수=밤하늘에 강처럼 길게 흐르는 별들이에요
발자국=키위들이 글씨를 쓸 때 모래에 남기는 것이에요
`.trim().split('\n').map(l => { const [w, q] = l.trim().split('='); return { w, q }; });

export const chosung = w => [...w].map(ch => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch; }).join('');
// 「고래?」, 「정답은 고래 ㅋㅋ」, 「고래인가요」처럼 말하듯 적어도 낱말만 남긴다
//  뒤돌아보기 정규식은 쓰지 않는다: iOS 16.4 전 사파리에서는 문법 오류라 이 파일 하나로 게임이 켜지지 않는다 (2026-12-28)
const clean = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '').replace(/^(.+?)[ㄱ-ㅎㅏ-ㅣ]+$/u, '$1').replace(/^(정답|답)은(?=.)/, '');
const ASKS = /^[\s?？]*[?？][\s?？]*$/, GIVE = /^((잘|나|나는|난|저|저는|전|음|아|진짜|하나도)*(몰라|몰랐|모르겠|모르는|모릅).*|모름|패스|정답)$/;
const TAIL = /^(이?에요|이?예요|이?요|입니다|이?다|이?네요?|이?죠|이?지요?|이?야|인가요?|인가봐요?|일까요?|같아요?|같은데요?|맞[지죠]|아니야|아닌가요?|아니에요|인데요?|인[것거]같[아네]요?|인듯해?요?|이?겠[지죠네]요?|이?라고생각해요?)$/;
export const ASK_HOLD = 90, TELL_HOLD = 10;

export class Quiz {
  // streak = 이어서 맞힌 수, best = 가장 길게 (이 기기에만, localStorage 'quizBest')
  constructor({ items = ITEMS, load = () => null, save = () => {} } = {}) { this.deck = new Deck(items); this.load = load; this.save = save; this.best = +load('quizBest') || 0; this.streak = 0; this.cur = null; this.told = null; }
  start() { this.cur = null; this.told = null; this.streak = 0; }
  // 다음에 쓸 글 [글, 캡션, 머무는 초]: 답을 알려 줄 차례면 답, 대답이 없던 문제면 그 답, 아니면 새 문제
  //  shown = 지금 모래의 글. 편지나 시간 메모가 끼어들었던 것이면 묻던 문제를 다시 쓴다
  next(shown) {
    if (this.cur && !this.told && shown && shown !== this.sand()) return this.line();
    if (!this.told && this.cur) { this.told = 'late'; this.streak = 0; }
    if (this.told && this.cur) { const it = this.cur, how = this.told; this.cur = null; this.told = null; return [it.w, this.tale(it, how), TELL_HOLD]; }
    this.cur = this.deck.next(); this.miss = 0; this.wrong = '';
    return this.line();
  }
  tale(it, how) {
    if (how !== 'right') return { main: `답은 「${it.w}」`, sub: it.q };
    return { main: `맞았어요, 「${it.w}」`, sub: this.streak > 1 ? `${this.streak}개를 이어서 맞혔어요${this.best > this.streak ? `. 가장 길게는 ${this.best}개` : ''}` : '키위들이 답을 써 줄게요' };
  }
  // 모래에 쓴 문제. 두 번 틀린 뒤에는 첫 글자를 알려 준다
  sand() { const w = this.cur.w, c = chosung(w); return this.miss >= 2 ? [...w][0] + [...c].slice(1).join('') : c; }
  line() { return [this.sand(), { main: this.cur.q, sub: this.miss >= 2 ? '첫 글자를 알려 줄게요. 「몰라」라고 적으면 답을 써 줘요' : '아래 칸에 답을 적어 주세요. 「몰라」도 괜찮아요' }, ASK_HOLD]; }
  hint() { return this.cur && !this.told ? `${this.sand()} 무엇일까요?` : '아무 말이나 적으면 다음 문제'; }
  // 적은 답. { right } 맞음 · { give } 답 보기 · { next } 문제가 없던 때 · { error, again } 틀림 (again 이면 문제를 고쳐 쓴다)
  play(text) {
    if (!this.cur) return { next: true };
    const t = ASKS.test(text) ? '?' : clean(text), { w } = this.cur;
    if (!t) return { error: '답을 한글로 적어 주세요' };
    if (t === w || (t.startsWith(w) && TAIL.test(t.slice(w.length)))) {
      this.told = 'right'; this.streak++;
      if (this.streak > this.best) { this.best = topScore(this.load, 'quizBest', this.streak); this.save('quizBest', String(this.best)); }
      return { right: true };
    }
    if (t === '?' || GIVE.test(t)) { this.told = 'give'; this.streak = 0; return { give: true }; }
    const same = t === this.wrong; this.wrong = t;   // 보내기를 두 번 눌러 같은 답이 또 온 것은 한 번 틀린 것으로 센다
    if (!same) this.miss++;
    return { error: chosung(t) === chosung(w) ? '초성은 맞아요. 낱말이나 맞춤법을 다시 볼까요?' : `${chosung(w)}, ${[...w].length}글자 낱말이에요`, again: !same && this.miss === 2 };
  }
}
