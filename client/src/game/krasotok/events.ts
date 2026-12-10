type Listener = (payload?: unknown) => void;

export class EventBus {
  private listeners = new Map<string, Set<Listener>>();

  on(name: string, callback: Listener): () => void {
    if (!this.listeners.has(name)) this.listeners.set(name, new Set());
    this.listeners.get(name)!.add(callback);
    return () => {
      this.listeners.get(name)?.delete(callback);
    };
  }

  emit(name: string, payload?: unknown): void {
    this.listeners.get(name)?.forEach((callback) => callback(payload));
  }
}

export const events = new EventBus();
