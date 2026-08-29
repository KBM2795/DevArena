"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { Menu, X } from "lucide-react"
import { SignedIn, SignedOut } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { ModeToggle } from "@/components/ui/mode-toggle"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 w-full border-none bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 transition-all duration-300">
      <div className="container flex h-20 min-w-full items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 cursor-pointer" onClick={closeMenu}>
            <div className="relative h-10 w-auto aspect-[3/1]">
              <Image
                src="/assets/DevArenaFullLogo.png"
                alt="DevArena Logo"
                width={130}
                height={50}
                className="object-contain h-full w-auto dark:invert"
                priority
              />
            </div>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary ring-1 ring-primary/20">
              Beta
            </span>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link href="#showcase" className="hover:text-foreground transition-colors cursor-pointer">
            Showcase
          </Link>
          <Link href="#challenges" className="hover:text-foreground transition-colors cursor-pointer">
            Challenges
          </Link>
          <Link href="#why-devarena" className="hover:text-foreground transition-colors cursor-pointer">
            Why DevArena?
          </Link>
          <Link href="#how-it-works" className="hover:text-foreground transition-colors cursor-pointer">
            How It Works
          </Link>
        </nav>

        <div className="flex items-center gap-6">
          <div className="hidden sm:block">
            <ModeToggle />
          </div>
          <SignedIn>
            <Link href="/home" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block cursor-pointer">
              Dashboard
            </Link>
          </SignedIn>
          <SignedOut>
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block cursor-pointer">
              Log in
            </Link>
          </SignedOut>


          <Button
            className="rounded-full bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 shadow-lg px-6 hidden sm:inline-flex"
            onClick={() => {
              router.push('/sign-up')
            }}
          >
            Get Started
          </Button>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2 text-muted-foreground hover:text-foreground" onClick={toggleMenu}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 w-full bg-background border-b border-border shadow-xl p-4 flex flex-col gap-4 animate-in slide-in-from-top-5 duration-200">
          <nav className="flex flex-col gap-4 text-base font-medium text-muted-foreground">
            <Link href="#showcase" className="hover:text-foreground transition-colors cursor-pointer p-2 rounded-lg hover:bg-muted" onClick={closeMenu}>
              Showcase
            </Link>
            <Link href="#challenges" className="hover:text-foreground transition-colors cursor-pointer p-2 rounded-lg hover:bg-muted" onClick={closeMenu}>
              Challenges
            </Link>
            <Link href="#why-devarena" className="hover:text-foreground transition-colors cursor-pointer p-2 rounded-lg hover:bg-muted" onClick={closeMenu}>
              Why DevArena?
            </Link>
            <Link href="#how-it-works" className="hover:text-foreground transition-colors cursor-pointer p-2 rounded-lg hover:bg-muted" onClick={closeMenu}>
              How It Works
            </Link>
          </nav>
          <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-border">
            <Link href="/login" className="text-center text-sm font-medium text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-muted" onClick={closeMenu}>
              Log in
            </Link>
            <div className="flex justify-center py-2">
              <ModeToggle />
            </div>
            <Button className="w-full rounded-full bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 shadow-lg" onClick={closeMenu}>Get Started</Button>
          </div>
        </div>
      )}
    </header>
  )
}
