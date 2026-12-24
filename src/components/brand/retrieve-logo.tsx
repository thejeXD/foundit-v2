import React from "react";
import { cn } from "@/lib/utils";

export function RetrieveLogo({
  className,
  showWordmark = true,
  size = "md",
}: {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const boxSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize =
    size === "sm"
      ? "text-base"
      : size === "lg"
      ? "text-xl"
      : "text-lg";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-blue-600 shadow-sm shrink-0",
          boxSize
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-[62%] w-[62%]"
          aria-hidden="true"
        >
          <path
            d="M4.5 11.5a7.5 7.5 0 1 1 2.2 5.3"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M4.5 6.5v5h5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="#60A5FA" className="dark:fill-white" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={cn(
            "font-display font-bold tracking-tight text-foreground",
            textSize
          )}
        >
          Retrieve
        </span>
      )}
    </span>
  );
}
