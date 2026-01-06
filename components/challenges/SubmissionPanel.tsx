"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Github, Loader2, RefreshCcw, CheckCircle2, AlertTriangle, FileText, ArrowRight } from "lucide-react"
import { Progress } from "@/components/ui/progress"

export function SubmissionPanel() {
    const [status, setStatus] = useState<"idle" | "analyzing" | "completed">("idle")
    const [repoUrl, setRepoUrl] = useState("")
    const [progress, setProgress] = useState(0)

    const handleSubmit = () => {
        if (!repoUrl) return
        setStatus("analyzing")
        setProgress(0)

        // Mock analysis progress
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    setStatus("completed")
                    return 100
                }
                return prev + 5 // increment by 5 every 100ms -> 2 seconds total
            })
        }, 100)
    }

    const handleRetry = () => {
        setStatus("idle")
        setProgress(0)
        setRepoUrl("")
    }

    if (status === "completed") {
        return (
            <Card className="bg-[#1e1e1e] border-0 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-green-500/5 pointer-events-none" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-400">
                        <CheckCircle2 className="h-5 w-5" />
                        Analysis Complete
                    </CardTitle>
                    <CardDescription className="text-white/60">
                        Your code has been successfully analyzed.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                    <div className="flex items-center justify-between p-4 bg-[#252525] rounded-2xl border border-white/5">
                        <div className="space-y-1">
                            <span className="text-xs text-white/40 uppercase font-bold tracking-wider">Overall Score</span>
                            <div className="text-4xl font-black text-white">92<span className="text-xl text-white/40 font-medium">/100</span></div>
                        </div>
                        <div className="h-14 w-14 rounded-full border-4 border-green-500 flex items-center justify-center bg-green-500/10">
                            <span className="text-xl font-bold text-green-400">A</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold flex items-center gap-2 text-white/90">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            AI Feedback Summary
                        </h4>
                        <ul className="text-sm text-white/60 space-y-2 list-disc list-inside">
                            <li>Excellent use of semantic HTML5 drag-and-drop events.</li>
                            <li>State management is consistent, but consider memoizing the column render.</li>
                            <li>Good accessibility practices observed.</li>
                        </ul>
                    </div>
                </CardContent>
                <CardFooter className="flex gap-3 pt-2">
                    <Button className="flex-1 bg-white text-black hover:bg-gray-200 rounded-xl font-bold h-10" variant="default">
                        <FileText className="h-4 w-4 mr-2" />
                        View Full Report
                    </Button>
                    <Button className="bg-[#2a2a2a] text-white hover:bg-[#333] border-0 rounded-xl" variant="outline" size="icon" onClick={handleRetry} title="Submit different URL">
                        <RefreshCcw className="h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        )
    }

    return (
        <Card className="bg-[#1e1e1e] border-0 rounded-3xl h-full flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                    <Github className="h-5 w-5" />
                    Submit Solution
                </CardTitle>
                <CardDescription className="text-white/60">
                    Paste your GitHub repository URL for instant AI review.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center space-y-6">
                {status === "analyzing" ? (
                    <div className="space-y-6 py-4">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-white font-medium animate-pulse">Analyzing codebase...</span>
                            <span className="text-white/60">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2 bg-[#2a2a2a]" />
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-white/50">
                                <CheckCircle2 className="h-3 w-3 text-green-500" /> Checking file structure
                            </div>
                            <div className="flex items-center gap-2 text-xs text-white/50">
                                <CheckCircle2 className={`h-3 w-3 ${progress > 30 ? "text-green-500" : "text-white/20"}`} /> Validating constraints
                            </div>
                            <div className="flex items-center gap-2 text-xs text-white/50">
                                <Loader2 className={`h-3 w-3 ${progress > 60 ? "text-blue-500 animate-spin" : "text-white/20"}`} /> Running static analysis
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="repo-url" className="text-white/80">Repository URL</Label>
                            <div className="relative">
                                <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                                <Input
                                    id="repo-url"
                                    placeholder="https://github.com/username/project-repo"
                                    className="pl-9 bg-[#2a2a2a] border-white/5 text-white placeholder:text-white/20 h-10 rounded-xl focus-visible:ring-primary/50"
                                    value={repoUrl}
                                    onChange={(e) => setRepoUrl(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 text-xs text-blue-200/80 flex gap-3">
                            <InfoIcon className="h-4 w-4 shrink-0 mt-0.5" />
                            <p>Make sure your repository is public and follows the recommended folder structure shown above.</p>
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                {status === "idle" && (
                    <Button
                        className="w-full bg-white text-black hover:bg-gray-200 rounded-xl font-bold h-12 text-sm"
                        onClick={handleSubmit}
                        disabled={!repoUrl}
                    >
                        Submit for Review
                        <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                )}
            </CardFooter>
        </Card>
    )
}

function InfoIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
        </svg>
    )
}
