import { useEffect, useRef } from 'react';

export function usePolling(callback, interval = 10000, deps = []) {
  const savedCallback = useRef(callback);
  savedCallback.current = callback;
  useEffect(() => {
    savedCallback.current();
    const id = setInterval(() => savedCallback.current(), interval);
    return () => clearInterval(id);
  }, [interval, ...deps]);
}
