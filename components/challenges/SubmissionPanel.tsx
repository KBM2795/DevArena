"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Github, Loader2, RefreshCcw, CheckCircle2, AlertTriangle, FileText, ArrowRight, Info, RotateCcw, Eye, XCircle, FlaskConical, Brain, FileCheck, ChevronLeft, ChevronRight } from "lucide-react"
import { useAuth } from "@clerk/nextjs"
import Link from "next/link"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
const MAX_SUBMISSIONS = 2

interface SubmissionSummary {
    id: string
    evaluation_status: string
    final_score: number
    error_message?: string
    created_at: string
    attempt: number
}

interface SubmissionStatus {
    id: string
    evaluation_status: string
    error_message?: string
    final_score: number
    max_score: number
}

interface SubmissionPanelProps {
    challengeId: string
    maxScore: number
    isSolved?: boolean
}

// Pipeline steps for the UI
const PIPELINE_STEPS = [
    { key: "pending", label: "Queued", icon: Loader2, description: "Waiting in queue..." },
    { key: "testing", label: "Running Tests", icon: FlaskConical, description: "Cloning repo & running test suite..." },
    { key: "reviewing", label: "AI Code Review", icon: Brain, description: "Analyzing code quality & patterns..." },
    { key: "generating", label: "Generating Report", icon: FileCheck, description: "Creating detailed feedback report..." },
]

function getStepIndex(status: string): number {
    const idx = PIPELINE_STEPS.findIndex(s => s.key === status)
    if (status === "completed") return PIPELINE_STEPS.length
    if (status === "failed") return -1
    return idx >= 0 ? idx : 0
}

export function SubmissionPanel({ challengeId, maxScore, isSolved }: SubmissionPanelProps) {
    const { getToken } = useAuth()
    const [status, setStatus] = useState<"loading" | "idle" | "submitting" | "evaluating" | "completed" | "failed" | "has_submissions">("loading")
    const [repoUrl, setRepoUrl] = useState("")
    const [branch, setBranch] = useState("main")
    const [submissions, setSubmissions] = useState<SubmissionSummary[]>([])
    const [activeAttempt, setActiveAttempt] = useState(0) // index into submissions array
    const [canResubmit, setCanResubmit] = useState(true)
    const [showSubmitForm, setShowSubmitForm] = useState(false)
    const [submissionId, setSubmissionId] = useState<string | null>(null)
    const [pipelineStatus, setPipelineStatus] = useState<string>("pending")
    const [errorMessage, setErrorMessage] = useState<string>("")
    const [finalScore, setFinalScore] = useState(0)
    const pollRef = useRef<NodeJS.Timeout | null>(null)

    // Cleanup polling on unmount
    useEffect(() => {
        return () => {
            if (pollRef.current) clearInterval(pollRef.current)
        }
    }, [])

    // Check for existing submissions on mount
    useEffect(() => {
        async function fetchSubmissions() {
            try {
                const token = await getToken()
                if (!token) {
                    setStatus("idle")
                    return
                }

                const response = await fetch(`${API_BASE_URL}/api/v1/me/challenges/${challengeId}/submissions`, {
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (response.ok) {
                    const data = await response.json()
                    const subs: SubmissionSummary[] = data.submissions || []

                    if (subs.length > 0) {
                        setSubmissions(subs)
                        setCanResubmit(data.can_resubmit)

                        // Check if any submission is still being evaluated
                        const activeEval = subs.find(s =>
                            ["pending", "testing", "reviewing", "generating"].includes(s.evaluation_status)
                        )

                        if (activeEval) {
                            setSubmissionId(activeEval.id)
                            setPipelineStatus(activeEval.evaluation_status)
                            setActiveAttempt(subs.indexOf(activeEval))
                            setStatus("evaluating")
                            startPolling(activeEval.id)
                            return
                        }

                        // Show the most recent submission
                        setActiveAttempt(subs.length - 1)
                        setStatus("has_submissions")
                        return
                    }
                }
            } catch (error) {
                console.error("Failed to check submissions:", error)
            }
            setStatus("idle")
        }

        fetchSubmissions()
    }, [challengeId, getToken])

    // Poll for submission status
    const startPolling = useCallback((subId: string) => {
        if (pollRef.current) clearInterval(pollRef.current)

        pollRef.current = setInterval(async () => {
            try {
                const token = await getToken()
                if (!token) return

                const response = await fetch(`${API_BASE_URL}/api/v1/me/submissions/${subId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (response.ok) {
                    const data: SubmissionStatus = await response.json()
                    setPipelineStatus(data.evaluation_status)

                    if (data.evaluation_status === "completed") {
                        clearInterval(pollRef.current!)
                        pollRef.current = null
                        setFinalScore(data.final_score)
                        setStatus("completed")
                    } else if (data.evaluation_status === "failed") {
                        clearInterval(pollRef.current!)
                        pollRef.current = null
                        setErrorMessage(data.error_message || "Evaluation failed")
                        setStatus("failed")
                    }
                }
            } catch (error) {
                console.error("Polling error:", error)
            }
        }, 3000)
    }, [getToken])

    // Submit repo URL
    const handleSubmit = async () => {
        if (!repoUrl) return

        setStatus("submitting")
        setErrorMessage("")

        try {
            const token = await getToken()
            if (!token) {
                setErrorMessage("Please sign in to submit")
                setStatus("idle")
                return
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/me/submissions`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    challenge_id: challengeId,
                    repo_url: repoUrl,
                    branch: branch,
                }),
            })

            if (!response.ok) {
                const err = await response.json()
                setErrorMessage(err.error || "Failed to submit")
                if (submissions.length > 0) {
                    setShowSubmitForm(false)
                    setStatus("has_submissions")
                } else {
                    setStatus("idle")
                }
                return
            }

            const data = await response.json()
            setSubmissionId(data.submission_id)
            setPipelineStatus("pending")
            setShowSubmitForm(false)
            setStatus("evaluating")
            startPolling(data.submission_id)
        } catch (error) {
            setErrorMessage("Network error — check your connection")
            setStatus("idle")
        }
    }

    const handleRetry = () => {
        if (pollRef.current) clearInterval(pollRef.current)
        setStatus("idle")
        setRepoUrl("")
        setBranch("main")
        setShowSubmitForm(false)
        setSubmissionId(null)
        setPipelineStatus("pending")
        setErrorMessage("")
        setFinalScore(0)
    }

    // ─── Loading State ─────────────────────────────────────
    if (status === "loading") {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </Card>
        )
    }

    // ─── Has Submissions — Show with Toggle ────────────────
    if (status === "has_submissions" && submissions.length > 0 && !showSubmitForm) {
        const currentSub = submissions[activeAttempt]
        const scorePercent = maxScore > 0 ? Math.round((currentSub.final_score / maxScore) * 100) : 0
        const grade = scorePercent >= 90 ? "A" : scorePercent >= 80 ? "B" : scorePercent >= 70 ? "C" : scorePercent >= 60 ? "D" : "F"
        const gradeColor = scorePercent >= 70
            ? "text-green-400 border-green-500 bg-green-500/10"
            : scorePercent >= 50
                ? "text-yellow-400 border-yellow-500 bg-yellow-500/10"
                : "text-red-400 border-red-500 bg-red-500/10"
        const isCompleted = currentSub.evaluation_status === "completed"
        const isFailed = currentSub.evaluation_status === "failed"

        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-primary">
                        <CheckCircle2 className="h-5 w-5" />
                        Submission History
                    </CardTitle>

                    {/* Attempt Toggle */}
                    {submissions.length > 1 && (
                        <div className="flex items-center gap-2 mt-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-lg"
                                onClick={() => setActiveAttempt(0)}
                                disabled={activeAttempt === 0}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <div className="flex gap-1.5">
                                {submissions.map((sub, idx) => (
                                    <button
                                        key={sub.id}
                                        onClick={() => setActiveAttempt(idx)}
                                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${idx === activeAttempt
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted/60 text-muted-foreground hover:bg-muted"
                                            }`}
                                    >
                                        Attempt {sub.attempt}
                                    </button>
                                ))}
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-lg"
                                onClick={() => setActiveAttempt(submissions.length - 1)}
                                disabled={activeAttempt === submissions.length - 1}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                    {isCompleted && (
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl border border-border/50">
                            <div className="space-y-1">
                                <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Score</span>
                                <div className="text-4xl font-black text-foreground">
                                    {currentSub.final_score}
                                    <span className="text-xl text-muted-foreground font-medium">/{maxScore}</span>
                                </div>
                            </div>
                            <div className={`h-14 w-14 rounded-full border-4 flex items-center justify-center ${gradeColor}`}>
                                <span className="text-xl font-bold">{grade}</span>
                            </div>
                        </div>
                    )}

                    {isFailed && (
                        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-200/80">
                            <p className="font-medium mb-1 flex items-center gap-2">
                                <XCircle className="h-4 w-4" /> Evaluation Failed
                            </p>
                            <p className="text-xs">{currentSub.error_message || "An error occurred during evaluation."}</p>
                        </div>
                    )}

                    <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center justify-between">
                            <span>Status:</span>
                            <span className={`capitalize font-medium ${isCompleted ? "text-green-400" : isFailed ? "text-red-400" : "text-foreground"
                                }`}>
                                {currentSub.evaluation_status}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Submitted:</span>
                            <span className="text-foreground text-xs">
                                {new Date(currentSub.created_at).toLocaleDateString("en-IN", {
                                    day: "numeric", month: "short", year: "numeric",
                                    hour: "2-digit", minute: "2-digit"
                                })}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Attempts used:</span>
                            <span className="text-foreground font-medium">
                                {submissions.length}/{MAX_SUBMISSIONS}
                            </span>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                    {isCompleted && (
                        <Link href={`/challenges/${challengeId}/review`} className="flex-1">
                            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-10" variant="default">
                                <Eye className="h-4 w-4 mr-2" />
                                View Review
                            </Button>
                        </Link>
                    )}
                    {canResubmit && (
                        <Button
                            className="bg-muted text-foreground hover:bg-muted/80 border-0 rounded-xl px-4"
                            variant="outline"
                            onClick={() => { setShowSubmitForm(true); setStatus("idle") }}
                        >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            Resubmit ({MAX_SUBMISSIONS - submissions.length} left)
                        </Button>
                    )}
                </CardFooter>
            </Card>
        )
    }

    // ─── Evaluating — Live Pipeline Status ─────────────────
    if (status === "evaluating") {
        const currentStepIdx = getStepIndex(pipelineStatus)

        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-400">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Evaluating Your Submission
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                        Your code is being evaluated. This may take a few minutes.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                    {PIPELINE_STEPS.map((step, idx) => {
                        const StepIcon = step.icon
                        const isActive = idx === currentStepIdx
                        const isDone = idx < currentStepIdx
                        const isPending = idx > currentStepIdx

                        return (
                            <div
                                key={step.key}
                                className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300 ${isActive
                                    ? "bg-blue-500/10 border border-blue-500/30"
                                    : isDone
                                        ? "bg-green-500/5 border border-green-500/20"
                                        : "bg-muted/30 border border-transparent"
                                    }`}
                            >
                                <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${isActive
                                    ? "bg-blue-500/20"
                                    : isDone
                                        ? "bg-green-500/20"
                                        : "bg-muted/50"
                                    }`}>
                                    {isDone ? (
                                        <CheckCircle2 className="h-5 w-5 text-green-400" />
                                    ) : isActive ? (
                                        <StepIcon className="h-5 w-5 text-blue-400 animate-pulse" />
                                    ) : (
                                        <StepIcon className="h-5 w-5 text-muted-foreground/40" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className={`text-sm font-semibold ${isActive ? "text-blue-300" : isDone ? "text-green-300" : "text-muted-foreground/50"
                                        }`}>
                                        {step.label}
                                    </div>
                                    {isActive && (
                                        <div className="text-xs text-muted-foreground mt-0.5 animate-pulse">
                                            {step.description}
                                        </div>
                                    )}
                                </div>
                                {isDone && (
                                    <span className="text-xs text-green-400 font-medium">Done</span>
                                )}
                            </div>
                        )
                    })}
                </CardContent>
            </Card>
        )
    }

    // ─── Failed State ──────────────────────────────────────
    if (status === "failed") {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-red-500/5 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-400">
                        <XCircle className="h-5 w-5" />
                        Evaluation Failed
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                        Something went wrong during evaluation.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                    <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-200/80">
                        <p className="font-medium mb-1">Error:</p>
                        <p className="text-xs">{errorMessage}</p>
                    </div>
                    <div className="rounded-xl bg-muted/50 border border-border/50 p-4 text-xs text-muted-foreground space-y-1">
                        <p>Common causes:</p>
                        <ul className="list-disc list-inside space-y-1 ml-1">
                            <li>Repository is private or doesn&apos;t exist</li>
                            <li>Missing package.json or test configuration</li>
                            <li>Build errors in the code</li>
                        </ul>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button
                        className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-12"
                        onClick={handleRetry}
                    >
                        <RefreshCcw className="h-4 w-4 mr-2" />
                        Try Again
                    </Button>
                </CardFooter>
            </Card>
        )
    }

    // ─── Completed (just finished evaluating) ──────────────
    if (status === "completed") {
        const scorePercent = maxScore > 0 ? Math.round((finalScore / maxScore) * 100) : 0
        const grade = scorePercent >= 90 ? "A" : scorePercent >= 80 ? "B" : scorePercent >= 70 ? "C" : scorePercent >= 60 ? "D" : "F"
        const gradeColor = scorePercent >= 70
            ? "text-green-400 border-green-500 bg-green-500/10"
            : scorePercent >= 50
                ? "text-yellow-400 border-yellow-500 bg-yellow-500/10"
                : "text-red-400 border-red-500 bg-red-500/10"

        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-green-500/5 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-400">
                        <CheckCircle2 className="h-5 w-5" />
                        Evaluation Complete
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                        Your code has been evaluated successfully.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl border border-border/50">
                        <div className="space-y-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Your Score</span>
                            <div className="text-4xl font-black text-foreground">
                                {finalScore}<span className="text-xl text-muted-foreground font-medium">/{maxScore}</span>
                            </div>
                        </div>
                        <div className={`h-14 w-14 rounded-full border-4 flex items-center justify-center ${gradeColor}`}>
                            <span className="text-xl font-bold">{grade}</span>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                    <Link href={`/challenges/${challengeId}/review`} className="flex-1">
                        <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-10" variant="default">
                            <FileText className="h-4 w-4 mr-2" />
                            View Full Report
                        </Button>
                    </Link>
                    <Button className="bg-muted text-foreground hover:bg-muted/80 border-0 rounded-xl" variant="outline" size="icon" onClick={handleRetry} title="Submit different URL">
                        <RefreshCcw className="h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        )
    }

    // ─── Idle / Submit Form ────────────────────────────────
    return (
        <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                    <Github className="h-5 w-5" />
                    {showSubmitForm ? "Resubmit Solution" : "Submit Solution"}
                    {isSolved && !showSubmitForm && (
                        <span className="ml-auto text-xs bg-green-500/20 text-green-500 px-2 py-0.5 rounded-full">
                            Already Solved
                        </span>
                    )}
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                    Paste your GitHub repository URL for instant AI review.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center space-y-6">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="repo-url" className="text-foreground/80">Repository URL</Label>
                        <div className="relative">
                            <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="repo-url"
                                placeholder="https://github.com/username/project-repo"
                                className="pl-9 bg-muted/50 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl focus-visible:ring-primary/50"
                                value={repoUrl}
                                onChange={(e) => setRepoUrl(e.target.value)}
                                disabled={status === "submitting"}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="branch" className="text-foreground/80">Branch</Label>
                        <Input
                            id="branch"
                            placeholder="main"
                            className="bg-muted/50 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl focus-visible:ring-primary/50"
                            value={branch}
                            onChange={(e) => setBranch(e.target.value)}
                            disabled={status === "submitting"}
                        />
                    </div>

                    {errorMessage && (
                        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-300 flex gap-2 items-start">
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                            <p>{errorMessage}</p>
                        </div>
                    )}

                    <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 text-xs text-blue-200/80 flex gap-3">
                        <Info className="h-4 w-4 shrink-0 mt-0.5" />
                        <p>Make sure your repository is public and follows the recommended folder structure. You have {MAX_SUBMISSIONS - submissions.length} submission{MAX_SUBMISSIONS - submissions.length !== 1 ? "s" : ""} remaining.</p>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex gap-3">
                {(status === "idle" || status === "submitting") && (
                    <>
                        <Button
                            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-12 text-sm"
                            onClick={handleSubmit}
                            disabled={!repoUrl || status === "submitting"}
                        >
                            {status === "submitting" ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    {showSubmitForm ? "Resubmit for Review" : "Submit for Review"}
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </>
                            )}
                        </Button>
                        {showSubmitForm && (
                            <Button
                                variant="outline"
                                className="bg-muted border-0 rounded-xl"
                                onClick={() => {
                                    setShowSubmitForm(false)
                                    setStatus("has_submissions")
                                    setErrorMessage("")
                                }}
                            >
                                Cancel
                            </Button>
                        )}
                    </>
                )}
            </CardFooter>
        </Card>
    )
}
