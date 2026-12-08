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

/**
 * 학생이 고를 수 있는 아바타. 모두 같은 그림체·규격(hdSprite)이고 이름은 옷으로 부른다.
 * placeholderColors 는 그림 파일이 없을 때 쓰는 임시 도형 색이다.
 */
export const AVATARS: AvatarDef[] = [
  {
    id: 'avatar-01',
    name: '초록 점퍼',
    placeholderColors: { top: '#1f8a8a', bottom: '#1d2f4f', hair: '#2b2118' },
    sprite: hdSprite('avatar-01', 'assets/characters/avatar-01.png'),
  },
  {
    id: 'avatar-02',
    name: '빨간 후드',
    placeholderColors: { top: '#d0503f', bottom: '#7ea0c8', hair: '#1c1414' },
    sprite: hdSprite('avatar-02', 'assets/characters/avatar-02.png'),
  },
  {
    id: 'avatar-03',
    name: '노란 맨투맨',
    placeholderColors: { top: '#e0a23a', bottom: '#b49a6c', hair: '#1a1a1a' },
    sprite: hdSprite('avatar-03', 'assets/characters/avatar-03.png'),
  },
  {
    id: 'avatar-04',
    name: '보라 카디건',
    placeholderColors: { top: '#a58fd0', bottom: '#2a3554', hair: '#6b4426' },
    sprite: hdSprite('avatar-04', 'assets/characters/avatar-04.png'),
  },
  {
    id: 'avatar-05',
    name: '하늘 후드',
    placeholderColors: { top: '#7cc0e8', bottom: '#222428', hair: '#8a6a48' },
    sprite: hdSprite('avatar-05', 'assets/characters/avatar-05.png'),
  },
  {
    id: 'avatar-06',
    name: '주황 바람막이',
    placeholderColors: { top: '#ee7a2c', bottom: '#2f4a32', hair: '#141010' },
    sprite: hdSprite('avatar-06', 'assets/characters/avatar-06.png'),
  },
];

export const DEFAULT_AVATAR_ID = AVATARS[0].id;

export function isAvatarId(id: string): boolean {
  return AVATARS.some((a) => a.id === id);
}

export function getAvatar(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
