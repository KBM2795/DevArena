"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { ProfileCard } from "@/components/dashboard/ProfileCard"
import { ContributionGraph } from "@/components/dashboard/ContributionGraph"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Activity, Zap, CheckCircle2, Trophy, Code, Loader2, Edit3, Heart, ExternalLink, Video, Award, AlertTriangle, PlayCircle, Github, UploadCloud, Trash2, Play, Terminal, Sparkles, Plus, ArrowRight, Upload } from "lucide-react"
import Link from "next/link"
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

// ─── Video & Date utilities ────────────────────────────────────────────────

function extractYouTubeId(url: string): string | null {
    const m = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s?#]+)/)
    return m ? m[1] : null
}

function getThumbnailUrl(url: string): string | null {
    if (!url) return null
    const yt = extractYouTubeId(url)
    if (yt) return `https://img.youtube.com/vi/${yt}/hqdefault.jpg`
    return null
}

function isDirectVideo(url: string): boolean {
    return /\.(mp4|webm|mov|avi)(\?|$)/i.test(url || "")
}

function isRecent(dateStr: string): boolean {
    const diff = Date.now() - new Date(dateStr).getTime()
    return diff < 7 * 24 * 60 * 60 * 1000
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return "just now"
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    if (days < 30) return `${days}d ago`
    const months = Math.floor(days / 30)
    if (months < 12) return `${months}mo ago`
    return `${Math.floor(months / 12)}y ago`
}

function ProfileProjectThumbnail({ videoUrl, title, isNew }: { videoUrl: string; title: string; isNew?: boolean }) {
    const thumb = getThumbnailUrl(videoUrl)
    const hasVideo = !!videoUrl
    const [imgErr, setImgErr] = useState(false)
    const [hovered, setHovered] = useState(false)
    const videoRef = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        if (!videoRef.current) return
        if (hovered) {
            videoRef.current.play().catch(() => {})
        } else {
            videoRef.current.pause()
            videoRef.current.currentTime = 0
        }
    }, [hovered])

    const showImg = thumb && !imgErr

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="relative w-full h-full bg-secondary rounded-2xl overflow-hidden cursor-pointer group/thumb border border-border/50"
        >
            {showImg ? (
                <img
                    src={thumb}
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-300"
                    onError={() => setImgErr(true)}
                />
            ) : isDirectVideo(videoUrl) ? (
                <video
                    ref={videoRef}
                    src={videoUrl}
                    preload="metadata"
                    muted
                    playsInline
                    loop
                    className="absolute inset-0 w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-300"
                />
            ) : (
                <div className="absolute inset-0 flex flex-col justify-between p-3.5 bg-gradient-to-br from-slate-900 via-zinc-900 to-black text-white group-hover/thumb:scale-105 transition-transform duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2 py-0.5 rounded border border-white/10 text-[10px] font-mono text-primary">
                            <Terminal className="h-3 w-3" />
                            <span>dev-arena</span>
                        </div>
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <div className="text-center py-1">
                        <p className="text-xs font-semibold line-clamp-2 px-1 text-foreground/90">{title}</p>
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-muted-foreground font-mono">
                        <span>showcase</span>
                        <span>v2.0</span>
                    </div>
                </div>
            )}

            {hasVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-200 backdrop-blur-[2px]">
                    <div className="h-11 w-11 rounded-full bg-white/95 text-black flex items-center justify-center shadow-xl transform group-hover/thumb:scale-110 transition-transform duration-200">
                        <Play className="h-5 w-5 fill-current ml-0.5 text-black" />
                    </div>
                </div>
            )}

            {isNew && (
                <div className="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded shadow uppercase">
                    New
                </div>
            )}

            <div className="absolute bottom-2 right-2 bg-black/85 backdrop-blur-md text-white text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 border border-white/10">
                {hasVideo ? (
                    <>
                        <Video className="h-2.5 w-2.5 text-red-400" />
                        <span>Demo</span>
                    </>
                ) : (
                    <>
                        <Code className="h-2.5 w-2.5 text-primary" />
                        <span>Code</span>
                    </>
                )}
            </div>
        </div>
    )
}

export default function ProfileStatsPage() {
    const { getToken, isSignedIn } = useAuth()
    const [stats, setStats] = useState<UserStats | null>(null)
    const [showcases, setShowcases] = useState<UserShowcaseItem[]>([])
    const [techFocus, setTechFocus] = useState<TechFocus[]>([])
    const [loading, setLoading] = useState(true)

    // Upload Modal states
    const [uploadOpen, setUploadOpen] = useState(false)
    const [uploadTitle, setUploadTitle] = useState("")
    const [uploadRepoUrl, setUploadRepoUrl] = useState("")
    const [uploadVideoUrl, setUploadVideoUrl] = useState("")
    const [uploadDesc, setUploadDesc] = useState("")
    const [uploadSubmitting, setUploadSubmitting] = useState(false)
    const [uploadError, setUploadError] = useState("")
    const [uploadUploadMode, setUploadUploadMode] = useState<"link" | "file">("link")
    const [uploadVideoFile, setUploadVideoFile] = useState<File | null>(null)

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

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!uploadTitle.trim() || !uploadRepoUrl.trim()) {
            setUploadError("Title and Repository URL are required.")
            return
        }

        if (!uploadRepoUrl.startsWith("https://github.com/")) {
            setUploadError("Only GitHub repository URLs are supported.")
            return
        }

        let finalVideoUrl = uploadVideoUrl.trim()
        setUploadError("")
        setUploadSubmitting(true)

        try {
            const token = await getToken()
            if (!token) {
                setUploadError("Please sign in to upload showcase.")
                setUploadSubmitting(false)
                return
            }

            if (uploadUploadMode === "file" && uploadVideoFile) {
                const formData = new FormData()
                formData.append("video", uploadVideoFile)

                const uploadResponse = await fetch(`${API_BASE_URL}/api/v1/me/submissions/upload-video`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    body: formData
                })

                if (!uploadResponse.ok) {
                    const uploadData = await uploadResponse.json()
                    setUploadError(uploadData.error || "Failed to upload video demo.")
                    setUploadSubmitting(false)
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
                    challenge_id: null,
                    title: uploadTitle.trim(),
                    repo_url: uploadRepoUrl.trim(),
                    video_url: finalVideoUrl,
                    description: uploadDesc.trim()
                })
            })

            if (response.ok) {
                toast.success("Showcase project uploaded successfully!")
                setUploadOpen(false)
                setUploadTitle("")
                setUploadRepoUrl("")
                setUploadVideoUrl("")
                setUploadDesc("")
                setUploadVideoFile(null)
                fetchProfileData()
            } else {
                const data = await response.json()
                setUploadError(data.error || "Failed to upload showcase project.")
            }
        } catch (error) {
            console.error("Upload error:", error)
            setUploadError("Connection error. Please try again.")
        } finally {
            setUploadSubmitting(false)
        }
    }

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
                    {/* Left Column: Profile Card + Key Metrics Stats + Technology Focus */}
                    <div className="lg:col-span-4 space-y-6">
                        <ProfileCard className="h-auto" />

                        {/* Key Metrics Grid (Moved to Left below Profile Card) */}
                        {loading ? (
                            <div className="flex items-center justify-center py-6 bg-card border border-border rounded-3xl">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3">
                                <StatCard
                                    icon={<Zap className="h-4 w-4 text-yellow-500" />}
                                    label="Current Streak"
                                    value={`${stats?.current_streak || 0}d`}
                                    subtext={stats?.current_streak === stats?.longest_streak ? "Personal best!" : `Best: ${stats?.longest_streak || 0}d`}
                                />
                                <StatCard
                                    icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
                                    label="Projects"
                                    value={`${showcases.length}`}
                                    subtext={`${showcases.filter(s => s.challenge_id).length} Solved`}
                                />
                                <StatCard
                                    icon={<Heart className="h-4 w-4 text-red-500 fill-red-500/20" />}
                                    label="Likes Received"
                                    value={`${totalLikesReceived}`}
                                    subtext="From showcase"
                                />
                                <StatCard
                                    icon={<Trophy className="h-4 w-4 text-purple-500" />}
                                    label="Total Score"
                                    value={`${stats?.total_score || 0}`}
                                    subtext={stats?.rank ? `Rank #${stats.rank}` : "Unranked"}
                                />
                            </div>
                        )}

                        {/* Technology Focus Matrix */}
                        <Card className="bg-card border-border rounded-3xl shadow-sm">
                            <CardContent className="p-5 space-y-5">
                                <h3 className="font-bold text-base flex items-center gap-2">
                                    <Code className="h-4 w-4 text-primary" />
                                    Technology Focus
                                </h3>

                                {techFocus.length > 0 ? (
                                    <div className="space-y-3.5">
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
                                    <p className="text-xs text-muted-foreground italic">
                                        Complete challenge solutions to build your technology focus matrix.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Contribution Graph + 4 Latest Showcases */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Contribution Graph */}
                        <div className="h-fit">
                            <ContributionGraph />
                        </div>

                        {/* My Showcases & Submissions (Shows only 4 latest videos + Show All button) */}
                        <div className="space-y-5">
                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <div className="flex items-center gap-2.5">
                                    <h2 className="text-xl font-bold">Latest Project Showcases</h2>
                                    <Badge variant="secondary" className="bg-secondary text-xs px-2.5 py-0.5 border border-border font-semibold">
                                        {showcases.length}
                                    </Badge>
                                </div>
                                <div className="h-px flex-1 bg-border/50 ml-4 hidden sm:block" />
                                <div className="flex items-center gap-2">
                                    {showcases.length > 0 && (
                                        <Button asChild variant="outline" size="sm" className="rounded-full gap-1.5 bg-secondary border-border hover:bg-secondary/80 text-xs font-semibold">
                                            <Link href="/stats/projects">
                                                <span>Show All ({showcases.length})</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                    )}
                                    <Button onClick={() => setUploadOpen(true)} size="sm" className="rounded-full gap-1.5 bg-primary text-primary-foreground text-xs font-semibold shadow-sm cursor-pointer">
                                        <Upload className="h-3.5 w-3.5" />
                                        <span>Upload Showcase</span>
                                    </Button>
                                </div>
                            </div>

                            {loading ? (
                                <div className="space-y-4">
                                    {Array.from({ length: 2 }).map((_, i) => (
                                        <div key={i} className="flex flex-col sm:flex-row gap-4 p-4 rounded-3xl animate-pulse bg-card border border-border">
                                            <div className="w-full sm:w-[260px] md:w-[300px] aspect-video rounded-2xl bg-secondary shrink-0" />
                                            <div className="flex-1 space-y-3 py-1">
                                                <div className="h-5 w-3/4 bg-secondary rounded-lg" />
                                                <div className="h-3 w-1/3 bg-secondary/70 rounded-md" />
                                                <div className="h-3 w-full bg-secondary/50 rounded-md" />
                                                <div className="h-6 w-24 bg-secondary/60 rounded-md pt-2" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : showcases.length > 0 ? (
                                <div className="space-y-4">
                                    {showcases.slice(0, 4).map((sub) => {
                                        const recent = isRecent(sub.created_at)
                                        return (
                                            <div
                                                key={sub.id}
                                                className="group flex flex-col sm:flex-row gap-4 sm:gap-5 p-3.5 sm:p-4 rounded-3xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/40 hover:bg-card/90 transition-all duration-200"
                                            >
                                                {/* Left 16:9 Thumbnail (YouTube style) */}
                                                <div className="w-full sm:w-[260px] md:w-[300px] lg:w-[320px] aspect-video shrink-0 rounded-2xl overflow-hidden">
                                                    <ProfileProjectThumbnail videoUrl={sub.video_url} title={sub.title} isNew={recent} />
                                                </div>

                                                {/* Right Project Details */}
                                                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                                    <div className="space-y-2">
                                                        {/* Top Row: Type Badge + Management Controls */}
                                                        <div className="flex justify-between items-start gap-2">
                                                            <span className="text-[10px] uppercase font-bold tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                                                                {sub.challenge_title ? `Challenge: ${sub.challenge_title}` : "Open Showcase"}
                                                            </span>

                                                            <div className="flex items-center gap-1 shrink-0">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => openEditDialog(sub)}
                                                                    className="h-7 px-2.5 rounded-full text-xs text-muted-foreground hover:text-primary hover:bg-primary/10 gap-1 font-semibold"
                                                                >
                                                                    <Edit3 className="h-3 w-3" />
                                                                    <span>Edit</span>
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleDeleteProject(sub.id)}
                                                                    className="h-7 px-2.5 rounded-full text-xs text-muted-foreground hover:text-red-500 hover:bg-red-500/10 gap-1 font-semibold"
                                                                >
                                                                    <Trash2 className="h-3 w-3" />
                                                                    <span>Delete</span>
                                                                </Button>
                                                            </div>
                                                        </div>

                                                        {/* Title */}
                                                        <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
                                                            {sub.title}
                                                        </h3>

                                                        {/* Meta line */}
                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1 font-medium">
                                                                <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
                                                                {sub.like_count || 0} {sub.like_count === 1 ? "like" : "likes"}
                                                            </span>
                                                            <span>•</span>
                                                            <span>{timeAgo(sub.created_at)}</span>
                                                        </div>

                                                        {/* Description */}
                                                        {sub.project_description && (
                                                            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                                                                {sub.project_description}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Bottom Row Badges & Links */}
                                                    <div className="flex items-center justify-between gap-3 pt-3 mt-2 border-t border-border/40 flex-wrap">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            {sub.repo_url && (
                                                                <Button variant="outline" size="sm" asChild className="h-7 text-xs rounded-full px-2.5 gap-1 bg-secondary border-border hover:bg-secondary/80">
                                                                    <a href={sub.repo_url} target="_blank" rel="noopener noreferrer">
                                                                        <Github className="h-3 w-3" />
                                                                        GitHub Repo
                                                                    </a>
                                                                </Button>
                                                            )}
                                                            {sub.video_url && (
                                                                <Button variant="outline" size="sm" asChild className="h-7 text-xs rounded-full px-2.5 gap-1 bg-secondary border-border hover:bg-secondary/80 text-red-400">
                                                                    <a href={sub.video_url} target="_blank" rel="noopener noreferrer">
                                                                        <Video className="h-3 w-3" />
                                                                        Watch Demo
                                                                    </a>
                                                                </Button>
                                                            )}
                                                        </div>

                                                        <span className="text-[11px] text-muted-foreground/70 font-mono">
                                                            ID: {sub.id.substring(0, 8)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}

                                    {/* Show All Projects CTA Button if more than 4 items */}
                                    {showcases.length > 4 && (
                                        <div className="pt-2">
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="w-full rounded-2xl h-12 border-border bg-secondary hover:bg-secondary/80 font-bold gap-2 text-foreground shadow-sm"
                                            >
                                                <Link href="/stats/projects">
                                                    <span>Show All {showcases.length} Projects with Infinite Scroll</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-14 border border-dashed border-border bg-card rounded-3xl p-6 space-y-3 shadow-sm">
                                    <div className="h-14 w-14 rounded-full bg-secondary border border-border flex items-center justify-center mx-auto">
                                        <Sparkles className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-bold">No showcases published yet</h3>
                                        <p className="text-muted-foreground text-sm max-w-md mx-auto">
                                            Publish your open source projects, challenge solutions, and video demos to build your verified engineering portfolio.
                                        </p>
                                    </div>
                                    <Button onClick={() => setUploadOpen(true)} className="rounded-full bg-primary text-primary-foreground text-sm font-semibold gap-1.5 shadow-sm cursor-pointer">
                                        <Upload className="h-4 w-4" />
                                        <span>Upload Showcase</span>
                                    </Button>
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

            {/* Upload Showcase Dialog Modal */}
            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogContent className="max-w-md bg-card border border-border rounded-3xl p-6 overflow-hidden shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="font-bold text-lg">Upload a Project Showcase</DialogTitle>
                        <DialogDescription>
                            Share your side project, full-stack app, or open-source software with the developer community.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUploadSubmit} className="space-y-4 mt-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="upload-title" className="text-foreground/80 text-xs font-semibold">Project Title</Label>
                            <Input
                                id="upload-title"
                                placeholder="e.g. AI-Powered Code Reviewer"
                                className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                value={uploadTitle}
                                onChange={(e) => setUploadTitle(e.target.value)}
                                disabled={uploadSubmitting}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="upload-repo" className="text-foreground/80 text-xs font-semibold">Repository URL</Label>
                            <div className="relative">
                                <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="upload-repo"
                                    placeholder="https://github.com/username/repo"
                                    className="pl-10 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                    value={uploadRepoUrl}
                                    onChange={(e) => setUploadRepoUrl(e.target.value)}
                                    disabled={uploadSubmitting}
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
                                        onClick={() => setUploadUploadMode("link")}
                                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                                            uploadUploadMode === "link"
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        Link
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setUploadUploadMode("file")}
                                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                                            uploadUploadMode === "file"
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        Upload
                                    </button>
                                </div>
                            </div>

                            {uploadUploadMode === "link" ? (
                                <div className="relative">
                                    <PlayCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="upload-video"
                                        placeholder="e.g. YouTube, Vimeo, Loom or direct video link"
                                        className="pl-10 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                        value={uploadVideoUrl}
                                        onChange={(e) => setUploadVideoUrl(e.target.value)}
                                        disabled={uploadSubmitting}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {uploadVideoFile ? (
                                        <div className="flex items-center justify-between p-3.5 bg-secondary/60 border border-border rounded-2xl">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Video className="h-4 w-4 text-primary shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-foreground truncate">{uploadVideoFile.name}</p>
                                                    <p className="text-[10px] text-muted-foreground">
                                                        {(uploadVideoFile.size / (1024 * 1024)).toFixed(2)} MB
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                                                onClick={() => setUploadVideoFile(null)}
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
                                                    if (file) setUploadVideoFile(file)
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
                            <Label htmlFor="upload-desc" className="text-foreground/80 text-xs font-semibold flex items-center gap-1">
                                Description <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                            </Label>
                            <textarea
                                id="upload-desc"
                                placeholder="Describe features, tech stack, architecture, deployment..."
                                className="w-full bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground rounded-xl min-h-[90px] p-3 text-sm outline-none focus:border-primary"
                                value={uploadDesc}
                                onChange={(e) => setUploadDesc(e.target.value)}
                                disabled={uploadSubmitting}
                            />
                        </div>

                        {uploadError && (
                            <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex gap-2 items-start">
                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                <p>{uploadError}</p>
                            </div>
                        )}

                        <div className="flex gap-2 justify-end pt-3">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl h-11 border-border bg-secondary hover:bg-secondary/80"
                                onClick={() => setUploadOpen(false)}
                                disabled={uploadSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="rounded-xl h-11 bg-primary text-primary-foreground font-bold px-5"
                                disabled={uploadSubmitting}
                            >
                                {uploadSubmitting ? (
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
        </div>
    )
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string, subtext: string }) {
    return (
        <Card className="bg-card border-border hover:border-primary/40 hover:bg-card/90 transition-colors rounded-2xl shadow-sm">
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                <div className="flex items-center justify-between">
                    <span className="p-2 bg-secondary border border-border/50 rounded-lg">{icon}</span>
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
