// Almacén mínimo para los datos de dominio de la demostración.
import { useSyncExternalStore } from 'react';

export function createStore<T extends object>(initial: () => T) {
  let data = initial();
  let version = 0;
  const listeners = new Set<() => void>();
  const notify = () => { version++; listeners.forEach((l) => l()); };
  return {
    get: () => data,
    update: (fn: (d: T) => void) => { fn(data); notify(); },
    reset: () => { data = initial(); notify(); },
    use: () => { useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => version); return data; },
  };
}

export const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
