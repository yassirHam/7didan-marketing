"use client";

import { Fragment, useState, type ReactNode } from "react";
import type { Source } from "@/lib/contract";
import type { Message } from "@/hooks/useConversation";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CopyIcon, DocumentIcon } from "../Icons";
import { cx, Mark } from "../ui";

const INLINE_RE =
  /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|(?<!\*)\*[^*\n]+\*(?!\*)|\b\d+(?:[.,]\d+)?\s*(?:Gbps|Mbps|Kbps|Go|Mo|Méga|Mega|Dh(?:\s*TTC)?(?:\/mois)?|Dhs?(?:\s*TTC)?|MAD(?:\/mois)?)\b)/gi;

/** Safe inline markdown + spec/price pill renderer (pure React nodes, never HTML). */
function renderInline(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  INLINE_RE.lastIndex = 0;

  while ((match = INLINE_RE.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index));
    }
    const token = match[0];
    const key = `${match.index}-${token.length}`;

    if ((token.startsWith("**") && token.endsWith("**")) || (token.startsWith("__") && token.endsWith("__"))) {
      parts.push(
        <strong key={key} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="rounded-md border border-line bg-canvas-subtle px-1.5 py-0.5 font-mono text-[12.5px] font-medium text-ink"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (link) {
        parts.push(
          <a
            key={key}
            href={link[2]}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium text-tangerine-dark underline decoration-tangerine/50 underline-offset-2 hover:text-ink"
          >
            {link[1]}
          </a>,
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic text-ink">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      // Price / bandwidth / data-volume metric badge
      parts.push(
        <span
          key={key}
          className="mx-0.5 inline-flex items-center rounded-md border border-tangerine/20 bg-tangerine/8 px-1.5 py-0.5 font-mono text-[12px] font-semibold leading-none text-tangerine-dark"
        >
          {token}
        </span>,
      );
    }

    last = match.index + token.length;
  }

  if (last < text.length) parts.push(text.slice(last));
  return parts.length === 1 ? parts[0] : parts.map((p, i) => <Fragment key={i}>{p}</Fragment>);
}

type MdBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "ul"; items: { text: string; nested: boolean }[] }
  | { kind: "ol"; items: string[] };

/** Parse assistant Markdown into structured, decorated blocks. */
function parseMarkdown(text: string): MdBlock[] {
  const blocks: MdBlock[] = [];
  for (const raw of text.split("\n")) {
    const trimmed = raw.trim();
    if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) continue;

    // Markdown headings: # / ## / ###
    const heading = /^#{1,4}\s+(.+)$/.exec(trimmed);
    if (heading) {
      blocks.push({ kind: "heading", text: heading[1].replace(/\*\*/g, "").trim() });
      continue;
    }

    // Blockquote
    const quote = /^>\s+(.+)$/.exec(trimmed);
    if (quote) {
      blocks.push({ kind: "quote", text: quote[1] });
      continue;
    }

    // Ordered list item
    const ol = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (ol) {
      const last = blocks[blocks.length - 1];
      if (last && last.kind === "ol") last.items.push(ol[1]);
      else blocks.push({ kind: "ol", items: [ol[1]] });
      continue;
    }

    // Unordered list item (detect indentation for nested bullets)
    const ul = /^(\s*)(?:[-•*])\s+(.+)$/.exec(raw);
    if (ul) {
      const indent = ul[1].length;
      const content = ul[2].trim();

      // Standalone bold section label bullet like "- **Business Box Fibre** :" -> promote to subheading
      const standaloneHeading = /^\*\*([^*]+)\*\*\s*:?\s*$/.exec(content);
      if (standaloneHeading && indent < 2) {
        blocks.push({ kind: "heading", text: standaloneHeading[1].trim() });
        continue;
      }

      const last = blocks[blocks.length - 1];
      const item = { text: content, nested: indent >= 2 };
      if (last && last.kind === "ul") last.items.push(item);
      else blocks.push({ kind: "ul", items: [item] });
      continue;
    }

    // Standalone bold line ending in ":" -> promote to subheading
    const boldHeader = /^\*\*([^*]+)\*\*\s*:?\s*$/.exec(trimmed);
    if (boldHeader) {
      blocks.push({ kind: "heading", text: boldHeader[1].trim() });
      continue;
    }

    blocks.push({ kind: "paragraph", text: trimmed });
  }
  return blocks;
}

function BulletContent({ text }: { text: string }) {
  // Highlight leading "**Title** : body" cleanly with display typography
  const titled = /^\*\*([^*]+)\*\*\s*:\s*(.+)$/.exec(text);
  if (titled) {
    return (
      <div className="space-y-0.5">
        <span className="font-display text-[13px] font-semibold tracking-tight text-ink">
          {titled[1]}
        </span>
        <span className="mx-1.5 text-sand" aria-hidden="true">
          —
        </span>
        <span className="text-[14.5px] leading-relaxed text-ink-soft">{renderInline(titled[2])}</span>
      </div>
    );
  }
  return <span className="text-[14.5px] leading-relaxed text-ink-soft">{renderInline(text)}</span>;
}

function AnswerText({ text }: { text: string }) {
  const blocks = parseMarkdown(text);

  return (
    <div className="space-y-3.5 text-[15px] leading-[1.7]">
      {blocks.map((b, i) => {
        if (b.kind === "heading") {
          return (
            <h4
              key={i}
              className="mt-1 flex items-center gap-2.5 border-l-2 border-tangerine pl-3 font-display text-[13.5px] font-semibold tracking-tight text-ink"
            >
              {b.text}
            </h4>
          );
        }

        if (b.kind === "quote") {
          return (
            <blockquote
              key={i}
              className="rounded-r-xl border-l-2 border-tangerine/60 bg-canvas px-4 py-2.5 text-[14px] italic text-ink-soft"
            >
              {renderInline(b.text)}
            </blockquote>
          );
        }

        if (b.kind === "ol") {
          return (
            <ol key={i} className="space-y-2">
              {b.items.map((item, j) => (
                <li
                  key={j}
                  className="flex items-start gap-3 rounded-xl border border-line/70 bg-canvas/55 px-3.5 py-2.5"
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-ink font-mono text-[10px] font-semibold text-white tabular-nums">
                    {String(j + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <BulletContent text={item} />
                  </div>
                </li>
              ))}
            </ol>
          );
        }

        if (b.kind === "ul") {
          return (
            <ul key={i} className="space-y-2">
              {b.items.map((item, j) => (
                <li
                  key={j}
                  className={cx(
                    "flex items-start gap-2.5",
                    item.nested
                      ? "ml-5 border-l border-line pl-3 py-0.5"
                      : "rounded-xl border border-line/70 bg-canvas/50 px-3.5 py-2.5 transition-colors hover:border-tangerine/35",
                  )}
                >
                  <span
                    className={cx(
                      "shrink-0 rounded-full",
                      item.nested
                        ? "mt-2.5 size-1.5 bg-ash/60"
                        : "mt-2 size-2 bg-tangerine shadow-[0_0_0_3px_rgba(255,92,10,0.14)]",
                    )}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <BulletContent text={item.text} />
                  </div>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={i} className="text-[15px] leading-[1.7] text-ink">
            {renderInline(b.text)}
          </p>
        );
      })}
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
            "rounded-2xl rounded-tl-md border border-t-2 p-5 shadow-[0_2px_14px_rgba(20,18,16,0.04)]",
            abstained
              ? "border-sun/60 border-t-sun bg-[#fffbee]"
              : "border-line border-t-tangerine/80 bg-canvas-card",
          )}
        >
          {/* Card utility bar: grounding status + copy */}
          <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-line/60 pb-2.5">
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
