import Phaser from 'phaser';
import { AVATARS } from '../../config/characters';
import { BUILDINGS } from '../../config/buildings';
import { CAMPUS_MAP } from '../../config/map';
import { NPC_SPRITE } from '../../config/npcs';
import type { CharacterSpriteSpec } from '../../core/types';
import { paintCharacterSheet, sheetSize, type CharacterColors } from './paintCharacter';
import { paintBench, paintBuilding, paintBuildingApron, paintGround, paintPlanter, paintScreen, paintTree } from './paintScenery';

/** 임시 소품 텍스처 크기 (최종 이미지 도입 시 config/assets 로 이동 예정) */
export const PROP_TEXTURES = {
  tree: { key: 'prop-tree', width: 64, height: 100 },
  bench: { key: 'prop-bench', width: 80, height: 34 },
  planter: { key: 'prop-planter', width: 90, height: 46 },
  screen: { key: 'prop-screen', width: 300, height: 190 },
} as const;

function canvasTexture(scene: Phaser.Scene, key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  paint(tex.context);
  tex.refresh();
}

export function ensureCharacterTexture(scene: Phaser.Scene, spec: CharacterSpriteSpec, colors: CharacterColors) {
  if (scene.textures.exists(spec.textureKey)) return;
  const { cols, width, height } = sheetSize(spec);
  const tex = scene.textures.createCanvas(spec.textureKey, width, height);
  if (!tex) return;
  paintCharacterSheet(tex.context, spec, colors);
  tex.refresh();
  // 스프라이트시트처럼 번호 프레임을 등록 (로드한 시트와 같은 방식으로 쓰기 위해)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < cols; c++) {
      tex.add(r * cols + c, 0, c * spec.frameWidth, r * spec.frameHeight, spec.frameWidth, spec.frameHeight);
    }
  }
}

/**
 * 로드되지 않은(아직 제작 전인) 리소스를 임시 도형으로 채운다.
 * needGround: 바닥을 재질 타일로 그릴 수 없을 때만 맵 크기의 임시 바닥 캔버스를 만든다 (메모리 절약).
 */
export function ensurePlaceholderTextures(scene: Phaser.Scene, needGround = true) {
  if (needGround) {
    canvasTexture(scene, CAMPUS_MAP.background.textureKey, CAMPUS_MAP.width, CAMPUS_MAP.height, (ctx) => {
      paintGround(ctx, CAMPUS_MAP);
      BUILDINGS.forEach((b) => paintBuildingApron(ctx, b, CAMPUS_MAP.groundStyle.buildingApron));
    });
  }
  for (const b of BUILDINGS) {
    canvasTexture(scene, b.visual.textureKey, b.visual.width, b.visual.height, (ctx) => paintBuilding(ctx, b));
  }
  for (const a of AVATARS) ensureCharacterTexture(scene, a.sprite, a.placeholderColors);
  ensureCharacterTexture(scene, NPC_SPRITE.sprite, NPC_SPRITE.colors);

  const p = PROP_TEXTURES;
  canvasTexture(scene, p.tree.key, p.tree.width, p.tree.height, (ctx) => paintTree(ctx, p.tree.width, p.tree.height));
  canvasTexture(scene, p.bench.key, p.bench.width, p.bench.height, (ctx) => paintBench(ctx, p.bench.width, p.bench.height));
  canvasTexture(scene, p.planter.key, p.planter.width, p.planter.height, (ctx) => paintPlanter(ctx, p.planter.width, p.planter.height));
  canvasTexture(scene, p.screen.key, p.screen.width, p.screen.height, (ctx) => paintScreen(ctx, p.screen.width, p.screen.height));
}
