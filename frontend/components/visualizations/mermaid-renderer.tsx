"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import { toPng } from "html-to-image";
import { useTheme } from "next-themes";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Maximize,
  Minimize,
  RotateCcw,
  ScanSearch,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const THEMES = {
  dark: {
    background: "#000000",
    primaryColor: "#0a0a0a",
    primaryBorderColor: "#333333",
    primaryTextColor: "#ededed",
    secondaryColor: "#111111",
    tertiaryColor: "#0a0a0a",
    lineColor: "#6b6b6b",
    textColor: "#ededed",
    clusterBkg: "#0a0a0a",
    clusterBorder: "#1f1f1f",
    edgeLabelBackground: "#000000",
    nodeBorder: "#333333",
    mainBkg: "#0a0a0a",
  },
  light: {
    background: "#ffffff",
    primaryColor: "#ffffff",
    primaryBorderColor: "#d4d4d4",
    primaryTextColor: "#171717",
    secondaryColor: "#fafafa",
    tertiaryColor: "#ffffff",
    lineColor: "#8f8f8f",
    textColor: "#171717",
    clusterBkg: "#fafafa",
    clusterBorder: "#eaeaea",
    edgeLabelBackground: "#ffffff",
    nodeBorder: "#d4d4d4",
    mainBkg: "#ffffff",
  },
} as const;

function ToolButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClick}
            aria-label={label}
          />
        }
      >
        <Icon />
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

interface MermaidRendererProps {
  chart: string;
  onNodeClick?: (nodeText: string) => void;
  selectedNode?: string | null;
}

export function MermaidRenderer({
  chart,
  onNodeClick,
  selectedNode,
}: MermaidRendererProps) {
  const { resolvedTheme } = useTheme();
  const mode = resolvedTheme === "light" ? "light" : "dark";
  const wrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const transformRef = useRef<ReactZoomPanPinchRef>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const fit = useCallback(() => {
    const viewport = viewportRef.current;
    const svg = containerRef.current?.querySelector("svg");
    const api = transformRef.current;
    if (!viewport || !svg || !api) return;
    const w = Number(svg.getAttribute("width"));
    const h = Number(svg.getAttribute("height"));
    if (!w || !h) return;
    const pad = 48;
    const scale = Math.min(
      (viewport.clientWidth - pad) / w,
      (viewport.clientHeight - pad - 56) / h,
      1.5
    );
    api.setTransform(
      (viewport.clientWidth - w * scale) / 2,
      (viewport.clientHeight - 56 - h * scale) / 2,
      scale,
      0
    );
  }, []);

  // Render the diagram
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !chart) return;
    let cancelled = false;

    mermaid.initialize({
      startOnLoad: false,
      theme: "base",
      securityLevel: "strict",
      fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
      themeVariables: THEMES[mode],
    });

    const renderId = `mermaid-${Math.random().toString(36).slice(2, 9)}`;
    mermaid
      .render(renderId, chart)
      .then(({ svg }) => {
        if (cancelled) return;
        setError(null);
        container.innerHTML = svg;
        const el = container.querySelector("svg");
        const box = el?.viewBox.baseVal;
        if (el && box && box.width) {
          el.setAttribute("width", String(box.width));
          el.setAttribute("height", String(box.height));
        }
        container.querySelectorAll(".node").forEach((node) => {
          const title = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "title"
          );
          title.textContent = "Click to learn more";
          node.querySelector("title")?.remove();
          node.appendChild(title);
        });
        requestAnimationFrame(fit);
        void document.fonts.ready.then(() => {
          if (!cancelled) requestAnimationFrame(fit);
        });
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setError(e.message || "Failed to render diagram");
      });

    return () => {
      cancelled = true;
    };
  }, [chart, mode, fit]);

  // Node click delegation
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !onNodeClick) return;
    const handle = (e: MouseEvent) => {
      const node = (e.target as Element).closest(".node");
      if (!node) return;
      const label =
        node.querySelector(".nodeLabel")?.textContent || node.textContent;
      if (label) onNodeClick(label.trim());
    };
    container.addEventListener("click", handle);
    return () => container.removeEventListener("click", handle);
  }, [onNodeClick]);

  // Mark the selected node
  useEffect(() => {
    containerRef.current?.querySelectorAll(".node").forEach((node) => {
      const label = (
        node.querySelector(".nodeLabel")?.textContent || node.textContent
      )?.trim();
      node.classList.toggle(
        "is-selected",
        !!selectedNode && label === selectedNode
      );
    });
  }, [selectedNode, chart, mode, error]);

  // Fullscreen state, refit afterwards
  useEffect(() => {
    const onFs = () => {
      setIsFullscreen(!!document.fullscreenElement);
      requestAnimationFrame(fit);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, [fit]);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      wrapperRef.current?.requestFullscreen().catch(console.error);
    } else {
      document.exitFullscreen().catch(console.error);
    }
  }

  async function copySource() {
    await navigator.clipboard.writeText(chart);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function exportPng() {
    const node = containerRef.current;
    if (!node) return;
    const dataUrl = await toPng(node, {
      backgroundColor: THEMES[mode].background,
      pixelRatio: 2,
      style: { transform: "none" },
    });
    const a = document.createElement("a");
    a.download = "devatlas-diagram.png";
    a.href = dataUrl;
    a.click();
  }

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "canvas-dots mermaid-canvas relative overflow-hidden border bg-background",
        isFullscreen
          ? "h-screen rounded-none border-0"
          : "h-full min-h-[420px] rounded-lg"
      )}
    >
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-auto p-6">
          <div role="alert" className="flex max-w-xl items-start gap-2 text-sm">
            <AlertCircle
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-status-failed"
            />
            <div>
              <p className="font-medium">This diagram could not be rendered</p>
              <p className="mt-1 font-mono text-xs whitespace-pre-wrap text-muted-foreground">
                {error}
              </p>
            </div>
          </div>
          <pre className="max-h-60 w-full max-w-xl overflow-auto rounded-md border bg-card p-4 font-mono text-xs text-muted-foreground">
            {chart}
          </pre>
        </div>
      ) : (
        <div
          ref={viewportRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          <TransformWrapper
            ref={transformRef}
            initialScale={1}
            minScale={0.1}
            maxScale={8}
            limitToBounds={false}
            wheel={{ step: 0.03 }}
            doubleClick={{ disabled: true }}
          >
            <TransformComponent
              wrapperStyle={{ width: "100%", height: "100%" }}
              contentStyle={{ width: "max-content", height: "max-content" }}
            >
              <div ref={containerRef} className="[&_.node]:cursor-pointer" />
            </TransformComponent>
          </TransformWrapper>
        </div>
      )}

      {!error && (
        <div
          role="toolbar"
          aria-label="Diagram controls"
          className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border bg-card p-1"
        >
          <ToolButton
            label="Zoom in"
            icon={ZoomIn}
            onClick={() => transformRef.current?.zoomIn()}
          />
          <ToolButton
            label="Zoom out"
            icon={ZoomOut}
            onClick={() => transformRef.current?.zoomOut()}
          />
          <ToolButton
            label="Reset zoom"
            icon={RotateCcw}
            onClick={() => transformRef.current?.resetTransform()}
          />
          <ToolButton label="Fit to screen" icon={ScanSearch} onClick={fit} />
          <span aria-hidden className="mx-1 h-5 w-px bg-border" />
          <ToolButton
            label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            icon={isFullscreen ? Minimize : Maximize}
            onClick={toggleFullscreen}
          />
          <ToolButton
            label={copied ? "Copied" : "Copy Mermaid source"}
            icon={copied ? Check : Copy}
            onClick={() => void copySource()}
          />
          <ToolButton
            label="Export PNG"
            icon={Download}
            onClick={() => void exportPng()}
          />
        </div>
      )}
    </div>
  );
}
