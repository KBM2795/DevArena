"use client"

import { useEffect, useState } from "react"
import { TopThree } from "@/components/leaderboard/TopThree"
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable"
import { useUser, useAuth } from "@clerk/nextjs"
import { Loader2 } from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export interface LeaderboardEntry {
    rank: number
    user_id: string
    display_name: string
    username: string
    avatar_url: string
    total_score: number
    challenges_completed: number
    current_streak: number
}

export default function LeaderboardPage() {
    const { user } = useUser()
    const { getToken } = useAuth()
    const [leaders, setLeaders] = useState<LeaderboardEntry[]>([])
    const [surroundings, setSurroundings] = useState<LeaderboardEntry[]>([])
    const [userRank, setUserRank] = useState<number>(0)
    const [loading, setLoading] = useState(true)
    const [myRank, setMyRank] = useState<{ rank: number; score: number } | null>(null)

    useEffect(() => {
        async function fetchData() {
            try {
                const token = await getToken()
                const headers: Record<string, string> = {}
                if (token) {
                    headers["Authorization"] = `Bearer ${token}`
                }

                // Fetch leaderboard top 20 with surrounding rankings
                const response = await fetch(`${API_BASE_URL}/api/v1/leaderboard?limit=20`, { headers })
                if (response.ok) {
                    const data = await response.json()
                    setLeaders(data.data || [])
                    setSurroundings(data.surroundings || [])
                    if (data.user_rank) {
                        setUserRank(data.user_rank)
                    }
                }

                // Fetch user's own rank if logged in
                if (token) {
                    const profileRes = await fetch(`${API_BASE_URL}/api/v1/profile`, {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                    if (profileRes.ok) {
                        const profile = await profileRes.json()
                        setMyRank({
                            rank: profile.rank || 0,
                            score: profile.total_score || 0
                        })
                    }
                }
            } catch (err) {
                console.error("Failed to fetch leaderboard:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [getToken])

    // Format score for display
    const formatScore = (score: number): string => {
        return score.toLocaleString()
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const showPodium = leaders.length >= 3
    const topThree = showPodium ? leaders.slice(0, 3) : []
    const rest = showPodium ? leaders.slice(3) : leaders

    return (
        <div className="min-h-screen pb-12 relative isolate">

            <div className="container max-w-4xl mx-auto px-4 pt-8 md:pt-12 space-y-12">
                <div className="text-center space-y-4">
                    <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight">
                        Global Leaderboard
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        See where you stand among the top developers in the arena. Compete, solve challenges, and climb the ranks.
                    </p>
                </div>

                {/* Top 3 Podium */}
                {topThree.length >= 3 && (
                    <div className="mt-12">
                        <TopThree users={topThree} />
                    </div>
                )}

                    {/* Full List (Ranks 4..20 + Surroundings) */}
                    <div className="space-y-4 pb-12">
                        <h2 className="font-display text-2xl font-semibold px-2">All Rankings</h2>
                        {rest.length > 0 ? (
                            <LeaderboardTable
                                users={rest}
                                surroundings={surroundings}
                                userRank={userRank || myRank?.rank}
                            />
                        ) : (
                            <div className="text-center py-12 text-muted-foreground">
                                No more rankings to display
                            </div>
                        )}

                    {/* My Rank Card - Static at bottom */}
                    {user && myRank && myRank.rank > 0 && (
                        <div className="w-full">
                            <div className="border border-primary/50 bg-primary/8 rounded-2xl p-4 flex items-center gap-4 group transition-all">
                                {/* Rank */}
                                <div className="flex flex-col items-center justify-center w-12 md:w-16">
                                    <span className="text-sm font-medium text-primary/80">Rank</span>
                                    <span className="text-2xl md:text-3xl font-display font-semibold text-primary">#{myRank.rank}</span>
                                </div>

                                {/* Avatar */}
                                <div className="shrink-0 h-10 w-10 md:h-12 md:w-12 rounded-lg bg-muted border border-primary/20 overflow-hidden">
                                    <img src={user?.imageUrl} alt="You" className="h-full w-full object-cover" />
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-display font-semibold text-lg text-foreground">You</h3>
                                    </div>
                                    <p className="text-xs text-muted-foreground truncate">Keep pushing to climb the ranks!</p>
                                </div>

                                {/* Score */}
                                <div className="text-right">
                                    <div className="text-xl font-display font-semibold text-foreground">{formatScore(myRank.score)}</div>
                                    <div className="text-[11px] text-muted-foreground">Score</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
