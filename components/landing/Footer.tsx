import Link from "next/link"
import Image from "next/image"
import { Github, Linkedin, Twitter } from "lucide-react"

export function Footer() {
    return (
        <footer className="py-8 px-4 md:px-8 z-6 bg-transparent">

            <div className="container mx-auto max-w-7xl relative">
                {/* Background Container with Clay Style - Added bg-[#1A1A1A] as fallback */}
                <div className="relative rounded-[40px] overflow-hidden min-h-[400px] flex flex-col justify-between bg-[#1A1A1A] isolate">
                    {/* Background Image - Changed z-index logic */}
                    <Image
                        src="/assets/footer_BG.png"
                        alt="Footer Background"
                        fill
                        className="object-contain z-0 md:object-cover"
                        priority
                    />

                    {/* Glass Overlay - Changed z-index logic */}
                    <div className="absolute inset-0 bg-black/20 z-0" />

                    <div className="p-8 md:p-12 lg:p-16 flex flex-col h-full justify-between relative z-10">
                        {/* Top Section */}
                        <div className="flex flex-col md:flex-row justify-between items-start gap-12">
                            <div className="space-y-6 max-w-sm">
                                <p className="text-white/80 leading-relaxed text-lg">
                                    The open-source platform where developers build, showcase, discover, and discuss real-world software projects.
                                </p>
                            </div>

                            <nav className="grid grid-cols-2 gap-x-12 gap-y-4 text-white/90">
                                <Link href="#showcase" className="hover:text-white transition-colors font-medium cursor-pointer">Showcase</Link>
                                <Link href="#challenges" className="hover:text-white transition-colors font-medium cursor-pointer">Challenges</Link>
                                <Link href="#why-devarena" className="hover:text-white transition-colors font-medium cursor-pointer">Why DevArena 2.0</Link>
                                <Link href="#how-it-works" className="hover:text-white transition-colors font-medium cursor-pointer">How It Works</Link>
                                <Link href="/privacy" className="hover:text-white transition-colors font-medium cursor-pointer">Privacy</Link>
                                <Link href="/terms" className="hover:text-white transition-colors font-medium cursor-pointer">Terms</Link>
                            </nav>
                        </div>

                        {/* Bottom Section */}
                        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mt-36 md:mt-36">
                            <div className="text-white/60 text-sm font-medium">
                                © 2026 DevArena 2.0. All rights reserved.
                            </div>

                            <div className="flex gap-4">
                                <Link
                                    href="#"
                                    className="h-10 w-10 rounded-full bg-black/5 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300 cursor-pointer"
                                >
                                    <Linkedin className="h-5 w-5" />
                                </Link>
                                <Link
                                    href="#"
                                    className="h-10 w-10 rounded-full bg-black/5 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300 cursor-pointer"
                                >
                                    <Twitter className="h-5 w-5" />
                                </Link>
                                <Link
                                    href="#"
                                    className="h-10 w-10 rounded-full bg-black/5 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300 cursor-pointer"
                                >
                                    <Github className="h-5 w-5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}

