import type { AvatarDef, CharacterSpriteSpec } from '../core/types';

/**
 * 캐릭터 스프라이트 규격 (임시값 — docs/ASSET_GUIDE.md 참고).
 * 최종 스프라이트시트가 오면 src 와 frameWidth/Height, 프레임 수만 바꾸면 된다.
 * 시트 배치: 행 = 방향, 열 = [대기 프레임들][걷기 프레임들]
 */
const baseSprite = (textureKey: string, src: string | null = null): CharacterSpriteSpec => ({
  textureKey,
  src,
  frameWidth: 48,
  frameHeight: 80,
  displayScale: 1,
  rows: { down: 0, left: 1, right: 2, up: 3 },
  animations: {
    idle: { startColumn: 0, frames: 2, frameRate: 2, repeat: -1 },
    walk: { startColumn: 2, frames: 4, frameRate: 8, repeat: -1 },
  },
  footBody: { width: 24, height: 12 },
});

/**
 * 고화질 스프라이트 규격 (렌더 그림체, docs/ASSET_GUIDE.md 12-1절).
 * 2배 해상도(96×160)로 그리고 0.5배로 표시 → 화면에서는 48×80 으로 지금과 같은 크기.
 * 시트 960×640 = 10열(대기 4 + 걷기 6) × 4행.
 */
const hdSprite = (textureKey: string, src: string): CharacterSpriteSpec => ({
  ...baseSprite(textureKey, src),
  frameWidth: 96,
  frameHeight: 160,
  displayScale: 0.5,
  animations: {
    idle: { startColumn: 0, frames: 4, frameRate: 4, repeat: -1 },
    walk: { startColumn: 4, frames: 6, frameRate: 10, repeat: -1 },
  },
});

export const AVATARS: AvatarDef[] = [
  {
    id: 'avatar-01',
    name: '크리에이터 A',
    placeholderColors: { top: '#1f8a8a', bottom: '#1d2f4f', hair: '#2b2118' },
    sprite: hdSprite('avatar-01', 'assets/characters/avatar-01.png'),
  },
  {
    id: 'avatar-02',
    name: '크리에이터 B',
    placeholderColors: { top: '#f2f4f5', bottom: '#3b4a5c', hair: '#4a3020' },
    sprite: baseSprite('avatar-02'),
  },
  {
    id: 'avatar-03',
    name: '크리에이터 C',
    placeholderColors: { top: '#e0a23a', bottom: '#263a52', hair: '#1a1a1a' },
    sprite: baseSprite('avatar-03'),
  },
];

export const DEFAULT_AVATAR_ID = AVATARS[0].id;

export function getAvatar(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
