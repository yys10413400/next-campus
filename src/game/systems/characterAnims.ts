import Phaser from 'phaser';
import type { CharacterSpriteSpec, Direction } from '../../core/types';

const DIRS: Direction[] = ['down', 'left', 'right', 'up'];

export const animKey = (textureKey: string, state: 'idle' | 'walk', dir: Direction) => `${textureKey}:${state}:${dir}`;

/**
 * 방향별 대기/걷기 애니메이션 등록. 프레임 수와 속도는 설정에서 읽는다.
 * 시트의 열 개수는 실제 텍스처 너비로 계산하므로, 최종 시트의 열이 더 많아도 동작한다.
 */
export function registerCharacterAnims(scene: Phaser.Scene, spec: CharacterSpriteSpec) {
  const src = scene.textures.get(spec.textureKey).getSourceImage() as { width: number };
  const cols = Math.max(1, Math.floor(src.width / spec.frameWidth));
  for (const dir of DIRS) {
    const row = spec.rows[dir];
    for (const state of ['idle', 'walk'] as const) {
      const a = spec.animations[state];
      const key = animKey(spec.textureKey, state, dir);
      if (scene.anims.exists(key)) continue;
      scene.anims.create({
        key,
        frames: Array.from({ length: a.frames }, (_, i) => ({ key: spec.textureKey, frame: row * cols + a.startColumn + i })),
        frameRate: a.frameRate,
        repeat: a.repeat,
      });
    }
  }
}
