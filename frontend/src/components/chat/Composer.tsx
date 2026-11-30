"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LIMITS } from "@/lib/validation";
import { ArrowRightIcon } from "../Icons";
import { cx, Spinner } from "../ui";

export function Composer({
  onSend,
  busy,
  initial = "",
}: {
  onSend: (text: string) => void;
  busy: boolean;
  initial?: string;
}) {
  const [text, setText] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  const tooLong = text.length > LIMITS.message;
  const nearLimit = text.length > LIMITS.message * 0.75;
  const canSend = !busy && text.trim().length > 0 && !tooLong;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [text]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    onSend(text);
    setText("");
    ref.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-line bg-canvas-card p-2 pl-4 transition-colors focus-within:border-tangerine"
    >
      <div className="flex items-end gap-3">
        <label htmlFor="composer" className="sr-only">
          Your question
        </label>
        <textarea
          id="composer"
          ref={ref}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          placeholder="Ask a question in French or English…"
          aria-invalid={tooLong || undefined}
          aria-describedby={tooLong ? "composer-error" : undefined}
          className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] text-ink placeholder:text-ash/70 focus:outline-none"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send"
          className={cx(
            "grid size-11 shrink-0 place-items-center rounded-xl transition-colors",
            canSend
              ? "bg-tangerine text-white hover:bg-ink active:scale-95"
              : "bg-canvas-subtle text-ash/50",
          )}
        >
          {busy ? <Spinner className="size-5" /> : <ArrowRightIcon className="size-5" />}
        </button>
      </div>

      <div className="mt-1 flex items-center justify-between px-0.5 text-[11px] text-ash">
        <span>Enter to send · Shift+Enter for new line</span>
        {(nearLimit || tooLong) && (
          <span
            id={tooLong ? "composer-error" : undefined}
            className={cx("font-mono tabular-nums", tooLong ? "font-semibold text-danger" : "text-ash")}
          >
            {text.length}/{LIMITS.message}
          </span>
        )}
      </div>
    </form>
  );
}
