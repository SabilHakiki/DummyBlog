import { useEffect } from "react";

/**
 * Menjalankan efek async di luar body useEffect agar setState tidak terjadi
 * secara sinkron saat commit (menghindari cascading renders).
 */
export function useAsyncEffect(callback, dependencies) {
  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        callback();
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
}
