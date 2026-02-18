import Link from "next/link"
import { cn } from "@/lib/utils"

interface SectionHeaderProps {
    title: string
    href?: string
    className?: string
}

export function SectionHeader({ title, href, className }: SectionHeaderProps) {
    return (
        <div className={cn("flex items-center justify-between mb-6", className)}>
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            {href && (
                <Link
                    href={href}
                    className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                    View all
                </Link>
            )}
        </div>
    )
}
