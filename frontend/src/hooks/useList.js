import { useEffect, useState } from "react";

export default function useList(url, revision = 0) {
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setResult((old) => ({ data: old.data, loading: true }));
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) setResult({ data });
      } catch {
        if (!controller.signal.aborted) setResult({ error: true });
      }
    }
    load();
    return () => controller.abort();
  }, [url, revision, retry]);
  return { ...result, retry: () => setRetry((n) => n + 1) };
}
