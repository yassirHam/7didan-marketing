// Consistent 1.75px stroke SVG icon set — no Unicode arrows or glyphs.

type IconProps = { className?: string };

export function ArrowRightIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4.5 10h11" />
      <path d="m11 5.5 4.5 4.5-4.5 4.5" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15.5 10h-11" />
      <path d="m9 5.5-4.5 4.5L9 14.5" />
    </svg>
  );
}

export function ArrowUpRightIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 14 14 6" />
      <path d="M7.5 6H14v6.5" />
    </svg>
  );
}

export function DocumentIcon({ className = "size-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5.5 3.5h6l3 3v10a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z" />
      <path d="M11.5 3.5v3h3" />
      <path d="M7.5 10h5" />
      <path d="M7.5 13h3.5" />
    </svg>
  );
}

export function CheckIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

export function MinusIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 10h10" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m5.5 8 4.5 4.5L14.5 8" />
    </svg>
  );
}

export function CopyIcon({ className = "size-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="7" y="7" width="9" height="9" rx="1.75" />
      <path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3h7a1.5 1.5 0 0 1 1.5 1.5v.5" />
    </svg>
  );
}

export function WifiIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3.5 8.5a9.5 9.5 0 0 1 13 0" />
      <path d="M6.2 11.4a5.8 5.8 0 0 1 7.6 0" />
      <circle cx="10" cy="14.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PhoneIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="6" y="2.75" width="8" height="14.5" rx="2" />
      <path d="M9 14.5h2" />
    </svg>
  );
}

export function CloudIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 15h8.2a3.3 3.3 0 0 0 .5-6.56A4.75 4.75 0 0 0 5.5 7.4a3.5 3.5 0 0 0 .5 7.6Z" />
    </svg>
  );
}

export function ShieldIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M10 2.75 4.25 5v4.6c0 3.7 2.45 6.45 5.75 7.65 3.3-1.2 5.75-3.95 5.75-7.65V5L10 2.75Z" />
      <path d="m7.5 10 1.8 1.8 3.4-3.6" />
    </svg>
  );
}

export function UsersIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="7.75" cy="7" r="2.5" />
      <path d="M3.5 15.5c.6-2.3 2.2-3.5 4.25-3.5s3.65 1.2 4.25 3.5" />
      <path d="M13 5.2a2.25 2.25 0 0 1 0 3.8" />
      <path d="M14 12.2c1.4.4 2.4 1.5 2.75 3.3" />
    </svg>
  );
}

export function LayersIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m10 3.5 6.5 3.5L10 10.5 3.5 7 10 3.5Z" />
      <path d="m3.5 10.5 6.5 3.5 6.5-3.5" />
      <path d="m3.5 13.75 6.5 3.25 6.5-3.25" />
    </svg>
  );
}

export function ClockIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="6.75" />
      <path d="M10 6.5V10l2.5 1.5" />
    </svg>
  );
}

export function CategoryIcon({ value, className = "size-4" }: { value: string; className?: string }) {
  switch (value) {
    case "connectivity":
      return <WifiIcon className={className} />;
    case "mobile":
      return <PhoneIcon className={className} />;
    case "cloud":
      return <CloudIcon className={className} />;
    case "cybersecurity":
      return <ShieldIcon className={className} />;
    case "collaboration":
      return <UsersIcon className={className} />;
    default:
      return <LayersIcon className={className} />;
  }
}
