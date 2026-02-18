"use client"

import { ChallengeCard } from "./ChallengeCard"

interface Challenge {
    id: string
    title: string
    difficulty: "Easy" | "Medium" | "Hard"
    maxScore: number
    successRate: number
    tags: string[]
    isSolved?: boolean
}

interface CategorySectionProps {
    title: string
    challenges: Challenge[]
}

export function CategorySection({ title, challenges }: CategorySectionProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                    {title}
                </h2>
                <div className="h-px flex-1 bg-border/50 ml-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {challenges.map(challenge => (
                    <ChallengeCard key={challenge.id} {...challenge} />
                ))}
            </div>
        </div>
    )
}
