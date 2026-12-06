"use client";

import { Plus, Search } from "lucide-react";

import { CommandPalette } from "@/components/layout/command-palette";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import type { IndexStatus } from "@/lib/api";

export type FilterStatus = "ALL" | IndexStatus;

type DashboardHeaderProps = {
  search: string;
  onSearchChange: (value: string) => void;
  status: FilterStatus;
  onStatusChange: (value: FilterStatus) => void;
  totalCount?: number;
  readyCount?: number;
  onSync: () => void;
  isSyncing?: boolean;
};

const statusFilters: { value: FilterStatus; label: string }[] = [
  { value: "ALL", label: "All statuses" },
  { value: "READY", label: "Ready" },
  { value: "INDEXING", label: "Processing" },
  { value: "PENDING", label: "Not indexed" },
  { value: "FAILED", label: "Failed" },
];

export function DashboardHeader({
  search,
  onSearchChange,
  status,
  onStatusChange,
  totalCount,
  readyCount,
  onSync,
  isSyncing,
}: DashboardHeaderProps) {
  return (
    <div className="border-b">
      <div className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
        <SidebarTrigger className="-ml-1" aria-label="Toggle sidebar" />
        <div className="min-w-0 flex-1">
          <Breadcrumbs
            crumbs={[{ label: "DevAtlas", href: "/dashboard" }, { label: "Repositories" }]}
          />
        </div>
        <CommandPalette />
        <ModeToggle />
      </div>

      <div className="flex flex-col gap-4 px-4 py-6 md:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em]">
              Repositories
            </h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {totalCount != null
                ? `${totalCount} connected · ${readyCount ?? 0} ready`
                : "Sync from GitHub, then index a repo to start chatting."}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
            />
            <Input
              type="search"
              aria-label="Search repositories"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search repositories…"
              className="pl-9"
            />
          </div>
          <Select
            value={status}
            onValueChange={(v) => v && onStatusChange(v as FilterStatus)}
          >
            <SelectTrigger aria-label="Filter by status" className="w-full sm:w-40">
              <SelectValue>
                {statusFilters.find((f) => f.value === status)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusFilters.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={onSync} disabled={isSyncing}>
            {isSyncing ? <Spinner data-icon="inline-start" /> : <Plus data-icon="inline-start" />}
            Add repo
          </Button>
        </div>
      </div>
    </div>
  );
}
