"use client"

import React, { useState, useEffect, useCallback } from 'react'
import { ProfileCard } from '@/components/dashboard/ProfileCard'
import { ContributionGraph } from '@/components/dashboard/ContributionGraph'
import { LeaderboardPreview } from '@/components/dashboard/LeaderboardPreview'
import { PrepKitBanner } from '@/components/dashboard/PrepKitBanner'
import { ChallengeCard } from '@/components/challenges/ChallengeCard'
import { useAuth } from "@clerk/nextjs"
import { toast } from "sonner"
import { Loader2, Sparkles } from "lucide-react"
import Link from "next/link"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface Challenge {
  id: string
  title: string
  description: string
  difficulty: "Easy" | "Medium" | "Hard"
  max_score: number
  tags: string[]
  tech_stack: string[]
  success_rate: number
  is_solved?: boolean
}

const HomePage = () => {
  const { getToken } = useAuth()
  const [recommendedChallenges, setRecommendedChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch starter pack challenges (only unsolved, limit to 3)
  const fetchRecommendedChallenges = useCallback(async () => {
    setLoading(true)
    try {
      const token = await getToken()
      if (!token) {
        setRecommendedChallenges([])
        setLoading(false)
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/v1/me/starter-pack`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()

      // Filter to only unsolved challenges and take first 3
      const unsolvedChallenges = (data.data || [])
        .filter((c: Challenge) => !c.is_solved)
        .slice(0, 3)

      setRecommendedChallenges(unsolvedChallenges)
    } catch (error) {
      console.error("Failed to fetch recommended challenges:", error)
      toast.error("Failed to load recommendations", {
        description: "Could not fetch your personalized challenges.",
      })
      setRecommendedChallenges([])
    } finally {
      setLoading(false)
    }
  }, [getToken])

  useEffect(() => {
    fetchRecommendedChallenges()
  }, [fetchRecommendedChallenges])

  return (
    <div className="relative isolate min-h-[calc(100vh-theme(spacing.20))]">
      {/* Background Gradients/Accents */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none -z-10" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full">

        {/* Top Left: Profile Card (3 cols) */}
        <div className="md:col-span-12 lg:col-span-3 xl:col-span-3 h-full min-h-[400px]">
          <ProfileCard />
        </div>

        {/* Top Right: Contribution Graph (9 cols) */}
        <div className="md:col-span-12 lg:col-span-9 xl:col-span-9 h-full min-h-[200px]">
          <ContributionGraph />
        </div>

        {/* Bottom Left: Challenges/Stats area (9 cols) */}
        <div className="md:col-span-12 lg:col-span-9 xl:col-span-9 space-y-6">

          {/* New Prep Kit Banner as 'Featured Challenge' */}
          <PrepKitBanner />

          {/* Recommended Challenges from Starter Pack */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold">Recommended for You</h3>
              </div>
              <Link
                href="/challenges?tab=starter-pack"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                View All →
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Loading recommendations...</span>
              </div>
            ) : recommendedChallenges.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommendedChallenges.map(challenge => (
                  <ChallengeCard
                    key={challenge.id}
                    id={challenge.id}
                    title={challenge.title}
                    difficulty={challenge.difficulty}
                    maxScore={challenge.max_score}
                    successRate={challenge.success_rate || 0}
                    tags={challenge.tags || challenge.tech_stack || []}
                    isSolved={challenge.is_solved}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-2xl border border-border shadow-sm">
                <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  Complete your onboarding to get personalized challenge recommendations!
                </p>
                <Link
                  href="/challenges"
                  className="text-primary hover:underline mt-2 inline-block"
                >
                  Browse all challenges →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Right: Leaderboard (3 cols) */}
        <div className="md:col-span-12 lg:col-span-3 xl:col-span-3 h-full">
          <LeaderboardPreview />
        </div>

      </div>
    </div>
  )
}

export default HomePage