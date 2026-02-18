"use client"

import { useEffect, useState, use } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
    ArrowLeft, CheckCircle2, AlertTriangle, Github, Calendar, Loader2,
    ExternalLink, Lightbulb, BarChart3, XCircle, ThumbsUp, ThumbsDown,
    Rocket, Terminal, Clock, Zap
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@clerk/nextjs"
import ReactMarkdown from "react-markdown"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

// ===== NEW Types matching evaluation pipeline =====

interface TestResults {
    build_success: boolean
    tests_total: number
    tests_passed: number
    tests_failed: number
    execution_time_ms: number
    raw_output?: string
}

interface ReportSummary {
    summary_md: string
    detailed_feedback_md: string // JSON string with per-category feedback
    dos: string[]
    donts: string[]
    next_steps: string[]
}

interface FullReview {
    submission_id: string
    challenge_id: string
    repo_url: string
    submitted_at: string
    challenge_title: string
    max_score: number
    tech_stack: string[]
    evaluation_status: string

    // Score breakdown (from submission_scores)
    final_score: number
    functionality_score: number
    code_quality_score: number
    constraint_score: number
    architecture_score: number

    // Step 1: Test results
    test_results?: TestResults

    // Step 2: AI review
    strengths: string[]
    issues: string[]
    improvements: string[]

    // Step 3: AI report
    report?: ReportSummary

    reviewed_at: string
}

export default function ReviewPage({ params }: { params: Promise<{ challengeId: string }> }) {
    const resolvedParams = use(params)
    const { getToken } = useAuth()
    const [review, setReview] = useState<FullReview | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showRawOutput, setShowRawOutput] = useState(false)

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
                <p className="text-muted-foreground">You haven&apos;t submitted a solution for this challenge yet.</p>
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

    const scorePercent = Math.round((review.final_score / review.max_score) * 100)
    const grade = scorePercent >= 90 ? "A" : scorePercent >= 80 ? "B" : scorePercent >= 70 ? "C" : scorePercent >= 60 ? "D" : "F"
    const gradeColor = scorePercent >= 70 ? "border-green-500 text-green-400 bg-green-500/10" : scorePercent >= 50 ? "border-yellow-500 text-yellow-400 bg-yellow-500/10" : "border-red-500 text-red-400 bg-red-500/10"

    // Score categories for the breakdown chart
    const scoreCategories = [
        { name: "Functionality", score: review.functionality_score, color: "text-blue-500" },
        { name: "Code Quality", score: review.code_quality_score, color: "text-purple-500" },
        { name: "Constraints", score: review.constraint_score, color: "text-orange-500" },
        { name: "Architecture", score: review.architecture_score, color: "text-cyan-500" },
    ]

    // Parse detailed feedback from report
    let detailedFeedback: Record<string, string> = {}
    if (review.report?.detailed_feedback_md) {
        try {
            detailedFeedback = JSON.parse(review.report.detailed_feedback_md)
        } catch { /* ignore parse errors */ }
    }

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
                                Evaluation Report
                            </h1>
                            <p className="text-muted-foreground mt-2">
                                {review.challenge_title}
                            </p>
                        </div>
                        <div className={`h-20 w-20 rounded-full border-4 flex items-center justify-center ${gradeColor} shrink-0`}>
                            <span className="text-3xl font-black">{grade}</span>
                        </div>
                    </div>

                    {/* Tech Stack + Status */}
                    <div className="flex flex-wrap gap-2 items-center">
                        {review.tech_stack?.map((tech) => (
                            <Badge key={tech} variant="secondary" className="rounded-full">
                                {tech}
                            </Badge>
                        ))}
                        <Badge
                            variant={review.evaluation_status === "completed" ? "default" : "outline"}
                            className={`rounded-full ml-2 ${review.evaluation_status === "completed" ? "bg-green-500/20 text-green-400 border-green-500/50" : review.evaluation_status === "failed" ? "bg-red-500/20 text-red-400 border-red-500/50" : "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"}`}
                        >
                            {review.evaluation_status.charAt(0).toUpperCase() + review.evaluation_status.slice(1)}
                        </Badge>
                    </div>
                </div>

                {/* Overall Score Card */}
                <Card className="bg-card/50 border-border/50">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <div className="text-5xl font-black text-foreground">
                                    {review.final_score}
                                    <span className="text-2xl text-muted-foreground font-medium">/{review.max_score}</span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">Final Score</p>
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

                {/* Score Breakdown */}
                <Card className="bg-card/50 border-border/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-primary" />
                            Score Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {scoreCategories.map((cat) => (
                            <div key={cat.name} className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">{cat.name}</span>
                                    <span className={`font-bold ${cat.color}`}>
                                        {cat.score}
                                    </span>
                                </div>
                                <Progress value={Math.min(cat.score * 2, 100)} className="h-2" />
                                {detailedFeedback[cat.name.toLowerCase().replace(" ", "_")] && (
                                    <p className="text-sm text-muted-foreground">
                                        {detailedFeedback[cat.name.toLowerCase().replace(" ", "_")]}
                                    </p>
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Test Results (Step 1) */}
                {review.test_results && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Terminal className="h-5 w-5 text-blue-500" />
                                Test Results
                                {review.test_results.build_success ? (
                                    <Badge variant="outline" className="ml-2 bg-green-500/10 text-green-400 border-green-500/50">Build Passed</Badge>
                                ) : (
                                    <Badge variant="outline" className="ml-2 bg-red-500/10 text-red-400 border-red-500/50">Build Failed</Badge>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="text-center p-3 rounded-lg bg-muted/50">
                                    <div className="text-2xl font-bold text-green-500">{review.test_results.tests_passed}</div>
                                    <div className="text-xs text-muted-foreground">Passed</div>
                                </div>
                                <div className="text-center p-3 rounded-lg bg-muted/50">
                                    <div className="text-2xl font-bold text-red-500">{review.test_results.tests_failed}</div>
                                    <div className="text-xs text-muted-foreground">Failed</div>
                                </div>
                                <div className="text-center p-3 rounded-lg bg-muted/50">
                                    <div className="text-2xl font-bold text-foreground">{review.test_results.tests_total}</div>
                                    <div className="text-xs text-muted-foreground">Total</div>
                                </div>
                                <div className="text-center p-3 rounded-lg bg-muted/50">
                                    <div className="text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        {(review.test_results.execution_time_ms / 1000).toFixed(1)}s
                                    </div>
                                    <div className="text-xs text-muted-foreground">Duration</div>
                                </div>
                            </div>

                            {review.test_results.raw_output && (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowRawOutput(!showRawOutput)}
                                        className="text-xs text-muted-foreground"
                                    >
                                        {showRawOutput ? "Hide" : "Show"} Test Output
                                    </Button>
                                    {showRawOutput && (
                                        <pre className="p-4 rounded-lg bg-black/80 text-green-400 font-mono text-xs overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap">
                                            {review.test_results.raw_output}
                                        </pre>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* AI Report Summary (Step 3) */}
                {review.report?.summary_md && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5 text-yellow-500" />
                                AI Feedback Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="prose prose-invert prose-sm max-w-none">
                            <ReactMarkdown>{review.report.summary_md}</ReactMarkdown>
                        </CardContent>
                    </Card>
                )}

                {/* Strengths (Step 2) */}
                {review.strengths && review.strengths.length > 0 && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                                Strengths
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                {review.strengths.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                        <span className="text-foreground/80">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}

                {/* Issues (Step 2) */}
                {review.issues && review.issues.length > 0 && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <XCircle className="h-5 w-5 text-red-500" />
                                Issues Found
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                {review.issues.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                                        <span className="text-foreground/80">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}

                {/* Improvements (Step 2) */}
                {review.improvements && review.improvements.length > 0 && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Lightbulb className="h-5 w-5 text-yellow-500" />
                                Suggested Improvements
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                {review.improvements.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                                        <span className="text-foreground/80">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}

                {/* Do's and Don'ts (Step 3) */}
                {review.report && (review.report.dos?.length > 0 || review.report.donts?.length > 0) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {review.report.dos?.length > 0 && (
                            <Card className="bg-card/50 border-border/50">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-green-400">
                                        <ThumbsUp className="h-5 w-5" />
                                        Do&apos;s
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {review.report.dos.map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2 text-sm">
                                                <span className="text-green-500 mt-0.5">✓</span>
                                                <span className="text-foreground/80">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}
                        {review.report.donts?.length > 0 && (
                            <Card className="bg-card/50 border-border/50">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-red-400">
                                        <ThumbsDown className="h-5 w-5" />
                                        Don&apos;ts
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {review.report.donts.map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2 text-sm">
                                                <span className="text-red-500 mt-0.5">✗</span>
                                                <span className="text-foreground/80">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}

                {/* Next Steps (Step 3) */}
                {review.report?.next_steps && review.report.next_steps.length > 0 && (
                    <Card className="bg-card/50 border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Rocket className="h-5 w-5 text-primary" />
                                Recommended Next Steps
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ol className="space-y-3 list-decimal list-inside">
                                {review.report.next_steps.map((step, idx) => (
                                    <li key={idx} className="text-foreground/80 text-sm leading-relaxed">
                                        {step}
                                    </li>
                                ))}
                            </ol>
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
