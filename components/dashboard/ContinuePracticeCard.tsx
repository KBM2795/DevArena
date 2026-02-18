"use client"

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ContinuePracticeCardProps {
    title: string
    icon?: React.ReactNode
    progress: number
    pointsToNextStar?: number
    className?: string
}

export function ContinuePracticeCard({
    title,
    icon,
    progress,
    pointsToNextStar = 100,
    className,
}: ContinuePracticeCardProps) {
    return (
        <div className={cn(
            "group relative bg-background/50 backdrop-blur-sm border border-border rounded-3xl p-6 hover:bg-accent/50 transition-all duration-300 hover:-translate-y-1 overflow-hidden shadow-sm",
            className
        )}>
            {/* Background decoration */}
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-primary/20 transition-colors" />

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-12">
                    <div className="flex items-center gap-3">
                        {icon && <div className="text-muted-foreground group-hover:text-primary transition-colors">{icon}</div>}
                        <h3 className="text-xl font-bold">{title}</h3>
                    </div>
                    <Button size="icon" variant="ghost" className="rounded-full bg-background/50 text-muted-foreground hover:bg-accent hover:text-foreground border border-border w-10 h-10">
                        <ChevronRight className="h-5 w-5" />
                    </Button>
                </div>

                <div className="space-y-3">
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">
                        <span className="text-foreground font-bold">{progress}%</span> ({pointsToNextStar} points to next star)
                    </p>
                </div>
            </div>
        </div>
    )
}
