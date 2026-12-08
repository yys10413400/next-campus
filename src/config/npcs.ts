import type { CharacterSpriteSpec } from '../core/types';

/**
 * NPC 공통 스프라이트 규격. NPC 위치와 대사는 config/map.ts 에 있다.
 * 고화질 시트 960×640 (96×160 칸, 0.5배 표시 = 아바타와 같은 규격). 안내원은 서 있기만 해서
 * 모든 행이 정면 그림이고, 대기 4칸은 아주 작은 숨쉬기, 걷기 칸은 정면 그림 그대로다.
 */
export const NPC_SPRITE: { sprite: CharacterSpriteSpec; colors: { top: string; bottom: string; hair: string } } = {
  sprite: {
    textureKey: 'npc-guide',
    src: 'assets/npcs/guide.png',
    frameWidth: 96,
    frameHeight: 160,
    displayScale: 0.5,
    rows: { down: 0, left: 1, right: 2, up: 3 },
    animations: {
      idle: { startColumn: 0, frames: 4, frameRate: 3, repeat: -1 },
      walk: { startColumn: 4, frames: 6, frameRate: 10, repeat: -1 },
    },
    footBody: { width: 28, height: 14 },
  },
  colors: { top: '#17324d', bottom: '#2b3d52', hair: '#3b2a1e' },
};
