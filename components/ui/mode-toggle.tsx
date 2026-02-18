"use client"

import * as React from "react"
import { ThemeToggleButton } from "@/components/ui/skiper-ui/skiper26"
import { ThemeToggleButton2 } from "@/components/ui/skiper-ui/skiper4"

export function ModeToggle() {
    return (
        <div className="flex items-center justify-center w-8 h-8">
            <ThemeToggleButton variant="circle" start="top-right" className="bg-transparent text-foreground hover:bg-muted" />
        </div>
    )
}

