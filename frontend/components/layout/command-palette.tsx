"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { FolderGit2, LayoutGrid, Search, Settings, SunMoon } from "lucide-react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useRepos } from "@/hooks/use-repos";

const noopSubscribe = () => () => {};
const isMacSnapshot = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function CommandPalette() {
  const isMac = useSyncExternalStore(noopSubscribe, isMacSnapshot, () => true);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const reposQuery = useRepos();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function run(action: () => void) {
    setOpen(false);
    action();
  }

  const repos = reposQuery.data ?? [];

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        className="gap-2 text-muted-foreground"
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search</span>
        <Kbd className="hidden sm:inline-flex">{isMac ? "⌘K" : "Ctrl K"}</Kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder="Search repositories and pages…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Pages">
              <CommandItem onSelect={() => run(() => router.push("/dashboard"))}>
                <FolderGit2 />
                Repositories
              </CommandItem>
              <CommandItem
                onSelect={() => run(() => router.push("/dashboard/overview"))}
              >
                <LayoutGrid />
                Overview
              </CommandItem>
              <CommandItem
                onSelect={() => run(() => router.push("/dashboard/settings"))}
              >
                <Settings />
                Settings
              </CommandItem>
              <CommandItem
                onSelect={() =>
                  run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))
                }
              >
                <SunMoon />
                Toggle theme
              </CommandItem>
            </CommandGroup>
            {repos.length > 0 && (
              <CommandGroup heading="Repositories">
                {repos.map((repo) => (
                  <CommandItem
                    key={repo.id}
                    value={repo.fullName}
                    onSelect={() => run(() => router.push(`/chat/${repo.id}`))}
                  >
                    <FolderGit2 />
                    <span className="font-mono text-xs">{repo.fullName}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
