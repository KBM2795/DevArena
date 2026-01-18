"use client"

import React from 'react'
import Image from "next/image"
import { ProfileCard } from '@/components/dashboard/ProfileCard'
import { ContributionGraph } from '@/components/dashboard/ContributionGraph'
import { LeaderboardPreview } from '@/components/dashboard/LeaderboardPreview'
import { PrepKitBanner } from '@/components/dashboard/PrepKitBanner'
import { ChallengeCard } from '@/components/challenges/ChallengeCard'
import { useEffect } from 'react'
import { useAuth } from "@clerk/nextjs"


const page = () => {
  
const { getToken } = useAuth()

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

          {/* Continue Practice Row */}
          {/* Recommended Challenges */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Recommended for You</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ChallengeCard
                id="1"
                title="React Context API"
                difficulty="Medium"
                maxScore={30}
                successRate={85}
                tags={["React", "State"]}
              />
              <ChallengeCard
                id="2"
                title="React Context API"
                difficulty="Medium"
                maxScore={30}
                successRate={85}
                tags={["React", "State"]}
              />
              <ChallengeCard
                id="3"
                title="Node.js Streams"
                difficulty="Hard"
                maxScore={50}
                successRate={45}
                tags={["Node.js", "Backend"]}
              />
            </div>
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

export default page