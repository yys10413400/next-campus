/** 두 색의 명도 대비 비율 (WCAG 2 계산식, 1~21). 4.5 이상이면 보통 글자도 잘 읽힌다. */
function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const [r, g, b] = v.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** 학생에게 보여 줄 잘 보임 정도 (별 1~3개 + 말) */
export function readability(ratio: number): { stars: number; word: string } {
  if (ratio >= 7) return { stars: 3, word: '아주 잘 보여요' };
  if (ratio >= 4.5) return { stars: 2, word: '잘 보여요' };
  if (ratio >= 3) return { stars: 1, word: '큰 글자만 겨우 보여요' };
  return { stars: 0, word: '거의 안 보여요' };
}
