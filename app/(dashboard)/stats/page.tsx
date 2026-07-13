"use client"

import { useEffect, useState, useCallback } from "react"
import { ProfileCard } from "@/components/dashboard/ProfileCard"
import { ContributionGraph } from "@/components/dashboard/ContributionGraph"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Activity, Zap, CheckCircle2, Trophy, Code, Loader2, Edit3, Heart, ExternalLink, Video, Award, AlertTriangle, PlayCircle, Github, UploadCloud, Trash2 } from "lucide-react"
import { useAuth } from "@clerk/nextjs"
import { toast } from "sonner"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface UserStats {
    current_streak: number
    longest_streak: number
    total_score: number
    rank: number
    challenges_completed: number
    total_submissions: number
}

interface UserShowcaseItem {
    id: string
    user_id: string
    clerk_user_id: string
    username: string
    display_name: string
    avatar_url: string
    challenge_id?: string
    challenge_title?: string
    title: string
    repo_url: string
    video_url: string
    project_description: string
    created_at: string
    updated_at: string
    like_count: number
    user_has_liked: boolean
}

interface TechFocus {
    name: string
    count: number
    percentage: number
}

// Color palette for tech bars
const techColors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-orange-500",
    "bg-cyan-500",
]

export default function ProfileStatsPage() {
    const { getToken, isSignedIn } = useAuth()
    const [stats, setStats] = useState<UserStats | null>(null)
    const [showcases, setShowcases] = useState<UserShowcaseItem[]>([])
    const [techFocus, setTechFocus] = useState<TechFocus[]>([])
    const [loading, setLoading] = useState(true)

    // Edit Modal states
    const [editingProject, setEditingProject] = useState<UserShowcaseItem | null>(null)
    const [editOpen, setEditOpen] = useState(false)
    const [editTitle, setEditTitle] = useState("")
    const [editRepoUrl, setEditRepoUrl] = useState("")
    const [editVideoUrl, setEditVideoUrl] = useState("")
    const [editDesc, setEditDesc] = useState("")
    const [editSubmitting, setEditSubmitting] = useState(false)
    const [editError, setEditError] = useState("")
    const [editUploadMode, setEditUploadMode] = useState<"link" | "file">("link")
    const [editVideoFile, setEditVideoFile] = useState<File | null>(null)

    const fetchProfileData = useCallback(async () => {
        setLoading(true)
        try {
            const token = await getToken()
            if (!token) return

            // Fetch Stats, Showcase items and Tech focus in parallel
            const [statsRes, showcaseRes, techRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/v1/me/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_BASE_URL}/api/v1/me/showcase`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_BASE_URL}/api/v1/me/tech-focus`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ])

            if (statsRes.ok) {
                const statsData = await statsRes.json()
                setStats(statsData)
            }

            if (showcaseRes.ok) {
                const showcaseData = await showcaseRes.json()
                setShowcases(showcaseData.data || [])
            }

            if (techRes.ok) {
                const techData = await techRes.json()
                setTechFocus(techData.data || [])
            }
        } catch (error) {
            console.error("Failed to fetch profile statistics:", error)
            toast.error("Error loading profile details")
        } finally {
            setLoading(false)
        }
    }, [getToken])

    useEffect(() => {
        if (isSignedIn) {
            fetchProfileData()
        }
    }, [isSignedIn, fetchProfileData])

    // Calculate total likes user has received across all their submissions
    const totalLikesReceived = showcases.reduce((acc, curr) => acc + (curr.like_count || 0), 0)

    const openEditDialog = (project: UserShowcaseItem) => {
        setEditingProject(project)
        setEditTitle(project.title || "")
        setEditRepoUrl(project.repo_url || "")
        setEditVideoUrl(project.video_url || "")
        setEditDesc(project.project_description || "")
        setEditError("")
        setEditUploadMode("link")
        setEditVideoFile(null)
        setEditOpen(true)
    }

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!editTitle.trim() || !editRepoUrl.trim()) {
            setEditError("Title and Repository URL are required.")
            return
        }

        if (!editRepoUrl.startsWith("https://github.com/")) {
            setEditError("Only GitHub repository URLs are supported.")
            return
        }

        let finalVideoUrl = editVideoUrl.trim()

        setEditError("")
        setEditSubmitting(true)

        try {
            const token = await getToken()
            if (!token) {
                setEditError("Authentication token is required.")
                setEditSubmitting(false)
                return
            }

            // 1. Upload video to Supabase Storage via backend proxy if provided
            if (editUploadMode === "file" && editVideoFile) {
                const formData = new FormData()
                formData.append("video", editVideoFile)

                const uploadResponse = await fetch(`${API_BASE_URL}/api/v1/me/submissions/upload-video`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                })

                if (!uploadResponse.ok) {
                    const uploadData = await uploadResponse.json()
                    setEditError(uploadData.error || "Failed to upload video demo.")
                    setEditSubmitting(false)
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
                    challenge_id: editingProject?.challenge_id || null, // null for open showcase
                    title: editTitle.trim(),
                    repo_url: editRepoUrl.trim(),
                    video_url: finalVideoUrl,
                    description: editDesc.trim()
                })
            })

            if (response.ok) {
                toast.success("Showcase project updated successfully!")
                setEditOpen(false)
                // Reload profile data to display the updated description and values
                fetchProfileData()
            } else {
                const data = await response.json()
                setEditError(data.error || "Failed to update project.")
            }
        } catch (error) {
            console.error("Edit submission error:", error)
            setEditError("Connection error. Please try again.")
        } finally {
            setEditSubmitting(false)
        }
    }

    const handleDeleteProject = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this project showcase? This action cannot be undone.")) {
            return
        }

        try {
            const token = await getToken()
            if (!token) {
                toast.error("Authentication token is required.")
                return
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/me/submissions/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (response.ok) {
                toast.success("Project showcase deleted successfully!")
                // Reload profile data to display the updated description and values
                fetchProfileData()
            } else {
                const data = await response.json()
                toast.error(data.error || "Failed to delete project.")
            }
        } catch (error) {
            console.error("Delete submission error:", error)
            toast.error("Connection error. Please try again.")
        }
    }

    return (
        <div className="min-h-screen pb-12 relative isolate">
            <div className="container mx-auto px-4 pt-8 md:pt-12 space-y-8 max-w-screen-2xl">

                {/* Header */}
                <div className="space-y-2">
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                        Developer Profile
                    </h1>
                    <p className="text-muted-foreground">
                        Your stats, showcase projects, and contribution metrics.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Profile Card */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24">
                            <ProfileCard className="h-auto" />
                        </div>
                    </div>

                    {/* Right Column: Detailed Stats and Showcases */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* Key Metrics Grid */}
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <StatCard
                                    icon={<Zap className="h-5 w-5 text-yellow-500" />}
                                    label="Current Streak"
                                    value={`${stats?.current_streak || 0} Days`}
                                    subtext={stats?.current_streak === stats?.longest_streak ? "Personal best!" : `Best: ${stats?.longest_streak || 0}`}
                                />
                                <StatCard
                                    icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
                                    label="Projects Submitted"
                                    value={`${showcases.length}`}
                                    subtext={`${showcases.filter(s => s.challenge_id).length} Challenges solved`}
                                />
                                <StatCard
                                    icon={<Heart className="h-5 w-5 text-red-500 fill-red-500/20" />}
                                    label="Likes Received"
                                    value={`${totalLikesReceived}`}
                                    subtext="From public showcases"
                                />
                                <StatCard
                                    icon={<Trophy className="h-5 w-5 text-purple-500" />}
                                    label="Total Score"
                                    value={`${stats?.total_score || 0}`}
                                    subtext={stats?.rank ? `Rank #${stats.rank}` : "Unranked"}
                                />
                            </div>
                        )}

                        {/* Contribution Graph */}
                        <div className="h-fit">
                            <ContributionGraph />
                        </div>

                        {/* Technology Focus */}
                        <Card className="bg-card/30 backdrop-blur-sm border-border/50 rounded-3xl">
                            <CardContent className="p-6 space-y-6">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <Code className="h-5 w-5 text-primary" />
                                    Technology Focus
                                </h3>

                                {techFocus.length > 0 ? (
                                    <div className="space-y-4">
                                        {techFocus.map((tech, index) => (
                                            <SkillBar
                                                key={tech.name}
                                                label={tech.name}
                                                percentage={tech.percentage}
                                                count={tech.count}
                                                color={techColors[index % techColors.length]}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Complete challenge solutions to build your technology focus matrix.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {/* My Showcases & Submissions */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">My Project Showcases</h2>
                                <div className="h-px flex-1 bg-border/50 ml-4" />
                            </div>

                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : showcases.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4">
                                    {showcases.map((sub) => (
                                        <Card key={sub.id} className="bg-card/30 backdrop-blur-sm border-border/40 rounded-3xl p-5 flex flex-col justify-between group hover:border-primary/20 transition-all">
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-start gap-2">
                                                    <div>
                                                        <span className="text-[10px] uppercase font-bold tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                                            {sub.challenge_title ? `Challenge Solution: ${sub.challenge_title}` : "Open Showcase"}
                                                        </span>
                                                        <h3 className="text-lg font-bold text-foreground mt-1.5 leading-snug group-hover:text-primary transition-colors">
                                                            {sub.title}
                                                        </h3>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => openEditDialog(sub)}
                                                            className="h-8 px-2.5 rounded-full text-xs text-muted-foreground hover:text-primary hover:bg-primary/5 gap-1.5"
                                                        >
                                                            <Edit3 className="h-3.5 w-3.5" />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeleteProject(sub.id)}
                                                            className="h-8 px-2.5 rounded-full text-xs text-muted-foreground hover:text-red-500 hover:bg-red-500/5 gap-1.5"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </div>

                                                {sub.project_description && (
                                                    <p className="text-sm text-muted-foreground/80 line-clamp-3 leading-relaxed bg-muted/20 p-3.5 rounded-2xl border border-border/20">
                                                        {sub.project_description}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between pt-4 mt-2 border-t border-border/30 gap-3">
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <Heart className="h-4 w-4 text-red-500 fill-red-500/10" />
                                                    <span className="font-semibold text-foreground">{sub.like_count || 0}</span>
                                                    <span>likes received</span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {sub.video_url && (
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:text-red-500 hover:bg-red-500/5" asChild title="Demo Video">
                                                            <a href={sub.video_url} target="_blank" rel="noopener noreferrer">
                                                                <Video className="h-4 w-4" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:text-primary hover:bg-primary/5" asChild title="Github Repo">
                                                        <a href={sub.repo_url} target="_blank" rel="noopener noreferrer">
                                                            <ExternalLink className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 border border-dashed border-border/50 bg-muted/5 rounded-3xl">
                                    <Award className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
                                    <p className="text-muted-foreground text-sm">
                                        No showcases published yet. Participate in challenges or post side projects!
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Dialog Modal */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-md bg-card border border-border/50 rounded-3xl p-6 overflow-hidden">
                    <DialogHeader>
                        <DialogTitle className="font-bold text-lg">Edit Project Details</DialogTitle>
                        <DialogDescription>
                            Modify title, repository link, demo video, or project description.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleEditSubmit} className="space-y-4 mt-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="edit-title" className="text-foreground/80 text-xs font-semibold">Project Title</Label>
                            <Input
                                id="edit-title"
                                placeholder="e.g. My custom startup app"
                                className="bg-muted/30 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                disabled={editSubmitting}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit-repo" className="text-foreground/80 text-xs font-semibold">Repository URL</Label>
                            <div className="relative">
                                <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="edit-repo"
                                    placeholder="https://github.com/username/repo"
                                    className="pl-10 bg-muted/30 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                    value={editRepoUrl}
                                    onChange={(e) => setEditRepoUrl(e.target.value)}
                                    disabled={editSubmitting}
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
                                        onClick={() => setEditUploadMode("link")}
                                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                                            editUploadMode === "link"
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        Link
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setEditUploadMode("file")}
                                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                                            editUploadMode === "file"
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        Upload
                                    </button>
                                </div>
                            </div>

                            {editUploadMode === "link" ? (
                                <div className="relative">
                                    <PlayCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="edit-video"
                                        placeholder="e.g. YouTube, Vimeo or Loom link"
                                        className="pl-10 bg-muted/30 border-border/50 text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                        value={editVideoUrl}
                                        onChange={(e) => setEditVideoUrl(e.target.value)}
                                        disabled={editSubmitting}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {editVideoFile ? (
                                        <div className="flex items-center justify-between p-3.5 bg-muted/20 border border-border/50 rounded-2xl">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Video className="h-4 w-4 text-primary shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-foreground truncate">{editVideoFile.name}</p>
                                                    <p className="text-[10px] text-muted-foreground">
                                                        {(editVideoFile.size / (1024 * 1024)).toFixed(2)} MB
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/5"
                                                onClick={() => setEditVideoFile(null)}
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
                                                    if (file) setEditVideoFile(file)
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
                            <Label htmlFor="edit-desc" className="text-foreground/80 text-xs font-semibold flex items-center gap-1">
                                Description <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                            </Label>
                            <textarea
                                id="edit-desc"
                                placeholder="Describe features, tech stack, configuration, etc..."
                                className="w-full bg-muted/30 border border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl min-h-[90px] p-3 text-sm outline-none focus:border-primary/50"
                                value={editDesc}
                                onChange={(e) => setEditDesc(e.target.value)}
                                disabled={editSubmitting}
                            />
                        </div>

                        {editError && (
                            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-300 flex gap-2 items-start">
                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                <p>{editError}</p>
                            </div>
                        )}

                        <div className="flex gap-2 justify-end pt-3">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl h-11 border-border/50"
                                onClick={() => setEditOpen(false)}
                                disabled={editSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="rounded-xl h-11 bg-primary text-primary-foreground font-bold px-5"
                                disabled={editSubmitting}
                            >
                                {editSubmitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    "Save Changes"
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string, subtext: string }) {
    return (
        <Card className="bg-card/40 backdrop-blur-sm border-border/50 hover:bg-card/60 transition-colors rounded-2xl">
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                    <span className="p-2 bg-background/50 rounded-lg">{icon}</span>
                </div>
                <div>
                    <div className="text-2xl font-bold">{value}</div>
                    <div className="text-xs font-medium text-muted-foreground">{label}</div>
                    <div className="text-[10px] text-primary/80 mt-1">{subtext}</div>
                </div>
            </CardContent>
        </Card>
    )
}

function SkillBar({ label, percentage, count, color }: { label: string, percentage: number, count: number, color: string }) {
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground">{count} challenges</span>
            </div>
            <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                <div
                    className={`h-full ${color} rounded-full transition-all duration-1000`}
                    style={{ width: `${Math.max(percentage, 5)}%` }}
                />
            </div>
        </div>
    )
}
