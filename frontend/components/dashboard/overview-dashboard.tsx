"use client";

import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  FolderGit2,
  LoaderCircle,
  MessageSquareCode,
} from "lucide-react";

import { RepoRow, RepoRowSkeleton } from "@/components/dashboard/repo-row";
import { Card, CardContent } from "@/components/ui/card";
import { StatusDot } from "@/components/ui/status-dot";
import { Skeleton } from "@/components/ui/skeleton";
import { useRepos } from "@/hooks/use-repos";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: typeof FolderGit2;
}) {
  return (
    <Card size="sm" className="gap-2">
      <CardContent className="space-y-1">
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          {label}
          <Icon className="size-4 text-subtle" aria-hidden />
        </div>
        <p className="text-2xl font-semibold tracking-[-0.03em]">{value}</p>
        {hint ? <p className="text-xs text-subtle">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export function OverviewDashboard() {
  const reposQuery = useRepos();
  const repos = reposQuery.data ?? [];

  const readyCount = repos.filter((repo) => repo.indexStatus === "READY").length;
  const indexingCount = repos.filter(
    (repo) => repo.indexStatus === "INDEXING"
  ).length;
  const failedCount = repos.filter((repo) => repo.indexStatus === "FAILED").length;
  const totalChunks = repos.reduce((sum, repo) => sum + repo.chunkCount, 0);
  const recentRepos = [...repos]
    .sort((a, b) => {
      const aTime = a.indexedAt ? new Date(a.indexedAt).getTime() : 0;
      const bTime = b.indexedAt ? new Date(b.indexedAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 3);

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {reposQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24" />
          ))
        ) : (
          <>
            <StatCard
              label="Repositories"
              value={repos.length}
              hint="Connected from GitHub"
              icon={FolderGit2}
            />
            <StatCard
              label="Ready to chat"
              value={readyCount}
              hint={`${indexingCount} currently indexing`}
              icon={CheckCircle2}
            />
            <StatCard
              label="Indexed chunks"
              value={totalChunks.toLocaleString()}
              hint="Searchable code segments"
              icon={MessageSquareCode}
            />
            <StatCard
              label="Needs attention"
              value={failedCount}
              hint={failedCount > 0 ? "Review failed indexing jobs" : "All repos healthy"}
              icon={failedCount > 0 ? AlertCircle : LoaderCircle}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.02em]">Recent repositories</h2>
            </div>
            <Link
              href="/dashboard"
              className="text-[13px] text-accent-blue hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            {reposQuery.isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <RepoRowSkeleton key={index} />
              ))
            ) : recentRepos.length > 0 ? (
              recentRepos.map((repo) => <RepoRow key={repo.id} repo={repo} />)
            ) : (
              <Card>
                <CardContent className="space-y-2 text-[13px]">
                  <p className="font-medium">No repositories yet</p>
                  <p className="text-muted-foreground">
                    Sync your GitHub repositories to start chatting with your code.
                  </p>
                  <Link href="/dashboard" className="text-accent-blue hover:underline">
                    Go to repositories
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold tracking-[-0.02em]">Workspace status</h2>
          <Card>
            <CardContent className="divide-y">
              {reposQuery.isLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="my-2 h-6" />
                ))
              ) : (
                (["READY", "INDEXING", "PENDING", "FAILED"] as const).map((st) => (
                  <div key={st} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <StatusDot status={st} />
                    <span className="font-mono text-[13px]">
                      {repos.filter((r) => r.indexStatus === st).length}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
