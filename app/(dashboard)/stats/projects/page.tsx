"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { useAuth } from "@clerk/nextjs"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import {
    ArrowLeft, Search, X, SlidersHorizontal, Loader2, Edit3,
    Trash2, Heart, Github, Video, ExternalLink, Award,
    Play, Terminal, Sparkles, Plus, AlertTriangle, CheckCircle2,
    Share2, PlayCircle, UploadCloud, Upload
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { ProjectModal, ProjectModalSubmission } from "@/components/showcase/ProjectModal"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
const ITEMS_PER_SCROLL = 6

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

function ProjectThumbnail({ videoUrl, title, isNew }: { videoUrl: string; title: string; isNew?: boolean }) {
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
                <div className="absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-br from-slate-900 via-zinc-900 to-black text-white group-hover/thumb:scale-105 transition-transform duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded border border-white/10 text-[11px] font-mono text-primary">
                            <Terminal className="h-3.5 w-3.5" />
                            <span>dev-arena</span>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <div className="text-center py-2">
                        <p className="text-xs font-semibold line-clamp-2 px-2 text-foreground/90">{title}</p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-muted-foreground font-mono">
                        <span>portfolio</span>
                        <span>v2.0</span>
                    </div>
                </div>
            )}

            {hasVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-200 backdrop-blur-[2px]">
                    <div className="h-12 w-12 rounded-full bg-white/95 text-black flex items-center justify-center shadow-xl transform group-hover/thumb:scale-110 transition-transform duration-200">
                        <Play className="h-5 w-5 fill-current ml-0.5 text-black" />
                    </div>
                </div>
            )}

            {isNew && (
                <div className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-black tracking-wider px-2 py-0.5 rounded shadow uppercase">
                    New
                </div>
            )}

            <div className="absolute bottom-2.5 right-2.5 bg-black/85 backdrop-blur-md text-white text-[11px] font-semibold px-2 py-0.5 rounded flex items-center gap-1 border border-white/10 shadow-sm">
                {hasVideo ? (
                    <>
                        <Video className="h-3 w-3 text-red-400" />
                        <span>Demo</span>
                    </>
                ) : (
                    <>
                        <Terminal className="h-3 w-3 text-primary" />
                        <span>Code</span>
                    </>
                )}
            </div>
        </div>
    )
}

const FILTER_TAGS = [
    { id: "all", label: "All Projects" },
    { id: "challenge", label: "Challenge Solutions" },
    { id: "showcase", label: "Open Showcases" },
    { id: "video", label: "With Video Demo" },
    { id: "new", label: "Recently Added" },
]

export default function AllMyProjectsPage() {
    const { getToken, isSignedIn } = useAuth()
    const [allShowcases, setAllShowcases] = useState<UserShowcaseItem[]>([])
    const [loading, setLoading] = useState(true)

    // Filter & Search states
    const [searchInput, setSearchInput] = useState("")
    const [activeTag, setActiveTag] = useState("all")
    const [sortBy, setSortBy] = useState<"newest" | "likes" | "oldest">("newest")

    // Scroll Loading / Infinite Scroll states
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_SCROLL)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const loadMoreRef = useRef<HTMLDivElement>(null)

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

    // Edit modal states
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
    const [selectedProject, setSelectedProject] = useState<ProjectModalSubmission | null>(null)

    const fetchAllShowcases = useCallback(async () => {
        setLoading(true)
        try {
            const token = await getToken()
            if (!token) return

            const res = await fetch(`${API_BASE_URL}/api/v1/me/showcase`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (res.ok) {
                const data = await res.json()
                setAllShowcases(data.data || [])
            } else {
                toast.error("Failed to load your project showcases")
            }
        } catch (error) {
            console.error("Error fetching projects:", error)
            toast.error("Network error loading projects")
        } finally {
            setLoading(false)
        }
    }, [getToken])

    useEffect(() => {
        if (isSignedIn) {
            fetchAllShowcases()
        }
    }, [isSignedIn, fetchAllShowcases])

    // Filter and sort the showcase items
    const filteredShowcases = useMemo(() => {
        let list = [...allShowcases]

        // Search query
        if (searchInput.trim()) {
            const query = searchInput.toLowerCase()
            list = list.filter(s =>
                s.title?.toLowerCase().includes(query) ||
                s.project_description?.toLowerCase().includes(query) ||
                s.challenge_title?.toLowerCase().includes(query)
            )
        }

        // Tag filter
        if (activeTag === "challenge") {
            list = list.filter(s => !!s.challenge_id || !!s.challenge_title)
        } else if (activeTag === "showcase") {
            list = list.filter(s => !s.challenge_id && !s.challenge_title)
        } else if (activeTag === "video") {
            list = list.filter(s => !!s.video_url)
        } else if (activeTag === "new") {
            list = list.filter(s => isRecent(s.created_at))
        }

        // Sorting
        if (sortBy === "likes") {
            list.sort((a, b) => (b.like_count || 0) - (a.like_count || 0))
        } else if (sortBy === "oldest") {
            list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        } else {
            list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        }

        return list
    }, [allShowcases, searchInput, activeTag, sortBy])

    // Sliced items for scroll loading
    const displayedItems = useMemo(() => {
        return filteredShowcases.slice(0, visibleCount)
    }, [filteredShowcases, visibleCount])

    const hasMore = visibleCount < filteredShowcases.length

    // Scroll loader using IntersectionObserver
    useEffect(() => {
        if (!hasMore || isLoadingMore) return

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    setIsLoadingMore(true)
                    // Smoothly reveal next batch
                    setTimeout(() => {
                        setVisibleCount(prev => prev + ITEMS_PER_SCROLL)
                        setIsLoadingMore(false)
                    }, 400)
                }
            },
            { threshold: 0.1, rootMargin: "100px" }
        )

        const currentRef = loadMoreRef.current
        if (currentRef) {
            observer.observe(currentRef)
        }

        return () => {
            if (currentRef) observer.unobserve(currentRef)
        }
    }, [hasMore, isLoadingMore])

    // Reset pagination when search or filters change
    useEffect(() => {
        setVisibleCount(ITEMS_PER_SCROLL)
    }, [searchInput, activeTag, sortBy])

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
                fetchAllShowcases()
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

            if (editUploadMode === "file" && editVideoFile) {
                const formData = new FormData()
                formData.append("video", editVideoFile)

                const uploadResponse = await fetch(`${API_BASE_URL}/api/v1/me/submissions/upload-video`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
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
                    challenge_id: editingProject?.challenge_id || null,
                    title: editTitle.trim(),
                    repo_url: editRepoUrl.trim(),
                    video_url: finalVideoUrl,
                    description: editDesc.trim()
                })
            })

            if (response.ok) {
                toast.success("Showcase project updated successfully!")
                setEditOpen(false)
                fetchAllShowcases()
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
                headers: { Authorization: `Bearer ${token}` }
            })

            if (response.ok) {
                toast.success("Project showcase deleted successfully!")
                fetchAllShowcases()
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
        <div className="min-h-screen pb-16 relative">
            <div className="container mx-auto px-4 pt-8 md:pt-10 max-w-5xl space-y-8">
                {/* Back navigation bar */}
                <div className="flex items-center justify-between">
                    <Button asChild variant="ghost" size="sm" className="rounded-full gap-2 text-muted-foreground hover:text-foreground hover:bg-secondary">
                        <Link href="/stats">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Profile</span>
                        </Link>
                    </Button>

                    <Button onClick={() => setUploadOpen(true)} size="sm" className="rounded-full gap-1.5 bg-primary text-primary-foreground font-semibold shadow-sm cursor-pointer">
                        <Upload className="h-4 w-4" />
                        <span>Upload Showcase</span>
                    </Button>
                </div>

                {/* Page Title Header */}
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                            My Project Showcases
                        </h1>
                        <Badge variant="secondary" className="bg-secondary text-sm px-3 py-1 border border-border font-bold">
                            {allShowcases.length} {allShowcases.length === 1 ? "project" : "projects"}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm md:text-base max-w-2xl">
                        Manage your published software projects, video demonstrations, and verified challenge solutions.
                    </p>
                </div>

                {/* YouTube-style Search & Filters */}
                <div className="space-y-4 pt-2">
                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                        {/* Search Input */}
                        <div className="relative w-full sm:max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                            <Input
                                type="text"
                                placeholder="Search your projects by title, stack..."
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="pl-11 pr-10 bg-secondary/60 border-border h-11 rounded-full text-sm focus-visible:ring-primary/50"
                            />
                            {searchInput && (
                                <button
                                    onClick={() => setSearchInput("")}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        {/* Sort Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="rounded-full h-11 px-4 gap-2 bg-secondary/60 border-border hover:bg-secondary text-foreground text-sm font-semibold self-end sm:self-auto"
                                >
                                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                                    <span>Sort</span>
                                    <span className="text-xs text-muted-foreground uppercase font-mono">
                                        ({sortBy})
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 bg-card border-border rounded-2xl p-1.5 shadow-xl">
                                <DropdownMenuLabel className="text-xs text-muted-foreground font-semibold px-2 py-1">Order By</DropdownMenuLabel>
                                <DropdownMenuItem
                                    onClick={() => setSortBy("newest")}
                                    className={`rounded-xl text-sm font-medium cursor-pointer ${sortBy === "newest" ? "bg-primary text-primary-foreground font-bold" : ""}`}
                                >
                                    Upload date (Newest)
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => setSortBy("likes")}
                                    className={`rounded-xl text-sm font-medium cursor-pointer ${sortBy === "likes" ? "bg-primary text-primary-foreground font-bold" : ""}`}
                                >
                                    Popularity (Most Liked)
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => setSortBy("oldest")}
                                    className={`rounded-xl text-sm font-medium cursor-pointer ${sortBy === "oldest" ? "bg-primary text-primary-foreground font-bold" : ""}`}
                                >
                                    Oldest First
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
                        {FILTER_TAGS.map((tag) => {
                            const isActive = activeTag === tag.id
                            return (
                                <button
                                    key={tag.id}
                                    onClick={() => setActiveTag(tag.id)}
                                    className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap border shadow-xs ${
                                        isActive
                                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                            : "bg-secondary text-secondary-foreground border-border hover:bg-secondary/80 hover:text-foreground"
                                    }`}
                                >
                                    {tag.label}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Main Video List with Scroll Loading */}
                {loading ? (
                    <div className="space-y-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="flex flex-col sm:flex-row gap-5 p-4 rounded-3xl animate-pulse bg-card border border-border">
                                <div className="w-full sm:w-[300px] md:w-[340px] aspect-video rounded-2xl bg-secondary shrink-0" />
                                <div className="flex-1 space-y-3 py-1">
                                    <div className="h-5 w-3/4 bg-secondary rounded-lg" />
                                    <div className="h-3 w-1/3 bg-secondary/70 rounded-md" />
                                    <div className="h-3 w-full bg-secondary/50 rounded-md" />
                                    <div className="h-6 w-24 bg-secondary/60 rounded-md pt-2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : displayedItems.length === 0 ? (
                    <div className="text-center py-16 border border-dashed border-border bg-card rounded-3xl p-8 space-y-4 shadow-sm">
                        <div className="h-16 w-16 rounded-full bg-secondary border border-border flex items-center justify-center mx-auto">
                            <Sparkles className="h-7 w-7 text-primary" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-xl font-bold">No project showcases match your search</h3>
                            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                                Try clearing your search keyword or switching the category filter.
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            className="rounded-full bg-secondary border-border"
                            onClick={() => { setSearchInput(""); setActiveTag("all"); }}
                        >
                            Reset filters
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4 sm:space-y-5">
                        {displayedItems.map((sub) => {
                            const recent = isRecent(sub.created_at)
                            return (
                                <div
                                    key={sub.id}
                                    onClick={() => setSelectedProject(sub)}
                                    className="group flex flex-col sm:flex-row gap-4 sm:gap-6 p-3.5 sm:p-4 rounded-3xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/40 hover:bg-card/90 transition-all duration-200 cursor-pointer"
                                >
                                    {/* Left 16:9 Thumbnail (YouTube style) */}
                                    <div className="w-full sm:w-[280px] md:w-[340px] lg:w-[360px] aspect-video shrink-0 rounded-2xl overflow-hidden">
                                        <ProjectThumbnail videoUrl={sub.video_url} title={sub.title} isNew={recent} />
                                    </div>

                                    {/* Right Project Details */}
                                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                        <div className="space-y-2">
                                            {/* Top Row: Type Badge + Management Controls */}
                                            <div className="flex justify-between items-start gap-2">
                                                <span className="text-[10px] uppercase font-bold tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                                                    {sub.challenge_title ? `Challenge: ${sub.challenge_title}` : "Open Showcase"}
                                                </span>

                                                <div className="flex items-center gap-1.5 shrink-0">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            openEditDialog(sub)
                                                        }}
                                                        className="h-8 px-2.5 rounded-full text-xs text-muted-foreground hover:text-primary hover:bg-primary/10 gap-1.5 font-semibold"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                        <span>Edit</span>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleDeleteProject(sub.id)
                                                        }}
                                                        className="h-8 px-2.5 rounded-full text-xs text-muted-foreground hover:text-red-500 hover:bg-red-500/10 gap-1.5 font-semibold"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        <span>Delete</span>
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Title */}
                                            <h3 className="text-base sm:text-lg md:text-xl font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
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
                                                    <Button variant="outline" size="sm" asChild className="h-8 text-xs rounded-full px-3 gap-1.5 bg-secondary border-border hover:bg-secondary/80">
                                                        <a href={sub.repo_url} target="_blank" rel="noopener noreferrer">
                                                            <Github className="h-3.5 w-3.5" />
                                                            GitHub Repo
                                                        </a>
                                                    </Button>
                                                )}
                                                {sub.video_url && (
                                                    <Button variant="outline" size="sm" asChild className="h-8 text-xs rounded-full px-3 gap-1.5 bg-secondary border-border hover:bg-secondary/80 text-red-400">
                                                        <a href={sub.video_url} target="_blank" rel="noopener noreferrer">
                                                            <Video className="h-3.5 w-3.5" />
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

                        {/* Intersection Observer Sentinel for Infinite Scroll Loading */}
                        {hasMore && (
                            <div ref={loadMoreRef} className="flex flex-col items-center justify-center py-6 gap-2">
                                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                <span className="text-xs text-muted-foreground">Loading more projects as you scroll...</span>
                            </div>
                        )}

                        {!hasMore && displayedItems.length > 0 && (
                            <p className="text-center text-xs text-muted-foreground/50 pt-6">
                                You&apos;ve reached the end · Showing all {displayedItems.length} projects
                            </p>
                        )}
                    </div>
                )}

                {/* Edit Modal */}
                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogContent className="max-w-md bg-card border border-border rounded-3xl p-6 overflow-hidden shadow-2xl">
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
                                    className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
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
                                        className="pl-10 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                        value={editRepoUrl}
                                        onChange={(e) => setEditRepoUrl(e.target.value)}
                                        disabled={editSubmitting}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label className="text-foreground/80 text-xs font-semibold">
                                        Video Demo <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                                    </Label>
                                    <div className="flex gap-1.5 bg-secondary p-0.5 rounded-lg border border-border">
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
                                            placeholder="e.g. YouTube, Vimeo, Loom or direct link"
                                            className="pl-10 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                            value={editVideoUrl}
                                            onChange={(e) => setEditVideoUrl(e.target.value)}
                                            disabled={editSubmitting}
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {editVideoFile ? (
                                            <div className="flex items-center justify-between p-3.5 bg-secondary/60 border border-border rounded-2xl">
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
                                                    className="h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                                                    onClick={() => setEditVideoFile(null)}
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
                                                        if (file) setEditVideoFile(file)
                                                    }}
                                                />
                                                <UploadCloud className="h-7 w-7 text-muted-foreground group-hover:text-primary transition-colors mb-1" />
                                                <p className="text-xs font-semibold text-foreground">Choose new video file</p>
                                                <p className="text-[10px] text-muted-foreground mt-0.5">MP4, WebM or MOV (Max 100MB)</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="edit-desc" className="text-foreground/80 text-xs font-semibold">Description</Label>
                                <textarea
                                    id="edit-desc"
                                    placeholder="Describe features, tech stack, architecture..."
                                    className="w-full bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground rounded-xl min-h-[90px] p-3 text-sm outline-none focus:border-primary"
                                    value={editDesc}
                                    onChange={(e) => setEditDesc(e.target.value)}
                                    disabled={editSubmitting}
                                />
                            </div>

                            {editError && (
                                <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive flex gap-2 items-start">
                                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                    <p>{editError}</p>
                                </div>
                            )}

                            <div className="flex gap-2 justify-end pt-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="rounded-xl h-11 border-border bg-secondary hover:bg-secondary/80"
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
                                            Saving...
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
                                <Label htmlFor="upload-title-proj" className="text-foreground/80 text-xs font-semibold">Project Title</Label>
                                <Input
                                    id="upload-title-proj"
                                    placeholder="e.g. AI-Powered Code Reviewer"
                                    className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground h-10 rounded-xl text-sm"
                                    value={uploadTitle}
                                    onChange={(e) => setUploadTitle(e.target.value)}
                                    disabled={uploadSubmitting}
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="upload-repo-proj" className="text-foreground/80 text-xs font-semibold">Repository URL</Label>
                                <div className="relative">
                                    <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="upload-repo-proj"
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
                                            id="upload-video-proj"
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
                                <Label htmlFor="upload-desc-proj" className="text-foreground/80 text-xs font-semibold flex items-center gap-1">
                                    Description <span className="text-muted-foreground font-normal text-[10px]">(Optional)</span>
                                </Label>
                                <textarea
                                    id="upload-desc-proj"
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

                {/* Video / Project Modal */}
                <ProjectModal
                    sub={selectedProject}
                    open={!!selectedProject}
                    onClose={() => setSelectedProject(null)}
                />
            </div>
        </div>
    )
}
