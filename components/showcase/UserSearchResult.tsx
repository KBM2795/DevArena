"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { FollowButton } from "@/components/social/FollowButton"
import { type FollowUser } from "@/lib/api/follows"
import Link from "next/link"
import { CheckCircle2, Video, Award, Trophy, Flame } from "lucide-react"

interface UserSearchResultProps {
    user: FollowUser
}

const formatCount = (count: number): string => {
    if (!count) return "0"
    if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\.0$/, "") + "M"
    if (count >= 1000) return (count / 1000).toFixed(1).replace(/\.0$/, "") + "K"
    return count.toString()
}

export function UserSearchResult({ user }: UserSearchResultProps) {
    const profileUrl = `/users/${user.username || user.id}`

    return (
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 p-5 sm:p-6 bg-card/80 hover:bg-card border border-border rounded-3xl transition-all duration-300 shadow-sm hover:shadow-md group">
            {/* Big YouTube-style circular channel avatar */}
            <Link href={profileUrl} className="shrink-0 self-center sm:self-auto">
                <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-full overflow-hidden border-2 border-border group-hover:border-primary/50 transition-all duration-300 ring-4 ring-primary/5">
                    <Avatar className="h-full w-full">
                        <AvatarImage src={user.avatar_url} className="object-cover" />
                        <AvatarFallback className="bg-secondary text-2xl font-bold">
                            {user.display_name?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase() || "U"}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </Link>

            {/* Middle Channel Information (YouTube style) */}
            <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left w-full sm:w-auto">
                <div>
                    <Link href={profileUrl} className="inline-flex items-center gap-1.5 group/name">
                        <h3 className="font-extrabold text-lg sm:text-xl text-foreground group-hover/name:text-primary transition-colors truncate">
                            {user.display_name || user.username || "Anonymous"}
                        </h3>
                        <CheckCircle2 className="h-4 w-4 text-primary fill-primary/20 shrink-0" />
                    </Link>

                    {/* Channel Handle & Stats line (YouTube format) */}
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm text-muted-foreground flex-wrap pt-0.5 font-medium">
                        {user.username && (
                            <span>@{user.username}</span>
                        )}
                        <span>•</span>
                        <span className="text-foreground font-semibold">
                            {formatCount(user.followers_count)} {user.followers_count === 1 ? "follower" : "followers"}
                        </span>
                        <span>•</span>
                        <span>
                            {user.project_count || 0} {user.project_count === 1 ? "video" : "videos"}
                        </span>
                        {user.challenges_completed > 0 && (
                            <>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1 text-primary">
                                    <Award className="h-3 w-3" />
                                    {user.challenges_completed} challenges
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Bio snippet */}
                {user.bio ? (
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed max-w-xl mx-auto sm:mx-0">
                        {user.bio}
                    </p>
                ) : (
                    <p className="text-xs text-muted-foreground/60 italic">
                        Developer in DevArena Arena
                    </p>
                )}

                {/* Score & Rank tags */}
                <div className="flex items-center justify-center sm:justify-start gap-2 pt-1 flex-wrap">
                    {user.total_score > 0 && (
                        <Badge variant="secondary" className="text-xs py-0.5 px-2 gap-1 bg-secondary/80 font-mono">
                            <Flame className="h-3 w-3 text-primary" />
                            {user.total_score.toLocaleString()} pts
                        </Badge>
                    )}
                    {user.rank > 0 && (
                        <Badge variant="outline" className="text-xs py-0.5 px-2 gap-1 border-primary/30 text-primary">
                            <Trophy className="h-3 w-3 text-yellow-500" />
                            #{user.rank}
                        </Badge>
                    )}
                </div>
            </div>

            {/* Right: YouTube-style prominent Follow / Subscribed button */}
            <div className="shrink-0 self-center sm:self-auto w-full sm:w-auto flex justify-center sm:justify-end pt-2 sm:pt-0">
                <FollowButton
                    targetUserId={user.id}
                    initialIsFollowing={user.is_following}
                    className="w-full sm:w-auto min-w-[110px] h-10 rounded-full font-bold shadow-sm"
                />
            </div>
        </div>
    )
}
