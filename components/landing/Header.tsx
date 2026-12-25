"use client"

import { useState } from "react"
import Link from "next/link"
import { SignedIn, SignedOut } from "@clerk/nextjs"
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion"
import { Menu, X } from "lucide-react"

import { primaryButton, secondaryButton } from "@/components/marketing/buttons"
import { Clay } from "@/components/marketing/Clay"
import { Logo } from "@/components/marketing/Logo"
import { ThemeSwitch } from "@/components/marketing/ThemeSwitch"
import { cn } from "@/lib/utils"

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#scoring", label: "Scoring" },
  { href: "/#faq", label: "FAQ" },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const { scrollYProgress } = useScroll()
  const crawl = useSpring(scrollYProgress, { stiffness: 80, damping: 22 })
  const bugLeft = useTransform(crawl, (v) => `${3 + v * 92}%`)

  return (
    <header className="sticky top-6 z-50 px-3">
      <div className="relative mx-auto max-w-6xl rounded-[1.75rem] bg-card shadow-[0_14px_34px_-18px_rgb(10_16_40/0.5),inset_0_-3px_0_rgb(0_0_0/0.05)]">
        <div className="flex h-16 items-center justify-between gap-4 pl-4 pr-3 md:pl-6">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 text-[0.95rem] font-medium md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeSwitch />
            <SignedOut>
              <Link href="/login" className="hidden h-10 items-center rounded-full px-4 text-[0.95rem] font-semibold hover:bg-muted sm:inline-flex">
                Log in
              </Link>
              <Link href="/sign-up" className={cn(primaryButton, "hidden h-11 px-5 text-[0.95rem] sm:inline-flex")}>
                Create account
              </Link>
            </SignedOut>
            <SignedIn>
              <Link href="/home" className={cn(primaryButton, "hidden h-11 px-5 text-[0.95rem] sm:inline-flex")}>
                Open dashboard
              </Link>
            </SignedIn>
            <button
              type="button"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Reading progress: a ladybug walks along the top of the bar. */}
        <motion.div aria-hidden style={{ left: bugLeft }} className="pointer-events-none absolute -top-[1.3rem] -ml-4 w-8">
          <div className="crawl">
            <Clay name="ladybug" className="w-full" sizes="40px" />
          </div>
        </motion.div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
              className="overflow-hidden md:hidden"
            >
              <div className="px-4 pb-4">
                <nav aria-label="Mobile" className="flex flex-col">
                  {links.map((link) => (
                    <Link key={link.href} href={link.href} onClick={close} className="px-2 py-3 font-display text-2xl font-semibold">
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-3 grid gap-2">
                  <SignedOut>
                    <Link href="/sign-up" onClick={close} className={cn(primaryButton, "h-12")}>
                      Create account
                    </Link>
                    <Link href="/login" onClick={close} className={cn(secondaryButton, "h-12 bg-muted")}>
                      Log in
                    </Link>
                  </SignedOut>
                  <SignedIn>
                    <Link href="/home" onClick={close} className={cn(primaryButton, "h-12")}>
                      Open dashboard
                    </Link>
                  </SignedIn>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
