"use client"

import { ChallengeDescription } from "@/components/challenges/ChallengeDescription"
import { ProjectStructure } from "@/components/challenges/ProjectStructure"
import { SubmissionPanel } from "@/components/challenges/SubmissionPanel"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function ChallengeDetailPage({ params }: { params: { challengeId: string } }) {
    return (
        <div className="min-h-screen pb-12 relative isolate">


            <div className="container mx-auto w-full space-y-8">
                {/* Back Button */}
                <Link href="/challenges">
                    <Button variant="ghost" className="pl-0 mb-5 hover:pl-2 transition-all gap-2 text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Challenges
                    </Button>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
                    {/* Left Column: Challenge Details (Scrollable usually, but we'll keep it standard) */}
                    <div className="lg:col-span-7 space-y-8">
                        <ChallengeDescription />
                    </div>

                    {/* Right Column: Structure & Submission */}
                    <div className="lg:col-span-5 flex flex-col gap-6 sticky top-24 h-fit">
                        {/* Folder Structure UI */}
                        <div className="min-h-[300px]">
                            <ProjectStructure />
                        </div>

                        {/* Submission Panel */}
                        <div className="min-h-[250px]">
                            <SubmissionPanel />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
