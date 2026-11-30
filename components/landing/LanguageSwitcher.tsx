"use client";

import { useState } from "react";
import { ChevronDown, Languages } from "lucide-react";

const LANGUAGES = [
  ["en", "English"],
  ["de", "Deutsch"],
  ["fr", "Français"],
  ["es", "Español"],
  ["ja", "日本語"],
  ["pt-BR", "Português (Brasil)"],
] as const;

export function LanguageSwitcher() {
  const [lang, setLang] = useState<string>("en");
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Language</span>
      <Languages className="pointer-events-none absolute left-3 size-4 text-alabaster/60" aria-hidden />
      <select
        value={lang}
        onChange={(e) => {
          setLang(e.target.value);
          document.documentElement.lang = e.target.value;
        }}
        className="h-9 appearance-none rounded-brand border border-white/15 bg-transparent pr-8 pl-9 text-[13px] text-alabaster/80 outline-none hover:border-white/30 focus:border-terracotta"
      >
        {LANGUAGES.map(([code, label]) => (
          <option key={code} value={code} className="bg-obsidian">
            {label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-alabaster/60" aria-hidden />
    </label>
  );
}
