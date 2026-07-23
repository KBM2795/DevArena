import { Button } from "@/components/ui/button"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

export function CTA() {
    return (
        <section className="py-24 px-4 md:px-8 relative">
            <div className="container mx-auto max-w-7xl relative">
                <div className="bg-muted/30 dark:bg-muted/10 rounded-[48px] p-8 md:p-20 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[500px]">
                    {/* Decorative Clay Element - Bottom Left as requested */}
                    <div className="absolute bottom-[-90px] right-[-5px] md:bottom-[-140px] md:right-[-20px] w-96 h-96 md:w-[600px] md:h-[600px] z-10 pointer-events-none opacity-100 block">
                        <Image
                            src="/assets/claytoys/tech_arena.png"
                            alt="Tech Arena Clay Toy"
                            width={600}
                            height={600}
                            className="object-contain w-full h-full drop-shadow-2xl "
                        />
                    </div>

                    <div className="absolute top-[-60px] left-[-40px] md:top-[-200px] md:left-[-10px] w-48 h-48 md:w-[300px] md:h-[600px] z-10 pointer-events-none opacity-100 hidden lg:block">
                        <Image
                            src="/assets/claytoys/6.png"
                            alt="Tech Arena Clay Toy"
                            width={600}
                            height={600}
                            className="object-contain w-full h-full drop-shadow-2xl "
                        />
                    </div>

                    <div className="relative z-10 max-w-3xl h-[500px] md:h-[400px] mx-auto space-y-4 md:space-y-8">
                        <h2 className="text-3xl md:text-6xl font-bold tracking-tight text-foreground leading-tight">
                            Ready to build your <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
                                verified portfolio?
                            </span>
                        </h2>

                        <p className="text-sm md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                            Stop endless tutorial loops. Build real software, get automated AI reviews, showcase your work, and discuss with the developer community on DevArena 2.0.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                            <Button size="lg" className="h-12 px-8 rounded-full bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 font-semibold text-lg transition-all hover:scale-105">
                                Start Building Now
                            </Button>
                            <Button variant="outline" size="lg" className="h-12 px-8 rounded-full border-border bg-background text-foreground hover:bg-muted font-semibold text-lg transition-all hover:scale-105">
                                Explore Showcase <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
