import { useState, useEffect, useCallback, useRef } from 'react';

function readStorageValue(key, fallbackSource) {
  const fallback = typeof fallbackSource === 'function' ? fallbackSource() : fallbackSource;
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === 'undefined') {
      return fallback;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`Failed to parse localStorage key "${key}", falling back to default.`, error);
    return fallback;
  }
}

/**
 * Safe LocalStorage hook that handles missing, invalid, or corrupted JSON gracefully.
 */
export function useLocalStorage(key, initialValue) {
  const initialRef = useRef(initialValue);

  const [storedValue, setStoredValue] = useState(() => readStorageValue(key, initialValue));

  const setValue = useCallback(
    (value) => {
      setStoredValue((prev) => {
        try {
          const nextValue = typeof value === 'function' ? value(prev) : value;
          if (typeof window !== 'undefined') {
            if (nextValue === undefined || nextValue === null) {
              window.localStorage.removeItem(key);
            } else {
              window.localStorage.setItem(key, JSON.stringify(nextValue));
            }
          }
          return nextValue;
        } catch (error) {
          console.warn(`Failed to write localStorage key "${key}".`, error);
          return prev;
        }
      });
    },
    [key]
  );

  useEffect(() => {
    initialRef.current = initialValue;
  }, [initialValue]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === key) {
        setStoredValue(readStorageValue(key, initialRef.current));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
}
