import Link from "next/link"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-none bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/60 transition-all duration-300">
      <div className="container flex h-20 max-w-screen-2xl items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <div className="relative h-10 w-auto aspect-[3/1]"> {/* Adjust aspect ratio as needed based on the logo image */}
              <Image
                src="/assets/DevArenaFullLogo.png"
                alt="DevArena Logo"
                width={130}
                height={50}
                className="object-contain h-full w-auto"
                priority
              />
            </div>
            {/* <span className="text-primary text-2xl">D/</span>arena */}
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
          <Link href="#challenges" className="hover:text-black transition-colors cursor-pointer">
            Challenges
          </Link>
          <Link href="#leaderboard" className="hover:text-black transition-colors cursor-pointer">
            Leaderboard
          </Link>
          <Link href="#startups" className="hover:text-black transition-colors cursor-pointer">
            For Startups
          </Link>
          <Link href="#about" className="hover:text-black transition-colors cursor-pointer">
            About Us
          </Link>
        </nav>

        <div className="flex items-center gap-6">
          <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-black hidden sm:block cursor-pointer">
            Log in
          </Link>
          <Button className="rounded-full bg-black text-white hover:bg-gray-800 shadow-lg px-6">Get Started</Button>
        </div>
      </div>
    </header>
  )
}
