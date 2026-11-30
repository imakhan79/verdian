/** Deterministic real-time call intelligence: sentiment, knowledge-base matching, summaries and QA scoring. */
import type { Disposition, KbArticle, Sentiment, TranscriptLine } from "@/lib/workspace/types";

const NEGATIVE = /(urgent|never|still|can't|cannot|down|again|frustrat|unacceptable|late fee|locked|second time|waiting)/i;
const POSITIVE = /(thanks|thank you|great|perfect|fantastic|danke|sounds good|works|appreciate|sign today)/i;

/** -1 (frustrated) .. +1 (positive), weighted toward the most recent caller lines. */
export function sentimentScore(lines: TranscriptLine[], moodBias = 0): number {
  const caller = lines.filter((l) => l.speaker === "Caller");
  if (!caller.length) return Math.max(-1, Math.min(1, moodBias / 4));
  let score = 0;
  let weight = 0;
  caller.forEach((l, i) => {
    const w = i + 1;
    const s = (POSITIVE.test(l.text) ? 1 : 0) - (NEGATIVE.test(l.text) ? 1 : 0);
    score += s * w;
    weight += w;
  });
  return Math.max(-1, Math.min(1, score / weight + moodBias / 8));
}

export function sentimentLabel(score: number): Sentiment {
  return score > 0.25 ? "Positive" : score < -0.25 ? "Frustrated" : "Neutral";
}

export type AssistCard = { article: KbArticle; matched: string };

/** Knowledge-base articles whose trigger keywords appear in the conversation, most recent match first. */
export function matchKnowledge(lines: TranscriptLine[], kb: KbArticle[]): AssistCard[] {
  const seen = new Map<string, AssistCard>();
  for (const line of [...lines].reverse()) {
    const text = line.text.toLowerCase();
    for (const article of kb) {
      if (seen.has(article.id)) continue;
      const hit = article.trigger_keywords.find((k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(text));
      if (hit) seen.set(article.id, { article, matched: hit });
    }
  }
  return Array.from(seen.values()).slice(0, 3);
}

export function summarizeCall(opts: {
  callerName: string;
  accountName: string | null;
  intent: string;
  lines: TranscriptLine[];
  sentiment: Sentiment;
  actions: string[];
  disposition?: Disposition;
}): string {
  const who = opts.accountName ? `${opts.callerName} (${opts.accountName})` : opts.callerName;
  const firstAsk = opts.lines.find((l) => l.speaker === "Caller")?.text;
  const parts = [
    `${who} called about ${opts.intent.toLowerCase()}.`,
    firstAsk ? `Caller said: “${firstAsk.length > 140 ? `${firstAsk.slice(0, 137)}…` : firstAsk}”` : "",
    `Overall sentiment: ${opts.sentiment.toLowerCase()}.`,
    opts.actions.length ? `Actions taken: ${opts.actions.join("; ")}.` : "No follow-up actions were taken during the call.",
    opts.disposition ? `Disposition: ${opts.disposition}.` : "",
  ];
  return parts.filter(Boolean).join(" ");
}

export type QaCriterion = { label: string; score: number; note: string };

/** Auto-QA scorecard (0–100 per criterion) derived from the transcript. */
export function qaScorecard(lines: TranscriptLine[], durationSeconds: number): { total: number; criteria: QaCriterion[] } {
  const agent = lines.filter((l) => l.speaker === "Agent");
  const agentText = agent.map((l) => l.text.toLowerCase()).join(" ");
  const greeted = /^(hi|hello|thanks|good|welcome)/i.test(agent[0]?.text ?? "") || lines[0]?.speaker === "AI";
  const empathy = /(sorry|understand|apolog|i can see|let me)/.test(agentText);
  const ownership = /(i'll|i will|i'm|i've|right now|today)/.test(agentText);
  const resolution = /(resolved|fixed|sent|waiv|restored|refresh|schedul|escalat|order form)/.test(agentText);
  const pacing = durationSeconds <= 600;
  const criteria: QaCriterion[] = [
    { label: "Greeting & verification", score: greeted ? 100 : 60, note: greeted ? "Caller greeted and identified" : "No clear greeting" },
    { label: "Empathy", score: empathy ? 95 : 55, note: empathy ? "Acknowledged the caller's situation" : "No empathy statement detected" },
    { label: "Ownership", score: ownership ? 92 : 50, note: ownership ? "Agent committed to concrete next steps" : "Next steps were vague" },
    { label: "Resolution", score: resolution ? 96 : 45, note: resolution ? "Clear outcome communicated" : "No outcome confirmed" },
    { label: "Handle time", score: pacing ? 90 : 65, note: pacing ? "Within the 10-minute target" : "Longer than the 10-minute target" },
  ];
  return { total: Math.round(criteria.reduce((s, c) => s + c.score, 0) / criteria.length), criteria };
}

export function firstName(name: string) {
  return name.replace(/^(dr|mr|mrs|ms)\.?\s+/i, "").split(/\s+/)[0];
}

/** Digits-only comparison so "+1 (415) 555-0142" matches "4155550142". */
export const samePhone = (a?: string | null, b?: string | null) => {
  const da = (a ?? "").replace(/\D/g, "");
  const db = (b ?? "").replace(/\D/g, "");
  return da.length >= 7 && db.length >= 7 && (da.endsWith(db.slice(-10)) || db.endsWith(da.slice(-10)));
};
