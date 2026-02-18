"use client"

import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function Hero() {
    const router = useRouter()
    return (
        <section className="relative w-full bg-background overflow-hidden min-h-[80vh] md:min-h-[140vh] flex flex-col items-center pt-24 md:pt-32 pb-20">
            {/* Background Image */}
            <div className="absolute inset-0 w-full h-full z-0 translate-y-100 md:translate-y-80">
                <Image
                    src="/assets/hero_bg.png"
                    alt="DevArena Clay Background"
                    width={1920}
                    height={1280}
                    className="object-cover object-top opacity-100 dark:opacity-40"
                    priority
                />
            </div>

            <div className="container relative z-10 px-6 md:px-12 flex flex-col items-center text-center gap-4 md:gap-5">

                {/* Headline */}
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground max-w-4xl leading-tight drop-shadow-sm">
                    Turn your coding skills <br className="hidden md:block" />
                    into a career
                </h1>

                {/* Subheadline */}
                <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed font-medium drop-shadow-sm">
                    The first developer platform where you solve real-world startup challenges, get instant AI code reviews, and get hired based on your skills.
                </p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-center justify-center mt-6">
                    <Button onClick={() => { router.push('/home') }} size="lg" className="w-full sm:w-auto bg-black hover:bg-black/90 text-white dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-full text-lg px-8 py-6 font-semibold shadow-xl transition-all hover:scale-105">
                        Start building for free &rarr;
                    </Button>
                    <Button variant="outline" size="lg" className="w-full sm:w-auto border-2 border-primary/10 bg-white/50 dark:bg-black/50 backdrop-blur-sm text-foreground hover:bg-white/80 dark:hover:bg-black/80 rounded-full text-lg px-8 py-6 font-semibold shadow-lg transition-all hover:scale-105">
                        For Startups: Hire Talent (soon)
                    </Button>
                </div>
            </div>
            {/* Blur/Fade Effect at the bottom */}
            <div className="absolute bottom-0 left-0 w-full h-24 md:h-32 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none" />
        </section>
    )
}
