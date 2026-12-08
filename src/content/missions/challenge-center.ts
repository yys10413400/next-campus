import type { MissionDef, MissionStep } from '../../core/types';

/**
 * 챌린지 센터 미션.
 * - 0과 1 비밀 암호: CS Unplugged ‘점 세기(이진수)’, ‘숫자로 그림 그리기(픽셀)’ 활동을 옮긴 것 (docs/CURRICULUM_RESEARCH.md).
 * - 카드 뒤집기 마술: CS Unplugged ‘패리티 마술’ (가로·세로 짝수 맞추기로 뒤집힌 카드 찾기).
 * 'random' 단계는 시작할 때마다 다른 문제를 뽑는다.
 */

type Bit = 0 | 1;

/** 점 카드 읽기: 카드 값 합 */
function valueOf(bits: Bit[]): number {
  return bits.reduce<number>((sum, b, i) => sum + (b ? 2 ** (bits.length - 1 - i) : 0), 0);
}

/** 카드 읽기 문제 */
function readCards(bits: Bit[]): MissionStep {
  const v = valueOf(bits);
  const up = bits.filter((b) => b).length;
  const asText = bits.join('');
  return {
    kind: 'choice',
    title: '점 카드 읽기',
    question: '앞면 카드의 점을 모두 더하면 몇일까요?',
    visual: { kind: 'bit-cards', bits },
    options: [
      { text: `${v}`, correct: true },
      { text: `${up}`, feedback: `${up}은 앞면 카드의 ‘장수’예요. 카드마다 점이 몇 개인지 더해요.` },
      { text: `${v + (bits[bits.length - 1] ? -1 : 1) * 2}`, feedback: '한 장씩 다시 더해 봐요. 오른쪽 카드부터 1, 2, 4, 8, 16이에요.' },
      { text: asText.replace(/^0+/, '') || '0', feedback: '0과 1을 그대로 읽으면 안 돼요. 앞면(1) 카드의 점 수를 더해야 해요.' },
    ],
    explain: `맞아요! ${bits
      .map((b, i) => (b ? 2 ** (bits.length - 1 - i) : 0))
      .filter((n) => n)
      .join(' + ')} = ${v}예요. 카드를 0과 1로 쓰면 ‘${asText}’ — 이것이 컴퓨터가 수를 적는 방법(이진수)이에요.`,
  };
}

/** 수 만들기 문제: n 을 5장 카드로. wrong 은 틀린 0·1 줄 */
function makeNumber(n: number, wrong: string[]): MissionStep {
  const right = n.toString(2).padStart(5, '0');
  const val = (s: string) => parseInt(s, 2);
  return {
    kind: 'choice',
    title: '카드로 수 만들기',
    question: `점 카드 5장(16·8·4·2·1)으로 ${n}을 만들려고 해요. 앞면은 1, 뒷면은 0이에요. 알맞은 것은 무엇일까요?`,
    visual: { kind: 'bit-cards', bits: [1, 1, 1, 1, 1] },
    options: [
      { text: right.split('').join(' '), correct: true },
      ...wrong.map((w) => ({ text: w.split('').join(' '), feedback: `이 카드들의 점을 더하면 ${val(w)}이에요. 가장 큰 카드부터 넣을 수 있는지 따져 봐요.` })),
    ],
    explain: `맞아요! ${right
      .split('')
      .map((c, i) => (c === '1' ? 16 / 2 ** i : 0))
      .filter((x) => x)
      .join(' + ')} = ${n}. 큰 카드부터 ‘넣을까, 뺄까?’를 차례로 정하면 어떤 수든 만들 수 있어요.`,
  };
}

/** 픽셀 그림의 한 줄 적기 */
function pixelRow(name: string, rows: string[], row: number, wrong: [string, string][]): MissionStep {
  return {
    kind: 'choice',
    title: '그림을 0과 1로',
    question: `이 ${name} 그림에서 칠한 칸은 1, 빈칸은 0이에요. 위에서 ${row + 1}번째 줄을 0과 1로 쓰면 무엇일까요?`,
    visual: { kind: 'pixels', rows },
    options: [{ text: rows[row].split('').join(' '), correct: true }, ...wrong.map(([t, f]) => ({ text: t.split('').join(' '), feedback: f }))],
    explain: '맞아요! 컴퓨터 화면의 사진도 이렇게 아주 작은 칸(픽셀)으로 나뉘고, 칸마다 색을 숫자로 적어서 저장해요.',
  };
}

const flip = (s: string) => s.replace(/[01]/g, (c) => (c === '1' ? '0' : '1'));

const HEART = ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000'];
const HOUSE = ['0001000', '0011100', '0111110', '1111111', '0100010', '0101010', '0111110'];
const SMILE = ['0111110', '1000001', '1010101', '1000001', '1011101', '1000001', '0111110'];
const ARROW = ['0001000', '0011100', '0101010', '1001001', '0001000', '0001000', '0001000'];

const FLIP_FB = '0과 1이 거꾸로 됐어요. 칠한 칸이 1이에요.';

/* ── 카드 뒤집기 마술 (CS 언플러그드 ‘패리티 마술’) ─────────── */

/** 가로줄·세로줄마다 색 카드(1)가 짝수가 되도록 마지막 칸과 마지막 줄을 더한다 */
function withParity(base: string[]): string[] {
  const rows = base.map((r) => r + ([...r].filter((c) => c === '1').length % 2 ? '1' : '0'));
  const cols = rows[0].length;
  let last = '';
  for (let x = 0; x < cols; x++) last += rows.filter((r) => r[x] === '1').length % 2 ? '1' : '0';
  return [...rows, last];
}

/** (x, y) 카드 한 장을 뒤집는다 */
function flipAt(rows: string[], x: number, y: number): string[] {
  return rows.map((r, j) => (j === y ? r.slice(0, x) + (r[x] === '1' ? '0' : '1') + r.slice(x + 1) : r));
}

/** 뒤집힌 카드 찾기 문제 */
function findFlipped(base: string[], x: number, y: number, title: string): MissionStep {
  return {
    kind: 'pick-cell',
    title,
    question: '마술사가 눈을 감은 사이 친구가 카드 한 장을 뒤집었어요. 뒤집힌 카드를 찾아 눌러요.',
    rows: flipAt(withParity(base), x, y),
    answer: { x, y },
    extraLine: true,
    retry: '가로줄마다 색 카드를 세어 홀수인 줄을 찾고, 세로줄도 똑같이 세어 봐요.',
    hint: '색 카드가 홀수인 가로줄 하나와 세로줄 하나가 있어요. 두 줄이 만나는 카드가 뒤집힌 카드예요.',
    explain: '마술의 비밀은 ‘짝수 맞추기’예요. 한 장이 뒤집히면 그 카드가 있는 가로줄과 세로줄만 홀수가 돼요.',
  };
}

/** 줄 끝에 놓을 카드 고르기 */
function parityCard(row: string): MissionStep {
  const n = [...row].filter((c) => c === '1').length;
  const odd = n % 2 === 1;
  return {
    kind: 'choice',
    title: '짝수 맞추기',
    question: `이 가로줄에는 칠한 칸(색 카드)이 ${n}장 있어요. 마술사는 줄 끝에 카드를 한 장 더 놓아 색 카드를 짝수로 맞춰요. 어떤 카드를 놓아야 할까요?`,
    visual: { kind: 'pixels', rows: [row] },
    options: [
      { text: '색 면이 보이게', correct: odd, feedback: odd ? undefined : `${n}장에 한 장을 더하면 ${n + 1}장, 홀수가 돼요.` },
      { text: '뒷면이 보이게', correct: !odd, feedback: odd ? `그러면 색 카드가 ${n}장 그대로라 홀수예요.` : undefined },
      { text: '아무 카드나 괜찮아요', feedback: '아무 카드나 놓으면 짝수가 깨질 수 있어요. 색 카드 수를 세어 봐요.' },
    ],
    explain: `맞아요! ${odd ? `${n} + 1 = ${n + 1}` : `${n}장 그대로`}, 짝수가 됐어요. 마술사는 가로줄과 세로줄마다 이렇게 카드를 더해 둬요.`,
  };
}

export const CHALLENGE_CENTER_MISSIONS: MissionDef[] = [
  {
    id: 'challenge-center.binary',
    buildingId: 'challenge-center',
    grades: [4, 5, 6],
    title: '0과 1 비밀 암호',
    summary: '점 카드를 뒤집어 0과 1만으로 수를 만들고, 그림도 0과 1로 바꿔 봐요. 컴퓨터가 정보를 적는 방법이에요.',
    aiKind: 'rule-sim',
    minutes: 10,
    goals: [
      '컴퓨터가 0과 1(이진수)로 정보를 나타낸다는 것을 알아요.',
      '점 카드로 이진수를 읽고, 수를 이진수로 바꿔요.',
      '그림도 0과 1로 바꿀 수 있다는 것을 알아요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '컴퓨터의 비밀 언어',
        body: [
          '컴퓨터 속에서는 전기가 ‘흐른다·안 흐른다’ 두 가지만 있어요. 그래서 컴퓨터는 모든 것을 1(켜짐)과 0(꺼짐)으로 적어요.',
          '점 카드를 보세요. 오른쪽부터 점이 1개, 2개, 4개, 8개, 16개 — 왼쪽으로 갈수록 두 배씩 많아져요.',
          '카드 앞면(점이 보임)은 1, 뒷면은 0이에요. 앞면 카드의 점을 더하면 그 0과 1이 나타내는 수가 돼요. 이렇게 0과 1로 수를 적는 방법을 ‘이진수’라고 해요.',
        ],
        visual: { kind: 'bit-cards', bits: [1, 1, 1, 1, 1] },
      },
      {
        kind: 'random',
        variants: [[readCards([0, 1, 0, 1, 1])], [readCards([1, 0, 0, 1, 0])], [readCards([0, 0, 1, 1, 1])], [readCards([1, 1, 0, 0, 1])]],
      },
      {
        kind: 'random',
        variants: [
          [makeNumber(13, ['01011', '11010'])],
          [makeNumber(20, ['10010', '01100'])],
          [makeNumber(9, ['01010', '10001'])],
          [makeNumber(22, ['10101', '11010'])],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '가장 큰 수',
              question: '점 카드 5장을 모두 앞면으로 하면 몇이 될까요? 5장으로 만들 수 있는 가장 큰 수예요.',
              visual: { kind: 'bit-cards', bits: [1, 1, 1, 1, 1] },
              options: [
                { text: '31', correct: true },
                { text: '32', feedback: '16 + 8 + 4 + 2 + 1을 차례로 더해 봐요.' },
                { text: '5', feedback: '5는 카드 장수예요. 점의 수를 더해요.' },
              ],
              explain: '맞아요! 16 + 8 + 4 + 2 + 1 = 31이에요. 그래서 5장으로는 0부터 31까지 32가지 수를 나타낼 수 있어요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '다음 카드',
              question: '점 카드를 한 장 더 만들어 왼쪽에 놓으려고 해요. 새 카드에는 점이 몇 개 있어야 할까요?',
              visual: { kind: 'bit-cards', bits: [1, 1, 1, 1, 1] },
              options: [
                { text: '32개', correct: true },
                { text: '20개', feedback: '카드는 왼쪽으로 갈 때마다 몇 배가 되는지 살펴봐요.' },
                { text: '17개', feedback: '1, 2, 4, 8, 16 … 하나씩 더하는 게 아니라 두 배씩 커져요.' },
              ],
              explain: '맞아요! 16의 두 배인 32개예요. 카드가 한 장 늘 때마다 나타낼 수 있는 수가 두 배로 많아져요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '1 더하기',
              question: '지금 카드가 나타내는 수는 7이에요. 8을 만들려면 카드를 어떻게 바꿔야 할까요?',
              visual: { kind: 'bit-cards', bits: [0, 0, 1, 1, 1] },
              options: [
                { text: '8점 카드를 앞면으로, 4·2·1점 카드를 모두 뒷면으로 바꿔요.', correct: true },
                { text: '1점 카드를 한 장 더 앞면으로 해요.', feedback: '1점 카드는 한 장뿐이고 이미 앞면이에요.' },
                { text: '16점 카드를 앞면으로 바꿔요.', feedback: '그러면 16 + 7 = 23이 돼요.' },
              ],
              explain: '맞아요! 0 0 1 1 1(7)에 1을 더하면 0 1 0 0 0(8)이 돼요. 자동차 계기판의 숫자가 9에서 10으로 넘어가는 것과 비슷해요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [pixelRow('하트', HEART, 4, [[flip(HEART[4]), FLIP_FB], ['1111111', '그 줄의 양 끝 칸은 비어 있어요.']])],
          [pixelRow('집', HOUSE, 5, [[flip(HOUSE[5]), FLIP_FB], ['0100010', '그 줄 가운데에 칠한 칸(문 손잡이 자리)이 하나 더 있어요.']])],
          [pixelRow('웃는 얼굴', SMILE, 2, [[flip(SMILE[2]), FLIP_FB], ['1000001', '그 줄에는 눈 두 개와 코가 있어요. 칠한 칸을 다시 세어 봐요.']])],
          [pixelRow('화살표', ARROW, 2, [[flip(ARROW[2]), FLIP_FB], ['0011100', '그건 2번째 줄이에요. 한 줄 아래를 봐요.']])],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '숫자로 그린 그림',
              question: '친구가 0과 1로 그림 암호를 보냈어요. 1을 칠하면 어떤 그림이 될까요?',
              visual: { kind: 'pixels', rows: HEART, showCode: true, showImage: false },
              options: [{ text: '하트', correct: true }, { text: '집', feedback: '맨 위 줄에 칠한 칸이 두 덩어리예요.' }, { text: '화살표', feedback: '아래로 갈수록 칠한 칸이 줄어들어 뾰족해져요.' }],
              explain: '맞아요, 하트예요! 0과 1만 알면 멀리 있는 친구도 똑같은 그림을 그릴 수 있어요. 사진을 보낼 때도 컴퓨터는 이렇게 숫자를 보내요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '숫자로 그린 그림',
              question: '친구가 0과 1로 그림 암호를 보냈어요. 1을 칠하면 어떤 그림이 될까요?',
              visual: { kind: 'pixels', rows: HOUSE, showCode: true, showImage: false },
              options: [{ text: '집', correct: true }, { text: '하트', feedback: '맨 위 줄에는 칠한 칸이 하나뿐이에요. 뾰족한 지붕 같아요.' }, { text: '웃는 얼굴', feedback: '위쪽이 점점 넓어지는 세모 모양이 있어요.' }],
              explain: '맞아요, 지붕과 문이 있는 집이에요! 0과 1만 알면 멀리 있는 친구도 똑같은 그림을 그릴 수 있어요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '숫자로 그린 그림',
              question: '친구가 0과 1로 그림 암호를 보냈어요. 1을 칠하면 어떤 그림이 될까요?',
              visual: { kind: 'pixels', rows: ARROW, showCode: true, showImage: false },
              options: [{ text: '위쪽 화살표', correct: true }, { text: '하트', feedback: '아래쪽 세 줄은 가운데 한 칸만 칠해요. 막대 모양이에요.' }, { text: '집', feedback: '아래쪽에 넓은 벽이 없어요. 가운데 막대만 있어요.' }],
              explain: '맞아요, 위를 가리키는 화살표예요! 0과 1만 알면 멀리 있는 친구도 똑같은 그림을 그릴 수 있어요.',
            },
          ],
        ],
      },
      {
        kind: 'explain',
        title: '정리: 모든 것이 0과 1',
        body: [
          '수, 그림, 글자, 음악, 영상 — 컴퓨터는 모두 0과 1로 바꿔서 저장하고 보내요.',
          '0이나 1 하나를 ‘비트’라고 해요. 비트가 많을수록 더 큰 수, 더 선명한 사진, 더 많은 색을 나타낼 수 있어요.',
          '오늘 쓴 점 카드와 숫자 그림은 컴퓨터 과학자들이 만든 ‘컴퓨터 없이 배우는 컴퓨터 과학(CS 언플러그드)’ 활동이에요. 교실에서 종이 카드로도 해 봐요!',
        ],
      },
    ],
    outro: '0과 1 암호를 풀었어요! 이제 컴퓨터의 비밀 언어를 읽을 수 있어요.',
    reward: { xp: 50, coins: 15 },
    runner: { type: 'steps' },
  },
  {
    id: 'challenge-center.parity-magic',
    buildingId: 'challenge-center',
    grades: [4, 5, 6],
    title: '카드 뒤집기 마술: 틀린 곳 찾기',
    summary: '친구가 몰래 뒤집은 카드 한 장을 단숨에 찾아내는 마술! 컴퓨터가 데이터 오류를 찾는 비밀을 배워요.',
    aiKind: 'rule-sim',
    minutes: 10,
    goals: [
      '데이터가 보내지는 동안 바뀔(오류) 수 있다는 것을 알아요.',
      '짝수 맞추기(패리티)로 바뀐 곳을 찾아요.',
      '바코드·QR코드처럼 오류를 찾는 기술이 어디에 쓰이는지 알아요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '마술사의 비밀',
        body: [
          '마술사가 카드를 늘어놓고, 마지막에 “조금 더 어렵게!” 하며 가로 한 줄, 세로 한 줄을 더 놓아요.',
          '그다음 눈을 감은 사이 친구가 카드 한 장을 뒤집어요. 마술사는 눈을 뜨자마자 그 카드를 찾아내요!',
          '비밀은 마술사가 더한 카드에 있어요. 마술사는 가로줄과 세로줄마다 색 카드가 늘 짝수가 되도록 카드를 더해 뒀어요. 이것을 ‘패리티(짝수 맞추기)’라고 해요.',
        ],
      },
      {
        kind: 'random',
        variants: [[parityCard('10110')], [parityCard('11000')], [parityCard('11111')], [parityCard('01100')]],
      },
      {
        kind: 'random',
        variants: [
          [findFlipped(['1010', '0110', '1101', '0011'], 2, 1, '마술 도전: 작은 판')],
          [findFlipped(['1100', '0101', '1011', '0010'], 0, 2, '마술 도전: 작은 판')],
          [findFlipped(['0111', '1001', '0100', '1110'], 3, 3, '마술 도전: 작은 판')],
        ],
      },
      {
        kind: 'random',
        variants: [
          [findFlipped(['10110', '01101', '11000', '00111', '10011'], 3, 2, '마술 도전: 큰 판')],
          [findFlipped(['01010', '11100', '00101', '10011', '01110'], 1, 4, '마술 도전: 큰 판')],
          [findFlipped(['11001', '00110', '10101', '01011', '11100'], 4, 0, '마술 도전: 큰 판')],
          [findFlipped(['00111', '10100', '01011', '11010', '00101'], 5, 3, '마술 도전: 큰 판 (더한 카드)')],
        ],
      },
      {
        kind: 'choice',
        title: '두 장이 뒤집히면?',
        question: '친구가 같은 가로줄에 있는 카드 두 장을 뒤집었어요. 마술사는 어떻게 될까요?',
        options: [
          { text: '가로줄은 다시 짝수가 돼서, 어느 카드인지 정확히 찾기 어려워요.', correct: true },
          { text: '두 장 모두 쉽게 찾아요.', feedback: '같은 줄에서 두 장이 바뀌면 그 줄은 홀수 → 짝수로 돌아와요. 가로줄 단서가 사라져요.' },
          { text: '카드가 저절로 원래대로 돌아가요.', feedback: '카드는 그대로예요. 단서가 줄어드는 것이 문제예요.' },
        ],
        explain: '맞아요! 이 마술은 한 장이 바뀌었을 때 가장 잘 통해요. 그래서 실제 컴퓨터는 더 많은 검사용 정보를 붙여 여러 곳의 오류도 찾아요.',
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '어디에 쓰일까요?',
              question: '물건 바코드의 맨 끝 숫자는 무엇을 하는 숫자일까요?',
              options: [
                { text: '앞 숫자들이 바르게 읽혔는지 확인하는 검사 숫자예요.', correct: true },
                { text: '물건 가격이에요.', feedback: '가격은 가게 컴퓨터에 따로 저장돼요.' },
                { text: '아무 뜻 없는 장식이에요.', feedback: '맨 끝 숫자는 앞 숫자들로 계산해서 정해요.' },
              ],
              explain: '맞아요! 계산대에서 바코드가 잘못 읽히면 검사 숫자가 맞지 않아 “삑” 다시 읽어요. 카드 마술과 같은 원리예요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '어디에 쓰일까요?',
              question: 'QR코드는 일부가 더럽거나 찢어져도 읽힐 때가 많아요. 왜 그럴까요?',
              options: [
                { text: '오류를 찾고 고칠 수 있는 여분의 정보가 함께 들어 있어서요.', correct: true },
                { text: '휴대폰이 빠진 부분을 마음대로 지어내서요.', feedback: '지어내는 게 아니라, 미리 넣어 둔 검사용 정보로 되살려요.' },
                { text: 'QR코드는 절대 찢어지지 않아서요.', feedback: '종이 QR코드도 찢어질 수 있어요.' },
              ],
              explain: '맞아요! 마술사가 더한 카드처럼, QR코드에도 오류를 찾고 고치는 정보가 들어 있어요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '어디에 쓰일까요?',
              question: '사진을 인터넷으로 보낼 때 0과 1 하나가 바뀌면 어떻게 될까요?',
              options: [
                { text: '컴퓨터가 검사용 정보로 오류를 알아채고, 다시 보내 달라고 하거나 고쳐요.', correct: true },
                { text: '아무도 알 수 없어요.', feedback: '컴퓨터는 검사용 정보를 함께 보내서 바뀐 것을 알아챌 수 있어요.' },
                { text: '사진이 영원히 사라져요.', feedback: '오류를 찾으면 다시 받거나 고칠 수 있어요.' },
              ],
              explain: '맞아요! 0과 1은 전선이나 전파를 지나며 가끔 바뀌어요. 컴퓨터는 패리티 같은 방법으로 오류를 찾아 바로잡아요.',
            },
          ],
        ],
      },
      {
        kind: 'explain',
        title: '정리: 오류를 찾는 컴퓨터',
        body: [
          '데이터는 보내고 저장하는 동안 가끔 바뀌어요. 이것을 ‘오류’라고 해요.',
          '마술사처럼 검사용 정보(패리티)를 더해 두면, 바뀐 곳을 찾아 고칠 수 있어요.',
          '교실에서 종이 카드 36장으로 친구에게 이 마술을 보여 줘 봐요! (CS 언플러그드 활동)',
        ],
      },
    ],
    outro: '카드 마술 성공! 여러분은 이제 컴퓨터가 오류를 찾는 비밀을 알아요.',
    reward: { xp: 50, coins: 15 },
    runner: { type: 'steps' },
  },
];
