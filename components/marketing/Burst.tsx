"use client"

import { motion } from "framer-motion"

import { Clay, type ArtName } from "./Clay"

const BITS: ArtName[] = ["gem-pink", "gem-green", "gem-violet", "star", "ball", "ring"]

/** Clay bits that jump out of a point and drop. Mount it with a fresh key to fire. */
export function Burst({ x, y, count = 7, power = 1, onDone }: { x: number | string; y: number | string; count?: number; power?: number; onDone: () => void }) {
  return (
    <div aria-hidden className="pointer-events-none absolute z-30" style={{ left: x, top: y }}>
      {Array.from({ length: count }, (_, i) => {
        const spread = (i / Math.max(1, count - 1) - 0.5) * 2
        const lift = (130 + ((i * 61) % 137)) * power
        return (
          <motion.div
            key={i}
            className="absolute -ml-4 -mt-4 w-8"
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
            animate={{ x: spread * 190 * power, y: [0, -lift, 420], scale: [0.2, 1.1, 0.9], rotate: spread * 420, opacity: [1, 1, 0] }}
            transition={{ duration: 1.35, times: [0, 0.36, 1], ease: ["easeOut", "easeIn"], x: { duration: 1.35, ease: "easeOut" }, rotate: { duration: 1.35, ease: "linear" } }}
            onAnimationComplete={i === 0 ? onDone : undefined}
          >
            <Clay name={BITS[i % BITS.length]} className="w-full" sizes="48px" />
          </motion.div>
        )
      })}
    </div>
  )
}
