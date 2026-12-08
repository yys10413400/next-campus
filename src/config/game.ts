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
  /** 가상 조이스틱: 이 값보다 덜 밀면 멈춘 것으로 본다 (0~1) */
  joystickDeadZone: 0.18,
  joystickRadius: 56,
  /** 상호작용 키 */
  interactKeys: ['E', 'SPACE', 'ENTER'] as const,
  /** 충돌 영역 등 디버그 표시 — 주소 뒤에 ?debug=1 을 붙여도 켜진다 */
  debug: false,
};
