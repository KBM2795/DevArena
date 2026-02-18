import { Header } from "@/components/landing/Header"
import { Footer } from "@/components/landing/Footer"

export default function TermsPage() {
    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            <Header />

            <section className="pt-32 pb-20 px-4 md:px-8">
                <div className="container mx-auto max-w-4xl">
                    <div className="bg-card rounded-[48px] shadow-xl p-8 md:p-20 relative overflow-hidden text-card-foreground">
                        {/* Decorative Background Fade */}
                        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-muted/50 to-transparent pointer-events-none" />

                        <div className="relative z-10 prose prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-indigo-600 hover:prose-a:text-indigo-500">
                            <h1 className="text-4xl md:text-5xl mb-8 text-foreground">Terms of Service</h1>
                            <p className="lead text-xl text-muted-foreground mb-12">
                                Welcome to DevArena. By accessing or using our platform, you agree to be bound by these terms.
                            </p>

                            <h3 className="text-foreground">1. Acceptance of Terms</h3>
                            <p>
                                By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using this websites particular services, you shall be subject to any posted guidelines or rules applicable to such services.
                            </p>

                            <h3 className="text-foreground">2. Description of Service</h3>
                            <p>
                                DevArena provides a platform for developers to practice coding challenges, submit solutions, and receive AI-driven feedback. We reserve the right to modify, suspend, or discontinue the service at any time without notice.
                            </p>

                            <h3 className="text-foreground">3. User Conduct</h3>
                            <p>
                                You agree to use the service only for lawful purposes. You are prohibited from posting or transmitting any unlawful, threatening, libelous, defamatory, obscene, scandalous, inflammatory, pornographic, or profane material.
                            </p>

                            <h3 className="text-foreground">4. Intellectual Property</h3>
                            <p>
                                All content included on this site, such as text, graphics, logos, button icons, images, audio clips, digital downloads, data compilations, and software, is the property of DevArena or its content suppliers and protected by international copyright laws.
                            </p>

                            <h3 className="text-foreground">5. Disclaimer of Warranties</h3>
                            <p>
                                The site and its original content, features, and functionality are owned by DevArena and are protected by international copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.
                            </p>

                            <div className="mt-12 pt-8 border-t border-border text-sm text-muted-foreground">
                                Last updated: December 10, 2025
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    )
}
