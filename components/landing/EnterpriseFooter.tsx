import Link from "next/link";
import { INDUSTRIES, MODULES } from "@/lib/content";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { VeridianLogo } from "./VeridianLogo";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Platform", links: MODULES.map((m) => ({ label: m.title, href: "#platform" })) },
  {
    title: "Industries",
    links: [
      ...INDUSTRIES.map((i) => ({ label: i.label, href: "#industries" })),
      { label: "Public Sector", href: "#industries" },
      { label: "Energy & Utilities", href: "#industries" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Customer Stories", href: "#customers" },
      { label: "Veridian 4.0 Report", href: "#autonomous-execution" },
      { label: "Webinars & Events", href: "#get-started" },
      { label: "ROI Calculator", href: "#get-started" },
      { label: "Implementation Guide", href: "#get-started" },
      { label: "Community", href: "#get-started" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "API Reference", href: "#data-federation" },
      { label: "Agent SDK", href: "#autonomous-execution" },
      { label: "Data Connectors", href: "#data-federation" },
      { label: "Sandbox", href: "/login" },
      { label: "Changelog", href: "#autonomous-execution" },
      { label: "System Status", href: "#status" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Veridian", href: "#top" },
      { label: "Careers", href: "#top" },
      { label: "Trust Center", href: "#security" },
      { label: "Partners", href: "#platform" },
      { label: "Newsroom", href: "#top" },
      { label: "Contact Sales", href: "#get-started" },
    ],
  },
];

const SOCIAL: { label: string; path: string }[] = [
  { label: "Veridian on LinkedIn", path: "M4 9h3v11H4zM5.5 4a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10 9h2.9v1.5h.04c.4-.76 1.38-1.56 2.85-1.56 3.05 0 3.61 2 3.61 4.6V20h-3v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V20H10z" },
  { label: "Veridian on X", path: "M4 4h4.2l3.6 5 4.3-5H18l-5.3 6.2L20 20h-4.2l-3.9-5.4L7.2 20H5.3l5.7-6.6z" },
  { label: "Veridian on YouTube", path: "M21 8.2a2.6 2.6 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.6 2.6 0 0 0 3 8.2 27 27 0 0 0 2.6 12 27 27 0 0 0 3 15.8a2.6 2.6 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.6 2.6 0 0 0 1.8-1.8 27 27 0 0 0 .4-3.8 27 27 0 0 0-.4-3.8zM10.2 14.6V9.4L14.8 12z" },
];

export function EnterpriseFooter() {
  return (
    <footer className="bg-obsidian text-alabaster">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-3">
          <VeridianLogo inverted />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-alabaster/60">
            The AI-native operating system for enterprise revenue, data and autonomous workflows.
          </p>
          <ul className="mt-6 flex gap-2">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a
                  href="#top"
                  aria-label={s.label}
                  className="flex size-9 items-center justify-center rounded-brand border border-white/12 text-alabaster/70 transition-colors hover:border-white/30 hover:text-alabaster"
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                    <path d={s.path} />
                  </svg>
                </a>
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
                      <Link href={l.href} className="text-[13.5px] text-alabaster/55 transition-colors hover:text-alabaster">
                        {l.label}
                      </Link>
                    ) : (
                      <a href={l.href} className="text-[13.5px] text-alabaster/55 transition-colors hover:text-alabaster">
                        {l.label}
                      </a>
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
            <span>© {new Date().getFullYear()} Veridian Systems, Inc.</span>
            {["Privacy", "Terms of Service", "Cookie Preferences", "Accessibility", "Do Not Sell My Information"].map((l) => (
              <a key={l} href="#top" className="transition-colors hover:text-alabaster">
                {l}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <a
              id="status"
              href="#top"
              className="flex items-center gap-2 rounded-full border border-white/12 px-3 py-1.5 text-alabaster/80 transition-colors hover:border-white/25"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              All Systems Operational
            </a>
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </footer>
  );
}
