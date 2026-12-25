"use client"

import { motion } from "framer-motion"

import { cn } from "@/lib/utils"

/** Section heading whose words land one by one like lumps of clay. */
export function Title({ children, className }: { children: string; className?: string }) {
  return (
    <motion.h2
      initial="up"
      whileInView="down"
      viewport={{ once: true, amount: 0.6 }}
      transition={{ staggerChildren: 0.07 }}
      className={cn("font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.035em] text-balance md:text-7xl", className)}
    >
      {children.split(" ").map((word, i) => (
        <span key={i}>
          <motion.span
            className="inline-block origin-bottom"
            variants={{
              up: { opacity: 0, y: -70, scaleY: 1.4, scaleX: 0.8, rotate: i % 2 ? 7 : -7 },
              down: { opacity: 1, y: 0, scaleY: 1, scaleX: 1, rotate: 0 },
            }}
            transition={{ type: "spring", stiffness: 330, damping: 15 }}
          >
            {word}
          </motion.span>{" "}
        </span>
      ))}
    </motion.h2>
  )
}
