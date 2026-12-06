"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { FolderGit2, RefreshCw } from "lucide-react";

import {
  DashboardHeader,
  type FilterStatus,
} from "@/components/dashboard/dashboard-header";
import { RepoRow, RepoRowSkeleton } from "@/components/dashboard/repo-row";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useRefreshRepos, useRepos } from "@/hooks/use-repos";

export function RepoDashboard() {
  const reposQuery = useRepos();
  const refresh = useRefreshRepos();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [status, setStatus] = useState<FilterStatus>("ALL");

  const filtered = useMemo(() => {
    const list = reposQuery.data ?? [];
    const q = search.trim().toLowerCase();

    return list.filter((repo) => {
      if (status !== "ALL" && repo.indexStatus !== status) return false;
      if (!q) return true;
      return (
        repo.fullName.toLowerCase().includes(q) ||
        (repo.description ?? "").toLowerCase().includes(q) ||
        (repo.language ?? "").toLowerCase().includes(q)
      );
    });
  }, [reposQuery.data, search, status]);

  const readyCount =
    reposQuery.data?.filter((r) => r.indexStatus === "READY").length ?? 0;
  const hasRepos = (reposQuery.data?.length ?? 0) > 0;

  return (
    <div className="flex min-h-full flex-col">
      <DashboardHeader
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        totalCount={reposQuery.data?.length}
        readyCount={readyCount}
        onSync={() => refresh.mutate()}
        isSyncing={refresh.isPending || reposQuery.isFetching}
      />

      <div className="flex flex-1 flex-col gap-2 p-4 md:p-6">
        {reposQuery.isLoading &&
          Array.from({ length: 6 }).map((_, i) => <RepoRowSkeleton key={i} />)}

        {reposQuery.isError && (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderGit2 />
              </EmptyMedia>
              <EmptyTitle>Couldn’t load repositories</EmptyTitle>
              <EmptyDescription>
                {(reposQuery.error as Error).message}
              </EmptyDescription>
            </EmptyHeader>
            <Button onClick={() => void reposQuery.refetch()}>Try again</Button>
          </Empty>
        )}

        {reposQuery.isSuccess && filtered.length === 0 && (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderGit2 />
              </EmptyMedia>
              <EmptyTitle>
                {hasRepos ? "No repositories match" : "No repositories yet"}
              </EmptyTitle>
              <EmptyDescription>
                {hasRepos
                  ? "Try a different search or clear the status filter."
                  : "Sync your GitHub account to see your repositories here."}
              </EmptyDescription>
            </EmptyHeader>
            {!hasRepos && (
              <Button onClick={() => refresh.mutate()} disabled={refresh.isPending}>
                <RefreshCw data-icon="inline-start" />
                Sync from GitHub
              </Button>
            )}
          </Empty>
        )}

        {reposQuery.isSuccess &&
          filtered.map((repo) => <RepoRow key={repo.id} repo={repo} />)}
      </div>
    </div>
  );
}
