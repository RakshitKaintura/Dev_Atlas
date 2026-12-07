"use client";

import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Database,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Network,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { IndexErrorAlert } from "@/components/dashboard/index-error-alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatusDot } from "@/components/ui/status-dot";
import {
  getRepoProgress,
  useClearIndex,
  useStartIndexing,
} from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

function indexedLabel(repo: Repository) {
  if (repo.indexStatus === "INDEXING") {
    return `${repo.filesProcessed}/${repo.filesTotal || "?"} files`;
  }
  if (repo.indexedAt) {
    return `Indexed ${formatDistanceToNow(new Date(repo.indexedAt), { addSuffix: true })}`;
  }
  return "Never indexed";
}

export function RepoRow({ repo }: { repo: Repository }) {
  const router = useRouter();
  const indexMutation = useStartIndexing();
  const clearMutation = useClearIndex();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isIndexing = repo.indexStatus === "INDEXING" || indexMutation.isPending;
  const isReady = repo.indexStatus === "READY";
  const isFailed = repo.indexStatus === "FAILED";
  const canClear = isReady || isFailed;
  const progress = getRepoProgress(repo);

  function openChat() {
    router.push(`/chat/${repo.id}`);
  }

  function handlePrimary() {
    if (isReady) return openChat();
    indexMutation.mutate(repo.id, { onSuccess: openChat });
  }

  return (
    <article
      className={cn(
        "rounded-lg border bg-card transition-colors duration-150 hover:border-border-strong hover:bg-elevated",
        isFailed && "border-status-failed/30 hover:border-status-failed/50"
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[minmax(0,1fr)_11rem_9rem]">
        <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-muted-foreground">
            {repo.isPrivate ? (
              <Lock className="size-4" aria-label="Private repository" />
            ) : (
              <FolderGit2 className="size-4" aria-hidden />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-mono text-[13px] font-medium">
              <span className="text-muted-foreground">{repo.owner}/</span>
              {repo.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-2 truncate text-xs text-subtle">
              <span className="inline-flex items-center gap-1 font-mono">
                <GitBranch className="size-3" aria-hidden />
                {repo.defaultBranch}
              </span>
              {repo.language && <span>· {repo.language}</span>}
              {repo.chunkCount > 0 && (
                <span className="hidden sm:inline">
                  · {repo.chunkCount.toLocaleString()} chunks
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <StatusDot status={isIndexing ? "INDEXING" : repo.indexStatus} />
          <span className="text-xs text-subtle">{indexedLabel(repo)}</span>
        </div>

        <div className="flex items-center gap-1.5 justify-self-end">
          <Button
            size="sm"
            variant={isReady || isIndexing ? "outline" : "default"}
            className="disabled:opacity-100"
            disabled={isIndexing}
            onClick={handlePrimary}
          >
            {isIndexing ? (
              <>
                <Spinner data-icon="inline-start" />
                Indexing
              </>
            ) : isReady ? (
              <>
                Open
                <ArrowRight data-icon="inline-end" />
              </>
            ) : isFailed ? (
              <>
                <RotateCcw data-icon="inline-start" />
                Retry
              </>
            ) : (
              <>
                <Database data-icon="inline-start" />
                Index
              </>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${repo.fullName}`}
                />
              }
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              {isReady && (
                <>
                  <DropdownMenuItem onClick={openChat}>
                    <MessageSquare />
                    Open chat
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push(`/chat/${repo.id}/visualizations`)}
                  >
                    <Network />
                    Visualize
                  </DropdownMenuItem>
                </>
              )}
              {!isIndexing && (
                <DropdownMenuItem onClick={() => indexMutation.mutate(repo.id)}>
                  <RotateCcw />
                  {isReady ? "Re-index" : "Index"}
                </DropdownMenuItem>
              )}
              {repo.htmlUrl && (
                <DropdownMenuItem
                  onClick={() =>
                    window.open(repo.htmlUrl!, "_blank", "noopener,noreferrer")
                  }
                >
                  <ExternalLink />
                  View on GitHub
                </DropdownMenuItem>
              )}
              {canClear && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={clearMutation.isPending}
                    onClick={() => setConfirmOpen(true)}
                  >
                    <Trash2 />
                    Delete index data
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isIndexing && (
        <div className="border-t px-4 py-3">
          <Progress value={progress || 8} />
        </div>
      )}

      {isFailed && repo.errorMessage && (
        <div className="border-t px-4 py-3">
          <IndexErrorAlert message={repo.errorMessage} />
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete index data?"
        description={`This permanently deletes embeddings, diagrams and chat history for ${repo.fullName}.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => clearMutation.mutate(repo.id)}
      />
    </article>
  );
}

export function RepoRowSkeleton() {
  return (
    <div
      className="flex items-center gap-4 rounded-lg border bg-card p-4"
      aria-hidden
    >
      <Skeleton className="size-9" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-48 max-w-full" />
        <Skeleton className="h-3 w-28" />
      </div>
      <Skeleton className="hidden h-8 w-32 md:block" />
      <Skeleton className="h-8 w-20" />
    </div>
  );
}
