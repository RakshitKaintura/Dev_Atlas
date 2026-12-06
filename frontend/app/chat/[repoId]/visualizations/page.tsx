"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Network, RefreshCw, X } from "lucide-react";

import { ChatMarkdown } from "@/components/chat/chat-markdown";
import { CitationChips } from "@/components/chat/citation-chips";
import { ProcessingAnimation } from "@/components/chat/processing-animation";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MermaidRenderer } from "@/components/visualizations/mermaid-renderer";
import {
  useGenerateVisualizations,
  useRepository,
  useSearchContext,
} from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";

type DiagramKey =
  | "architectureDiagram"
  | "schemaDiagram"
  | "flowDiagram"
  | "workingFlowDiagram"
  | "componentTreeDiagram"
  | "apiEndpointDiagram";

const DIAGRAMS: { value: string; label: string; key: DiagramKey }[] = [
  { value: "architecture", label: "Architecture", key: "architectureDiagram" },
  { value: "schema", label: "DB Schema", key: "schemaDiagram" },
  { value: "flow", label: "Data Flow", key: "flowDiagram" },
  { value: "working", label: "Working Flows", key: "workingFlowDiagram" },
  { value: "component", label: "Component Tree", key: "componentTreeDiagram" },
  { value: "api", label: "API Map", key: "apiEndpointDiagram" },
];

function ExplainPanel({
  repo,
  node,
  onClose,
}: {
  repo: Repository;
  node: string;
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const { data, isLoading } = useSearchContext(repo.id, node);

  return (
    <motion.aside
      aria-label={`Explanation of ${node}`}
      initial={reduceMotion ? false : { x: 24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { x: 24, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l bg-background sm:w-[420px]"
    >
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs text-subtle">Explain</p>
          <h2 className="truncate font-mono text-[13px] font-medium" title={node}>
            {node}
          </h2>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close explanation"
        >
          <X />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>
        ) : data ? (
          <>
            <ChatMarkdown content={data.contextText} />
            {data.citations?.length > 0 && (
              <CitationChips repo={repo} citations={data.citations} defaultOpen />
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Failed to load explanation.
          </p>
        )}
      </div>
    </motion.aside>
  );
}

export default function VisualizationsPage(props: {
  params: Promise<{ repoId: string }>;
}) {
  const { repoId } = use(props.params);
  const [isPolling, setIsPolling] = useState(false);
  const { data: repo, isLoading } = useRepository(repoId, isPolling);
  const { mutate: generate, isPending: isStarting } =
    useGenerateVisualizations();
  const [tab, setTab] = useState(DIAGRAMS[0].value);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const hasDiagrams = DIAGRAMS.some((d) => Boolean(repo?.[d.key]));

  useEffect(() => {
    if (isPolling && hasDiagrams) {
      const t = setTimeout(() => setIsPolling(false), 0);
      return () => clearTimeout(t);
    }
  }, [hasDiagrams, isPolling]);

  function handleGenerate() {
    setIsPolling(true);
    if (repo) generate(repo.id);
  }

  if (isLoading) {
    return (
      <AppShell title="Visualizations">
        <div className="flex flex-1 flex-col gap-4 p-4">
          <Skeleton className="h-9 w-full max-w-xl" />
          <Skeleton className="min-h-80 flex-1" />
        </div>
      </AppShell>
    );
  }

  if (!repo) {
    return (
      <AppShell title="Visualizations">
        <div className="flex flex-1 items-center justify-center p-8">
          <p className="text-sm text-muted-foreground">Repository not found.</p>
        </div>
      </AppShell>
    );
  }

  const busy = isStarting || isPolling;
  const active = DIAGRAMS.find((d) => d.value === tab) ?? DIAGRAMS[0];
  const chart = repo[active.key];

  return (
    <AppShell
      crumbs={[
        { label: "DevAtlas", href: "/dashboard" },
        { label: repo.fullName, mono: true, href: `/chat/${repo.id}` },
        { label: "Visualize" },
      ]}
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            aria-label="Back to chat"
            render={<Link href={`/chat/${repo.id}`} />}
          >
            <ArrowLeft data-icon="inline-start" />
            <span className="hidden sm:inline">Chat</span>
          </Button>
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={busy || repo.indexStatus !== "READY"}
          >
            <RefreshCw
              data-icon="inline-start"
              className={busy ? "animate-spin" : undefined}
            />
            <span className="hidden sm:inline">
              {busy ? "Generating…" : hasDiagrams ? "Regenerate" : "Generate"}
            </span>
          </Button>
        </>
      }
    >
      {!hasDiagrams ? (
        <div className="flex flex-1 items-center justify-center p-6">
          {busy ? (
            <ProcessingAnimation stage={repo.currentStage || "ANALYZING_DATA"} />
          ) : (
            <div className="flex max-w-sm flex-col items-center text-center">
              <Network aria-hidden className="mb-4 size-8 text-subtle" />
              <h2 className="text-base font-semibold tracking-[-0.01em]">
                No visualizations yet
              </h2>
              <p className="mt-2 text-[13px] text-muted-foreground">
                Analyze the codebase to generate architecture, schema and flow
                diagrams.
              </p>
              <Button
                className="mt-5"
                onClick={handleGenerate}
                disabled={busy || repo.indexStatus !== "READY"}
              >
                Generate visualizations
              </Button>
            </div>
          )}
        </div>
      ) : (
        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(String(v));
            setSelectedNode(null);
          }}
          className="min-h-0 flex-1 gap-0"
        >
          <TabsList variant="line" className="shrink-0 px-2">
            {DIAGRAMS.map((d) => (
              <TabsTrigger key={d.value} value={d.value}>
                {d.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative min-h-0 flex-1 p-3 sm:p-4">
            {chart ? (
              <MermaidRenderer
                key={active.value}
                chart={chart}
                onNodeClick={setSelectedNode}
                selectedNode={selectedNode}
              />
            ) : (
              <div className="canvas-dots flex h-full min-h-[420px] items-center justify-center rounded-lg border">
                <p className="text-sm text-muted-foreground">
                  This diagram was not generated.
                </p>
              </div>
            )}
            <AnimatePresence>
              {selectedNode !== null && (
                <ExplainPanel
                  key="explain"
                  repo={repo}
                  node={selectedNode}
                  onClose={() => setSelectedNode(null)}
                />
              )}
            </AnimatePresence>
          </div>
        </Tabs>
      )}
    </AppShell>
  );
}
