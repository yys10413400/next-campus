import { useEffect, useRef } from 'react';
import type { AvatarDef, Direction } from '../../core/types';
import { paintCharacterSheet, sheetSize } from '../../game/placeholders/paintCharacter';

/** 걸어 보기 미리보기에서 도는 방향 순서 (앞 → 오른쪽 → 뒤 → 왼쪽) */
const TURN: Direction[] = ['down', 'right', 'up', 'left'];
/** 한 방향에서 걷기 한 바퀴를 몇 번 보여 줄지 */
const CYCLES_PER_DIR = 2;

/**
 * 아바타 미리보기. 최종 스프라이트가 있으면 그 이미지를 자르고, 없으면 임시 도형을 그린다.
 * 화면 크기 = 게임 속 표시 크기(frame × displayScale) × scale.
 * walk 를 켜면 네 방향으로 돌아가며 걷는 모습을 보여 준다 (게임과 같은 프레임·속도).
 * 고해상도 화면에서 흐리지 않도록 캔버스 내부 해상도는 화면 픽셀 밀도만큼 키운다.
 */
export default function AvatarPreview({ avatar, scale = 1.5, walk = false }: { avatar: AvatarDef; scale?: number; walk?: boolean }) {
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

    let sheet: CanvasImageSource | null = null;
    let timer = 0;
    let cancelled = false;

    const drawFrame = (dir: Direction, column: number) => {
      if (!sheet) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(sheet, column * s.frameWidth, s.rows[dir] * s.frameHeight, s.frameWidth, s.frameHeight, 0, 0, canvas.width, canvas.height);
    };

    const start = (src: CanvasImageSource) => {
      if (cancelled) return;
      sheet = src;
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!walk || reduceMotion) {
        drawFrame('down', s.animations.idle.startColumn);
        return;
      }
      const w = s.animations.walk;
      let tick = 0;
      const step = () => {
        const perDir = w.frames * CYCLES_PER_DIR;
        const dir = TURN[Math.floor(tick / perDir) % TURN.length];
        drawFrame(dir, w.startColumn + (tick % w.frames));
        tick++;
      };
      step();
      timer = window.setInterval(step, 1000 / w.frameRate);
    };

    const startPlaceholder = () => {
      const { width, height } = sheetSize(s);
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      paintCharacterSheet(off.getContext('2d')!, s, avatar.placeholderColors);
      start(off);
    };

    if (s.src) {
      const img = new Image();
      img.onload = () => start(img);
      img.onerror = startPlaceholder;
      img.src = s.src;
    } else {
      startPlaceholder();
    }
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [avatar, s, cssW, cssH, walk]);

  return <canvas ref={ref} style={{ width: cssW, height: cssH }} aria-hidden="true" />;
}
