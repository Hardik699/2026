import { useState, useCallback } from "react";

export interface HealthCheckResponse {
  status: string;
  mongodb: "connected" | "disconnected";
  timestamp: string;
  uptime?: number;
  environment?: string;
}

export const useSyncStatus = () => {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/health", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }

      const data: HealthCheckResponse = await response.json();
      const connected = data.mongodb === "connected";

      setIsConnected(connected);
      setLastChecked(new Date());

      if (!connected) {
        setSyncError("Database disconnected. Reconnecting...");
      } else {
        setSyncError(null);
      }

      return connected;
    } catch (error) {
      console.error("[CostCalc] Connection check failed:", error);
      setIsConnected(false);
      setSyncError(
        error instanceof Error ? error.message : "Connection check failed",
      );
      setLastChecked(new Date());
      return false;
    }
  }, []);

  const resetError = useCallback(() => {
    setSyncError(null);
  }, []);

  return {
    isConnected,
    syncError,
    lastChecked,
    checkConnection,
    resetError,
  };
};
