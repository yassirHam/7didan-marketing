import Link from "next/link";
import { HeroExperience } from "@/components/HeroExperience";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/Icons";
import { Reveal, SmoothScroll } from "@/components/Motion";
import { SiteFooter } from "@/components/SiteChrome";
import { SERVICE_CATEGORIES } from "@/lib/contract";

const QUESTIONS: Record<string, string> = {
  connectivity: "Which internet option fits a 20-person office?",
  mobile: "What mobile plans are there for a sales team?",
  cloud: "Can we host our ERP in the cloud?",
  cybersecurity: "How can we protect our company network?",
  collaboration: "What do you offer for video meetings between two sites?",
  other: "I'm not sure which service I need. Can you help?",
};

const SYSTEM_PILLARS = [
  {
    title: "Grounded in official documentation",
    desc: "Every answer cites verbatim business catalogue chapters. When pricing tiers or custom SLAs are not published, 7didan explicitly abstains rather than guessing.",
    spec: "pgvector · Qwen3-Reranker · abstention guard",
  },
  {
    title: "Deterministic three-question qualification",
    desc: "Guides enterprise buyers through Scope, Budget & Specs, and Deployment Timeline. Unspecified constraints are stored explicitly as Unknown instead of fabricated.",
    spec: "state machine · structured JSON contract",
  },
  {
    title: "Automated n8n to Odoo 18 CRM pipeline",
    desc: "Verified enquiries synchronize into Odoo CRM opportunities under a dedicated 7didan tab with idempotent duplicate suppression and explicit consent verification.",
    spec: "n8n 1.88 webhook · Odoo 18 RPC",
  },
];

export default function Home() {
  return (
    <SmoothScroll>
      <main className="relative flex flex-col bg-canvas text-ink">
        {/* ── 5-Beat Reel Hero: Start-Lights -> Wake -> Monumental 7DIDAN + Liquid Reveal -> Scroll-Into-Visor ── */}
        <HeroExperience />

        {/* ── Launch Film (dark-to-stone continuation, zero eyebrows, zero floating fake badges) ── */}
        <section id="film" className="border-t border-line bg-canvas-subtle px-5 py-24 sm:px-8 md:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="t-h2 max-w-2xl text-ink">
                Engineered for production reality.
              </h2>
              <p className="max-w-md text-base leading-relaxed text-ink-soft">
                Watch the 22-second launch film covering French &amp; English intake, live document retrieval, and verified Odoo CRM handoff.
              </p>
            </Reveal>

            <Reveal delay={80} className="overflow-hidden rounded-2xl border border-line bg-obsidian">
              <video
                src="/7didan-film.mp4"
                poster="/7didan-film.jpg"
                controls
                playsInline
                preload="metadata"
                className="aspect-video h-full w-full object-cover"
              />
            </Reveal>
          </div>
        </section>

        {/* ── System Architecture: Editorial Ruled Ledger (replaces generic 3-card grid) ── */}
        <section id="architecture" className="border-t border-line bg-canvas px-5 py-24 sm:px-8 md:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mb-14 max-w-3xl">
              <h2 className="t-h2 text-ink">
                Evidence-based qualification from first question to CRM.
              </h2>
            </Reveal>

            <div className="divide-y divide-line border-y border-line">
              {SYSTEM_PILLARS.map((pillar, idx) => (
                <Reveal
                  key={pillar.title}
                  delay={idx * 70}
                  className="grid gap-4 py-8 md:grid-cols-[1.1fr_1.4fr_0.85fr] md:items-baseline md:gap-10 md:py-10"
                >
                  <h3 className="font-display text-lg font-semibold leading-snug text-ink sm:text-xl">
                    {pillar.title}
                  </h3>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-ink-soft sm:text-base">
                    {pillar.desc}
                  </p>
                  <p className="font-mono text-xs text-ash md:text-right">
                    {pillar.spec}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Service Catalogue: Interactive 2-Column Editorial Index ── */}
        <section id="services" className="border-t border-line bg-canvas-subtle px-5 py-24 sm:px-8 md:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="t-h2 max-w-2xl text-ink">
                Pick a service domain to inspect.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
                Selecting a category opens the assistant pre-loaded with a grounded starter question.
              </p>
            </Reveal>

            <div className="grid border-t border-line md:grid-cols-2 md:gap-x-12">
              {SERVICE_CATEGORIES.map((category, idx) => (
                <Reveal key={category.value} delay={idx * 45} className="border-b border-line">
                  <Link
                    href={{ pathname: "/chat", query: { q: QUESTIONS[category.value] } }}
                    className="group flex items-start justify-between gap-6 py-7 transition-colors"
                  >
                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-tangerine-dark sm:text-xl">
                        {category.label}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-soft">
                        {category.hint}
                      </p>
                      <p className="pt-1 text-xs text-ash transition-colors group-hover:text-ink">
                        &ldquo;{QUESTIONS[category.value]}&rdquo;
                      </p>
                    </div>
                    <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-full border border-line text-ink transition-all duration-200 group-hover:border-tangerine group-hover:bg-tangerine group-hover:text-white">
                      <ArrowUpRightIcon className="size-4" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Closing CTA Band ── */}
        <section className="border-t border-line bg-canvas px-5 py-24 text-center sm:px-8 md:py-32">
          <Reveal className="mx-auto max-w-2xl space-y-6">
            <h2 className="t-h2 text-ink">
              Have a question? Ask 7didan.
            </h2>
            <p className="mx-auto max-w-lg text-base leading-relaxed text-ink-soft">
              Test catalogue questions freely in French or English. No personal details are requested until you choose to speak with an advisor.
            </p>
            <div className="pt-2">
              <Link href="/chat" className="btn-accent min-h-12 px-6 text-base">
                <span>Launch Assistant</span>
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </SmoothScroll>
  );
}
