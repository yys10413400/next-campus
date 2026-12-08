/** 게임 동작 수치. 조작감 조정은 이 파일에서만 한다. */
export const GAME_CONFIG = {
  /** 캐릭터 이동 속도 (월드 픽셀/초). 대각선은 자동 보정 */
  playerSpeed: 210,
  /** 카메라가 캐릭터를 따라가는 부드러움 (0~1, 1 = 즉시) */
  cameraLerp: 0.12,
  /** 카메라 확대 배율. 태블릿처럼 작은 화면에서는 자동으로 조금 줄인다 */
  cameraZoom: 1,
  cameraZoomSmallScreen: 0.8,
  smallScreenWidth: 820,
  /**
   * 고해상도 화면(윈도우 배율 125~200%, 레티나, 태블릿)에서 흐리지 않도록
   * 화면 픽셀 밀도에 맞춰 그린다. 저사양 기기 부담을 막기 위해 이 배율을 넘지 않는다.
   * 그림은 표시 크기의 2배로 제작한다 (docs/ASSET_GUIDE.md).
   */
  maxRenderScale: 2,
  /** 가상 조이스틱: 이 값보다 덜 밀면 멈춘 것으로 본다 (0~1) */
  joystickDeadZone: 0.18,
  joystickRadius: 56,
  /** 상호작용 키 */
  interactKeys: ['E', 'SPACE', 'ENTER'] as const,
  /** 충돌 영역 등 디버그 표시 — 주소 뒤에 ?debug=1 을 붙여도 켜진다 */
  debug: false,
};
