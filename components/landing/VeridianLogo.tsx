type Props = { className?: string; inverted?: boolean; showWordmark?: boolean };

/** Geometric "V" built from two offset planes plus a terracotta keystone. */
export function VeridianMark({ className = "size-8", inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={inverted ? "#F7F6F2" : "#0B3B2D"} />
      <path d="M7.5 8.5h5.2L16 18.2l-2.6 6.3z" fill={inverted ? "#0B3B2D" : "#F7F6F2"} />
      <path d="M24.5 8.5h-5.2l-5.9 16h5.2z" fill={inverted ? "#0B3B2D" : "#F7F6F2"} opacity="0.72" />
      <path d="M16 3.6l2.4 2.4L16 8.4 13.6 6z" fill="#E05A36" />
    </svg>
  );
}

export function VeridianLogo({ className = "", inverted = false, showWordmark = true }: Props) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <VeridianMark inverted={inverted} />
      {showWordmark && (
        <span
          className={`font-display text-[1.2rem] font-bold tracking-[-0.03em] ${inverted ? "text-alabaster" : "text-pine"}`}
        >
          Veridian <span className="text-terracotta">One</span>
        </span>
      )}
    </span>
  );
}
