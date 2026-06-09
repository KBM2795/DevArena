"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useAuth, useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2, Send, MessageSquare, AlertTriangle } from "lucide-react"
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

interface ChatSectionProps {
    challengeId?: string
    submissionId?: string
    title?: string
    description?: string
}

export function ChatSection({ challengeId, submissionId, title = "Discussion", description = "Suggestions, questions, and feedback." }: ChatSectionProps) {
    const { getToken, isSignedIn } = useAuth()
    const { user } = useUser()
    const [comments, setComments] = useState<Comment[]>([])
    const [message, setMessage] = useState("")
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const commentsEndRef = useRef<HTMLDivElement>(null)

    const fetchComments = useCallback(async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (submissionId) {
                params.set("submission_id", submissionId)
            } else if (challengeId) {
                params.set("challenge_id", challengeId)
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/comments?${params.toString()}`)
            if (response.ok) {
                const data = await response.json()
                setComments(data.data || [])
            } else {
                console.error("Failed to fetch comments")
            }
        } catch (error) {
            console.error("Error fetching comments:", error)
        } finally {
            setLoading(false)
        }
    }, [challengeId, submissionId])

    useEffect(() => {
        fetchComments()
    }, [fetchComments])

    // Auto-scroll comments to bottom when loaded or updated
    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [comments])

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

            const payload: Record<string, any> = {
                message: message.trim()
            }
            if (submissionId) {
                payload.submission_id = submissionId
            } else if (challengeId) {
                payload.challenge_id = challengeId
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
                setComments(prev => [...prev, result.data])
                setMessage("")
                toast.success("Comment posted successfully")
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

    return (
        <Card className="bg-card border-border/50 rounded-3xl h-[600px] flex flex-col overflow-hidden">
            <CardHeader className="border-b border-border/50 bg-muted/20 pb-4">
                <CardTitle className="flex items-center gap-2 text-primary">
                    <MessageSquare className="h-5 w-5" />
                    {title}
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                    {description}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
                {loading ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-sm">Loading discussions...</span>
                    </div>
                ) : comments.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                        <MessageSquare className="h-10 w-10 text-muted-foreground/30 mb-2" />
                        <h3 className="font-semibold text-foreground">No discussions yet</h3>
                        <p className="text-xs max-w-xs mt-1">
                            Be the first to share suggestions or ask questions about this project!
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {comments.map((comm) => {
                            const isOwn = user?.id === comm.clerk_user_id
                            return (
                                <div
                                    key={comm.id}
                                    className={`flex gap-3 max-w-[85%] ${isOwn ? "ml-auto flex-row-reverse" : ""}`}
                                >
                                    <Avatar className="h-8 w-8 ring-1 ring-border/50 shrink-0">
                                        <AvatarImage src={comm.avatar_url} />
                                        <AvatarFallback className="text-xs">{comm.display_name?.substring(0, 2).toUpperCase() || "U"}</AvatarFallback>
                                    </Avatar>
                                    <div className="space-y-1">
                                        <div className={`flex items-baseline gap-2 text-xs text-muted-foreground ${isOwn ? "flex-row-reverse" : ""}`}>
                                            <span className="font-semibold text-foreground">{comm.display_name || comm.username || "Anonymous"}</span>
                                            <span>•</span>
                                            <span>
                                                {new Date(comm.created_at).toLocaleDateString("en-IN", {
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </span>
                                        </div>
                                        <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                                            isOwn
                                                ? "bg-primary text-primary-foreground rounded-tr-none"
                                                : "bg-muted/50 border border-border/40 rounded-tl-none text-foreground"
                                        }`}>
                                            <p className="whitespace-pre-wrap break-words">{comm.message}</p>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={commentsEndRef} />
                    </div>
                )}
            </CardContent>
            <div className="p-4 border-t border-border/50 bg-muted/10">
                {isSignedIn ? (
                    <form onSubmit={handlePostComment} className="flex gap-2 items-end">
                        <textarea
                            placeholder="Ask a question or offer a suggestion..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="bg-background border border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl min-h-[44px] max-h-[120px] resize-none p-3 focus-visible:ring-primary/50 flex-1 outline-none focus:border-primary/50 text-sm"
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault()
                                    handlePostComment(e as unknown as React.FormEvent)
                                }
                            }}
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={!message.trim() || submitting}
                            className="rounded-xl shrink-0 h-11 w-11"
                        >
                            {submitting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                        </Button>
                    </form>
                ) : (
                    <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-500/80 text-xs">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Please sign in to participate in the discussions.</span>
                    </div>
                )}
            </div>
        </Card>
    )
}
