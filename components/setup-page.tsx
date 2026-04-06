"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PageFrame } from "@/components/page-frame";
import { HydrationPanel } from "@/components/route-state";
import { WorkspaceStage } from "@/components/workspace-stage";
import { formatCyclePrice, getSelectionTotals } from "@/lib/pricing";
import { areAnswersComplete, getAutofillRecommendation } from "@/lib/recommendation";
import { useWorkspace } from "@/lib/store";
import type { IntentChoice, SetupAnswers } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";

const QUESTION_FLOW: Array<{
  key: keyof SetupAnswers;
  title: string;
  helper: string;
  note: string;
  options: Array<{ value: SetupAnswers[keyof SetupAnswers]; label: string; body: string }>;
}> = [
  {
    key: "workType",
    title: "What kind of work is this setup mainly supporting?",
    helper: "We use this to bias the desk, monitor, and supporting extras.",
    note: "One answer only.",
    options: [
      {
        value: "coding",
        label: "Coding",
        body: "Lean posture, steadier focus, and all-day utility.",
      },
      { value: "design", label: "Design", body: "Sharper display and a cleaner visual frame." },
      { value: "calls", label: "Calls", body: "Keep it lighter, clearer, and more meeting-ready." },
      {
        value: "content",
        label: "Content",
        body: "Leave room for reviewing, making, and shifting context.",
      },
    ],
  },
  {
    key: "screenNeed",
    title: "How much screen space feels realistic?",
    helper: "Enough display for the work, without making the room feel overbuilt.",
    note: "You can still swap it later in the canvas.",
    options: [
      { value: "minimal", label: "Minimal", body: "Single-screen and lighter overall footprint." },
      {
        value: "balanced",
        label: "Balanced",
        body: "A comfortable middle ground for most people.",
      },
      {
        value: "dual",
        label: "Dual-screen",
        body: "Stronger multitasking and side-by-side context.",
      },
    ],
  },
  {
    key: "roomSize",
    title: "How much space can the setup take?",
    helper: "This keeps the recommendation believable in the actual room.",
    note: "Desk scale changes most here.",
    options: [
      {
        value: "compact",
        label: "Compact",
        body: "Keep the workspace efficient and easy to place.",
      },
      {
        value: "standard",
        label: "Standard",
        body: "Enough breathing room without going oversized.",
      },
      { value: "spacious", label: "Spacious", body: "Use the extra width for a fuller desk." },
    ],
  },
  {
    key: "priority",
    title: "What matters most on day one?",
    helper: "This is the last nudge that personalizes the autofill.",
    note: "One priority is enough.",
    options: [
      {
        value: "focus",
        label: "Focus",
        body: "Cleaner concentration and more disciplined posture.",
      },
      { value: "comfort", label: "Comfort", body: "Softer sessions and easier long hours." },
      { value: "clean_look", label: "A clean look", body: "Calmer visual tone and neater finish." },
      { value: "speed", label: "Speed", body: "Get a credible setup in place quickly." },
    ],
  },
];

const intentCopy = {
  fast: {
    eyebrow: "Fast intent",
    title: "Use the wizard only if the autofill needs tuning.",
    body: "This route is optional. The goal is simply to sharpen the autofill before the canvas opens.",
  },
  focus: {
    eyebrow: "Focus intent",
    title: "Shape the autofill in four taps.",
    body: "Answer quickly, then keep the real decision-making inside the live canvas.",
  },
  creator: {
    eyebrow: "Creator intent",
    title: "Steer the autofill before you enter the canvas.",
    body: "We bias the display, desk width, and supporting pieces before the live edit stage.",
  },
} as const;

function isIntentChoice(value: string | null): value is IntentChoice {
  return value === "fast" || value === "focus" || value === "creator";
}

export function SetupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrated, state, setAnswer, applySetup, setIntent, startOver } = useWorkspace();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const requestedIntent = searchParams.get("intent");

    if (isIntentChoice(requestedIntent) && state.intent !== requestedIntent) {
      startOver(requestedIntent);
      setStepIndex(0);
      return;
    }

    if (!state.intent) {
      setIntent("focus");
    }
  }, [searchParams, setIntent, startOver, state.intent]);

  const activeIntent = state.intent ?? "focus";
  const activeQuestion = QUESTION_FLOW[stepIndex];
  const answeredCount = QUESTION_FLOW.filter((question) =>
    Boolean(state.answers[question.key]),
  ).length;
  const autofillRecommendation = areAnswersComplete(state.answers)
    ? getAutofillRecommendation(activeIntent, state.answers)
    : null;
  const autofillTotals = autofillRecommendation
    ? getSelectionTotals(autofillRecommendation.selection)
    : null;

  if (!hydrated) {
    return <SetupPageFallback />;
  }

  function updateAnswer(key: keyof SetupAnswers, value: SetupAnswers[keyof SetupAnswers]) {
    setAnswer(key, value);

    const nextIndex = QUESTION_FLOW.findIndex(
      (question, index) => index > stepIndex && !state.answers[question.key],
    );

    if (nextIndex !== -1) {
      setStepIndex(nextIndex);
    }
  }

  function finishSetup() {
    if (!areAnswersComplete(state.answers)) {
      return;
    }

    const recommendation = getAutofillRecommendation(activeIntent, state.answers);
    applySetup(state.answers, recommendation);
    router.push("/");
  }

  return (
    <PageFrame
      eyebrow="Quick tune"
      title="Fine-tune the autofill in four taps"
      subtitle="This route is the optional precision layer. It generates an autofill that can reset and refill the blank canvas before the user keeps editing freely."
      actions={
        <>
          <Link href="/" className="ghost-button">
            Back to canvas entry
          </Link>
          <button
            type="button"
            onClick={finishSetup}
            disabled={!areAnswersComplete(state.answers)}
            className="ink-button disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-night/30 disabled:shadow-none"
          >
            Open my workspace
          </button>
        </>
      }
    >
      <section className="grid gap-6 xl:grid-cols-[0.38fr,0.62fr]">
        <aside className="space-y-6">
          <div className="section-card p-5 sm:p-6">
            <span className="soft-pill">{intentCopy[activeIntent].eyebrow}</span>
            <h2 className="display-font mt-4 text-3xl font-semibold leading-tight text-night">
              {intentCopy[activeIntent].title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate">{intentCopy[activeIntent].body}</p>

            <div className="mt-5 rounded-[1.7rem] border border-night/8 bg-pearl/90 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate">Progress</p>
                  <p className="mt-2 text-sm text-night">
                    {answeredCount} of {QUESTION_FLOW.length} answers
                  </p>
                </div>
                <span className="rounded-full border border-night/10 bg-white/92 px-3 py-1.5 text-xs text-slate">
                  Under a minute
                </span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-night/8">
                <div
                  className="h-full rounded-full bg-night transition-[width] duration-300"
                  style={{ width: `${(answeredCount / QUESTION_FLOW.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {QUESTION_FLOW.map((question, index) => {
                const answered = Boolean(state.answers[question.key]);

                return (
                  <button
                    key={question.key}
                    type="button"
                    onClick={() => setStepIndex(index)}
                    className={cn(
                      "focus-ring cursor-pointer w-full rounded-[1.45rem] border px-4 py-4 text-left transition duration-200",
                      index === stepIndex
                        ? "border-ember/35 bg-white/95 shadow-card"
                        : "border-night/8 bg-white/78 hover:border-night/16 hover:bg-white/92",
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                          answered
                            ? "border-ember/35 bg-ember/12 text-emberDark"
                            : "border-night/10 bg-pearl text-slate",
                        )}
                      >
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium leading-6 text-night">{question.title}</p>
                        <p className="mt-1 text-xs leading-5 text-slate">
                          {answered
                            ? titleCase(String(state.answers[question.key]))
                            : "Not answered yet"}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="section-card p-4 sm:p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-slate">Autofill estimate</p>
            {autofillRecommendation && autofillTotals ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-[1.5rem] border border-night/8 bg-pearl/90 p-4">
                  <p className="text-sm text-slate">Current autofill total</p>
                  <p className="mt-2 text-3xl font-semibold text-night">
                    {formatCyclePrice(autofillTotals.monthly, "monthly")}
                  </p>
                  <p className="mt-1 text-sm text-slate">
                    {formatCyclePrice(autofillTotals.weekly, "weekly")}
                  </p>
                </div>
                <WorkspaceStage selection={autofillRecommendation.selection} compact />
              </div>
            ) : (
              <p className="mt-4 text-sm leading-7 text-slate">
                Complete all four answers to generate an autofill with a live Monis price before
                entering the workspace.
              </p>
            )}
          </div>
        </aside>

        <section className="section-card p-5 sm:p-6">
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="soft-pill">Question {stepIndex + 1}</span>
                <span className="rounded-full border border-night/10 bg-pearl/88 px-3 py-1.5 text-xs text-slate">
                  {activeQuestion.note}
                </span>
              </div>

              <div>
                <h2 className="display-font max-w-3xl text-4xl font-semibold leading-[0.96] text-night sm:text-5xl">
                  {activeQuestion.title}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate sm:text-base">
                  {activeQuestion.helper}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {activeQuestion.options.map((option) => (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() => updateAnswer(activeQuestion.key, option.value)}
                  className={cn(
                    "focus-ring cursor-pointer rounded-[1.75rem] border p-5 text-left transition duration-200 hover:-translate-y-0.5",
                    state.answers[activeQuestion.key] === option.value
                      ? "border-ember/35 bg-white/96 shadow-card"
                      : "border-night/8 bg-pearl/86 hover:border-night/16 hover:bg-white/92",
                  )}
                >
                  <p className="display-font text-[2rem] font-semibold leading-none text-night">
                    {option.label}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate">{option.body}</p>
                </button>
              ))}
            </div>

            <div className="rounded-[1.7rem] border border-night/8 bg-pearl/88 p-4">
              <p className="text-xs uppercase tracking-[0.28em] text-slate">Current answers</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {QUESTION_FLOW.map((question) => (
                  <span
                    key={question.key}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs",
                      state.answers[question.key]
                        ? "border-night/10 bg-white text-night"
                        : "border-dashed border-night/15 text-slate",
                    )}
                  >
                    {state.answers[question.key]
                      ? titleCase(String(state.answers[question.key]))
                      : question.key}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </section>
    </PageFrame>
  );
}

export function SetupPageFallback() {
  return (
    <PageFrame
      eyebrow="Quick tune"
      title="Fine-tune the autofill in four taps"
      subtitle="Loading the optional setup wizard before the workspace opens."
    >
      <HydrationPanel />
    </PageFrame>
  );
}
