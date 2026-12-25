"use client"

import { useTheme } from "next-themes"
import type { MouseEvent } from "react"
import { flushSync } from "react-dom"

/** Toggles the theme; the new sky opens as a circle from wherever you clicked. */
export function useDayNight() {
  const { resolvedTheme, setTheme } = useTheme()

  return (event: MouseEvent<HTMLElement>) => {
    const next = resolvedTheme === "dark" ? "light" : "dark"
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!document.startViewTransition || still) {
      setTheme(next)
      return
    }

    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const root = document.documentElement

    root.classList.add("day-night")
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {})
    transition.finished.finally(() => root.classList.remove("day-night"))
  }
}
