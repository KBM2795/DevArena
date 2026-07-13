"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Github, Loader2, Edit3, ExternalLink, Video, CheckCircle2, AlertTriangle, Info, PlayCircle, UploadCloud, Trash2 } from "lucide-react"
import { useAuth, useUser } from "@clerk/nextjs"
import { toast } from "sonner"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface SubmissionDetail {
    id: string
    user_id: string
    clerk_user_id: string
    username: string
    display_name: string
    avatar_url: string
    challenge_id?: string
    title: string
    repo_url: string
    video_url: string
    project_description: string
    created_at: string
    updated_at: string
}

interface SubmissionPanelProps {
    challengeId: string
    maxScore: number
    isSolved?: boolean
}

export function SubmissionPanel({ challengeId, maxScore, isSolved }: SubmissionPanelProps) {
    const { getToken, isSignedIn } = useAuth()
    const { user } = useUser()
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [submission, setSubmission] = useState<SubmissionDetail | null>(null)

    // Form states
    const [title, setTitle] = useState("")
    const [repoUrl, setRepoUrl] = useState("")
    const [videoUrl, setVideoUrl] = useState("")
    const [description, setDescription] = useState("")
    const [errorMsg, setErrorMsg] = useState("")
    const [uploadMode, setUploadMode] = useState<"link" | "file">("link")
    const [videoFile, setVideoFile] = useState<File | null>(null)

    const fetchSubmission = useCallback(async () => {
        setLoading(true)
        try {
            const token = await getToken()
            if (!token || !user) {
                setLoading(false)
                return
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/me/challenges/${challengeId}/submissions`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                const subs = data.submissions || []
                // Find the submission belonging to this logged in user
                const mySub = subs.find((s: SubmissionDetail) => s.clerk_user_id === user?.id)
                
                if (mySub) {
                    setSubmission(mySub)
                    // Prepopulate form values
                    setTitle(mySub.title || "")
                    setRepoUrl(mySub.repo_url || "")
                    setVideoUrl(mySub.video_url || "")
                    setDescription(mySub.project_description || "")
                } else {
                    setSubmission(null)
                }
            }
        } catch (error) {
            console.error("Failed to load submissions:", error)
        } finally {
            setLoading(false)
        }
    }, [challengeId, getToken])

    useEffect(() => {
        if (isSignedIn && user) {
            fetchSubmission()
        } else if (!isSignedIn) {
            setLoading(false)
        }
    }, [isSignedIn, user, fetchSubmission])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim() || !repoUrl.trim()) {
            setErrorMsg("Title and Repository URL are required.")
            return
        }

        if (!repoUrl.startsWith("https://github.com/")) {
            setErrorMsg("Only GitHub repository URLs are supported.")
            return
        }

        let finalVideoUrl = videoUrl.trim()

        setErrorMsg("")
        setSubmitting(true)

        try {
            const token = await getToken()
            if (!token) {
                setErrorMsg("You must be logged in to submit projects.")
                setSubmitting(false)
                return
            }

            // 1. Upload video to Supabase Storage via backend proxy if file is provided
            if (uploadMode === "file" && videoFile) {
                const formData = new FormData()
                formData.append("video", videoFile)

                const uploadResponse = await fetch(`${API_BASE_URL}/api/v1/me/submissions/upload-video`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                })

                if (!uploadResponse.ok) {
                    const uploadData = await uploadResponse.json()
                    setErrorMsg(uploadData.error || "Failed to upload video demo.")
                    setSubmitting(false)
                    return
                }

                const uploadData = await uploadResponse.json()
                finalVideoUrl = uploadData.video_url
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/me/submissions`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    challenge_id: challengeId,
                    title: title.trim(),
                    repo_url: repoUrl.trim(),
                    video_url: finalVideoUrl,
                    description: description.trim()
                })
            })

            if (response.ok) {
                toast.success(editMode ? "Submission updated successfully!" : "Showcase project submitted!")
                setEditMode(false)
                await fetchSubmission()
            } else {
                const data = await response.json()
                setErrorMsg(data.error || "Failed to submit project showcase.")
            }
        } catch (error) {
            console.error("Submit error:", error)
            setErrorMsg("Connection error. Please try again.")
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async () => {
        if (!submission) return
        if (!window.confirm("Are you sure you want to delete this project submission? This action cannot be undone.")) {
            return
        }

        setSubmitting(true)
        try {
            const token = await getToken()
            if (!token) {
                toast.error("Authentication token is required.")
                setSubmitting(false)
                return
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/me/submissions/${submission.id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (response.ok) {
                toast.success("Submission deleted successfully!")
                setSubmission(null)
                // Reset form values
                setTitle("")
                setRepoUrl("")
                setVideoUrl("")
                setDescription("")
                setEditMode(false)
            } else {
                const data = await response.json()
                toast.error(data.error || "Failed to delete submission.")
            }
        } catch (error) {
            console.error("Delete error:", error)
            toast.error("Connection error. Please try again.")
        } finally {
            setSubmitting(false)
        }
    }

    if (!isSignedIn) {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col justify-center items-center p-8 text-center">
                <Info className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <h3 className="text-lg font-bold text-foreground">Join DevArena</h3>
                <p className="text-muted-foreground text-sm max-w-xs mt-1 mb-4">
                    Sign in to submit your project solution and earn showcase contributions.
                </p>
            </Card>
        )
    }

    if (loading) {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground mt-2">Checking your submissions...</span>
            </Card>
        )
    }

    // Showcase view mode: when submission exists and editMode is false
    if (submission && !editMode) {
        return (
            <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-green-400">
                        <CheckCircle2 className="h-5 w-5" />
                        Project Showcase Submitted
                    </CardTitle>
                    <CardDescription className="text-muted-foreground text-xs">
                        Your solution is published to the project showcase directory.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                    <div className="bg-muted/30 border border-border/20 p-4 rounded-2xl space-y-2">
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-foreground text-base">{submission.title}</h3>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setEditMode(true)}
                                    className="h-8 px-2.5 rounded-full text-xs text-muted-foreground hover:text-primary hover:bg-primary/5 gap-1.5"
                                >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    Edit
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleDelete}
                                    className="h-8 px-2.5 rounded-full text-xs text-muted-foreground hover:text-red-500 hover:bg-red-500/5 gap-1.5"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Delete
                                </Button>
                            </div>
                        </div>
                        {submission.project_description && (
                            <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed whitespace-pre-wrap">
                                {submission.project_description}
                            </p>
                        )}
                    </div>

                    <div className="flex gap-2 w-full">
                        <Button variant="outline" size="sm" className="flex-1 rounded-xl h-10 border-border/50 hover:bg-muted" asChild>
                            <a href={submission.repo_url} target="_blank" rel="noopener noreferrer" className="gap-2">
                                <Github className="h-4 w-4" />
                                Repository
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        </Button>
                        {submission.video_url && (
                            <Button variant="outline" size="sm" className="flex-1 rounded-xl h-10 border-border/50 hover:bg-muted" asChild>
                                <a href={submission.video_url} target="_blank" rel="noopener noreferrer" className="gap-2">
                                    <Video className="h-4 w-4 text-red-500" />
                                    Demo Video
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </Button>
                        )}
                    </div>
                </CardContent>

                <CardFooter className="pt-2 pb-4 text-xs text-muted-foreground justify-between border-t border-border/20 bg-muted/5">
                    <span>Submitted: {new Date(submission.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(submission.updated_at).toLocaleDateString()}</span>
                </CardFooter>
            </Card>
        )
    }

    // Submit / Edit form view
    return (
        <Card className="bg-card border-border/50 rounded-3xl h-full flex flex-col">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-foreground font-bold">
                    <Github className="h-5 w-5 text-primary" />
                    {editMode ? "Edit Project Details" : "Showcase Project Solution"}
                </CardTitle>
                <CardDescription className="text-muted-foreground text-xs">
                    {editMode ? "Modify details of your project submission." : "Submit your repository URL and project info to publish to showcase."}
                </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
                <CardContent className="space-y-4 flex-1">
                    {/* Project Title */}
                    <div className="space-y-1.5">
                        <Label htmlFor="title" className="text-foreground/80 text-xs font-semibold">Project Title</Label>
                        <Input
                            id="title"
                            placeholder="e.g. My Custom E-commerce App"
                            className="bg-muted/30 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl focus-visible:ring-primary/50 text-sm"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            disabled={submitting}
                            required
                        />
                    </div>

                    {/* Repository URL */}
                    <div className="space-y-1.5">
                        <Label htmlFor="repoUrl" className="text-foreground/80 text-xs font-semibold">Repository URL</Label>
                        <div className="relative">
                            <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="repoUrl"
                                placeholder="https://github.com/username/repo-name"
                                className="pl-10 bg-muted/30 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl focus-visible:ring-primary/50 text-sm"
                                value={repoUrl}
                                onChange={(e) => setRepoUrl(e.target.value)}
                                disabled={submitting}
                                required
                            />
                        </div>
                    </div>

                    {/* Video Demo (Optional) */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                            <Label className="text-foreground/80 text-xs font-semibold">
                                Video Demo <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                            </Label>
                            <div className="flex gap-1.5 bg-muted/40 p-0.5 rounded-lg border border-border/40">
                                <button
                                    type="button"
                                    onClick={() => setUploadMode("link")}
                                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                                        uploadMode === "link"
                                            ? "bg-primary text-primary-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    Link
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setUploadMode("file")}
                                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                                        uploadMode === "file"
                                            ? "bg-primary text-primary-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    Upload
                                </button>
                            </div>
                        </div>

                        {uploadMode === "link" ? (
                            <div className="relative">
                                <PlayCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="videoUrl"
                                    placeholder="e.g. YouTube or Loom link"
                                    className="pl-10 bg-muted/30 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl focus-visible:ring-primary/50 text-sm"
                                    value={videoUrl}
                                    onChange={(e) => setVideoUrl(e.target.value)}
                                    disabled={submitting}
                                />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {videoFile ? (
                                    <div className="flex items-center justify-between p-3.5 bg-muted/20 border border-border/50 rounded-2xl">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <Video className="h-4 w-4 text-primary shrink-0" />
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-foreground truncate">{videoFile.name}</p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/5"
                                            onClick={() => setVideoFile(null)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="relative border border-dashed border-border/50 hover:border-primary/30 transition-all rounded-2xl p-6 flex flex-col items-center justify-center text-center bg-muted/5 group">
                                        <input
                                            type="file"
                                            accept="video/*"
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0]
                                                if (file) setVideoFile(file)
                                            }}
                                        />
                                        <UploadCloud className="h-7 w-7 text-muted-foreground group-hover:text-primary transition-colors mb-1" />
                                        <p className="text-xs font-semibold text-foreground">Choose video demo file</p>
                                        <p className="text-[10px] text-muted-foreground mt-0.5">MP4, WebM or MOV (Max 100MB)</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Description (Optional) */}
                    <div className="space-y-1.5">
                        <Label htmlFor="description" className="text-foreground/80 text-xs font-semibold flex items-center gap-1">
                            Description <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                        </Label>
                        <textarea
                            id="description"
                            placeholder="Explain the features, architecture, or lessons learned..."
                            className="w-full bg-muted/30 border border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl min-h-[80px] p-3 focus-visible:ring-primary/50 text-sm outline-none focus:border-primary/50"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={submitting}
                        />
                    </div>

                    {errorMsg && (
                        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-300 flex gap-2 items-start">
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                            <p>{errorMsg}</p>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex gap-2 pb-5 pt-2">
                    <Button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold h-11 text-sm"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Submitting...
                            </>
                        ) : editMode ? (
                            "Update Details"
                        ) : (
                            "Publish to Showcase"
                        )}
                    </Button>
                    {editMode && (
                        <Button
                            type="button"
                            variant="outline"
                            className="bg-muted border-0 hover:bg-muted/80 rounded-xl h-11"
                            onClick={() => setEditMode(false)}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                    )}
                </CardFooter>
            </form>
        </Card>
    )
}
