"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Trophy, Flame } from "lucide-react"
import Link from "next/link"

const topUsers = [
    { name: "Koshik", rank: 1, score: "12.6K", about: "Sies eng", avatar: "/assets/avatar-1.png" },
    { name: "harsh", rank: 2, score: "5.4K", about: "SVNIT", avatar: "/assets/avatar-2.png" },
    { name: "vedant", rank: 3, score: "2.2K", about: "make my trip", avatar: "/assets/avatar-3.png" },
    { name: "harsh", rank: 4, score: "5.4K", about: "SVNIT", avatar: "/assets/avatar-2.png" },
    { name: "vedant", rank: 5, score: "2.2K", about: "make my trip", avatar: "/assets/avatar-3.png" },
]

export function LeaderboardPreview() {
    return (
        <div className="h-full flex flex-col space-y-4">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    Top Ranked
                </h2>
                <Link href="/leaderboard" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                    View All
                </Link>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
                {topUsers.map((user) => (
                    <div
                        key={user.rank}
                        className="group relative flex items-center gap-4 bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-4 overflow-hidden hover:border-primary/50 transition-all duration-300"
                    >
                        {/* Large Rank Number */}
                        <div className="relative shrink-0 flex items-center justify-center w-16">
                            <span className="text-7xl font-black text-foreground/10 group-hover:text-primary/20 transition-colors italic leading-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-150 select-none">
                                {user.rank}
                            </span>
                            <span className="relative z-10 text-4xl font-black bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
                                {user.rank}
                            </span>
                        </div>

                        {/* Avatar / Poster Image */}
                        <div className="shrink-0 relative h-16 w-12 rounded-lg overflow-hidden shadow-md group-hover:scale-105 transition-transform">
                            <Avatar className="h-full w-full rounded-none">
                                <AvatarImage src={user.avatar} className="object-cover" />
                                <AvatarFallback className="rounded-none bg-muted">{user.name[0]}</AvatarFallback>
                            </Avatar>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">
                                {user.name}
                            </h3>
                            <p className="text-xs text-muted-foreground truncate mb-1">
                                {user.about}
                            </p>
                            <div className="flex items-center gap-1.5 text-primary font-bold text-sm">
                                <Flame className="h-3.5 w-3.5 fill-current" />
                                <span>{user.score} Score</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
