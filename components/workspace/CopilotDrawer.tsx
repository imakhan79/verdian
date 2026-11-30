"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Sparkles, X } from "lucide-react";
import { copilotAnswer, type CopilotAnswer } from "@/lib/workspace/ai";
import type { Agent } from "@/lib/workspace/types";
import { useWorkspace } from "./WorkspaceProvider";

type Message = { id: number; role: "user" | "assistant"; text: string; bullets?: string[] };

const SUGGESTIONS = ["What's our weighted forecast?", "Which deals are at risk?", "Show overdue invoices", "How is the support queue?", "How are my agents performing?"];

/** Right-side AI Co-Pilot. Answers are computed from live workspace data (no external model). */
export function CopilotDrawer({ initialAgent, initialPrompt, onClose }: { initialAgent: Agent | null; initialPrompt?: string; onClose: () => void }) {
  const { data } = useWorkspace();
  const [agentId, setAgentId] = useState<string>(initialAgent?.id ?? "");
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 0,
      role: "assistant",
      text: initialAgent
        ? `You're testing ${initialAgent.name}, your ${initialAgent.role_type}. Ask it anything about the live workspace.`
        : "Hi — I'm Veridian AI. I read your live pipeline, service queue, books and agents. What do you want to know?",
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const idRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dataRef = useRef(data);
  const asked = useRef(false);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const agent = data.agents.find((a) => a.id === agentId) ?? null;

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || thinking) return;
    setMessages((m) => [...m, { id: idRef.current++, role: "user", text: q }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      const current = dataRef.current.agents.find((a) => a.id === agentId) ?? null;
      const answer: CopilotAnswer =
        current && current.status === "Paused"
          ? { text: `${current.name} is paused, so it isn't taking requests. Resume it in Agent Studio, or switch to Veridian AI above.` }
          : copilotAnswer(q, dataRef.current, current);
      setMessages((m) => [...m, { id: idRef.current++, role: "assistant", ...answer }]);
      setThinking(false);
    }, 450 + Math.random() * 450);
  };

  useEffect(() => {
    if (initialPrompt && !asked.current) {
      asked.current = true;
      ask(initialPrompt);
    } else {
      inputRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  return (
    <aside
      className="fixed inset-y-0 right-0 z-[65] flex w-full max-w-md animate-[slide-in_0.25s_cubic-bezier(0.2,0.7,0.2,1)] flex-col border-l border-stone bg-white shadow-2xl xl:static xl:z-auto xl:w-[400px] xl:max-w-none xl:shadow-none"
      aria-label="Veridian AI Co-Pilot"
    >
      <header className="flex items-center gap-3 border-b border-stone px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-brand bg-amber-600 text-white">
          <Sparkles className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">Veridian AI Assistant</p>
          <select
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="-ml-1 max-w-full truncate bg-transparent font-mono text-[11px] text-ink-muted outline-none"
            aria-label="Answer as"
          >
            <option value="">Co-Pilot · all workspace data</option>
            {data.agents.map((a) => (
              <option key={a.id} value={a.id}>
                Test agent · {a.name} ({a.role_type}){a.status === "Paused" ? " — paused" : ""}
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={onClose} className="flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-alabaster" aria-label="Close Co-Pilot">
          <X className="size-4" />
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-alabaster/50 p-4" aria-live="polite">
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="ml-10 rounded-2xl rounded-br-md bg-pine px-3.5 py-2.5 text-sm text-alabaster">
              {m.text}
            </div>
          ) : (
            <div key={m.id} className="mr-6 flex gap-2.5">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                {agent ? <Bot className="size-3.5" aria-hidden /> : <Sparkles className="size-3.5" aria-hidden />}
              </span>
              <div className="min-w-0 rounded-2xl rounded-tl-md border border-stone bg-white px-3.5 py-2.5 text-sm text-ink">
                <p>{m.text}</p>
                {m.bullets && m.bullets.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {m.bullets.map((b) => (
                      <li key={b} className="flex gap-2 text-[13px] text-ink-muted">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" />
                        <span className="font-mono text-[12px] leading-relaxed">{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ),
        )}
        {thinking && (
          <div className="flex items-center gap-2 pl-10 text-xs text-ink-muted">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-bounce rounded-full bg-amber-500" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </span>
            Reading live workspace data…
          </div>
        )}
      </div>

      <div className="border-t border-stone p-3">
        <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => ask(s)} className="shrink-0 rounded-full border border-stone bg-white px-2.5 py-1 text-xs text-ink-muted hover:border-amber-300 hover:text-amber-700">
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-end gap-2 rounded-brand border border-stone bg-white p-2 focus-within:border-amber-400"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={1}
            placeholder="Ask about deals, tickets, invoices or an account…"
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-1.5 py-1.5 text-sm text-ink outline-none placeholder:text-ink-subtle"
          />
          <button type="submit" disabled={!input.trim() || thinking} className="flex size-9 items-center justify-center rounded-lg bg-amber-600 text-white disabled:opacity-40" aria-label="Send">
            <ArrowUp className="size-4" />
          </button>
        </form>
        <p className="mt-2 text-center font-mono text-[10px] text-ink-subtle">Answers are computed from your live workspace data. Ctrl J toggles this panel.</p>
      </div>
    </aside>
  );
}
