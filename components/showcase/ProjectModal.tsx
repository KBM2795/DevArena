"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { FollowButton } from "@/components/social/FollowButton"
import { ProjectComments } from "@/components/showcase/ProjectComments"
import { Heart, Github, ExternalLink, Award, Play, Share2, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

export interface ProjectModalSubmission {
    id: string
    user_id: string
    username?: string
    display_name?: string
    avatar_url?: string
    title: string
    repo_url?: string
    video_url?: string
    project_description?: string
    challenge_title?: string
    created_at?: string
    like_count?: number
    user_has_liked?: boolean
}

function timeAgo(dateStr?: string): string {
    if (!dateStr) return ""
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

function getEmbedUrl(url: string): string | null {
    if (!url) return null
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s?#]+)/)
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`

    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`

    const loomMatch = url.match(/loom\.com\/share\/([a-zA-Z0-9]+)/)
    if (loomMatch) return `https://www.loom.com/embed/${loomMatch[1]}?autoplay=1`

    return null
}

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
                Watch Video Demo <ExternalLink className="h-3.5 w-3.5" />
            </a>
        </div>
    )
}

function ExpandableDescription({ text }: { text: string }) {
    const [isExpanded, setIsExpanded] = useState(false)
    const isLong = text.length > 200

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

export function ProjectModal({
    sub,
    open,
    onClose,
    onLike,
}: {
    sub: ProjectModalSubmission | null
    open: boolean
    onClose: () => void
    onLike?: (id: string) => void
}) {
    if (!sub) return null

    const hasVideo = !!sub.video_url

    const handleShare = () => {
        if (typeof window !== "undefined" && navigator.clipboard) {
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
                    {hasVideo && sub.video_url ? (
                        <div className="bg-black">
                            <VideoPlayer videoUrl={sub.video_url} />
                        </div>
                    ) : (
                        <div className="bg-gradient-to-r from-primary/10 via-secondary to-card p-8 border-b border-border flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-xs font-mono font-semibold text-primary uppercase tracking-wider">Repository Showcase</span>
                                <h2 className="text-2xl font-bold">{sub.title}</h2>
                            </div>
                            {sub.repo_url && (
                                <Button asChild className="rounded-xl gap-2 bg-primary text-primary-foreground">
                                    <a href={sub.repo_url} target="_blank" rel="noopener noreferrer">
                                        <Github className="h-4 w-4" />
                                        <span>View GitHub Repo</span>
                                    </a>
                                </Button>
                            )}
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
                                        <p className="text-xs text-muted-foreground">
                                            @{sub.username || "creator"} {sub.created_at ? `· ${timeAgo(sub.created_at)}` : ""}
                                        </p>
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
                                {onLike && (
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
                                        <span>{sub.like_count ?? 0}</span>
                                    </Button>
                                )}

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleShare}
                                    className="rounded-full h-10 px-4 gap-2 border-border bg-secondary hover:bg-secondary/80 font-semibold"
                                >
                                    <Share2 className="h-4 w-4" />
                                    <span>Share</span>
                                </Button>

                                {sub.repo_url && (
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
                                )}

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
