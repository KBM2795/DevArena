"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useAuth } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
    Loader2, Heart, MessageSquare, ExternalLink, Play,
    Search, X, ChevronDown, Code2, Award, Github
} from "lucide-react"
import { ProjectComments } from "@/components/showcase/ProjectComments"
import { toast } from "sonner"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
const PAGE_SIZE = 15

interface SubmissionDetail {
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

interface ShowcaseGridProps {
    challengeId?: string
}

// ─── Video URL utilities ────────────────────────────────────────────────────

function extractYouTubeId(url: string): string | null {
    const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s?#]+)/)
    return m ? m[1] : null
}

function extractVimeoId(url: string): string | null {
    const m = url.match(/vimeo\.com\/(\d+)/)
    return m ? m[1] : null
}

function extractLoomId(url: string): string | null {
    const m = url.match(/loom\.com\/share\/([^?]+)/)
    return m ? m[1] : null
}

function getThumbnailUrl(url: string): string | null {
    if (!url) return null
    const yt = extractYouTubeId(url)
    if (yt) return `https://img.youtube.com/vi/${yt}/mqdefault.jpg`
    return null
}

function getEmbedUrl(url: string): string | null {
    if (!url) return null
    const yt = extractYouTubeId(url)
    if (yt) return `https://www.youtube.com/embed/${yt}?autoplay=1&rel=0`
    const vm = extractVimeoId(url)
    if (vm) return `https://player.vimeo.com/video/${vm}?autoplay=1`
    const loom = extractLoomId(url)
    if (loom) return `https://www.loom.com/embed/${loom}?autoplay=1`
    return null
}

function isDirectVideo(url: string): boolean {
    return /\.(mp4|webm|mov|avi)(\?|$)/i.test(url)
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

// ─── Skeleton card ──────────────────────────────────────────────────────────

function SkeletonRow() {
    return (
        <div className="flex gap-4 p-4 animate-pulse">
            <div className="w-48 sm:w-56 md:w-64 aspect-video rounded-2xl bg-muted/60 shrink-0" />
            <div className="flex-1 space-y-3 py-1">
                <div className="h-4 w-3/4 bg-muted/60 rounded-full" />
                <div className="h-3 w-1/2 bg-muted/40 rounded-full" />
                <div className="h-3 w-full bg-muted/30 rounded-full" />
                <div className="h-3 w-5/6 bg-muted/25 rounded-full" />
                <div className="flex gap-3 pt-1">
                    <div className="h-3 w-12 bg-muted/40 rounded-full" />
                    <div className="h-3 w-12 bg-muted/30 rounded-full" />
                </div>
            </div>
        </div>
    )
}

// ─── Thumbnail component ────────────────────────────────────────────────────

function Thumbnail({ videoUrl, title }: { videoUrl: string; title: string }) {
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
            className="relative w-full h-full bg-gradient-to-br from-muted/80 to-muted/30 rounded-2xl overflow-hidden cursor-pointer"
        >
            {showImg ? (
                <img
                    src={thumb}
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
            ) : (
                /* Fallback placeholder */
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white">
                    <Play className="h-8 w-8 text-primary animate-pulse" />
                    <p className="text-[10px] text-muted-foreground text-center line-clamp-2 font-medium px-4">{title}</p>
                </div>
            )}

            {/* Play overlay — only if video exists */}
            {hasVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="h-12 w-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-200">
                        <Play className="h-5 w-5 text-black fill-black ml-0.5" />
                    </div>
                </div>
            )}

            {/* Duration badge / "No video" badge */}
            {!hasVideo && (
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                    Code Only
                </div>
            )}
        </div>
    )
}

// ─── Video Player ───────────────────────────────────────────────────────────

function VideoPlayer({ videoUrl }: { videoUrl: string }) {
    const embedUrl = getEmbedUrl(videoUrl)

    if (embedUrl) {
        return (
            <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden">
                <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        )
    }

    if (isDirectVideo(videoUrl)) {
        return (
            <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden">
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video
                    src={videoUrl}
                    controls
                    autoPlay
                    className="w-full h-full"
                />
            </div>
        )
    }

    // Fallback: external link
    return (
        <div className="w-full aspect-video bg-muted/30 rounded-2xl flex flex-col items-center justify-center gap-3 border border-border/40">
            <Play className="h-12 w-12 text-muted-foreground/40" />
            <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline font-medium"
            >
                Open Video Demo →
            </a>
        </div>
    )
}

// ─── Expandable Description Component ────────────────────────────────────────

function ExpandableDescription({ text }: { text: string }) {
    const [isExpanded, setIsExpanded] = useState(false)
    const isLong = text.length > 250

    if (!isLong) {
        return (
            <div className="bg-muted/20 border border-border/30 rounded-2xl p-4">
                <p className="text-sm text-foreground/80 whitespace-pre-line leading-relaxed">
                    {text}
                </p>
            </div>
        )
    }

    return (
        <div className="bg-muted/20 border border-border/30 rounded-2xl p-4 space-y-2">
            <p className={`text-sm text-foreground/80 whitespace-pre-line leading-relaxed ${!isExpanded ? "line-clamp-3" : ""}`}>
                {text}
            </p>
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-xs font-semibold text-primary hover:underline transition-all block focus:outline-none"
            >
                {isExpanded ? "Show less" : "Show more"}
            </button>
        </div>
    )
}

// ─── Project Detail Modal ───────────────────────────────────────────────────

function ProjectModal({
    sub,
    open,
    onClose,
    onLike,
}: {
    sub: SubmissionDetail | null
    open: boolean
    onClose: () => void
    onLike: (id: string) => void
}) {
    if (!sub) return null

    const hasVideo = !!sub.video_url

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl w-full p-0 bg-card border border-border/50 rounded-3xl overflow-hidden max-h-[95vh] flex flex-col">
                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                    {/* Video player */}
                    {hasVideo && (
                        <div className="bg-black rounded-t-3xl overflow-hidden">
                            <VideoPlayer videoUrl={sub.video_url} />
                        </div>
                    )}

                    <div className="p-6 space-y-5">
                        {/* Title + challenge badge */}
                        <div className="space-y-2">
                            <DialogTitle className="text-xl font-bold leading-snug">
                                {sub.title || "Untitled Project"}
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                Project showcase by {sub.display_name || sub.username}. View video demo, details and leave feedback.
                            </DialogDescription>
                            {sub.challenge_title && (
                                <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-full">
                                    <Award className="h-3 w-3" />
                                    Challenge: {sub.challenge_title}
                                </span>
                            )}
                        </div>

                        {/* Creator + date row */}
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9 ring-2 ring-border/50">
                                    <AvatarImage src={sub.avatar_url} />
                                    <AvatarFallback className="text-xs font-bold">
                                        {sub.display_name?.substring(0, 2).toUpperCase() || "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm font-semibold">{sub.display_name || sub.username || "Anonymous"}</p>
                                    <p className="text-xs text-muted-foreground">@{sub.username || "unknown"} · {timeAgo(sub.created_at)}</p>
                                </div>
                            </div>

                            {/* Action buttons */}
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onLike(sub.id)}
                                    className={`rounded-full h-9 px-4 gap-2 font-semibold transition-all border ${
                                        sub.user_has_liked
                                            ? "bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20"
                                            : "border-border/50 hover:border-red-500/30 hover:text-red-500 hover:bg-red-500/5"
                                    }`}
                                >
                                    <Heart className={`h-4 w-4 ${sub.user_has_liked ? "fill-current" : ""}`} />
                                    <span>{sub.like_count}</span>
                                </Button>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="rounded-full h-9 px-4 gap-2 border-border/50 hover:border-primary/30 hover:text-primary hover:bg-primary/5 font-semibold"
                                >
                                    <a href={sub.repo_url} target="_blank" rel="noopener noreferrer">
                                        <Github className="h-4 w-4" />
                                        <span>Code</span>
                                    </a>
                                </Button>

                                {sub.video_url && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                        className="rounded-full h-9 px-4 gap-2 border-border/50 hover:border-border font-semibold"
                                    >
                                        <a href={sub.video_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            <span>Open</span>
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        {sub.project_description && (
                            <ExpandableDescription text={sub.project_description} />
                        )}

                        {/* Divider */}
                        <div className="border-t border-border/40" />

                        {/* Comments */}
                        <ProjectComments submissionId={sub.id} />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ─── Submission row card (YouTube-style) ────────────────────────────────────

function SubmissionRow({
    sub,
    onClick,
}: {
    sub: SubmissionDetail
    onClick: () => void
}) {
    return (
        <div
            onClick={onClick}
            className="flex flex-col sm:flex-row gap-4 p-3 rounded-2xl hover:bg-muted/30 cursor-pointer transition-all duration-150 group"
        >
            {/* Thumbnail */}
            <div className="w-full sm:w-44 md:w-52 lg:w-60 aspect-video shrink-0 rounded-xl overflow-hidden">
                <Thumbnail videoUrl={sub.video_url} title={sub.title} />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 py-0.5 flex flex-col gap-1.5">
                {/* Title */}
                <h3 className="font-semibold text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {sub.title || "Untitled Project"}
                </h3>

                {/* Creator */}
                <div className="flex items-center gap-2">
                    <Avatar className="h-5 w-5 shrink-0">
                        <AvatarImage src={sub.avatar_url} />
                        <AvatarFallback className="text-[9px]">
                            {sub.display_name?.substring(0, 2).toUpperCase() || "U"}
                        </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground truncate">
                        {sub.display_name || sub.username || "Anonymous"}
                    </span>
                    <span className="text-xs text-muted-foreground/50">·</span>
                    <span className="text-xs text-muted-foreground shrink-0">{timeAgo(sub.created_at)}</span>
                </div>

                {/* Challenge badge */}
                {sub.challenge_title && (
                    <span className="self-start inline-flex items-center gap-1 text-[10px] bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                        <Award className="h-2.5 w-2.5" />
                        {sub.challenge_title}
                    </span>
                )}

                {/* Description */}
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {sub.project_description || "No description provided."}
                </p>

                {/* Stats */}
                <div className="flex items-center gap-3 mt-auto pt-1">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Heart className={`h-3.5 w-3.5 ${sub.user_has_liked ? "fill-red-500 text-red-500" : ""}`} />
                        {sub.like_count}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageSquare className="h-3.5 w-3.5" />
                        Discuss
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                        <Code2 className="h-3.5 w-3.5" />
                        View Code
                    </span>
                </div>
            </div>
        </div>
    )
}

// ─── Main component ─────────────────────────────────────────────────────────

export function ShowcaseGrid({ challengeId }: ShowcaseGridProps) {
    const { getToken, isSignedIn } = useAuth()

    const [searchInput, setSearchInput] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const debounceTimer = useRef<NodeJS.Timeout | null>(null)

    const [submissions, setSubmissions] = useState<SubmissionDetail[]>([])
    const [total, setTotal] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)

    const [selectedSub, setSelectedSub] = useState<SubmissionDetail | null>(null)
    const [modalOpen, setModalOpen] = useState(false)

    // Debounce search
    const handleSearchChange = (value: string) => {
        setSearchInput(value)
        if (debounceTimer.current) clearTimeout(debounceTimer.current)
        debounceTimer.current = setTimeout(() => {
            setDebouncedSearch(value)
            setCurrentPage(1)
            setSubmissions([])
        }, 400)
    }

    const clearSearch = () => {
        setSearchInput("")
        setDebouncedSearch("")
        setCurrentPage(1)
        setSubmissions([])
    }

    const fetchPage = useCallback(async (page: number, search: string, append: boolean) => {
        if (page === 1) setInitialLoading(true)
        else setLoadingMore(true)

        try {
            const token = await getToken()
            const headers: Record<string, string> = {}
            if (token) headers["Authorization"] = `Bearer ${token}`

            if (challengeId) {
                const url = `${API_BASE_URL}/api/v1/challenges/${challengeId}/submissions`
                const res = await fetch(url, { headers })
                if (res.ok) {
                    const data = await res.json()
                    console.log(data.submissions);

                    const all: SubmissionDetail[] = data.submissions || []
                    const filtered = search
                        ? all.filter(s =>
                            s.title?.toLowerCase().includes(search.toLowerCase()) ||
                            s.project_description?.toLowerCase().includes(search.toLowerCase()) ||
                            s.display_name?.toLowerCase().includes(search.toLowerCase()) ||
                            s.username?.toLowerCase().includes(search.toLowerCase())
                          )
                        : all
                    setSubmissions(filtered)
                    setTotal(filtered.length)
                    setHasMore(false)
                } else {
                    toast.error("Failed to load submissions")
                }
            } else {
                const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
                if (search) params.set("search", search)
                const url = `${API_BASE_URL}/api/v1/showcase?${params.toString()}`
                const res = await fetch(url, { headers })
                if (res.ok) {
                    const data = await res.json()
                    const items: SubmissionDetail[] = data.data || []
                    setSubmissions(prev => append ? [...prev, ...items] : items)
                    setTotal(data.total ?? items.length)
                    setHasMore(data.has_more ?? false)
                } else {
                    toast.error("Failed to load showcase")
                }
            }
        } catch {
            toast.error("Network error loading showcase")
        } finally {
            setInitialLoading(false)
            setLoadingMore(false)
        }
    }, [challengeId, getToken])

    useEffect(() => {
        fetchPage(currentPage, debouncedSearch, currentPage > 1)
    }, [currentPage, debouncedSearch, fetchPage])

    const handleLike = async (submissionId: string) => {
        if (!isSignedIn) { toast.error("Please sign in to like projects"); return }
        try {
            const token = await getToken()
            const res = await fetch(`${API_BASE_URL}/api/v1/submissions/${submissionId}/like`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                const update = (sub: SubmissionDetail) =>
                    sub.id === submissionId
                        ? { ...sub, like_count: data.like_count, user_has_liked: data.liked }
                        : sub
                setSubmissions(prev => prev.map(update))
                // Also update selected sub if open
                setSelectedSub(prev => prev?.id === submissionId ? update(prev) : prev)
                toast.success(data.liked ? "Liked!" : "Unliked")
            }
        } catch {
            toast.error("Connection error")
        }
    }

    const openProject = (sub: SubmissionDetail) => {
        setSelectedSub(sub)
        setModalOpen(true)
    }

    // ─── Render ───────────────────────────────────────────────────────────

    return (
        <div className="space-y-5">
            {/* Search bar */}
            <div className="relative w-full max-w-xl">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                    id="showcase-search"
                    type="text"
                    placeholder="Search by title, creator, tech, description..."
                    value={searchInput}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-11 pr-10 bg-muted/20 border-border/50 h-11 rounded-2xl focus-visible:ring-primary/50 text-sm focus-visible:border-primary/50 transition-all hover:bg-muted/30"
                />
                {searchInput && (
                    <button
                        onClick={clearSearch}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            {/* Count row */}
            {!initialLoading && (
                <p className="text-sm text-muted-foreground">
                    {debouncedSearch
                        ? `${total} result${total !== 1 ? "s" : ""} for "${debouncedSearch}"`
                        : `${total} project${total !== 1 ? "s" : ""}`}
                </p>
            )}

            {/* Content */}
            {initialLoading ? (
                <div className="divide-y divide-border/20">
                    {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
                </div>
            ) : submissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border/50 rounded-3xl bg-muted/5">
                    {debouncedSearch ? (
                        <>
                            <Search className="h-10 w-10 text-muted-foreground/30 mb-3" />
                            <h3 className="text-lg font-semibold">No results for &quot;{debouncedSearch}&quot;</h3>
                            <Button variant="outline" size="sm" className="mt-4 rounded-xl" onClick={clearSearch}>
                                Clear search
                            </Button>
                        </>
                    ) : (
                        <>
                            <Award className="h-10 w-10 text-muted-foreground/30 mb-2" />
                            <h3 className="text-lg font-semibold">No projects yet</h3>
                            <p className="text-muted-foreground text-sm max-w-sm mt-1">
                                {challengeId
                                    ? "Be the first to submit a solution for this challenge!"
                                    : "No projects shared yet. Be the first!"}
                            </p>
                        </>
                    )}
                </div>
            ) : (
                <>
                    {/* Submission list */}
                    <div className="divide-y divide-border/20 rounded-2xl border border-border/30 overflow-hidden bg-card/50">
                        {submissions.map(sub => (
                            <SubmissionRow
                                key={sub.id}
                                sub={sub}
                                onClick={() => openProject(sub)}
                            />
                        ))}
                        {loadingMore && Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={`more-${i}`} />)}
                    </div>

                    {/* Load More */}
                    {hasMore && !loadingMore && (
                        <div className="flex justify-center pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setCurrentPage(p => p + 1)}
                                className="rounded-2xl h-11 px-8 border-border/50 hover:border-primary/30 hover:bg-primary/5 gap-2 font-semibold"
                            >
                                <ChevronDown className="h-4 w-4" />
                                Load More
                            </Button>
                        </div>
                    )}

                    {!hasMore && submissions.length > 0 && !challengeId && (
                        <p className="text-center text-xs text-muted-foreground/40 pt-1">
                            All {total} project{total !== 1 ? "s" : ""} loaded
                        </p>
                    )}
                </>
            )}

            {/* Project detail modal */}
            <ProjectModal
                sub={selectedSub}
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onLike={handleLike}
            />
        </div>
    )
}
