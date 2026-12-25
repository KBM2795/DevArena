"use client"

import Link from "next/link"
import { MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion"
import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react"

import { primaryButton, secondaryButton } from "@/components/marketing/buttons"
import { Burst } from "@/components/marketing/Burst"
import { Clay, Clouds, Toy } from "@/components/marketing/Clay"
import { useDayNight } from "@/components/marketing/useDayNight"
import { useRoomy } from "@/components/marketing/useRoomy"
import { cn } from "@/lib/utils"
import { ProductPreview } from "./ProductPreview"

const HEADLINE = ["Bring", "your", "code", "to", "the", "arena"]

/** Layers slide by `depth` px as the pointer crosses the scene. */
const layer = (depth: number): CSSProperties => ({
  transform: `translate(calc(var(--mx, 0) * ${depth}px), calc(var(--my, 0) * ${depth * 0.6}px))`,
  transition: "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
})

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const roomy = useRoomy()
  const toggle = useDayNight()
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([])
  const nextBurst = useRef(0)

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] })
  const walk = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.3 })
  const sceneScale = useTransform(walk, [0, 0.8], [1, 2.1])
  const sceneY = useTransform(walk, [0, 0.8], ["0vh", "-14vh"])
  const copyY = useTransform(walk, [0, 0.35], ["0vh", "-45vh"])
  const copyOpacity = useTransform(walk, [0.08, 0.3], [1, 0])
  const toysScale = useTransform(walk, [0, 0.45], [1, 2.6])
  const toysOpacity = useTransform(walk, [0.12, 0.36], [1, 0])
  const windowY = useTransform(walk, [0.22, 0.8], ["105vh", "0vh"])
  const windowTilt = useTransform(walk, [0.3, 0.85], [22, 0])

  const look = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return
    const style = event.currentTarget.style
    style.setProperty("--mx", String((event.clientX / window.innerWidth - 0.5) * -2))
    style.setProperty("--my", String((event.clientY / window.innerHeight - 0.5) * -2))
  }

  // Clicking open sky pops a few lumps of clay out of it.
  const pop = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a, button, [data-toy]")) return
    const box = event.currentTarget.getBoundingClientRect()
    const burst = { id: nextBurst.current++, x: event.clientX - box.left, y: event.clientY - box.top }
    setBursts((list) => [...list.slice(-4), burst])
  }

  return (
    <MotionConfig reducedMotion="user">
      <section ref={section} onPointerMove={look} className="walk relative -mt-19">
        <span id="preview" className="walk-anchor" />
        <div className="walk-pin">
          <div className="walk-stage sky" onClick={pop}>
            <div className="stars absolute inset-0" />
            <span className="comet left-[12%] top-[14%]" />
            <span className="comet left-[52%] top-[8%] [--comet-delay:6.5s]" />
            {bursts.map((burst) => (
              <Burst
                key={burst.id}
                x={burst.x}
                y={burst.y}
                onDone={() => setBursts((list) => list.filter((item) => item.id !== burst.id))}
              />
            ))}

            <button
              type="button"
              onClick={toggle}
              aria-label="Switch between day and night theme"
              className="absolute right-[5%] top-[53svh] z-20 w-22 cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring md:right-[9%] md:top-28 md:w-32"
            >
              <span className="rock block dark:hidden">
                <Clay name="sun" className="w-full" sizes="160px" priority />
              </span>
              <span className="float hidden dark:block">
                <Clay name="moon" className="w-3/4 drop-shadow-[0_0_30px_rgb(255_250_220/0.55)]" sizes="160px" />
              </span>
            </button>

            <div className="absolute inset-0" style={layer(14)}>
              <Clouds className="top-[34%]" />
            </div>

            <motion.div
              className="absolute left-1/2 top-[max(54svh,25rem)] w-[max(100%,68rem)] origin-[50%_22%]"
              style={roomy ? { x: "-50%", scale: sceneScale, y: sceneY } : { x: "-50%" }}
            >
              <div style={layer(6)} className="scale-[1.02]">
                <div className="rise">
                  <Clay name="arena-hill" className="landscape w-full" sizes="100vw" priority />
                </div>
              </div>
              <div className="absolute inset-x-0 top-[99%] h-screen bg-[var(--grass)]" />
            </motion.div>

            <motion.div
              className="absolute inset-0 origin-[50%_60%]"
              style={roomy ? { scale: toysScale, opacity: toysOpacity } : undefined}
            >
              <div className="absolute inset-0" style={layer(34)}>
                <Toy name="lt" delay={0} className="left-[6%] top-[52%] w-12 md:left-[5%] md:top-[24%] md:w-24" />
                <Toy name="gt" delay={1} className="right-[8%] top-[46%] hidden w-24 md:block" />
                <Toy name="hash" delay={2} className="left-[13%] top-[60%] hidden w-24 md:block" />
                <Toy name="play" delay={3} className="right-[6%] top-[71%] w-16 md:right-[17%] md:top-[66%] md:w-28" />
              </div>
              <div className="absolute inset-0" style={layer(58)}>
                <Toy name="branch" delay={4} className="left-[2.5%] top-[74%] w-16 md:w-28" />
                <Toy name="heart" delay={5} className="right-[3%] top-[78%] hidden w-24 md:block" />
                <Toy name="star" delay={6} className="left-[23%] top-[80%] hidden w-16 md:block" />
              </div>
            </motion.div>

            <motion.div
              className="pointer-events-none relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pt-[clamp(7.25rem,15.5svh,10rem)] text-center"
              style={roomy ? { y: copyY, opacity: copyOpacity } : undefined}
            >
              <h1 className="font-display text-[clamp(3rem,8.2vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.035em]">
                {HEADLINE.map((word, i) => (
                  <span key={word}>
                    <span className="pop inline-block" style={{ "--pop-delay": `${i * 0.08}s` } as CSSProperties}>
                      {word}
                    </span>
                    {i === 2 ? <br /> : " "}
                  </span>
                ))}
              </h1>
              <p className="mt-5 max-w-xl text-lg font-medium leading-snug md:text-xl">
                Publish real projects with a repo and a video demo, take on build challenges, and climb the leaderboard.
              </p>
              <div className="pointer-events-auto mt-6 flex gap-3">
                <Link href="/sign-up" className={cn(primaryButton, "h-13 px-6 text-lg md:px-8")}>
                  Create account
                </Link>
                <Link href="#preview" className={cn(secondaryButton, "h-13 px-6 text-lg md:px-8")}>
                  Walk in
                </Link>
              </div>
            </motion.div>
          </div>

          <motion.div
            className="walk-window z-20"
            style={roomy ? { y: windowY, rotateX: windowTilt, transformPerspective: 1400 } : undefined}
            onFocusCapture={() => {
              // Tabbing into the preview while it is still below the fold walks the reader in.
              if (roomy && scrollYProgress.get() < 0.5) document.getElementById("preview")?.scrollIntoView()
            }}
          >
            <div className="mx-auto w-full max-w-5xl">
              <ProductPreview />
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}
