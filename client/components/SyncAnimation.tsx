import { RefreshCw, Check, AlertCircle } from "lucide-react";

interface SyncAnimationProps {
  state: "idle" | "syncing" | "success" | "error";
  size?: number;
}

export const SyncAnimation = ({
  state = "idle",
  size = 16,
}: SyncAnimationProps) => {
  const baseClasses = "text-current";

  if (state === "syncing") {
    return (
      <div className="inline-block">
        <style>{`
          @keyframes rotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .sync-icon-spin {
            animation: rotate 0.8s linear infinite;
          }
        `}</style>
        <RefreshCw
          size={size}
          className={`${baseClasses} sync-icon-spin`}
          strokeWidth={2}
        />
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className="inline-block">
        <style>{`
          @keyframes fadeInOut {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
          }
          .sync-icon-success {
            animation: fadeInOut 2s ease-in-out;
            color: #10b981;
          }
        `}</style>
        <Check
          size={size}
          className={`${baseClasses} sync-icon-success`}
          strokeWidth={2}
        />
      </div>
    );
  }

  if (state === "error") {
    return (
      <AlertCircle
        size={size}
        className={`${baseClasses} text-destructive`}
        strokeWidth={2}
      />
    );
  }

  // idle state
  return null;
};
