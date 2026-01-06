"use client"

import { ProfileCard } from "@/components/dashboard/ProfileCard"
import { ContributionGraph } from "@/components/dashboard/ContributionGraph"
import { ChallengeCard } from "@/components/challenges/ChallengeCard"
import { Card, CardContent } from "@/components/ui/card"
import { Activity, Zap, CheckCircle2, Clock, Code } from "lucide-react"

export default function StatsPage() {
    return (
        <div className="min-h-screen pb-12 relative isolate">
            {/* Background elements */}
            <div className="container  mx-auto px-4 pt-8 md:pt-12 space-y-8">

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
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <StatCard
                                icon={<Zap className="h-5 w-5 text-yellow-500" />}
                                label="Current Streak"
                                value="12 Days"
                                subtext="Keep it up!"
                            />
                            <StatCard
                                icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
                                label="Problems Solved"
                                value="142"
                                subtext="Top 5%"
                            />
                            <StatCard
                                icon={<Activity className="h-5 w-5 text-blue-500" />}
                                label="Acceptance Rate"
                                value="68%"
                                subtext="+2% this week"
                            />
                            <StatCard
                                icon={<Clock className="h-5 w-5 text-purple-500" />}
                                label="Hours Code"
                                value="320h"
                                subtext="Total Time"
                            />
                        </div>

                        {/* Contribution Graph */}
                        <div className="h-fit">
                            <ContributionGraph />
                        </div>

                        {/* Language/Skill Distribution Mock */}
                        <Card className="bg-card/30 backdrop-blur-sm border-white/5">
                            <CardContent className="p-6 space-y-6">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <Code className="h-5 w-5 text-primary" />
                                    Language Proficiency
                                </h3>

                                <div className="space-y-4">
                                    <SkillBar language="TypeScript" percentage={85} color="bg-blue-500" />
                                    <SkillBar language="Python" percentage={65} color="bg-yellow-500" />
                                    <SkillBar language="Go" percentage={40} color="bg-cyan-500" />
                                    <SkillBar language="SQL" percentage={30} color="bg-orange-500" />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recent Solved Challenges */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">Recent Completions</h2>
                                <div className="h-px flex-1 bg-border/50 ml-4" />
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                                <ChallengeCard
                                    id="23"
                                    title="Implement a Binary Search Tree"
                                    difficulty="Medium"
                                    maxScore={50}
                                    successRate={85}
                                    tags={["Algorithms", "Data Structures", "TypeScript"]}
                                    isSolved={true}
                                    viewMode="list"
                                />
                                <ChallengeCard
                                    id="12"
                                    title="Build a Custom Hook for Fetching Data"
                                    difficulty="Easy"
                                    maxScore={20}
                                    successRate={92}
                                    tags={["React", "Hooks"]}
                                    isSolved={true}
                                    viewMode="list"
                                />
                                <ChallengeCard
                                    id="45"
                                    title="Design a URL Shortener System"
                                    difficulty="Hard"
                                    maxScore={100}
                                    successRate={40}
                                    tags={["System Design", "Backend", "Scaling"]}
                                    isSolved={true}
                                    viewMode="list"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string, subtext: string }) {
    return (
        <Card className="bg-card/40 backdrop-blur-sm border-white/5 hover:bg-card/60 transition-colors">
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

function SkillBar({ language, percentage, color }: { language: string, percentage: number, color: string }) {
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-sm">
                <span className="font-medium">{language}</span>
                <span className="text-muted-foreground">{percentage}%</span>
            </div>
            <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                <div
                    className={`h-full ${color} rounded-full transition-all duration-1000`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    )
}
