import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "amber" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-navy text-white hover:bg-navy-dark border border-navy shadow-xs focus-visible:ring-navy/30",
  amber:
    "bg-amber text-navy font-semibold hover:bg-amber-dark border border-amber shadow-xs focus-visible:ring-amber/40",
  secondary:
    "bg-white text-ink hover:bg-surface-muted border border-border focus-visible:ring-navy/20",
  ghost:
    "bg-transparent text-ink-muted hover:text-navy hover:bg-surface-subtle border border-transparent focus-visible:ring-navy/20",
  danger:
    "bg-red-600 text-white hover:bg-red-700 border border-red-600 focus-visible:ring-red-500/30",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3 text-sm gap-2",
};

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

export type ButtonProps = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type LinkButtonProps = CommonProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
};

const BASE_CLASS =
  "inline-flex items-center justify-center rounded-md font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(BASE_CLASS, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  target,
  rel,
  onClick,
}: LinkButtonProps) {
  const isExternal = href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:");

  if (isExternal) {
    return (
      <a
        href={href}
        target={target}
        rel={rel || (target === "_blank" ? "noopener noreferrer" : undefined)}
        onClick={onClick}
        className={cn(BASE_CLASS, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(BASE_CLASS, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)}
    >
      {children}
    </Link>
  );
}
