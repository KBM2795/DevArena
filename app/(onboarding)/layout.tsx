import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'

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

            <header className="sticky top-0 z-50 w-full border-b border-border bg-card">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
                    <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                        <Image
                            src="/assets/DevArenaFullLogo.png"
                            alt="DevArena"
                            width={140}
                            height={40}
                            className="h-8 w-auto dark:invert"
                        />
                    </Link>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground hidden sm:block">
                            Getting Started
                        </span>
                        <div className="h-6 w-px bg-border hidden sm:block" />
                        <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                            Setup
                        </span>
                    </div>
                </div>
            </header>
            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-4xl">{children}</div>
            </main>
        </div>
    )
}
