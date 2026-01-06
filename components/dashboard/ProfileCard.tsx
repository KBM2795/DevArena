"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, Star, Target, MapPin } from "lucide-react"
import { useUser } from "@clerk/nextjs"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface ProfileCardProps {
    className?: string
}

export function ProfileCard({ className }: ProfileCardProps) {
    const { user } = useUser()

    return (
        <Card className={cn("h-full bg-card/50 backdrop-blur-sm border-border overflow-hidden relative", className)}>
            {/* Background Highlight */}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

            <CardContent className="pt-8 flex flex-col items-center text-center relative z-10">
                <div className="relative mb-4">
                    <div className="h-24 w-24 rounded-full border-4 border-background shadow-xl overflow-hidden">
                        <Image
                            src={user?.imageUrl || "/assets/avatar-placeholder.png"}
                            alt="Profile"
                            width={96}
                            height={96}
                            className="object-cover"
                        />
                    </div>
                    <div className="absolute bottom-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full border-2 border-background">
                        Lv 5
                    </div>
                </div>

                <h2 className="text-xl font-bold mb-1">{user?.fullName || "User Name"}</h2>
                <div className="flex items-center gap-2 text-muted-foreground text-sm mb-6">
                    <MapPin className="h-3 w-3" />
                    <span>Bangalore, India</span>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full mb-6">
                    <div className="flex flex-col items-center p-3 bg-secondary/50 rounded-xl">
                        <Trophy className="h-5 w-5 text-yellow-500 mb-1" />
                        <span className="text-lg font-bold">2,450</span>
                        <span className="text-xs text-muted-foreground">Rank</span>
                    </div>
                    <div className="flex flex-col items-center p-3 bg-secondary/50 rounded-xl">
                        <Star className="h-5 w-5 text-primary mb-1" />
                        <span className="text-lg font-bold">12,680</span>
                        <span className="text-xs text-muted-foreground">Points</span>
                    </div>
                </div>

                <div className="w-full space-y-2 text-left">
                    <div className="flex justify-between text-sm">
                        <span className="font-medium text-muted-foreground">Next Rank: <span className="text-foreground">Expert</span></span>
                        <span className="text-muted-foreground">75%</span>
                    </div>
                    <Progress value={75} className="h-2" />
                </div>

                <div className="mt-8 flex flex-wrap gap-2 justify-center">
                    <Badge variant="outline" className="text-xs py-1">React</Badge>
                    <Badge variant="outline" className="text-xs py-1">Node.js</Badge>
                    <Badge variant="outline" className="text-xs py-1">Algorithms</Badge>
                    <Badge variant="secondary" className="text-xs py-1">+4 more</Badge>
                </div>
            </CardContent>
        </Card>
    )
}
