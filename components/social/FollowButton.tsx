"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Loader2, UserPlus, UserCheck, UserMinus } from "lucide-react"
import { toggleFollow, getFollowStatus } from "@/lib/api/follows"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface FollowButtonProps {
    targetUserId: string
    initialIsFollowing: boolean
    onFollowChange?: (isFollowing: boolean, followersCount: number) => void
    size?: "sm" | "default"
    className?: string
}

export function FollowButton({
    targetUserId,
    initialIsFollowing,
    onFollowChange,
    size = "default",
    className,
}: FollowButtonProps) {
    const { getToken, isSignedIn } = useAuth()
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
    const [isHovered, setIsHovered] = useState(false)
    const [loading, setLoading] = useState(false)

    // Sync state whenever parent prop changes
    useEffect(() => {
        setIsFollowing(initialIsFollowing)
    }, [initialIsFollowing])

    // On mount and when targetUserId changes, fetch authoritative follow status from API
    useEffect(() => {
        if (!isSignedIn || !targetUserId) return
        let isMounted = true

        async function checkStatus() {
            try {
                const token = await getToken()
                if (!token) return
                const data = await getFollowStatus(targetUserId, token)
                if (isMounted && typeof data.following === "boolean") {
                    setIsFollowing(data.following)
                }
            } catch {
                // Ignore network errors and keep current state
            }
        }

        checkStatus()
        return () => {
            isMounted = false
        }
    }, [targetUserId, isSignedIn, getToken])

    const handleToggle = async () => {
        if (!isSignedIn) {
            toast.error("Sign in to follow users")
            return
        }

        // Optimistic update
        const previousState = isFollowing
        setIsFollowing(!isFollowing)
        setLoading(true)

        try {
            const token = await getToken()
            if (!token) {
                setIsFollowing(previousState)
                toast.error("Authentication failed")
                return
            }

            const result = await toggleFollow(token, targetUserId)
            setIsFollowing(result.following)
            onFollowChange?.(result.following, result.followers_count)
        } catch (err) {
            // Rollback on error
            setIsFollowing(previousState)
            const message = err instanceof Error ? err.message : "Failed to update follow"
            toast.error(message)
        } finally {
            setLoading(false)
        }
    }

    const isSmall = size === "sm"

    if (isFollowing) {
        return (
            <Button
                onClick={handleToggle}
                disabled={loading}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                variant={isHovered ? "destructive" : "outline"}
                className={cn(
                    "transition-all duration-200 font-semibold cursor-pointer",
                    isSmall ? "h-8 px-3 text-xs rounded-lg" : "h-10 px-5 rounded-xl",
                    !isHovered && "border-primary/30 text-primary hover:border-destructive hover:text-destructive",
                    className
                )}
            >
                {loading ? (
                    <Loader2 className={cn("animate-spin", isSmall ? "h-3 w-3" : "h-4 w-4")} />
                ) : isHovered ? (
                    <>
                        <UserMinus className={cn(isSmall ? "h-3 w-3 mr-1" : "h-4 w-4 mr-1.5")} />
                        Unfollow
                    </>
                ) : (
                    <>
                        <UserCheck className={cn(isSmall ? "h-3 w-3 mr-1" : "h-4 w-4 mr-1.5")} />
                        Following
                    </>
                )}
            </Button>
        )
    }

    return (
        <Button
            onClick={handleToggle}
            disabled={loading}
            className={cn(
                "transition-all duration-200 font-semibold cursor-pointer",
                isSmall ? "h-8 px-3 text-xs rounded-lg" : "h-10 px-5 rounded-xl",
                "bg-primary text-primary-foreground hover:bg-primary/90",
                className
            )}
        >
            {loading ? (
                <Loader2 className={cn("animate-spin", isSmall ? "h-3 w-3" : "h-4 w-4")} />
            ) : (
                <>
                    <UserPlus className={cn(isSmall ? "h-3 w-3 mr-1" : "h-4 w-4 mr-1.5")} />
                    Follow
                </>
            )}
        </Button>
    )
}
