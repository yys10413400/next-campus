/**
 * 저장소 추상화. 지금은 LocalStorage 를 쓰고,
 * 나중에 Supabase 등 서버로 옮길 때 이 인터페이스의 구현만 추가한다.
 * (화면 코드는 저장소 종류를 몰라야 한다.)
 */
export interface StorageAdapter {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  /** 이 앱이 만든 데이터만 모두 삭제 */
  clearAll(): void;
}
