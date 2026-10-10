/** Immutable snapshots let DOM portals follow R3F effect lifetimes without nested roots. */
export function createOverlayStore<T>() {
  let snapshot: ReadonlyMap<string, T> = new Map();
  const listeners = new Set<() => void>();
  const publish = (next: Map<string, T>) => {
    snapshot = next;
    listeners.forEach((listener) => listener());
  };
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    mount: (id: string, entry: T) => {
      publish(new Map(snapshot).set(id, entry));
      return () => {
        // Strict Mode replay or an old effect cleanup must not remove a newer entry.
        if (snapshot.get(id) !== entry) return;
        const next = new Map(snapshot);
        next.delete(id);
        publish(next);
      };
    },
  };
}
