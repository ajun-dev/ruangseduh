import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timerId = globalThis.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      globalThis.clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debounced;
}
