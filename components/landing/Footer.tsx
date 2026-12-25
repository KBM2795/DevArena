import Link from "next/link"

import { Clay } from "@/components/marketing/Clay"

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#scoring", label: "Scoring" },
  { href: "/login", label: "Log in" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
]

export function Footer() {
  return (
    <footer className="grain relative bg-[var(--ground)] px-5 pb-10 pt-8 text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-9">
        <div className="relative">
          {/* At night a lamp behind the black clay letters keeps them readable. */}
          <div className="absolute -inset-x-16 -inset-y-10 hidden bg-[radial-gradient(closest-side,#ffd98a,#e9a94a99_45%,transparent)] dark:block" />
          <Clay name="wordmark" alt="DevArena" className="relative w-72 md:w-[26rem]" sizes="420px" />
        </div>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-2 gap-y-1 font-medium">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-white/80">© 2026 DevArena. All rights reserved.</p>
      </div>
    </footer>
  )
}
