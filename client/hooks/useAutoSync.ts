import { useEffect, useRef } from "react";

/**
 * Custom hook for automatic data syncing at specified intervals
 * Only syncs when database is connected
 * Automatically stops syncing when disconnected
 *
 * @param syncCallback - Function to call for syncing data
 * @param isConnected - Whether database is currently connected
 * @param interval - Sync interval in milliseconds (default: 10000ms = 10 seconds)
 * @param enabled - Whether auto-sync is enabled (default: true)
 */
export const useAutoSync = (
  syncCallback: () => Promise<void>,
  isConnected: boolean,
  interval: number = 10000,
  enabled: boolean = true,
) => {
  const syncTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isSyncingRef = useRef<boolean>(false);

  useEffect(() => {
    // Clear existing timer
    if (syncTimerRef.current) {
      clearInterval(syncTimerRef.current);
      syncTimerRef.current = null;
    }

    // Only setup timer if connected and enabled
    if (!isConnected || !enabled) {
      return;
    }

    // Function to execute sync with error handling
    const performSync = async () => {
      if (isSyncingRef.current) {
        // Skip if already syncing
        return;
      }

      try {
        isSyncingRef.current = true;
        await syncCallback();
      } catch (error) {
        console.error("[CostCalc] Auto-sync error:", error);
      } finally {
        isSyncingRef.current = false;
      }
    };

    // Initial sync immediately on connect
    performSync();

    // Setup interval for subsequent syncs
    syncTimerRef.current = setInterval(performSync, interval);

    // Cleanup on unmount or when dependencies change
    return () => {
      if (syncTimerRef.current) {
        clearInterval(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [isConnected, syncCallback, interval, enabled]);

  // Manual stop function
  const stop = () => {
    if (syncTimerRef.current) {
      clearInterval(syncTimerRef.current);
      syncTimerRef.current = null;
    }
  };

  // Manual resume function
  const resume = () => {
    // Will be auto-triggered by useEffect due to dependency change
    // This is a convenience function for explicit control
  };

  return {
    stop,
    resume,
    isSyncing: isSyncingRef.current,
  };
};
