import Link from "next/link";
import { ArrowRight, CircleCheck, Headset } from "lucide-react";
import { DemoLoginButton } from "./DemoLoginButton";
import { OpenDemoButton } from "./DemoModalProvider";
import { LiveConsolePreview } from "./LiveConsolePreview";

export function HeroContactCenterSplit({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="relative overflow-clip">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(1100px_600px_at_85%_-10%,rgba(11,59,45,0.11),transparent_60%),radial-gradient(800px_500px_at_0%_100%,rgba(224,90,54,0.08),transparent_60%),linear-gradient(180deg,#F7F6F2_0%,#FFFFFF_100%)]" />
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)]" />

      <div className="relative container-page grid grid-cols-1 items-center gap-12 pt-14 pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-6 xl:col-span-6">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-pine/15 bg-white/80 py-1 pr-3 pl-1 shadow-sm">
            <span className="rounded-full bg-pine px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] text-alabaster">CCaaS</span>
            <span className="eyebrow text-pine">AI Contact Center · CRM · Back-Office</span>
          </span>

          <h1 className="mt-6 display animate-fade-up text-[2.5rem] leading-[1.04] text-ink [animation-delay:60ms] sm:text-[3.3rem] xl:text-[3.9rem]">
            Every voice call, chat, and deal—powered by <span className="text-pine">autonomous AI agents.</span>
          </h1>

          <p className="mt-7 max-w-xl animate-fade-up text-lg leading-relaxed text-ink-muted [animation-delay:120ms]">
            Veridian One runs your cloud contact center, CRM and back-office ERP on one zero-copy data layer. AI voice agents answer
            first, every human agent gets a live screen-pop and real-time assist, and every call outcome updates the deal and sends the invoice.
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
                <Headset className="size-4" aria-hidden /> Open your Agent Console
              </Link>
            ) : (
              <DemoLoginButton variant="hero" label="Launch Interactive Console" />
            )}
          </div>

          <ul className="mt-9 flex animate-fade-up flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted [animation-delay:240ms]">
            {["Voice, WhatsApp, chat & email", "Softphone in every record", "SOC 2 · HIPAA · PCI DSS"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CircleCheck className="size-4 text-emerald-500" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up [animation-delay:200ms] lg:col-span-6">
          <LiveConsolePreview />
        </div>
      </div>
    </section>
  );
}
