import { useEffect, useRef } from 'react';
import type { AvatarDef } from '../../core/types';
import { paintCharacterSheet, sheetSize } from '../../game/placeholders/paintCharacter';

/**
 * 아바타 정면 대기 프레임 미리보기. 최종 스프라이트가 있으면 그 이미지를 자른다.
 * 화면 크기 = 게임 속 표시 크기(frame × displayScale) × scale.
 * 고해상도 화면에서 흐리지 않도록 캔버스 내부 해상도는 화면 픽셀 밀도만큼 키운다.
 */
export default function AvatarPreview({ avatar, scale = 1.5 }: { avatar: AvatarDef; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = avatar.sprite;
  const cssW = Math.round(s.frameWidth * s.displayScale * scale);
  const cssH = Math.round(s.frameHeight * s.displayScale * scale);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sx = s.animations.idle.startColumn * s.frameWidth;
    const sy = s.rows.down * s.frameHeight;
    const draw = (src: CanvasImageSource) => ctx.drawImage(src, sx, sy, s.frameWidth, s.frameHeight, 0, 0, canvas.width, canvas.height);

    const drawPlaceholder = () => {
      const { width, height } = sheetSize(s);
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      paintCharacterSheet(off.getContext('2d')!, s, avatar.placeholderColors);
      draw(off);
    };

    if (s.src) {
      const img = new Image();
      img.onload = () => draw(img);
      img.onerror = drawPlaceholder;
      img.src = s.src;
    } else {
      drawPlaceholder();
    }
  }, [avatar, s, cssW, cssH]);

  return <canvas ref={ref} style={{ width: cssW, height: cssH }} aria-hidden="true" />;
}
