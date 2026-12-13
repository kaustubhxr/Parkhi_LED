import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "navy" | "amber" | "green" | "blue" | "red";

const TONE_MAP: Record<BadgeTone, string> = {
  neutral: "bg-surface-subtle text-ink-muted border-border",
  navy: "bg-navy-soft text-navy border-navy/15",
  amber: "bg-amber-soft text-amber-900 border-amber/30",
  green: "bg-emerald-50 text-emerald-800 border-emerald-200",
  blue: "bg-sky-50 text-sky-800 border-sky-200",
  red: "bg-red-50 text-red-700 border-red-200",
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2.5 py-0.5 text-xs font-medium border",
        TONE_MAP[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
