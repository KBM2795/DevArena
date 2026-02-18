import React from 'react'
import { DashboardHeader } from '@/components/dashboard/Header'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <DashboardHeader />
            <main className="flex-1 container max-w-screen-2xl mx-auto py-8 px-4 md:px-8">
                {children}
            </main>
        </div>
    )
}
