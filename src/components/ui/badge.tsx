import { cn } from "@/lib/utils/cn";

const tones = {
  brand: "bg-brand-soft text-brand-strong border-brand-border",
  neutral: "bg-background text-ink-soft border-line",
  danger: "bg-danger-soft text-danger border-danger/30",
  info: "bg-info-soft text-info border-info/25",
  warning: "bg-warning-soft text-warning border-warning/30",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
