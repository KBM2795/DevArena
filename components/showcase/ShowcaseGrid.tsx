"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { useAuth } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
    Loader2, Heart, MessageSquare, ExternalLink, Play,
    Search, X, ChevronDown, Code2, Award, Github,
    CheckCircle2, SlidersHorizontal, Sparkles, Share2,
    Video, Terminal, Layers, FolderGit2, Users
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProjectComments } from "@/components/showcase/ProjectComments"
import { UserSearchResult } from "@/components/showcase/UserSearchResult"
import { FollowButton } from "@/components/social/FollowButton"
import { searchUsers, getFollowingFeed, type FollowUser } from "@/lib/api/follows"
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
    activeTab?: "explore" | "following"
}

// ─── Video URL utilities ────────────────────────────────────────────────────

function extractYouTubeId(url: string): string | null {
    const m = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s?#]+)/)
    return m ? m[1] : null
}

function extractVimeoId(url: string): string | null {
    const m = url?.match(/vimeo\.com\/(\d+)/)
    return m ? m[1] : null
}

function extractLoomId(url: string): string | null {
    const m = url?.match(/loom\.com\/share\/([^?]+)/)
    return m ? m[1] : null
}

function getThumbnailUrl(url: string): string | null {
    if (!url) return null
    const yt = extractYouTubeId(url)
    if (yt) return `https://img.youtube.com/vi/${yt}/hqdefault.jpg`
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
    if (!url) return false
    // Match common video extensions
    if (/\.(mp4|webm|mov|m4v|m3u8|ogg|avi)(\?|#|$)/i.test(url)) return true
    // Match CloudFront, S3, Supabase Storage, or any CDN/video paths
    if (/(cloudfront\.net|s3[.-]|amazonaws\.com|storage\/v1\/object|\/video-demos\/)/i.test(url)) return true
    if (/video/i.test(url)) return true
    return false
}

function isRecent(dateStr: string): boolean {
    const diff = Date.now() - new Date(dateStr).getTime()
    return diff < 7 * 24 * 60 * 60 * 1000 // Less than 7 days old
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

// ─── Skeleton Card (YouTube search style) ───────────────────────────────────

function SkeletonRow() {
    return (
        <div className="flex flex-col sm:flex-row gap-5 p-4 rounded-3xl animate-pulse bg-card/40 border border-border/40">
            <div className="w-full sm:w-[320px] md:w-[360px] lg:w-[400px] aspect-video rounded-2xl bg-secondary/80 shrink-0" />
            <div className="flex-1 space-y-3.5 py-2">
                <div className="h-5 w-3/4 bg-secondary rounded-lg" />
                <div className="h-3 w-1/3 bg-secondary/70 rounded-md" />
                <div className="flex items-center gap-2.5 pt-1">
                    <div className="h-6 w-6 rounded-full bg-secondary" />
                    <div className="h-3.5 w-28 bg-secondary/70 rounded-md" />
                </div>
                <div className="space-y-1.5 pt-1">
                    <div className="h-3 w-full bg-secondary/50 rounded-md" />
                    <div className="h-3 w-4/5 bg-secondary/40 rounded-md" />
                </div>
                <div className="flex gap-2 pt-2">
                    <div className="h-6 w-16 bg-secondary/60 rounded-md" />
                    <div className="h-6 w-20 bg-secondary/50 rounded-md" />
                </div>
            </div>
        </div>
    )
}

// ─── YouTube-Style Thumbnail Component ──────────────────────────────────────

function Thumbnail({ videoUrl, title, isNew }: { videoUrl: string; title: string; isNew?: boolean }) {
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
            className="relative w-full h-full bg-secondary/70 rounded-2xl overflow-hidden cursor-pointer group/thumb border border-border/40"
        >
            {showImg ? (
                <img
                    src={thumb}
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover group-hover/thumb:scale-105 group-hover:scale-105 transition-transform duration-300"
                    onError={() => setImgErr(true)}
                />
            ) : isDirectVideo(videoUrl) ? (
                <video
                    ref={videoRef}
                    src={`${videoUrl}#t=0.1`}
                    preload="metadata"
                    muted
                    playsInline
                    loop
                    className="absolute inset-0 w-full h-full object-cover group-hover/thumb:scale-105 group-hover:scale-105 transition-transform duration-300"
                />
            ) : (
                /* Sleek Code / Project Artwork Fallback */
                <div className="absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-br from-slate-900 via-zinc-900 to-black text-white group-hover:scale-105 transition-transform duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[11px] font-mono text-primary">
                            <Terminal className="h-3.5 w-3.5" />
                            <span>dev-arena</span>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <div className="space-y-1 my-auto text-center py-2">
                        <div className="inline-flex h-10 w-10 rounded-full bg-primary/20 items-center justify-center border border-primary/30 mx-auto mb-1">
                            <Code2 className="h-5 w-5 text-primary" />
                        </div>
                        <p className="text-xs font-semibold line-clamp-2 px-2 text-foreground/90">{title}</p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-muted-foreground font-mono">
                        <span>proof-of-work</span>
                        <span>v2.0</span>
                    </div>
                </div>
            )}

            {/* Play hover overlay if video exists */}
            {hasVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-[2px]">
                    <div className="h-13 w-13 rounded-full bg-white/95 text-black flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform duration-200">
                        <Play className="h-6 w-6 fill-current ml-0.5 text-black" />
                    </div>
                </div>
            )}

            {/* YouTube-style "NEW" Badge on Top Left */}
            {isNew && (
                <div className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-black tracking-wider px-2 py-0.5 rounded shadow-md uppercase">
                    New
                </div>
            )}

            {/* Bottom-right Video/Code duration badge (YouTube style) */}
            <div className="absolute bottom-2.5 right-2.5 bg-black/85 backdrop-blur-md text-white text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md border border-white/10">
                {hasVideo ? (
                    <>
                        <Video className="h-3 w-3 text-red-400" />
                        <span>Demo</span>
                    </>
                ) : (
                    <>
                        <Code2 className="h-3 w-3 text-primary" />
                        <span>Code</span>
                    </>
                )}
            </div>
        </div>
    )
}

// ─── Video Player Modal Embed ───────────────────────────────────────────────

function VideoPlayer({ videoUrl }: { videoUrl: string }) {
    const embedUrl = getEmbedUrl(videoUrl)

    if (embedUrl) {
        return (
            <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
                <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        )
    }

    // For direct videos, S3, CloudFront CDN, or any hosted video URL
    if (videoUrl) {
        return (
            <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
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

    return (
        <div className="w-full aspect-video bg-secondary rounded-2xl flex flex-col items-center justify-center gap-3 border border-border">
            <Play className="h-12 w-12 text-primary" />
            <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline font-semibold flex items-center gap-1.5"
            >
                Open Video Demo in new tab <ExternalLink className="h-4 w-4" />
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
            <div className="bg-secondary/40 border border-border rounded-2xl p-4">
                <p className="text-sm text-foreground/90 whitespace-pre-line leading-relaxed">
                    {text}
                </p>
            </div>
        )
    }

    return (
        <div className="bg-secondary/40 border border-border rounded-2xl p-4 space-y-2">
            <p className={`text-sm text-foreground/90 whitespace-pre-line leading-relaxed ${!isExpanded ? "line-clamp-3" : ""}`}>
                {text}
            </p>
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-xs font-bold text-primary hover:underline transition-all block focus:outline-none"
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

    const handleShare = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href)
            toast.success("Link copied to clipboard!")
        }
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl w-full p-0 bg-card border border-border rounded-3xl overflow-hidden max-h-[95vh] flex flex-col shadow-2xl">
                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                    {/* Video player / Banner */}
                    {hasVideo ? (
                        <div className="bg-black">
                            <VideoPlayer videoUrl={sub.video_url} />
                        </div>
                    ) : (
                        <div className="bg-gradient-to-r from-primary/10 via-secondary to-card p-8 border-b border-border flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-xs font-mono font-semibold text-primary uppercase tracking-wider">Repository Showcase</span>
                                <h2 className="text-2xl font-bold">{sub.title}</h2>
                            </div>
                            <Button asChild className="rounded-xl gap-2 bg-primary text-primary-foreground">
                                <a href={sub.repo_url} target="_blank" rel="noopener noreferrer">
                                    <Github className="h-4 w-4" />
                                    <span>View GitHub Repo</span>
                                </a>
                            </Button>
                        </div>
                    )}

                    <div className="p-6 sm:p-8 space-y-6">
                        {/* Title + Challenge Badge */}
                        <div className="space-y-2.5">
                            <DialogTitle className="text-xl sm:text-2xl font-bold leading-snug text-foreground">
                                {sub.title || "Untitled Project"}
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                Project showcase by {sub.display_name || sub.username}. View video demo, details and leave feedback.
                            </DialogDescription>
                            {sub.challenge_title && (
                                <span className="inline-flex items-center gap-1.5 text-xs bg-primary/15 text-primary border border-primary/30 font-semibold px-3 py-1 rounded-full">
                                    <Award className="h-3.5 w-3.5" />
                                    Challenge Solution: {sub.challenge_title}
                                </span>
                            )}
                        </div>

                        {/* Creator + Interaction Toolbar (YouTube style) */}
                        <div className="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-border">
                            <div className="flex items-center gap-3">
                                <Link
                                    href={`/users/${sub.username || sub.user_id}`}
                                    onClick={() => onClose()}
                                    className="flex items-center gap-3 group/creator hover:opacity-95 transition-opacity cursor-pointer"
                                >
                                    <Avatar className="h-11 w-11 ring-2 ring-border group-hover/creator:ring-primary/50 transition-all">
                                        <AvatarImage src={sub.avatar_url} />
                                        <AvatarFallback className="text-sm font-bold bg-secondary">
                                            {sub.display_name?.substring(0, 2).toUpperCase() || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-sm font-bold flex items-center gap-1.5 group-hover/creator:text-primary transition-colors">
                                            {sub.display_name || sub.username || "Anonymous"}
                                            <CheckCircle2 className="h-4 w-4 text-primary fill-primary/20" />
                                        </p>
                                        <p className="text-xs text-muted-foreground">@{sub.username || "creator"} · {timeAgo(sub.created_at)}</p>
                                    </div>
                                </Link>

                                {sub.user_id && (
                                    <FollowButton
                                        targetUserId={sub.user_id}
                                        initialIsFollowing={false}
                                        size="sm"
                                        className="ml-2 rounded-full h-8"
                                    />
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onLike(sub.id)}
                                    className={`rounded-full h-10 px-4 gap-2 font-semibold transition-all border ${
                                        sub.user_has_liked
                                            ? "bg-red-500/15 border-red-500/40 text-red-500 hover:bg-red-500/25"
                                            : "border-border bg-secondary hover:border-red-500/40 hover:text-red-500"
                                    }`}
                                >
                                    <Heart className={`h-4 w-4 ${sub.user_has_liked ? "fill-current" : ""}`} />
                                    <span>{sub.like_count}</span>
                                </Button>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleShare}
                                    className="rounded-full h-10 px-4 gap-2 border-border bg-secondary hover:bg-secondary/80 font-semibold"
                                >
                                    <Share2 className="h-4 w-4" />
                                    <span>Share</span>
                                </Button>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="rounded-full h-10 px-4 gap-2 border-border bg-secondary hover:bg-secondary/80 font-semibold"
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
                                        className="rounded-full h-10 px-4 gap-2 border-border bg-secondary hover:bg-secondary/80 font-semibold"
                                    >
                                        <a href={sub.video_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            <span>Open Demo</span>
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Description Box */}
                        {sub.project_description && (
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">About this project</h4>
                                <ExpandableDescription text={sub.project_description} />
                            </div>
                        )}

                        {/* Comments & Discussion */}
                        <div className="pt-2">
                            <ProjectComments submissionId={sub.id} />
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ─── YouTube-Style Horizontal Result Card ───────────────────────────────────

function SubmissionRow({
    sub,
    onClick,
    onLike,
}: {
    sub: SubmissionDetail
    onClick: () => void
    onLike: (id: string, e: React.MouseEvent) => void
}) {
    const recent = isRecent(sub.created_at)

    return (
        <div
            onClick={onClick}
            className="group relative flex flex-col sm:flex-row gap-4 sm:gap-6 p-3 sm:p-4 rounded-3xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/40 hover:bg-card/90 transition-all duration-200 cursor-pointer"
        >
            {/* Left Thumbnail (Wide 16:9 YouTube style) */}
            <div className="w-full sm:w-[300px] md:w-[360px] lg:w-[400px] aspect-video shrink-0 rounded-2xl overflow-hidden">
                <Thumbnail videoUrl={sub.video_url} title={sub.title} isNew={recent} />
            </div>

            {/* Right Video / Project Information */}
            <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                <div className="space-y-2">
                    {/* Title */}
                    <div className="flex items-start justify-between gap-3">
                        <h3 className="font-bold text-base sm:text-lg md:text-xl leading-snug line-clamp-2 text-foreground group-hover:text-primary transition-colors tracking-tight">
                            {sub.title || "Untitled Project"}
                        </h3>
                    </div>

                    {/* Metadata line (Views/Likes & Date) */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                        <span className="font-medium">{sub.like_count} {sub.like_count === 1 ? "like" : "likes"}</span>
                        <span>•</span>
                        <span>{timeAgo(sub.created_at)}</span>
                        {sub.challenge_title && (
                            <>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1 text-primary font-semibold truncate max-w-[200px] sm:max-w-none">
                                    <Award className="h-3 w-3 shrink-0" />
                                    {sub.challenge_title}
                                </span>
                            </>
                        )}
                    </div>

                    {/* Channel / Creator Line (YouTube style) - Links directly to user profile */}
                    <Link
                        href={`/users/${sub.username || sub.user_id}`}
                        onClick={(e) => {
                            e.stopPropagation()
                        }}
                        className="inline-flex items-center gap-2.5 py-1 group/creator hover:opacity-90 transition-opacity w-fit z-10"
                    >
                        <Avatar className="h-6 w-6 ring-1 ring-border/80 shrink-0 group-hover/creator:ring-primary/40 transition-all">
                            <AvatarImage src={sub.avatar_url} />
                            <AvatarFallback className="text-[10px] font-bold bg-secondary">
                                {sub.display_name?.substring(0, 2).toUpperCase() || "U"}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-xs sm:text-sm font-semibold text-muted-foreground group-hover/creator:text-primary transition-colors truncate flex items-center gap-1">
                            {sub.display_name || sub.username || "Anonymous"}
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary fill-primary/20 shrink-0" />
                        </span>
                    </Link>

                    {/* Description Snippet */}
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {sub.project_description || "Explore this project demo and view the open source repository on DevArena."}
                    </p>
                </div>

                {/* Bottom Badges & Quick Interaction Bar */}
                <div className="flex items-center justify-between gap-3 pt-3 mt-2 border-t border-border/40 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                        {sub.repo_url && (
                            <Badge variant="secondary" className="bg-secondary hover:bg-secondary/80 text-foreground border border-border/60 text-xs px-2.5 py-1 gap-1">
                                <Github className="h-3 w-3" />
                                GitHub
                            </Badge>
                        )}
                        {sub.video_url && (
                            <Badge variant="secondary" className="bg-secondary hover:bg-secondary/80 text-foreground border border-border/60 text-xs px-2.5 py-1 gap-1">
                                <Video className="h-3 w-3 text-red-500" />
                                Video Demo
                            </Badge>
                        )}
                        {sub.challenge_id && (
                            <Badge variant="outline" className="text-primary border-primary/30 text-xs px-2 py-0.5">
                                Challenge Solution
                            </Badge>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={(e) => onLike(sub.id, e)}
                            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all ${
                                sub.user_has_liked
                                    ? "bg-red-500/10 text-red-500 border-red-500/30"
                                    : "text-muted-foreground border-border hover:text-foreground hover:bg-secondary"
                            }`}
                        >
                            <Heart className={`h-3.5 w-3.5 ${sub.user_has_liked ? "fill-current" : ""}`} />
                            <span>{sub.like_count}</span>
                        </button>

                        <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Discuss</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ─── Filter Pills Definition ────────────────────────────────────────────────

const FILTER_TAGS = [
    { id: "all", label: "All" },
    { id: "fullstack", label: "Full Stack" },
    { id: "frontend", label: "Frontend" },
    { id: "backend", label: "Backend" },
    { id: "ai", label: "AI & ML" },
    { id: "react", label: "React / Next.js" },
    { id: "video", label: "With Video Demo" },
    { id: "challenge", label: "Challenge Solutions" },
    { id: "new", label: "Recently Added" },
]

// ─── Main Component ─────────────────────────────────────────────────────────

export function ShowcaseGrid({ challengeId, activeTab = "explore" }: ShowcaseGridProps) {
    const { getToken, isSignedIn } = useAuth()

    const [searchInput, setSearchInput] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const debounceTimer = useRef<NodeJS.Timeout | null>(null)

    const [activeTag, setActiveTag] = useState("all")
    const [sortBy, setSortBy] = useState<"newest" | "likes" | "oldest">("newest")

    const [submissions, setSubmissions] = useState<SubmissionDetail[]>([])
    const [total, setTotal] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)

    const [selectedSub, setSelectedSub] = useState<SubmissionDetail | null>(null)
    const [modalOpen, setModalOpen] = useState(false)

    // User search results (YouTube-style channel results)
    const [userSearchResults, setUserSearchResults] = useState<FollowUser[]>([])

    // Following feed state
    const [followingSubmissions, setFollowingSubmissions] = useState<SubmissionDetail[]>([])
    const [followingTotal, setFollowingTotal] = useState(0)
    const [followingPage, setFollowingPage] = useState(1)
    const [followingHasMore, setFollowingHasMore] = useState(false)
    const [followingLoading, setFollowingLoading] = useState(false)

    // Debounce search
    const handleSearchChange = (value: string) => {
        setSearchInput(value)
        if (debounceTimer.current) clearTimeout(debounceTimer.current)
        debounceTimer.current = setTimeout(() => {
            setDebouncedSearch(value)
            setCurrentPage(1)
            setSubmissions([])
        }, 350)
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
        if (activeTab === "explore") {
            fetchPage(currentPage, debouncedSearch, currentPage > 1)
        }
    }, [currentPage, debouncedSearch, fetchPage, activeTab])

    // Search users when the search input changes (YouTube-style)
    useEffect(() => {
        if (!debouncedSearch || debouncedSearch.length < 2) {
            setUserSearchResults([])
            return
        }

        const fetchUserResults = async () => {
            try {
                const token = await getToken() || undefined
                const result = await searchUsers(debouncedSearch, token, 3)
                setUserSearchResults(result.data || [])
            } catch {
                setUserSearchResults([])
            }
        }

        fetchUserResults()
    }, [debouncedSearch, getToken])

    // Fetch following feed when tab is "following"
    const fetchFollowingFeed = useCallback(async (page: number, append: boolean = false) => {
        if (!isSignedIn) return
        if (page === 1) setFollowingLoading(true)
        else setLoadingMore(true)

        try {
            const token = await getToken()
            if (!token) return
            const result = await getFollowingFeed(token, page)
            const items = result.data || []
            if (append) {
                setFollowingSubmissions(prev => [...prev, ...items])
            } else {
                setFollowingSubmissions(items)
            }
            setFollowingTotal(result.total || 0)
            setFollowingHasMore(items.length >= 15)
        } catch {
            toast.error("Failed to load following feed")
        } finally {
            setFollowingLoading(false)
            setLoadingMore(false)
        }
    }, [getToken, isSignedIn])

    useEffect(() => {
        if (activeTab === "following") {
            setFollowingPage(1)
            fetchFollowingFeed(1)
        }
    }, [activeTab, fetchFollowingFeed])

    const handleLike = async (submissionId: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation()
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

    // Client-side filtering and sorting across active tag
    const displayedSubmissions = useMemo(() => {
        let list = [...submissions]

        if (activeTag === "video") {
            list = list.filter(s => !!s.video_url)
        } else if (activeTag === "challenge") {
            list = list.filter(s => !!s.challenge_id || !!s.challenge_title)
        } else if (activeTag === "new") {
            list = list.filter(s => isRecent(s.created_at))
        } else if (activeTag === "react") {
            list = list.filter(s =>
                s.title?.toLowerCase().includes("react") ||
                s.title?.toLowerCase().includes("next") ||
                s.project_description?.toLowerCase().includes("react") ||
                s.project_description?.toLowerCase().includes("next")
            )
        } else if (activeTag === "ai") {
            list = list.filter(s =>
                s.title?.toLowerCase().includes("ai") ||
                s.title?.toLowerCase().includes("gemini") ||
                s.title?.toLowerCase().includes("llm") ||
                s.project_description?.toLowerCase().includes("ai") ||
                s.project_description?.toLowerCase().includes("gemini")
            )
        } else if (activeTag === "frontend") {
            list = list.filter(s =>
                s.title?.toLowerCase().includes("frontend") ||
                s.title?.toLowerCase().includes("ui") ||
                s.project_description?.toLowerCase().includes("frontend") ||
                s.project_description?.toLowerCase().includes("tailwind")
            )
        } else if (activeTag === "backend") {
            list = list.filter(s =>
                s.title?.toLowerCase().includes("backend") ||
                s.title?.toLowerCase().includes("api") ||
                s.title?.toLowerCase().includes("server") ||
                s.project_description?.toLowerCase().includes("backend") ||
                s.project_description?.toLowerCase().includes("go")
            )
        }

        // Apply sorting
        if (sortBy === "likes") {
            list.sort((a, b) => b.like_count - a.like_count)
        } else if (sortBy === "oldest") {
            list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        } else {
            // Newest
            list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        }

        return list
    }, [submissions, activeTag, sortBy])

    // ─── Render ─────────────────────────────────────────────────────────────

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Top YouTube-Style Search & Filter Header */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                    {/* YouTube Search Bar */}
                    <div className="relative w-full sm:max-w-xl flex items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                            <Input
                                id="showcase-search"
                                type="text"
                                placeholder="Search project showcases, creators, tech stack..."
                                value={searchInput}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className="pl-11 pr-10 bg-secondary/60 border-border h-12 rounded-full focus-visible:ring-primary/50 text-sm focus-visible:border-primary transition-all hover:bg-secondary shadow-sm"
                            />
                            {searchInput && (
                                <button
                                    onClick={clearSearch}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* YouTube "Filters" button with sort menu */}
                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="rounded-full h-11 px-4 gap-2 bg-secondary/60 border-border hover:bg-secondary text-foreground text-sm font-semibold shadow-sm"
                                >
                                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                                    <span>Filters</span>
                                    <span className="text-xs text-muted-foreground uppercase font-mono">
                                        ({sortBy})
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 bg-card border-border rounded-2xl p-1.5 shadow-xl">
                                <DropdownMenuLabel className="text-xs text-muted-foreground font-semibold px-2 py-1">Sort By</DropdownMenuLabel>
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

                        {/* View My Showcase Button (Icon only) */}
                        <Button
                            asChild
                            size="icon"
                            variant="outline"
                            className="h-11 w-11 rounded-full bg-secondary/60 border-border hover:bg-secondary text-foreground shadow-sm group cursor-pointer"
                            title="View My Showcases"
                        >
                            <Link href="/stats/projects">
                                <FolderGit2 className="h-4.5 w-4.5 text-primary group-hover:scale-110 transition-transform" />
                                <span className="sr-only">View My Showcases</span>
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* YouTube Pill Chips Filter Bar */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar mask-gradient-r">
                    {FILTER_TAGS.map((tag) => {
                        const isActive = activeTag === tag.id
                        return (
                            <button
                                key={tag.id}
                                onClick={() => setActiveTag(tag.id)}
                                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap border shadow-xs ${
                                    isActive
                                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                        : "bg-secondary text-secondary-foreground border-border/70 hover:bg-secondary/80 hover:text-foreground"
                                }`}
                            >
                                {tag.label}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Results Count */}
            {!initialLoading && (
                <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground pt-1 px-1">
                    <p>
                        {debouncedSearch
                            ? `Showing results for "${debouncedSearch}" (${displayedSubmissions.length} found)`
                            : `Showing ${displayedSubmissions.length} project showcases`}
                    </p>
                    {activeTag !== "all" && (
                        <button
                            onClick={() => setActiveTag("all")}
                            className="text-primary hover:underline font-semibold text-xs"
                        >
                            Reset filter
                        </button>
                    )}
                </div>
            )}

            {/* User Search Results (YouTube-style channel cards) */}
            {userSearchResults.length > 0 && debouncedSearch && activeTab === "explore" && (
                <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        People
                    </h3>
                    {userSearchResults.map(user => (
                        <UserSearchResult key={user.id} user={user} />
                    ))}
                </div>
            )}

            {/* Following Tab Content */}
            {activeTab === "following" ? (
                <div className="space-y-4 sm:space-y-5">
                    {followingLoading ? (
                        <div className="space-y-4">
                            {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
                        </div>
                    ) : !isSignedIn ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-3xl bg-card shadow-sm p-8 space-y-4">
                            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center border border-border">
                                <Users className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold">Sign in to see your feed</h3>
                                <p className="text-muted-foreground text-sm max-w-sm">
                                    Follow other developers to see their projects here.
                                </p>
                            </div>
                        </div>
                    ) : followingSubmissions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-3xl bg-card shadow-sm p-8 space-y-4">
                            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center border border-border">
                                <Users className="h-8 w-8 text-primary" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold">No projects from followed users</h3>
                                <p className="text-muted-foreground text-sm max-w-sm">
                                    Follow more people from the leaderboard or search to see their projects here.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {followingSubmissions.map(sub => (
                                <SubmissionRow
                                    key={sub.id}
                                    sub={sub}
                                    onClick={() => openProject(sub)}
                                    onLike={handleLike}
                                />
                            ))}
                            {followingHasMore && !loadingMore && (
                                <div className="flex justify-center pt-6">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            const next = followingPage + 1
                                            setFollowingPage(next)
                                            fetchFollowingFeed(next, true)
                                        }}
                                        className="rounded-full h-12 px-8 border-border bg-secondary hover:bg-secondary/80 gap-2 font-semibold shadow-sm"
                                    >
                                        <ChevronDown className="h-4 w-4" />
                                        Load More
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            ) : (
            /* Main Video / Showcase List (YouTube vertical list layout) — Explore Tab */
            <>
            {initialLoading ? (
                <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
                </div>
            ) : displayedSubmissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-3xl bg-card shadow-sm p-8 space-y-4">
                    {debouncedSearch ? (
                        <>
                            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center border border-border">
                                <Search className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold">No results found</h3>
                                <p className="text-muted-foreground text-sm max-w-sm">
                                    Try different keywords or remove filters to find project showcases.
                                </p>
                            </div>
                            <Button variant="outline" className="rounded-full bg-secondary border-border" onClick={clearSearch}>
                                Clear search
                            </Button>
                        </>
                    ) : (
                        <>
                            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center border border-border">
                                <Sparkles className="h-8 w-8 text-primary" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold">No projects under this filter</h3>
                                <p className="text-muted-foreground text-sm max-w-sm">
                                    {challengeId
                                        ? "Be the first to submit a solution for this challenge!"
                                        : "Select 'All' to view all community project showcases."}
                                </p>
                            </div>
                            {activeTag !== "all" && (
                                <Button variant="outline" className="rounded-full bg-secondary border-border" onClick={() => setActiveTag("all")}>
                                    Show All Projects
                                </Button>
                            )}
                        </>
                    )}
                </div>
            ) : (
                <div className="space-y-4 sm:space-y-5">
                    {displayedSubmissions.map(sub => (
                        <SubmissionRow
                            key={sub.id}
                            sub={sub}
                            onClick={() => openProject(sub)}
                            onLike={handleLike}
                        />
                    ))}

                    {loadingMore && (
                        <div className="space-y-4 pt-2">
                            {Array.from({ length: 2 }).map((_, i) => <SkeletonRow key={`more-${i}`} />)}
                        </div>
                    )}

                    {/* Load More Button */}
                    {hasMore && !loadingMore && (
                        <div className="flex justify-center pt-6">
                            <Button
                                variant="outline"
                                onClick={() => setCurrentPage(p => p + 1)}
                                className="rounded-full h-12 px-8 border-border bg-secondary hover:bg-secondary/80 gap-2 font-semibold shadow-sm"
                            >
                                <ChevronDown className="h-4 w-4" />
                                Load More Projects
                            </Button>
                        </div>
                    )}

                    {!hasMore && displayedSubmissions.length > 0 && !challengeId && (
                        <p className="text-center text-xs text-muted-foreground/60 pt-4">
                            All {displayedSubmissions.length} projects loaded
                        </p>
                    )}
                </div>
            )}
            </>
            )}

            {/* Project Detail Modal */}
            <ProjectModal
                sub={selectedSub}
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onLike={(id) => handleLike(id)}
            />
        </div>
    )
}
