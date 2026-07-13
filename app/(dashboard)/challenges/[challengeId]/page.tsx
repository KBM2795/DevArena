"use client"

import { useEffect, useState, use } from "react"
import { ChallengeDescription } from "@/components/challenges/ChallengeDescription"
import { ProjectStructure } from "@/components/challenges/ProjectStructure"
import { SubmissionPanel } from "@/components/challenges/SubmissionPanel"
import { ShowcaseGrid } from "@/components/showcase/ShowcaseGrid"
import { ChatSection } from "@/components/showcase/ChatSection"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Loader2, BookOpen, Users, MessageSquare } from "lucide-react"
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
                if (data.challenge) {
                    setChallenge(data.challenge)
                    setTemplate(data.template || null)
                } else {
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

    const hasTemplate = !!(template?.repo_template_url || challenge.repo_template_url)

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
                    {/* Left Column: Tabbed Content — expands to full width when no template */}
                    <div className={`${hasTemplate ? "lg:col-span-7" : "lg:col-span-8"} space-y-6`}>
                        <Tabs defaultValue="overview" className="w-full">
                            <TabsList className="grid w-full grid-cols-3 bg-muted/40 p-1.5 rounded-2xl border border-border/30">
                                <TabsTrigger value="overview" className="rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold">
                                    <BookOpen className="h-4 w-4" />
                                    Overview
                                </TabsTrigger>
                                <TabsTrigger value="showcase" className="rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold">
                                    <Users className="h-4 w-4" />
                                    Showcase ({challenge.submission_count || 0})
                                </TabsTrigger>
                                <TabsTrigger value="chat" className="rounded-xl flex items-center gap-2 text-xs sm:text-sm font-semibold">
                                    <MessageSquare className="h-4 w-4" />
                                    Chat/Discussion
                                </TabsTrigger>
                            </TabsList>

                            {/* Tab 1: Overview Description */}
                            <TabsContent value="overview" className="mt-6 space-y-8 outline-none">
                                <ChallengeDescription challenge={challenge} />
                            </TabsContent>

                            {/* Tab 2: Submissions Showcase Grid */}
                            <TabsContent value="showcase" className="mt-6 outline-none">
                                <ShowcaseGrid challengeId={challenge.id} />
                            </TabsContent>

                            {/* Tab 3: Challenge General Chat */}
                            <TabsContent value="chat" className="mt-6 outline-none">
                                <ChatSection
                                    challengeId={challenge.id}
                                    title="Challenge Discussion"
                                    description={`Ask questions, share tips, and chat about ${challenge.title}.`}
                                />
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Right Column: Structure & Submission */}
                    <div className={`${hasTemplate ? "lg:col-span-5" : "lg:col-span-4"} flex flex-col gap-6 sticky top-24 h-fit`}>
                        {/* Folder Structure UI — only shown when a template repo exists */}
                        {hasTemplate && (
                            <div className="min-h-[300px]">
                                <ProjectStructure
                                    template={template}
                                    templateUrl={template?.repo_template_url || challenge.repo_template_url}
                                />
                            </div>
                        )}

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
