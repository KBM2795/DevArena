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
        if (lowerTags.includes('react') || lowerTags.includes('frontend')) return <Layout className="h-6 w-6 text-orange-500" />
        if (lowerTags.includes('node.js') || lowerTags.includes('backend')) return <Server className="h-6 w-6 text-blue-500" />
        if (lowerTags.includes('database') || lowerTags.includes('sql')) return <Database className="h-6 w-6 text-indigo-500" />
        if (lowerTags.includes('python') || lowerTags.includes('ai')) return <Cpu className="h-6 w-6 text-yellow-500" />
        return <Code2 className="h-6 w-6 text-green-500" />
    }

    if (viewMode === "list") {
        return (
            <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 bg-card border border-border rounded-3xl p-4 hover:border-primary/40 hover:bg-card/90 transition-all duration-300 group relative overflow-hidden text-left shadow-sm">
                {/* ID Watermark */}
                <div className="absolute -right-4 -bottom-4 text-[80px] sm:text-[120px] font-black text-foreground/[0.03] select-none pointer-events-none">
                    #{id}
                </div>

                {/* Icon Box */}
                <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center shadow-sm shrink-0 relative z-10 hidden sm:flex border border-border">
                    {getIcon()}
                </div>
                {/* Mobile Icon Box */}
                <div className="h-12 w-12 rounded-xl bg-secondary flex sm:hidden items-center justify-center shadow-sm shrink-0 relative z-10 mb-2 border border-border">
                    {getIcon()}
                </div>


                <div className="flex-1 min-w-0 relative z-10 w-full">
                    <div className="flex items-center gap-3 mb-1">
                        {isSolved && (
                            <div className="bg-green-500/20 p-1 rounded-full shrink-0">
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                            </div>
                        )}
                        <span className="text-md font-mono text-muted-foreground mr-1">#{id}</span>
                        <h3 className="text-lg font-bold text-foreground leading-tight truncate">
                            {title}
                        </h3>
                        <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[10px] font-normal text-muted-foreground border-border bg-secondary shrink-0 hidden sm:inline-flex">
                            {difficultyLabel[difficulty]}
                        </Badge>
                    </div>
                    {/* Mobile Badge */}
                    <div className="flex sm:hidden mb-2">
                        <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[10px] font-normal text-muted-foreground border-border bg-secondary shrink-0">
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
                    <Button className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-10 px-6 text-sm w-full sm:w-auto">
                        {isSolved ? "Solve Again" : isTopicOnly ? "Explore" : "Start"}
                    </Button>
                </Link>
            </Card>
        )
    }

    return (
        <Card className="flex flex-col h-full bg-card border border-border rounded-3xl p-6 hover:border-primary/40 hover:bg-card/90 transition-all duration-300 group relative shadow-sm">
            {/* ID Watermark for Grid */}
            <div className="absolute top-4 right-6 text-md font-mono text-foreground/30">
                #{id}
            </div>

            <div className="flex justify-between items-start mb-6">
                <div className="h-14 w-14 rounded-2xl bg-secondary flex items-center justify-center shadow-sm border border-border">
                    {getIcon()}
                </div>
                {isSolved && (
                    <div className="bg-green-500/20 p-1 mt-5 rounded-full">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                    </div>
                )}
            </div>

            <div className="mb-6 flex-1">
                <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground border-border bg-secondary">
                        {difficultyLabel[difficulty]}
                    </Badge>
                    {isTopicOnly ? (
                        <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10 gap-1">
                            <Lightbulb className="h-2.5 w-2.5" />
                            Topic
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/10 gap-1">
                            <Wrench className="h-2.5 w-2.5" />
                            Project
                        </Badge>
                    )}
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2 leading-tight group-hover:text-primary transition-colors">
                    {title}
                </h3>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    {tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] text-muted-foreground bg-secondary border border-border/40 px-2 py-1 rounded-md">
                            {tag}
                        </span>
                    ))}
                    {tags.length > 3 && (
                        <span className="text-[10px] text-muted-foreground bg-secondary border border-border/40 px-2 py-1 rounded-md">+{tags.length - 3}</span>
                    )}
                </div>
            </div>

            <div className="mt-auto">
                <Link href={`/challenges/${id}`} className="block w-full">
                    <Button className="w-full bg-secondary hover:bg-primary hover:text-primary-foreground text-foreground border border-border rounded-xl h-12 font-bold transition-all group-hover:shadow-lg">
                        {isSolved ? "Solve Again" : isTopicOnly ? "Explore Topic" : "Start Challenge"}
                    </Button>
                </Link>
            </div>
        </Card>
    )
}
