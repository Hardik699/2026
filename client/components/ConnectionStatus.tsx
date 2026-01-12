import { useState } from "react";
import { SyncAnimation } from "./SyncAnimation";
import { cn } from "@/lib/utils";

interface ConnectionStatusProps {
  isConnected: boolean;
  isSyncing: boolean;
  lastSyncTime: Date | null;
  syncError: string | null;
  onManualSync?: () => void;
}

export const ConnectionStatus = ({
  isConnected,
  isSyncing,
  lastSyncTime,
  syncError,
  onManualSync,
}: ConnectionStatusProps) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const getRelativeTime = (date: Date | null) => {
    if (!date) return "Never";

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);

    if (diffSeconds < 60) return "just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400)
      return `${Math.floor(diffSeconds / 3600)}h ago`;
    return `${Math.floor(diffSeconds / 86400)}d ago`;
  };

  const syncState = isSyncing
    ? "syncing"
    : syncError
      ? "error"
      : lastSyncTime
        ? "success"
        : "idle";

  return (
    <div className="relative">
      {/* Main Status Button */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card hover:bg-card/80 transition-colors cursor-pointer"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {/* Status Indicator Dot */}
        <div className="relative">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              isConnected
                ? "bg-green-500"
                : "bg-destructive"
            )}
          />
          {isConnected && (
            <style>{`
              @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
              }
              .status-dot-pulse {
                animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
              }
            `}</style>
          )}
          {isConnected && (
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 status-dot-pulse" />
          )}
        </div>

        {/* Status Text */}
        <div className="flex flex-col gap-0.5 text-sm hidden sm:flex">
          <div
            className={cn(
              "font-medium leading-none",
              isConnected ? "text-foreground" : "text-destructive"
            )}
          >
            {isConnected ? "Connected" : "Disconnected"}
          </div>
          <div className="text-xs text-muted-foreground">
            {syncError ? syncError : `Last: ${getRelativeTime(lastSyncTime)}`}
          </div>
        </div>

        {/* Sync Animation Icon */}
        <SyncAnimation state={syncState} size={14} />
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute right-0 top-full mt-2 p-3 bg-card border border-border rounded-lg shadow-lg z-50 w-64 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Status:</span>
              <span
                className={cn(
                  "font-medium",
                  isConnected ? "text-green-500" : "text-destructive"
                )}
              >
                {isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Last Sync:</span>
              <span className="font-medium">
                {getRelativeTime(lastSyncTime)}
              </span>
            </div>

            {syncError && (
              <div className="text-destructive text-xs p-2 bg-destructive/10 rounded">
                {syncError}
              </div>
            )}

            <div className="text-xs text-muted-foreground pt-2 border-t border-border">
              Auto-sync: Every 10 seconds
            </div>

            {onManualSync && (
              <button
                onClick={onManualSync}
                disabled={!isConnected || isSyncing}
                className="w-full mt-2 px-2 py-1 text-xs rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSyncing ? "Syncing..." : "Sync Now"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
