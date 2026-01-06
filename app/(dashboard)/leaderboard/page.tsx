"use client"

import { TopThree } from "@/components/leaderboard/TopThree"
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable"
import { useUser } from "@clerk/nextjs"

// Mock Data
const leaderboardData = [
    { name: "Koshik", rank: 1, score: "12,650", about: "Sies eng", avatar: "/assets/avatar-1.png", skills: ["React", "Next.js"] },
    { name: "Harsh", rank: 2, score: "11,400", about: "SVNIT", avatar: "/assets/avatar-2.png", skills: ["Python", "AI"] },
    { name: "Vedant", rank: 3, score: "10,220", about: "MakeMyTrip", avatar: "/assets/avatar-3.png", skills: ["Backend", "Go"] },
    { name: "Rohan", rank: 4, score: "9,850", about: "IIT Bombay", avatar: "/assets/avatar-4.png" },
    { name: "Ananya", rank: 5, score: "9,200", about: "BITS Pilani", avatar: "/assets/avatar-5.png" },
    { name: "Vikram", rank: 6, score: "8,950", about: "Google", avatar: "/assets/avatar-1.png" },
    { name: "Priya", rank: 7, score: "8,400", about: "Microsoft", avatar: "/assets/avatar-2.png" },
    { name: "Rahul", rank: 8, score: "7,800", about: "Amazon", avatar: "/assets/avatar-3.png" },
    { name: "Sneha", rank: 9, score: "7,550", about: "Flipkart", avatar: "/assets/avatar-4.png" },
    { name: "Amit", rank: 10, score: "7,200", about: "Uber", avatar: "/assets/avatar-5.png" },
]

export default function LeaderboardPage() {
    const { user } = useUser()
    return (
        <div className="min-h-screen pb-12 relative isolate">
            {/* Background elements */}
            <div className="fixed inset-0 bg-[url('/assets/noise.png')] opacity-5 pointer-events-none -z-20"></div>
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none -z-10" />

            <div className="container max-w-4xl mx-auto px-4 pt-8 md:pt-12 space-y-12">
                <div className="text-center space-y-4">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-foreground to-foreground/50 bg-clip-text text-transparent">
                        Global Leaderboard
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        See where you stand among the top developers in the arena. Compete, solve challenges, and climb the ranks.
                    </p>
                </div>

                {/* Top 3 Podium */}
                <div className="mt-12">
                    <TopThree users={leaderboardData.slice(0, 3)} />
                </div>

                {/* Full List */}
                <div className="space-y-4 pb-12">
                    <h2 className="text-2xl font-bold px-2">All Rankings</h2>
                    <LeaderboardTable users={leaderboardData.slice(3)} />

                    {/* My Rank Card - Static at bottom */}
                    <div className="w-full">
                        <div className="bg-primary/10 backdrop-blur-xl border border-primary/20 rounded-2xl p-4 flex items-center gap-4 group hover:bg-primary/15 transition-all">
                            {/* Rank */}
                            <div className="flex flex-col items-center justify-center w-12 md:w-16">
                                <span className="text-sm font-medium text-primary/80 uppercase tracking-wider">Rank</span>
                                <span className="text-2xl md:text-3xl font-black text-primary">#42</span>
                            </div>

                            {/* Avatar */}
                            <div className="shrink-0 h-10 w-10 md:h-12 md:w-12 rounded-lg bg-muted border border-primary/20 overflow-hidden">
                                <img src={user?.imageUrl} alt="You" className="h-full w-full object-cover" />
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-lg text-foreground">You</h3>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/10">Top 5%</span>
                                </div>
                                <p className="text-xs text-muted-foreground truncate">Keep pushing! 150 pts to next rank.</p>
                            </div>

                            {/* Score */}
                            <div className="text-right">
                                <div className="text-xl font-black text-foreground">2,450</div>
                                <div className="text-[10px] text-muted-foreground">Points</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
