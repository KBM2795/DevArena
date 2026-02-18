"use client"

import { cn } from "@/lib/utils"
import { Lock } from "lucide-react"

interface SkillCardProps {
    title: string
    subtitle?: string
    icon?: React.ReactNode
    isLocked?: boolean
    className?: string
}

export function SkillCard({
    title,
    subtitle,
    icon,
    isLocked = false,
    className
}: SkillCardProps) {
    return (
        <div className={cn(
            "group bg-background/50 backdrop-blur-sm border border-border rounded-2xl p-4 flex items-center gap-4 hover:bg-accent/50 transition-all duration-300 cursor-pointer min-h-[80px] shadow-sm",
            className
        )}>
            {icon && (
                <div className="p-2 bg-secondary rounded-lg text-muted-foreground group-hover:text-primary group-hover:scale-110 transition-all">
                    {icon}
                </div>
            )}
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold truncate group-hover:text-primary transition-colors">{title}</h4>
                {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
            </div>
            {isLocked && (
                <Lock className="h-4 w-4 text-muted-foreground/50" />
            )}
        </div>
    )
}
