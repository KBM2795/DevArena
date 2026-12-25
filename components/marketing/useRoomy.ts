"use client"

import { useSyncExternalStore } from "react"

/* Same condition as the pinned hero in world.css. */
const QUERY = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)"

const subscribe = (notify: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}

/** True on large screens where scroll-driven scenes are allowed to play. */
export function useRoomy() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
}
