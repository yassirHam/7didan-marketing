import Link from "next/link";
import { Logo } from "./ui";

export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={className}>
      Independent academic prototype (Group 10, Webmarketing &amp; CRM) built on publicly available Orange Maroc
      Business information. Not affiliated with or endorsed by Orange Maroc. Demonstration data is synthetic.
    </p>
  );
}

export function SiteHeader({ visible = true }: { visible?: boolean }) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0 pointer-events-none"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="7didan home" className="inline-flex items-center">
          <Logo />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-sm font-medium text-ink-soft md:flex"
        >
          <a href="#film" className="transition-colors hover:text-ink">
            Film
          </a>
          <a href="#architecture" className="transition-colors hover:text-ink">
            Architecture
          </a>
          <a href="#services" className="transition-colors hover:text-ink">
            Catalogue
          </a>
        </nav>

        <Link
          href="/chat"
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-tangerine px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-ink active:scale-[0.98]"
        >
          Launch Assistant
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-canvas-subtle py-14 text-ink-soft">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p className="text-sm leading-relaxed text-ink-soft">
            Grounded answers from official documentation, structured three-question qualification, and direct Odoo 18 CRM synchronization.
          </p>
          <p className="text-xs text-ash">Group 10 · Yassir Hamri · Amal · Amine</p>
        </div>
        <div className="max-w-lg">
          <Disclaimer className="text-xs leading-relaxed text-ash" />
        </div>
      </div>
    </footer>
  );
}
