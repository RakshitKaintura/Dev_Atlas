"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, PanelLeft } from "lucide-react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessages } from "@/components/chat/chat-messages";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { IndexingState } from "@/components/chat/indexing-state";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useChatMessages, useChatSessions, useCreateChatSession, useStreamChat } from "@/hooks/use-chat";
import { useIndexStatus, useRepository, useClearIndex } from "@/hooks/use-repos";
import { ProcessingAnimation } from "@/components/chat/processing-animation";

export function ChatView({ repoId }: { repoId: string }) {
  const repoQuery = useRepository(repoId);
  const isIndexing = repoQuery.data?.indexStatus === "INDEXING";
  const statusQuery = useIndexStatus(
    repoId,
    isIndexing || repoQuery.data?.indexStatus === "PENDING"
  );

  const indexStatus =
    statusQuery.data?.indexStatus ?? repoQuery.data?.indexStatus;
  const ready = indexStatus === "READY";

  const sessionsQuery = useChatSessions(repoId, ready);
  const createSession = useCreateChatSession(repoId);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const autoCreateRef = useRef(false);

  const sessionId =
    selectedSessionId ?? sessionsQuery.data?.[0]?.id ?? null;

  const messagesQuery = useChatMessages(sessionId);
  const { send, stop, streaming, streamText } = useStreamChat(sessionId);
  const clearIndex = useClearIndex();

  useEffect(() => {
    if (!ready || sessionsQuery.isLoading) return;
    if (sessionsQuery.data && sessionsQuery.data.length > 0) return;
    if (
      !sessionsQuery.isSuccess ||
      (sessionsQuery.data?.length ?? 0) > 0 ||
      autoCreateRef.current
    ) {
      return;
    }

    autoCreateRef.current = true;
    createSession.mutate(undefined, {
      onSuccess: (session) => setSelectedSessionId(session.id),
      onError: () => {
        autoCreateRef.current = false;
      },
    });
  }, [
    ready,
    sessionsQuery.isLoading,
    sessionsQuery.isSuccess,
    sessionsQuery.data,
    createSession,
  ]);

  if (repoQuery.isLoading) {
    return (
      <AppShell title="Loading chat…">
        <div className="grid flex-1 gap-4 p-4 md:grid-cols-[18rem_1fr]">
          <Skeleton className="min-h-80 rounded-2xl" />
          <Skeleton className="min-h-80 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  if (repoQuery.isError || !repoQuery.data) {
    return (
      <AppShell title="Repository unavailable">
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
          <p className="text-sm text-muted-foreground">
            {(repoQuery.error as Error)?.message ?? "Repository not found"}
          </p>
          <Button nativeButton={false} render={<Link href="/dashboard" />}>Back to dashboard</Button>
        </div>
      </AppShell>
    );
  }

  const repo = repoQuery.data;

  return (
    <AppShell
      crumbs={[
        { label: "DevAtlas", href: "/dashboard" },
        { label: repo.fullName, mono: true },
        { label: "Chat" },
      ]}
      actions={
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          aria-label="Back to repositories"
          render={<Link href="/dashboard" />}
        >
          <ArrowLeft data-icon="inline-start" />
          <span className="hidden sm:inline">Repos</span>
        </Button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row relative">
        {isSidebarOpen && (
          <ChatSidebar
            repo={{
              ...repo,
              indexStatus: indexStatus ?? repo.indexStatus,
              filesProcessed:
                statusQuery.data?.filesProcessed ?? repo.filesProcessed,
              filesTotal: statusQuery.data?.filesTotal ?? repo.filesTotal,
              chunkCount: statusQuery.data?.chunkCount ?? repo.chunkCount,
              errorMessage: statusQuery.data?.errorMessage ?? repo.errorMessage,
            }}
            sessionId={sessionId}
            onSelectSession={setSelectedSessionId}
            onClose={() => setIsSidebarOpen(false)}
            clearIndex={clearIndex}
          />
        )}

        <section className="flex min-h-[70vh] min-w-0 flex-1 flex-col relative">
          {!isSidebarOpen && (
            <div className="absolute left-4 top-4 z-10">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md bg-background shadow-sm"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open chat history"
              >
                <PanelLeft className="size-4 text-muted-foreground" />
              </Button>
            </div>
          )}
          
          {clearIndex.isPending ? (
            <div className="flex h-full w-full items-center justify-center p-4">
              <ProcessingAnimation stage="DELETING" />
            </div>
          ) : !ready ? (
            <IndexingState repo={repo} status={statusQuery.data} />
          ) : (
            <>
              <ChatMessages
                repo={repo}
                messages={messagesQuery.data ?? []}
                streamText={streamText}
                isStreaming={streaming}
                isLoading={messagesQuery.isLoading}
              />
              <ChatComposer
                disabled={!sessionId}
                streaming={streaming}
                onSend={send}
                onStop={stop}
              />
            </>
          )}
        </section>
      </div>
    </AppShell>
  );
}
