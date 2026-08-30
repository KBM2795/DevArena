import Image from "next/image"

export function WhyDevArena() {
    return (
        <section id="why-devarena" className="py-24 px-4 md:px-8 relative">
            

            <div className="container mx-auto max-w-7xl relative z-10">
                <div className="bg-card border border-border shadow-lg rounded-[48px] p-8 md:p-12 lg:p-20 overflow-hidden relative">
                    <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">
                        {/* Left Column: Text & Features (Narrower) */}
                        <div className="lg:col-span-5 space-y-12">
                            <div className="space-y-6">
                                <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.1]">
                                    Why Developers <br className="hidden md:block" />
                                    <span className="text-muted-foreground">Choose DevArena 2.0</span>
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed">
                                    Traditional coding platforms focus on abstract LeetCode algorithms. DevArena 2.0 is built for shipping real-world projects, community feedback, and verified developer portfolios.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {/* Feature 1 */}
                                <div className="group bg-secondary/60 dark:bg-secondary/70 text-card-foreground p-3.5 rounded-2xl shadow-sm border border-border/80 flex items-center gap-4 transition-all hover:border-primary/40 hover:bg-secondary/90 hover:shadow-md hover:scale-[1.02] duration-300">
                                    <div className="flex-none w-10 h-10 rounded-xl bg-[#FFF0E6] dark:bg-orange-500/15 dark:border dark:border-orange-500/30 flex items-center justify-center relative shadow-inner">
                                        <div className="w-5 h-5 relative">
                                            <Image
                                                src="/assets/clay/codingBracket.png"
                                                alt="AI Code Review"
                                                fill
                                                className="object-contain"
                                            />
                                        </div>
                                    </div>
                                    <h3 className="font-semibold text-foreground text-sm">Automated Test Runner & Gemini AI Code Review</h3>
                                </div>

                                {/* Feature 2 */}
                                <div className="group bg-secondary/60 dark:bg-secondary/70 text-card-foreground p-3.5 rounded-2xl shadow-sm border border-border/80 flex items-center gap-4 transition-all hover:border-primary/40 hover:bg-secondary/90 hover:shadow-md hover:scale-[1.02] duration-300">
                                    <div className="flex-none w-10 h-10 rounded-xl bg-[#E6F4FF] dark:bg-blue-500/15 dark:border dark:border-blue-500/30 flex items-center justify-center relative shadow-inner">
                                        <div className="w-5 h-5 relative">
                                            <Image
                                                src="/assets/clay/aim.png"
                                                alt="Project Showcase"
                                                fill
                                                className="object-contain"
                                            />
                                        </div>
                                    </div>
                                    <h3 className="font-semibold text-foreground text-sm">Project Showcase & Interactive Community Discussions</h3>
                                </div>

                                {/* Feature 3 */}
                                <div className="group bg-secondary/60 dark:bg-secondary/70 text-card-foreground p-3.5 rounded-2xl shadow-sm border border-border/80 flex items-center gap-4 transition-all hover:border-primary/40 hover:bg-secondary/90 hover:shadow-md hover:scale-[1.02] duration-300">
                                    <div className="flex-none w-10 h-10 rounded-xl bg-[#F3E8FF] dark:bg-purple-500/15 dark:border dark:border-purple-500/30 flex items-center justify-center relative shadow-inner">
                                        <div className="w-5 h-5 relative">
                                            <Image
                                                src="/assets/clay/rocket.png"
                                                alt="Verified Portfolio"
                                                fill
                                                className="object-contain"
                                            />
                                        </div>
                                    </div>
                                    <h3 className="font-semibold text-foreground text-sm">Verified Developer Profile & Proof-of-Work Portfolio</h3>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Visual (Wider) */}
                        <div className="lg:col-span-7 relative">
                            <div className="relative rounded-3xl overflow-hidden transform rotate-1 transition hover:rotate-0 duration-500">
                                <Image
                                    src="/assets/clay/codeBlock.png"
                                    alt="DevArena Platform Preview"
                                    width={1000}
                                    height={1000}
                                    className="w-full h-auto object-cover"
                                />
                            </div>

                            </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
