"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-auth";
import { getGitHubLoginUrl } from "@/lib/api";

/** Accepts `https://github.com/owner/name`, `github.com/owner/name` or `owner/name`. */
export function parseRepoInput(raw: string): string | null {
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
  const match = cleaned.match(/^([\w.-]+)\/([\w.-]+)/);
  return match ? `${match[1]}/${match[2]}` : null;
}

export function RepoUrlForm() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const repo = parseRepoInput(value);
    if (!repo) {
      setError("Enter a GitHub URL or owner/repo.");
      return;
    }
    setError(null);
    if (user) {
      router.push(`/dashboard?q=${encodeURIComponent(repo)}`);
    } else {
      window.location.href = getGitHubLoginUrl();
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-xl" noValidate>
      <div className="flex flex-col gap-2 rounded-lg border bg-card p-1.5 transition-colors duration-150 focus-within:border-border-strong hover:border-border-strong sm:flex-row sm:items-center">
        <label htmlFor="repo-url" className="sr-only">
          GitHub repository URL
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-2 px-2">
          <GitHubIcon className="size-4 shrink-0 text-subtle" />
          <input
            id="repo-url"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder="github.com/owner/repo"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "repo-url-error" : undefined}
            className="h-9 min-w-0 flex-1 bg-transparent font-mono text-[13px] text-foreground outline-none placeholder:text-subtle focus-visible:outline-none"
          />
        </div>
        <Button type="submit" size="lg" className="sm:w-auto">
          Analyze
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
      <p
        id="repo-url-error"
        role={error ? "alert" : undefined}
        className="mt-2 min-h-4 text-left text-xs text-status-failed"
      >
        {error}
      </p>
    </form>
  );
}
