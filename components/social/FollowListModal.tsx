"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@clerk/nextjs"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Loader2, Users } from "lucide-react"
import { FollowButton } from "./FollowButton"
import { getFollowers, getFollowing, type FollowUser } from "@/lib/api/follows"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface FollowListModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    userId: string
    initialTab?: "followers" | "following"
    username?: string
}

export function FollowListModal({
    open,
    onOpenChange,
    userId,
    initialTab = "followers",
    username,
}: FollowListModalProps) {
    const { getToken } = useAuth()
    const [activeTab, setActiveTab] = useState<"followers" | "following">(initialTab)
    const [users, setUsers] = useState<FollowUser[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)

    const fetchUsers = useCallback(async (tab: "followers" | "following", pageNum: number, append: boolean = false) => {
        if (pageNum === 1) {
            setInitialLoading(true)
        } else {
            setLoading(true)
        }

        try {
            const token = await getToken() || undefined
            const result = tab === "followers"
                ? await getFollowers(userId, pageNum, token)
                : await getFollowing(userId, pageNum, token)

            if (append) {
                setUsers(prev => [...prev, ...result.data])
            } else {
                setUsers(result.data || [])
            }
            setTotal(result.total)
        } catch (err) {
            console.error("Failed to fetch users:", err)
        } finally {
            setLoading(false)
            setInitialLoading(false)
        }
    }, [userId, getToken])

    // Reset and fetch when tab changes or modal opens
    useEffect(() => {
        if (open) {
            setPage(1)
            setUsers([])
            fetchUsers(activeTab, 1)
        }
    }, [open, activeTab, fetchUsers])

    // Reset tab when initialTab changes
    useEffect(() => {
        setActiveTab(initialTab)
    }, [initialTab])

    const handleLoadMore = () => {
        const nextPage = page + 1
        setPage(nextPage)
        fetchUsers(activeTab, nextPage, true)
    }

    const hasMore = users.length < total

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md bg-card border border-border rounded-3xl p-0 overflow-hidden shadow-2xl">
                <DialogTitle className="sr-only">
                    {activeTab === "followers" ? "Followers" : "Following"}
                    {username ? ` — @${username}` : ""}
                </DialogTitle>

                {/* Tab Bar */}
                <div className="flex border-b border-border">
                    <button
                        onClick={() => setActiveTab("followers")}
                        className={cn(
                            "flex-1 py-3.5 text-sm font-semibold text-center transition-all relative cursor-pointer",
                            activeTab === "followers"
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        Followers
                        {activeTab === "followers" && (
                            <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-primary rounded-full" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab("following")}
                        className={cn(
                            "flex-1 py-3.5 text-sm font-semibold text-center transition-all relative cursor-pointer",
                            activeTab === "following"
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        Following
                        {activeTab === "following" && (
                            <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-primary rounded-full" />
                        )}
                    </button>
                </div>

                {/* User List */}
                <div className="max-h-[400px] overflow-y-auto px-4 pb-4">
                    {initialLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : users.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <Users className="h-10 w-10 mb-3 opacity-40" />
                            <p className="text-sm font-medium">
                                {activeTab === "followers" ? "No followers yet" : "Not following anyone yet"}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-1 pt-2">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-secondary/50 transition-colors group"
                                >
                                    <Link href={`/users/${user.username}`} className="shrink-0">
                                        <Avatar className="h-11 w-11 border border-border">
                                            <AvatarImage src={user.avatar_url} />
                                            <AvatarFallback className="bg-muted text-sm">
                                                {user.display_name?.[0]?.toUpperCase() || "?"}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Link>

                                    <div className="flex-1 min-w-0">
                                        <Link href={`/users/${user.username}`} className="block">
                                            <p className="font-semibold text-sm truncate text-foreground group-hover:text-primary transition-colors">
                                                {user.display_name || user.username}
                                            </p>
                                            {user.username && (
                                                <p className="text-xs text-muted-foreground truncate">
                                                    @{user.username}
                                                </p>
                                            )}
                                        </Link>
                                    </div>

                                    <FollowButton
                                        targetUserId={user.id}
                                        initialIsFollowing={user.is_following}
                                        size="sm"
                                    />
                                </div>
                            ))}

                            {/* Load More */}
                            {hasMore && (
                                <div className="flex justify-center pt-3">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleLoadMore}
                                        disabled={loading}
                                        className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                                    >
                                        {loading ? (
                                            <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                        ) : null}
                                        Load more
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
