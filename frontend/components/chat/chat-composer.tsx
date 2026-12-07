"use client";

import { useState } from "react";
import {
  ArrowUp,
  Bug,
  FileSearch,
  FileText,
  FlaskConical,
  Lightbulb,
  Network,
  Route,
  ShieldCheck,
  Square,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

const QUICK_ACTIONS: { label: string; icon: LucideIcon; prompt: string }[] = [
  { label: "Explain code", icon: FileSearch, prompt: "Explain the selected code clearly. Describe what it does, how it works, its dependencies, and any important edge cases." },
  { label: "Find bugs", icon: Bug, prompt: "Analyze the relevant code for bugs, logical errors, incorrect assumptions, and edge cases. Identify the root cause and suggest specific fixes." },
  { label: "Generate tests", icon: FlaskConical, prompt: "Generate comprehensive unit tests for the relevant code, including happy paths, edge cases, error cases, and important boundary conditions." },
  { label: "Security audit", icon: ShieldCheck, prompt: "Audit the relevant code for security vulnerabilities, including authentication, authorization, injection, data exposure, insecure configurations, and common OWASP risks. Explain the impact and recommended fix for each finding." },
  { label: "Refactor", icon: Wrench, prompt: "Review the relevant code and suggest a cleaner, more maintainable refactoring while preserving its existing behavior. Focus on readability, duplication, complexity, and separation of concerns." },
  { label: "Optimize", icon: Zap, prompt: "Analyze the relevant code for performance bottlenecks. Identify expensive operations, unnecessary work, inefficient queries or API calls, and suggest measurable optimizations." },
  { label: "Architecture", icon: Network, prompt: "Analyze the repository structure and explain the application's architecture, major components, responsibilities, dependencies, and the flow of data between them." },
  { label: "Improve docs", icon: FileText, prompt: "Analyze the relevant code and generate clear developer-focused documentation explaining its purpose, usage, inputs, outputs, dependencies, and important implementation details." },
  { label: "Trace flow", icon: Route, prompt: "Trace how this functionality works through the codebase. Identify the entry point, important functions/classes, dependencies, data transformations, and final output." },
  { label: "Suggestions", icon: Lightbulb, prompt: "Review the relevant code and identify the most important improvements for reliability, maintainability, security, performance, and developer experience. Prioritize the changes by impact." },
];

export function ChatComposer({
  disabled,
  streaming,
  onSend,
  onStop,
}: {
  disabled?: boolean;
  streaming?: boolean;
  onSend: (content: string) => void | Promise<void>;
  onStop?: () => void;
}) {
  const [value, setValue] = useState("");

  async function submit(overrideText?: string) {
    const content = (overrideText ?? value).trim();
    if (!content || disabled || streaming) return;
    setValue("");
    await onSend(content);
  }

  return (
    <div className="sticky bottom-0 border-t bg-background/80 px-4 pt-3 pb-4 backdrop-blur-md">
      <div className="mx-auto max-w-3xl space-y-3">
        <div
          className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Quick prompts"
        >
          {QUICK_ACTIONS.map(({ label, icon: Icon, prompt }) => (
            <button
              key={label}
              type="button"
              disabled={disabled || streaming}
              onClick={() => void submit(prompt)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
            >
              <Icon aria-hidden className="size-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-2 rounded-lg border bg-card p-2 transition-colors duration-150 focus-within:border-border-strong hover:border-border-strong">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Message"
            placeholder="Ask about architecture, files, flows…"
            disabled={disabled}
            className="max-h-48 min-h-10 flex-1 border-0 bg-transparent px-2 py-2 shadow-none hover:border-0 focus-visible:border-0"
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submit();
              }
            }}
          />
          {streaming ? (
            <Button
              size="icon"
              variant="outline"
              onClick={onStop}
              aria-label="Stop generating"
            >
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              size="icon"
              disabled={disabled || !value.trim()}
              onClick={() => void submit()}
              aria-label="Send message"
            >
              {disabled ? <Spinner /> : <ArrowUp />}
            </Button>
          )}
        </div>

        <p className="px-1 text-xs text-subtle">
          <Kbd>↵</Kbd> send · <Kbd>⇧</Kbd> <Kbd>↵</Kbd> new line
        </p>
      </div>
    </div>
  );
}
