"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, ChevronDownIcon } from "./Icons";
import { LiquidCenterpiece } from "./LiquidCenterpiece";
import { SiteHeader } from "./SiteChrome";
import { VisorScene3D } from "./VisorScene3D";

type IntroStage = "loading" | "lights-out" | "wake" | "ready";

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function easeOutExpo(x: number) {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/**
 * Full-screen Start-Lights Preloader (5 vertical signal pods + tabular counter 1 -> 100).
 * Wipes cleanly left-to-right once fonts are ready and lights extinguish.
 */
function StartLightsPreloader({
  progress,
  lightsLit,
  exiting,
}: {
  progress: number;
  lightsLit: number;
  exiting: boolean;
}) {
  return (
    <div
      aria-hidden={exiting}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-obsidian text-white"
      style={{
        clipPath: exiting ? "inset(0 0 0 100%)" : "inset(0 0 0 0%)",
        transition: "clip-path 680ms cubic-bezier(0.76, 0, 0.24, 1)",
        pointerEvents: exiting ? "none" : "auto",
      }}
    >
      {/* Bold diagonal architectural signal stripe echoing motorsport start grid */}
      <div
        className="pointer-events-none absolute inset-y-0 right-[14%] w-3 -skew-x-[14deg] bg-tangerine/90 sm:w-5"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-[18%] w-px -skew-x-[14deg] bg-white/15"
        aria-hidden="true"
      />

      {/* Top minimal wordmark */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10">
        <span className="font-display text-sm font-bold tracking-[-0.02em] text-white/85">
          7DIDAN
        </span>
        <span className="font-mono text-xs tabular-nums text-white/50">
          ORANGE MAROC BUSINESS
        </span>
      </div>

      {/* 5 Vertical Start-Light Signal Pods */}
      <div className="relative z-10 mx-auto flex items-center gap-3 sm:gap-5">
        {[0, 1, 2, 3, 4].map((pod) => {
          const lit = pod < lightsLit;
          return (
            <div
              key={pod}
              className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-[#171514] p-2.5 sm:gap-3.5 sm:p-3.5"
            >
              {[0, 1].map((lamp) => (
                <span
                  key={lamp}
                  className="block size-7 rounded-full transition-all duration-150 sm:size-10"
                  style={{
                    background: lit
                      ? "radial-gradient(circle at 38% 35%, #ffab78 0%, #ff5c0a 52%, #a82d00 100%)"
                      : "radial-gradient(circle at 40% 35%, #2a2624 0%, #11100f 100%)",
                    boxShadow: lit
                      ? "0 0 24px rgba(255, 92, 10, 0.7), inset 0 1px 2px rgba(255, 255, 255, 0.45)"
                      : "inset 0 2px 4px rgba(0, 0, 0, 0.75)",
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* Bottom-left monumental tabular-nums progress readout */}
      <div className="relative z-10 flex items-end justify-between px-6 pb-8 sm:px-10">
        <span className="font-display text-5xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-white sm:text-7xl">
          {Math.round(progress)}
        </span>
        <span className="font-mono text-xs text-white/55">
          {lightsLit === 0 && progress >= 100 ? "READY" : "INITIALIZING CATALOGUE"}
        </span>
      </div>
    </div>
  );
}

const VISOR_STATS = [
  { value: "431", label: "Grounded catalogue chunks" },
  { value: "03", label: "Qualification questions" },
  { value: "02", label: "Languages · FR, EN" },
];

export function HeroExperience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<IntroStage>("loading");
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [progress, setProgress] = useState(1);
  const [lightsLit, setLightsLit] = useState(0);
  const [scrollP, setScrollP] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // 1. Start-Lights Preloader -> Dramatic "Look-Up" Wake -> Full Page Stagger
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced);
    if (reduced) {
      setProgress(100);
      setLightsLit(0);
      setStage("ready");
      setPreloaderDone(true);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    const duration = 1050;
    const start = performance.now();
    const fontsReady = document.fonts?.ready ?? Promise.resolve();

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;
      const raw = clamp(elapsed / duration, 0, 1);
      const eased = easeOutExpo(raw);
      const pct = Math.max(1, Math.min(100, Math.round(eased * 100)));
      setProgress(pct);
      setLightsLit(Math.min(5, Math.ceil(raw * 5)));

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        fontsReady.then(() => {
          if (cancelled) return;
          // Brief "lights out" beat before curtain wipe
          setLightsLit(0);
          setStage("lights-out");
          setTimeout(() => {
            if (cancelled) return;
            // Centerpiece rises / looks up FIRST
            setStage("wake");
            setTimeout(() => {
              if (cancelled) return;
              // Monumental name + minimal chrome sweep in AFTER centerpiece wakes
              setStage("ready");
              setTimeout(() => {
                if (!cancelled) setPreloaderDone(true);
              }, 350);
            }, 380);
          }, 180);
        });
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  // 2. Scroll-Into-Visor scrubbed progress (0 -> 1 across sticky 230vh track)
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;

    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / scrollable, 0, 1);
      setScrollP(p);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, [reducedMotion]);

  const heroReady = stage === "ready";
  const woken = stage === "wake" || stage === "ready";

  // Derived scroll interpolation curves
  const zoomP = clamp(scrollP / 0.52, 0, 1);
  const visorP = clamp((scrollP - 0.28) / 0.42, 0, 1);
  const statsP = clamp((scrollP - 0.5) / 0.34, 0, 1);

  const heroScale = 1 + zoomP * 0.42;
  const heroFade = 1 - clamp(scrollP / 0.44, 0, 1);

  return (
    <>
      {!preloaderDone && (
        <StartLightsPreloader
          progress={progress}
          lightsLit={lightsLit}
          exiting={stage === "wake" || stage === "ready"}
        />
      )}

      <SiteHeader visible={heroReady && visorP < 0.6} />

      {/* Accessible primary heading for screen readers & document outline */}
      <h1 className="sr-only">
        7didan — French and English B2B catalogue assistant for Orange Maroc Business
      </h1>

      {reducedMotion ? (
        <div className="bg-canvas text-ink">
          <section className="relative flex min-h-[88dvh] flex-col justify-between px-5 pt-20 pb-10 sm:px-8">
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center">
              <svg
                viewBox="0 0 1200 185"
                className="w-full max-w-6xl select-none fill-ink"
                aria-hidden="true"
              >
                <text
                  x="600"
                  y="152"
                  textAnchor="middle"
                  className="font-display font-extrabold"
                  style={{ fontSize: "178px", letterSpacing: "-0.03em" }}
                >
                  7DIDAN
                </text>
              </svg>
              <LiquidCenterpiece woken className="-mt-10 size-72 sm:size-96" />
            </div>
          </section>
          <section className="bg-obsidian px-5 py-20 text-white sm:px-8">
            <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3 text-center">
              {VISOR_STATS.map((item) => (
                <div key={item.label}>
                  <p className="font-display text-5xl font-bold tabular-nums">{item.value}</p>
                  <p className="mt-2 text-sm text-white/70">{item.label}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div ref={trackRef} className="relative h-[230vh] bg-canvas">
          <div className="sticky top-0 flex h-dvh w-full flex-col justify-between overflow-hidden bg-canvas">
            {/* ── LAYER A: Editorial Poster Hero (zooms into centerpiece on scroll) ── */}
            <div
              className="relative flex h-full w-full flex-col justify-between px-5 pt-16 pb-7 sm:px-8 sm:pb-10 will-change-transform"
              style={{
                transform: `scale(${heroScale.toFixed(4)})`,
                opacity: heroFade,
                pointerEvents: visorP > 0.35 ? "none" : "auto",
              }}
            >
              {/* Monumental Edge-to-Edge Wordmark + Overlapping Liquid Centerpiece */}
              <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center">
                {/* Monumental 7DIDAN Wordmark — wipes in cleanly AFTER centerpiece wakes */}
                <div
                  className="w-full px-1 sm:px-4"
                  style={{
                    clipPath: heroReady ? "inset(0 0% 0 0%)" : "inset(0 50% 0 50%)",
                    opacity: heroReady ? 1 : 0,
                    transform: heroReady
                      ? `translateY(${(-zoomP * 28).toFixed(1)}px)`
                      : "translateY(14px)",
                    transition:
                      "clip-path 780ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease, transform 780ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  <svg
                    viewBox="0 0 1200 185"
                    className="w-full select-none fill-ink"
                    aria-hidden="true"
                  >
                    <text
                      x="600"
                      y="152"
                      textAnchor="middle"
                      className="font-display font-extrabold"
                      style={{ fontSize: "178px", letterSpacing: "-0.03em" }}
                    >
                      7DIDAN
                    </text>
                  </svg>
                </div>

                {/* Central Hero Subject overlapping lower half of the name */}
                <div className="relative z-10 -mt-12 sm:-mt-20 md:-mt-24">
                  <LiquidCenterpiece
                    woken={woken}
                    scrollProgress={scrollP}
                    className="size-[300px] sm:size-[390px] md:size-[450px]"
                  />
                </div>
              </div>

              {/* Minimal Bottom Corners (no eyebrows, no redundant text) */}
              <div
                className="relative z-20 mx-auto flex w-full max-w-7xl items-end justify-between gap-6"
                style={{
                  opacity: heroReady ? 1 : 0,
                  transform: heroReady ? "translateY(0)" : "translateY(14px)",
                  transition:
                    "opacity 650ms ease 140ms, transform 650ms cubic-bezier(0.16, 1, 0.3, 1) 140ms",
                }}
              >
                <div className="max-w-xs space-y-1.5">
                  <span className="block font-display text-3xl font-bold leading-none tabular-nums text-ink sm:text-4xl">
                    02
                  </span>
                  <p className="text-xs leading-relaxed text-ink-soft sm:text-sm">
                    French &amp; English. Grounded catalogue answers straight to Odoo CRM.
                  </p>
                </div>

                <div className="hidden items-center gap-2 text-xs font-medium text-ash sm:flex">
                  <span>Hover mark · Scroll inside</span>
                  <ChevronDownIcon className="size-3.5" />
                </div>

                <div className="text-right text-xs leading-relaxed text-ink-soft sm:text-sm">
                  <p className="font-semibold text-ink">Orange Maroc Business</p>
                  <p className="text-ash">Group 10 · Prototype</p>
                </div>
              </div>
            </div>

            {/* ── LAYER B: Scroll-Into-Visor Interior Portal ── */}
            <div
              className="absolute inset-0 z-30 flex flex-col justify-between bg-obsidian text-white will-change-transform"
              style={{
                opacity: visorP,
                clipPath: `inset(${((1 - visorP) * 16).toFixed(2)}% ${((1 - visorP) * 18).toFixed(2)}% round ${((1 - visorP) * 96).toFixed(0)}px)`,
                pointerEvents: visorP > 0.65 ? "auto" : "none",
              }}
            >
              {/* Real-Time Three.js 3D Optical Corridor inside the Visor */}
              <VisorScene3D active={visorP > 0.04} intensity={statsP} />

              {/* Subtle radial depth vignette */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 48% at 50% 45%, rgba(255, 92, 10, 0.12) 0%, rgba(14, 13, 12, 0.65) 68%, rgba(7, 7, 6, 0.92) 100%)",
                }}
                aria-hidden="true"
              />

              {/* Curved Visor Top & Bottom Interior Mask */}
              <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {/* Top helmet/visor interior arch */}
                <path
                  d="M0 0 H1440 V120 Q720 42 0 120 Z"
                  fill="#070706"
                />
                <path
                  d="M0 120 Q720 42 1440 120"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.5"
                />
                {/* Bottom helmet/visor interior chin arch */}
                <path
                  d="M0 900 H1440 V780 Q720 858 0 780 Z"
                  fill="#070706"
                />
                <path
                  d="M0 780 Q720 858 1440 780"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Inside-Visor Top Bar */}
              <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6 sm:px-10">
                <span className="font-display text-sm font-bold tracking-[-0.02em] text-white">
                  7didan
                </span>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((dot) => (
                    <span
                      key={dot}
                      className="size-2 rounded-full bg-tangerine"
                      style={{ opacity: 0.35 + statsP * 0.65 }}
                    />
                  ))}
                </div>
                <Link
                  href="/chat"
                  className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-tangerine px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-ink"
                >
                  <span>Open Assistant</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>

              {/* Monumental Visor Telemetry Readout (431 · 03 · 03) */}
              <div
                className="relative z-10 mx-auto my-auto w-full max-w-5xl px-6 text-center"
                style={{
                  opacity: statsP,
                  transform: `translateY(${((1 - statsP) * 28).toFixed(1)}px) scale(${(0.96 + statsP * 0.04).toFixed(4)})`,
                }}
              >
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
                  {VISOR_STATS.map((item) => (
                    <div key={item.label} className="space-y-2">
                      <p className="font-display text-5xl font-bold leading-none tracking-[-0.03em] tabular-nums text-white sm:text-7xl">
                        {item.value}
                      </p>
                      <p className="text-sm text-white/70">{item.label}</p>
                    </div>
                  ))}
                </div>

                <p className="mx-auto mt-10 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                  Every response cites official Orange Maroc Business documentation and abstains when pricing or terms are unlisted.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/chat"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-tangerine px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ink"
                  >
                    <span>Start a conversation</span>
                    <ArrowRightIcon className="size-4" />
                  </Link>
                  <a
                    href="#film"
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    <span>Watch Launch Film</span>
                  </a>
                </div>
              </div>

              {/* Inside-Visor Bottom Bar */}
              <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pb-6 text-xs text-white/50 sm:px-10">
                <span className="font-mono">RAG → n8n → ODOO 18 CRM</span>
                <span>Continue scrolling</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
