"use client";

import { useEffect, useRef } from "react";

import { ChatMarkdown } from "@/components/chat/chat-markdown";
import { CitationChips } from "@/components/chat/citation-chips";
import { DevAtlasIcon } from "@/components/icons/devatlas-icon";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatMessage, Repository } from "@/lib/api";

function AssistantRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <DevAtlasIcon variant="mono" className="mt-1 size-5 text-foreground" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div role="status" className="flex h-7 items-center gap-1.5">
      <span className="sr-only">DevAtlas is thinking</span>
      {["[animation-delay:-0.3s]", "[animation-delay:-0.15s]", ""].map((delay, i) => (
        <span
          key={i}
          aria-hidden
          className={`size-1.5 animate-pulse rounded-full bg-muted-foreground ${delay}`}
        />
      ))}
    </div>
  );
}

export function ChatMessages({
  repo,
  messages,
  streamText,
  isStreaming,
  isLoading,
}: {
  repo: Repository;
  messages: ChatMessage[];
  streamText?: string;
  isStreaming?: boolean;
  isLoading?: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bottomRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }, [messages, streamText]);

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8">
        <Skeleton className="ml-auto h-10 w-1/2" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8">
        {messages.length === 0 && !streamText && !isStreaming && (
          <div className="py-16 text-center">
            <DevAtlasIcon variant="mono" className="mx-auto mb-4 size-8" />
            <h2 className="text-lg font-semibold tracking-[-0.02em]">
              Ask anything about{" "}
              <span className="font-mono text-base">{repo.name}</span>
            </h2>
            <p className="mt-2 text-[13px] text-muted-foreground">
              Try “Where is authentication handled?” or “Explain the indexing
              flow.”
            </p>
          </div>
        )}

        {messages.map((message) =>
          message.role === "USER" ? (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-lg border bg-card px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                {message.content}
              </div>
            </div>
          ) : (
            <AssistantRow key={message.id}>
              <ChatMarkdown content={message.content} />
              {message.citations?.length > 0 && (
                <CitationChips repo={repo} citations={message.citations} />
              )}
            </AssistantRow>
          )
        )}

        {isStreaming && !streamText && (
          <AssistantRow>
            <TypingIndicator />
          </AssistantRow>
        )}

        {streamText && (
          <AssistantRow>
            <ChatMarkdown content={streamText} isStreaming />
            <span
              aria-hidden
              className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-foreground/60 align-middle"
            />
          </AssistantRow>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
