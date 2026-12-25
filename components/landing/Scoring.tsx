"use client"

import { MotionConfig, animate, motion, useAnimate, useMotionValue, useTransform } from "framer-motion"
import { useEffect, useRef, useState } from "react"

import { Burst } from "@/components/marketing/Burst"
import { Clay, type ArtName } from "@/components/marketing/Clay"
import { Title } from "@/components/marketing/Title"
import { cn } from "@/lib/utils"
import { leaders } from "./ProductPreview"

/* Point values mirror UpdateUserStats in Backend/internal/db/user_stats_update.go. */
const throws = [
  { key: "challenges", art: "star", label: "Submit a challenge", count: 1, points: 100, from: -260 },
  { key: "projects", art: "play", label: "Publish a project", count: 1, points: 80, from: 0 },
  { key: "likes", art: "heart", label: "Get 10 likes", count: 10, points: 10, from: 260 },
] as const satisfies readonly { key: string; art: ArtName; label: string; count: number; points: number; from: number }[]

const rivals = leaders.map((l) => l.challenges * 100 + l.projects * 80 + l.likes)

type Flight = { id: number; art: ArtName; from: number }
const START = { challenges: 1, projects: 1, likes: 20 }

export function Scoring() {
  const [counts, setCounts] = useState(START)
  const [flights, setFlights] = useState<Flight[]>([])
  const [cup, bumpCup] = useAnimate()
  const nextId = useRef(0)
  const [eruption, setEruption] = useState<number | null>(null)

  const total = counts.challenges * 100 + counts.projects * 80 + counts.likes
  const rolling = useMotionValue(total)
  const shown = useTransform(rolling, (v) => Math.round(v).toLocaleString("en-US"))
  useEffect(() => {
    const roll = animate(rolling, total, { duration: 0.6, delay: 0.45, ease: "easeOut" })
    return () => roll.stop()
  }, [rolling, total])

  const throwIn = (item: (typeof throws)[number]) => {
    // Passing someone on the board makes the cup erupt when the piece lands.
    const passed = rivals.some((score) => score >= total && score < total + item.points)
    if (passed) setTimeout(() => setEruption(nextId.current), 720)
    setCounts((value) => ({ ...value, [item.key]: value[item.key] + item.count }))
    setFlights((list) => [...list, { id: nextId.current++, art: item.art, from: item.from }])
  }
  const land = (id: number) => {
    setFlights((list) => list.filter((flight) => flight.id !== id))
    bumpCup(cup.current, { scaleY: [1, 0.93, 1.04, 1], scaleX: [1, 1.05, 0.98, 1], rotate: [0, -2, 1.5, 0] }, { duration: 0.5 })
  }

  const board = [
    ...leaders.map((l) => ({ name: l.name as string, face: l.face as ArtName, score: l.challenges * 100 + l.projects * 80 + l.likes })),
    { name: "you", face: "helmet" as ArtName, score: total },
  ].sort((a, b) => b.score - a.score)

  return (
    <MotionConfig reducedMotion="user">
      <section id="scoring" className="relative scroll-mt-10 overflow-hidden px-5 pb-16 pt-20 md:pt-24">
        <div className="mx-auto max-w-6xl">
          <Title className="mx-auto max-w-4xl text-center">Fill the cup, climb the board</Title>
          <p className="mx-auto mt-5 max-w-lg text-center text-lg leading-snug text-muted-foreground">
            These are the real scoring rules. Throw a few things in and see where you land.
          </p>

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="relative mx-auto h-[22rem] max-w-xl md:h-[27rem]">
                {flights.map((flight) => (
                  <motion.div
                    key={flight.id}
                    className="absolute bottom-0 left-1/2 z-0 -ml-10 w-20"
                    initial={{ x: flight.from * 0.8, y: 40, scale: 0.7, rotate: 0 }}
                    animate={{ x: [flight.from * 0.8, flight.from * 0.35, -14], y: [40, -480, -300], scale: [0.7, 1.15, 0.6], rotate: 380 }}
                    transition={{ duration: 0.75, times: [0, 0.6, 1], ease: ["easeOut", "easeIn"], rotate: { duration: 0.75, ease: "linear" } }}
                    onAnimationComplete={() => land(flight.id)}
                  >
                    <Clay name={flight.art} className="w-full" sizes="100px" />
                  </motion.div>
                ))}
                <div ref={cup} className="absolute inset-x-0 bottom-0 z-10 mx-auto h-[86%] origin-bottom" style={{ aspectRatio: "800 / 962" }}>
                  <Clay name="trophy" className="!h-full w-auto" sizes="440px" />
                </div>
                {eruption !== null && (
                  <Burst key={eruption} x="50%" y="16%" count={16} power={1.5} onDone={() => setEruption(null)} />
                )}
                <div className="float absolute left-[24%] top-[3%] w-9 md:w-12">
                  <Clay name="gem-green" className="w-full" sizes="60px" />
                </div>
                <div className="float absolute right-[27%] top-[5%] w-9 [--float-delay:-3s] md:w-12">
                  <Clay name="gem-violet" className="w-full" sizes="60px" />
                </div>
              </div>

              <div className="relative z-20 mt-6 grid grid-cols-3 gap-2.5 md:gap-4">
                {throws.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => throwIn(item)}
                    className="clay-btn flex cursor-pointer flex-col items-center rounded-[1.75rem] bg-card px-2 pb-4 pt-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Clay name={item.art} className="h-14 w-auto object-contain md:h-16" sizes="80px" style={{ height: undefined }} />
                    <span className="mt-2 font-display text-2xl font-extrabold text-points">+{item.points}</span>
                    <span className="text-center text-sm font-medium leading-tight">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-display text-8xl font-extrabold leading-none tracking-[-0.05em] text-points tabular-nums md:text-9xl">
                <motion.span aria-hidden>{shown}</motion.span>
                <span className="sr-only" role="status">{`${total} points`}</span>
              </p>
              <p className="mt-2 text-lg text-muted-foreground">
                points from {counts.challenges} challenge{counts.challenges === 1 ? "" : "s"}, {counts.projects} project
                {counts.projects === 1 ? "" : "s"} and {counts.likes} likes
              </p>

              <ol className="mt-7 space-y-2.5">
                {board.map((row, i) => (
                  <motion.li
                    key={row.name}
                    layout
                    transition={{ type: "spring", bounce: 0.35, duration: 0.7 }}
                    className={cn(
                      "flex items-center gap-4 rounded-[1.4rem] p-2.5 pr-5",
                      row.name === "you"
                        ? "relative z-10 bg-[var(--ribbon)] text-[#2a1c02] shadow-[inset_0_3px_0_rgb(255_255_255/0.35),inset_0_-4px_0_rgb(0_0_0/0.13)]"
                        : "bg-card",
                    )}
                  >
                    <span className="w-8 text-center font-display text-2xl font-extrabold">{i + 1}</span>
                    <span className="grid size-12 place-items-center overflow-hidden rounded-2xl">
                      <Clay name={row.face} className={row.name === "you" ? "w-10" : "w-full"} sizes="56px" />
                    </span>
                    <span className="flex-1 font-display text-xl font-bold">{row.name}</span>
                    <span className="font-display text-xl font-bold tabular-nums">{row.score}</span>
                  </motion.li>
                ))}
              </ol>
              <p className="mt-4 text-sm text-muted-foreground">
                The other players are samples. Updating a challenge you already submitted does not score twice.{" "}
                <button type="button" onClick={() => setCounts(START)} className="cursor-pointer font-semibold text-foreground underline underline-offset-4">
                  Start over
                </button>
              </p>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
