import type { CSSProperties } from "react";
import type { PlatformId } from "@/lib/platforms/types";
import { cn } from "@/lib/utils";

const labels: Record<PlatformId, string> = {
  discord: "DC",
  spotify: "SP",
  roblox: "RB",
  minecraft: "MC",
};

export function PlatformIcon({
  platform,
  className,
  style,
}: {
  platform: PlatformId;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold tracking-wide text-white shadow-inner",
        className,
      )}
      style={style}
      aria-hidden
    >
      {labels[platform]}
    </span>
  );
}