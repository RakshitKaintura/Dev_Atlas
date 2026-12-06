"use client";

import { useState } from "react";
import { ChevronRight, ExternalLink, FileCode2 } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { Citation, Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

export function citationHref(repo: Repository, citation: Citation) {
  const line =
    citation.startLine != null
      ? `#L${citation.startLine}${
          citation.endLine && citation.endLine !== citation.startLine
            ? `-L${citation.endLine}`
            : ""
        }`
      : "";
  return `https://github.com/${repo.fullName}/blob/${repo.defaultBranch}/${citation.filePath}${line}`;
}

function citationLabel(citation: Citation) {
  if (citation.startLine == null) return citation.filePath;
  const end =
    citation.endLine && citation.endLine !== citation.startLine
      ? `-${citation.endLine}`
      : "";
  return `${citation.filePath}:${citation.startLine}${end}`;
}

/** Collapsible "Sources (n)" list of retrieved file paths. */
export function CitationChips({
  repo,
  citations,
  defaultOpen = false,
}: {
  repo: Repository;
  citations: Citation[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (!citations.length) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mt-4">
      <CollapsibleTrigger
        className="group inline-flex items-center gap-1.5 rounded-md py-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-3.5 transition-transform duration-150",
            open && "rotate-90"
          )}
        />
        Sources
        <span className="font-mono text-subtle">({citations.length})</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="mt-2 divide-y overflow-hidden rounded-md border">
          {citations.map((citation, index) => (
            <li key={`${citation.filePath}-${index}`}>
              <a
                href={citationHref(repo, citation)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-2 font-mono text-xs text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
              >
                <FileCode2 aria-hidden className="size-3.5 shrink-0 text-subtle" />
                <span className="min-w-0 flex-1 truncate">
                  {citationLabel(citation)}
                </span>
                <ExternalLink aria-hidden className="size-3 shrink-0 text-subtle" />
              </a>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
