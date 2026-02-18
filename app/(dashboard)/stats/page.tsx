"use client"

import { useEffect, useState } from "react"
import { ProfileCard } from "@/components/dashboard/ProfileCard"
import { ContributionGraph } from "@/components/dashboard/ContributionGraph"
import { ChallengeCard } from "@/components/challenges/ChallengeCard"
import { Card, CardContent } from "@/components/ui/card"
import { Activity, Zap, CheckCircle2, Trophy, Code, Loader2 } from "lucide-react"
import { useAuth } from "@clerk/nextjs"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface UserStats {
    current_streak: number
    longest_streak: number
    total_score: number
    rank: number
    challenges_completed: number
    total_submissions: number
    acceptance_rate: number
}

interface RecentSubmission {
    id: string
    challenge_id: string
    title: string
    difficulty: "Easy" | "Medium" | "Hard"
    final_score: number
    max_score: number
    evaluation_status: string
    tech_stack: string[]
    submitted_at: string
}

interface TechFocus {
    name: string
    count: number
    percentage: number
}

// Color palette for tech bars
const techColors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-orange-500",
    "bg-cyan-500",
]

export default function StatsPage() {
    const { getToken } = useAuth()
    const [stats, setStats] = useState<UserStats | null>(null)
    const [submissions, setSubmissions] = useState<RecentSubmission[]>([])
    const [techFocus, setTechFocus] = useState<TechFocus[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                const token = await getToken()
                if (!token) return

                // Fetch all data in parallel
                const [statsRes, subsRes, techRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/v1/me/stats`, {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    fetch(`${API_BASE_URL}/api/v1/me/submissions?limit=5`, {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    fetch(`${API_BASE_URL}/api/v1/me/tech-focus`, {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                ])

                if (statsRes.ok) {
                    const statsData = await statsRes.json()
                    setStats(statsData)
                }

                if (subsRes.ok) {
                    const subsData = await subsRes.json()
                    setSubmissions(subsData.data || [])
                }

                if (techRes.ok) {
                    const techData = await techRes.json()
                    setTechFocus(techData.data || [])
                }
            } catch (error) {
                console.error("Failed to fetch stats:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [getToken])

    return (
        <div className="min-h-screen pb-12 relative isolate">
            <div className="container mx-auto px-4 pt-8 md:pt-12 space-y-8">

                {/* Header */}
                <div className="space-y-2">
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                        Your Statistics
                    </h1>
                    <p className="text-muted-foreground">
                        Track your progress, analyze your performance, and improve your skills.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Profile Card */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-8">
                            <ProfileCard className="h-auto" />
                        </div>
                    </div>

                    {/* Right Column: Detailed Stats */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* Key Metrics Grid */}
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <StatCard
                                    icon={<Zap className="h-5 w-5 text-yellow-500" />}
                                    label="Current Streak"
                                    value={`${stats?.current_streak || 0} Days`}
                                    subtext={stats?.current_streak === stats?.longest_streak ? "Personal best!" : `Best: ${stats?.longest_streak || 0}`}
                                />
                                <StatCard
                                    icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
                                    label="Challenges Solved"
                                    value={`${stats?.challenges_completed || 0}`}
                                    subtext={`${stats?.total_submissions || 0} submissions`}
                                />
                                <StatCard
                                    icon={<Activity className="h-5 w-5 text-blue-500" />}
                                    label="Acceptance Rate"
                                    value={`${Math.round(stats?.acceptance_rate || 0)}%`}
                                    subtext="Reviewed submissions"
                                />
                                <StatCard
                                    icon={<Trophy className="h-5 w-5 text-purple-500" />}
                                    label="Total Score"
                                    value={`${stats?.total_score || 0}`}
                                    subtext={stats?.rank ? `Rank #${stats.rank}` : "Unranked"}
                                />
                            </div>
                        )}

                        {/* Contribution Graph */}
                        <div className="h-fit">
                            <ContributionGraph />
                        </div>

                        {/* Technology Focus */}
                        <Card className="bg-card/30 backdrop-blur-sm border-border/50">
                            <CardContent className="p-6 space-y-6">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <Code className="h-5 w-5 text-primary" />
                                    Technology Focus
                                </h3>

                                {techFocus.length > 0 ? (
                                    <div className="space-y-4">
                                        {techFocus.map((tech, index) => (
                                            <SkillBar
                                                key={tech.name}
                                                label={tech.name}
                                                percentage={tech.percentage}
                                                count={tech.count}
                                                color={techColors[index % techColors.length]}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Complete challenges to see your technology breakdown
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Solved Challenges */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">Recent Submissions</h2>
                                <div className="h-px flex-1 bg-border/50 ml-4" />
                            </div>

                            {submissions.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4">
                                    {submissions.map((sub) => (
                                        <ChallengeCard
                                            key={sub.id}
                                            id={sub.challenge_id}
                                            title={sub.title}
                                            difficulty={sub.difficulty}
                                            maxScore={sub.max_score}
                                            successRate={Math.round((sub.final_score / sub.max_score) * 100)}
                                            tags={sub.tech_stack || []}
                                            isSolved={sub.evaluation_status === "completed" && sub.final_score >= sub.max_score * 0.7}
                                            viewMode="list"
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    No submissions yet. Start solving challenges!
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string, subtext: string }) {
    return (
        <Card className="bg-card/40 backdrop-blur-sm border-border/50 hover:bg-card/60 transition-colors">
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                    <span className="p-2 bg-background/50 rounded-lg">{icon}</span>
                </div>
                <div>
                    <div className="text-2xl font-bold">{value}</div>
                    <div className="text-xs font-medium text-muted-foreground">{label}</div>
                    <div className="text-[10px] text-primary/80 mt-1">{subtext}</div>
                </div>
            </CardContent>
        </Card>
    )
}

function SkillBar({ label, percentage, count, color }: { label: string, percentage: number, count: number, color: string }) {
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground">{count} challenges</span>
            </div>
            <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                <div
                    className={`h-full ${color} rounded-full transition-all duration-1000`}
                    style={{ width: `${Math.max(percentage, 5)}%` }}
                />
            </div>
        </div>
    )
}
