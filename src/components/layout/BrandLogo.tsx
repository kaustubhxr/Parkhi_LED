import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  variant?: "plain" | "framed";
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
}

const SIZE_CLASSES = {
  sm: "h-7 w-auto",
  md: "h-8 sm:h-9 w-auto",
  lg: "h-10 sm:h-11 w-auto",
};

export function BrandLogo({
  href = "/",
  variant = "plain",
  size = "md",
  className,
  priority = false,
}: BrandLogoProps) {
  const image = (
    <Image
      src="/brand/parkhi-led-logo-header.png"
      alt="Parkhi LED"
      width={888}
      height={225}
      priority={priority}
      className={cn(SIZE_CLASSES[size], "object-contain select-none")}
    />
  );

  const wrapped =
    variant === "framed" ? (
      <span
        className={cn(
          "inline-flex items-center rounded-md bg-white px-3.5 py-2 shadow-xs",
          className
        )}
      >
        {image}
      </span>
    ) : (
      <span className={cn("inline-flex items-center", className)}>{image}</span>
    );

  if (!href) {
    return wrapped;
  }

  return (
    <Link
      href={href}
      aria-label="Parkhi LED Home"
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber/60 rounded-sm"
    >
      {wrapped}
    </Link>
  );
}
