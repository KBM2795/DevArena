"use client"

import { useEffect, useState, use } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, CheckCircle2, AlertTriangle, Github, Calendar, Loader2, ExternalLink, Lightbulb, BarChart3 } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { useAuth } from "@clerk/nextjs"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface ReviewCategory {
    name: string
    score: number
    notes: string
}

interface FullReview {
    submission_id: string
    challenge_id: string
    repo_url: string
    submitted_at: string
    challenge_title: string
    max_score: number
    tech_stack: string[]
    overall_score: number
    categories: ReviewCategory[]
    feedback: string
    suggestions: string[]
    reviewed_at: string
}

export default function ReviewPage({ params }: { params: Promise<{ challengeId: string }> }) {
    const resolvedParams = use(params)
    const { getToken } = useAuth()
    const [review, setReview] = useState<FullReview | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function fetchReview() {
            try {
                const token = await getToken()
                if (!token) {
                    setError("Please sign in to view your review")
                    return
                }

                const response = await fetch(
                    `${API_BASE_URL}/api/v1/me/reviews/${resolvedParams.challengeId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                )

                if (!response.ok) {
                    if (response.status === 404) {
                        setError("not_found")
                        return
                    }
                    throw new Error(`HTTP ${response.status}`)
                }

                const data = await response.json()
                setReview(data)
            } catch (err) {
                console.error("Failed to fetch review:", err)
                setError("Failed to load review")
            } finally {
                setLoading(false)
            }
        }

        fetchReview()
    }, [resolvedParams.challengeId, getToken])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (error === "not_found") {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <h2 className="text-xl font-bold">No Submission Found</h2>
                <p className="text-muted-foreground">You haven't submitted a solution for this challenge yet.</p>
                <Link href={`/challenges/${resolvedParams.challengeId}`}>
                    <Button>Go to Challenge</Button>
                </Link>
            </div>
        )
    }

    if (error || !review) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <p className="text-muted-foreground">{error || "Something went wrong"}</p>
                <Link href="/challenges">
                    <Button variant="outline">Back to Challenges</Button>
                </Link>
            </div>
        )
    }

    const scorePercent = Math.round((review.overall_score / review.max_score) * 100)
    const grade = scorePercent >= 90 ? "A" : scorePercent >= 80 ? "B" : scorePercent >= 70 ? "C" : scorePercent >= 60 ? "D" : "F"
    const gradeColor = scorePercent >= 70 ? "border-green-500 text-green-400 bg-green-500/10" : "border-yellow-500 text-yellow-400 bg-yellow-500/10"

    return (
        <div className="min-h-screen pb-12 relative isolate">
            <div className="container max-w-4xl mx-auto px-4 pt-8 md:pt-12 space-y-8">
                {/* Back Button */}
                <Link href={`/challenges/${review.challenge_id}`}>
                    <Button variant="ghost" className="pl-0 hover:pl-2 transition-all gap-2 text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Challenge
                    </Button>
                </Link>

                {/* Header */}
                <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                                AI Review Report
                            </h1>
                            <p className="text-muted-foreground mt-2">
                                {review.challenge_title}
                            </p>
                        </div>
                        <div className={`h-20 w-20 rounded-full border-4 flex items-center justify-center ${gradeColor} shrink-0`}>
                            <span className="text-3xl font-black">{grade}</span>
                        </div>
                    </div>

                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-2">
                        {review.tech_stack?.map((tech) => (
                            <Badge key={tech} variant="secondary" className="rounded-full">
                                {tech}
                            </Badge>
                        ))}
                    </div>
                </div>

                {/* Score Card */}
                <Card className="bg-card/50 border-border/50">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <div className="text-5xl font-black text-foreground">
                                    {review.overall_score}
                                    <span className="text-2xl text-muted-foreground font-medium">/{review.max_score}</span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">Overall Score</p>
                            </div>
                            <div className="text-right text-sm text-muted-foreground space-y-1">
                                <div className="flex items-center gap-2 justify-end">
                                    <Calendar className="h-4 w-4" />
                                    Reviewed: {review.reviewed_at}
                                </div>
                                <a
                                    href={review.repo_url}
                                    target="_blank"
                                    className="flex items-center gap-2 justify-end hover:text-foreground transition-colors"
                                >
                                    <Github className="h-4 w-4" />
                                    View Repository
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>
                        </div>
                        <Progress value={scorePercent} className="h-3" />
                    </CardContent>
                </Card>

                {/* Category Breakdown */}
                {review.categories && review.categories.length > 0 && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="h-5 w-5 text-primary" />
                                Category Breakdown
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {review.categories.map((cat, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">{cat.name}</span>
                                        <span className={`font-bold ${cat.score >= 70 ? 'text-green-500' : cat.score >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                                            {cat.score}/100
                                        </span>
                                    </div>
                                    <Progress value={cat.score} className="h-2" />
                                    {cat.notes && (
                                        <p className="text-sm text-muted-foreground">{cat.notes}</p>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {/* Feedback */}
                {review.feedback && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                                AI Feedback
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
                                {review.feedback}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Suggestions */}
                {review.suggestions && review.suggestions.length > 0 && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Lightbulb className="h-5 w-5 text-yellow-500" />
                                Suggestions for Improvement
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                {review.suggestions.map((suggestion, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                                        <span className="text-foreground/80">{suggestion}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                    <Link href={`/challenges/${review.challenge_id}`} className="flex-1">
                        <Button className="w-full rounded-xl h-12" variant="outline">
                            Try Again
                        </Button>
                    </Link>
                    <Link href="/challenges" className="flex-1">
                        <Button className="w-full rounded-xl h-12 bg-primary text-primary-foreground hover:bg-primary/90">
                            More Challenges
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
