"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type Step = { key: string; label: string; description: string; log: string };

const INDEX_STEPS: Step[] = [
  {
    key: "SCANNING",
    label: "Scanning",
    description: "Locating files in the repository",
    log: "scanning repository tree",
  },
  {
    key: "READING",
    label: "Reading",
    description: "Extracting text and identifying structure",
    log: "reading source files",
  },
  {
    key: "CHUNKING",
    label: "Chunking",
    description: "Splitting files into searchable chunks",
    log: "splitting files into chunks",
  },
  {
    key: "EMBEDDING",
    label: "Embedding",
    description: "Generating embeddings for vector search",
    log: "generating embeddings",
  },
  {
    key: "READY",
    label: "Ready",
    description: "Repository is ready to chat",
    log: "done",
  },
];

const DIAGRAM_STEPS: Step[] = [
  {
    key: "ANALYZING_DATA",
    label: "Analyzing",
    description: "Synthesizing structural and logical context",
    log: "analyzing codebase structure",
  },
  {
    key: "CREATING_CHART",
    label: "Charting",
    description: "Drafting architecture and schema diagrams",
    log: "drafting architecture and schema diagrams",
  },
  {
    key: "BUILDING_FLOWCHART",
    label: "Flowcharts",
    description: "Mapping request and data flows",
    log: "mapping request and data flows",
  },
  {
    key: "READY",
    label: "Ready",
    description: "Diagrams are ready to explore",
    log: "done",
  },
];

type Resolved = {
  title: string;
  steps: Step[];
  activeIndex: number;
  complete: boolean;
  failed: boolean;
  danger: boolean;
};

function resolveStage(stage: string): Resolved {
  if (stage === "DELETING") {
    return {
      title: "Deleting index data",
      steps: [
        {
          key: "DELETING",
          label: "Deleting",
          description: "Removing embeddings, diagrams and chat history",
          log: "removing vector embeddings and diagrams",
        },
      ],
      activeIndex: 0,
      complete: false,
      failed: false,
      danger: true,
    };
  }

  if (stage === "ERROR") {
    return {
      title: "Processing failed",
      steps: [
        {
          key: "ERROR",
          label: "Failed",
          description: "An error occurred during processing",
          log: "process exited with an error",
        },
      ],
      activeIndex: 0,
      complete: false,
      failed: true,
      danger: true,
    };
  }

  const isDiagram = DIAGRAM_STEPS.some((s) => s.key === stage);
  const steps = isDiagram ? DIAGRAM_STEPS : INDEX_STEPS;
  const title = isDiagram ? "Generating diagrams" : "Indexing repository";

  if (stage === "COMPLETE") {
    return {
      title,
      steps,
      activeIndex: steps.length - 1,
      complete: true,
      failed: false,
      danger: false,
    };
  }

  const found = steps.findIndex((s) => s.key === stage);
  return {
    title,
    steps,
    activeIndex: found < 0 ? 0 : found,
    complete: false,
    failed: false,
    danger: false,
  };
}

type StepState = "done" | "active" | "pending" | "failed";

function StepMarker({
  state,
  danger,
  reduceMotion,
}: {
  state: StepState;
  danger: boolean;
  reduceMotion: boolean;
}) {
  if (state === "done") {
    return (
      <span className="flex size-5 items-center justify-center rounded-full border border-status-ready/50 text-status-ready">
        <Check className="size-3" aria-hidden />
      </span>
    );
  }

  if (state === "pending") {
    return (
      <span className="size-5 rounded-full border border-border-strong p-[7px]">
        <span className="block size-full rounded-full bg-border-strong" />
      </span>
    );
  }

  const dot =
    danger || state === "failed" ? "bg-status-failed" : "bg-status-processing";
  return (
    <span className="relative flex size-5 items-center justify-center">
      {state === "active" && !reduceMotion && (
        <motion.span
          aria-hidden
          className={cn("absolute size-2.5 rounded-full", dot)}
          animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <span className={cn("relative size-2.5 rounded-full", dot)} />
    </span>
  );
}

export function ProcessingAnimation({
  stage,
  filesProcessed = 0,
  filesTotal = 0,
}: {
  stage: string;
  filesProcessed?: number;
  filesTotal?: number;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const { title, steps, activeIndex, complete, failed, danger } =
    resolveStage(stage);
  const active = steps[activeIndex];
  const hasCounts = filesTotal > 0 && !complete && !failed && !danger;
  const percent = hasCounts
    ? Math.min(100, Math.round((filesProcessed / filesTotal) * 100))
    : 0;

  function stateOf(i: number): StepState {
    if (complete) return "done";
    if (i < activeIndex) return "done";
    if (i === activeIndex) return failed ? "failed" : "active";
    return "pending";
  }

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-full max-w-md overflow-hidden rounded-lg border bg-card text-left"
    >
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h3 className="text-sm font-semibold tracking-[-0.01em]">{title}</h3>
        {steps.length > 1 && (
          <span className="font-mono text-xs text-subtle">
            {complete ? steps.length : activeIndex + 1}/{steps.length}
          </span>
        )}
      </div>

      <ol className="px-5 py-5">
        {steps.map((step, i) => {
          const state = stateOf(i);
          const isLast = i === steps.length - 1;
          return (
            <li
              key={step.key}
              aria-current={state === "active" ? "step" : undefined}
              className={cn("relative flex gap-3", !isLast && "pb-5")}
            >
              {!isLast && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-5 bottom-0 left-[9.5px] w-px",
                    state === "done" ? "bg-status-ready/40" : "bg-border"
                  )}
                />
              )}
              <div className="relative z-10 flex size-5 shrink-0 items-center justify-center bg-card">
                <StepMarker
                  state={state}
                  danger={danger}
                  reduceMotion={reduceMotion}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "text-[13px] font-medium",
                      state === "pending" && "text-subtle",
                      state === "done" && "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                  <span className="font-mono text-xs text-subtle">
                    {state === "done" && "done"}
                    {state === "active" && "running"}
                    {state === "failed" && "failed"}
                  </span>
                </div>
                {(state === "active" || state === "failed") && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="border-t bg-background px-5 py-3 font-mono text-xs text-muted-foreground">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate">
            <span className="text-subtle">› </span>
            {active.log}
            {!complete && !failed && (
              <span aria-hidden className="ml-0.5 animate-pulse">
                ▍
              </span>
            )}
          </span>
          {hasCounts && (
            <span className="shrink-0 tabular-nums">
              {filesProcessed}/{filesTotal} files
            </span>
          )}
        </div>
        {hasCounts && <Progress value={percent} className="mt-2.5" />}
      </div>
    </motion.div>
  );
}
