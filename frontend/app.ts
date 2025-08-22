import { initializeMap } from './map/initMap';

class ABFIApp {
  private mapView: any = null;

  async initialize(): Promise<void> {
    try {
      // Show loading indicator
      this.showLoading();

      // Initialize the map
      this.mapView = await initializeMap();

      // Hide loading indicator
      this.hideLoading();

      console.log('ABFI application initialized successfully');
    } catch (error) {
      console.error('Failed to initialize ABFI application:', error);
      this.showError('Failed to load the fishing intelligence map. Please refresh the page.');
    }
  }

  private showLoading(): void {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading-indicator';
    loadingDiv.innerHTML = `
      <div class="loading-content">
        <div class="spinner"></div>
        <h2>Always Bent Fishing Intelligence</h2>
        <p>Loading offshore fishing map...</p>
      </div>
    `;
    document.body.appendChild(loadingDiv);
  }

  private hideLoading(): void {
    const loadingDiv = document.getElementById('loading-indicator');
    if (loadingDiv) {
      loadingDiv.remove();
    }
  }

  private showError(message: string): void {
    this.hideLoading();
    
    const errorDiv = document.createElement('div');
    errorDiv.id = 'error-indicator';
    errorDiv.innerHTML = `
      <div class="error-content">
        <h2>Error</h2>
        <p>${message}</p>
        <button onclick="location.reload()">Retry</button>
      </div>
    `;
    document.body.appendChild(errorDiv);
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new ABFIApp();
  app.initialize();
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  event.preventDefault();
});