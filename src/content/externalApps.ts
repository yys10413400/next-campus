/**
 * 기존에 만든 교육용 웹앱을 캠퍼스 활동으로 연결하기 위한 목록 (v0.1 미사용).
 * 건물 내부 화면에서 iframe 또는 새 탭으로 연다. 외부 앱과 데이터는 주고받지 않는 것이 기본.
 */
export interface ExternalAppDef {
  id: string;
  buildingId: string;
  title: string;
  url: string;
  openIn: 'iframe' | 'newTab';
  grades: (4 | 5 | 6)[];
}

export const EXTERNAL_APPS: ExternalAppDef[] = [];
