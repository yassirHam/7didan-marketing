"use client";

import type { ContactDetails, QualificationAnswers } from "@/lib/contract";
import { SERVICE_CATEGORIES } from "@/lib/contract";
import type { Outcome } from "@/lib/outcome";
import { LIMITS, type FieldErrors } from "@/lib/validation";
import { ArrowLeftIcon } from "../Icons";
import { Alert, Button, Field, TextInput } from "../ui";
import { StepCard } from "./Qualification";

type Props = {
  answers: QualificationAnswers;
  contact: ContactDetails;
  consent: boolean;
  errors: FieldErrors;
  sending: boolean;
  outcome: Outcome | null;
  setContact: (p: Partial<ContactDetails>) => void;
  setConsent: (v: boolean) => void;
  submit: () => void;
  decline: () => void;
  back: () => void;
  editAnswers: () => void;
  cancel: () => void;
};

const QUESTION_FIELDS = ["service_interest", "service_category", "need", "budget", "requirements", "timeline"];

function Summary({ answers, onEdit }: { answers: QualificationAnswers; onEdit: () => void }) {
  const category = SERVICE_CATEGORIES.find((c) => c.value === answers.service_category)?.label ?? "";
  const rows: [string, string | null][] = [
    ["Service Offering", `${answers.service_interest} (${category})`],
    ["Need Objective", answers.need],
    ["Budget", answers.budget],
    ["Specifications", answers.requirements],
    ["Timeline", answers.timeline],
  ];

  return (
    <div className="rounded-xl border border-line bg-canvas p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <p className="font-display text-xs font-bold text-ink">Qualification dossier</p>
        <button
          type="button"
          onClick={onEdit}
          className="text-xs font-semibold text-tangerine-dark hover:underline"
        >
          Edit answers
        </button>
      </div>
      <dl className="mt-3.5 grid gap-x-5 gap-y-2.5 text-xs sm:grid-cols-[9.5rem_1fr]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ash">{k}</dt>
            <dd className="break-words font-medium text-ink">
              {v ?? (
                <span className="inline-block rounded bg-canvas-subtle px-2 py-0.5 font-mono text-[11px] text-ash">
                  Unknown
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ContactStep(p: Props) {
  const { contact, errors, outcome, sending } = p;
  const answerErrors = QUESTION_FIELDS.filter((f) => errors[f]).map((f) => errors[f] as string);

  return (
    <StepCard
      step="contact"
      title="Who should receive this qualified enquiry in Odoo CRM?"
      intro="Enter your contact details and confirm consent to create a verified opportunity."
      onBack={sending ? undefined : p.back}
      onCancel={p.cancel}
      onSubmit={p.submit}
      footer={
        <>
          <Button variant="secondary" onClick={p.decline} disabled={sending}>
            Decline &amp; Discard
          </Button>
          <Button type="submit" variant="primary" loading={sending}>
            {sending ? "Syncing with Odoo…" : outcome?.kind === "retry" ? "Retry Sync" : "Send Enquiry to CRM"}
          </Button>
        </>
      }
    >
      {outcome && outcome.kind !== "success" && outcome.kind !== "declined" && (
        <Alert tone={outcome.kind === "retry" ? "warning" : "error"} title={outcome.title}>
          <p>{outcome.message}</p>
          {outcome.kind === "fix" && (outcome.other.length > 0 || answerErrors.length > 0) && (
            <ul className="mt-2 list-disc pl-5 text-xs text-danger">
              {[...answerErrors, ...outcome.other].map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
          {answerErrors.length > 0 && (
            <button
              type="button"
              onClick={p.editAnswers}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-tangerine-dark hover:underline"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Edit answers</span>
            </button>
          )}
        </Alert>
      )}

      <Summary answers={p.answers} onEdit={p.editAnswers} />

      <p className="text-xs font-semibold text-ink">Representative contact</p>

      <fieldset disabled={sending} className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">Contact Details</legend>
        <Field id="name" label="Representative Name" error={errors.name}>
          <TextInput
            id="name"
            value={contact.name}
            maxLength={LIMITS.name + 10}
            error={errors.name}
            autoComplete="name"
            placeholder="Full name"
            onChange={(e) => p.setContact({ name: e.target.value })}
          />
        </Field>
        <Field id="company" label="Enterprise Name" error={errors.company}>
          <TextInput
            id="company"
            value={contact.company}
            maxLength={LIMITS.company + 10}
            error={errors.company}
            autoComplete="organization"
            placeholder="Company name"
            onChange={(e) => p.setContact({ company: e.target.value })}
          />
        </Field>
        <Field id="email" label="Corporate Email" error={errors.email}>
          <TextInput
            id="email"
            type="email"
            inputMode="email"
            value={contact.email}
            error={errors.email}
            autoComplete="email"
            placeholder="name@company.ma"
            onChange={(e) => p.setContact({ email: e.target.value })}
          />
        </Field>
        <Field id="phone" label="Phone" optional error={errors.phone}>
          <TextInput
            id="phone"
            type="tel"
            inputMode="tel"
            value={contact.phone ?? ""}
            error={errors.phone}
            autoComplete="tel"
            placeholder="+212 6 XX XX XX XX"
            onChange={(e) => p.setContact({ phone: e.target.value })}
          />
        </Field>
      </fieldset>

      <div>
        <label
          htmlFor="consent"
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas p-4 text-xs text-ink-soft transition-colors has-[:checked]:border-tangerine has-[:checked]:bg-tangerine/8"
        >
          <input
            id="consent"
            type="checkbox"
            checked={p.consent}
            disabled={sending}
            onChange={(e) => p.setConsent(e.target.checked)}
            aria-invalid={!!errors.consent || undefined}
            className="mt-0.5 size-4 shrink-0 accent-tangerine"
          />
          <span className="leading-relaxed">
            I consent to transmitting this qualified record to the Orange Maroc Business sales CRM via n8n.
            Without consent, no record is created or transmitted.
          </span>
        </label>
        {errors.consent && <p className="mt-1.5 text-xs font-medium text-danger">{errors.consent}</p>}
      </div>
    </StepCard>
  );
}
