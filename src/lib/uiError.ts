// Global UI error state management
let subscribers: ((message: string | null) => void)[] = [];
let currentMessage: string | null = null;

export const uiError = {
  set(message: string | null) {
    currentMessage = message;
    subscribers.forEach(fn => fn(currentMessage));
  },
  
  on(fn: (message: string | null) => void) {
    subscribers.push(fn);
    fn(currentMessage); // Send current state immediately
    
    // Return unsubscribe function
    return () => {
      subscribers = subscribers.filter(x => x !== fn);
    };
  }
};