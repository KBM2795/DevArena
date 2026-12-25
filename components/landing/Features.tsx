"use client"

import { AnimatePresence, MotionConfig, motion, useAnimate, useScroll, useTransform, type MotionValue } from "framer-motion"
import { Check, Github, Video } from "lucide-react"
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react"

import { Clay, Clouds, Toy } from "@/components/marketing/Clay"
import { Title } from "@/components/marketing/Title"
import { primaryButton } from "@/components/marketing/buttons"
import { useRoomy } from "@/components/marketing/useRoomy"
import { cn } from "@/lib/utils"

const panel = "rounded-3xl bg-card p-4 text-sm shadow-[0_16px_30px_-18px_rgb(10_16_40/0.5),inset_0_-4px_0_rgb(0_0_0/0.05)] md:p-5"

function Chapter({
  index,
  total,
  progress,
  color,
  title,
  text,
  scene,
  children,
}: {
  index: number
  total: number
  progress: MotionValue<number>
  color: string
  title: string
  text: string
  scene: ReactNode
  children: ReactNode
}) {
  const roomy = useRoomy()
  // Earlier cards sink back a little as later ones slide over them.
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.035])

  // The scene leans toward the pointer.
  const lean = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty("--lx", String((event.clientX - box.left) / box.width - 0.5))
    event.currentTarget.style.setProperty("--ly", String((event.clientY - box.top) / box.height - 0.5))
  }

  return (
    <motion.article
      onPointerMove={lean}
      style={{ backgroundColor: color, scale: roomy ? scale : 1, "--top": `${5.75 + index * 0.9}rem` } as CSSProperties & { scale: number }}
      className="grain relative mb-6 grid origin-top overflow-hidden rounded-[2.25rem] shadow-[inset_0_4px_0_rgb(255_255_255/0.25),inset_0_-7px_0_rgb(0_0_0/0.07),0_-14px_40px_-22px_rgb(10_16_40/0.45)] lg:min-h-[34rem] lg:grid-cols-2 lg:[@media(min-height:700px)]:sticky lg:[@media(min-height:700px)]:top-[var(--top)]"
    >
      <div className="relative z-10 flex flex-col justify-between gap-8 p-6 md:p-11">
        <div>
          <h3 className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-6xl">{title}</h3>
          <p className="mt-4 max-w-md text-lg leading-snug opacity-85">{text}</p>
        </div>
        {children}
      </div>
      <div className="relative min-h-[23rem]">
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            transform:
              "perspective(900px) rotateY(calc(var(--lx, 0) * 13deg)) rotateX(calc(var(--ly, 0) * -10deg)) translate(calc(var(--lx, 0) * 26px), calc(var(--ly, 0) * 18px))",
          }}
        >
          {scene}
        </div>
      </div>
    </motion.article>
  )
}

function Publish(props: ChapterSlot) {
  const [rocket, animate] = useAnimate()
  const [live, setLive] = useState(false)
  const [flying, setFlying] = useState(false)

  const launch = async () => {
    if (flying) return
    setFlying(true)
    setLive(false)
    await animate(rocket.current, { x: -30, y: 26, rotate: -4 }, { duration: 0.35, ease: "easeOut" })
    await animate(rocket.current, { x: 760, y: -420, rotate: -26 }, { duration: 0.75, ease: [0.6, 0, 0.9, 0.4] })
    setLive(true)
    await animate(rocket.current, { x: -760, y: 260, rotate: -26 }, { duration: 0 })
    await animate(rocket.current, { x: 0, y: 0, rotate: 0 }, { type: "spring", bounce: 0.35, duration: 1.3 })
    setFlying(false)
  }

  return (
    <Chapter
      {...props}
      color="var(--blue)"
      title="Launch your project"
      text="Add the GitHub repo, a video of it running and a short description. It goes into the public showcase."
      scene={
        <div className="absolute inset-0">
          <Clouds />
          <div ref={rocket} className="absolute inset-x-[8%] top-[24%]">
            <div className="float">
              <Clay name="rocket" className="w-full" sizes="(min-width: 1024px) 520px, 85vw" />
            </div>
          </div>
          <Toy name="play" delay={1} className="bottom-[9%] left-[12%] w-20 md:w-28" />
          <Toy name="branch" delay={2} className="bottom-[7%] right-[13%] w-20 md:w-28" />
        </div>
      }
    >
      <div className={cn(panel, "max-w-md space-y-2.5")}>
        <p className="flex items-center gap-3 rounded-xl bg-muted px-4 py-3 font-mono text-xs">
          <Github className="size-4 shrink-0" /> github.com/you/your-project
        </p>
        <p className="flex items-center gap-3 rounded-xl bg-muted px-4 py-3 font-mono text-xs">
          <Video className="size-4 shrink-0" /> demo.mp4
        </p>
        <div className="flex items-center gap-4 pt-1">
          <button type="button" onClick={launch} disabled={flying} className={cn(primaryButton, "h-11 px-5")}>
            Try a launch
          </button>
          <span role="status">
            {live && (
              <motion.span
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.5 }}
                className="flex items-center gap-1.5 font-semibold"
              >
                <Check className="size-4" /> In the showcase
              </motion.span>
            )}
          </span>
        </div>
      </div>
    </Chapter>
  )
}

const levels = {
  Easy: [
    ["CSS Flexbox Froggy", "CSS, HTML"],
    ["React Counter", "React, Hooks"],
  ],
  Medium: [
    ["Infinite Scroll", "React"],
    ["Next.js Blog", "Next.js"],
  ],
  Hard: [
    ["API Rate Limiter", "Node.js, Redis"],
    ["Go Concurrency", "Go, channels"],
  ],
} as const
type Level = keyof typeof levels

function Challenge(props: ChapterSlot) {
  const [target, animate] = useAnimate()
  const [level, setLevel] = useState<Level>("Medium")

  const pick = (next: Level) => {
    setLevel(next)
    animate(target.current, { rotate: [0, -9, 7, -4, 2, 0], scale: [1, 1.06, 0.98, 1] }, { duration: 0.8 })
  }

  return (
    <Chapter
      {...props}
      color="var(--yellow)"
      title="Pick a target"
      text="No idea what to build? Take a challenge with a clear brief, at the level you want, and submit your repo."
      scene={
        <div className="absolute inset-0 grid place-items-center overflow-hidden">
          <div ref={target} className="w-[62%] max-w-md origin-bottom py-6 lg:w-[72%]">
            <Clay name="target" className="w-full" sizes="(min-width: 1024px) 420px, 60vw" />
          </div>
          <Toy name="paren-l" delay={1} className="left-[4%] top-[16%] w-10 md:w-14" />
          <Toy name="paren-r" delay={2} className="right-[5%] top-[52%] w-10 md:w-14" />
        </div>
      }
    >
      <div className={cn(panel, "max-w-md")}>
        <div role="group" aria-label="Challenge level" className="flex gap-1">
          {(Object.keys(levels) as Level[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={level === item}
              onClick={() => pick(item)}
              className={cn(
                "relative flex-1 cursor-pointer rounded-full py-2 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                level === item ? "text-background" : "hover:bg-muted",
              )}
            >
              {level === item && (
                <motion.span
                  layoutId="level"
                  className="absolute inset-0 rounded-full bg-foreground"
                  transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
                />
              )}
              <span className="relative">{item}</span>
            </button>
          ))}
        </div>
        <ul className="mt-3 space-y-2">
          {levels[level].map(([name, stack], i) => (
            <motion.li
              key={name}
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: "spring", bounce: 0.35, duration: 0.5, delay: i * 0.06 }}
              className="flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3"
            >
              <span className="font-semibold">{name}</span>
              <span className="text-xs text-muted-foreground">{stack}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </Chapter>
  )
}

const excuses = ["Poke me, I'm a bug", "I'm not a bug, I'm a feature", "It worked on my machine", "Did you clear the cache?", "Fine. I surrender."]

function Discuss(props: ChapterSlot) {
  const [bug, animate] = useAnimate()
  const [line, setLine] = useState(0)

  const poke = () => {
    setLine((value) => (value + 1) % excuses.length)
    animate(
      bug.current,
      { y: [0, 14, -58, 0, -10, 0], scaleY: [1, 0.86, 1.05, 0.92, 1, 1], rotate: [0, 0, -5, 2, 0, 0] },
      { duration: 0.8, times: [0, 0.15, 0.45, 0.72, 0.86, 1] },
    )
  }

  return (
    <Chapter
      {...props}
      color="var(--green)"
      title="Beat bugs together"
      text="Every project and challenge has its own discussion. Ask how something works, or suggest a fix."
      scene={
        <div className="absolute inset-0 overflow-hidden">
          <button
            type="button"
            onClick={poke}
            aria-label="Poke the bug"
            className="absolute inset-x-[-4%] bottom-[-3%] cursor-pointer outline-none focus-visible:brightness-110"
          >
            <span ref={bug} className="block origin-bottom">
              <Clay name="bug" className="w-full rounded-b-[30%_22%]" sizes="(min-width: 1024px) 600px, 100vw" />
            </span>
          </button>
          <div role="status" className="absolute left-[8%] top-[9%]">
            <AnimatePresence mode="wait">
              <motion.p
                key={line}
                initial={{ opacity: 0, scale: 0.5, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.4 }}
                className="origin-bottom rounded-3xl rounded-bl-md bg-card px-5 py-3 font-display text-lg font-bold shadow-lg md:text-xl"
              >
                {excuses[line]}
              </motion.p>
            </AnimatePresence>
          </div>
          <Toy name="heart" delay={1} className="right-[8%] top-[10%] w-14 md:w-20" />
        </div>
      }
    >
      <div className="max-w-md space-y-2.5">
        {(
          [
            ["person-3", "The reconnect logic is neat. Does it replay missed events?", false],
            ["person-2", "Yes, from the last event the client saw.", true],
          ] as const
        ).map(([face, text, own], i) => (
          <motion.div
            key={face}
            initial={{ opacity: 0, y: 26, scale: 0.85 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.7, delay: 0.2 + i * 0.45 }}
            className={cn("flex items-end gap-2.5", own && "flex-row-reverse")}
          >
            <Clay name={face} className="size-11 rounded-full" sizes="48px" />
            <p className={cn(panel, "rounded-3xl py-3 md:py-3.5", own ? "rounded-br-md" : "rounded-bl-md")}>{text}</p>
          </motion.div>
        ))}
      </div>
    </Chapter>
  )
}

const people = [
  { face: "person-2", name: "mei", note: "6 challenges, 3 projects" },
  { face: "person-1", name: "aarav", note: "5 challenges, 3 projects" },
  { face: "person-3", name: "lucas", note: "3 challenges, 2 projects" },
] as const

function Follow(props: ChapterSlot) {
  const [order, setOrder] = useState([0, 1, 2])
  const [following, setFollowing] = useState<number[]>([])
  const top = order[0]
  const isFollowing = following.includes(top)

  return (
    <Chapter
      {...props}
      color="var(--violet)"
      title="Find your people"
      text="Follow developers and see their new projects in your feed. Your own profile keeps your projects, rank and streak."
      scene={
        <div className="absolute inset-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setOrder(([first, ...rest]) => [...rest, first])}
            aria-label={`Showing ${people[top].name}. Show the next developer`}
            className="absolute inset-0 grid cursor-pointer place-items-center outline-none focus-visible:brightness-105"
          >
            {people.map((person, i) => {
              const place = order.indexOf(i)
              return (
                <motion.span
                  key={person.name}
                  animate={{ rotate: [-4, 7, 16][place], x: place * 44 - 30, y: place * -16, scale: 1 - place * 0.07 }}
                  transition={{ type: "spring", bounce: 0.4, duration: 0.7 }}
                  style={{ zIndex: 3 - place }}
                  className="col-start-1 row-start-1 block w-56 rounded-[1.75rem] bg-card p-3 text-left shadow-[0_24px_40px_-22px_rgb(10_16_40/0.6)] md:w-72"
                >
                  <Clay name={person.face} className="w-full rounded-[1.25rem]" sizes="280px" />
                  <span className="block px-2 pt-3 font-display text-2xl font-bold">{person.name}</span>
                  <span className="block px-2 pb-2 text-sm text-muted-foreground">{person.note}</span>
                </motion.span>
              )
            })}
          </button>
          <Toy name="flame" delay={1} className="left-[3%] top-[3%] z-10 w-16 md:w-24 lg:bottom-[8%] lg:left-[6%] lg:top-auto" />
        </div>
      }
    >
      <div className={cn(panel, "flex max-w-md items-center gap-3")}>
        <Clay name={people[top].face} className="size-12 rounded-full" sizes="48px" />
        <span className="flex-1 font-semibold">{people[top].name}</span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          aria-pressed={isFollowing}
          onClick={() => setFollowing((list) => (isFollowing ? list.filter((id) => id !== top) : [...list, top]))}
          className={cn(primaryButton, "h-11 w-32", isFollowing && "bg-muted text-foreground")}
        >
          {isFollowing ? "Following" : "Follow"}
        </motion.button>
      </div>
    </Chapter>
  )
}

type ChapterSlot = { index: number; total: number; progress: MotionValue<number> }
const chapters = [Publish, Challenge, Discuss, Follow]

export function Features() {
  const stack = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start start", "end end"] })

  return (
    <MotionConfig reducedMotion="user">
      <section id="features" className="scroll-mt-16 px-3 pb-20 pt-24 md:px-5 md:pt-32">
        <Title className="mx-auto mb-12 max-w-4xl text-center md:mb-16">Code is better when people can see it</Title>
        <div ref={stack} className="mx-auto max-w-6xl">
          {chapters.map((Slot, i) => (
            <Slot key={i} index={i} total={chapters.length} progress={scrollYProgress} />
          ))}
        </div>
      </section>
    </MotionConfig>
  )
}
