"use client";

import { useEffect, useMemo, useState } from "react";
import { INTAKE_QUESTIONS } from "@/lib/intake-flow";
import type { FleetDefinition, IntakeMessage, LeadSyncResult } from "@/lib/types";

type RecommendationState = {
  primaryFleet: FleetDefinition;
  secondaryFleet: FleetDefinition | null;
  summary: string;
  projectSpecs: string;
  planMarkdown: string;
};

type LeadState = {
  name: string;
  email: string;
  optedIn: boolean;
};

const OPENING_COPY =
  "Looking for some agents? This is what we do. Agents at your service.";

function renderPlan(markdown: string) {
  return markdown
    .split("\n")
    .filter(Boolean)
    .map((line, index) => {
      if (line.startsWith("# ")) {
        return (
          <h1 key={`${line}-${index}`} className="text-2xl font-semibold">
            {line.slice(2)}
          </h1>
        );
      }

      if (line.startsWith("## ")) {
        return (
          <h2 key={`${line}-${index}`} className="text-lg font-semibold">
            {line.slice(3)}
          </h2>
        );
      }

      if (line.startsWith("- ")) {
        return (
          <li key={`${line}-${index}`} className="ml-5">
            {line.slice(2)}
          </li>
        );
      }

      return (
        <p key={`${line}-${index}`} className="leading-7 text-[15px] text-slate-700">
          {line.replace(/\*\*/g, "")}
        </p>
      );
    });
}

export function IntakeConsole({ featuredFleets }: { featuredFleets: FleetDefinition[] }) {
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<IntakeMessage[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [input, setInput] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [readyForRecommendation, setReadyForRecommendation] = useState(false);
  const [recommendation, setRecommendation] = useState<RecommendationState | null>(null);
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);
  const [leadState, setLeadState] = useState<LeadState>({
    name: "",
    email: "",
    optedIn: true,
  });
  const [leadMessage, setLeadMessage] = useState("");
  const [syncResults, setSyncResults] = useState<LeadSyncResult[]>([]);
  const [savingLead, setSavingLead] = useState(false);

  const currentQuestion = INTAKE_QUESTIONS[questionIndex] ?? null;
  const canSubmitAnswer = input.trim().length > 0 && !recommendation;
  const planReady = Boolean(recommendation);

  useEffect(() => {
    async function bootstrap() {
      const response = await fetch("/api/intake/session", {
        method: "POST",
      });
      const data = await response.json();
      setSessionId(data.sessionId);
      setMessages([
        { role: "assistant", content: OPENING_COPY },
        { role: "assistant", content: data.openingQuestion },
      ]);
    }

    bootstrap().catch(() => {
      setMessages([
        { role: "assistant", content: OPENING_COPY },
        { role: "assistant", content: INTAKE_QUESTIONS[0].prompt },
      ]);
    });
  }, []);

  const progressLabel = useMemo(() => {
    if (planReady) return "Plan ready";
    if (readyForRecommendation) return "Ready to build your plan";
    return `${questionIndex + 1}/${INTAKE_QUESTIONS.length} questions`;
  }, [planReady, questionIndex, readyForRecommendation]);

  async function handleAnswerSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmitAnswer || !currentQuestion) {
      return;
    }

    const answer = input.trim();
    setInput("");
    setMessages((previous) => [...previous, { role: "user", content: answer }]);
    setAnswers((previous) => ({
      ...previous,
      [currentQuestion.id]: answer,
    }));

    const nextQuestion = INTAKE_QUESTIONS[questionIndex + 1];
    if (nextQuestion) {
      setQuestionIndex((index) => index + 1);
      setMessages((previous) => [...previous, { role: "assistant", content: nextQuestion.prompt }]);
    } else {
      setReadyForRecommendation(true);
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Perfect. I have what I need. Hit **Build My Plan** and I’ll recommend the best fleet, explain why it fits, and show the setup path.",
        },
      ]);
    }
  }

  async function handleBuildPlan() {
    if (!sessionId) {
      return;
    }

    setLoadingRecommendation(true);
    const transcript = [...messages];
    const response = await fetch("/api/intake/recommend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        transcript,
        answers,
      }),
    });

    const data = await response.json();
    setRecommendation(data);
    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content:
          "Your plan is ready. If you want me to send you the custom plan and transcript, drop your name and email below.",
      },
    ]);
    setLoadingRecommendation(false);
  }

  async function handleLeadSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!recommendation || !sessionId) {
      return;
    }

    setSavingLead(true);
    setLeadMessage("");
    const response = await fetch("/api/intake/lead", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        name: leadState.name,
        email: leadState.email,
        optedIn: leadState.optedIn,
        consentTextVersion: "v1-single-opt-in",
      }),
    });
    const data = await response.json();
    setSyncResults(data.syncResults || []);
    setLeadMessage(data.message || "Lead saved.");
    setSavingLead(false);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-6">
        <div className="rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-8 soft-shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">Prompt-first concierge</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-900">Build the right fleet before you touch the code.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Choose the standard path or the reinforced Codex AGI version with self-learning, self-healing, checkpoints, and visible operating rules.
              </p>
            </div>
            <span className="rounded-full bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-slate-900">
              {progressLabel}
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[92%] rounded-[1.5rem] px-5 py-4 text-[15px] leading-7 ${
                  message.role === "assistant"
                    ? "bg-[#f9efe4] text-slate-800"
                    : "ml-auto bg-[var(--surface-strong)] text-white"
                }`}
              >
                {message.content.replace(/\*\*/g, "")}
              </div>
            ))}
          </div>

          {!planReady ? (
            <form onSubmit={handleAnswerSubmit} className="mt-6 space-y-4">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                rows={4}
                placeholder={currentQuestion?.placeholder || "Tell me what you need..."}
                className="w-full rounded-[1.5rem] border border-[var(--line)] bg-white px-5 py-4 text-[15px] text-slate-800 outline-none"
              />
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={!canSubmitAnswer}
                  className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send answer
                </button>
                {readyForRecommendation ? (
                  <button
                    type="button"
                    onClick={handleBuildPlan}
                    disabled={loadingRecommendation}
                    className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800"
                  >
                    {loadingRecommendation ? "Building plan..." : "Build My Plan"}
                  </button>
                ) : null}
              </div>
            </form>
          ) : null}
        </div>

        {recommendation ? (
          <div className="rounded-[2rem] border border-[var(--line)] bg-white p-8 soft-shadow">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#ecf7ef] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#2f7a4f]">
                Recommended fleet
              </span>
              {recommendation.secondaryFleet ? (
                <span className="rounded-full bg-[#eef3ff] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#304d9a]">
                  Secondary: {recommendation.secondaryFleet.title}
                </span>
              ) : null}
            </div>
            <div className="markdown-plan mt-5 space-y-3">{renderPlan(recommendation.planMarkdown)}</div>
          </div>
        ) : null}
      </section>

      <aside className="space-y-6">
        <div className="rounded-[2rem] bg-[var(--surface-strong)] p-8 text-white soft-shadow">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent-soft)]">Featured fleets</p>
          <div className="mt-5 space-y-4">
            {featuredFleets.map((fleet) => (
              <article key={fleet.id} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold">{fleet.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/75">{fleet.audience}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--accent-soft)]">
                  {fleet.use_cases.slice(0, 3).join(" • ")}
                </p>
                {fleet.reinforcement_available ? (
                  <p className="mt-3 text-sm leading-6 text-white/70">
                    Reinforced option available with <span className="font-semibold text-white">agi-codex</span>.
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-[var(--line)] bg-white p-8 soft-shadow">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">Codex AGI overlay</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">Standard fleets, reinforced when you want them.</h3>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            <li>Checked-in rules in `AGENTS.md` and repo docs</li>
            <li>Codex-native hooks and config for safer execution</li>
            <li>Checkpointing and restore between serious sessions</li>
            <li>Self-healing observations and local-first learning state</li>
          </ul>
        </div>

        <div className="rounded-[2rem] border border-[var(--line)] bg-white p-8 soft-shadow">
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">Lead capture</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">Send me my custom plan and transcript.</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            We ask for contact details after the plan is ready so the value comes first.
          </p>

          <form onSubmit={handleLeadSubmit} className="mt-6 space-y-4">
            <input
              value={leadState.name}
              onChange={(event) => setLeadState((previous) => ({ ...previous, name: event.target.value }))}
              placeholder="Your name"
              className="w-full rounded-full border border-[var(--line)] px-4 py-3 text-sm outline-none"
            />
            <input
              type="email"
              value={leadState.email}
              onChange={(event) => setLeadState((previous) => ({ ...previous, email: event.target.value }))}
              placeholder="you@company.com"
              className="w-full rounded-full border border-[var(--line)] px-4 py-3 text-sm outline-none"
            />
            <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
              <input
                type="checkbox"
                checked={leadState.optedIn}
                onChange={(event) =>
                  setLeadState((previous) => ({ ...previous, optedIn: event.target.checked }))
                }
                className="mt-1"
              />
              <span>
                I want my custom plan, transcript, and follow-up resources sent to me. This also gives permission for follow-up outreach in the v1 flow.
              </span>
            </label>
            <button
              type="submit"
              disabled={!planReady || savingLead || !leadState.name || !leadState.email || !leadState.optedIn}
              className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingLead ? "Saving..." : "Save My Plan"}
            </button>
          </form>

          {leadMessage ? <p className="mt-4 text-sm font-medium text-[#2f7a4f]">{leadMessage}</p> : null}
          {syncResults.length > 0 ? (
            <div className="mt-5 space-y-3">
              {syncResults.map((result) => (
                <div
                  key={result.destination}
                  className="rounded-2xl border border-[var(--line)] bg-[#faf7f2] px-4 py-3 text-sm text-slate-700"
                >
                  <strong className="capitalize">{result.destination}</strong>: {result.status} — {result.message}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
