"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Github, Loader2, RefreshCcw, CheckCircle2, AlertTriangle, FileText, ArrowRight, Info, RotateCcw, Eye } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useAuth } from "@clerk/nextjs"
import Link from "next/link"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface PreviousSubmission {
    id: string
    score: number
    status: string
    created_at: string
}

interface SubmissionPanelProps {
    challengeId: string
    maxScore: number
    isSolved?: boolean
}

export function SubmissionPanel({ challengeId, maxScore, isSolved }: SubmissionPanelProps) {
    const { getToken } = useAuth()
    const [status, setStatus] = useState<"loading" | "idle" | "analyzing" | "completed" | "has_submission">("loading")
    const [repoUrl, setRepoUrl] = useState("")
    const [progress, setProgress] = useState(0)
    const [previousSubmission, setPreviousSubmission] = useState<PreviousSubmission | null>(null)
    const [showResubmit, setShowResubmit] = useState(false)

    // Check for existing submission on mount
    useEffect(() => {
        async function checkExistingSubmission() {
            try {
                const token = await getToken()
                if (!token) {
                    setStatus("idle")
                    return
                }

                const response = await fetch(`${API_BASE_URL}/api/v1/me/submissions?limit=20`, {
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (response.ok) {
                    const data = await response.json()
                    const existingSubmission = (data.data || []).find(
                        (s: { challenge_id: string }) => s.challenge_id === challengeId
                    )

                    if (existingSubmission) {
                        setPreviousSubmission(existingSubmission)
                        setStatus("has_submission")
                        return
                    }
                }
            } catch (error) {
                console.error("Failed to check submission:", error)
            }
            setStatus("idle")
        }

        checkExistingSubmission()
    }, [challengeId, getToken])

    const handleSubmit = () => {
        if (!repoUrl) return
        setStatus("analyzing")
        setProgress(0)

        // Mock analysis progress (will be replaced with real API call)
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    setStatus("completed")
                    return 100
                }
                return prev + 5
            })
        }, 100)
    }

    const handleRetry = () => {
        setStatus("idle")
        setProgress(0)
        setRepoUrl("")
        setShowResubmit(false)
    }

    const handleResubmit = () => {
        setShowResubmit(true)
        setStatus("idle")
    }

    // Loading state
    if (status === "loading") {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </Card>
        )
    }

    // Already has a submission - show review option
    if (status === "has_submission" && previousSubmission && !showResubmit) {
        const scorePercent = Math.round((previousSubmission.score / maxScore) * 100)
        const grade = scorePercent >= 90 ? "A" : scorePercent >= 80 ? "B" : scorePercent >= 70 ? "C" : scorePercent >= 60 ? "D" : "F"
        const gradeColor = scorePercent >= 70 ? "text-green-400 border-green-500 bg-green-500/10" : "text-yellow-400 border-yellow-500 bg-yellow-500/10"

        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                        <CheckCircle2 className="h-5 w-5" />
                        Previously Submitted
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                        You have already submitted a solution for this challenge.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl border border-border/50">
                        <div className="space-y-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Your Score</span>
                            <div className="text-4xl font-black text-foreground">
                                {previousSubmission.score}
                                <span className="text-xl text-muted-foreground font-medium">/{maxScore}</span>
                            </div>
                        </div>
                        <div className={`h-14 w-14 rounded-full border-4 flex items-center justify-center ${gradeColor}`}>
                            <span className="text-xl font-bold">{grade}</span>
                        </div>
                    </div>

                    <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center justify-between">
                            <span>Status:</span>
                            <span className="capitalize font-medium text-foreground">{previousSubmission.status}</span>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                    <Link href={`/challenges/${challengeId}/review`} className="flex-1">
                        <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-10" variant="default">
                            <Eye className="h-4 w-4 mr-2" />
                            View Review
                        </Button>
                    </Link>
                    <Button
                        className="bg-muted text-foreground hover:bg-muted/80 border-0 rounded-xl px-4"
                        variant="outline"
                        onClick={handleResubmit}
                    >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Resubmit
                    </Button>
                </CardFooter>
            </Card>
        )
    }

    // Completed analysis
    if (status === "completed") {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-green-500/5 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-400">
                        <CheckCircle2 className="h-5 w-5" />
                        Analysis Complete
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                        Your code has been successfully analyzed.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl border border-border/50">
                        <div className="space-y-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Overall Score</span>
                            <div className="text-4xl font-black text-foreground">92<span className="text-xl text-muted-foreground font-medium">/{maxScore}</span></div>
                        </div>
                        <div className="h-14 w-14 rounded-full border-4 border-green-500 flex items-center justify-center bg-green-500/10">
                            <span className="text-xl font-bold text-green-400">A</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold flex items-center gap-2 text-foreground/90">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            AI Feedback Summary
                        </h4>
                        <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
                            <li>Excellent implementation of core functionality.</li>
                            <li>Code is clean and well-organized.</li>
                            <li>Good accessibility practices observed.</li>
                        </ul>
                    </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                    <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-10" variant="default">
                        <FileText className="h-4 w-4 mr-2" />
                        View Full Report
                    </Button>
                    <Button className="bg-muted text-foreground hover:bg-muted/80 border-0 rounded-xl" variant="outline" size="icon" onClick={handleRetry} title="Submit different URL">
                        <RefreshCcw className="h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        )
    }

    // Idle or analyzing state
    return (
        <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                    <Github className="h-5 w-5" />
                    {showResubmit ? "Resubmit Solution" : "Submit Solution"}
                    {isSolved && !showResubmit && (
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
                {status === "analyzing" ? (
                    <div className="space-y-6 py-4">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-foreground font-medium animate-pulse">Analyzing codebase...</span>
                            <span className="text-muted-foreground">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2 bg-muted" />
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <CheckCircle2 className="h-3 w-3 text-green-500" /> Checking file structure
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <CheckCircle2 className={`h-3 w-3 ${progress > 30 ? "text-green-500" : "text-muted-foreground/30"}`} /> Validating constraints
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Loader2 className={`h-3 w-3 ${progress > 60 ? "text-blue-500 animate-spin" : "text-muted-foreground/30"}`} /> Running static analysis
                            </div>
                        </div>
                    </div>
                ) : (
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
                                />
                            </div>
                        </div>
                        <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 text-xs text-blue-200/80 flex gap-3">
                            <Info className="h-4 w-4 shrink-0 mt-0.5" />
                            <p>Make sure your repository is public and follows the recommended folder structure shown above.</p>
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex gap-3">
                {status === "idle" && (
                    <>
                        <Button
                            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-12 text-sm"
                            onClick={handleSubmit}
                            disabled={!repoUrl}
                        >
                            {showResubmit ? "Resubmit for Review" : "Submit for Review"}
                            <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                        {showResubmit && (
                            <Button
                                variant="outline"
                                className="bg-muted border-0 rounded-xl"
                                onClick={() => {
                                    setShowResubmit(false)
                                    setStatus("has_submission")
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
