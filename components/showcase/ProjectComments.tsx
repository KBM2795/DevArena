"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth, useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2, ThumbsUp, ThumbsDown, MessageSquare, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

interface Comment {
    id: string
    user_id: string
    clerk_user_id: string
    username: string
    display_name: string
    avatar_url: string
    challenge_id?: string
    submission_id?: string
    message: string
    created_at: string
}

interface ProjectCommentsProps {
    submissionId: string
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

export function ProjectComments({ submissionId }: ProjectCommentsProps) {
    const { getToken, isSignedIn } = useAuth()
    const { user } = useUser()
    const [comments, setComments] = useState<Comment[]>([])
    const [message, setMessage] = useState("")
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [isFocused, setIsFocused] = useState(false)

    // Keep track of comment likes (locally simulated for aesthetic details)
    const [localLikes, setLocalLikes] = useState<Record<string, { count: number; liked: boolean; disliked: boolean }>>({})

    const fetchComments = useCallback(async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            params.set("submission_id", submissionId)

            const response = await fetch(`${API_BASE_URL}/api/v1/comments?${params.toString()}`)
            if (response.ok) {
                const data = await response.json()
                // Sort comments newest first for interactive top-level style
                const fetchedComments = data.data || []
                fetchedComments.sort((a: Comment, b: Comment) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                setComments(fetchedComments)
            } else {
                console.error("Failed to fetch comments")
            }
        } catch (error) {
            console.error("Error fetching comments:", error)
        } finally {
            setLoading(false)
        }
    }, [submissionId])

    useEffect(() => {
        fetchComments()
    }, [fetchComments])

    const handlePostComment = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!message.trim() || submitting) return

        setSubmitting(true)
        try {
            const token = await getToken()
            if (!token) {
                toast.error("Please sign in to comment")
                setSubmitting(false)
                return
            }

            const payload = {
                message: message.trim(),
                submission_id: submissionId
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/comments`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                const result = await response.json()
                setComments(prev => [result.data, ...prev])
                setMessage("")
                setIsFocused(false)
                toast.success("Comment posted")
            } else {
                const err = await response.json()
                toast.error(err.error || "Failed to post comment")
            }
        } catch (error) {
            console.error("Error posting comment:", error)
            toast.error("Connection error. Please try again.")
        } finally {
            setSubmitting(false)
        }
    }

    const handleCancel = () => {
        setMessage("")
        setIsFocused(false)
    }

    const toggleLocalLike = (commentId: string) => {
        setLocalLikes(prev => {
            const current = prev[commentId] || { count: 0, liked: false, disliked: false }
            if (current.liked) {
                return {
                    ...prev,
                    [commentId]: { count: current.count - 1, liked: false, disliked: false }
                }
            } else {
                return {
                    ...prev,
                    [commentId]: { count: current.count + 1, liked: true, disliked: false }
                }
            }
        })
    }

    const toggleLocalDislike = (commentId: string) => {
        setLocalLikes(prev => {
            const current = prev[commentId] || { count: 0, liked: false, disliked: false }
            if (current.disliked) {
                return {
                    ...prev,
                    [commentId]: { ...current, disliked: false }
                }
            } else {
                return {
                    ...prev,
                    [commentId]: {
                        count: current.liked ? current.count - 1 : current.count,
                        liked: false,
                        disliked: true
                    }
                }
            }
        })
    }

    return (
        <div className="space-y-6 pt-4">
            {/* Header */}
            <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-foreground">
                    {comments.length} Comment{comments.length !== 1 ? "s" : ""}
                </span>
            </div>

            {/* Input Box (YouTube style) */}
            <div className="flex gap-4 items-start">
                <Avatar className="h-10 w-10 ring-1 ring-border/50 shrink-0">
                    <AvatarImage src={user?.imageUrl} />
                    <AvatarFallback className="text-sm font-bold bg-muted-foreground/10">
                        {user?.primaryEmailAddress?.emailAddress?.substring(0, 2).toUpperCase() || "U"}
                    </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-3">
                    {isSignedIn ? (
                        <div className="group relative">
                            <textarea
                                placeholder="Add a comment..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onFocus={() => setIsFocused(true)}
                                rows={isFocused ? 3 : 1}
                                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground border-b border-border/85 focus:border-foreground focus:outline-none py-1.5 resize-none transition-all duration-200"
                            />
                            {/* Animated line underneath textarea like YouTube */}
                            <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-primary origin-center scale-x-0 transition-transform duration-200 ${isFocused ? 'scale-x-100' : ''}`} />
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-500/80 text-xs">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>Please sign in to participate in the discussions.</span>
                        </div>
                    )}

                    {/* Action buttons shown on focus */}
                    {isFocused && isSignedIn && (
                        <div className="flex justify-end gap-2 animate-in fade-in duration-200">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleCancel}
                                className="rounded-full px-4 h-9 font-semibold text-xs text-muted-foreground hover:text-foreground"
                            >
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                onClick={handlePostComment}
                                disabled={!message.trim() || submitting}
                                className="rounded-full px-4 h-9 font-semibold text-xs bg-primary hover:bg-primary/90 text-primary-foreground"
                            >
                                {submitting && <Loader2 className="h-3 w-3 animate-spin mr-1.5" />}
                                Comment
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Comments List */}
            {loading ? (
                <div className="py-10 flex flex-col items-center justify-center text-muted-foreground space-y-2">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="text-sm">Loading comments...</span>
                </div>
            ) : comments.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-muted-foreground border border-dashed border-border/50 rounded-2xl bg-muted/5">
                    <MessageSquare className="h-8 w-8 text-muted-foreground/30 mb-2" />
                    <h4 className="font-semibold text-sm text-foreground">No comments yet</h4>
                    <p className="text-xs max-w-xs mt-1">
                        Be the first to share suggestions or ask questions about this project!
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {comments.map((comm) => {
                        const likesInfo = localLikes[comm.id] || { count: 0, liked: false, disliked: false }
                        return (
                            <div key={comm.id} className="flex gap-4 group/comment">
                                <Link href={comm.username ? `/users/${comm.username}` : "#"} className="shrink-0 hover:opacity-80 transition-opacity">
                                    <Avatar className="h-10 w-10 ring-1 ring-border/50">
                                        <AvatarImage src={comm.avatar_url} />
                                        <AvatarFallback className="text-xs bg-muted-foreground/10 font-bold">
                                            {comm.display_name?.substring(0, 2).toUpperCase() || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>
                                    
                                    <div className="flex-1 space-y-1">
                                        {/* Author & Time */}
                                        <div className="flex items-center gap-2">
                                            <Link href={comm.username ? `/users/${comm.username}` : "#"} className="text-sm font-semibold text-foreground hover:text-primary transition-colors">
                                                {comm.display_name || comm.username || "Anonymous"}
                                            </Link>
                                            <span className="text-xs text-muted-foreground">
                                                {timeAgo(comm.created_at)}
                                            </span>
                                        </div>

                                    {/* Comment Text */}
                                    <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words leading-relaxed">
                                        {comm.message}
                                    </p>

                                    {/* Interactions Bar (YouTube Style) */}
                                    <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
                                        <button
                                            onClick={() => toggleLocalLike(comm.id)}
                                            className={`flex items-center gap-1.5 hover:text-foreground transition-colors p-1 -m-1 rounded-full ${
                                                likesInfo.liked ? "text-primary hover:text-primary" : ""
                                            }`}
                                        >
                                            <ThumbsUp className={`h-3.5 w-3.5 ${likesInfo.liked ? "fill-current" : ""}`} />
                                            {likesInfo.count > 0 && <span>{likesInfo.count}</span>}
                                        </button>

                                        <button
                                            onClick={() => toggleLocalDislike(comm.id)}
                                            className={`flex items-center hover:text-foreground transition-colors p-1 -m-1 rounded-full ${
                                                likesInfo.disliked ? "text-primary hover:text-primary" : ""
                                            }`}
                                        >
                                            <ThumbsDown className={`h-3.5 w-3.5 ${likesInfo.disliked ? "fill-current" : ""}`} />
                                        </button>

                                        <button className="hover:text-foreground transition-colors font-semibold px-2 py-0.5 rounded-full hover:bg-muted/50">
                                            Reply
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
