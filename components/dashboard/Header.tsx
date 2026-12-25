"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, MessageSquare, Menu } from "lucide-react"
import { UserButton } from "@clerk/nextjs"
import { ModeToggle } from "@/components/ui/mode-toggle"
import Image from "next/image"
import { NotificationsPopover } from "@/components/dashboard/NotificationsPopover"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"

export function DashboardHeader() {
    const pathname = usePathname()
    const [isOpen, setIsOpen] = useState(false)

    const navItems = [
        { name: "Home", href: "/home" },
        { name: "Challenges", href: "/challenges" },
        { name: "Showcase", href: "/showcase" },
        { name: "Leaderboard", href: "/leaderboard" },
        { name: "Profile", href: "/stats" },
    ]

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-card">
            <div className="container mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 md:px-8">
                <div className="flex items-center gap-4 md:gap-8">
                    {/* Mobile Menu Trigger */}
                    <Sheet open={isOpen} onOpenChange={setIsOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground">
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[80vw] sm:w-[350px]">
                            <SheetHeader>
                                <SheetTitle className="text-left flex items-center gap-2">
                                    <div className="relative h-6 w-6">
                                        <Image
                                            src="/assets/DevArenaLogo.png"
                                            alt="Logo"
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                    Areana Navigation
                                </SheetTitle>
                            </SheetHeader>
                            <nav className="flex flex-col gap-2 mt-8">
                                {navItems.map((item) => {
                                    const isActive = pathname.startsWith(item.href)
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setIsOpen(false)}
                                            className={cn(
                                                "px-4 py-3 rounded-xl text-base font-medium transition-all group flex items-center justify-between",
                                                isActive
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-muted-foreground hover:bg-muted"
                                            )}
                                        >
                                            {item.name}
                                            {isActive && <div className="h-2 w-2 rounded-full bg-primary" />}
                                        </Link>
                                    )
                                })}
                            </nav>
                        </SheetContent>
                    </Sheet>

                    {/* Logo */}
                    <Link href="/home" className="flex items-center gap-2 group">
                        <div className="relative h-8 w-auto aspect-[3/1]">
                            <Image
                                src="/assets/DevArenaFullLogo.png"
                                alt="DevArena Logo"
                                width={100}
                                height={40}
                                className="object-contain h-full w-auto dark:invert transition-all group-hover:opacity-80"
                                priority
                            />
                        </div>
                        <span className="hidden rounded-full bg-tint-yellow px-2 py-0.5 text-xs font-semibold text-foreground sm:inline">
                            Beta
                        </span>
                    </Link>

                    {/* Desktop Navigation Tabs */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navItems.map((item) => {
                            const isActive = pathname.startsWith(item.href)
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "rounded-lg px-3.5 py-2 text-[0.95rem] font-medium transition-colors lg:px-4",
                                        isActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                >
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">

                    <NotificationsPopover />

                    <div className="h-6 w-px bg-border/50 hidden sm:block" />
                    <ModeToggle />
                    <UserButton afterSignOutUrl="/" />
                </div>
            </div>
        </header>
    )
}
