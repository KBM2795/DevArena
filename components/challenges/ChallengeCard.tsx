"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Layout, Server, Database, Cpu, Code2 } from "lucide-react"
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
}

export function ChallengeCard({
    id,
    title,
    difficulty,
    tags,
    isSolved = false,
    viewMode = "grid"
}: ChallengeCardProps) {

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
            <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 bg-[#1e1e1e] border-0 rounded-3xl p-4 hover:bg-[#252525] transition-all duration-300 group relative overflow-hidden text-left">
                {/* ID Watermark */}
                <div className="absolute -right-4 -bottom-4 text-[80px] sm:text-[120px] font-black text-white/[0.02] select-none pointer-events-none">
                    #{id}
                </div>

                {/* Icon Box */}
                <div className="h-16 w-16 rounded-2xl bg-white flex items-center justify-center shadow-sm shrink-0 relative z-10 hidden sm:flex">
                    {getIcon()}
                </div>
                {/* Mobile Icon Box (Optional, or just hide on mobile to save space, or show smaller. Let's keep it visible but maybe distinct row? classic list card behavior is icon left. sm:flex handles it. Mobile maybe top left?) */}
                {/* Actually, if flex-col, the Icon Box will be top left. I'll make it flex-row for header part on mobile? No, stacking is simpler for now. */}
                <div className="h-12 w-12 rounded-xl bg-white flex sm:hidden items-center justify-center shadow-sm shrink-0 relative z-10 mb-2">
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
                        <h3 className="text-lg font-bold text-white leading-tight truncate">
                            {title}
                        </h3>
                        <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[10px] font-normal text-white/70 border-white/20 bg-white/5 shrink-0 hidden sm:inline-flex">
                            {difficultyLabel[difficulty]}
                        </Badge>
                    </div>
                    {/* Mobile Badge */}
                    <div className="flex sm:hidden mb-2">
                        <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[10px] font-normal text-white/70 border-white/20 bg-white/5 shrink-0">
                            {difficultyLabel[difficulty]}
                        </Badge>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="rounded-full bg-[#2a2a2a] text-white/60 hover:bg-[#333] border-0 font-normal px-2 py-0.5 text-xs">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                </div>

                <Link href={`/challenges/${id}`} className="w-full sm:w-auto">
                    <Button className="shrink-0 bg-white text-black hover:bg-gray-200 rounded-xl font-bold h-10 px-6 text-sm w-full sm:w-auto">
                        {isSolved ? "Solve Again" : "Start"}
                    </Button>
                </Link>
            </Card>
        )
    }

    return (
        <Card className="flex flex-col h-full bg-[#1e1e1e] border-0 rounded-3xl p-6 hover:bg-[#252525] transition-all duration-300 group relative">
            {/* ID Watermark for Grid */}
            <div className="absolute top-4 right-6 text-md font-mono text-white/30">
                #{id}
            </div>

            <div className="flex justify-between items-start mb-6">
                <div className="h-14 w-14 rounded-2xl bg-white flex items-center justify-center shadow-sm">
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
                    <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[10px] font-medium text-white/70 border-white/20 bg-white/5">
                        {difficultyLabel[difficulty]}
                    </Badge>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover:text-primary transition-colors">
                    {title}
                </h3>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    {tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] text-white/50 bg-white/5 px-2 py-1 rounded-md">
                            {tag}
                        </span>
                    ))}
                    {tags.length > 3 && (
                        <span className="text-[10px] text-white/50 bg-white/5 px-2 py-1 rounded-md">+{tags.length - 3}</span>
                    )}
                </div>
            </div>

            <div className="mt-auto">
                <Link href={`/challenges/${id}`} className="block w-full">
                    <Button className="w-full bg-[#2a2a2a] hover:bg-white hover:text-black text-white border border-white/5 rounded-xl h-12 font-bold transition-all group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                        {isSolved ? "Solve Again" : "Start Challenge"}
                    </Button>
                </Link>
            </div>
        </Card>
    )
}
