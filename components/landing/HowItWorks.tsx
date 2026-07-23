import { Target, Code2, Rocket, Share2, Bot, Trophy } from "lucide-react"
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid"
import Image from "next/image"

const features = [
    {
        Icon: Share2,
        name: "1. Build & Showcase",
        description: "Share real-world software projects with repos, live demos, videos, & tech stacks.",
        href: "/home",
        cta: "Explore Showcase",
        className: "col-span-3 lg:col-span-1 rounded-3xl z-5 shadow-xl bg-card overflow-hidden min-h-[22rem]",
        background: (
            <div className="absolute right-[-30px] top-[-30px] w-80 h-80 pointer-events-none z-0">
                <Image
                    src="/assets/clay/aim.png"
                    alt="Target Aim"
                    width={400}
                    height={400}
                    className="object-contain w-full h-full opacity-100"
                />
            </div>
        ),
    },
    {
        Icon: Code2,
        name: "2. Practical Challenges & Git Integration",
        description: "Solve real-world full-stack, backend, AI, and API challenges. Push code directly via GitHub.",
        href: "#challenges",
        cta: "Try Challenges",
        className: "col-span-3 lg:col-span-2 rounded-3xl z-5 shadow-xl bg-card overflow-hidden min-h-[22rem]",
        background: (
            <div className="absolute right-[-40px] top-[-30px] z-0 w-96 h-96 pointer-events-none">
                <Image
                    src="/assets/clay/codingBracket.png"
                    alt="Coding Brackets"
                    width={500}
                    height={500}
                    className="object-contain w-full h-full opacity-100"
                />
            </div>
        ),
    },
    {
        Icon: Bot,
        name: "3. Automated Gemini AI Reviews & Verified Portfolio",
        description: "Our worker pipeline clones your repo, runs test suites, and sends code to Gemini AI for deep architectural feedback, building a verified skill profile.",
        href: "/sign-up",
        cta: "Get Started",
        className: "col-span-3 lg:col-span-3 rounded-3xl z-5 shadow-xl bg-card text-card-foreground overflow-hidden min-h-[20rem]",
        background: (
            <div className="absolute right-[-60px] md:right-[-10px] top-[-60px] md:top-[-150px] z-0 md:w-[600px] md:h-[600px] w-[400px] h-[400px] pointer-events-none opacity-100">
                <Image
                    src="/assets/clay/rocket.png"
                    alt="Rocket Launch"
                    width={800}
                    height={800}
                    className="object-contain w-full h-full"
                />
            </div>
        ),
    },
]

export function HowItWorks() {
    return (
        <section id="how-it-works" className="py-24 bg-muted/20 relative overflow-hidden">
            {/* Decorative Clay Element */}
            <div className="absolute top-10 left-[-20px] md:left-10 w-40 h-40 md:w-56 md:h-56 z-0 pointer-events-none opacity-80 hidden xl:block">
                <Image
                    src="/assets/claytoys/1.png"
                    alt="Clay Toy Shape"
                    width={500}
                    height={500}
                    className="object-contain w-full h-full drop-shadow-xl rotate-12"
                />
            </div>
            <div className="absolute top-10 right-[-20px] md:right-10 w-40 h-40 md:w-56 md:h-56 z-0 pointer-events-none opacity-80 hidden xl:block">
                <Image
                    src="/assets/claytoys/4.png"
                    alt="Clay Toy Shape"
                    width={500}
                    height={500}
                    className="object-contain w-full h-full drop-shadow-xl rotate-12"
                />
            </div>

            <div className="container px-4 md:px-8 mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-foreground">How DevArena 2.0 Works</h2>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Build real software, get automated test evaluation & Gemini AI code reviews, discuss with the community, and create proof-of-work.
                    </p>
                </div>

                <BentoGrid className="lg:grid-rows-1 gap-9 max-w-5xl mx-auto">
                    {features.map((feature, idx) => (
                        <BentoCard key={idx} {...feature} />
                    ))}
                </BentoGrid>
            </div>
        </section>
    )
}
