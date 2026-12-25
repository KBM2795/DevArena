"use client"

import { motion, useScroll, useSpring, useTransform } from "framer-motion"
import { useRef, type CSSProperties } from "react"

import { Clay, type ArtName } from "@/components/marketing/Clay"
import { Title } from "@/components/marketing/Title"
import { cn } from "@/lib/utils"

/* Drawn at 1000 x 1340 and never scaled, because offset-path works in plain pixels. */
const ROAD =
  "M500 -20 C500 110 170 100 170 270 C170 430 830 360 830 560 C830 760 170 680 170 880 C170 1060 830 1000 830 1160 C830 1270 760 1300 700 1360"

const steps: { title: string; text: string; place: string }[] = [
  { title: "Create your account", text: "Sign up with email, Google or GitHub.", place: "lg:left-[350px] lg:top-[190px]" },
  {
    title: "Say what you build",
    text: "Choose your level, paths and technologies. You get a starter pack of challenges to match.",
    place: "lg:left-[250px] lg:top-[490px]",
  },
  {
    title: "Build it your way",
    text: "Take a challenge or bring your own idea. Use your own editor and push to GitHub.",
    place: "lg:left-[350px] lg:top-[765px]",
  },
  {
    title: "Submit and get seen",
    text: "Add the repo and a demo. Your points count right away, and others can like and comment.",
    place: "lg:left-[250px] lg:top-[1118px]",
  },
]

const scenery: [ArtName, string][] = [
  ["tree", "left-[1%] top-[90px] w-28"],
  ["pine", "left-[13%] top-[420px] w-20"],
  ["tree", "right-[2%] top-[300px] w-32"],
  ["pine", "right-[12%] top-[210px] w-20"],
  ["pine", "right-[3%] top-[770px] w-24"],
  ["tree", "left-[0%] top-[690px] w-24"],
  ["pine", "left-[2%] top-[1060px] w-24"],
  ["tree", "right-[1%] top-[1040px] w-28"],
  ["pillar", "right-[13%] top-[860px] w-24"],
  ["flower", "left-[22%] top-[20px] w-12"],
  ["flower", "right-[27%] top-[30px] w-14"],
  ["flower", "left-[4%] top-[890px] w-14"],
  ["flower", "right-[24%] top-[960px] w-11"],
  ["flower", "left-[14%] top-[1220px] w-14"],
  ["tuft", "right-[12%] top-[70px] w-20"],
  ["tuft", "left-[1%] top-[580px] w-20"],
  ["tuft", "right-[0%] top-[620px] w-16"],
  ["tuft", "right-[3%] top-[1250px] w-20"],
]

export function HowItWorks() {
  const field = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: field, offset: ["start 60%", "end 70%"] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  const distance = useTransform(smooth, (v) => `${3 + Math.max(0, Math.min(1, v)) * 88}%`)

  return (
    <section
      id="how-it-works"
      className="grain relative scroll-mt-10 overflow-hidden rounded-[50%/2.5rem] bg-[var(--field)] px-5 pt-28 text-[var(--field-ink)] md:rounded-[50%/6rem] md:pt-40"
    >
      <Title className="relative z-10 mx-auto max-w-3xl text-center">Your road to the arena</Title>

      <div ref={field} className="relative mx-auto mt-14 max-w-[1000px] pb-28 lg:mt-36 lg:h-[1340px] lg:pb-0">
        <div aria-hidden className="absolute left-1/2 top-0 hidden h-[1340px] w-[1000px] -translate-x-1/2 lg:block">
          {/* Stacked strokes make the raised road and its circuit lines, like the river in the hero. */}
          <svg width="1000" height="1340" fill="none" className="absolute inset-0 overflow-visible">
            <path d={ROAD} transform="translate(0 8)" stroke="#1d3f6c" strokeWidth="92" strokeLinecap="round" opacity="0.55" />
            <path d={ROAD} stroke="#3f78b8" strokeWidth="90" strokeLinecap="round" />
            <path d={ROAD} stroke="#79aede" strokeWidth="58" strokeLinecap="round" />
            <path d={ROAD} stroke="#3f78b8" strokeWidth="50" strokeLinecap="round" />
            <path d={ROAD} stroke="#79aede" strokeWidth="20" strokeLinecap="round" />
            <path d={ROAD} stroke="#3f78b8" strokeWidth="12" strokeLinecap="round" />
            <motion.path d={ROAD} stroke="#ffd45e" strokeWidth="12" strokeLinecap="round" style={{ pathLength: smooth }} />
          </svg>
          {scenery.map(([name, place], i) => (
            <motion.div
              key={i}
              className={cn("absolute origin-bottom", place)}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ type: "spring", bounce: 0.55, duration: 0.9, delay: (i % 3) * 0.12 }}
            >
              <div className={name === "pillar" ? undefined : "sway"} style={{ "--sway-delay": `${-i * 0.9}s` } as CSSProperties}>
                <Clay name={name} className="w-full" sizes="140px" />
              </div>
            </motion.div>
          ))}
          <motion.div
            className="absolute left-0 top-0 w-28"
            style={{ offsetPath: `path("${ROAD}")`, offsetDistance: distance, offsetRotate: "0deg", offsetAnchor: "50% 78%" }}
          >
            <div className="bob">
              <Clay name="helmet" className="w-full drop-shadow-[0_14px_10px_rgb(10_20_10/0.35)]" sizes="160px" />
            </div>
          </motion.div>
        </div>

        <ol className="relative space-y-10 lg:static lg:space-y-0">
          {steps.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ type: "spring", bounce: 0.35, duration: 0.8 }}
              className={cn("flex items-start gap-5 lg:absolute lg:w-[400px]", step.place)}
            >
              <span className="relative grid size-18 shrink-0 place-items-center">
                <Clay name="ball" className="absolute inset-0 w-full" sizes="80px" />
                <span className="relative font-display text-3xl font-extrabold text-[#17301a]">{i + 1}</span>
              </span>
              <span>
                <h3 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-1.5 text-lg leading-snug opacity-85">{step.text}</p>
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
