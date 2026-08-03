import { useState, useEffect, useCallback } from "react";
import { fetchTickerData } from "../api";
import { TickerData } from "../types";

export function useTickerData() {
  const [tickerData, setTickerData] = useState<TickerData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    }
    try {
      const data = await fetchTickerData();
      setTickerData(data);
      setError(null);
    } catch (err: any) {
      console.error("[useTickerData] Fetch failed:", err);
      setError(err instanceof Error ? err : new Error(String(err)));
      // Note: tickerData remains unchanged (stale data fallback)
    } finally {
      if (isInitial) {
        setLoading(false);
      }
    }
  }, []);

  const refetch = useCallback(() => {
    return fetchData(false);
  }, [fetchData]);

  useEffect(() => {
    // Initial fetch
    fetchData(true);

    // Continuous polling every 60s
    const intervalId = setInterval(() => {
      fetchData(false);
    }, 60000);

    return () => {
      clearInterval(intervalId);
    };
  }, [fetchData]);

  return { tickerData, loading, error, refetch };
}
