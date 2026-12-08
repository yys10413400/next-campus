import type { InteriorDef } from '../core/types';

/**
 * 건물 내부 분위기. 내부 그림은 backdropSrc (public/ 기준, 1672×941 JPG, docs/ASSET_GUIDE.md 16절).
 * 그림이 없거나 못 불러오면 벽·바닥 색과 소품(props)으로 간단히 그린다 (ui/screens/BuildingInterior.tsx) — 지우지 않는다.
 * 소품 x·w 는 방 폭 대비 %. 가운데(약 30~70)는 미션 보드가 가리므로 소품을 양옆에 둔다.
 */
export const INTERIORS: InteriorDef[] = [
  {
    buildingId: 'ai-lab',
    tagline: '서버 불빛이 깜빡이는 실험실',
    backdropSrc: 'assets/interiors/ai-lab.jpg',
    wall: '#dfe9f5',
    floor: '#b9c8d8',
    trim: '#3a7bd5',
    light: '#cfe6ff',
    props: [
      { kind: 'rack', x: 7, w: 8 },
      { kind: 'rack', x: 16, w: 8 },
      { kind: 'screen', x: 84, w: 18, color: '#1d3f6e' },
      { kind: 'plant', x: 95, w: 5 },
    ],
  },
  {
    buildingId: 'coding-lab',
    tagline: '로봇과 코드가 기다리는 둥근 실습실',
    backdropSrc: 'assets/interiors/coding-lab.jpg',
    wall: '#dcefe9',
    floor: '#a9c9bf',
    trim: '#1f9e8f',
    light: '#e8fff9',
    props: [
      { kind: 'window', x: 10, w: 14 },
      { kind: 'desk', x: 12, w: 18, color: '#7a5a3c' },
      { kind: 'screen', x: 86, w: 16, color: '#103b36' },
      { kind: 'shelf', x: 87, w: 14, color: '#6d4f33' },
      { kind: 'plant', x: 97, w: 4 },
    ],
  },
  {
    buildingId: 'design-studio',
    tagline: '물감 냄새가 나는 밝은 작업실',
    backdropSrc: 'assets/interiors/design-studio.jpg',
    wall: '#f6e7dc',
    floor: '#d8b99f',
    trim: '#d9734e',
    light: '#fff3e6',
    props: [
      { kind: 'window', x: 11, w: 16 },
      { kind: 'easel', x: 10, w: 9, color: '#d9734e' },
      { kind: 'poster', x: 88, w: 9, color: '#4f8fd9' },
      { kind: 'easel', x: 90, w: 9, color: '#e2b33c' },
    ],
  },
  {
    buildingId: 'media-center',
    tagline: '뉴스 화면이 켜진 방송 스튜디오',
    backdropSrc: 'assets/interiors/media-center.jpg',
    wall: '#e6dff3',
    floor: '#b7aacb',
    trim: '#8a5cc7',
    light: '#f1e9ff',
    props: [
      { kind: 'screen', x: 12, w: 18, color: '#2b1f47' },
      { kind: 'lamp', x: 4, w: 5 },
      { kind: 'board', x: 88, w: 16, color: '#5c3e8a' },
      { kind: 'desk', x: 88, w: 18, color: '#4a3a63' },
    ],
  },
  {
    buildingId: 'challenge-center',
    tagline: '자물쇠와 퍼즐이 숨어 있는 도전의 방',
    backdropSrc: 'assets/interiors/challenge-center.jpg',
    wall: '#efe6cc',
    floor: '#c9b98d',
    trim: '#c9a227',
    light: '#fff6d6',
    props: [
      { kind: 'board', x: 11, w: 16, color: '#2a3a6b' },
      { kind: 'shelf', x: 89, w: 14, color: '#6b5a2c' },
      { kind: 'lamp', x: 97, w: 4 },
    ],
  },
  {
    buildingId: 'gallery',
    tagline: '친구들의 작품이 걸릴 하얀 전시실',
    backdropSrc: 'assets/interiors/gallery.jpg',
    wall: '#eef2ec',
    floor: '#c4cfbf',
    trim: '#4f8f5a',
    light: '#ffffff',
    props: [
      { kind: 'poster', x: 8, w: 8, color: '#d9734e' },
      { kind: 'poster', x: 18, w: 8, color: '#3a7bd5' },
      { kind: 'poster', x: 84, w: 8, color: '#c9a227' },
      { kind: 'plant', x: 95, w: 5 },
    ],
  },
  {
    buildingId: 'my-studio',
    tagline: '아직 비어 있는 나만의 작업실',
    backdropSrc: 'assets/interiors/my-studio.jpg',
    wall: '#e3ecf3',
    floor: '#c7a983',
    trim: '#2c6e9b',
    light: '#fff8ea',
    props: [
      { kind: 'window', x: 12, w: 16 },
      { kind: 'shelf', x: 88, w: 14, color: '#8a6a45' },
      { kind: 'plant', x: 97, w: 4 },
    ],
  },
  {
    buildingId: 'market',
    tagline: '차양 아래 상품이 진열될 가게 거리',
    backdropSrc: 'assets/interiors/market.jpg',
    wall: '#f4e3e6',
    floor: '#cdb3b8',
    trim: '#c2566e',
    light: '#fff0f2',
    props: [
      { kind: 'rack', x: 9, w: 12, color: '#8e2e46' },
      { kind: 'shelf', x: 88, w: 16, color: '#7a4a52' },
    ],
  },
];

const FALLBACK: Omit<InteriorDef, 'buildingId'> = {
  tagline: '',
  backdropSrc: null,
  wall: '#e7ecef',
  floor: '#c3ccd3',
  trim: '#17324d',
  light: '#ffffff',
  props: [],
};

export function getInterior(buildingId: string): InteriorDef {
  return INTERIORS.find((i) => i.buildingId === buildingId) ?? { buildingId, ...FALLBACK };
}
