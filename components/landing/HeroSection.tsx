import { ArrowRight, CircleCheck, PlayCircle } from "lucide-react";
import { DemoLoginButton } from "./DemoLoginButton";
import { OpenDemoButton } from "./DemoModalProvider";
import { HeroTelemetry } from "./HeroTelemetry";

export function HeroSection({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_85%_-10%,rgba(11,59,45,0.10),transparent_60%),radial-gradient(800px_500px_at_0%_100%,rgba(224,90,54,0.08),transparent_60%),linear-gradient(180deg,#F7F6F2_0%,#FFFFFF_100%)]"
      />
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)]" />

      <div className="relative container-page grid grid-cols-1 items-center gap-12 pt-14 pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-7">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-pine/15 bg-white/80 py-1 pr-3 pl-1 shadow-sm">
            <span className="rounded-full bg-pine px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-alabaster">4.0</span>
            <span className="eyebrow text-pine">Enterprise AI Operating System</span>
          </span>

          <h1 className="mt-6 display animate-fade-up text-[2.75rem] leading-[1.02] text-ink [animation-delay:60ms] sm:text-6xl lg:text-[4.35rem]">
            Unify your revenue,
            <br />
            data, and <span className="text-pine">autonomous</span>
            <br />
            <span className="relative whitespace-nowrap">
              workflows.
              <svg aria-hidden viewBox="0 0 300 14" className="absolute -bottom-2 left-0 h-3 w-full text-terracotta" preserveAspectRatio="none">
                <path d="M2 10C70 3 160 2 298 8" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-xl animate-fade-up text-lg leading-relaxed text-ink-muted [animation-delay:120ms]">
            Veridian is the AI-native operating system for the enterprise. Connect every customer signal, govern every
            dataset, and let accountable agents execute the work — across sales, service and commerce.
          </p>

          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:180ms] sm:flex-row">
            <OpenDemoButton
              intent="demo"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-brand bg-terracotta px-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(224,90,54,0.9)] transition-colors hover:bg-terracotta-hover"
            >
              Request a Live Demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </OpenDemoButton>
            <a
              href="#platform"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-brand border border-ink/15 bg-white/70 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-pine hover:text-pine"
            >
              <PlayCircle className="size-4" aria-hidden />
              Explore Platform
            </a>
          </div>

          {!signedIn && (
            <div className="mt-4 flex animate-fade-up items-center gap-2 text-sm text-ink-muted [animation-delay:210ms]">
              <span>No time for a call?</span>
              <DemoLoginButton variant="link" label="Open the live demo workspace — one click" />
            </div>
          )}

          <ul className="mt-9 flex animate-fade-up flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted [animation-delay:240ms]">
            {["SOC 2 Type II & ISO 27001", "99.99% uptime SLA", "Live in under 90 days"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CircleCheck className="size-4 text-pine" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up [animation-delay:200ms] lg:col-span-5">
          <HeroTelemetry />
        </div>
      </div>
    </section>
  );
}
