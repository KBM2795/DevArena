"use client"

import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"

import { primaryButton } from "@/components/marketing/buttons"
import { Clay, Clouds, type ArtName } from "@/components/marketing/Clay"
import { Title } from "@/components/marketing/Title"
import { useRoomy } from "@/components/marketing/useRoomy"
import { cn } from "@/lib/utils"

/* [art, left, top, width, side it leaves to] in vw */
const CURTAIN: [ArtName, number, number, number, 1 | -1][] = [
  ["cloud-b", -9, 9, 46, -1],
  ["cloud-a", 24, 15, 40, -1],
  ["cloud-b", 52, 8, 50, 1],
  ["cloud-a", 74, 19, 38, 1],
  ["cloud-a", -12, 25, 42, -1],
  ["cloud-b", 14, 29, 48, -1],
  ["cloud-b", 46, 27, 52, 1],
  ["cloud-b", -14, 38, 50, -1],
  ["cloud-a", 28, 40, 44, -1],
  ["cloud-b", 60, 37, 52, 1],
  ["cloud-b", 26, 19, 50, 1],
  ["cloud-a", -6, -5, 36, -1],
  ["cloud-b", 20, -7, 40, -1],
  ["cloud-a", 50, -6, 36, 1],
  ["cloud-b", 74, -7, 42, 1],
]

export function CTA() {
  const section = useRef<HTMLElement>(null)
  const roomy = useRoomy()
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end end"] })
  const rocketX = useTransform(scrollYProgress, [0.1, 1], ["-30vw", "82vw"])
  const rocketY = useTransform(scrollYProgress, [0.1, 0.55, 1], [90, 16, 0])
  const leftX = useTransform(scrollYProgress, [0.42, 0.78], ["0vw", "-85vw"])
  const rightX = useTransform(scrollYProgress, [0.42, 0.78], ["0vw", "85vw"])
  const crowdY = useTransform(scrollYProgress, [0, 1], ["16%", "0%"])

  return (
    <section ref={section} className="sky relative overflow-hidden rounded-t-[2.5rem] md:rounded-t-[4rem]">
      <div className="stars absolute inset-0" />
      <Clouds className="top-[22%]" />
      {roomy && (
        <motion.div aria-hidden className="absolute left-0 top-4 w-40" style={{ x: rocketX, y: rocketY, rotate: -14 }}>
          <Clay name="rocket" className="w-full" sizes="240px" />
        </motion.div>
      )}
      {roomy &&
        CURTAIN.map(([name, left, top, width, side], i) => (
          <motion.div
            key={i}
            aria-hidden
            className="pointer-events-none absolute z-20 night-cloud"
            style={{ left: `${left}vw`, top: `${top}vw`, width: `${width}vw`, x: side < 0 ? leftX : rightX }}
          >
            <Clay name={name} className="w-full" sizes="50vw" />
          </motion.div>
        ))}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 pt-24 text-center md:pt-40">
        <Title className="text-[clamp(3rem,8vw,6rem)] leading-[0.9] md:text-[clamp(3rem,8vw,6rem)]">They saved you a spot</Title>
        <p className="mt-5 max-w-md text-xl font-medium leading-snug">
          You already built something. Give it a page people can watch, read and reply to.
        </p>
        <Link href="/sign-up" className={cn(primaryButton, "mt-7 h-14 px-9 text-xl")}>
          Create account
        </Link>
      </div>
      <motion.div
        className="relative left-1/2 -mt-4 w-[max(100%,46rem)] md:-mt-16"
        style={{ x: "-50%", y: roomy ? crowdY : 0 }}
      >
        <Clay name="crowd" className="landscape w-full" sizes="100vw" alt="A clay arena with developers gathering outside" />
        <div className="absolute inset-x-0 bottom-0 -bottom-px h-1/3 bg-gradient-to-t from-[var(--ground)] from-5% to-transparent" />
      </motion.div>
    </section>
  )
}
