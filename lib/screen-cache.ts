const cache = new Map<string, unknown>();

export function readScreenCache<T>(key: string): T | undefined {
  return cache.get(key) as T | undefined;
}

export function writeScreenCache<T>(key: string, value: T): void {
  cache.set(key, value);
}

export function clearScreenCache(): void {
  cache.clear();
}
