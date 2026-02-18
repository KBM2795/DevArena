"use client"

import { useEffect, useState, use } from "react"
import { ChallengeDescription } from "@/components/challenges/ChallengeDescription"
import { ProjectStructure } from "@/components/challenges/ProjectStructure"
import { SubmissionPanel } from "@/components/challenges/SubmissionPanel"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export interface Challenge {
    id: string
    title: string
    description: string
    description_md: string
    difficulty: "Easy" | "Medium" | "Hard"
    type: string
    max_score: number
    repo_template_url: string
    requirements: string[]
    tech_stack: string[]
    estimated_hours: number
    rubric?: Record<string, number>
    success_rate: number
    submission_count: number
    tags: string[]
    is_solved?: boolean
}

export interface FileNode {
    name: string
    type: "file" | "folder"
    editable?: boolean
    isOpen?: boolean
    children?: FileNode[]
}

export interface ChallengeTemplate {
    id: string
    challenge_id: string
    repo_template_url: string
    entry_file: string
    allowed_edit_paths: string[]
    readonly_paths: string[]
    forbidden_packages: string[]
    template_tree: FileNode[]
}

export default function ChallengeDetailPage({ params }: { params: Promise<{ challengeId: string }> }) {
    const resolvedParams = use(params)
    const [challenge, setChallenge] = useState<Challenge | null>(null)
    const [template, setTemplate] = useState<ChallengeTemplate | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function fetchChallenge() {
            try {
                const response = await fetch(`${API_BASE_URL}/api/v1/challenges/${resolvedParams.challengeId}`)
                if (!response.ok) {
                    if (response.status === 404) {
                        setError("not_found")
                        return
                    }
                    throw new Error(`HTTP ${response.status}`)
                }
                const data = await response.json()
                // Handle both old format (direct challenge) and new format ({ challenge, template })
                if (data.challenge) {
                    setChallenge(data.challenge)
                    setTemplate(data.template || null)
                } else {
                    // Old API format - challenge returned directly
                    setChallenge(data)
                    setTemplate(null)
                }
            } catch (err) {
                console.error("Failed to fetch challenge:", err)
                setError("Failed to load challenge")
            } finally {
                setLoading(false)
            }
        }

        fetchChallenge()
    }, [resolvedParams.challengeId])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (error === "not_found" || !challenge) {
        notFound()
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <p className="text-muted-foreground">{error}</p>
                <Link href="/challenges">
                    <Button variant="outline">Back to Challenges</Button>
                </Link>
            </div>
        )
    }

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
                    {/* Left Column: Challenge Details */}
                    <div className="lg:col-span-7 space-y-8">
                        <ChallengeDescription challenge={challenge} />
                    </div>

                    {/* Right Column: Structure & Submission */}
                    <div className="lg:col-span-5 flex flex-col gap-6 sticky top-24 h-fit">
                        {/* Folder Structure UI */}
                        <div className="min-h-[300px]">
                            <ProjectStructure
                                template={template}
                                templateUrl={template?.repo_template_url || challenge.repo_template_url}
                            />
                        </div>

                        {/* Submission Panel */}
                        <div className="min-h-[250px]">
                            <SubmissionPanel
                                challengeId={challenge.id}
                                maxScore={challenge.max_score}
                                isSolved={challenge.is_solved}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
