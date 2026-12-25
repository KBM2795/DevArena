"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Layout, Server, Database, Cpu, Code2, Lightbulb, Wrench } from "lucide-react"
import Link from "next/link"

interface ChallengeCardProps {
    id: string
    title: string
    difficulty: "Easy" | "Medium" | "Hard"
    maxScore: number
    successRate: number
    tags: string[]
    isSolved?: boolean
    viewMode?: "grid" | "list"
    challengeType?: string
}

export function ChallengeCard({
    id,
    title,
    difficulty,
    tags,
    isSolved = false,
    viewMode = "grid",
    challengeType = "project"
}: ChallengeCardProps) {
    const isTopicOnly = challengeType === "topic"

    // Map difficulty to specific label styles if needed
    const difficultyLabel = {
        Easy: "Beginner",
        Medium: "Intermediate",
        Hard: "Advanced"
    }

    // Helper to determine icon based on tags/title
    const getIcon = () => {
        const lowerTags = tags.map(t => t.toLowerCase())
        if (lowerTags.includes('react') || lowerTags.includes('frontend')) return <Layout className="h-6 w-6 text-points" />
        if (lowerTags.includes('node.js') || lowerTags.includes('backend')) return <Server className="h-6 w-6 text-info" />
        if (lowerTags.includes('database') || lowerTags.includes('sql')) return <Database className="h-6 w-6 text-grape" />
        if (lowerTags.includes('python') || lowerTags.includes('ai')) return <Cpu className="h-6 w-6 text-success" />
        return <Code2 className="h-6 w-6 text-info" />
    }

    if (viewMode === "list") {
        return (
            <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 bg-card rounded-2xl p-4 transition-all duration-300 group relative overflow-hidden text-left shadow-line hover:shadow-line-strong">
                {/* ID Watermark */}
                <div className="absolute -right-4 -bottom-4 text-[80px] sm:text-[120px] font-bold text-foreground/[0.03] select-none pointer-events-none">
                    #{id}
                </div>

                {/* Icon Box */}
                <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center shrink-0 relative z-10 hidden sm:flex">
                    {getIcon()}
                </div>
                {/* Mobile Icon Box */}
                <div className="h-12 w-12 rounded-xl bg-muted flex sm:hidden items-center justify-center shrink-0 relative z-10 mb-2">
                    {getIcon()}
                </div>


                <div className="flex-1 min-w-0 relative z-10 w-full">
                    <div className="flex items-center gap-3 mb-1">
                        {isSolved && (
                            <div className="bg-success/20 p-1 rounded-full shrink-0">
                                <CheckCircle2 className="h-4 w-4 text-success" />
                            </div>
                        )}
                        <span className="text-md font-mono text-muted-foreground mr-1">#{id}</span>
                        <h3 className="font-display text-lg font-semibold text-foreground leading-tight truncate">
                            {title}
                        </h3>
                        <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[11px] font-normal text-muted-foreground border-border bg-secondary shrink-0 hidden sm:inline-flex">
                            {difficultyLabel[difficulty]}
                        </Badge>
                    </div>
                    {/* Mobile Badge */}
                    <div className="flex sm:hidden mb-2">
                        <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[11px] font-normal text-muted-foreground border-border bg-secondary shrink-0">
                            {difficultyLabel[difficulty]}
                        </Badge>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="rounded-full bg-secondary text-muted-foreground hover:bg-secondary/80 border border-border/50 font-normal px-2 py-0.5 text-xs">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                </div>

                <Link href={`/challenges/${id}`} className="w-full sm:w-auto">
                    <Button className="shrink-0 h-10 px-6 text-sm w-full sm:w-auto">
                        {isSolved ? "Solve Again" : isTopicOnly ? "Explore" : "Start"}
                    </Button>
                </Link>
            </Card>
        )
    }

    return (
        <Card className="flex flex-col h-full bg-card rounded-2xl p-6 transition-all duration-300 group relative shadow-line hover:shadow-line-strong">
            {/* ID Watermark for Grid */}
            <div className="absolute top-4 right-6 text-md font-mono text-foreground/30">
                #{id}
            </div>

            <div className="flex justify-between items-start mb-6">
                <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
                    {getIcon()}
                </div>
                {isSolved && (
                    <div className="bg-success/20 p-1 mt-5 rounded-full">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                    </div>
                )}
            </div>

            <div className="mb-6 flex-1">
                <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground border-border bg-secondary">
                        {difficultyLabel[difficulty]}
                    </Badge>
                    {isTopicOnly ? (
                        <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-points border-points/30 bg-points/10 gap-1">
                            <Lightbulb className="h-2.5 w-2.5" />
                            Topic
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-info border-info/30 bg-info/10 gap-1">
                            <Wrench className="h-2.5 w-2.5" />
                            Project
                        </Badge>
                    )}
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2 leading-tight group-hover:text-primary transition-colors">
                    {title}
                </h3>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    {tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                            {tag}
                        </span>
                    ))}
                    {tags.length > 3 && (
                        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">+{tags.length - 3}</span>
                    )}
                </div>
            </div>

            <div className="mt-auto">
                <Link href={`/challenges/${id}`} className="block w-full">
                    <Button className="w-full h-12 bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                        {isSolved ? "Solve Again" : isTopicOnly ? "Explore Topic" : "Start Challenge"}
                    </Button>
                </Link>
            </div>
        </Card>
    )
}
