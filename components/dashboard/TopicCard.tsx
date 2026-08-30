"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface TopicCardProps {
    title: string
    description?: string
    icon?: React.ReactNode
    totalSolved?: number
    totalQuestions?: number
    href?: string
    className?: string
}

export function TopicCard({
    title,
    description,
    icon,
    totalSolved = 0,
    totalQuestions = 0,
    href = "#",
    className,
}: TopicCardProps) {
    const progress = totalQuestions > 0 ? (totalSolved / totalQuestions) * 100 : 0

    return (
        <Card className={cn(
            "group bg-card border border-border rounded-3xl p-2 hover:border-primary/40 hover:bg-card/90 transition-all duration-300 hover:-translate-y-1 shadow-sm",
            className
        )}>
            <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                    {icon && (
                        <div className="p-4 rounded-2xl bg-secondary text-primary mb-4 border border-border/50">
                            {icon}
                        </div>
                    )}
                </div>
                <CardTitle className="text-2xl font-bold leading-tight group-hover:text-primary transition-colors text-foreground">
                    {title}
                </CardTitle>
                {description && <CardDescription className="text-muted-foreground">{description}</CardDescription>}
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm text-muted-foreground font-medium">
                        <span>{Math.round(progress)}% Solved</span>
                        <span>{totalSolved}/{totalQuestions}</span>
                    </div>
                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl h-12 font-semibold text-base group/btn">
                    Continue <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
            </CardFooter>
        </Card>
    )
}
