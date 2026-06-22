"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Image with graceful degradation: if the src is missing or fails to load, it
 * renders a calm themed gradient placeholder instead of a broken image. Alt
 * text is always required for accessibility.
 */
export function SmartImage({
  src,
  alt,
  fill,
  width,
  height,
  sizes,
  className,
  priority,
  unoptimized,
}: {
  src?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
  unoptimized?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-pine-800 via-pine-600 to-canyon-600 text-pine-100/70",
          fill ? "absolute inset-0 h-full w-full" : "h-full w-full",
          className,
        )}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 17l5-6 4 4 3-4 6 6M3 17h18M3 17V5h18v12"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
