"use client"

import { useState, useMemo } from "react"
import { ChallengeFilters } from "@/components/challenges/ChallengeFilters"
import { ChallengeCard } from "@/components/challenges/ChallengeCard"
import { Trophy, Zap, Code2, Brain } from "lucide-react"

// Consolidated Mock Data
interface Challenge {
    id: string
    title: string
    difficulty: "Easy" | "Medium" | "Hard"
    maxScore: number
    successRate: number
    tags: string[]
    type: string
    isSolved?: boolean
}

const allChallenges: Challenge[] = [
    { id: "1", title: "CSS Flexbox Froggy", difficulty: "Easy", maxScore: 10, successRate: 98, tags: ["CSS", "Layout"], type: "frontend", isSolved: true },
    { id: "2", title: "React Counter", difficulty: "Easy", maxScore: 15, successRate: 92, tags: ["React", "Hooks"], type: "react" },
    { id: "3", title: "Infinite Scroll", difficulty: "Medium", maxScore: 30, successRate: 75, tags: ["React", "DOM"], type: "react" },
    { id: "4", title: "Custom Dropdown", difficulty: "Medium", maxScore: 25, successRate: 81, tags: ["HTML", "Accessibility"], type: "frontend" },
    { id: "5", title: "Node.js File Upload", difficulty: "Medium", maxScore: 40, successRate: 68, tags: ["Node.js", "Express"], type: "nodejs" },
    { id: "6", title: "API Rate Limiter", difficulty: "Hard", maxScore: 80, successRate: 42, tags: ["System Design", "Algorithms"], type: "backend" },
    { id: "7", title: "SQL Complex Join", difficulty: "Medium", maxScore: 35, successRate: 71, tags: ["SQL", "Databases"], type: "backend" },
    { id: "8", title: "Sentiment Analysis", difficulty: "Easy", maxScore: 20, successRate: 88, tags: ["NLP", "Python"], type: "ai" },
    { id: "9", title: "Image Classification", difficulty: "Hard", maxScore: 100, successRate: 35, tags: ["TensorFlow", "CV"], type: "ai" },
    { id: "10", title: "Debug Login Flow", difficulty: "Medium", maxScore: 45, successRate: 60, tags: ["Debug", "Auth"], type: "debug" },
    { id: "11", title: "Go Concurrency", difficulty: "Hard", maxScore: 90, successRate: 45, tags: ["Golang", "Goroutines"], type: "golang" },
]

export default function ChallengesPage() {
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedType, setSelectedType] = useState("all")
    const [selectedDifficulty, setSelectedDifficulty] = useState("all")
    const [selectedStatus, setSelectedStatus] = useState("all")
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

    const filteredChallenges = useMemo(() => {
        return allChallenges.filter(challenge => {
            // Filter by Search
            const matchesSearch = challenge.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                challenge.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

            // Filter by Type
            const matchesType = selectedType === "all" ||
                (selectedType === "react" && challenge.type === "react") ||
                (selectedType === "nodejs" && challenge.type === "nodejs") ||
                (selectedType === "golang" && challenge.type === "golang") ||
                (selectedType === "ai" && challenge.type === "ai") ||
                (selectedType === "debug" && challenge.type === "debug") ||
                // Fallback for general categories mapping if needed, simplified for now
                (challenge.type === selectedType)

            // Filter by Difficulty
            const matchesDifficulty = selectedDifficulty === "all" || challenge.difficulty.toLowerCase() === selectedDifficulty

            // Filter by Status
            const matchesStatus = selectedStatus === "all" ||
                (selectedStatus === "solved" && challenge.isSolved) ||
                (selectedStatus === "unsolved" && !challenge.isSolved)

            return matchesSearch && matchesType && matchesDifficulty && matchesStatus
        })
    }, [searchQuery, selectedType, selectedDifficulty, selectedStatus])

    return (
        <div className="container max-w-screen-2xl mx-auto px-4 md:px-8 py-8 space-y-8 min-h-screen">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                        Arena Challenges
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Master your craft. Compete, learn, and grow.
                    </p>
                </div>

                {/* Quick Stats optional */}
                <div className="flex gap-4 text-sm text-muted-foreground hidden md:flex">
                    <div className="flex items-center gap-1"><Trophy className="h-4 w-4" /> <span>Rank #42</span></div>
                    <div className="flex items-center gap-1"><Zap className="h-4 w-4" /> <span>12 Day Streak</span></div>
                </div>
            </div>

            {/* Filters */}
            <ChallengeFilters
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                selectedDifficulty={selectedDifficulty}
                setSelectedDifficulty={setSelectedDifficulty}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
                viewMode={viewMode}
                setViewMode={setViewMode}
            />

            {/* Content Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <p>Showing {filteredChallenges.length} challenges</p>
                    {/* Sort or other options could go here */}
                </div>

                {filteredChallenges.length > 0 ? (
                    <div className={viewMode === "grid"
                        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                        : "flex flex-col gap-4"
                    }>
                        {filteredChallenges.map(challenge => (
                            <ChallengeCard
                                key={challenge.id}
                                // @ts-ignore - slight type mismatch on 'difficulty' string case is fine for now
                                {...challenge}
                                viewMode={viewMode}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center border rounded-3xl bg-card/10 border-dashed border-border/50">
                        <div className="bg-muted/50 p-4 rounded-full mb-4">
                            <Brain className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold">No challenges found</h3>
                        <p className="text-muted-foreground max-w-sm mt-2">
                            Try adjusting your filters or search query to find what you're looking for.
                        </p>
                    </div>
                )}
            </div>

        </div>
    )
}
