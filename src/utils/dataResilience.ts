// Data resilience utilities for handling service failures
export class DataResilience {
  private static retryAttempts = new Map<string, number>();
  private static maxRetries = 3;
  private static baseDelay = 1000; // 1 second

  static async withRetry<T>(
    operation: () => Promise<T>,
    key: string,
    maxRetries = this.maxRetries
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const result = await operation();
        this.retryAttempts.delete(key);
        return result;
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === maxRetries) {
          this.retryAttempts.set(key, maxRetries + 1);
          throw error;
        }

        // Exponential backoff
        const delay = this.baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }

  static async fetchWithFallback(
    primaryUrl: string,
    fallbackUrl?: string,
    options?: RequestInit
  ): Promise<Response> {
    try {
      return await this.withRetry(
        () => fetch(primaryUrl, options),
        primaryUrl
      );
    } catch (error) {
      if (fallbackUrl) {
        console.warn(`Primary service failed, trying fallback: ${fallbackUrl}`);
        return await this.withRetry(
          () => fetch(fallbackUrl, options),
          fallbackUrl
        );
      }
      throw error;
    }
  }

  static isServiceDown(key: string): boolean {
    return (this.retryAttempts.get(key) || 0) > this.maxRetries;
  }

  static getServiceStatus(key: string): 'online' | 'degraded' | 'offline' {
    const attempts = this.retryAttempts.get(key) || 0;
    if (attempts === 0) return 'online';
    if (attempts <= this.maxRetries) return 'degraded';
    return 'offline';
  }

  static reset(key?: string) {
    if (key) {
      this.retryAttempts.delete(key);
    } else {
      this.retryAttempts.clear();
    }
  }
}