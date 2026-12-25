"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react"

import { primaryButton } from "@/components/marketing/buttons"
import { Clay, type ArtName } from "@/components/marketing/Clay"
import { Title } from "@/components/marketing/Title"
import { cn } from "@/lib/utils"

type Puck = { r: number; label?: string; color?: string; ink?: string; art?: ArtName }

/* Labels are choices from the onboarding technologies step. */
const PUCKS: Puck[] = [
  { label: "React", r: 74, color: "#57b7ea" },
  { label: "Python", r: 72, color: "#f5bf3f" },
  { label: "Go", r: 58, color: "#7fd0c4" },
  { label: "TypeScript", r: 82, color: "#3f78c8", ink: "#fff" },
  { label: "Node.js", r: 70, color: "#7cc06a" },
  { label: "Rust", r: 60, color: "#e2703f" },
  { label: "Next.js", r: 70, color: "#262b3f", ink: "#fff" },
  { label: "Redis", r: 60, color: "#d8432f", ink: "#fff" },
  { label: "Docker", r: 68, color: "#4a93dd" },
  { label: "Vue", r: 54, color: "#58bd8b" },
  { label: "Django", r: 66, color: "#2f6b4f", ink: "#fff" },
  { label: "Supabase", r: 76, color: "#66cf98" },
  { label: "PostgreSQL", r: 82, color: "#7f8fd8" },
  { label: "Svelte", r: 62, color: "#f08a5b" },
  { label: "Java", r: 58, color: "#e9a0a8" },
  { art: "star", r: 44 },
  { art: "heart", r: 42 },
  { art: "ring", r: 40 },
  { art: "ball", r: 34 },
]

type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; r: number }

function step(bodies: Body[], w: number, h: number, held: number, target: { x: number; y: number }) {
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i]
    if (i === held) {
      b.vx = (target.x - b.x) * 0.22
      b.vy = (target.y - b.y) * 0.22
    } else {
      b.vy += 0.16
      b.vx *= 0.997
    }
    b.x += b.vx
    b.y += b.vy
    b.va = (b.va - Math.sin(b.a) * 0.0032) * 0.965
    b.a += b.va
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.45 }
    if (b.x > w - b.r) { b.x = w - b.r; b.vx = -Math.abs(b.vx) * 0.45 }
    if (b.y > h - b.r) {
      b.y = h - b.r
      b.vy = Math.abs(b.vy) > 0.9 ? -Math.abs(b.vy) * 0.36 : 0
      b.va += (b.vx / b.r - b.va) * 0.04
      b.vx *= 0.975
    }
  }
  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++) {
      const p = bodies[i]
      const q = bodies[j]
      const dx = q.x - p.x
      const dy = q.y - p.y
      const gap = p.r + q.r
      const d2 = dx * dx + dy * dy
      if (d2 >= gap * gap || d2 === 0) continue
      const d = Math.sqrt(d2)
      const nx = dx / d
      const ny = dy / d
      const mp = i === held ? 0 : q.r / gap
      const mq = j === held ? 0 : p.r / gap
      const push = (gap - d) * 0.8
      p.x -= nx * push * mp
      p.y -= ny * push * mp
      q.x += nx * push * mq
      q.y += ny * push * mq
      const speed = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny
      if (speed < 0) {
        const hit = -speed * 1.28
        p.vx -= nx * hit * mp
        p.vy -= ny * hit * mp
        q.vx += nx * hit * mq
        q.vy += ny * hit * mq
        const slide = ((q.vx - p.vx) * -ny + (q.vy - p.vy) * nx) * 0.0012
        p.va += slide
        q.va += slide
      }
    }
}

export function StackPit() {
  const pit = useRef<HTMLDivElement>(null)
  const nodes = useRef<(HTMLElement | null)[]>([])
  const held = useRef(-1)
  const target = useRef({ x: 0, y: 0 })
  const travel = useRef(0)
  const [picked, setPicked] = useState<string[]>([])

  useEffect(() => {
    const box = pit.current
    if (!box) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = box.clientWidth
    let h = box.clientHeight
    const scale = () => Math.min(1, Math.max(0.56, Math.sqrt((w * h) / 620000)))
    const bodies: Body[] = PUCKS.map((puck, i) => ({
      x: ((i * 0.37 + 0.12) % 1) * w,
      y: -120 - i * 95,
      vx: ((i * 7) % 5) - 2,
      vy: 0,
      a: (((i * 5) % 7) - 3) * 0.12,
      va: 0,
      r: puck.r * scale(),
    }))
    const draw = () =>
      bodies.forEach((b, i) => {
        const node = nodes.current[i]
        if (node) node.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0) rotate(${b.a}rad)`
      })
    const measure = () => {
      w = box.clientWidth
      h = box.clientHeight
      bodies.forEach((b, i) => {
        b.r = PUCKS[i].r * scale()
        const node = nodes.current[i]
        if (!node) return
        node.style.width = node.style.height = `${b.r * 2}px`
        node.style.fontSize = `${Math.max(12, b.r * 0.33)}px`
      })
      if (still) {
        for (let n = 0; n < 1800; n++) step(bodies, w, h, -1, target.current)
        draw()
      }
    }
    measure()
    draw()

    let frame = 0
    let last = 0
    let debt = 0
    const loop = (now: number) => {
      // Fixed 120 Hz steps, so it feels the same on every display.
      debt = Math.min(debt + (last ? now - last : 0), 60)
      last = now
      for (; debt >= 8.33; debt -= 8.33) step(bodies, w, h, held.current, target.current)
      draw()
      frame = requestAnimationFrame(loop)
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame)
        last = 0
        if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop)
      },
      { threshold: 0.12 },
    )
    watch.observe(box)
    const resize = new ResizeObserver(measure)
    resize.observe(box)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      resize.disconnect()
    }
  }, [])

  const aim = (event: PointerEvent) => {
    const box = pit.current?.getBoundingClientRect()
    if (box) target.current = { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const grab = (index: number) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      held.current = index
      travel.current = 0
      aim(event)
    },
    onPointerMove: (event: PointerEvent) => {
      if (held.current !== index) return
      travel.current += Math.abs(event.movementX) + Math.abs(event.movementY)
      aim(event)
    },
    onPointerUp: () => (held.current = -1),
    onPointerCancel: () => (held.current = -1),
  })
  const toggle = (label: string) => {
    if (travel.current > 8) {
      travel.current = 0
      return // that was a throw, not a pick
    }
    setPicked((list) => (list.includes(label) ? list.filter((item) => item !== label) : [...list, label]))
  }

  return (
    <section className="relative px-3 pt-24 md:px-5 md:pt-32">
      <Title className="mx-auto max-w-4xl text-center">What do you build with?</Title>
      <p className="mx-auto mt-5 max-w-lg text-center text-lg leading-snug text-muted-foreground">
        Your answer shapes your starter pack of challenges. Tap to pick, or just throw them around.
      </p>
      <div className="grain relative mx-auto mt-10 max-w-6xl overflow-hidden rounded-[2.25rem] bg-[var(--pit)] shadow-[inset_0_14px_30px_-8px_rgb(10_16_40/0.35),inset_0_-6px_0_rgb(255_255_255/0.18)]">
        <div ref={pit} className="relative h-[30rem] md:h-[36rem]">
          {PUCKS.map((puck, i) =>
            puck.label ? (
              <button
                key={puck.label}
                ref={(node) => { nodes.current[i] = node }}
                type="button"
                aria-pressed={picked.includes(puck.label)}
                onClick={() => toggle(puck.label!)}
                {...grab(i)}
                style={{ "--puck": puck.color, color: puck.ink ?? "#17203a" } as CSSProperties}
                className="puck group absolute left-0 top-0 grid cursor-grab touch-pan-y select-none place-items-center rounded-full font-display font-bold leading-none outline-none active:cursor-grabbing"
              >
                {puck.label}
              </button>
            ) : (
              <div
                key={puck.art}
                ref={(node) => { nodes.current[i] = node }}
                aria-hidden
                {...grab(i)}
                className="absolute left-0 top-0 grid cursor-grab touch-pan-y place-items-center active:cursor-grabbing"
              >
                <Clay name={puck.art!} className="w-full" sizes="100px" />
              </div>
            ),
          )}
        </div>
        <div className="relative z-20 flex min-h-20 flex-col items-center justify-between gap-3 bg-card/95 px-5 py-4 sm:flex-row md:px-8">
          <p role="status" className="text-center font-display text-xl font-bold sm:text-left">
            {picked.length ? `Your stack: ${picked.join(", ")}` : "Nothing picked yet"}
          </p>
          <Link href="/sign-up" className={cn(primaryButton, "h-11 shrink-0 px-6")}>
            Create account
          </Link>
        </div>
      </div>
    </section>
  )
}
