"use client";

import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useState } from "react";
import { Network, PanelLeftClose, Plus, RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusDot } from "@/components/ui/status-dot";
import {
  useChatSessions,
  useCreateChatSession,
  useDeleteChatSession,
} from "@/hooks/use-chat";
import { useClearIndex, useStartIndexing } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

export function ChatSidebar({
  repo,
  sessionId,
  onSelectSession,
  onClose,
  clearIndex,
}: {
  repo: Repository;
  sessionId: string | null;
  onSelectSession: (id: string) => void;
  onClose?: () => void;
  clearIndex: ReturnType<typeof useClearIndex>;
}) {
  const ready = repo.indexStatus === "READY";
  const sessionsQuery = useChatSessions(repo.id, ready);
  const createSession = useCreateChatSession(repo.id);
  const deleteSession = useDeleteChatSession(repo.id);
  const reindex = useStartIndexing();
  const [confirmClear, setConfirmClear] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);

  return (
    <aside className="flex h-full w-full flex-col">
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1.5">
            <p className="truncate font-mono text-[13px] font-medium" title={repo.fullName}>
              {repo.fullName}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <StatusDot status={repo.indexStatus} />
              {repo.isPrivate && <span className="text-xs text-subtle">Private</span>}
            </div>
          </div>
          {onClose && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="shrink-0"
              onClick={onClose}
              aria-label="Close chat history"
            >
              <PanelLeftClose />
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1"
            disabled={!ready || createSession.isPending}
            onClick={() =>
              createSession.mutate("New chat", {
                onSuccess: (session) => onSelectSession(session.id),
              })
            }
          >
            <Plus data-icon="inline-start" />
            New chat
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={reindex.isPending || repo.indexStatus === "INDEXING"}
            onClick={() => reindex.mutate(repo.id)}
            aria-label="Re-index repository"
          >
            <RotateCcw />
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={repo.indexStatus === "PENDING" || clearIndex.isPending}
            onClick={() => setConfirmClear(true)}
            aria-label="Delete index data"
          >
            <Trash2 />
          </Button>
        </div>

        <Button
          nativeButton={false}
          render={<Link href={`/chat/${repo.id}/visualizations`} />}
          variant="outline"
          size="sm"
          className="w-full"
          disabled={!ready}
        >
          <Network data-icon="inline-start" />
          Visualizations
        </Button>
      </div>

      <div className="border-t px-4 py-2.5 text-xs text-muted-foreground">Sessions</div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-0.5 px-2 pb-4">
          {!ready && (
            <p className="px-2 text-xs text-subtle">
              Sessions unlock after indexing completes.
            </p>
          )}

          {sessionsQuery.isLoading &&
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-11" />)}

          {sessionsQuery.data?.map((session) => (
            <div
              key={session.id}
              className={cn(
                "group relative flex items-center rounded-md transition-colors duration-150 hover:bg-muted",
                sessionId === session.id && "bg-muted"
              )}
            >
              <button
                type="button"
                onClick={() => onSelectSession(session.id)}
                aria-current={sessionId === session.id ? "true" : undefined}
                className="min-w-0 flex-1 rounded-md px-2.5 py-2 text-left"
              >
                <p className="truncate text-[13px] font-medium">{session.title}</p>
                <p className="text-xs text-subtle">
                  {formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}
                </p>
              </button>
              <Button
                variant="ghost"
                size="icon-xs"
                className="mr-1.5 shrink-0 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                onClick={() => setSessionToDelete(session.id)}
                disabled={deleteSession.isPending}
                aria-label={`Delete chat session ${session.title}`}
              >
                <Trash2 />
              </Button>
            </div>
          ))}

          {ready && sessionsQuery.isSuccess && sessionsQuery.data.length === 0 && (
            <p className="px-2 text-xs text-subtle">No chats yet. Start one to begin.</p>
          )}
        </div>
      </ScrollArea>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Delete index data?"
        description="This permanently deletes all indexed data, diagrams and chat history for this repository."
        confirmLabel="Delete"
        destructive
        onConfirm={() =>
          clearIndex.mutate(repo.id, {
            onSuccess: () => {
              if (sessionId) onSelectSession("");
            },
          })
        }
      />

      <ConfirmDialog
        open={sessionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setSessionToDelete(null);
        }}
        title="Delete this chat?"
        description="The conversation and its messages will be permanently deleted."
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          const id = sessionToDelete;
          if (!id) return;
          deleteSession.mutate(id, {
            onSuccess: () => {
              if (sessionId === id) onSelectSession("");
            },
          });
        }}
      />
    </aside>
  );
}
