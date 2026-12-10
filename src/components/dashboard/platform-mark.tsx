import type { PlatformMeta } from "@/types/dashboard";
import { readableOn } from "@/lib/platforms/display";
import { cn } from "@/lib/utils";

/** Pastille carrée à l’initiale de la plateforme, dans sa couleur. */
export function PlatformMark({
  platform,
  className,
}: {
  platform: PlatformMeta;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] font-heading text-lg font-bold leading-none tracking-[-0.04em]",
        className,
      )}
      style={{ backgroundColor: platform.accent, color: readableOn(platform.accent) }}
    >
      {platform.mark}
    </span>
  );
}

/** Petit point de couleur pour les filtres et les listes. */
export function PlatformDot({ platform }: { platform: PlatformMeta }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2 shrink-0 rounded-full"
      style={{ backgroundColor: platform.accent }}
    />
  );
}
