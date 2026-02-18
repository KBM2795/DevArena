"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

export function PrepKitBanner() {

    const router = useRouter()

    return (
        <div className="group relative bg-background/50 backdrop-blur-sm border border-border rounded-3xl p-8 hover:bg-accent/50 transition-all duration-300 overflow-hidden shadow-sm">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl md:text-3xl font-bold">Starter pack (Made for you)</h2>
                        <Badge className="bg-[#4F46E5] text-white hover:bg-[#4F46E5]/90 border-0">New</Badge>
                    </div>
                    <p className="text-muted-foreground">
                        53 Practice Challenges 
                    </p>
                </div>
                <Button 
                onClick={() => {router.push("/challenges")}}
                size="lg" className="bg-[#10B981] hover:bg-[#10B981]/90 text-white border-0 shadow-lg shadow-[#10B981]/20 rounded-xl px-8 font-bold">
                    Start Preparation
                </Button>
            </div>
        </div>
    )
}
