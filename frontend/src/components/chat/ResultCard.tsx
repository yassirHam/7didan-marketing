"use client";

import { useEffect, useRef, useState } from "react";
import type { Outcome } from "@/lib/outcome";
import { ArrowLeftIcon, CheckIcon, CopyIcon, MinusIcon } from "../Icons";
import { Button, cx } from "../ui";

export function ResultCard({
  outcome,
  onContinue,
}: {
  outcome: Outcome;
  onContinue: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  const success = outcome.kind === "success";

  const copyRef = async () => {
    if (outcome.kind !== "success" || outcome.reference == null) return;
    try {
      await navigator.clipboard.writeText(String(outcome.reference));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      role="status"
      className={cx(
        "animate-rise overflow-hidden rounded-2xl border bg-canvas-card",
        success ? "border-success/40" : "border-line",
      )}
    >
      <div
        className={cx(
          "flex items-center gap-3.5 border-b border-line px-6 py-5",
          success ? "bg-success/10 text-success" : "bg-canvas-subtle text-ink",
        )}
      >
        <span
          className={cx(
            "grid size-10 shrink-0 place-items-center rounded-full",
            success ? "bg-success text-white" : "bg-canvas text-ink",
          )}
          aria-hidden="true"
        >
          {success ? <CheckIcon className="size-4" /> : <MinusIcon className="size-4" />}
        </span>
        <h2
          ref={heading}
          tabIndex={-1}
          className="font-display text-lg font-bold text-ink focus:outline-none sm:text-xl"
        >
          {outcome.title}
        </h2>
      </div>

      <div className="space-y-4 px-6 py-5 text-sm">
        <p className="leading-relaxed text-ink-soft">{outcome.message}</p>

        {success && outcome.reference != null && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3">
            <div className="font-mono text-xs tabular-nums">
              <span className="text-ash">Odoo CRM Record ID: </span>
              <span className="font-semibold text-tangerine-dark">#{outcome.reference}</span>
            </div>
            <button
              type="button"
              onClick={copyRef}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:bg-canvas-subtle hover:text-ink"
            >
              {copiedId ? (
                <>
                  <CheckIcon className="size-3.5 text-success" />
                  <span className="text-success">Copied ID</span>
                </>
              ) : (
                <>
                  <CopyIcon className="size-3.5" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
          </div>
        )}

        <div className="pt-1">
          <Button variant="secondary" onClick={onContinue}>
            <ArrowLeftIcon className="size-4" />
            <span>Ask another question</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
