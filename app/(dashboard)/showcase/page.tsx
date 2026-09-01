"use client"

import { useState } from "react"
import { useAuth } from "@clerk/nextjs"
import { ShowcaseGrid } from "@/components/showcase/ShowcaseGrid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import Link from "next/link"
import { PlusCircle, Github, Loader2, AlertTriangle, PlayCircle, Video, Trash2, UploadCloud, Upload, FolderGit2, Compass, Users } from "lucide-react"
import { toast } from "sonner"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export default function ShowcasePage() {
    const { getToken, isSignedIn } = useAuth()
    const [open, setOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    // Form fields
    const [title, setTitle] = useState("")
    const [repoUrl, setRepoUrl] = useState("")
    const [videoUrl, setVideoUrl] = useState("")
    const [description, setDescription] = useState("")
    const [errorMsg, setErrorMsg] = useState("")
    const [uploadMode, setUploadMode] = useState<"link" | "file">("link")
    const [videoFile, setVideoFile] = useState<File | null>(null)

    // Key to force-refresh ShowcaseGrid after submission
    const [refreshKey, setRefreshKey] = useState(0)

    // Active tab: Explore or Following
    const [activeTab, setActiveTab] = useState<"explore" | "following">("explore")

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
                setErrorMsg("Please sign in to publish projects.")
                setSubmitting(false)
                return
            }

            // 1. Upload video to Supabase Storage via backend proxy if provided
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
                    challenge_id: null, // Open showcase project
                    title: title.trim(),
                    repo_url: repoUrl.trim(),
                    video_url: finalVideoUrl,
                    description: description.trim()
                })
            })

            if (response.ok) {
                toast.success("Showcase project published successfully!")
                setOpen(false)
                // Clear form
                setTitle("")
                setRepoUrl("")
                setVideoUrl("")
                setDescription("")
                // Refresh list
                setRefreshKey(prev => prev + 1)
            } else {
                const data = await response.json()
                setErrorMsg(data.error || "Failed to submit project showcase.")
            }
        } catch (error) {
            console.error("Submission error:", error)
            setErrorMsg("Connection error. Please try again.")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="container max-w-screen-2xl mx-auto px-4 md:px-8 py-8 space-y-8 min-h-screen">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                        Project Showcase
                    </h1>
                    <p className="text-muted-foreground text-base max-w-xl">
                        Discover open projects submitted by the community. Share your own side projects, get feedback, and earn contribution score.
                    </p>
                </div>

                {/* Top Action Icon Buttons (Icon-Only YouTube Style) */}
                <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                    {/* View My Showcases Icon Button */}
                    <Button
                        asChild
                        size="icon"
                        variant="outline"
                        className="h-11 w-11 rounded-full bg-secondary border-border hover:bg-secondary/80 text-foreground shadow-sm group cursor-pointer"
                        title="View My Showcases"
                    >
                        <Link href="/stats/projects">
                            <FolderGit2 className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                            <span className="sr-only">View My Showcases</span>
                        </Link>
                    </Button>

                    {/* Upload Showcase Icon Button */}
                    {isSignedIn ? (
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button
                                    size="icon"
                                    className="h-11 w-11 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm group cursor-pointer"
                                    title="Upload Showcase"
                                >
                                    <Upload className="h-5 w-5 group-hover:scale-110 transition-transform" />
                                    <span className="sr-only">Upload Showcase</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md bg-card border border-border rounded-3xl p-6 overflow-hidden shadow-2xl">
                                <DialogHeader>
                                    <DialogTitle className="font-bold text-lg">Upload a Project Showcase</DialogTitle>
                                    <DialogDescription>
                                        Share any side project, full-stack app, or video demo you&apos;ve built with the community.
                                    </DialogDescription>
                                </DialogHeader>

                                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="showcase-title" className="text-foreground/80 text-xs font-semibold">Project Title</Label>
                                        <Input
                                            id="showcase-title"
                                            placeholder="e.g. AI-Powered Code Reviewer"
                                            className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            disabled={submitting}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="showcase-repo" className="text-foreground/80 text-xs font-semibold">Repository URL</Label>
                                        <div className="relative">
                                            <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="showcase-repo"
                                                placeholder="https://github.com/username/repo"
                                                className="pl-10 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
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
                                            <div className="flex gap-1.5 bg-secondary p-0.5 rounded-lg border border-border">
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
                                                    id="showcase-video"
                                                    placeholder="e.g. YouTube, Vimeo, Loom or direct video link"
                                                    className="pl-10 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                                    value={videoUrl}
                                                    onChange={(e) => setVideoUrl(e.target.value)}
                                                    disabled={submitting}
                                                />
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {videoFile ? (
                                                    <div className="flex items-center justify-between p-3.5 bg-secondary/60 border border-border rounded-2xl">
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
                                                            className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                                                            onClick={() => setVideoFile(null)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div className="relative border border-dashed border-border hover:border-primary/40 transition-all rounded-2xl p-6 flex flex-col items-center justify-center text-center bg-secondary/30 group">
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

                                    <div className="space-y-1.5">
                                        <Label htmlFor="showcase-desc" className="text-foreground/80 text-xs font-semibold flex items-center gap-1">
                                            Description <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                                        </Label>
                                        <textarea
                                            id="showcase-desc"
                                            placeholder="Describe features, tech stack, architecture, deployment..."
                                            className="w-full bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground rounded-xl min-h-[90px] p-3 text-sm outline-none focus:border-primary"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            disabled={submitting}
                                        />
                                    </div>

                                    {errorMsg && (
                                        <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex gap-2 items-start">
                                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                            <p>{errorMsg}</p>
                                        </div>
                                    )}

                                    <div className="flex gap-2 justify-end pt-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="rounded-xl h-11 border-border bg-secondary hover:bg-secondary/80"
                                            onClick={() => setOpen(false)}
                                            disabled={submitting}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="rounded-xl h-11 bg-primary text-primary-foreground font-bold px-5"
                                            disabled={submitting}
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Uploading...
                                                </>
                                            ) : (
                                                "Upload Project"
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    ) : (
                        <Button variant="outline" size="icon" className="h-11 w-11 rounded-full bg-secondary border-border text-muted-foreground opacity-60 cursor-not-allowed" disabled title="Sign in to upload showcase">
                            <Upload className="h-5 w-5" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Explore / Following Tab Bar */}
            <div className="flex items-center gap-1 border-b border-border">
                <button
                    onClick={() => setActiveTab("explore")}
                    className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all relative cursor-pointer ${
                        activeTab === "explore"
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <Compass className="h-4 w-4" />
                    Explore
                    {activeTab === "explore" && (
                        <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("following")}
                    className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all relative cursor-pointer ${
                        activeTab === "following"
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <Users className="h-4 w-4" />
                    Following
                    {activeTab === "following" && (
                        <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
                    )}
                </button>
            </div>

            {/* Showcase Grid list */}
            <ShowcaseGrid key={`${refreshKey}-${activeTab}`} activeTab={activeTab} />
        </div>
    )
}
