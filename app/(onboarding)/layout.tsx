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
        <div className="min-h-screen bg-background text-foreground flex flex-col relative">
            {/* Background Effects */}
            <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

            <header className="w-full py-4 px-6 border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                        <Image
                            src="/assets/DevArenaFullLogo.png"
                            alt="DevArena"
                            width={140}
                            height={40}
                            className="h-8 w-auto"
                        />
                    </Link>
                    <div className="flex items-center gap-3">
                        <span className="text-xs uppercase tracking-wider text-muted-foreground hidden sm:block">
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
