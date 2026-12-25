"use client"

import { cn } from "@/lib/utils"
import { useDayNight } from "./useDayNight"

/** A small sky with a sun that slides over and becomes the moon. */
export function ThemeSwitch({ className }: { className?: string }) {
  const toggle = useDayNight()

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between day and night theme"
      className={cn(
        "relative h-8 w-15 shrink-0 cursor-pointer overflow-hidden rounded-full bg-[#8fccf5] shadow-[inset_0_2px_4px_rgb(0_0_0/0.25)] outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-[#262626]",
        className,
      )}
    >
      <span className="stars absolute inset-0 bg-[length:60px_32px]" />
      <span className="absolute left-1 top-1 size-6 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe89a,#f3b32c)] shadow-md transition-transform duration-500 dark:translate-x-7 dark:bg-[radial-gradient(circle_at_35%_30%,#ffffff,#c8c8c8)]" />
    </button>
  )
}
