import { Button } from "@/components/ui/button"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

export function CTA() {
    return (
        <section className="py-24 px-4 md:px-8 relative">
            <div className="container mx-auto max-w-7xl relative">
                <div className="bg-[#F6F6F3] rounded-[48px] p-8 md:p-20 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[500px]">
                    {/* Background Gradients */}
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />

                    {/* Decorative Clay Element - Bottom Left as requested */}
                    <div className="absolute bottom-[-90px] right-[-5px] md:bottom-[-140px] md:right-[-20px] w-96 h-96 md:w-[600px] md:h-[600px] z-10 pointer-events-none opacity-100 block">
                        <Image
                            src="/assets/claytoys/tech arena.png"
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

                    <div className="relative z-10 max-w-3xl mx-auto space-y-8">
                        <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-black leading-tight">
                            Ready to build your <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
                                engineering career?
                            </span>
                        </h2>

                        <p className="text-lg md:text-xl text-black/70 max-w-2xl mx-auto leading-relaxed">
                            Stop watching tutorials. Start shipping code. Join thousands of developers building real-world projects on DevArena.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                            <Button size="lg" className="h-14 px-8 rounded-full bg-black text-white hover:bg-black/90 font-semibold text-lg transition-all hover:scale-105">
                                Start Coding Now
                            </Button>
                            <Button variant="outline" size="lg" className="h-14 px-8 rounded-full border-black/10 bg-white text-black hover:bg-black/5 font-semibold text-lg transition-all hover:scale-105">
                                View Challenges <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
