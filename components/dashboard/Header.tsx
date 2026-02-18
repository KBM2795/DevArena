"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, MessageSquare, Menu } from "lucide-react"
import { UserButton } from "@clerk/nextjs"
import { ModeToggle } from "@/components/ui/mode-toggle"
import Image from "next/image"
import { AIChatSidebar } from "@/components/dashboard/AIChatSidebar"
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
        { name: "Leaderboard", href: "/leaderboard" },
        { name: "My Stats", href: "/stats" },
    ]

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between px-4 md:px-8 max-w-screen-2xl mx-auto">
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
                    </Link>

                    {/* Desktop Navigation Tabs */}
                    <nav className="hidden md:flex items-center gap-1 p-1 bg-muted/30 rounded-full border border-border/50">
                        {navItems.map((item) => {
                            const isActive = pathname.startsWith(item.href)
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                                        isActive
                                            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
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

                    <AIChatSidebar>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary transition-colors relative">
                            <MessageSquare className="h-5 w-5" />
                            <span className="absolute top-2 right-2 h-2 w-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_var(--primary)]" />
                        </Button>
                    </AIChatSidebar>

                    <NotificationsPopover />

                    <div className="h-6 w-px bg-border/50 hidden sm:block" />
                    <ModeToggle />
                    <UserButton afterSignOutUrl="/" />
                </div>
            </div>
        </header>
    )
}
