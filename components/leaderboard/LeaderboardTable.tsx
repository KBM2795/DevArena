"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Flame, Trophy } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface LeaderboardUser {
    rank: number
    name: string
    score: string
    avatar: string
    about: string
    skills?: string[]
}

export function LeaderboardTable({ users }: { users: LeaderboardUser[] }) {
    return (
        <div className="w-full space-y-4">
            {/* Optional: Filter/Header controls could go here if requested, for now just the list */}

            <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-3">
                    {users.map((user) => (
                        <div
                            key={user.rank}
                            className="group relative flex items-center gap-4 bg-card/40 backdrop-blur-md border border-white/5 rounded-2xl p-4 overflow-hidden hover:bg-card/60 hover:border-primary/20 transition-all duration-300"
                        >
                            {/* Large Rank Number */}
                            <div className="relative shrink-0 flex items-center justify-center w-16 md:w-20">
                                <span className={`font-black text-foreground/5 group-hover:text-primary/10 transition-colors italic leading-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-150 select-none ${
                                    user.rank >= 1000 ? "text-4xl md:text-5xl" : user.rank >= 100 ? "text-5xl md:text-6xl" : "text-6xl md:text-7xl"
                                }`}>
                                    {user.rank}
                                </span>
                                <span className={`relative w-cover z-10 font-black bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent ${
                                    user.rank >= 1000 ? "text-lg md:text-xl" : user.rank >= 100 ? "text-xl md:text-2xl" : "text-2xl md:text-3xl"
                                }`}>
                                    #{user.rank}
                                </span>
                            </div>

                            {/* Avatar */}
                            <div className="shrink-0 relative h-14 w-14 md:h-16 md:w-16 rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform border border-white/10">
                                <Avatar className="h-full w-full rounded-none">
                                    <AvatarImage src={user.avatar} className="object-cover" />
                                    <AvatarFallback className="rounded-none bg-muted">{user.name[0]}</AvatarFallback>
                                </Avatar>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-lg md:text-xl truncate text-foreground group-hover:text-primary transition-colors">
                                        {user.name}
                                    </h3>
                                    {user.rank <= 3 && (
                                        <Trophy className="h-4 w-4 text-yellow-500 fill-yellow-500/20" />
                                    )}
                                </div>

                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <span className="truncate max-w-[150px] md:max-w-none">{user.about}</span>
                                    {/* Desktop Skills */}
                                    <div className="hidden md:flex gap-2 ml-2">
                                        {user.skills?.map(skill => (
                                            <Badge key={skill} variant="secondary" className="h-5 text-[10px] px-1.5 bg-white/5 hover:bg-white/10 text-muted-foreground border-0">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Score */}
                            <div className="flex flex-col items-end gap-1 px-2">
                                <div className="flex items-center gap-1.5 text-primary font-black text-lg md:text-xl">
                                    <Flame className="h-4 w-4 md:h-5 md:w-5 fill-current" />
                                    <span>{user.score}</span>
                                </div>
                                <span className="text-xs text-muted-foreground font-medium hidden md:inline-block">
                                    Arena Rank Points
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    )
}
