"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Star, Github, Flame } from "lucide-react"
import { useUser, useAuth } from "@clerk/nextjs"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import { getProfile, UserProfile } from "@/lib/api/profile"
import { FollowCounts } from "@/components/social/FollowCounts"
import { FollowListModal } from "@/components/social/FollowListModal"

interface ProfileCardProps {
    className?: string
}

export function ProfileCard({ className }: ProfileCardProps) {
    const { user } = useUser()
    const { getToken } = useAuth()
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [followModalOpen, setFollowModalOpen] = useState(false)
    const [followModalTab, setFollowModalTab] = useState<"followers" | "following">("followers")

    useEffect(() => {
        async function fetchProfile() {
            try {
                const token = await getToken()
                if (!token) {
                    setError("Not authenticated")
                    setLoading(false)
                    return
                }
                const data = await getProfile(token)
                setProfile(data)
            } catch (err) {
                console.error("Failed to fetch profile:", err)
                setError("Failed to load profile")
            } finally {
                setLoading(false)
            }
        }

        if (user) {
            fetchProfile()
        }
    }, [user, getToken])

    // Show loading skeleton
    if (loading) {
        return (
            <Card className={cn("h-full bg-card border-border overflow-hidden relative animate-pulse", className)}>
                <CardContent className="pt-8 flex flex-col items-center text-center">
                    <div className="h-24 w-24 rounded-full bg-muted mb-4" />
                    <div className="h-6 w-32 bg-muted rounded mb-2" />
                    <div className="h-4 w-24 bg-muted rounded mb-6" />
                    <div className="grid grid-cols-2 gap-4 w-full mb-6">
                        <div className="h-20 bg-muted rounded-xl" />
                        <div className="h-20 bg-muted rounded-xl" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    const displayName = profile?.display_name || user?.fullName || "User"
    const avatarUrl = profile?.avatar_url || user?.imageUrl || "/assets/avatar-placeholder.png"
    const rank = profile?.rank || 0
    const totalScore = profile?.total_score || 0
    const currentStreak = profile?.current_streak || 0
    const technologies = profile?.technologies || []
    const githubUsername = profile?.github_username
    const isNewUser = rank === 0 && totalScore === 0
    const followersCount = profile?.followers_count || 0
    const followingCount = profile?.following_count || 0

    // We need the user's internal ID for the modal — use a placeholder lookup via the profile
    // The FollowListModal will accept a userId (internal) but for self-profile, we can use a search by username
    const selfUsername = profile?.username || ""

    return (
        <Card className={cn("h-full bg-card border-border overflow-hidden relative shadow-sm", className)}>
            {/* Background Highlight */}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

            <CardContent className="pt-8 flex flex-col items-center text-center relative z-10">
                <div className="relative mb-4">
                    <div className="h-24 w-24 rounded-full border-4 border-background shadow-xl overflow-hidden">
                        <Image
                            src={avatarUrl}
                            alt="Profile"
                            width={96}
                            height={96}
                            className="object-cover"
                        />
                    </div>
                    {currentStreak > 0 && (
                        <div className="absolute bottom-0 right-0 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full border-2 border-background flex items-center gap-1">
                            <Flame className="h-3 w-3" />
                            {currentStreak}
                        </div>
                    )}
                </div>

                <h2 className="text-xl font-bold mb-1">{displayName}</h2>

                {/* GitHub Link */}
                {githubUsername && (
                    <a
                        href={`https://github.com/${githubUsername}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-muted-foreground text-sm mb-2 hover:text-foreground transition-colors"
                    >
                        <Github className="h-4 w-4" />
                        <span>@{githubUsername}</span>
                    </a>
                )}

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
                    className="mb-4"
                />

                {/* Follow List Modal */}
                {selfUsername && (
                    <FollowListModal
                        open={followModalOpen}
                        onOpenChange={setFollowModalOpen}
                        userId={selfUsername}
                        initialTab={followModalTab}
                        username={selfUsername}
                    />
                )}

                {isNewUser ? (
                    /* New User Welcome State */
                    <div className="w-full p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20 mb-6">
                        <Badge className="mb-2 bg-primary/20 text-primary border-primary/30">
                            ✨ New Challenger
                        </Badge>
                        <p className="text-sm text-muted-foreground">
                            Welcome! Complete your first challenge to start earning points and climb the ranks.
                        </p>
                    </div>
                ) : (
                    /* Stats Grid for Existing Users */
                    <div className="grid grid-cols-2 gap-4 w-full mb-6">
                        <div className="flex flex-col items-center p-3 bg-secondary/70 border border-border/50 rounded-xl">
                            <Trophy className="h-5 w-5 text-yellow-500 mb-1" />
                            <span className="text-lg font-bold">{rank > 0 ? `#${rank.toLocaleString()}` : "—"}</span>
                            <span className="text-xs text-muted-foreground">Rank</span>
                        </div>
                        <div className="flex flex-col items-center p-3 bg-secondary/70 border border-border/50 rounded-xl">
                            <Star className="h-5 w-5 text-primary mb-1" />
                            <span className="text-lg font-bold">{totalScore.toLocaleString()}</span>
                            <span className="text-xs text-muted-foreground">Score</span>
                        </div>
                    </div>
                )}

                {/* Technologies */}
                {technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2 justify-center">
                        {technologies.slice(0, 4).map((tech) => (
                            <Badge key={tech} variant="outline" className="text-xs py-1">
                                {tech}
                            </Badge>
                        ))}
                        {technologies.length > 4 && (
                            <Badge variant="secondary" className="text-xs py-1">
                                +{technologies.length - 4} more
                            </Badge>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
