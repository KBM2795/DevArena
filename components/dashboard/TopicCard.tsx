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
            "group bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-2 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1",
            className
        )}>
            <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                    {icon && (
                        <div className="p-4 rounded-2xl bg-white/10 text-white mb-4">
                            {icon}
                        </div>
                    )}
                </div>
                <CardTitle className="text-2xl font-bold leading-tight group-hover:text-[#F3E8FF] transition-colors text-white">
                    {title}
                </CardTitle>
                {description && <CardDescription className="text-white/60">{description}</CardDescription>}
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm text-white/50">
                        <span>{Math.round(progress)}% Solved</span>
                        <span>{totalSolved}/{totalQuestions}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-white transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full bg-white text-black hover:bg-white/90 rounded-xl h-12 font-semibold text-base group/btn">
                    Continue <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
            </CardFooter>
        </Card>
    )
}
