import type { BuildingDef, MapDef, Rect } from '../../core/types';
import { shade } from './paintCharacter';

/**
 * 임시 배경·건물·소품 그리기. 모두 Canvas 2D 로 그려 텍스처로 쓴다.
 * 최종 그래픽이 들어오면 이 파일은 사용되지 않는다 (삭제하지 말고 테스트용으로 유지).
 */

const COLORS = {
  grass: '#9cc78a',
  grassDark: '#8bb87a',
  road: '#d9dde1',
  roadEdge: '#c3c9cf',
  walkway: '#ece6da',
  plaza: '#f1efe9',
  plazaLine: '#e0dcd2',
  water: '#7fc4d6',
  navy: '#17324d',
  teal: '#2aa198',
  glass: '#a9d6e0',
  glassDark: '#7fb5c4',
  wall: '#f7f8f8',
};

export function paintGround(ctx: CanvasRenderingContext2D, map: MapDef) {
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, 0, map.width, map.height);
  // 잔디 결 (가벼운 체크 무늬)
  ctx.fillStyle = COLORS.grassDark;
  for (let y = 0; y < map.height; y += 80) {
    for (let x = (y / 80) % 2 === 0 ? 0 : 80; x < map.width; x += 160) ctx.fillRect(x, y, 80, 80);
  }
  ctx.globalAlpha = 1;
  for (const g of map.ground) {
    if (g.kind === 'road') {
      ctx.fillStyle = COLORS.roadEdge;
      ctx.fillRect(g.x - 4, g.y - 4, g.width + 8, g.height + 8);
    }
  }
  for (const g of map.ground) {
    switch (g.kind) {
      case 'road':
        ctx.fillStyle = COLORS.road;
        ctx.fillRect(g.x, g.y, g.width, g.height);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.setLineDash([24, 20]);
        ctx.beginPath();
        if (g.width > g.height) {
          ctx.moveTo(g.x, g.y + g.height / 2);
          ctx.lineTo(g.x + g.width, g.y + g.height / 2);
        } else {
          ctx.moveTo(g.x + g.width / 2, g.y);
          ctx.lineTo(g.x + g.width / 2, g.y + g.height);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      case 'walkway':
        ctx.fillStyle = COLORS.walkway;
        ctx.fillRect(g.x, g.y, g.width, g.height);
        break;
      case 'plaza': {
        ctx.fillStyle = COLORS.plaza;
        ctx.fillRect(g.x, g.y, g.width, g.height);
        ctx.strokeStyle = COLORS.plazaLine;
        ctx.lineWidth = 2;
        for (let x = g.x; x <= g.x + g.width; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, g.y);
          ctx.lineTo(x, g.y + g.height);
          ctx.stroke();
        }
        for (let y = g.y; y <= g.y + g.height; y += 40) {
          ctx.beginPath();
          ctx.moveTo(g.x, y);
          ctx.lineTo(g.x + g.width, y);
          ctx.stroke();
        }
        ctx.strokeStyle = COLORS.teal;
        ctx.lineWidth = 4;
        ctx.strokeRect(g.x + 2, g.y + 2, g.width - 4, g.height - 4);
        break;
      }
      case 'water':
        ctx.fillStyle = '#6aa9b8';
        ctx.fillRect(g.x - 4, g.y - 4, g.width + 8, g.height + 8);
        ctx.fillStyle = COLORS.water;
        ctx.fillRect(g.x, g.y, g.width, g.height);
        break;
      case 'lawn':
        break;
    }
  }
}

/** 지면 위 건물 앞 보행로 (입구 → 큰길) */
export function paintBuildingApron(ctx: CanvasRenderingContext2D, b: BuildingDef, apron: Rect | null) {
  if (!apron) return;
  ctx.fillStyle = COLORS.walkway;
  ctx.fillRect(b.anchor.x + b.entrance.x + apron.x, b.anchor.y + apron.y, apron.width, apron.height);
}

/**
 * 2.5D 건물: 위쪽은 옥상(위에서 본 면), 아래쪽은 정면 유리 파사드.
 * 텍스처 크기는 visual.width × visual.height, 기준점은 아랫변 가운데.
 */
export function paintBuilding(ctx: CanvasRenderingContext2D, b: BuildingDef) {
  const w = b.visual.width;
  const h = b.visual.height;
  const facadeH = Math.round(h * 0.45);
  const roofH = h - facadeH;
  const accent = b.themeColor;

  // 옥상 면
  ctx.fillStyle = '#e9edef';
  ctx.fillRect(4, 0, w - 8, roofH);
  ctx.fillStyle = '#dfe4e7';
  ctx.fillRect(4, roofH - 10, w - 8, 10);
  // 옥상 테두리 난간
  ctx.strokeStyle = '#c7cfd4';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 2, w - 12, roofH - 4);
  // 옥상 정원
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(20, 18, w * 0.38, roofH * 0.45);
  ctx.fillStyle = '#6a9c57';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(34 + i * (w * 0.09), 18 + roofH * 0.22, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // 옥상 설비 + 테마색 채광창
  ctx.fillStyle = accent;
  ctx.fillRect(w * 0.55, 22, w * 0.32, roofH * 0.18);
  ctx.fillStyle = shade(accent, 40);
  ctx.fillRect(w * 0.55 + 4, 26, w * 0.32 - 8, roofH * 0.18 - 8);
  ctx.fillStyle = '#cfd6da';
  ctx.fillRect(w * 0.6, roofH * 0.55, w * 0.22, roofH * 0.22);

  // 정면 파사드
  const fy = roofH;
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(0, fy, w, facadeH);
  // 테마색 띠
  ctx.fillStyle = accent;
  ctx.fillRect(0, fy, w, 8);
  // 유리창 격자
  const doorW = 46;
  const cols = 6;
  const gap = 6;
  const winTop = fy + 16;
  const winH = facadeH - 26;
  const cw = (w - 20 - gap * (cols - 1)) / cols;
  for (let i = 0; i < cols; i++) {
    const x = 10 + i * (cw + gap);
    const g = ctx.createLinearGradient(x, winTop, x + cw, winTop + winH);
    g.addColorStop(0, COLORS.glass);
    g.addColorStop(1, COLORS.glassDark);
    ctx.fillStyle = g;
    ctx.fillRect(x, winTop, cw, winH);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 3, winTop + 3, 4, winH - 6);
    ctx.fillStyle = COLORS.navy;
    ctx.fillRect(x, winTop + winH / 2 - 1, cw, 2);
  }
  // 출입문
  const dx = w / 2 - doorW / 2;
  const dy = fy + facadeH - 58;
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(dx - 4, dy - 4, doorW + 8, 62);
  ctx.fillStyle = '#cde7ee';
  ctx.fillRect(dx, dy, doorW, 58);
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(w / 2 - 1, dy, 2, 58);
  // 차양
  ctx.fillStyle = accent;
  ctx.fillRect(dx - 14, dy - 12, doorW + 28, 8);
  // 바닥 라인
  ctx.fillStyle = '#c9d0d5';
  ctx.fillRect(0, h - 4, w, 4);
}

export function paintTree(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#7a5b3e';
  ctx.fillRect(w / 2 - 5, h - 30, 10, 30);
  const blobs: [number, number, number, string][] = [
    [w / 2, h - 58, 26, '#4e8a4a'],
    [w / 2 - 14, h - 44, 18, '#5c9a54'],
    [w / 2 + 14, h - 46, 18, '#5c9a54'],
    [w / 2 - 4, h - 70, 16, '#6aa95e'],
  ];
  for (const [x, y, r, c] of blobs) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintBench(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#5b6773';
  ctx.fillRect(6, h - 10, 4, 10);
  ctx.fillRect(w - 10, h - 10, 4, 10);
  ctx.fillStyle = '#b98a5a';
  ctx.fillRect(0, h - 18, w, 8);
  ctx.fillStyle = '#a77a4d';
  ctx.fillRect(0, h - 30, w, 8);
}

export function paintLamp(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#4a525a';
  ctx.fillRect(w / 2 - 3, 10, 6, h - 10);
  ctx.fillStyle = '#fff6d8';
  ctx.fillRect(w / 2 - 5, 0, 10, 14);
}

export function paintPlanter(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#d4d9dd';
  ctx.fillRect(0, h - 22, w, 22);
  ctx.fillStyle = '#bfc6cc';
  ctx.fillRect(0, h - 4, w, 4);
  ctx.fillStyle = '#5c9a54';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(10 + i * ((w - 20) / 4), h - 26, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** 광장 대형 전광판 (화면 내용은 씬에서 텍스트로 올린다) */
export function paintScreen(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#5b6773';
  ctx.fillRect(w * 0.22, h - 40, 10, 40);
  ctx.fillRect(w * 0.78 - 10, h - 40, 10, 40);
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, w, h - 36);
  ctx.fillStyle = '#0d2236';
  ctx.fillRect(8, 8, w - 16, h - 52);
  ctx.fillStyle = COLORS.teal;
  ctx.fillRect(8, h - 50, w - 16, 6);
}
