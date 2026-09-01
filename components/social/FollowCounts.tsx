"use client"

import { cn } from "@/lib/utils"

interface FollowCountsProps {
    followersCount: number
    followingCount: number
    onClickFollowers?: () => void
    onClickFollowing?: () => void
    className?: string
}

const formatCount = (count: number): string => {
    if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\.0$/, "") + "M"
    if (count >= 1000) return (count / 1000).toFixed(1).replace(/\.0$/, "") + "K"
    return count.toString()
}

export function FollowCounts({
    followersCount,
    followingCount,
    onClickFollowers,
    onClickFollowing,
    className,
}: FollowCountsProps) {
    return (
        <div className={cn("flex items-center gap-4 text-sm", className)}>
            <button
                onClick={onClickFollowers}
                className="hover:underline underline-offset-2 transition-all cursor-pointer group"
            >
                <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                    {formatCount(followersCount)}
                </span>{" "}
                <span className="text-muted-foreground">
                    {followersCount === 1 ? "Follower" : "Followers"}
                </span>
            </button>

            <span className="text-border">·</span>

            <button
                onClick={onClickFollowing}
                className="hover:underline underline-offset-2 transition-all cursor-pointer group"
            >
                <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                    {formatCount(followingCount)}
                </span>{" "}
                <span className="text-muted-foreground">Following</span>
            </button>
        </div>
    )
}
