import { ArrowRight, Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-obsidian text-alabaster">
      <a
        href="#autonomous-execution"
        className="group container-page flex h-10 items-center justify-center gap-2 text-center text-[13px]"
      >
        <span className="hidden items-center gap-1 rounded-full bg-terracotta/15 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-terracotta uppercase sm:inline-flex">
          <Sparkles className="size-3" aria-hidden />
          New
        </span>
        <span className="truncate">
          <span className="font-semibold">Veridian 4.0:</span>{" "}
          <span className="text-alabaster/80">Autonomous Revenue Workflows are now live</span>
          <span className="text-alabaster/40"> — </span>
          <span className="font-medium text-alabaster underline-offset-4 group-hover:underline">Read the Report</span>
        </span>
        <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </a>
    </div>
  );
}
