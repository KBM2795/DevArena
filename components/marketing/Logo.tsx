import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Image
        src="/assets/DevArenaFullLogo.png"
        alt="DevArena home"
        width={614}
        height={202}
        className={cn("h-9 w-auto dark:invert", className)}
        priority
      />
    </Link>
  )
}
