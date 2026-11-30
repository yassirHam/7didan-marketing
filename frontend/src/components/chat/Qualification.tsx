"use client";

import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { SERVICE_CATEGORIES, TIMELINE_CHOICES, type ServiceCategory } from "@/lib/contract";
import { LIMITS, type FieldErrors } from "@/lib/validation";
import type { Draft, Phase } from "@/hooks/useConversation";
import { ArrowLeftIcon, ArrowRightIcon, CategoryIcon, CheckIcon, ClockIcon } from "../Icons";
import { Button, cx, Field, TextArea, TextInput } from "../ui";

const STEP_LABELS = ["Scope & Need", "Budget & Specs", "Timeline", "Contact"];
const stepIndex = (p: Phase) => ["need", "requirements", "timeline", "contact"].indexOf(p);

type CategoryKey = ServiceCategory | "";

const SERVICE_SUGGESTIONS: Record<CategoryKey, string[]> = {
  connectivity: ["Business Fibre", "Lan to Lan (VPLS)", "Business Wi-Fi", "Business Box Fixe", "Business VPN"],
  mobile: ["Forfaits Mobiles Pro", "Flotte Entreprise", "Machine-to-Machine (M2M)", "Pass sur Facture"],
  cloud: ["Business Cloud", "Business Hosting", "Amazon Web Services (AWS)", "Microsoft Azure"],
  cybersecurity: ["Business Internet Security", "Micro-SOC Entreprise", "Business DDoS Security"],
  collaboration: ["Business Talk", "Office Pack (IPBX)", "Abonnement Fixe", "Conférence Call"],
  other: ["Multi-service B2B bundle", "Custom enterprise solution"],
  "": ["Business Fibre", "Business Cloud", "Micro-SOC Entreprise", "Business Talk"],
};

const OBJECTIVE_PRESETS: Record<CategoryKey, string[]> = {
  connectivity: [
    "High-speed fibre internet for our main office",
    "Interconnect multiple company sites with Lan to Lan",
    "Deploy managed Business Wi-Fi across our workspace",
  ],
  mobile: [
    "Equip our sales team with corporate mobile lines",
    "Connect field devices with Machine-to-Machine SIMs",
    "Add international roaming and data passes for staff",
  ],
  cloud: [
    "Host our ERP and business data on a Moroccan cloud",
    "Migrate workloads to AWS or Microsoft Azure with managed support",
    "Set up secure server hosting and automated backups",
  ],
  cybersecurity: [
    "Monitor workstations and servers 24/7 with Micro-SOC",
    "Filter and block web threats on our office network",
    "Protect public services against volumetric DDoS attacks",
  ],
  collaboration: [
    "Deploy IP telephony and IPBX for our office",
    "Unify fixed lines with our mobile fleet",
    "Set up business conferencing and reception numbers",
  ],
  other: [
    "Combine connectivity, cloud, and security for a new site",
    "Evaluate Orange Maroc Business offers for our company",
  ],
  "": [
    "High-speed internet connectivity for our office",
    "Cloud hosting and backup for company workloads",
    "Network and endpoint cybersecurity protection",
  ],
};

const BUDGET_PRESETS = [
  "< 2,000 MAD / month",
  "2,000 – 5,000 MAD / month",
  "5,000 – 15,000 MAD / month",
  "15,000+ MAD / month",
];

const SPEC_TAGS: Record<CategoryKey, string[]> = {
  connectivity: ["Fixed public IP", "4G automatic failover", "VPLS multi-site", "Dedicated bandwidth", "Managed Wi-Fi"],
  mobile: ["Fleet management", "International roaming", "Data sharing", "M2M SIMs", "4G+ / 5G coverage"],
  cloud: ["Moroccan data hosting", "Managed migration", "Automated backups", "High availability", "Business VPN"],
  cybersecurity: ["24/7 SOC monitoring", "DDoS protection", "Web traffic filtering", "Endpoint monitoring", "No hardware install"],
  collaboration: ["IPBX call routing", "Keep existing equipment", "Conference bridge", "Mobile fleet integration", "Multi-site telephony"],
  other: ["Multi-site deployment", "Dedicated support", "Phased rollout", "SLA commitment"],
  "": ["Fixed public IP", "Managed support", "High availability", "Multi-site deployment"],
};

export function Stepper({ phase }: { phase: Phase }) {
  const current = stepIndex(phase);
  return (
    <ol className="grid grid-cols-4 gap-2 sm:gap-4" aria-label="Qualification Progress">
      {STEP_LABELS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            className="flex flex-col gap-2"
            aria-current={active ? "step" : undefined}
          >
            <div className="flex items-center gap-2">
              <span
                className={cx(
                  "grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold tabular-nums transition-colors",
                  done && "bg-tangerine text-white",
                  active && "bg-ink text-white",
                  !done && !active && "border border-line bg-canvas-card text-ash",
                )}
              >
                {done ? <CheckIcon className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cx(
                  "h-0.5 flex-1 rounded-full transition-colors",
                  done ? "bg-tangerine" : active ? "bg-ink/30" : "bg-line",
                )}
                aria-hidden="true"
              />
            </div>
            <span
              className={cx(
                "text-xs transition-colors",
                active ? "font-semibold text-ink" : done ? "font-medium text-ink-soft" : "text-ash",
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function StepCard({
  step,
  title,
  intro,
  children,
  onBack,
  onCancel,
  footer,
  onSubmit,
}: {
  step: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  onCancel: () => void;
  footer: ReactNode;
  onSubmit: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="animate-rise rounded-2xl border border-line bg-canvas-card p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-1.5">
          <h2
            ref={heading}
            tabIndex={-1}
            className="font-display text-xl font-bold leading-snug text-ink focus:outline-none sm:text-2xl"
          >
            {title}
          </h2>
          {intro && <p className="text-sm leading-relaxed text-ink-soft">{intro}</p>}
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ash transition-colors hover:bg-canvas-subtle hover:text-ink"
        >
          Cancel
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-6">{children}</div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        {onBack ? (
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeftIcon className="size-4" />
            <span>Back</span>
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center gap-2.5">{footer}</div>
      </div>
    </form>
  );
}

function SkipToggle({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={cx(
        "inline-flex w-fit cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors",
        checked
          ? "border-ink/30 bg-canvas-subtle font-medium text-ink"
          : "border-line bg-transparent text-ink-soft hover:border-line-strong",
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-tangerine"
      />
      <span>{children}</span>
    </label>
  );
}

type StepProps = {
  draft: Draft;
  errors: FieldErrors;
  setDraft: (p: Partial<Draft>) => void;
  next: () => void;
  back: () => void;
  cancel: () => void;
};

export function NeedStep({ draft, errors, setDraft, next, cancel }: StepProps) {
  const cat: CategoryKey = draft.service_category;
  const serviceOptions = SERVICE_SUGGESTIONS[cat] ?? SERVICE_SUGGESTIONS[""];
  const objectiveOptions = OBJECTIVE_PRESETS[cat] ?? OBJECTIVE_PRESETS[""];

  return (
    <StepCard
      step="need"
      title="Which service domain fits your need, and what should it accomplish?"
      intro="Select the primary Orange Maroc Business domain and briefly describe your operational goal."
      onCancel={cancel}
      onSubmit={next}
      footer={
        <Button type="submit" variant="primary">
          <span>Continue to Budget &amp; Specs</span>
          <ArrowRightIcon className="size-4" />
        </Button>
      }
    >
      <fieldset>
        <legend className="mb-2.5 block text-xs font-semibold text-ink">Catalogue Service Area</legend>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3" role="radiogroup">
          {SERVICE_CATEGORIES.map((c) => {
            const on = draft.service_category === c.value;
            return (
              <label
                key={c.value}
                className={cx(
                  "relative flex cursor-pointer flex-col gap-2 rounded-xl border p-3.5 transition-colors",
                  on
                    ? "border-tangerine bg-tangerine/8 text-ink"
                    : "border-line bg-canvas hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="service_category"
                  value={c.value}
                  checked={on}
                  className="sr-only"
                  onChange={() => setDraft({ service_category: c.value })}
                />
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cx(
                      "grid size-8 place-items-center rounded-lg transition-colors",
                      on ? "bg-tangerine text-white" : "bg-canvas-subtle text-ink-soft",
                    )}
                  >
                    <CategoryIcon value={c.value} className="size-4" />
                  </span>
                  {on && (
                    <span className="grid size-5 place-items-center rounded-full bg-tangerine text-white">
                      <CheckIcon className="size-3" />
                    </span>
                  )}
                </div>
                <div>
                  <span className="block font-display text-xs font-semibold text-ink">{c.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-ash">{c.hint}</span>
                </div>
              </label>
            );
          })}
        </div>
        {errors.service_category && (
          <p className="mt-2 text-xs font-medium text-danger">{errors.service_category}</p>
        )}
      </fieldset>

      <div className="space-y-2.5">
        <Field
          id="service_interest"
          label="Specific Offering"
          error={errors.service_interest}
        >
          <TextInput
            id="service_interest"
            value={draft.service_interest}
            maxLength={LIMITS.serviceInterest + 20}
            error={errors.service_interest}
            placeholder="Select below or enter the service name"
            onChange={(e) => setDraft({ service_interest: e.target.value })}
            autoComplete="off"
          />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {serviceOptions.map((option) => {
            const active = draft.service_interest.trim().toLowerCase() === option.toLowerCase();
            return (
              <button
                key={option}
                type="button"
                onClick={() => setDraft({ service_interest: option })}
                className={cx(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "border-tangerine bg-tangerine text-white"
                    : "border-line bg-canvas-subtle text-ink-soft hover:border-tangerine hover:text-ink",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <Field id="need" label="Business Objective" error={errors.need} count={[draft.need.length, LIMITS.need]}>
          <TextArea
            id="need"
            value={draft.need}
            error={errors.need}
            rows={3}
            placeholder="Describe what your organisation needs this service to accomplish"
            onChange={(e) => setDraft({ need: e.target.value })}
          />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {objectiveOptions.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDraft({ need: preset })}
              className="rounded-lg border border-line bg-canvas-subtle px-2.5 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-tangerine hover:text-ink"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    </StepCard>
  );
}

export function RequirementsStep({ draft, errors, setDraft, next, back, cancel }: StepProps) {
  const specTags = SPEC_TAGS[draft.service_category] ?? SPEC_TAGS[""];

  const toggleSpecTag = (tag: string) => {
    const existing = draft.requirementsUnknown ? "" : draft.requirements.trim();
    const parts = existing
      ? existing
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const has = parts.some((p) => p.toLowerCase() === tag.toLowerCase());
    const updated = has
      ? parts.filter((p) => p.toLowerCase() !== tag.toLowerCase())
      : [...parts, tag];
    setDraft({ requirements: updated.join(", "), requirementsUnknown: false });
  };

  return (
    <StepCard
      step="requirements"
      title="What is your estimated budget and technical requirements?"
      intro="Optional fields left undetermined are stored explicitly as Unknown in Odoo CRM rather than guessed."
      onBack={back}
      onCancel={cancel}
      onSubmit={next}
      footer={
        <Button type="submit" variant="primary">
          <span>Continue to Timeline</span>
          <ArrowRightIcon className="size-4" />
        </Button>
      }
    >
      <div className="space-y-3">
        <Field id="budget" label="Approximate Monthly Budget (MAD)" error={errors.budget}>
          <TextInput
            id="budget"
            value={draft.budgetUnknown ? "" : draft.budget}
            disabled={draft.budgetUnknown}
            error={errors.budget}
            placeholder="Enter approximate monthly budget in MAD"
            onChange={(e) => setDraft({ budget: e.target.value })}
            autoComplete="off"
          />
        </Field>

        <div className="flex flex-wrap gap-2">
          {BUDGET_PRESETS.map((preset) => {
            const active = !draft.budgetUnknown && draft.budget === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setDraft({ budget: preset, budgetUnknown: false })}
                className={cx(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-tangerine bg-tangerine text-white"
                    : "border-line bg-canvas-subtle text-ink-soft hover:border-line-strong hover:text-ink",
                )}
              >
                {preset}
              </button>
            );
          })}
        </div>

        <SkipToggle
          id="budget-unknown"
          checked={draft.budgetUnknown}
          onChange={(v) => setDraft({ budgetUnknown: v })}
        >
          Budget not determined yet (record as Unknown)
        </SkipToggle>
      </div>

      <div className="space-y-3 border-t border-line pt-5">
        <Field
          id="requirements"
          label="Essential Technical Constraints"
          error={errors.requirements}
          count={[draft.requirements.length, LIMITS.optional]}
        >
          <TextArea
            id="requirements"
            value={draft.requirementsUnknown ? "" : draft.requirements}
            disabled={draft.requirementsUnknown}
            rows={2}
            error={errors.requirements}
            placeholder="Select tags below or enter specific technical requirements"
            onChange={(e) => setDraft({ requirements: e.target.value })}
          />
        </Field>

        <div className="flex flex-wrap gap-2">
          {specTags.map((tag) => {
            const active =
              !draft.requirementsUnknown &&
              draft.requirements.toLowerCase().includes(tag.toLowerCase());
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleSpecTag(tag)}
                className={cx(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-tangerine bg-tangerine/12 text-tangerine-dark"
                    : "border-line bg-canvas-subtle text-ink-soft hover:border-line-strong hover:text-ink",
                )}
              >
                {active && <CheckIcon className="size-3" />}
                <span>{tag}</span>
              </button>
            );
          })}
        </div>

        <SkipToggle
          id="requirements-unknown"
          checked={draft.requirementsUnknown}
          onChange={(v) => setDraft({ requirementsUnknown: v })}
        >
          No specific technical constraints (record as Unknown)
        </SkipToggle>
      </div>
    </StepCard>
  );
}

export function TimelineStep({ draft, errors, setDraft, next, back, cancel }: StepProps) {
  const custom = !!draft.timeline && !(TIMELINE_CHOICES as readonly string[]).includes(draft.timeline);
  return (
    <StepCard
      step="timeline"
      title="When does your organisation need this service live?"
      intro="Pick a target window or specify an exact milestone for your deployment."
      onBack={back}
      onCancel={cancel}
      onSubmit={next}
      footer={
        <Button type="submit" variant="primary">
          <span>Review &amp; Contact</span>
          <ArrowRightIcon className="size-4" />
        </Button>
      }
    >
      <fieldset disabled={draft.timelineUnknown}>
        <legend className="sr-only">Timeline</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TIMELINE_CHOICES.map((t) => {
            const on = !draft.timelineUnknown && draft.timeline === t;
            return (
              <label
                key={t}
                className={cx(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-sm font-medium transition-colors",
                  on
                    ? "border-tangerine bg-tangerine/10 text-ink"
                    : "border-line bg-canvas text-ink-soft hover:border-line-strong hover:text-ink",
                  draft.timelineUnknown && "cursor-not-allowed opacity-40",
                )}
              >
                <input
                  type="radio"
                  name="timeline"
                  className="sr-only"
                  checked={on}
                  onChange={() => setDraft({ timeline: t })}
                />
                <span className="inline-flex items-center gap-2.5">
                  <ClockIcon className={cx("size-4", on ? "text-tangerine-dark" : "text-ash")} />
                  <span>{t}</span>
                </span>
                {on && (
                  <span className="grid size-5 place-items-center rounded-full bg-tangerine text-white">
                    <CheckIcon className="size-3" />
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <Field id="timeline-other" label="Custom Date or Milestone" optional error={errors.timeline}>
        <TextInput
          id="timeline-other"
          value={custom && !draft.timelineUnknown ? draft.timeline : ""}
          disabled={draft.timelineUnknown}
          error={errors.timeline}
          placeholder="Enter a target date or project milestone"
          onChange={(e) => setDraft({ timeline: e.target.value })}
          autoComplete="off"
        />
      </Field>
      <SkipToggle
        id="timeline-unknown"
        checked={draft.timelineUnknown}
        onChange={(v) => setDraft({ timelineUnknown: v })}
      >
        Schedule not fixed yet (record as Unknown)
      </SkipToggle>
    </StepCard>
  );
}
