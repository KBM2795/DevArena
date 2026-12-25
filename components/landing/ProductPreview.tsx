"use client"

import { AnimatePresence, motion, useInView } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { Github, Heart, MessageSquare, Play, RotateCcw } from "lucide-react"

import { Clay } from "@/components/marketing/Clay"
import { cn } from "@/lib/utils"

const tabs = ["Showcase", "Challenges", "Leaderboard"] as const
type Tab = (typeof tabs)[number]

/* A 24 x 12 pixel board standing in for a project's video demo. */
const COLORS = ["#6c78ff", "#f2bd4a", "#35c2a5", "#f0708a"]
const PIXELS = Array.from({ length: 288 }, (_, i) => {
  const x = i % 24
  const y = Math.floor(i / 24)
  const wave = Math.round(5.5 + 3.5 * Math.sin(x / 2.6))
  if (Math.abs(y - wave) <= 1) return COLORS[Math.abs(y - wave)]
  if ((x * 7 + y * 13) % 29 === 0) return COLORS[2 + ((x + y) % 2)]
  return null
})

function Showcase() {
  const [run, setRun] = useState(0)
  const screen = useRef<HTMLDivElement>(null)
  const seen = useInView(screen, { once: true, amount: 0.7 })
  useEffect(() => {
    // The demo plays itself once when it first comes into view.
    if (!seen) return
    const timer = setTimeout(() => setRun((value) => value || 1), 350)
    return () => clearTimeout(timer)
  }, [seen])

  return (
    <div className="grid md:grid-cols-[1.5fr_1fr]">
      <div className="p-4 md:p-6">
        <div ref={screen} className="overflow-hidden rounded-[1.25rem] bg-[#070a16] dark:bg-black">
          <div aria-hidden className="grid grid-cols-[repeat(24,1fr)] gap-[2px] p-3 md:p-5">
            {PIXELS.map((color, i) => (
              <span
                key={`${run}-${i}`}
                className={cn("aspect-square rounded-[2px]", run > 0 && color && "pixel-run")}
                style={{
                  background: color ?? "rgba(255,255,255,0.06)",
                  animationDelay: run > 0 ? `${(i % 24) * 70}ms` : undefined,
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 px-4 py-3 text-sm text-white">
            <button
              type="button"
              onClick={() => setRun((value) => value + 1)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-1.5 font-semibold text-[#070a16] outline-none hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-[#939cff]"
            >
              {run > 0 ? <RotateCcw className="size-3.5" /> : <Play className="size-3.5 fill-current" />}
              {run > 0 ? "Replay demo" : "Play demo"}
            </button>
            <span className="text-white/60">Video demo</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col border-t border-border p-5 md:border-l md:border-t-0 md:p-6">
        <h3 className="font-display text-2xl font-semibold tracking-tight">Shared pixel canvas</h3>
        <p className="mt-2 flex items-center gap-2.5 text-sm text-muted-foreground">
          <Clay name="person-2" className="size-8 rounded-full" sizes="40px" />
          by mei, for the Collaborative Canvas challenge
        </p>
        <p className="mt-4 flex items-center gap-2 break-all font-mono text-xs text-muted-foreground">
          <Github className="size-4 shrink-0" /> github.com/mei/pixel-canvas
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          {["WebSockets", "Canvas", "Node.js", "Redis"].map((item) => (
            <li key={item} className="rounded-md bg-muted px-2.5 py-1">
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-5 rounded-2xl bg-muted p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Clay name="person-3" className="size-6 rounded-full" sizes="32px" /> lucas
          </p>
          <p className="mt-1 text-muted-foreground">How do you handle two people painting the same tile?</p>
        </div>
        <div className="mt-auto flex items-center gap-5 pt-5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="size-4" /> 41 likes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare className="size-4" /> 7 comments
          </span>
        </div>
      </div>
    </div>
  )
}

const challenges = [
  { name: "CSS Flexbox Froggy", stack: "CSS, HTML", level: "Easy" },
  { name: "React Counter", stack: "React, Hooks", level: "Easy" },
  { name: "Infinite Scroll", stack: "Frontend", level: "Medium" },
  { name: "Next.js Blog", stack: "Next.js", level: "Medium" },
  { name: "API Rate Limiter", stack: "Node.js, Redis", level: "Hard" },
  { name: "Go Concurrency", stack: "Go, channels", level: "Hard" },
]

function Challenges() {
  return (
    <div className="p-4 md:p-6">
      <ul className="grid gap-x-10 md:grid-cols-2">
        {challenges.map((challenge) => (
          <li key={challenge.name} className="flex items-center justify-between gap-4 border-b border-border py-4">
            <div>
              <p className="font-semibold">{challenge.name}</p>
              <p className="text-sm text-muted-foreground">{challenge.stack}</p>
            </div>
            <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-semibold">{challenge.level}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">
        Push your solution to GitHub, then submit the repo link and a demo.
      </p>
    </div>
  )
}

export const leaders = [
  { name: "mei", face: "person-2", challenges: 6, projects: 3, likes: 41 },
  { name: "aarav", face: "person-1", challenges: 5, projects: 3, likes: 28 },
  { name: "lucas", face: "person-3", challenges: 3, projects: 2, likes: 12 },
] as const

function Leaderboard() {
  return (
    <div className="p-4 md:p-6">
      <table className="w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr className="border-b border-border">
            <th className="py-3 pr-3 font-medium">Rank</th>
            <th className="py-3 font-medium">Developer</th>
            <th className="hidden py-3 text-right font-medium sm:table-cell">Challenges</th>
            <th className="hidden py-3 text-right font-medium sm:table-cell">Projects</th>
            <th className="hidden py-3 text-right font-medium sm:table-cell">Likes</th>
            <th className="py-3 text-right font-medium">Points</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {leaders.map((leader, i) => (
            <tr key={leader.name} className="border-b border-border last:border-0">
              <td className="py-4 pr-3 font-display text-3xl font-bold">{i + 1}</td>
              <td className="py-3 font-semibold">
                <span className="flex items-center gap-3">
                  <Clay name={leader.face} className="size-14 rounded-2xl" sizes="64px" />
                  <span className="text-lg">{leader.name}</span>
                </span>
              </td>
              <td className="hidden py-4 text-right sm:table-cell">{leader.challenges}</td>
              <td className="hidden py-4 text-right sm:table-cell">{leader.projects}</td>
              <td className="hidden py-4 text-right sm:table-cell">{leader.likes}</td>
              <td className="py-4 text-right font-display text-2xl font-bold text-points">
                {leader.challenges * 100 + leader.projects * 80 + leader.likes}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ProductPreview() {
  const [tab, setTab] = useState<Tab>("Showcase")

  return (
    <figure>
      <div className="overflow-hidden rounded-[1.75rem] bg-card shadow-[0_50px_90px_-35px_rgb(10_16_40/0.6),inset_0_-5px_0_rgb(0_0_0/0.06)]">
        <div role="group" aria-label="Preview a part of DevArena" className="flex gap-1 border-b border-border p-2.5">
          {tabs.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={tab === item}
              onClick={() => setTab(item)}
              className={cn(
                "relative cursor-pointer rounded-full px-3.5 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:px-5",
                tab === item ? "text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab === item && (
                <motion.span
                  layoutId="preview-tab"
                  className="absolute inset-0 rounded-full bg-foreground"
                  transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
                />
              )}
              <span className="relative">{item}</span>
            </button>
          ))}
        </div>
        <div className="md:min-h-[26rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {tab === "Showcase" && <Showcase />}
              {tab === "Challenges" && <Challenges />}
              {tab === "Leaderboard" && <Leaderboard />}
            </motion.div>
          </AnimatePresence>
        </div>
        <figcaption className="border-t border-border px-6 py-2.5 text-xs text-muted-foreground">
          Preview with sample people and numbers.
        </figcaption>
      </div>
    </figure>
  )
}
