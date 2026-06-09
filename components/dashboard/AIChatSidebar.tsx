"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Bot, Send, User, Loader2, RotateCcw } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useChat, type UIMessage } from "@ai-sdk/react"
import ReactMarkdown from "react-markdown"

// Helper to extract text from message parts
function getMessageText(msg: { parts: Array<{ type: string; text?: string }> }): string {
    return msg.parts
        .filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join("")
}

const initialMessages: UIMessage[] = [
    {
        id: "welcome",
        role: "assistant",
        parts: [{ type: "text", text: "Hello! I'm your AI coding assistant. How can I help you with your challenges today?" }],
    }
]

export function AIChatSidebar({ children }: { children: React.ReactNode }) {
    const { messages, sendMessage, regenerate, status, error, setMessages } = useChat<UIMessage>({
        messages: initialMessages,
    })

    const [input, setInput] = useState("")
    const scrollRef = useRef<HTMLDivElement>(null)
    const isStreaming = status === "streaming"
    const isLoading = status === "submitted"

    // Auto-scroll to bottom on new messages or streaming updates
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages, status])

    const handleSend = () => {
        if (!input.trim() || isStreaming || isLoading) return
        const text = input
        setInput("")
        sendMessage({ text })
    }

    return (
        <Sheet>
            <SheetTrigger asChild>
                {children}
            </SheetTrigger>
            <SheetContent className="w-full sm:w-[540px] flex flex-col bg-background/80 backdrop-blur-xl border-l-0 sm:border-l border-white/10 p-0 shadow-2xl h-[100dvh]">
                {/* Header */}
                <SheetHeader className="p-4 sm:p-6 border-b border-white/10 bg-black/5 shrink-0">
                    <SheetTitle className="flex items-center gap-3">
                        <div className="relative h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.3)]">
                            <Bot className="h-6 w-6 text-primary" />
                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                        </div>
                        <div className="flex flex-col items-start">
                            <span className="font-bold text-lg">Arena Assistant</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                {isStreaming ? "Thinking..." : "Online & Ready"}
                            </span>
                        </div>
                    </SheetTitle>
                </SheetHeader>

                {/* Messages Area */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-primary/10 scrollbar-track-transparent"
                >
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex gap-3 sm:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            {/* Avatar */}
                            <div className={`shrink-0 h-8 w-8 rounded-lg flex items-center justify-center border ${msg.role === 'assistant'
                                ? 'bg-primary/10 border-primary/20 text-primary'
                                : 'bg-muted border-white/10 text-muted-foreground'
                                }`}>
                                {msg.role === 'assistant' ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
                            </div>

                            {/* Bubble */}
                            <div className={`flex flex-col max-w-[85%] space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                                    : 'bg-card border border-white/5 text-foreground rounded-tl-sm'
                                    }`}>
                                    {msg.role === 'assistant' ? (
                                        <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-pre:my-2 prose-ul:my-1 prose-ol:my-1 prose-headings:my-2 prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-pre:bg-muted prose-pre:border prose-pre:border-white/5 prose-pre:rounded-lg">
                                            <ReactMarkdown>
                                                {getMessageText(msg)}
                                            </ReactMarkdown>
                                        </div>
                                    ) : (
                                        getMessageText(msg)
                                    )}
                                </div>
                                <span className="text-[10px] text-muted-foreground px-1 opacity-70">
                                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ))}

                    {/* Streaming / Loading indicator */}
                    {(isStreaming || isLoading) && messages[messages.length - 1]?.role === 'user' && (
                        <div className="flex gap-3 sm:gap-4 flex-row">
                            <div className="shrink-0 h-8 w-8 rounded-lg flex items-center justify-center border bg-primary/10 border-primary/20 text-primary">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div className="flex flex-col max-w-[85%] space-y-1 items-start">
                                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm bg-card border border-white/5 text-foreground rounded-tl-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span className="text-xs">Thinking...</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error state */}
                    {error && (
                        <div className="flex gap-3 sm:gap-4 flex-row">
                            <div className="shrink-0 h-8 w-8 rounded-lg flex items-center justify-center border bg-destructive/10 border-destructive/20 text-destructive">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div className="flex flex-col max-w-[85%] space-y-2 items-start">
                                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm bg-destructive/5 border border-destructive/10 text-destructive rounded-tl-sm">
                                    Something went wrong. Please try again.
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => regenerate()}
                                    className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                    Retry
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-3 sm:p-4 bg-background/50 border-t border-white/10 backdrop-blur-sm shrink-0">
                    <div className="relative flex items-end gap-2 bg-muted/30 p-2 rounded-xl border border-white/5 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
                        <Input
                            placeholder="Ask about code..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    handleSend()
                                }
                            }}
                            disabled={isStreaming || isLoading}
                            className="bg-transparent border-0 focus-visible:ring-0 min-h-[44px] px-3 shadow-none resize-none text-base sm:text-sm"
                        />
                        <Button
                            size="icon"
                            onClick={handleSend}
                            disabled={!input.trim() || isStreaming || isLoading}
                            className="shrink-0 h-10 w-10 rounded-lg bg-primary hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/25"
                        >
                            {isStreaming || isLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                    <div className="text-center mt-2 hidden sm:block">
                        <span className="text-[10px] text-muted-foreground/60">
                            Powered by Gemini · AI can make mistakes. Review generated code.
                        </span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    )
}
