/** Logo : un badge d’accès vu de face, avec sa fente de cordon. */
export function VaultMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 30" className={className} aria-hidden fill="none">
      <rect x="1" y="1" width="22" height="28" rx="5" className="fill-primary" />
      <rect x="8" y="4.5" width="8" height="2.2" rx="1.1" className="fill-background" />
      <circle cx="12" cy="15" r="3.6" className="fill-primary-foreground" />
      <rect x="6" y="21.5" width="12" height="2" rx="1" className="fill-primary-foreground" opacity="0.55" />
    </svg>
  );
}
