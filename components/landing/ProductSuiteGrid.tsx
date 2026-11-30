import { ArrowRight } from "lucide-react";
import { MODULES } from "@/lib/content";
import { SectionHeader } from "./SectionHeader";

export function ProductSuiteGrid() {
  return (
    <section id="platform" className="scroll-mt-20 bg-alabaster py-24 lg:py-32">
      <div className="container-page">
        <SectionHeader
          eyebrow="The Veridian Platform"
          title={
            <>
              Eight modules. One data model.
              <br className="hidden sm:block" /> Zero integration tax.
            </>
          }
          body="Every Veridian module shares the same customer graph, permissions and agent runtime — so what you deploy in one team compounds across the business."
        />

        <ul className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-stone bg-stone sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => (
            <li key={m.slug} className="group relative flex flex-col bg-white p-7 transition-colors hover:bg-[#FCFBF8]">
              <span className={`flex size-11 items-center justify-center rounded-brand ${m.badge} transition-transform duration-300 group-hover:-translate-y-0.5`}>
                <m.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-6 text-lg font-bold tracking-[-0.015em] text-ink">{m.title}</h3>
              <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{m.description}</p>
              <a
                href="#get-started"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-pine after:absolute after:inset-0 hover:text-terracotta"
                aria-label={`Learn more about ${m.title}`}
              >
                Learn more
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </a>
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-terracotta transition-transform duration-300 group-hover:scale-x-100"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
