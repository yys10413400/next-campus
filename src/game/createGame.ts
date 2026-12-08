import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game';
import { CampusScene, type CampusSceneData } from './scenes/CampusScene';

/** 화면 픽셀 밀도(devicePixelRatio)를 1 ~ cap(기본 maxRenderScale) 사이로 제한한 값 */
export function getRenderScale(cap: number = GAME_CONFIG.maxRenderScale): number {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.min(Math.max(dpr, 1), cap);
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
  /** 자동 화질 낮추기가 정한 상한 (처음엔 설정값) */
  let scaleCap: number = GAME_CONFIG.maxRenderScale;
  let renderScale = getRenderScale(scaleCap);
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
    const next = getRenderScale(scaleCap);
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

  // 자동 화질 낮추기 (config/game.ts autoQuality). 느린 상태가 이어질 때만, 내려가기만 한다.
  const aq = GAME_CONFIG.autoQuality;
  let slowFor = 0;
  let sampleTime = 0;
  let sampleFrames = 0;
  let warmup = 2000; // 시작·깨어난 직후의 긴 프레임은 세지 않는다
  const onStep = (_time: number, delta: number) => {
    if (!aq.enabled || renderScale <= aq.minScale) return;
    if (delta > 250 || document.hidden) {
      // 탭 전환·잠깐 멈춤은 무시하고 다시 잰다
      warmup = 1000;
      sampleTime = sampleFrames = 0;
      return;
    }
    if (warmup > 0) {
      warmup -= delta;
      return;
    }
    sampleTime += delta;
    sampleFrames++;
    if (sampleTime < 1000) return;
    const fps = (sampleFrames * 1000) / sampleTime;
    sampleTime = sampleFrames = 0;
    slowFor = fps < aq.minFps ? slowFor + 1 : 0;
    if (slowFor >= aq.checkSeconds) {
      slowFor = 0;
      scaleCap = Math.max(aq.minScale, renderScale - aq.step);
      warmup = 2000;
      if (import.meta.env.DEV) console.info(`[화질] 화면이 느려서 렌더 배율을 ${renderScale} → ${scaleCap} 로 낮춤 (${fps.toFixed(0)}fps)`);
      fit();
    }
  };
  // 재웠다가(건물 안) 깨어난 첫 프레임은 delta 가 커서 위의 '잠깐 멈춤' 처리로 다시 준비 시간을 갖는다
  game.events.on(Phaser.Core.Events.STEP, onStep);
  game.events.once(Phaser.Core.Events.DESTROY, () => {
    observer.disconnect();
    dprQuery?.removeEventListener('change', onDprChange);
  });

  game.scene.add('campus', CampusScene, true, data);
  // 개발 모드에서만 콘솔 디버깅용으로 노출
  if (import.meta.env.DEV) (window as unknown as { __ncGame?: Phaser.Game }).__ncGame = game;
  return game;
}
