"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toAnswers, useConversation } from "@/hooks/useConversation";
import { ArrowRightIcon, ArrowUpRightIcon, CategoryIcon } from "../Icons";
import { Disclaimer } from "../SiteChrome";
import { Alert, Button, cx, Logo, Mark } from "../ui";
import { Composer } from "./Composer";
import { ContactStep } from "./ContactStep";
import { MessageBubble, Typing } from "./MessageBubble";
import { NeedStep, RequirementsStep, Stepper, TimelineStep } from "./Qualification";
import { ResultCard } from "./ResultCard";

type StarterLang = "all" | "fr" | "en";

const STARTERS: {
  text: string;
  lang: Exclude<StarterLang, "all">;
  langLabel: string;
  category: string;
  domain: string;
}[] = [
  {
    text: "Quels services de connectivité fibre ou internet proposez-vous pour une entreprise ?",
    lang: "fr",
    langLabel: "Français",
    category: "connectivity",
    domain: "Connectivity",
  },
  {
    text: "Quelles solutions cloud et d'hébergement sont disponibles pour notre ERP ?",
    lang: "fr",
    langLabel: "Français",
    category: "cloud",
    domain: "Cloud",
  },
  {
    text: "Quels services de cybersécurité propose Orange Maroc Business pour protéger notre réseau ?",
    lang: "fr",
    langLabel: "Français",
    category: "cybersecurity",
    domain: "Cybersecurity",
  },
  {
    text: "Which internet option fits a 20-person office with reliable uptime?",
    lang: "en",
    langLabel: "English",
    category: "connectivity",
    domain: "Connectivity",
  },
  {
    text: "What is the exact monthly price in MAD for Business Fibre?",
    lang: "en",
    langLabel: "English",
    category: "other",
    domain: "Pricing Guardrail",
  },
  {
    text: "Je souhaite souscrire à Business Fibre pour notre bureau de 20 personnes et recevoir un devis.",
    lang: "fr",
    langLabel: "Français",
    category: "connectivity",
    domain: "Commercial Quote",
  },
];

const LANG_TABS: { id: StarterLang; label: string }[] = [
  { id: "all", label: "All" },
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
];

function Welcome({ onPick }: { onPick: (q: string) => void }) {
  const [lang, setLang] = useState<StarterLang>("all");
  const visible = lang === "all" ? STARTERS : STARTERS.filter((s) => s.lang === lang);

  return (
    <div className="mx-auto w-full max-w-3xl py-8 animate-rise">
      <div className="flex flex-col items-center text-center">
        <Mark className="size-12" />
        <h1 className="t-title mt-5 text-ink">Ask the Business Catalogue</h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
          Grounded answers cited directly from Orange Maroc Business documentation in French or English. Unlisted terms receive an explicit abstention.
        </p>

        {/* Language filter tabs */}
        <div
          role="tablist"
          aria-label="Filter starter prompts by language"
          className="mt-6 inline-flex rounded-xl border border-line bg-canvas-subtle p-1"
        >
          {LANG_TABS.map((tab) => {
            const active = lang === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLang(tab.id)}
                className={cx(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-ink text-white"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Starter prompt ledger */}
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {visible.map((item) => (
          <button
            key={item.text}
            type="button"
            onClick={() => onPick(item.text)}
            className="group flex flex-col justify-between gap-3 rounded-xl border border-line bg-canvas-card p-4 text-left transition-colors hover:border-tangerine hover:bg-canvas-card"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                <CategoryIcon value={item.category} className="size-3.5 text-tangerine-dark" />
                <span>{item.domain}</span>
              </span>
              <span className="rounded-md bg-canvas-subtle px-2 py-0.5 text-[11px] font-medium text-ash">
                {item.langLabel}
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <p className="text-sm leading-snug text-ink-soft transition-colors group-hover:text-ink">
                &ldquo;{item.text}&rdquo;
              </p>
              <ArrowUpRightIcon className="size-4 shrink-0 text-ash transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-tangerine-dark" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChatApp() {
  const c = useConversation();
  const { state: s } = c;
  const initial = useSearchParams().get("q")?.slice(0, 2000) ?? "";
  const bottom = useRef<HTMLDivElement>(null);
  const qualifying = s.phase !== "chat";
  const inQuestionnaire = qualifying && s.phase !== "result";

  const lastAssistant = [...s.messages].reverse().find((m) => m.role === "assistant");

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [s.messages.length, s.thinking, s.phase, s.chatError]);

  const stepProps = {
    draft: s.draft,
    errors: s.errors,
    setDraft: c.setDraft,
    next: c.next,
    back: c.back,
    cancel: c.cancel,
  };

  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      {/* ── App Bar ── */}
      <header className="z-30 border-b border-line bg-canvas">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Back to 7didan home">
              <Logo />
            </Link>

            <span className="hidden h-4 w-px bg-line sm:inline-block" aria-hidden="true" />

            <span className="hidden items-center gap-2 text-xs text-ash sm:inline-flex">
              <span
                className={cx(
                  "size-2 rounded-full",
                  s.mode === "demo" ? "bg-sun" : "bg-success",
                )}
                aria-hidden="true"
              />
              <span>{s.mode === "demo" ? "Demo catalogue" : "Live RAG connected"}</span>
              {s.messages.length > 0 && (
                <span className="font-mono tabular-nums text-ash">
                  · {s.messages.length} msg
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!qualifying && (
              <Button
                variant="primary"
                className="min-h-9 px-3.5 text-xs"
                onClick={() => c.startQualification(lastAssistant?.suggested)}
              >
                <span>Talk to an advisor</span>
                <ArrowRightIcon className="size-3.5" />
              </Button>
            )}

            {inQuestionnaire && (
              <Button
                variant="ghost"
                className="min-h-9 px-3 text-xs"
                onClick={c.cancel}
              >
                Back to chat
              </Button>
            )}

            {s.messages.length > 0 && !qualifying && (
              <Button
                variant="secondary"
                className="min-h-9 px-3 text-xs"
                onClick={c.reset}
                aria-label="Start a new conversation"
              >
                New chat
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content: Focused Advisor Questionnaire OR Conversation Stream ── */}
      <main className="flex-1 overflow-y-auto" aria-label={inQuestionnaire ? "Advisor Qualification" : "Conversation Feed"}>
        {inQuestionnaire ? (
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-8 sm:px-6">
            <Stepper phase={s.phase} />

            {s.phase === "need" && <NeedStep {...stepProps} />}
            {s.phase === "requirements" && <RequirementsStep {...stepProps} />}
            {s.phase === "timeline" && <TimelineStep {...stepProps} />}
            {s.phase === "contact" && (
              <ContactStep
                answers={toAnswers(s.draft)}
                contact={s.contact}
                consent={s.consent}
                errors={s.errors}
                sending={s.sending}
                outcome={s.outcome}
                setContact={c.setContact}
                setConsent={c.setConsent}
                submit={c.submit}
                decline={c.decline}
                back={c.back}
                editAnswers={c.editAnswers}
                cancel={c.cancel}
              />
            )}

            <Disclaimer className="text-center text-xs text-ash" />
          </div>
        ) : (
          <div
            className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-8 sm:px-6"
            aria-live="polite"
            aria-relevant="additions"
          >
            {s.messages.length === 0 && !qualifying && <Welcome onPick={c.send} />}

            {s.messages.map((m) => (
              <MessageBubble
                key={m.id}
                message={m}
                onQualify={
                  !qualifying && m === lastAssistant && m.offer
                    ? () => c.startQualification(m.suggested)
                    : undefined
                }
              />
            ))}

            {s.thinking && <Typing />}

            {s.chatError && (
              <Alert
                tone="error"
                title="Assistant pipeline unreachable"
                action={
                  <Button variant="secondary" onClick={c.retryChat}>
                    Retry question
                  </Button>
                }
              >
                {s.chatError.text}
              </Alert>
            )}

            {s.phase === "result" && s.outcome && (
              <ResultCard outcome={s.outcome} onContinue={c.finishEnquiry} />
            )}

            <div ref={bottom} />
          </div>
        )}
      </main>

      {/* ── Bottom Composer Bar (hidden during focused questionnaire) ── */}
      {!inQuestionnaire && (
        <div className="border-t border-line bg-canvas">
          <div className="mx-auto max-w-4xl px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3.5 sm:px-6">
            {s.phase === "chat" && (
              <>
                <Composer onSend={c.send} busy={s.thinking} initial={initial} />
                <Disclaimer className="mt-2.5 text-center text-[11px] text-ash" />
              </>
            )}

            {s.phase === "result" && (
              <p className="py-2 text-center text-xs text-ash">
                Enquiry complete. Choose &ldquo;Ask another question&rdquo; above to continue.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
