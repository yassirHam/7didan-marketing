"use client";

import { useState } from "react";
import type { Source } from "@/lib/contract";
import type { Message } from "@/hooks/useConversation";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CopyIcon, DocumentIcon } from "../Icons";
import { cx, Mark } from "../ui";

/** Plain text only. Lines starting with "- " or "• " become structured bullet points. */
function AnswerText({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    const item = /^\s*(?:[-•*]|\d+[.)])\s+/.exec(line);
    const last = blocks[blocks.length - 1];
    const content = item ? line.slice(item[0].length) : line;
    if (last && last.list === !!item) last.lines.push(content);
    else blocks.push({ list: !!item, lines: [content] });
  }
  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed">
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-tangerine">
            {b.lines.map((l, j) => (
              <li key={j} className="text-ink-soft">
                {l}
              </li>
            ))}
          </ul>
        ) : (
          b.lines.map((l, j) => (
            <p key={`${i}-${j}`} className="text-ink">
              {l}
            </p>
          ))
        ),
      )}
    </div>
  );
}

function SourceList({ sources }: { sources: Source[] }) {
  return (
    <div className="mt-4 border-t border-line pt-3.5">
      <p className="text-xs font-semibold text-ash">
        Cited sources (<span className="font-mono tabular-nums">{sources.length}</span>)
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {sources.map((s, i) => {
          const label = [s.title, s.section].filter(Boolean).join(" · ");
          const date = s.retrieved_at
            ? new Date(s.retrieved_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : null;
          const content = (
            <>
              <DocumentIcon className="size-3.5 shrink-0 text-tangerine-dark" />
              <span className="text-ink">{label}</span>
              {date && <span className="text-ash">({date})</span>}
            </>
          );
          const pillCls =
            "inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas-subtle px-2.5 py-1.5 text-xs text-ink transition-colors hover:border-tangerine";

          return (
            <li key={i}>
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={pillCls}
                >
                  {content}
                  <ArrowUpRightIcon className="size-3 shrink-0 text-ash" />
                </a>
              ) : (
                <span className={pillCls}>{content}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function MessageBubble({
  message,
  onQualify,
}: {
  message: Message;
  onQualify?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-rise">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-ink px-5 py-3.5 text-[15px] leading-relaxed text-white sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
      </div>
    );
  }

  const abstained = message.status === "abstained";
  const sourceCount = message.sources?.length ?? 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex items-start gap-3.5 animate-rise">
      <div className="mt-1 shrink-0">
        <Mark className="size-7" />
      </div>

      <div className="min-w-0 max-w-[90%] flex-1 space-y-3 sm:max-w-[84%]">
        <div
          className={cx(
            "rounded-2xl rounded-tl-md border p-5",
            abstained ? "border-sun/60 bg-[#fffbee]" : "border-line bg-canvas-card",
          )}
        >
          {/* Card utility bar: grounding status + copy */}
          <div className="mb-3 flex items-center justify-between gap-3">
            {abstained ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-sun/60 bg-sun/15 px-2.5 py-0.5 text-xs font-semibold text-ink">
                <span className="size-1.5 rounded-full bg-tangerine" aria-hidden="true" />
                Not in the documents
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ash">
                <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                {sourceCount > 0 ? `Grounded · ${sourceCount} source${sourceCount > 1 ? "s" : ""}` : "7didan"}
              </span>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ash transition-colors hover:bg-canvas-subtle hover:text-ink"
              aria-label="Copy response"
            >
              {copied ? (
                <>
                  <CheckIcon className="size-3.5 text-success" />
                  <span className="text-success">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="size-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <AnswerText text={message.text} />

          {message.sources && message.sources.length > 0 && (
            <SourceList sources={message.sources} />
          )}
        </div>

        {/* Commercial-intent Advisor Handoff Bar */}
        {onQualify && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-tangerine/40 bg-tangerine/8 px-4 py-3.5">
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-ink">
                Ready for a tailored quote or advisor follow-up?
              </p>
              <p className="text-xs text-ink-soft">
                {message.suggested
                  ? `Pre-filled for ${message.suggested} · 3 quick questions straight to Odoo CRM.`
                  : "Complete a structured 3-question brief sent directly to an Orange Maroc Business advisor."}
              </p>
            </div>
            <button
              type="button"
              onClick={onQualify}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-tangerine px-4 text-xs font-semibold text-white transition-colors hover:bg-ink active:scale-[0.98]"
            >
              <span>Talk to an advisor about this</span>
              <ArrowRightIcon className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Typing() {
  return (
    <div className="flex items-center gap-3.5" role="status" aria-label="7didan is searching">
      <Mark className="size-7 shrink-0" />
      <div className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas-card px-4 py-3">
        <span className="text-xs font-medium text-ink-soft">Retrieving catalogue sources</span>
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 rounded-full bg-tangerine animate-blink"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
