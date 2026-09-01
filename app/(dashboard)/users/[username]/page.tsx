"use client"

import { useState, useEffect } from "react"
import { useAuth, useUser } from "@clerk/nextjs"
import { useParams } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
    Github, Flame, Trophy, Star, Award, ExternalLink,
    Loader2, ArrowLeft, Code2, Video, Heart, Calendar,
    Users
} from "lucide-react"
import { FollowButton } from "@/components/social/FollowButton"
import { FollowCounts } from "@/components/social/FollowCounts"
import { FollowListModal } from "@/components/social/FollowListModal"
import { getPublicProfile, type PublicUserProfile, type SubmissionDetail } from "@/lib/api/follows"
import Link from "next/link"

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

function getThumbnailUrl(url: string): string | null {
    if (!url) return null
    const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s?#]+)/)
    return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : null
}

import { ProjectModal, ProjectModalSubmission } from "@/components/showcase/ProjectModal"

export default function UserProfilePage() {
    const params = useParams()
    const rawUsername = params.username as string
    const username = rawUsername ? decodeURIComponent(rawUsername).replace(/^@/, "") : ""
    const { user: currentUser } = useUser()
    const { getToken } = useAuth()

    const [profile, setProfile] = useState<PublicUserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeSection, setActiveSection] = useState<"showcases" | "stats">("showcases")

    const [followModalOpen, setFollowModalOpen] = useState(false)
    const [followModalTab, setFollowModalTab] = useState<"followers" | "following">("followers")
    const [selectedProject, setSelectedProject] = useState<ProjectModalSubmission | null>(null)

    const [followersCount, setFollowersCount] = useState(0)
    const [followingCount, setFollowingCount] = useState(0)

    useEffect(() => {
        async function fetchProfile() {
            if (!username) return
            setLoading(true)
            setError(null)
            try {
                const token = await getToken() || undefined
                const data = await getPublicProfile(username, token)
                setProfile(data)
                setFollowersCount(data.followers_count || 0)
                setFollowingCount(data.following_count || 0)
            } catch (err: any) {
                console.error("Failed to fetch profile:", err)
                setError(err.message || "User not found")
            } finally {
                setLoading(false)
            }
        }

        fetchProfile()
    }, [username, getToken])

    const isSelf = currentUser?.username === username

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <div className="h-20 w-20 rounded-full bg-secondary flex items-center justify-center border border-border">
                    <Users className="h-10 w-10 text-muted-foreground" />
                </div>
                <h1 className="text-2xl font-bold">User not found</h1>
                <p className="text-muted-foreground text-sm">The user @{username} doesn&apos;t exist or hasn&apos;t completed onboarding.</p>
                <Button asChild variant="outline" className="rounded-xl">
                    <Link href="/showcase">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Showcase
                    </Link>
                </Button>
            </div>
        )
    }

    const displayName = profile.display_name || profile.username || "User"

    return (
        <div className="min-h-screen pb-12">
            {/* Background */}
            <div className="fixed inset-0 bg-[url('/assets/noise.png')] opacity-5 pointer-events-none -z-20" />
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/8 rounded-full blur-[100px] pointer-events-none -z-10" />

            <div className="container max-w-5xl mx-auto px-4 pt-6 md:pt-10 space-y-8">
                {/* Back Button */}
                <Button asChild variant="ghost" size="sm" className="rounded-xl text-muted-foreground hover:text-foreground -ml-2">
                    <Link href="/showcase">
                        <ArrowLeft className="h-4 w-4 mr-1.5" />
                        Back
                    </Link>
                </Button>

                {/* Profile Header */}
                <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                    {/* Avatar */}
                    <div className="shrink-0">
                        <div className="h-28 w-28 md:h-36 md:w-36 rounded-full border-4 border-background shadow-2xl overflow-hidden ring-2 ring-border">
                            <Avatar className="h-full w-full">
                                <AvatarImage src={profile.avatar_url} className="object-cover" />
                                <AvatarFallback className="text-3xl font-bold bg-muted">
                                    {displayName[0]?.toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black tracking-tight">{displayName}</h1>
                                {profile.username && (
                                    <p className="text-muted-foreground text-sm font-medium">@{profile.username}</p>
                                )}
                            </div>

                            {/* Follow Button (hidden for self) */}
                            {!isSelf && (
                                <FollowButton
                                    targetUserId={profile.id}
                                    initialIsFollowing={profile.is_following}
                                    onFollowChange={(isFollowing, newCount) => {
                                        setFollowersCount(newCount)
                                    }}
                                />
                            )}
                        </div>

                        {/* Follow Counts */}
                        <FollowCounts
                            followersCount={followersCount}
                            followingCount={followingCount}
                            onClickFollowers={() => {
                                setFollowModalTab("followers")
                                setFollowModalOpen(true)
                            }}
                            onClickFollowing={() => {
                                setFollowModalTab("following")
                                setFollowModalOpen(true)
                            }}
                        />

                        {/* Bio */}
                        {profile.bio && (
                            <p className="text-sm text-foreground/80 max-w-xl leading-relaxed">{profile.bio}</p>
                        )}

                        {/* GitHub + Stats Badges */}
                        <div className="flex items-center gap-3 flex-wrap">
                            {profile.github_username && (
                                <a
                                    href={`https://github.com/${profile.github_username}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <Github className="h-4 w-4" />
                                    @{profile.github_username}
                                </a>
                            )}
                            {profile.rank > 0 && (
                                <Badge variant="outline" className="gap-1 text-xs">
                                    <Trophy className="h-3 w-3 text-yellow-500" />
                                    Rank #{profile.rank}
                                </Badge>
                            )}
                            {profile.current_streak > 0 && (
                                <Badge variant="outline" className="gap-1 text-xs">
                                    <Flame className="h-3 w-3 text-orange-500" />
                                    {profile.current_streak} day streak
                                </Badge>
                            )}
                        </div>

                        {/* Technologies */}
                        {profile.technologies && profile.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {profile.technologies.map((tech) => (
                                    <Badge key={tech} variant="secondary" className="text-xs py-1">
                                        {tech}
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Card className="bg-card border-border">
                        <CardContent className="p-4 flex flex-col items-center text-center">
                            <Star className="h-5 w-5 text-primary mb-1" />
                            <span className="text-xl font-black">{profile.total_score.toLocaleString()}</span>
                            <span className="text-xs text-muted-foreground">Total Score</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-border">
                        <CardContent className="p-4 flex flex-col items-center text-center">
                            <Award className="h-5 w-5 text-emerald-500 mb-1" />
                            <span className="text-xl font-black">{profile.challenges_completed}</span>
                            <span className="text-xs text-muted-foreground">Challenges</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-border">
                        <CardContent className="p-4 flex flex-col items-center text-center">
                            <Flame className="h-5 w-5 text-orange-500 mb-1" />
                            <span className="text-xl font-black">{profile.current_streak}</span>
                            <span className="text-xs text-muted-foreground">Current Streak</span>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-border">
                        <CardContent className="p-4 flex flex-col items-center text-center">
                            <Trophy className="h-5 w-5 text-yellow-500 mb-1" />
                            <span className="text-xl font-black">{profile.longest_streak}</span>
                            <span className="text-xs text-muted-foreground">Best Streak</span>
                        </CardContent>
                    </Card>
                </div>

                {/* Showcases Section */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Video className="h-5 w-5 text-primary" />
                        Project Showcases
                    </h2>

                    {profile.submissions.length === 0 ? (
                        <div className="text-center py-12 border border-dashed border-border rounded-2xl bg-card">
                            <Code2 className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                            <p className="text-muted-foreground text-sm">
                                {isSelf ? "You haven't published any showcases yet." : `${displayName} hasn't published any showcases yet.`}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {profile.submissions.map((sub) => (
                                <ShowcaseCard
                                    key={sub.id}
                                    sub={sub}
                                    onClick={() => setSelectedProject(sub)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Follow List Modal */}
            <FollowListModal
                open={followModalOpen}
                onOpenChange={setFollowModalOpen}
                userId={profile.id}
                initialTab={followModalTab}
                username={profile.username}
            />

            {/* Project Video Modal */}
            <ProjectModal
                sub={selectedProject}
                open={!!selectedProject}
                onClose={() => setSelectedProject(null)}
            />
        </div>
    )
}

// ─── Showcase Card for the profile page ─────────────────────────────────────

function ShowcaseCard({ sub, onClick }: { sub: SubmissionDetail; onClick: () => void }) {
    const thumb = getThumbnailUrl(sub.video_url)
    const hasVideo = !!sub.video_url

    return (
        <div
            onClick={onClick}
            className="group block bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-primary/40 hover:bg-card/90 transition-all duration-200 cursor-pointer"
        >
            {/* Thumbnail */}
            <div className="aspect-video bg-secondary/70 relative overflow-hidden">
                {thumb ? (
                    <img
                        src={thumb}
                        alt={sub.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : hasVideo ? (
                    <video
                        src={`${sub.video_url}#t=0.1`}
                        preload="metadata"
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-zinc-900 to-black">
                        <Code2 className="h-8 w-8 text-primary/60" />
                    </div>
                )}

                {/* Video badge */}
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                    {hasVideo ? (
                        <><Video className="h-3 w-3 text-red-400" /> Demo</>
                    ) : (
                        <><Code2 className="h-3 w-3 text-primary" /> Code</>
                    )}
                </div>
            </div>

            {/* Info */}
            <div className="p-4 space-y-2">
                <h3 className="font-bold text-sm line-clamp-2 group-hover:text-primary transition-colors">
                    {sub.title || "Untitled Project"}
                </h3>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <Heart className="h-3 w-3" />
                        {sub.like_count}
                    </span>
                    <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {timeAgo(sub.created_at)}
                    </span>
                </div>

                {sub.challenge_title && (
                    <Badge variant="outline" className="text-[10px] text-primary border-primary/30 gap-1">
                        <Award className="h-3 w-3" />
                        {sub.challenge_title}
                    </Badge>
                )}

                {sub.project_description && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                        {sub.project_description}
                    </p>
                )}
            </div>
        </div>
    )
}
