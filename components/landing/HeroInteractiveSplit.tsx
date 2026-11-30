import Link from "next/link";
import { ArrowRight, CircleCheck, LayoutDashboard } from "lucide-react";
import { DemoLoginButton } from "./DemoLoginButton";
import { OpenDemoButton } from "./DemoModalProvider";
import { PlatformPreviewCard } from "./PlatformPreviewCard";

export function HeroInteractiveSplit({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(1100px_600px_at_85%_-10%,rgba(11,59,45,0.11),transparent_60%),radial-gradient(800px_500px_at_0%_100%,rgba(224,90,54,0.08),transparent_60%),linear-gradient(180deg,#F7F6F2_0%,#FFFFFF_100%)]" />
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)]" />

      <div className="relative container-page grid grid-cols-1 items-center gap-12 pt-14 pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-6 xl:col-span-7">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-pine/15 bg-white/80 py-1 pr-3 pl-1 shadow-sm">
            <span className="rounded-full bg-pine px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] text-alabaster">ONE</span>
            <span className="eyebrow text-pine">The Unified AI Operating System</span>
          </span>

          <h1 className="mt-6 display animate-fade-up text-[2.6rem] leading-[1.03] text-ink [animation-delay:60ms] sm:text-[3.4rem] xl:text-[4.1rem]">
            Every customer interaction. Every back-office workflow. <span className="relative whitespace-nowrap text-pine">One AI platform.</span>
          </h1>

          <p className="mt-7 max-w-xl animate-fade-up text-lg leading-relaxed text-ink-muted [animation-delay:120ms]">
            Veridian One runs your front-office CRM and back-office ERP on a single, unified data layer. A won deal becomes an invoice, a
            critical ticket gets an AI-drafted reply, and autonomous agents work every record — with no sync jobs and no integration tax.
          </p>

          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:180ms] sm:flex-row">
            <OpenDemoButton
              intent="demo"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-brand bg-terracotta px-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(224,90,54,0.9)] transition-colors hover:bg-terracotta-hover"
            >
              Request Live Demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </OpenDemoButton>
            {signedIn ? (
              <Link href="/dashboard" className="inline-flex h-12 items-center justify-center gap-2 rounded-brand border border-ink/15 bg-white/70 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-pine hover:text-pine">
                <LayoutDashboard className="size-4" aria-hidden /> Open your workspace
              </Link>
            ) : (
              <DemoLoginButton variant="hero" label="Try Interactive Sandbox" />
            )}
          </div>

          <ul className="mt-9 flex animate-fade-up flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted [animation-delay:240ms]">
            {["12 apps, one data layer", "No credit card for the sandbox", "SOC 2 · ISO 27001 · GDPR"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CircleCheck className="size-4 text-emerald-500" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up [animation-delay:200ms] lg:col-span-6 xl:col-span-5">
          <PlatformPreviewCard />
        </div>
      </div>
    </section>
  );
}
