"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

/** Natural sizes of the cut-out art in public/assets/world. */
const ART = {
  "arena-hill": [2048, 829],
  badges: [420, 736],
  ball: [512, 510],
  ring: [477, 497],
  pyramid: [672, 535],
  play: [508, 415],
  branch: [407, 554],
  heart: [521, 492],
  bubble: [501, 451],
  flame: [373, 502],
  tree: [430, 541],
  pine: [297, 562],
  podium: [584, 505],
  star: [488, 494],
  sun: [552, 550],
  moon: [442, 486],
  "brace-l": [287, 598],
  "brace-r": [285, 595],
  bug: [1100, 687],
  "cloud-a": [499, 278],
  "cloud-b": [674, 349],
  crowd: [2400, 1268],
  flower: [340, 529],
  ladybug: [493, 382],
  tuft: [432, 257],
  "gem-green": [122, 101],
  "gem-pink": [127, 123],
  "gem-violet": [145, 133],
  gt: [380, 415],
  hash: [420, 432],
  helmet: [700, 803],
  lt: [381, 417],
  magnifier: [1500, 745],
  "paren-l": [286, 547],
  "paren-r": [289, 546],
  "person-1": [320, 320],
  "person-2": [320, 320],
  "person-3": [320, 320],
  pillar: [420, 474],
  rocket: [900, 496],
  "slash-a": [351, 565],
  "slash-b": [347, 568],
  tablet: [1000, 1180],
  target: [800, 1009],
  trophy: [800, 962],
  wordmark: [1400, 487],
} as const

export type ArtName = keyof typeof ART

export function Clay({
  name,
  className,
  alt = "",
  sizes = "400px",
  priority,
  style,
}: {
  name: ArtName
  className?: string
  alt?: string
  sizes?: string
  priority?: boolean
  style?: CSSProperties
}) {
  const [width, height] = ART[name]
  return (
    <Image
      src={`/assets/world/${name}.webp`}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      draggable={false}
      style={style}
      className={cn("clay h-auto", className)}
    />
  )
}

/** A floating piece you can grab and throw; it springs back home. */
export function Toy({ name, className, delay = 0 }: { name: ArtName; className?: string; delay?: number }) {
  return (
    <motion.div
      aria-hidden
      data-toy
      drag
      dragSnapToOrigin
      dragElastic={0.7}
      dragTransition={{ bounceStiffness: 260, bounceDamping: 11 }}
      whileHover={{ scale: 1.12 }}
      whileDrag={{ scale: 1.25, rotate: 18 }}
      className={cn("absolute cursor-grab touch-none active:cursor-grabbing", className)}
    >
      <div className="pop" style={{ "--pop-delay": `${0.5 + delay * 0.12}s` } as CSSProperties}>
        <div
          className="float"
          style={{ "--float-delay": `${-delay * 1.7}s`, "--float-time": `${6 + (delay % 3)}s` } as CSSProperties}
        >
          <Clay name={name} className="w-full" sizes="200px" />
        </div>
      </div>
    </motion.div>
  )
}

export function Clouds({ className }: { className?: string }) {
  const clouds: [ArtName, string, number, number][] = [
    ["cloud-a", "top-[14%] w-28 md:w-44", 95, -20],
    ["cloud-b", "top-[30%] w-36 md:w-60", 130, -85],
    ["cloud-a", "top-[44%] w-20 md:w-32", 80, -55],
  ]
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {clouds.map(([name, place, time, offset], i) => (
        <div
          key={i}
          className={cn("drift absolute left-0 opacity-95 dark:opacity-35", place)}
          style={{ "--drift-time": `${time}s`, "--drift-delay": `${offset}s` } as CSSProperties}
        >
          <Clay name={name} className="w-full" sizes="240px" />
        </div>
      ))}
    </div>
  )
}
