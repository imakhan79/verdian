export function SectionHeader({
  eyebrow,
  title,
  body,
  align = "center",
  dark = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  align?: "center" | "left";
  dark?: boolean;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <p className={`eyebrow ${dark ? "text-terracotta" : "text-terracotta-hover"}`}>{eyebrow}</p>
      <h2
        className={`mt-4 display text-4xl leading-[1.08] sm:text-[2.9rem] ${dark ? "text-alabaster" : "text-ink"}`}
      >
        {title}
      </h2>
      {body && <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-alabaster/70" : "text-ink-muted"}`}>{body}</p>}
    </div>
  );
}
