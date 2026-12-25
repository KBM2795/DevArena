import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Clay, Clouds, Toy } from "@/components/marketing/Clay"
import { marketingClass } from "@/components/marketing/fonts"
import { Logo } from "@/components/marketing/Logo"
import { ThemeSwitch } from "@/components/marketing/ThemeSwitch"
import { cn } from "@/lib/utils"

const scenes = {
  login: {
    title: "Back to the bug hunt",
    text: "Your projects, replies and streak are right where you left them.",
  },
  signup: {
    title: "Your code deserves a crowd",
    text: "Publish projects, get a starter pack of challenges and earn your place on the leaderboard.",
  },
}

/** Clay scene on one side (on top on phones), form on the other. */
export function AuthShell({ scene, children }: { scene: keyof typeof scenes; children: React.ReactNode }) {
  const copy = scenes[scene]

  return (
    <div className={cn(marketingClass, "grid min-h-screen lg:grid-cols-[1.1fr_1fr] lg:p-3")}>
      <aside className="sky relative h-44 overflow-hidden lg:h-auto lg:rounded-[2.25rem]">
        <div className="stars absolute inset-0" />
        <Clouds />
        <Link
          href="/"
          className="clay-btn absolute left-4 top-4 z-20 inline-flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring lg:left-7 lg:top-7"
        >
          <ArrowLeft className="size-4" /> Home
        </Link>

        <div className="absolute inset-0 grid place-items-center lg:bottom-52">
          {scene === "login" ? (
            <div className="rock w-full">
              <Clay name="magnifier" className="w-full" sizes="(min-width: 1024px) 55vw, 100vw" priority />
            </div>
          ) : (
            <div className="float w-32 lg:w-[min(52%,50vh)]">
              <Clay name="tablet" className="w-full" sizes="(min-width: 1024px) 460px, 140px" priority />
            </div>
          )}
        </div>
        {scene === "login" ? (
          <Toy name="branch" delay={1} className="right-[8%] top-[8%] hidden w-24 lg:block" />
        ) : (
          <>
            <Toy name="brace-l" delay={0} className="left-[14%] top-[34%] w-9 lg:left-[8%] lg:w-20" />
            <Toy name="brace-r" delay={1} className="right-[14%] top-[28%] w-9 lg:right-[9%] lg:w-20" />
            <Toy name="star" delay={2} className="right-[14%] top-[58%] hidden w-20 lg:block" />
            <Toy name="play" delay={3} className="left-[11%] top-[60%] hidden w-24 lg:block" />
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 hidden p-10 lg:block xl:p-12">
          <h2 className="max-w-lg font-display text-6xl font-extrabold leading-[0.92] tracking-[-0.035em] text-balance">{copy.title}</h2>
          <p className="mt-4 max-w-md text-lg font-medium leading-snug">{copy.text}</p>
        </div>
      </aside>

      <div className="flex flex-col">
        <div className="flex items-center justify-between p-5 lg:px-8">
          <Logo className="h-9" />
          <ThemeSwitch />
        </div>
        <main className="flex flex-1 items-center justify-center px-5 pb-14 pt-2">
          <div className="w-full max-w-[410px] space-y-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
