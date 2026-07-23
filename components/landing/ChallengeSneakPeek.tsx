import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { ArrowRight, Database, Layout, Layers } from "lucide-react"

export function ChallengeSneakPeek() {
    const challenges = [
        {
            title: "AI-Powered Code Reviewer & Agent",
            tech: "Next.js + Gemini API",
            type: "Fullstack / AI",
            icon: <Layers className="h-6 w-6 text-[#8B5CF6]" />,
            bgColor: "bg-[#F3E8FF]",
            difficulty: "Intermediate"
        },
        {
            title: "Scalable Auth & Submission Worker",
            tech: "Go + Supabase",
            type: "Backend",
            icon: <Database className="h-6 w-6 text-[#4F46E5]" />,
            bgColor: "bg-[#EEF2FF]",
            difficulty: "Advanced"
        },
        {
            title: "Real-time Developer Dashboard & Analytics",
            tech: "React + Tailwind",
            type: "Frontend",
            icon: <Layout className="h-6 w-6 text-[#EA580C]" />,
            bgColor: "bg-[#FFF7ED]",
            difficulty: "Intermediate"
        }
    ]

    return (
        <section id="challenges" className="py-32 px-4 md:px-8">
            <div id="showcase" className="container mx-auto max-w-7xl relative">
                {/* Decorative Clay Element - Moved outside to overlap */}
                <div className="absolute top-[-154px] right-[-1px] md:top-[-198px] lg:top-[-297px] lg:right-[-20px] z-50 w-50 h-50 md:w-64 md:h-64 lg:w-96 lg:h-96 pointer-events-none opacity-100 block">
                    <Image
                        src="/assets/claytoys/2.png"
                        alt="Clay Toy Shape 2"
                        width={800}
                        height={800}
                        className="object-contain w-full h-full drop-shadow-2xl "
                    />
                </div>

                <div className="bg-[#1A1A1A] rounded-[48px] p-8 md:p-16 text-white overflow-hidden relative">
                    {/* Background Gradients/Accents */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    {/* Decorative Clay Element */}
                    <div className="absolute top-10 right-10 w-24 h-24 md:w-40 md:h-40 z-10 animate-pulse pointer-events-none opacity-80 hidden lg:block">
                        <Image
                            src="/assets/claytoys/3.png"
                            alt="Clay Toy Shape"
                            width={500}
                            height={500}
                            className="object-contain w-full h-full drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                        />
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                        <div className="max-w-2xl">
                            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1]">
                                Explore Projects & Challenges
                            </h2>
                            <p className="text-white/60 text-lg md:text-xl leading-relaxed">
                                Discover open-source community showcases and tackle practical development challenges with automated evaluation.
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            className="text-white hover:text-white hover:bg-white/10 rounded-full px-6 py-6 text-base group"
                        >
                            View All Challenges <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </Button>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {challenges.map((challenge, index) => (
                            <div
                                key={index}
                                className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 md:p-8 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="flex justify-between items-start mb-8">
                                    <div className={`p-4 rounded-2xl ${challenge.bgColor}`}>
                                        {challenge.icon}
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="bg-transparent border-white/20 text-white/80 hover:bg-white/5"
                                    >
                                        {challenge.difficulty}
                                    </Badge>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <h3 className="text-2xl font-bold leading-tight group-hover:text-[#F3E8FF] transition-colors">
                                        {challenge.title}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-0">
                                            {challenge.type}
                                        </Badge>
                                        <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-0">
                                            {challenge.tech}
                                        </Badge>
                                    </div>
                                </div>

                                <Button className="w-full bg-white text-black hover:bg-white/90 rounded-xl h-12 font-semibold text-base">
                                    Start Challenge
                                </Button>
                            </div>
                        ))}
                    </div>


                </div>
            </div>
        </section>
    )
}

