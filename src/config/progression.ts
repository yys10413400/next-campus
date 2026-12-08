/**
 * 경험치(XP)와 레벨. 코인은 별도 재화로 이 파일과 무관하다.
 * 레벨은 "얼마나 많이 활동했는지"만 나타내며 능력 평가로 쓰지 않는다.
 */
export const LEVEL_XP_TABLE = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

export function levelFromXp(xp: number): { level: number; current: number; next: number | null } {
  let level = 1;
  for (let i = 0; i < LEVEL_XP_TABLE.length; i++) {
    if (xp >= LEVEL_XP_TABLE[i]) level = i + 1;
  }
  const base = LEVEL_XP_TABLE[level - 1];
  const nextXp = LEVEL_XP_TABLE[level] ?? null;
  return { level, current: xp - base, next: nextXp === null ? null : nextXp - base };
}

export const STARTING_WALLET = { xp: 0, coins: 0 };
