import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchAvailability, createAvailabilityWebSocket, AvailabilityData } from '../services/availabilityService';

interface UseAvailabilityDataOptions {
  /** Refresh interval in milliseconds (default: 120000 = 2 minutes) */
  refreshInterval?: number;
  /** Whether to use WebSocket for real-time updates (default: false) */
  useWebSocket?: boolean;
  /** Whether auto-refresh is enabled (default: true) */
  autoRefresh?: boolean;
}

interface UseAvailabilityDataReturn {
  data: AvailabilityData | null;
  loading: boolean;
  error: Error | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

/**
 * Custom hook for fetching and auto-refreshing availability data
 * Supports both polling (API) and WebSocket connections
 */
export const useAvailabilityData = (
  options: UseAvailabilityDataOptions = {}
): UseAvailabilityDataReturn => {
  const {
    refreshInterval = 120000, // 2 minutes default
    useWebSocket = false,
    autoRefresh = true,
  } = options;

  const [data, setData] = useState<AvailabilityData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchAvailability();
      
      if (isMountedRef.current) {
        setData(result);
        setLastUpdated(result.lastUpdated);
        setLoading(false);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err as Error);
        setLoading(false);
      }
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    await fetchData();
  }, [fetchData]);

  // WebSocket connection setup
  useEffect(() => {
    if (!useWebSocket || !autoRefresh) return;

    const ws = createAvailabilityWebSocket(
      (newData) => {
        if (isMountedRef.current) {
          setData(newData);
          setLastUpdated(newData.lastUpdated);
          setLoading(false);
          setError(null);
        }
      },
      (err) => {
        if (isMountedRef.current) {
          setError(err);
          // Fall back to polling if WebSocket fails
          fetchData();
        }
      }
    );

    if (ws) {
      wsRef.current = ws;
    } else {
      // If WebSocket is not available, fall back to polling
      fetchData();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [useWebSocket, autoRefresh, fetchData]);

  // Polling setup (when not using WebSocket)
  useEffect(() => {
    if (useWebSocket || !autoRefresh) return;

    // Initial fetch
    fetchData();

    // Set up interval for auto-refresh
    intervalRef.current = setInterval(() => {
      fetchData();
    }, refreshInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [useWebSocket, autoRefresh, refreshInterval, fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
  };
};

