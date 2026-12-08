import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game';
import { CampusScene, type CampusSceneData } from './scenes/CampusScene';

/** 화면 픽셀 밀도(devicePixelRatio)를 1 ~ maxRenderScale 사이로 제한한 값 */
export function getRenderScale(): number {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.min(Math.max(dpr, 1), GAME_CONFIG.maxRenderScale);
}

/**
 * Phaser 게임 인스턴스 생성. React 의 CampusScreen 이 마운트될 때 한 번 만들고, 떠날 때 파괴한다.
 *
 * 고화질: 캔버스 내부 해상도 = 화면 크기 × renderScale, CSS 크기 = 화면 크기.
 * (Phaser 의 RESIZE 모드는 픽셀 밀도를 반영하지 않아 고해상도 모니터에서 흐려지므로 크기를 직접 관리한다.)
 * 장면은 registry 의 'renderScale' 을 읽어 카메라 배율에 곱한다.
 * WebGL 이 안 되면 Canvas 로 자동 전환(AUTO).
 */
export function createGame(parent: HTMLElement, data: CampusSceneData): Phaser.Game {
  let renderScale = getRenderScale();
  const cssW = () => parent.clientWidth || 800;
  const cssH = () => parent.clientHeight || 600;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#9cc78a',
    scale: {
      mode: Phaser.Scale.NONE,
      width: Math.round(cssW() * renderScale),
      height: Math.round(cssH() * renderScale),
      zoom: 1 / renderScale,
      autoRound: false,
    },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: GAME_CONFIG.debug || new URLSearchParams(location.search).has('debug') } },
    render: { antialias: true, roundPixels: true, powerPreference: 'low-power', mipmapFilter: 'LINEAR_MIPMAP_LINEAR' },
    input: { activePointers: 2 },
    fps: { target: 60 },
    banner: false,
    scene: [],
  });
  game.registry.set('renderScale', renderScale);

  // 창 크기·화면 배율이 바뀌면 캔버스 해상도를 다시 맞춘다 (모니터 사이 창 이동 포함).
  const fit = () => {
    const next = getRenderScale();
    if (next !== renderScale) {
      renderScale = next;
      game.scale.setZoom(1 / renderScale);
      game.registry.set('renderScale', renderScale);
    }
    game.scale.resize(Math.round(cssW() * renderScale), Math.round(cssH() * renderScale));
    game.canvas.style.width = `${cssW()}px`;
    game.canvas.style.height = `${cssH()}px`;
  };
  const observer = new ResizeObserver(fit);
  observer.observe(parent);
  // 화면 배율 변경 감지: matchMedia 는 현재 값에서 벗어날 때 한 번만 알리므로 매번 다시 건다.
  let dprQuery: MediaQueryList | null = null;
  const onDprChange = () => {
    fit();
    watchDpr();
  };
  const watchDpr = () => {
    dprQuery?.removeEventListener('change', onDprChange);
    dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    dprQuery.addEventListener('change', onDprChange);
  };
  watchDpr();
  game.events.once(Phaser.Core.Events.READY, fit);
  game.events.once(Phaser.Core.Events.DESTROY, () => {
    observer.disconnect();
    dprQuery?.removeEventListener('change', onDprChange);
  });

  game.scene.add('campus', CampusScene, true, data);
  // 개발 모드에서만 콘솔 디버깅용으로 노출
  if (import.meta.env.DEV) (window as unknown as { __ncGame?: Phaser.Game }).__ncGame = game;
  return game;
}
