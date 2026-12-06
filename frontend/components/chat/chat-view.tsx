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
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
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
  const isMobile = useIsMobile();
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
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
        <div className="grid flex-1 md:grid-cols-[18rem_1fr]">
          <Skeleton className="hidden rounded-none md:block" />
          <div className="space-y-3 p-6">
            <Skeleton className="ml-auto h-10 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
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

  const sidebar = (onClose: () => void, closeOnSelect = false) => (
    <ChatSidebar
      repo={{
        ...repo,
        indexStatus: indexStatus ?? repo.indexStatus,
        filesProcessed: statusQuery.data?.filesProcessed ?? repo.filesProcessed,
        filesTotal: statusQuery.data?.filesTotal ?? repo.filesTotal,
        chunkCount: statusQuery.data?.chunkCount ?? repo.chunkCount,
        errorMessage: statusQuery.data?.errorMessage ?? repo.errorMessage,
      }}
      sessionId={sessionId}
      onSelectSession={(id) => {
        setSelectedSessionId(id);
        if (closeOnSelect) setMobileOpen(false);
      }}
      onClose={onClose}
      clearIndex={clearIndex}
    />
  );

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
      <div className="relative flex min-h-0 flex-1">
        {!isMobile && desktopOpen && (
          <div className="hidden w-72 shrink-0 border-r md:block">{sidebar(() => setDesktopOpen(false))}</div>
        )}
        {isMobile && (
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetContent side="left" className="p-0 data-[side=left]:w-80">
              <SheetTitle className="sr-only">Chat history</SheetTitle>
              <SheetDescription className="sr-only">Sessions and repository actions</SheetDescription>
              {sidebar(() => setMobileOpen(false), true)}
            </SheetContent>
          </Sheet>
        )}

        <section className="relative flex min-w-0 flex-1 flex-col">
          {(isMobile || !desktopOpen) && (
            <div className="absolute top-3 left-3 z-10">
              <Button
                variant="outline"
                size="icon-sm"
                className="bg-background"
                onClick={() => (isMobile ? setMobileOpen(true) : setDesktopOpen(true))}
                aria-label="Open chat history"
              >
                <PanelLeft />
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
