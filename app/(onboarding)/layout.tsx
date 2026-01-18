import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function OnboardingLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { sessionClaims } = await auth()

    // Redirect to home if user has already completed onboarding
    if (sessionClaims?.metadata?.onboardingComplete === true) {
        redirect('/home')
    }

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <header className="w-full py-6 px-8">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <span className="text-2xl font-bold tracking-tight">DevArena</span>
                    <span className="text-sm text-muted-foreground">Getting Started</span>
                </div>
            </header>
            <main className="flex-1 flex items-center justify-center px-4 pb-12">
                <div className="w-full max-w-4xl">{children}</div>
            </main>
        </div>
    )
}
