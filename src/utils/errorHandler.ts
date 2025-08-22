// Global error handler for frontend monitoring
export class ErrorHandler {
  private static jsErrors: number = 0;
  private static tileFailures: number = 0;
  private static lastError: string = '';

  static init() {
    // Capture JavaScript errors
    window.addEventListener('error', (event) => {
      this.jsErrors++;
      this.lastError = event.message;
      this.reportError('js_error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.jsErrors++;
      this.lastError = event.reason?.message || 'Unhandled promise rejection';
      this.reportError('promise_rejection', {
        reason: event.reason
      });
    });
  }

  static reportTileFailure(layer: string, url: string) {
    this.tileFailures++;
    this.reportError('tile_failure', {
      layer,
      url,
      timestamp: new Date().toISOString()
    });
  }

  static getStats() {
    return {
      jsErrors: this.jsErrors,
      tileFailures: this.tileFailures,
      lastError: this.lastError
    };
  }

  private static async reportError(type: string, details: any) {
    try {
      // Send to monitoring endpoint
      await fetch('/api/monitoring/error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          details,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          url: window.location.href
        })
      });
    } catch (err) {
      console.error('Failed to report error:', err);
    }
  }
}

// Initialize on load
if (typeof window !== 'undefined') {
  ErrorHandler.init();
}