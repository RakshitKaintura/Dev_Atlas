import type { IndexStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

const config: Record<
  IndexStatus,
  { label: string; dot: string; pulse?: boolean }
> = {
  READY: { label: "Ready", dot: "bg-status-ready" },
  INDEXING: { label: "Processing", dot: "bg-status-processing", pulse: true },
  FAILED: { label: "Failed", dot: "bg-status-failed" },
  PENDING: { label: "Queued", dot: "bg-status-queued" },
};


export function StatusDot({
  status,
  showLabel = true,
  className,
}: {
  status: IndexStatus;
  showLabel?: boolean;
  className?: string;
}) {
  const { label, dot, pulse } = config[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs whitespace-nowrap text-muted-foreground",
        className
      )}
    >
      <span className="relative flex size-2 shrink-0">
        {pulse && (
          <span
            className={cn(
              "absolute inline-flex size-full animate-ping rounded-full opacity-60",
              dot
            )}
          />
        )}
        <span className={cn("relative inline-flex size-2 rounded-full", dot)} />
      </span>
      {showLabel ? label : <span className="sr-only">{label}</span>}
    </span>
  );
}
