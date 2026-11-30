import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { APPS, INDUSTRIES } from "@/lib/content";
import { VeridianLogo } from "./VeridianLogo";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Contact Center", links: APPS.filter((a) => a.category === "voice").map((a) => ({ label: a.name, href: "#platform" })) },
  { title: "CRM & Back Office", links: APPS.filter((a) => a.category !== "voice").map((a) => ({ label: a.name, href: "#platform" })) },
  {
    title: "Developers",
    links: [
      { label: "Voice & Messaging APIs", href: "#platform" },
      { label: "CTI Softphone SDK", href: "#platform" },
      { label: "Webhooks & Flow triggers", href: "#platform" },
      { label: "Interactive console", href: "/login" },
      { label: "System status", href: "#trust" },
    ],
  },
  { title: "Industries", links: INDUSTRIES.map((i) => ({ label: i.label, href: "#industries" })).concat([{ label: "Public Sector", href: "#industries" }]) },
  {
    title: "Company",
    links: [
      { label: "Pricing", href: "#pricing" },
      { label: "Customer stories", href: "#customers" },
      { label: "Trust Center", href: "#trust" },
      { label: "Trust & compliance", href: "#trust" },
      { label: "Careers", href: "#top" },
      { label: "Contact sales", href: "#get-started" },
    ],
  },
];

const CERTS = ["SOC 2 Type II", "ISO 27001", "ISO 42001", "HIPAA", "GDPR", "PCI DSS"];

export function EnterpriseFooter() {
  return (
    <footer className="bg-obsidian text-alabaster">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-3">
          <VeridianLogo inverted />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-alabaster/60">Unified Customer 360, Autonomous AI Contact Center &amp; Back-Office OS.</p>
          <ul id="trust" className="mt-6 flex flex-wrap gap-1.5" aria-label="Certifications">
            {CERTS.map((c) => (
              <li key={c} className="flex items-center gap-1 rounded-md border border-white/12 px-2 py-1 font-mono text-[10.5px] text-alabaster/70">
                <BadgeCheck className="size-3 text-emerald-400" aria-hidden /> {c}
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-9 lg:grid-cols-5">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[13px] font-semibold tracking-wide text-alabaster">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.href.startsWith("/") ? (
                      <Link href={l.href} className="text-[13.5px] text-alabaster/55 transition-colors hover:text-alabaster">{l.label}</Link>
                    ) : (
                      <a href={l.href} className="text-[13.5px] text-alabaster/55 transition-colors hover:text-alabaster">{l.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-5 py-6 text-[13px] text-alabaster/55 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© 2026 Veridian Systems, Inc.</span>
            {["Privacy", "Terms of Service", "Data Processing Addendum", "Cookie Preferences", "Accessibility", "Responsible AI"].map((l) => (
              <a key={l} href="#trust" className="transition-colors hover:text-alabaster">{l}</a>
            ))}
          </div>
          <a href="#trust" className="flex items-center gap-2 self-start rounded-full border border-white/12 px-3 py-1.5 font-mono text-[12px] text-alabaster/80 hover:border-white/25 lg:self-auto">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            All Systems Operational · 99.99% uptime
          </a>
        </div>
      </div>
    </footer>
  );
}
