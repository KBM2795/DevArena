"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Trophy, Flame, UserCheck, ChevronRight } from "lucide-react"
import { useUser } from "@clerk/nextjs"
import Link from "next/link"

export interface LeaderboardEntry {
    rank: number
    user_id: string
    display_name: string
    username: string
    avatar_url: string
    total_score: number
    challenges_completed: number
    current_streak?: number
}

interface LeaderboardTableProps {
    users: LeaderboardEntry[]
    surroundings?: LeaderboardEntry[]
    userRank?: number
}

// Format score for display
const formatScore = (score: number): string => {
    return (score || 0).toLocaleString()
}

export function LeaderboardTable({ users, surroundings = [], userRank }: LeaderboardTableProps) {
    const { user: currentUser } = useUser()

    const renderRow = (user: LeaderboardEntry) => {
        const isSelf = Boolean(
            (currentUser?.username && user.username && currentUser.username.toLowerCase() === user.username.toLowerCase()) ||
            (userRank && user.rank === userRank)
        )

        return (
            <Link
                key={user.rank}
                href={user.username ? `/users/${user.username}` : `/users/${user.user_id}`}
                className={`group relative flex items-center gap-4 border rounded-2xl p-4 overflow-hidden shadow-sm transition-all duration-300 cursor-pointer ${
                    isSelf
                        ? "bg-primary/10 border-primary/50 ring-1 ring-primary/30 hover:bg-primary/15"
                        : "bg-card border-border hover:bg-card/90 hover:border-primary/40"
                }`}
            >
                {/* Large Rank Number */}
                <div className="relative shrink-0 flex items-center justify-center w-16 md:w-20">
                    <span
                        className={`font-black text-foreground/5 group-hover:text-primary/10 transition-colors italic leading-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-150 select-none ${
                            user.rank >= 1000 ? "text-4xl md:text-5xl" : user.rank >= 100 ? "text-5xl md:text-6xl" : "text-6xl md:text-7xl"
                        }`}
                    >
                        {user.rank}
                    </span>
                    <span
                        className={`relative w-cover z-10 font-black bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent ${
                            user.rank >= 1000 ? "text-lg md:text-xl" : user.rank >= 100 ? "text-xl md:text-2xl" : "text-2xl md:text-3xl"
                        }`}
                    >
                        #{user.rank}
                    </span>
                </div>

                {/* Avatar */}
                <div className="shrink-0 relative h-14 w-14 md:h-16 md:w-16 rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform border border-border">
                    <Avatar className="h-full w-full rounded-none">
                        <AvatarImage src={user.avatar_url} className="object-cover" />
                        <AvatarFallback className="rounded-none bg-muted font-bold text-lg">
                            {user.display_name?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase() || "?"}
                        </AvatarFallback>
                    </Avatar>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-lg md:text-xl truncate text-foreground group-hover:text-primary transition-colors">
                            {user.display_name || user.username || "Anonymous"}
                        </h3>
                        {user.username && (
                            <span className="text-xs text-muted-foreground truncate">@{user.username}</span>
                        )}
                        {isSelf && (
                            <Badge className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                                You
                            </Badge>
                        )}
                        {user.rank <= 3 && (
                            <Trophy className="h-4 w-4 text-yellow-500 fill-yellow-500/20 shrink-0" />
                        )}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                        <span className="truncate max-w-[150px] md:max-w-none">
                            {user.challenges_completed} {user.challenges_completed === 1 ? "challenge" : "challenges"}
                        </span>
                        {user.current_streak && user.current_streak > 0 ? (
                            <>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-orange-500 font-medium">
                                    <Flame className="h-3.5 w-3.5 fill-current" />
                                    {user.current_streak}d streak
                                </span>
                            </>
                        ) : null}
                    </div>
                </div>

                {/* Score & Arrow on right */}
                <div className="shrink-0 flex items-center gap-3">
                    <div className="text-right">
                        <div className="text-xl md:text-2xl font-black text-foreground group-hover:text-primary transition-colors">
                            {formatScore(user.total_score)}
                        </div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Points</div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
            </Link>
        )
    }

    return (
        <div className="w-full space-y-4">
            <ScrollArea className="h-[650px] pr-4">
                <div className="space-y-3">
                    {/* Top 4..20 list */}
                    {users.map(renderRow)}

                    {/* Surrounding ranks (if outside top 20) */}
                    {surroundings.length > 0 && (
                        <div className="pt-6 pb-2 space-y-4">
                            {/* Visual divider */}
                            <div className="relative flex items-center justify-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-dashed border-border" />
                                </div>
                                <div className="relative bg-background px-4 text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <span>•••</span>
                                    <span className="text-primary font-semibold">Your Standing (#{userRank})</span>
                                    <span>•••</span>
                                </div>
                            </div>

                            {/* Surrounding rows: 3 above + me + 3 below */}
                            <div className="space-y-3 pt-2">
                                {surroundings.map(renderRow)}
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    )
}
