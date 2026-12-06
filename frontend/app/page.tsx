import { MessageSquareCode, MousePointerClick, Workflow } from "lucide-react";

import { ProductPreview } from "@/components/landing/product-preview";
import { RepoUrlForm } from "@/components/landing/repo-url-form";
import { SiteFooter, SiteNav } from "@/components/layout/site-nav";

const features = [
  {
    icon: MessageSquareCode,
    title: "Chat with your repo",
    body: "Ask questions in plain English. Answers are grounded in your code and cite the exact files and lines.",
  },
  {
    icon: Workflow,
    title: "Auto-generated diagrams",
    body: "Architecture, ER, data flow, working flow, component tree and API map, generated as Mermaid.",
  },
  {
    icon: MousePointerClick,
    title: "Click-to-explain",
    body: "Click any node in a diagram to get an explanation backed by the code behind it.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteNav />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b">
          <div className="hero-glow pointer-events-none absolute inset-0" />
          <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pt-20 pb-16 text-center sm:px-6 md:pt-28 md:pb-24">
            <p className="mb-6 rounded-full border px-3 py-1 font-mono text-xs text-muted-foreground">
              RAG for your codebase
            </p>
            <h1 className="text-balance text-4xl font-bold tracking-[-0.04em] sm:text-6xl md:text-7xl">
              Understand any repo, in minutes.
            </h1>
            <p className="mt-6 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
              Index a GitHub repository, chat with it, and explore it as diagrams.
            </p>
            <div className="mt-10 flex w-full justify-center">
              <RepoUrlForm />
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-14 border-b">
          <div className="mx-auto max-w-6xl border-x">
            <div className="grid divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="p-6 transition-colors duration-150 hover:bg-card sm:p-8"
                >
                  <div className="mb-4 flex size-9 items-center justify-center rounded-md border bg-card">
                    <f.icon className="size-4" />
                  </div>
                  <h2 className="text-base font-semibold tracking-[-0.01em]">
                    {f.title}
                  </h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {f.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="preview" className="relative scroll-mt-14 overflow-hidden">
          <div className="hero-glow pointer-events-none absolute inset-0 rotate-180 opacity-60" />
          <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 md:py-24">
            <div className="mb-10 text-center">
              <h2 className="text-balance text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
                Ask a question. See the answer.
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Chat and diagrams, side by side.
              </p>
            </div>
            <ProductPreview />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
