"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Crown } from "lucide-react"
import Link from "next/link"

interface LeaderboardEntry {
    rank: number
    user_id?: string
    display_name: string
    username: string
    avatar_url: string
    total_score: number
}

// Format score for display
const formatScore = (score: number): string => {
    return score.toLocaleString()
}

export function TopThree({ users }: { users: LeaderboardEntry[] }) {
    const [first, second, third] = users

    if (!first || !second || !third) {
        return null
    }

    return (
        <div className="flex justify-center items-end gap-4 md:gap-8 pb-8 mt-24">
            {/* Rank 2 (Silver) */}
            <div className="flex flex-col items-center">
                <Link
                    href={`/users/${second.username || second.user_id}`}
                    className="flex flex-col items-center group cursor-pointer"
                >
                    <div className="relative mb-4">
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce">
                            <Crown className="h-8 w-8 text-[#8fa3c4] fill-[#8fa3c4]/30" />
                        </div>
                        <div className="h-24 w-24 rounded-full border-4 border-[#a9bad6] p-1 bg-background relative overflow-hidden group-hover:scale-105 group-hover:border-primary/60 transition-all duration-300">
                            <Avatar className="h-full w-full">
                                <AvatarImage src={second.avatar_url} className="object-cover" />
                                <AvatarFallback>{second.display_name?.[0] || "?"}</AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#a9bad6] text-[#17203a] font-bold h-6 w-6 rounded-full flex items-center justify-center text-sm">
                            2
                        </div>
                    </div>
                    <div className="text-center">
                        <h3 className="font-display font-semibold text-lg truncate max-w-[120px] group-hover:text-primary transition-colors">
                            {second.display_name || second.username}
                        </h3>
                        <p className="text-sm text-points font-semibold">{formatScore(second.total_score)}</p>
                    </div>
                </Link>
                {/* Podium Step */}
                <div className="w-24 md:w-32 h-24 rounded-t-xl mt-4 bg-secondary" />
            </div>

            {/* Rank 1 (Gold) */}
            <div className="flex flex-col items-center z-10 -mt-8">
                <Link
                    href={`/users/${first.username || first.user_id}`}
                    className="flex flex-col items-center group cursor-pointer"
                >
                    <div className="relative mb-4">
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 animate-bounce duration-1000">
                            <Crown className="h-10 w-10 text-[#f0b32e] fill-[#f0b32e]/30" />
                        </div>
                        <div className="h-32 w-32 rounded-full border-4 border-[#f5bf3f] p-1 bg-background relative overflow-hidden group-hover:scale-105 group-hover:border-points transition-all duration-300">
                            <Avatar className="h-full w-full">
                                <AvatarImage src={first.avatar_url} className="object-cover" />
                                <AvatarFallback>{first.display_name?.[0] || "?"}</AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#f5bf3f] text-[#17203a] font-bold h-8 w-8 rounded-full flex items-center justify-center text-lg ring-4 ring-background">
                            1
                        </div>
                    </div>
                    <div className="text-center mb-2">
                        <h3 className="font-display font-semibold text-xl truncate max-w-[150px] group-hover:text-primary transition-colors">
                            {first.display_name || first.username}
                        </h3>
                        <p className="text-base text-points font-bold">{formatScore(first.total_score)}</p>
                    </div>
                </Link>
                {/* Podium Step */}
                <div className="w-28 md:w-40 h-32 rounded-t-xl mt-2 bg-tint-yellow">
                </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="flex flex-col items-center">
                <Link
                    href={`/users/${third.username || third.user_id}`}
                    className="flex flex-col items-center group cursor-pointer"
                >
                    <div className="relative mb-4">
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce delay-100">
                            <Crown className="h-8 w-8 text-[#cf7a45] fill-[#cf7a45]/30" />
                        </div>
                        <div className="h-24 w-24 rounded-full border-4 border-[#d98f5f] p-1 bg-background relative overflow-hidden group-hover:scale-105 group-hover:border-primary/60 transition-all duration-300">
                            <Avatar className="h-full w-full">
                                <AvatarImage src={third.avatar_url} className="object-cover" />
                                <AvatarFallback>{third.display_name?.[0] || "?"}</AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#d98f5f] text-[#17203a] font-bold h-6 w-6 rounded-full flex items-center justify-center text-sm">
                            3
                        </div>
                    </div>
                    <div className="text-center">
                        <h3 className="font-display font-semibold text-lg truncate max-w-[120px] group-hover:text-primary transition-colors">
                            {third.display_name || third.username}
                        </h3>
                        <p className="text-sm text-points font-semibold">{formatScore(third.total_score)}</p>
                    </div>
                </Link>
                {/* Podium Step */}
                <div className="w-24 md:w-32 h-20 rounded-t-xl mt-4 bg-secondary" />
            </div>
        </div>
    )
}
