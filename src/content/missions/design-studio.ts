import type { MissionDef, MissionStep, MissionVisual, ShapeItem } from '../../core/types';

/**
 * 디자인 스튜디오 미션 (docs/CURRICULUM_RESEARCH.md 참고).
 * - 포스터 디자인: 디자인 4원칙(대비·반복·정렬·묶기), 명도 대비와 명시성 — 미술 교과 조형 원리와 연결.
 * - 픽토그램과 로고: 초등 4학년 미술 픽토그램 수업, 학급 로고 만들기 활동을 옮김.
 * 그림은 모두 도형 데이터(shapes)로 그린다. 'random' 단계는 시작할 때마다 다른 문제를 뽑는다.
 */

/* ───────── 포스터 그리기 도우미 (viewBox 120×160) ───────── */

interface PosterOpt {
  bg: string;
  title: string[];
  titleColor: string;
  sub: string[];
  subColor: string;
  /** 제목 글자 크기 (기본 16) */
  titleSize?: number;
  /** 작은 글 크기 (기본 9) */
  subSize?: number;
  /** 정렬: center(가운데) · left(왼쪽) · messy(제각각) */
  align?: 'center' | 'left' | 'messy';
  /** 작은 글을 떨어뜨려 흩어 놓기 (묶기 나쁜 예) */
  scatter?: boolean;
  /** 위쪽 꾸밈 도형 색 */
  deco?: string;
  label: string;
}

function poster(o: PosterOpt): MissionVisual {
  const ts = o.titleSize ?? 16;
  const ss = o.subSize ?? 9;
  const items: ShapeItem[] = [{ t: 'rect', x: 0, y: 0, w: 120, h: 160, fill: o.bg }];
  if (o.deco) items.push({ t: 'circle', x: 60, y: 30, r: 18, fill: o.deco });
  const align = o.align ?? 'center';
  const ax = (i: number) => (align === 'left' ? 12 : align === 'messy' ? [70, 18, 95, 40][i % 4] : 60);
  const anchor = (i: number): 'start' | 'middle' | 'end' => (align === 'left' ? 'start' : align === 'messy' ? (['middle', 'start', 'end', 'start'] as const)[i % 4] : 'middle');
  let y = o.deco ? 70 : 52;
  o.title.forEach((line, i) => {
    items.push({ t: 'text', x: ax(i), y, text: line, size: ts, fill: o.titleColor, anchor: anchor(i), weight: 900 });
    y += ts + 4;
  });
  y += 8;
  o.sub.forEach((line, i) => {
    const yy = o.scatter ? [y, y + 34, y + 12][i % 3] : y;
    const xx = o.scatter ? [14, 106, 60][i % 3] : ax(i + o.title.length);
    const an = o.scatter ? (['start', 'end', 'middle'] as const)[i % 3] : anchor(i + o.title.length);
    items.push({ t: 'text', x: xx, y: yy, text: line, size: ss, fill: o.subColor, anchor: an, weight: 700 });
    y += o.scatter ? 0 : ss + 5;
  });
  return { kind: 'shapes', w: 120, h: 160, label: o.label, items };
}

/** 읽기 쉬운 포스터 고르기: good 은 대비가 큰 포스터 */
function contrastChoice(ev: { title: string[]; sub: string[] }): MissionStep {
  return {
    kind: 'choice',
    title: '멀리서도 보이는 포스터',
    question: '복도 끝에서 봐도 글자가 잘 읽히는 포스터는 어느 것일까요?',
    options: [
      {
        text: '연노랑 바탕 + 흰 글자',
        visual: poster({ bg: '#fff3b0', title: ev.title, titleColor: '#ffffff', sub: ev.sub, subColor: '#fffbe6', label: '연노랑 바탕에 흰 글자 포스터' }),
        feedback: '두 색이 모두 밝아서 글자가 바탕에 묻혀요.',
      },
      {
        text: '노랑 바탕 + 남색 글자',
        visual: poster({ bg: '#ffd23f', title: ev.title, titleColor: '#1b2a4a', sub: ev.sub, subColor: '#1b2a4a', label: '노란 바탕에 남색 글자 포스터' }),
        correct: true,
      },
      {
        text: '검정 바탕 + 진회색 글자',
        visual: poster({ bg: '#1a1a1a', title: ev.title, titleColor: '#4a4a4a', sub: ev.sub, subColor: '#3d3d3d', label: '검정 바탕에 진회색 글자 포스터' }),
        feedback: '두 색이 모두 어두워서 글자가 잘 안 보여요.',
      },
    ],
    explain: '맞아요! 밝은 바탕에는 어두운 글자, 어두운 바탕에는 밝은 글자를 쓰면 잘 보여요. 밝기 차이(명도 대비)가 클수록 멀리서도 잘 읽혀요.',
  };
}

const DARK = '#1b2a4a';

/* ───────── 픽토그램 그리기 도우미 (viewBox 100×100) ───────── */

/** 단순한 사람 모양 */
function person(cx: number, color: string, dress = false): ShapeItem[] {
  return [
    { t: 'circle', x: cx, y: 24, r: 9, fill: color },
    dress
      ? { t: 'poly', points: `${cx - 13},66 ${cx},36 ${cx + 13},66`, fill: color }
      : { t: 'rect', x: cx - 9, y: 36, w: 18, h: 30, r: 4, fill: color },
    { t: 'rect', x: cx - 8, y: 64, w: 6, h: 24, r: 2, fill: color },
    { t: 'rect', x: cx + 2, y: 64, w: 6, h: 24, r: 2, fill: color },
  ];
}

function pic(label: string, items: ShapeItem[], bg = '#ffffff'): MissionVisual {
  return { kind: 'shapes', w: 100, h: 100, label, items: [{ t: 'rect', x: 0, y: 0, w: 100, h: 100, fill: bg }, ...items] };
}

/** 지나치게 복잡한 그림: 작은 장식을 잔뜩 붙인다 */
function busy(base: ShapeItem[]): ShapeItem[] {
  const deco: ShapeItem[] = [];
  const colors = ['#f28b82', '#fbbc04', '#a7ffeb', '#cbf0f8', '#d7aefb', '#fdcfe8', '#ccff90'];
  for (let i = 0; i < 14; i++) deco.push({ t: 'circle', x: 8 + ((i * 37) % 86), y: 8 + ((i * 53) % 86), r: 3 + (i % 3), fill: colors[i % colors.length] });
  return [...deco, ...base.map((b) => ('fill' in b && b.t !== 'text' ? { ...b, stroke: '#7a4b2a', sw: 2 } : b))];
}

/** 좋은 픽토그램 고르기 */
function pictoChoice(place: string, simple: ShapeItem[], extraText: string): MissionStep {
  return {
    kind: 'choice',
    title: '좋은 픽토그램 고르기',
    question: `학교 ${place} 문에 붙일 픽토그램이에요. 누구나 한눈에 알아볼 수 있는 것은 어느 것일까요?`,
    options: [
      { text: '모양만 그림', visual: pic(`${place} 단순한 픽토그램`, simple), correct: true },
      { text: '모양과 무늬', visual: pic(`${place} 장식이 많은 그림`, busy(simple), '#fff8e1'), feedback: '장식이 많으면 무엇을 나타내는지 찾기 어려워요. 픽토그램은 꼭 필요한 모양만 남겨요.' },
      {
        text: '글로 설명',
        visual: pic(`${place} 글로 쓴 안내`, [
          { t: 'text', x: 50, y: 40, text: extraText, size: 9, fill: '#333', anchor: 'middle' },
          { t: 'text', x: 50, y: 56, text: '이쪽으로 오세요', size: 9, fill: '#333', anchor: 'middle' },
          { t: 'text', x: 50, y: 72, text: '(1층 복도 끝)', size: 8, fill: '#666', anchor: 'middle' },
        ]),
        feedback: '글은 그 나라 말을 모르거나 아직 글을 못 읽는 사람은 알기 어려워요. 픽토그램은 그림만으로 뜻을 전해요.',
      },
    ],
    explain: '맞아요! 픽토그램은 꼭 필요한 모양만 남긴 그림 기호예요. 말이 달라도, 글을 몰라도, 멀리서도 뜻을 알 수 있어요.',
  };
}

const TOILET: ShapeItem[] = [...person(30, '#2f6fb3'), { t: 'rect', x: 48, y: 14, w: 4, h: 76, fill: '#333' }, ...person(70, '#d64545', true)];
const LIBRARY: ShapeItem[] = [
  { t: 'poly', points: '12,30 48,38 48,82 12,74', fill: '#2f7d5b' },
  { t: 'poly', points: '88,30 52,38 52,82 88,74', fill: '#2f7d5b' },
  { t: 'rect', x: 48, y: 36, w: 4, h: 48, fill: '#1d4d38' },
];
const CAFETERIA: ShapeItem[] = [
  { t: 'rect', x: 30, y: 14, w: 4, h: 30, fill: '#555' },
  { t: 'rect', x: 38, y: 14, w: 4, h: 30, fill: '#555' },
  { t: 'rect', x: 46, y: 14, w: 4, h: 30, fill: '#555' },
  { t: 'rect', x: 30, y: 40, w: 20, h: 8, r: 3, fill: '#555' },
  { t: 'rect', x: 37, y: 46, w: 6, h: 42, r: 3, fill: '#555' },
  { t: 'circle', x: 68, y: 28, r: 11, fill: '#555' },
  { t: 'rect', x: 65, y: 36, w: 6, h: 52, r: 3, fill: '#555' },
];

/** 로고 보기 (viewBox 100×100) */
const LOGO_SIMPLE: MissionVisual = pic('굵은 나뭇잎 하나로 된 로고', [
  { t: 'circle', x: 50, y: 50, r: 40, fill: '#2f7d5b' },
  { t: 'poly', points: '50,22 70,50 50,80 30,50', fill: '#ffffff' },
  { t: 'rect', x: 48, y: 50, w: 4, h: 30, fill: '#2f7d5b' },
]);
const LOGO_THIN: MissionVisual = pic('가는 연한 선으로 그린 나뭇잎 로고', [
  { t: 'circle', x: 50, y: 50, r: 40, fill: 'none', stroke: '#b0bec5', sw: 0.6 },
  { t: 'circle', x: 50, y: 50, r: 37, fill: 'none', stroke: '#c5e1a5', sw: 0.5 },
  { t: 'poly', points: '50,18 72,50 50,82 28,50', fill: 'none', stroke: '#9ccc65', sw: 0.7 },
  { t: 'line', x1: 50, y1: 18, x2: 50, y2: 88, stroke: '#9ccc65', sw: 0.6 },
  // 잎맥: 가운데 줄기에서 양쪽으로 가는 선
  ...[28, 36, 44, 52, 60, 68].flatMap((y): ShapeItem[] => {
    const half = 22 - Math.abs(y - 50) * 0.69;
    return [
      { t: 'line', x1: 50, y1: y + 6, x2: 50 - half * 0.8, y2: y, stroke: '#aed581', sw: 0.5 },
      { t: 'line', x1: 50, y1: y + 6, x2: 50 + half * 0.8, y2: y, stroke: '#aed581', sw: 0.5 },
    ];
  }),
]);
const LOGO_WORDY: MissionVisual = pic('긴 글자로만 된 로고', [
  { t: 'text', x: 50, y: 44, text: '새싹초등학교 5학년 2반', size: 7, fill: '#555', anchor: 'middle', weight: 500 },
  { t: 'text', x: 50, y: 56, text: '꿈과 희망이 자라는 교실', size: 6, fill: '#777', anchor: 'middle', weight: 400 },
]);

export const DESIGN_STUDIO_MISSIONS: MissionDef[] = [
  {
    id: 'design-studio.poster',
    buildingId: 'design-studio',
    grades: [4, 5, 6],
    title: '포스터 디자인: 한눈에 잘 보이게',
    summary: '복도를 지나가며 3초 만에 읽히는 포스터! 색 대비, 크기, 정렬, 묶기로 잘 보이는 포스터를 만들어요.',
    aiKind: 'rule-sim',
    minutes: 10,
    goals: [
      '밝기 차이(명도 대비)가 큰 색 짝이 잘 보인다는 것을 알아요.',
      '중요한 것을 크게, 같은 것끼리 묶고, 줄을 맞추는 디자인 원리를 알아요.',
      '색만으로 정보를 나누지 않는 배려를 알아요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '3초 안에 읽혀야 해요',
        body: [
          '복도의 포스터는 사람들이 걸어가며 잠깐 봐요. 3초 안에 “무엇을, 언제, 어디서”가 눈에 들어와야 해요.',
          '디자이너들이 쓰는 네 가지 비법이 있어요. ① 대비: 색과 크기 차이로 눈에 띄게 ② 정렬: 줄을 맞춰 깔끔하게 ③ 묶기: 관련 있는 정보는 가까이 ④ 반복: 같은 색·모양을 되풀이해 통일감 있게.',
          '이번 미션에서 이 비법들을 하나씩 써 봐요.',
        ],
        visual: poster({ bg: '#ffd23f', title: ['과학의 날', '발명 대회'], titleColor: DARK, sub: ['4월 21일 (화)', '3층 과학실'], subColor: DARK, deco: '#2f7d5b', label: '노란 바탕에 남색 글자로 쓴 과학의 날 포스터' }),
      },
      {
        kind: 'random',
        variants: [
          [contrastChoice({ title: ['운동회'], sub: ['5월 2일', '운동장'] })],
          [contrastChoice({ title: ['도서관', '축제'], sub: ['6월 10일', '2층 도서관'] })],
          [contrastChoice({ title: ['나눔', '장터'], sub: ['7월 5일', '강당'] })],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'contrast-pick',
              title: '직접 골라요: 운동회 포스터',
              question: '배경색과 글자색을 하나씩 골라 운동회 포스터를 만들어요. 멀리서도 잘 읽히는 색 짝을 찾아요.',
              poster: { title: '운동회', sub: '5월 2일 · 운동장' },
              colors: [
                { name: '하양', hex: '#ffffff' },
                { name: '연노랑', hex: '#fff3b0' },
                { name: '하늘', hex: '#9fd3f5' },
                { name: '주황', hex: '#f39c34' },
                { name: '초록', hex: '#2f8f4e' },
                { name: '남색', hex: '#1b2a4a' },
              ],
              minRatio: 4.5,
              hint: '하양·연노랑·하늘처럼 밝은 색과, 남색처럼 어두운 색을 짝지어요.',
              explain: '밝기 차이가 큰 색 짝을 골랐어요. 이런 색 짝을 ‘명시성이 높다’고 해요.',
            },
          ],
          [
            {
              kind: 'contrast-pick',
              title: '직접 골라요: 도서관 축제 포스터',
              question: '배경색과 글자색을 하나씩 골라 도서관 축제 포스터를 만들어요. 멀리서도 잘 읽히는 색 짝을 찾아요.',
              poster: { title: '도서관 축제', sub: '6월 10일 · 2층' },
              colors: [
                { name: '분홍', hex: '#f7b2c4' },
                { name: '연두', hex: '#c5e86c' },
                { name: '빨강', hex: '#e03b3b' },
                { name: '보라', hex: '#5b3a8e' },
                { name: '검정', hex: '#1a1a1a' },
                { name: '하양', hex: '#ffffff' },
              ],
              minRatio: 4.5,
              hint: '빨강과 분홍처럼 비슷한 밝기는 잘 안 보여요. 아주 밝은 색 하나, 아주 어두운 색 하나를 골라요.',
              explain: '밝은 색과 어두운 색을 짝지어 글자가 또렷해졌어요. 같은 빨강 계열끼리는 화려해 보여도 잘 읽히지 않아요.',
            },
          ],
          [
            {
              kind: 'contrast-pick',
              title: '직접 골라요: 나눔 장터 포스터',
              question: '배경색과 글자색을 하나씩 골라 나눔 장터 포스터를 만들어요. 멀리서도 잘 읽히는 색 짝을 찾아요.',
              poster: { title: '나눔 장터', sub: '7월 5일 · 강당' },
              colors: [
                { name: '노랑', hex: '#ffd23f' },
                { name: '연회색', hex: '#d9dde1' },
                { name: '청록', hex: '#1f9e8f' },
                { name: '갈색', hex: '#5a3b22' },
                { name: '진파랑', hex: '#123f8c' },
                { name: '하양', hex: '#ffffff' },
              ],
              minRatio: 4.5,
              hint: '청록은 중간 밝기라 짝을 고르기 어려워요. 노랑이나 하양 바탕에 진파랑·갈색 글자를 써 봐요.',
              explain: '밝기 차이가 큰 짝을 찾았어요. 중간 밝기 색끼리는 색이 달라도 글자가 흐릿해 보여요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '중요한 것을 크게',
              question: '두 포스터는 색이 같아요. 무슨 행사인지 더 빨리 알 수 있는 쪽은 어느 것일까요?',
              options: [
                {
                  text: '제목을 크게',
                  visual: poster({ bg: '#ffffff', title: ['독서', '골든벨'], titleColor: '#c0392b', titleSize: 20, sub: ['5월 16일', '시청각실'], subColor: DARK, label: '제목이 크고 날짜·장소가 작은 포스터' }),
                  correct: true,
                },
                {
                  text: '모든 글자를 똑같이',
                  visual: poster({ bg: '#ffffff', title: ['독서', '골든벨'], titleColor: '#c0392b', titleSize: 11, sub: ['5월 16일', '시청각실'], subColor: DARK, subSize: 11, label: '모든 글자 크기가 같은 포스터' }),
                  feedback: '모든 글자가 같은 크기면 무엇부터 읽을지 몰라 눈이 헤매요.',
                },
              ],
              explain: '맞아요! 가장 중요한 것(제목)을 가장 크게, 덜 중요한 것은 작게 하면 읽는 차례가 저절로 생겨요. 크기도 ‘대비’예요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '줄을 맞춰요',
              question: '두 포스터는 글과 색이 같아요. 더 깔끔하고 읽기 쉬운 쪽은 어느 것일까요?',
              options: [
                {
                  text: '줄이 제각각',
                  visual: poster({ bg: '#e8f4ff', title: ['우리 반', '사진전'], titleColor: '#123f8c', sub: ['6월 3일', '2층 복도'], subColor: DARK, align: 'messy', label: '글 줄이 제각각인 포스터' }),
                  feedback: '글이 여기저기 다른 곳에서 시작하면 눈이 이리저리 뛰어다녀요.',
                },
                {
                  text: '왼쪽에 맞춤',
                  visual: poster({ bg: '#e8f4ff', title: ['우리 반', '사진전'], titleColor: '#123f8c', sub: ['6월 3일', '2층 복도'], subColor: DARK, align: 'left', label: '글을 왼쪽에 맞춘 포스터' }),
                  correct: true,
                },
              ],
              explain: '맞아요! 글의 시작을 한 줄에 맞추는 것을 ‘정렬’이라고 해요. 왼쪽이든 가운데든, 한 가지로 맞추면 깔끔해 보여요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '관련 있는 것끼리 묶어요',
              question: '날짜·시간·장소가 한눈에 들어오는 포스터는 어느 것일까요?',
              options: [
                {
                  text: '정보를 한곳에 모음',
                  visual: poster({ bg: '#fff0e0', title: ['학예회'], titleColor: '#b3541e', sub: ['12월 20일', '오후 2시', '강당'], subColor: DARK, label: '날짜와 장소를 한곳에 모은 포스터' }),
                  correct: true,
                },
                {
                  text: '정보가 흩어져 있음',
                  visual: poster({ bg: '#fff0e0', title: ['학예회'], titleColor: '#b3541e', sub: ['12월 20일', '오후 2시', '강당'], subColor: DARK, scatter: true, label: '날짜와 장소가 여기저기 흩어진 포스터' }),
                  feedback: '날짜와 시간이 멀리 떨어져 있으면 서로 관계가 있는지 알아보기 어려워요.',
                },
              ],
              explain: '맞아요! 관련 있는 정보는 가까이 모으고, 다른 정보와는 거리를 두는 것을 ‘묶기(근접)’라고 해요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '모두를 위한 디자인',
              question: '포스터에 “빨간 글씨는 4학년, 초록 글씨는 5학년”이라고 적었어요. 무엇이 문제일까요?',
              options: [
                { text: '빨강과 초록을 헷갈리는 친구는 학년을 알 수 없어요.', correct: true },
                { text: '빨강과 초록이 너무 예뻐서 눈에 띄는 게 문제예요.', feedback: '예쁜 것은 괜찮아요. 모두가 알아볼 수 있는지가 중요해요.' },
                { text: '색이 두 가지뿐이라 아무 문제가 없어요.', feedback: '색을 구별하기 어려운 사람도 있어요. 색 말고 다른 방법도 함께 써요.' },
              ],
              explain: '맞아요! 색약이 있는 사람은 빨강과 초록을 헷갈릴 수 있어요. ‘4학년 ▲’, ‘5학년 ●’처럼 글자나 모양을 함께 쓰면 모두가 알아봐요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '글꼴 고르기',
              question: '포스터 하나에 글꼴(글씨체)을 몇 가지 쓰는 것이 좋을까요?',
              options: [
                { text: '1~2가지만 써서 통일감 있게 해요.', correct: true },
                { text: '줄마다 다른 글꼴을 써서 화려하게 해요.', feedback: '글꼴이 너무 많으면 어지럽고 무엇이 중요한지 알기 어려워요.' },
                { text: '손글씨처럼 꾸민 글꼴로만 모두 써요.', feedback: '꾸민 글꼴은 제목에 조금 쓰면 좋지만, 작은 글까지 쓰면 읽기 어려워요.' },
              ],
              explain: '맞아요! 같은 글꼴을 되풀이하는 것도 ‘반복’이에요. 제목용 하나, 본문용 하나면 충분해요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '눈을 가늘게 떠 봐요',
              question: '디자이너들은 다 만든 포스터를 멀리 두고 눈을 가늘게 떠서 봐요. 왜 그럴까요?',
              options: [
                { text: '흐릿해도 제목이 먼저 보이는지 보려고요.', correct: true },
                { text: '오래 봐서 눈이 피곤해졌기 때문이에요.', feedback: '일부러 흐릿하게 보는 방법이에요. 무엇이 먼저 보이는지 알 수 있어요.' },
                { text: '작은 글자의 틀린 곳을 찾으려고요.', feedback: '틀린 글자는 가까이에서 또렷하게 봐야 찾을 수 있어요.' },
              ],
              explain: '맞아요! 흐릿하게 봐도 제목이 먼저 보이고 정보 덩어리가 잘 묶여 보이면 좋은 포스터예요. 여러분도 해 봐요!',
            },
          ],
        ],
      },
      {
        kind: 'explain',
        title: '정리: 잘 보이는 포스터 비법',
        body: [
          '대비: 밝은 색과 어두운 색을 짝짓고, 중요한 것은 크게.',
          '정렬: 글의 시작을 한 줄에 맞춰요. 묶기: 관련 있는 정보는 가까이. 반복: 같은 색·글꼴을 되풀이해요.',
          '색만으로 정보를 나누지 말고 글자나 모양도 함께 써서, 모두가 볼 수 있는 포스터를 만들어요.',
        ],
      },
    ],
    outro: '이제 복도를 지나가는 누구라도 3초 만에 읽는 포스터를 만들 수 있어요!',
    reward: { xp: 50, coins: 15 },
    runner: { type: 'steps' },
  },
  {
    id: 'design-studio.pictogram-logo',
    buildingId: 'design-studio',
    grades: [4, 5, 6],
    title: '픽토그램과 로고: 단순하게, 한눈에',
    summary: '말 없이 뜻을 전하는 픽토그램과, 한 번 보면 기억나는 로고의 비밀을 알아보고 우리 반 로고를 계획해요.',
    aiKind: 'rule-sim',
    minutes: 8,
    goals: [
      '픽토그램이 그림만으로 뜻을 전하는 기호라는 것을 알아요.',
      '꼭 필요한 모양만 남기는 ‘단순화’를 해요.',
      '작게·흑백으로도 알아볼 수 있는 로고를 계획해요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '말 없이 말하는 그림',
        body: [
          '화장실·비상구·엘리베이터 표시처럼, 글 없이 그림만으로 뜻을 전하는 기호를 ‘픽토그램’이라고 해요.',
          '픽토그램은 나라말이 달라도, 아직 글을 못 읽어도, 멀리서 잠깐 봐도 알 수 있게 꼭 필요한 모양만 남겨요. 이렇게 줄이는 것을 ‘단순화’라고 해요.',
          '회사나 학교를 나타내는 ‘로고’도 같은 비법을 써요. 단순할수록 기억에 오래 남아요.',
        ],
        visual: pic('남자와 여자 모양의 화장실 픽토그램', TOILET),
      },
      {
        kind: 'random',
        variants: [[pictoChoice('화장실', TOILET, '여기는 화장실입니다')], [pictoChoice('도서관', LIBRARY, '여기는 도서관입니다')], [pictoChoice('급식실', CAFETERIA, '여기는 급식실입니다')]],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '무슨 뜻일까요?',
              question: '복도 벽에 이 픽토그램이 붙어 있어요. 무슨 뜻일까요?',
              visual: pic('달리는 사람 위에 빨간 금지 표시', [
                { t: 'circle', x: 46, y: 24, r: 8, fill: '#333' },
                { t: 'poly', points: '40,34 56,36 52,60 40,58', fill: '#333' },
                { t: 'poly', points: '42,58 50,60 36,86 28,82', fill: '#333' },
                { t: 'poly', points: '50,58 58,60 68,84 60,88', fill: '#333' },
                { t: 'poly', points: '54,38 72,48 68,54 52,46', fill: '#333' },
                { t: 'circle', x: 50, y: 52, r: 40, fill: 'none', stroke: '#d32f2f', sw: 7 },
                { t: 'line', x1: 22, y1: 24, x2: 78, y2: 80, stroke: '#d32f2f', sw: 7 },
              ]),
              options: [
                { text: '복도에서 뛰지 마세요.', correct: true },
                { text: '여기서 달리기 시합을 해요.', feedback: '빨간 동그라미와 빗금은 ‘하지 마세요’라는 뜻이에요.' },
                { text: '운동장은 이쪽이에요.', feedback: '방향을 알려 주는 화살표가 없어요. 빨간 표시를 살펴봐요.' },
              ],
              explain: '맞아요! 빨간 동그라미에 빗금은 세계 어디서나 ‘금지’를 뜻해요. 약속된 모양을 쓰면 더 빨리 알아봐요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '무슨 뜻일까요?',
              question: '도서관 입구에 이 픽토그램이 붙어 있어요. 무슨 뜻일까요?',
              visual: pic('입 앞에 손가락을 댄 얼굴', [
                { t: 'circle', x: 50, y: 48, r: 34, fill: '#f6c89f', stroke: '#333', sw: 3 },
                { t: 'circle', x: 38, y: 40, r: 4, fill: '#333' },
                { t: 'circle', x: 62, y: 40, r: 4, fill: '#333' },
                { t: 'line', x1: 40, y1: 62, x2: 60, y2: 62, stroke: '#333', sw: 3 },
                { t: 'rect', x: 46, y: 50, w: 8, h: 34, r: 4, fill: '#e0a879', stroke: '#333', sw: 2 },
              ]),
              options: [
                { text: '조용히 해 주세요.', correct: true },
                { text: '간식을 먹어도 돼요.', feedback: '손가락이 입을 막고 있어요. 먹는 모습이 아니에요.' },
                { text: '크게 노래해요.', feedback: '입 앞의 손가락은 ‘쉿!’이라는 뜻이에요.' },
              ],
              explain: '맞아요! ‘쉿’ 하는 몸짓을 그대로 그림으로 옮겼어요. 누구나 아는 몸짓을 쓰면 뜻이 잘 전해져요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '무슨 뜻일까요?',
              question: '교실 뒤에 이 픽토그램이 붙어 있어요. 무슨 뜻일까요?',
              visual: pic('쓰레기통에 종이를 넣는 모습', [
                { t: 'rect', x: 30, y: 44, w: 40, h: 46, r: 4, fill: '#4a7d5a' },
                { t: 'rect', x: 26, y: 36, w: 48, h: 8, r: 3, fill: '#3a6347' },
                { t: 'line', x1: 40, y1: 52, x2: 40, y2: 82, stroke: '#ffffff', sw: 3 },
                { t: 'line', x1: 50, y1: 52, x2: 50, y2: 82, stroke: '#ffffff', sw: 3 },
                { t: 'line', x1: 60, y1: 52, x2: 60, y2: 82, stroke: '#ffffff', sw: 3 },
                { t: 'poly', points: '44,8 58,12 54,26 40,22', fill: '#bbbbbb', stroke: '#555', sw: 2 },
                { t: 'poly', points: '49,28 55,28 52,34', fill: '#555' },
              ]),
              options: [
                { text: '쓰레기는 쓰레기통에 버려요.', correct: true },
                { text: '여기에 종이를 쌓아 두세요.', feedback: '종이가 통 안으로 들어가는 화살표가 있어요.' },
                { text: '초록색 상자를 가져가세요.', feedback: '통 위의 종이와 화살표를 함께 봐요.' },
              ],
              explain: '맞아요! 통·종이·화살표 세 가지만으로 행동을 알려 줬어요. 픽토그램은 ‘무엇을 하라’는 행동도 전할 수 있어요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '작게 줄여도 보일까요?',
              question: '우리 반 로고를 이름표 구석에 아주 작게 넣으려고 해요. 작게 줄여도 알아보기 쉬운 로고는 어느 것일까요?',
              options: [
                { text: '굵은 모양 하나', visual: LOGO_SIMPLE, correct: true },
                { text: '가는 선이 많음', visual: LOGO_THIN, feedback: '가는 선은 작게 줄이면 뭉개져서 보이지 않아요.' },
                { text: '긴 글자만', visual: LOGO_WORDY, feedback: '긴 글자는 작게 줄이면 읽을 수 없어요.' },
              ],
              explain: '맞아요! 굵고 단순한 모양은 지우개만 하게 줄여도, 큰 현수막에 넣어도 잘 보여요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '흑백으로도 보일까요?',
              question: '학급 문집을 흑백으로 복사하려고 해요. 흑백이 되어도 알아보기 쉬운 로고는 어느 것일까요?',
              options: [
                { text: '모양이 분명함', visual: LOGO_SIMPLE, correct: true },
                { text: '연한 색 선이 많음', visual: LOGO_THIN, feedback: '연한 색은 흑백으로 바꾸면 거의 사라져요.' },
                { text: '작은 글자', visual: LOGO_WORDY, feedback: '작은 회색 글자는 흑백 복사에서 더 흐려져요.' },
              ],
              explain: '맞아요! 좋은 로고는 색이 없어도 모양만으로 알아볼 수 있어요. 디자이너도 흑백으로 먼저 그려 봐요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '따라 해도 될까요?',
              question: '유명한 운동화 회사 로고가 멋져서 우리 반 로고로 똑같이 그려 쓰려고 해요. 어떻게 생각하나요?',
              options: [
                { text: '따라 쓰면 안 돼요. 우리 반 모양을 새로 만들어요.', correct: true },
                { text: '멋진 로고니까 그대로 따라 그려 써도 돼요.', feedback: '로고는 만든 회사의 것이에요. 허락 없이 쓰면 안 돼요.' },
                { text: '모양은 그대로 두고 색만 바꾸면 괜찮아요.', feedback: '색만 바꾼 것도 따라 한 것이에요. 아이디어만 참고하고 새로 만들어요.' },
              ],
              explain: '맞아요! 로고는 그 회사나 단체를 나타내는 소중한 표시라서 법으로 보호받아요. 참고는 하되, 우리만의 로고를 만들어요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '색은 몇 가지?',
              question: '로고에 쓸 색은 몇 가지가 좋을까요?',
              options: [
                { text: '2~3가지로 정해 늘 똑같이 써요.', correct: true },
                { text: '무지개처럼 일곱 가지 이상 써요.', feedback: '색이 너무 많으면 복잡해 보이고 기억하기 어려워요.' },
                { text: '날마다 다른 색으로 바꿔요.', feedback: '로고 색이 계속 바뀌면 사람들이 같은 로고인지 헷갈려요.' },
              ],
              explain: '맞아요! 적은 색을 늘 똑같이 쓰면, 색만 봐도 “아, 그 반!” 하고 떠올라요.',
            },
          ],
        ],
      },
      {
        kind: 'order',
        title: '우리 반 로고 계획하기',
        question: '우리 반 로고를 만드는 순서를 맞춰 봐요.',
        items: [
          '우리 반의 특징(좋아하는 것, 반 이름, 약속)을 떠올린다.',
          '특징을 나타낼 상징(동물·식물·물건) 하나를 고른다.',
          '꼭 필요한 모양만 남겨 단순하게 스케치한다.',
          '작게 줄이고 흑백으로 바꿔 봐도 알아볼 수 있는지 시험한다.',
        ],
        hint: '생각하기 → 상징 고르기 → 단순하게 그리기 → 시험하기 순서예요.',
        explain: '좋아요! 디자이너도 이렇게 생각하고, 그리고, 시험하며 로고를 다듬어요. 교실에서 종이에 직접 그려 봐요.',
      },
      {
        kind: 'explain',
        title: '정리: 단순할수록 강해요',
        body: [
          '픽토그램과 로고는 꼭 필요한 모양만 남겨 한눈에 뜻을 전해요.',
          '작게 줄여도, 흑백으로 봐도 알아볼 수 있어야 좋은 로고예요. 색은 2~3가지로 정해 늘 똑같이 써요.',
          '다른 사람의 로고는 참고만 하고, 우리만의 모양을 새로 만들어요.',
        ],
      },
    ],
    outro: '단순하게, 한눈에! 이제 우리 반을 나타내는 멋진 로고를 직접 그려 볼 차례예요.',
    reward: { xp: 40, coins: 12 },
    runner: { type: 'steps' },
  },
];
