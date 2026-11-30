/** Fictional customer marks: monochrome, geometric, rendered as inline SVG. */
const LOGOS: { name: string; mark: React.ReactNode }[] = [
  {
    name: "Halcyon",
    mark: (
      <g>
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M2 12h20" stroke="currentColor" strokeWidth="2.5" />
      </g>
    ),
  },
  {
    name: "Corvane",
    mark: <path d="M3 21 12 3l9 18H15l-3-6-3 6z" fill="currentColor" />,
  },
  {
    name: "Arclight",
    mark: (
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="M3 19a9 9 0 0 1 18 0" />
        <path d="M8 19a4 4 0 0 1 8 0" />
      </g>
    ),
  },
  {
    name: "Teraform",
    mark: (
      <g fill="currentColor">
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" opacity="0.55" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" opacity="0.55" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" />
      </g>
    ),
  },
  {
    name: "Basalt",
    mark: <path d="M12 2 21 7v10l-9 5-9-5V7z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />,
  },
  {
    name: "Northvale",
    mark: (
      <g fill="currentColor">
        <path d="M3 20V4l8 10V4h3v16l-8-10v10z" />
        <circle cx="19" cy="17" r="3" />
      </g>
    ),
  },
];

export function LogoCloud() {
  return (
    <section aria-label="Customers" className="border-y border-stone bg-white">
      <div className="container-page py-12">
        <p className="text-center text-sm font-medium text-ink-muted">
          Powering mission-critical operations for <span className="font-semibold text-ink">12,000+ global enterprises</span>
        </p>
        <ul className="mt-8 grid grid-cols-2 items-center gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {LOGOS.map((l) => (
            <li
              key={l.name}
              className="flex items-center justify-center gap-2 text-ink/45 grayscale transition-colors duration-300 hover:text-ink/80"
            >
              <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
                {l.mark}
              </svg>
              <span className="font-display text-lg font-bold tracking-[-0.03em]">{l.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
