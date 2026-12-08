import type { AiSample, MissionDef } from '../../core/types';

/**
 * AI 연구소 미션.
 * - 과일 분류 AI: 학생이 붙인 이름표로 최근접 이웃 AI 가 실제로 학습한다 (기기 안 계산, 'ai-real').
 *   과일은 그림 대신 특징 값(색·크기·길쭉함)으로 나타낸다.
 * - AI 오답 찾기: AI 챗봇의 답은 지어낸 대화다 ('rule-sim').
 */

// ───────── 과일 특징 데이터 ─────────
// 특징 순서: 빨강, 노랑, 초록, 보라, 크기, 길쭉함 (0~1)
const FEATURES = ['빨간색', '노란색', '초록색', '보라색', '크기', '길쭉함'];

const COLOR = {
  red: '#d9423a',
  yellow: '#f2c94c',
  green: '#8cc63f',
  purple: '#7d4aa8',
  greenGrape: '#b5d96a',
};

type Kind = 'redApple' | 'greenApple' | 'banana' | 'grape' | 'greenGrape';
const BASE: Record<Kind, { name: string; label: string; look: AiSample['look']; f: number[] }> = {
  redApple: { name: '빨간 사과', label: 'apple', look: { shape: 'round', color: COLOR.red }, f: [1, 0, 0, 0, 0.6, 0.1] },
  greenApple: { name: '초록 사과', label: 'apple', look: { shape: 'round', color: COLOR.green }, f: [0, 0, 1, 0, 0.6, 0.1] },
  banana: { name: '바나나', label: 'banana', look: { shape: 'long', color: COLOR.yellow }, f: [0, 1, 0, 0, 0.6, 1] },
  grape: { name: '보라 포도', label: 'grape', look: { shape: 'bunch', color: COLOR.purple }, f: [0, 0, 0, 1, 0.15, 0.25] },
  greenGrape: { name: '청포도', label: 'grape', look: { shape: 'bunch', color: COLOR.greenGrape }, f: [0, 0, 1, 0, 0.15, 0.25] },
};

/** 예시 하나. size 로 크기를 조금씩 다르게 해 같은 과일도 똑같지 않게 한다 */
function fruit(id: string, kind: Kind, size = 0, name?: string): AiSample {
  const b = BASE[kind];
  const f = [...b.f];
  f[4] = Math.round((f[4] + size) * 100) / 100;
  return { id, name: name ?? b.name, look: b.look, f, label: b.label };
}

const FRUIT_LABELS = [
  { id: 'apple', name: '사과' },
  { id: 'banana', name: '바나나' },
  { id: 'grape', name: '포도' },
];

export const AI_LAB_MISSIONS: MissionDef[] = [
  {
    id: 'ai-lab.fruit-sorter',
    buildingId: 'ai-lab',
    grades: [4, 5, 6],
    title: 'AI 가르치기: 과일 분류 로봇',
    summary: '과일 예시에 이름표를 붙여 AI를 학습시키고, 데이터가 한쪽으로 치우치면 AI가 어떻게 틀리는지 실험해요.',
    aiKind: 'ai-real',
    minutes: 10,
    goals: [
      'AI가 이름표 붙은 예시(데이터)로 배운다는 것을 알아요.',
      '내가 만든 데이터로 AI를 직접 학습시키고 시험해요.',
      '데이터가 한쪽으로 치우치면(편향) AI가 틀린다는 것을 알고 고쳐요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: 'AI는 예시로 배워요',
        body: [
          '과일 가게에서 과일을 골라 담는 분류 로봇을 만들려고 해요.',
          '“사과는 빨갛고 둥글다”처럼 규칙을 하나하나 적어 주는 대신, 이름표 붙은 예시를 많이 보여 주고 AI가 스스로 배우게 할 거예요. 이런 예시 묶음을 ‘데이터’라고 해요.',
          '이번 AI는 새 과일을 보면 지금까지 배운 예시 중에서 가장 닮은 것을 찾아, 그 예시의 이름표를 따라 말해요.',
        ],
      },
      {
        kind: 'choice',
        title: 'AI는 무엇을 볼까요?',
        question: '이 AI는 과일을 볼 때 색·크기·길쭉함을 숫자로 바꿔서 봐요. 그렇다면 AI가 구별하기 가장 어려운 두 과일은 무엇일까요?',
        options: [
          { text: '빨간 사과와 바나나', feedback: '사과는 둥글고 바나나는 길쭉해요. 색도 달라서 AI가 쉽게 구별해요.' },
          { text: '빨간 사과와 빨갛고 둥근 토마토', correct: true },
          { text: '보라 포도와 바나나', feedback: '색도, 크기도, 길쭉함도 모두 달라요. 구별하기 쉬운 짝이에요.' },
        ],
        explain:
          '맞아요! 색·크기·모양이 거의 같으면 AI 눈에는 숫자가 비슷해서 헷갈려요. AI는 우리가 정해 준 특징만 보기 때문이에요.',
      },
      {
        kind: 'train-ai',
        title: '1. 학습 데이터 만들기',
        question: '과일 9개를 알맞은 바구니에 넣어 학습 데이터를 만들고, “AI 학습시키기”를 눌러 시험해 봐요.',
        labels: FRUIT_LABELS,
        features: FEATURES,
        given: [],
        pool: [
          fruit('p1', 'banana', 0.05),
          fruit('p2', 'redApple', 0),
          fruit('p3', 'grape', 0),
          fruit('p4', 'redApple', 0.1, '큰 빨간 사과'),
          fruit('p5', 'banana', -0.1, '작은 바나나'),
          fruit('p6', 'grape', 0.05, '큰 보라 포도'),
          fruit('p7', 'redApple', -0.1, '작은 빨간 사과'),
          fruit('p8', 'grape', -0.05, '작은 보라 포도'),
          fruit('p9', 'banana', 0.1, '큰 바나나'),
        ],
        minSorted: 9,
        test: [fruit('t1', 'banana', 0.02), fruit('t2', 'grape', 0.08), fruit('t3', 'redApple', 0.05)],
        hint: '바구니 안의 예시를 눌러서 빼고, 알맞은 이름표로 다시 붙여 봐요. 이름표가 잘못 붙은 예시를 닮은 과일은 AI도 틀려요.',
        explain: '여러분이 붙인 이름표로 AI가 배웠어요. 처음 보는 과일도 가장 닮은 예시를 찾아 맞혔어요.',
      },
      {
        kind: 'choice',
        title: '이름표가 틀리면?',
        question: '누군가 장난으로 바나나 예시 몇 개에 ‘사과’ 이름표를 붙여 학습시켰어요. 어떤 일이 생길까요?',
        options: [
          { text: 'AI는 똑똑해서 스스로 잘못을 고쳐요.', feedback: 'AI는 받은 데이터가 맞다고 믿고 배워요. 이름표가 틀렸는지 스스로 알 방법이 없어요.' },
          { text: '새 바나나를 ‘사과’라고 잘못 말할 수 있어요.', correct: true },
          { text: '아무 일도 생기지 않아요.', feedback: '앞 실험을 떠올려 봐요. AI는 가장 닮은 예시의 이름표를 그대로 따라 해요.' },
        ],
        explain: '맞아요. 틀린 데이터로 배우면 AI도 틀리게 답해요. 그래서 AI를 만들 때는 데이터를 꼼꼼히 확인하는 일이 아주 중요해요.',
      },
      {
        kind: 'train-ai',
        title: '2. 치우친 데이터 고치기',
        question:
          '다른 연구원이 만든 데이터로 AI를 학습시켰더니 초록 사과를 자꾸 틀려요. 먼저 그대로 학습시켜 보고, 무엇이 부족한지 찾아 예시를 더 넣어 고쳐요.',
        labels: FRUIT_LABELS,
        features: FEATURES,
        given: [
          fruit('g1', 'redApple', 0),
          fruit('g2', 'redApple', 0.08, '큰 빨간 사과'),
          fruit('g3', 'redApple', -0.08, '작은 빨간 사과'),
          fruit('g4', 'redApple', 0.03),
          fruit('g5', 'banana', 0),
          fruit('g6', 'banana', 0.08, '큰 바나나'),
          fruit('g7', 'grape', 0),
          fruit('g8', 'grape', 0.05, '큰 보라 포도'),
          fruit('g9', 'greenGrape', 0),
          fruit('g10', 'greenGrape', 0.05, '큰 청포도'),
        ],
        pool: [
          fruit('e1', 'greenApple', 0),
          fruit('e2', 'redApple', 0.06, '빨간 사과'),
          fruit('e3', 'greenApple', -0.08, '작은 초록 사과'),
          fruit('e4', 'banana', -0.05, '바나나'),
          fruit('e5', 'greenApple', 0.08, '큰 초록 사과'),
        ],
        minSorted: 0,
        test: [fruit('t4', 'greenApple', 0.03), fruit('t5', 'redApple', -0.03), fruit('t6', 'greenGrape', 0.02), fruit('t7', 'banana', 0.04)],
        hint: '사과 바구니를 살펴봐요. 사과 바구니에는 빨간 사과만 있어요. AI는 초록 사과를 한 번도 본 적이 없어서, 색이 같은 청포도를 가장 닮았다고 생각해요.',
        explain:
          '사과 바구니에 빨간 사과만 있었던 것처럼, 데이터가 한쪽으로 치우친 것을 ‘데이터 편향’이라고 해요. 다양한 예시를 고르게 넣어 주니 AI가 초록 사과도 알아봤어요.',
      },
      {
        kind: 'explain',
        title: '정리: 좋은 AI는 좋은 데이터에서',
        body: [
          'AI는 사람이 준 데이터로 배워요. 데이터의 이름표가 틀리면 AI도 틀려요.',
          '데이터가 한쪽으로 치우쳐 있으면, AI는 본 적 없는 경우를 엉뚱하게 판단해요. 사람의 얼굴·목소리·글을 다루는 AI에서 이런 편향이 생기면 어떤 사람에게 불공평한 결과가 나올 수도 있어요.',
          '그래서 AI를 만드는 사람은 데이터가 정확한지, 여러 경우를 고르게 담았는지 늘 확인해야 해요.',
        ],
      },
    ],
    outro: '오늘 여러분은 AI에게 데이터를 주고, 치우친 데이터를 찾아 고친 AI 연구원이었어요!',
    reward: { xp: 50, coins: 15 },
    runner: { type: 'steps' },
  },

  {
    id: 'ai-lab.wrong-answer',
    buildingId: 'ai-lab',
    grades: [4, 5, 6],
    title: 'AI의 잘못된 답 찾기',
    summary: 'AI 챗봇도 자신 있게 틀린 말을 해요. 틀린 곳을 찾고, AI 답을 확인하는 방법을 배워요.',
    aiKind: 'rule-sim',
    minutes: 8,
    goals: [
      'AI 챗봇이 틀린 내용을 그럴듯하게 말할 수 있다는 것을 알아요.',
      'AI 답에서 이름·숫자·날짜·출처를 확인하는 습관을 길러요.',
      'AI를 숙제·공부에 바르게 쓰는 방법을 정해요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: 'AI 챗봇은 왜 틀릴까요?',
        body: [
          'AI 챗봇은 아주 많은 글을 읽고, 질문 다음에 올 만한 그럴듯한 말을 이어 붙여 답을 만들어요.',
          '그래서 사실을 확인하지 않고도 말투는 아주 자신 있게 답할 수 있어요. 없는 사실이나 출처를 지어내기도 해요.',
          '이번 미션의 대화는 연습을 위해 지어낸 것이에요. 틀린 곳을 찾아봐요!',
        ],
      },
      {
        kind: 'choice',
        title: '첫 번째 대화',
        question: 'AI의 답에서 틀린 곳은 어디일까요?',
        visual: {
          kind: 'ai-chat',
          ask: '한글은 누가 만들었어?',
          answer: '한글은 1592년에 이순신 장군이 만들었어요. 백성들이 글을 쉽게 배울 수 있도록 만든 훌륭한 글자예요.',
          note: '※ 연습을 위해 지어낸 대화예요.',
        },
        options: [
          { text: '틀린 곳이 없어요. 말투가 자신 있으니 맞을 거예요.', feedback: '자신 있는 말투와 정답은 관계가 없어요. 이름과 연도를 교과서와 비교해 봐요.' },
          { text: '만든 사람과 연도가 틀렸어요.', correct: true },
          { text: '‘백성들이 쉽게 배우도록’이라는 부분만 틀렸어요.', feedback: '그 부분은 맞는 설명이에요. 사람 이름과 숫자를 다시 살펴봐요.' },
        ],
        explain:
          '맞아요! 한글(훈민정음)은 세종대왕이 1443년에 만들고 1446년에 널리 알렸어요. 1592년은 임진왜란이 일어난 해예요. AI는 이렇게 맞는 내용과 틀린 내용을 섞어 말하기도 해요.',
      },
      {
        kind: 'choice',
        title: '두 번째 대화',
        question: 'AI가 계산한 답은 맞을까요?',
        visual: {
          kind: 'ai-chat',
          ask: '사과가 3개씩 든 봉지가 4개 있고, 낱개 사과가 2개 있어. 사과는 모두 몇 개야?',
          answer: '3 × 4 = 12이고, 12 + 2 = 15예요. 그래서 사과는 모두 15개예요!',
          note: '※ 연습을 위해 지어낸 대화예요.',
        },
        options: [
          { text: '맞아요. 식을 보여 줬으니 답도 맞아요.', feedback: '식이 있어도 계산이 틀릴 수 있어요. 한 줄씩 직접 계산해 봐요.' },
          { text: '곱셈이 틀렸어요. 3 × 4는 12가 아니에요.', feedback: '3 × 4 = 12는 맞아요. 그다음 줄을 살펴봐요.' },
          { text: '덧셈이 틀렸어요. 12 + 2 = 14라서 답은 14개예요.', correct: true },
        ],
        explain: '정확해요! 풀이 과정이 그럴듯해 보여도 중간 계산이 틀릴 수 있어요. 수학 답은 직접 다시 계산해서 확인해요.',
      },
      {
        kind: 'choice',
        title: '세 번째 대화',
        question: 'AI가 출처까지 알려 줬어요. 이 답을 그대로 믿어도 될까요?',
        visual: {
          kind: 'ai-chat',
          ask: '우리 동네 새싹공원은 언제 생겼어?',
          answer: '새싹공원은 1987년 5월 5일에 문을 열었어요. 처음에는 연못과 놀이터만 있었다고 해요. (출처: 새싹시 공원 백과사전)',
          note: '※ 연습을 위해 지어낸 대화예요. 새싹시와 새싹공원은 지어낸 이름이에요.',
        },
        options: [
          { text: '출처가 적혀 있으니 믿어도 돼요.', feedback: 'AI는 그럴듯한 출처 이름도 지어낼 수 있어요. 그 출처가 정말 있는지부터 확인해야 해요.' },
          { text: '바로 믿지 말고, 시청·공원 누리집 같은 공식 자료에서 직접 확인해요.', correct: true },
          { text: '날짜가 정확하게 적혀 있으니 맞아요.', feedback: '숫자가 자세하다고 맞는 것은 아니에요. 지어낸 숫자도 자세할 수 있어요.' },
        ],
        explain:
          '맞아요. 우리 동네처럼 잘 알려지지 않은 내용일수록 AI가 지어낼 가능성이 커요. 적힌 출처가 정말 있는지, 공식 자료와 같은지 확인해요.',
      },
      {
        kind: 'order',
        title: 'AI 답 확인하는 순서',
        question: 'AI의 답을 숙제에 쓰기 전에 확인하는 순서를 맞춰 봐요.',
        items: [
          'AI 답에서 중요한 사실(이름·숫자·날짜·출처)에 표시해요.',
          '교과서·백과사전·공식 누리집 같은 믿을 만한 곳에서 찾아봐요.',
          '두 곳 이상의 자료와 AI 답이 같은지 비교해요.',
          '다른 부분은 고치고, 내 말로 다시 써요.',
        ],
        hint: '먼저 확인할 것을 찾고 → 찾아보고 → 비교하고 → 마지막에 고쳐 써요.',
        explain: '좋아요! 이 네 단계를 기억하면 AI의 잘못된 답에 속지 않을 수 있어요.',
      },
      {
        kind: 'choice',
        title: 'AI를 바르게 쓰기',
        question: '숙제로 ‘우리 고장의 문화재’ 조사 보고서를 써야 해요. AI를 가장 바르게 쓴 친구는 누구일까요?',
        options: [
          { text: '가람: AI가 쓴 보고서를 그대로 복사해서 냈어요.', feedback: '틀린 내용이 섞여 있을 수 있고, 내가 배운 것도 남지 않아요.' },
          {
            text: '나래: AI에게 조사할 문화재 아이디어를 묻고, 책과 공식 누리집에서 확인한 뒤 내 말로 썼어요.',
            correct: true,
          },
          { text: '다온: AI는 자주 틀리니까 절대 쓰면 안 된다고 생각해요.', feedback: 'AI는 아이디어를 얻을 때 도움이 될 수 있어요. 중요한 것은 확인하고 내 생각으로 쓰는 거예요.' },
        ],
        explain: '맞아요! AI는 생각을 넓히는 도우미로 쓰고, 사실은 직접 확인하고, 글은 내 말로 써요.',
      },
    ],
    outro: '이제 여러분은 AI의 답을 그냥 믿지 않고 확인하는 똑똑한 사용자예요!',
    reward: { xp: 40, coins: 12 },
    runner: { type: 'steps' },
  },
];
