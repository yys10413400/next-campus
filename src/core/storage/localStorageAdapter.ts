import type { StorageAdapter } from './StorageAdapter';

/** 이 앱의 모든 키 앞에 붙는 접두사. 같은 주소의 다른 앱 데이터와 섞이지 않게 한다. */
export const STORAGE_PREFIX = 'nextcampus:v1:';

/** 저장이 막힌 환경(시크릿 모드 등)에서도 앱이 멈추지 않도록 메모리로 대체한다. */
const memory = new Map<string, string>();

function safeStorage(): Storage | null {
  try {
    const t = '__nc_test__';
    window.localStorage.setItem(t, t);
    window.localStorage.removeItem(t);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createLocalStorageAdapter(): StorageAdapter & { persistent: boolean } {
  const ls = safeStorage();
  const read = (k: string) => (ls ? ls.getItem(k) : memory.get(k) ?? null);
  const write = (k: string, v: string) => (ls ? ls.setItem(k, v) : memory.set(k, v));
  const del = (k: string) => (ls ? ls.removeItem(k) : memory.delete(k));

  return {
    persistent: !!ls,
    get<T>(key: string): T | null {
      const raw = read(STORAGE_PREFIX + key);
      if (raw === null) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T) {
      write(STORAGE_PREFIX + key, JSON.stringify(value));
    },
    remove(key: string) {
      del(STORAGE_PREFIX + key);
    },
    clearAll() {
      if (ls) {
        Object.keys(ls)
          .filter((k) => k.startsWith(STORAGE_PREFIX))
          .forEach((k) => ls.removeItem(k));
      } else {
        memory.clear();
      }
    },
  };
}

export const storage = createLocalStorageAdapter();
