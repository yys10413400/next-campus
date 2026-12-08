import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game';
import { CampusScene, type CampusSceneData } from './scenes/CampusScene';

/**
 * Phaser 게임 인스턴스 생성. React 의 CampusScreen 이 마운트될 때 한 번 만들고, 떠날 때 파괴한다.
 * 저사양 기기를 위해 해상도 배율을 1로 고정하고, WebGL 이 안 되면 Canvas 로 자동 전환(AUTO).
 */
export function createGame(parent: HTMLElement, data: CampusSceneData): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#9cc78a',
    scale: { mode: Phaser.Scale.RESIZE, width: parent.clientWidth || 800, height: parent.clientHeight || 600 },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: GAME_CONFIG.debug || new URLSearchParams(location.search).has('debug') } },
    render: { antialias: true, roundPixels: true, powerPreference: 'low-power' },
    input: { activePointers: 2 },
    fps: { target: 60 },
    banner: false,
    scene: [],
  });
  game.scene.add('campus', CampusScene, true, data);
  // 개발 모드에서만 콘솔 디버깅용으로 노출
  if (import.meta.env.DEV) (window as unknown as { __ncGame?: Phaser.Game }).__ncGame = game;
  return game;
}
