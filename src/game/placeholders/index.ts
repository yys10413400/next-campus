import Phaser from 'phaser';
import { AVATARS } from '../../config/characters';
import { BUILDINGS } from '../../config/buildings';
import { CAMPUS_MAP } from '../../config/map';
import { NPC_SPRITE } from '../../config/npcs';
import { PROP_ART } from '../../config/props';
import type { CharacterSpriteSpec } from '../../core/types';
import { paintCharacterSheet, sheetSize, type CharacterColors } from './paintCharacter';
import { paintBench, paintBuilding, paintBuildingApron, paintGround, paintLamp, paintPlanter, paintScreen, paintTree } from './paintScenery';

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
      BUILDINGS.forEach((b) => paintBuildingApron(ctx, b, b.apron === undefined ? CAMPUS_MAP.groundStyle.buildingApron : b.apron));
    });
  }
  for (const b of BUILDINGS) {
    canvasTexture(scene, b.visual.textureKey, b.visual.width, b.visual.height, (ctx) => paintBuilding(ctx, b));
  }
  for (const a of AVATARS) ensureCharacterTexture(scene, a.sprite, a.placeholderColors);
  ensureCharacterTexture(scene, NPC_SPRITE.sprite, NPC_SPRITE.colors);

  // 소품: 그림 파일이 없으면 config/props.ts 의 표시 크기로 임시 도형을 그린다
  const painters: Record<string, (ctx: CanvasRenderingContext2D, w: number, h: number) => void> = {
    tree: paintTree,
    'tree-round': paintTree,
    'tree-pine': paintTree,
    'tree-ginkgo': paintTree,
    bench: paintBench,
    bikerack: paintBench,
    lamp: paintLamp,
    signpost: paintLamp,
    streetlamp: paintLamp,
    picnic: paintBench,
    screen: paintScreen,
  };
  for (const [kind, art] of Object.entries(PROP_ART)) {
    const paint = painters[kind] ?? paintPlanter;
    canvasTexture(scene, art.textureKey, art.width, art.height, (ctx) => paint(ctx, art.width, art.height));
  }
}
