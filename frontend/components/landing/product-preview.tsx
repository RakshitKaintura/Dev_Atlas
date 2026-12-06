import { FileCode2, GitBranch } from "lucide-react";

import { StatusDot } from "@/components/ui/status-dot";

const nodes = [
  { x: "50%", y: "14%", label: "Client" },
  { x: "22%", y: "50%", label: "Next.js UI" },
  { x: "78%", y: "50%", label: "REST API" },
  { x: "50%", y: "86%", label: "Postgres + pgvector" },
];

/** Static, decorative mock of the product. Not interactive. */
export function ProductPreview() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-lg border border-border-strong bg-background"
    >
      <div className="flex items-center justify-between border-b px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <GitBranch className="size-3.5" />
          acme/payments-api
        </div>
        <StatusDot status="READY" />
      </div>

      <div className="grid md:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4 border-b p-5 md:border-r md:border-b-0">
          <div className="ml-auto w-fit max-w-[85%] rounded-lg border bg-card px-3 py-2 text-[13px]">
            Where is webhook signature verification handled?
          </div>
          <div className="space-y-3 text-[13px] leading-relaxed text-muted-foreground">
            <p>
              Webhooks are verified in{" "}
              <code className="rounded bg-elevated px-1 py-0.5 font-mono text-xs text-foreground">
                WebhookFilter
              </code>{" "}
              before the controller runs. It recomputes the HMAC from the raw body
              and rejects mismatches with a 401.
            </p>
            <div className="rounded-md border bg-card">
              <div className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px] text-subtle">
                WebhookFilter.java
                <span>copy</span>
              </div>
              <pre className="overflow-hidden px-3 py-2 font-mono text-[11px] leading-5 text-foreground">
                {`if (!hmac.matches(sig, body)) {\n  throw new UnauthorizedException();\n}`}
              </pre>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["filter/WebhookFilter.java:42", "config/SecurityConfig.java:18"].map(
                (f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px]"
                  >
                    <FileCode2 className="size-3" />
                    {f}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="canvas-dots relative min-h-64 md:min-h-80">
          <svg
            className="absolute inset-0 size-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <g stroke="var(--border-strong)" strokeWidth="0.4" fill="none" vectorEffect="non-scaling-stroke">
              <path d="M50 14 L22 50" />
              <path d="M50 14 L78 50" />
              <path d="M22 50 L50 86" />
              <path d="M78 50 L50 86" />
            </g>
          </svg>
          {nodes.map((n) => (
            <div
              key={n.label}
              style={{ left: n.x, top: n.y }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border bg-background px-3 py-1.5 font-mono text-[11px] whitespace-nowrap ${
                n.label === "REST API"
                  ? "border-accent-blue text-foreground"
                  : "border-border-strong text-muted-foreground"
              }`}
            >
              {n.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
