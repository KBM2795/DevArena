"use client"

import Link from "next/link"
import { Home, ArrowLeft, Search, Gamepad2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
            {/* Background Effects */}
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
                {/* Animated 404 */}
                <div className="relative mb-8">
                    <h1 className="text-[150px] md:text-[200px] font-black leading-none bg-gradient-to-b from-foreground via-foreground/80 to-foreground/20 bg-clip-text text-transparent select-none">
                        404
                    </h1>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Gamepad2 className="h-16 w-16 md:h-20 md:w-20 text-primary/50 animate-pulse" />
                    </div>
                </div>

                {/* Message */}
                <div className="space-y-4 mb-10">
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                        Lost in the Arena
                    </h2>
                    <p className="text-muted-foreground text-lg max-w-md mx-auto">
                        The page you're looking for has vanished into the void.
                        Perhaps it's taking on a challenge elsewhere.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button asChild size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
                        <Link href="/home" className="flex items-center gap-2">
                            <Home className="h-4 w-4" />
                            Back to Dashboard
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="w-full sm:w-auto border-border/50 hover:bg-accent/50">
                        <Link href="/challenges" className="flex items-center gap-2">
                            <Search className="h-4 w-4" />
                            Browse Challenges
                        </Link>
                    </Button>
                </div>

                {/* Go Back Link */}
                <button
                    onClick={() => history.back()}
                    className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Go back to previous page
                </button>

                {/* Decorative Elements */}
                <div className="mt-16 flex items-center justify-center gap-2 text-muted-foreground/50">
                    <div className="h-px w-12 bg-border" />
                    <span className="text-xs uppercase tracking-widest">DevArena</span>
                    <div className="h-px w-12 bg-border" />
                </div>
            </div>
        </div>
    )
}
