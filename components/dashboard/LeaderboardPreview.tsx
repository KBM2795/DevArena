"use client"

import { useEffect, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Trophy, Flame, Loader2 } from "lucide-react"
import Link from "next/link"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface LeaderboardEntry {
    rank: number
    user_id: string
    display_name: string
    username: string
    avatar_url: string
    total_score: number
    challenges_completed: number
    current_streak: number
}

export function LeaderboardPreview() {
    const [leaders, setLeaders] = useState<LeaderboardEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function fetchLeaderboard() {
            try {
                const response = await fetch(`${API_BASE_URL}/api/v1/leaderboard?limit=5`)
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`)
                }
                const data = await response.json()
                setLeaders(data.data || [])
            } catch (err) {
                console.error("Failed to fetch leaderboard:", err)
                setError("Failed to load leaderboard")
            } finally {
                setLoading(false)
            }
        }

        fetchLeaderboard()
    }, [])

    // Format score for display (e.g., 12600 -> "12.6K")
    const formatScore = (score: number): string => {
        if (score >= 1000) {
            return `${(score / 1000).toFixed(1)}K`
        }
        return score.toString()
    }

    if (loading) {
        return (
            <div className="h-full flex flex-col space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-primary" />
                        Top Ranked
                    </h2>
                </div>
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            </div>
        )
    }

    if (error || leaders.length === 0) {
        return (
            <div className="h-full flex flex-col space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-primary" />
                        Top Ranked
                    </h2>
                </div>
                <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                    {error || "No rankings yet. Be the first!"}
                </div>
            </div>
        )
    }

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
                {leaders.map((user) => (
                    <div
                        key={user.user_id}
                        className="group relative flex items-center gap-4 bg-card border border-border rounded-2xl p-4 overflow-hidden shadow-sm hover:border-primary/50 hover:bg-card/90 transition-all duration-300"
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

                        {/* Avatar */}
                        <div className="shrink-0 relative h-16 w-12 rounded-lg overflow-hidden shadow-md group-hover:scale-105 transition-transform">
                            <Avatar className="h-full w-full rounded-none">
                                <AvatarImage src={user.avatar_url} className="object-cover" />
                                <AvatarFallback className="rounded-none bg-muted text-lg">
                                    {user.display_name?.[0]?.toUpperCase() || "?"}
                                </AvatarFallback>
                            </Avatar>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">
                                {user.display_name || user.username || "Anonymous"}
                            </h3>
                            <p className="text-xs text-muted-foreground truncate mb-1">
                                {user.challenges_completed} challenges completed
                            </p>
                            <div className="flex items-center gap-1.5 text-primary font-bold text-sm">
                                <Flame className="h-3.5 w-3.5 fill-current" />
                                <span>{formatScore(user.total_score)} Score</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
