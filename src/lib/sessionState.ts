const DEFAULT_MAX_AGE_MS = 4 * 60 * 60 * 1000; // 4 hours

interface StoredSessionEnvelope<T> {
  savedAt: number;
  data: T;
}

export function saveSessionJson<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredSessionEnvelope<T> = {
      savedAt: Date.now(),
      data,
    };
    window.sessionStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function loadSessionJson<T>(key: string, maxAgeMs = DEFAULT_MAX_AGE_MS): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSessionEnvelope<T>>;
    if (
      !parsed ||
      typeof parsed.savedAt !== 'number' ||
      Date.now() - parsed.savedAt > maxAgeMs ||
      parsed.data === undefined
    ) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export function clearSessionJson(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore
  }
}
