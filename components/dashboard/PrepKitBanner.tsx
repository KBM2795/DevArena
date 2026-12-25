"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

export function PrepKitBanner() {

    const router = useRouter()

    return (
        <div className="group relative bg-[#17203a] text-white dark:bg-secondary rounded-2xl p-8 transition-all duration-300 overflow-hidden">

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <h2 className="font-display text-2xl md:text-3xl font-semibold">Starter pack (Made for you)</h2>
                        <Badge className="bg-[#ffcb4d] text-[#17203a]">New</Badge>
                    </div>
                    <p className="text-white/70">
                        53 Practice Challenges 
                    </p>
                </div>
                <Button 
                onClick={() => {router.push("/challenges")}}
                size="lg" className="h-12 px-8 text-base">
                    Start Preparation
                </Button>
            </div>
        </div>
    )
}
