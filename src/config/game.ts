/** 게임 동작 수치. 조작감 조정은 이 파일에서만 한다. */
export const GAME_CONFIG = {
  /** 캐릭터 이동 속도 (월드 픽셀/초). 대각선은 자동 보정 */
  playerSpeed: 210,
  /** 카메라가 캐릭터를 따라가는 부드러움 (0~1, 1 = 즉시) */
  cameraLerp: 0.12,
  /**
   * 카메라 구도 (docs/ASSET_GUIDE.md 3절).
   * cameraViewWidth: 화면 가로에 보이는 월드 폭(px). 화면이 넓으면 더 확대된다.
   *   813 = 캐릭터(80px)가 1366×768 화면 높이의 약 17% — 연구소 시안 구도.
   *   (467 로 하면 현재 건물(폭 300)이 화면의 64% 가 되지만 캐릭터가 너무 커지고 흐려짐)
   * 확대 배율은 cameraZoomMin ~ cameraZoomMax 사이로 제한 (세로로 긴 휴대폰에서 너무 작아지지 않게).
   * cameraTargetScreenY: 캐릭터 발이 화면 위에서부터 이 비율 위치에 오도록 (0.5 = 가운데, 시안 0.70).
   */
  cameraViewWidth: 813,
  cameraZoomMin: 0.8,
  cameraZoomMax: 3,
  cameraTargetScreenY: 0.7,
  /** 비스듬히 내려다보는 시점이라 위아래 이동은 화면에서 짧아 보이게 조금 느리게 (1 = 좌우와 같음) */
  verticalSpeedScale: 0.8,
  /**
   * 바닥 원근 세기 (docs/DECISIONS.md D16). 0 = 원근 없음(직사각형 바닥).
   * 0.45 = 화면 맨 위 바닥 폭이 맨 아래의 약 64% — 시안처럼 사다리꼴로 멀어지는 느낌 (사용자 요청으로 0.32 → 0.45).
   * WebGL 이 없는 기기에서는 자동으로 0 처럼 동작한다.
   */
  groundPerspective: 0.45,
  /**
   * 고해상도 화면(윈도우 배율 125~200%, 레티나, 태블릿)에서 흐리지 않도록
   * 화면 픽셀 밀도에 맞춰 그린다. 저사양 기기 부담을 막기 위해 이 배율을 넘지 않는다.
   * 그림은 표시 크기의 2배로 제작한다 (docs/ASSET_GUIDE.md).
   */
  maxRenderScale: 2,
  /**
   * 자동 화질 낮추기: 화면이 이 속도(초당 장면 수)보다 느린 상태가 checkSeconds 동안 이어지면
   * 렌더 배율을 step 만큼 낮춘다 (minScale 까지, 한 번 낮추면 다시 올리지 않음).
   * 고화질 모니터 + 느린 그래픽 카드에서 "렉 걸린 것처럼" 끊기는 것을 막는다.
   */
  autoQuality: { enabled: true, minFps: 45, checkSeconds: 3, step: 0.5, minScale: 1 },
  /** 가상 조이스틱: 이 값보다 덜 밀면 멈춘 것으로 본다 (0~1) */
  joystickDeadZone: 0.18,
  joystickRadius: 56,
  /** 상호작용 키 */
  interactKeys: ['E', 'SPACE', 'ENTER'] as const,
  /** 충돌 영역 등 디버그 표시 — 주소 뒤에 ?debug=1 을 붙여도 켜진다 */
  debug: false,
};
