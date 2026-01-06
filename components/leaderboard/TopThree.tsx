"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Crown } from "lucide-react"

interface LeaderboardUser {
    rank: number
    name: string
    score: string
    avatar: string
    about: string
}

export function TopThree({ users }: { users: LeaderboardUser[] }) {
    const [first, second, third] = users

    return (
        <div className="flex justify-center items-end gap-4 md:gap-8 pb-8 mt-12">
            {/* Rank 2 (Silver) */}
            <div className="flex flex-col items-center">
                <div className="relative mb-4 group">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce">
                        <Crown className="h-8 w-8 text-gray-400 fill-gray-400/20" />
                    </div>
                    <div className="h-24 w-24 rounded-full border-4 border-gray-400 p-1 bg-background relative overflow-hidden">
                        <Avatar className="h-full w-full">
                            <AvatarImage src={second.avatar} className="object-cover" />
                            <AvatarFallback>{second.name[0]}</AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gray-400 text-black font-bold h-6 w-6 rounded-full flex items-center justify-center text-sm shadow-lg">
                        2
                    </div>
                </div>
                <div className="text-center">
                    <h3 className="font-bold text-lg truncate max-w-[120px]">{second.name}</h3>
                    <p className="text-sm text-primary font-semibold">{second.score}</p>
                </div>
                {/* Podium Step */}
                <div className="w-24 md:w-32 h-24 bg-gradient-to-t from-gray-900 to-gray-800/50 rounded-t-lg mt-4 border-t-4 border-gray-400" />
            </div>

            {/* Rank 1 (Gold) */}
            <div className="flex flex-col items-center z-10 -mt-8">
                <div className="relative mb-4 group">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 animate-bounce duration-1000">
                        <Crown className="h-10 w-10 text-yellow-500 fill-yellow-500/20" />
                    </div>
                    <div className="h-32 w-32 rounded-full border-4 border-yellow-500 p-1 bg-background relative overflow-hidden shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                        <Avatar className="h-full w-full">
                            <AvatarImage src={first.avatar} className="object-cover" />
                            <AvatarFallback>{first.name[0]}</AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-yellow-500 text-black font-bold h-8 w-8 rounded-full flex items-center justify-center text-lg shadow-xl ring-4 ring-background">
                        1
                    </div>
                </div>
                <div className="text-center mb-2">
                    <h3 className="font-bold text-xl truncate max-w-[150px]">{first.name}</h3>
                    <p className="text-base text-primary font-bold">{first.score}</p>
                </div>
                {/* Podium Step */}
                <div className="w-28 md:w-40 h-32 bg-gradient-to-t from-yellow-900/40 to-yellow-600/20 rounded-t-lg mt-2 border-t-4 border-yellow-500/50 backdrop-blur-sm relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('/assets/noise.png')] opacity-10 mix-blend-overlay"></div>
                </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="flex flex-col items-center">
                <div className="relative mb-4 group">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce delay-100">
                        <Crown className="h-8 w-8 text-orange-700 fill-orange-700/20" />
                    </div>
                    <div className="h-24 w-24 rounded-full border-4 border-orange-700 p-1 bg-background relative overflow-hidden">
                        <Avatar className="h-full w-full">
                            <AvatarImage src={third.avatar} className="object-cover" />
                            <AvatarFallback>{third.name[0]}</AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-orange-700 text-white font-bold h-6 w-6 rounded-full flex items-center justify-center text-sm shadow-lg">
                        3
                    </div>
                </div>
                <div className="text-center">
                    <h3 className="font-bold text-lg truncate max-w-[120px]">{third.name}</h3>
                    <p className="text-sm text-primary font-semibold">{third.score}</p>
                </div>
                {/* Podium Step */}
                <div className="w-24 md:w-32 h-20 bg-gradient-to-t from-orange-950 to-orange-900/50 rounded-t-lg mt-4 border-t-4 border-orange-900" />
            </div>
        </div>
    )
}
