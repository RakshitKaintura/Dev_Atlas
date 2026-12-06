"use client";

import { Suspense } from "react";

import { RequireAuth } from "@/components/providers/require-auth";
import { AppShell } from "@/components/layout/app-shell";
import { RepoDashboard } from "@/components/dashboard/repo-dashboard";
import { RepoRowSkeleton } from "@/components/dashboard/repo-row";

function DashboardFallback() {
  return (
    <div className="flex flex-col gap-2 p-4 md:p-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <RepoRowSkeleton key={i} />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <AppShell hideHeader>
        <Suspense fallback={<DashboardFallback />}>
          <RepoDashboard />
        </Suspense>
      </AppShell>
    </RequireAuth>
  );
}
