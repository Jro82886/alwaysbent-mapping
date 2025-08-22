// KV/Redis wrapper for caching
const cache = new Map<string, { value: any; expires: number }>();

export async function kvGet<T>(key: string): Promise<T | null> {
  const item = cache.get(key);
  if (!item) return null;
  
  if (Date.now() > item.expires) {
    cache.delete(key);
    return null;
  }
  
  return item.value as T;
}

export async function kvSet<T>(key: string, val: T, ttlSec: number = 3600): Promise<void> {
  const expires = Date.now() + (ttlSec * 1000);
  cache.set(key, { value: val, expires });
}

export async function kvDelete(key: string): Promise<void> {
  cache.delete(key);
}

// Cleanup expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, item] of cache.entries()) {
    if (now > item.expires) {
      cache.delete(key);
    }
  }
}, 60000); // cleanup every minute