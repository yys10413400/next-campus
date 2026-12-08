import type { CharacterSpriteSpec } from '../core/types';

/** NPC 공통 스프라이트 규격 (임시). NPC 위치와 대사는 config/map.ts 에 있다. */
export const NPC_SPRITE: { sprite: CharacterSpriteSpec; colors: { top: string; bottom: string; hair: string } } = {
  sprite: {
    textureKey: 'npc-guide',
    src: null,
    frameWidth: 48,
    frameHeight: 80,
    displayScale: 1,
    rows: { down: 0, left: 1, right: 2, up: 3 },
    animations: {
      idle: { startColumn: 0, frames: 2, frameRate: 2, repeat: -1 },
      walk: { startColumn: 2, frames: 4, frameRate: 8, repeat: -1 },
    },
    footBody: { width: 28, height: 14 },
  },
  colors: { top: '#17324d', bottom: '#2b3d52', hair: '#3b2a1e' },
};
