import { useEffect, useRef } from 'react';
import type { AvatarDef } from '../../core/types';
import { paintCharacterSheet, sheetSize } from '../../game/placeholders/paintCharacter';

/** 아바타 정면 대기 프레임 미리보기. 최종 스프라이트가 있으면 그 이미지를 자른다. */
export default function AvatarPreview({ avatar, scale = 1.5 }: { avatar: AvatarDef; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = avatar.sprite;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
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
  }, [avatar, s]);

  return <canvas ref={ref} width={s.frameWidth * scale} height={s.frameHeight * scale} aria-hidden="true" />;
}
