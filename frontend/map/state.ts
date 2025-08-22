import { UserPrefs } from '../../shared/types';

export class AppState {
  private state: UserPrefs = {
    activeLayerId: "sst_masked",
    opacity: 0.75,
    timeIdx: 0,
    extent: [-75, 39, -73, 41]
  };
  private subscribers: ((state: UserPrefs) => void)[] = [];

  constructor() {
    this.loadState();
  }

  private async loadState(): Promise<void> {
    try {
      const response = await fetch('/api/prefs');
      if (response.ok) {
        this.state = await response.json();
      }
    } catch (error) {
      console.error('Failed to load state:', error);
    }
  }

  getState(): UserPrefs {
    return { ...this.state };
  }

  updateState(updates: Partial<UserPrefs>): void {
    this.state = { ...this.state, ...updates };
    this.saveState();
    this.notifySubscribers();
  }

  private async saveState(): Promise<void> {
    try {
      await fetch('/api/prefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.state)
      });
    } catch (error) {
      console.error('Failed to save state:', error);
    }
  }

  subscribe(callback: (state: UserPrefs) => void): void {
    this.subscribers.push(callback);
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.state));
  }
}

export const appState = new AppState();