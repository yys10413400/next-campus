/**
 * React(UI) ↔ Phaser(게임) 사이의 유일한 통신 통로.
 * 두 세계가 서로의 내부를 직접 건드리지 않도록 이벤트 이름과 데이터를 여기서 고정한다.
 */

export type InteractTarget =
  | { kind: 'building'; id: string; label: string }
  | { kind: 'npc'; id: string; label: string };

export interface GameEvents {
  /** 게임 → UI: 캠퍼스 씬 준비 완료 */
  'game:ready': void;
  /** 게임 → UI: 상호작용 가능한 대상이 바뀜 (없으면 null) */
  'interact:target': InteractTarget | null;
  /** 게임 → UI: 키보드(E/스페이스/엔터)로 상호작용 요청 (그 순간의 대상 포함) */
  'interact:key': InteractTarget;
  /** 게임 → UI: 캐릭터 위치 (저장용, 일정 간격으로만 보냄) */
  'player:position': { x: number; y: number };
  /** UI → 게임: 팝업이 열려 있으면 이동 금지 */
  'input:lock': boolean;
  /** UI → 게임: 캠퍼스가 완전히 가려짐(건물 안) → 게임 그리기를 멈춰 기기 부담을 줄인다 */
  'game:pause': boolean;
  /** UI → 게임: 건물에서 나옴 → 입구 앞으로 이동 */
  'building:exit': { buildingId: string };
  /** UI → 게임: 아바타 변경 */
  'avatar:change': { avatarId: string };
}

type Handler<T> = (payload: T) => void;

class EventBus {
  private handlers = new Map<keyof GameEvents, Set<Handler<unknown>>>();

  on<K extends keyof GameEvents>(name: K, fn: Handler<GameEvents[K]>): () => void {
    if (!this.handlers.has(name)) this.handlers.set(name, new Set());
    this.handlers.get(name)!.add(fn as Handler<unknown>);
    return () => this.handlers.get(name)?.delete(fn as Handler<unknown>);
  }

  emit<K extends keyof GameEvents>(name: K, ...payload: GameEvents[K] extends void ? [] : [GameEvents[K]]): void {
    this.handlers.get(name)?.forEach((fn) => fn(payload[0]));
  }

  clear(): void {
    this.handlers.clear();
  }
}

export const bus = new EventBus();

/**
 * 가상 조이스틱 입력. 매 프레임 바뀌므로 이벤트 대신 공유 객체로 전달한다.
 * x, y 는 -1 ~ 1.
 */
export const touchInput = { x: 0, y: 0, active: false };
