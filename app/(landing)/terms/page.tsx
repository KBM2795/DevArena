import { Header } from "@/components/landing/Header"
import { Footer } from "@/components/landing/Footer"
import { marketingClass } from "@/components/marketing/fonts"

export default function TermsPage() {
    return (
        <div className={`${marketingClass} min-h-screen selection:bg-primary/25`}>
            <Header />

            <main className="px-5 py-16 md:py-24">
                <article className="mx-auto max-w-2xl">
                    <h1 className="font-display text-4xl font-bold tracking-[-0.025em] md:text-5xl">Terms of Service</h1>
                    <p className="mt-3 text-sm text-muted-foreground">Last updated: December 10, 2025</p>
                    <p className="mt-8 text-xl leading-relaxed">
                        Welcome to DevArena. By accessing or using our platform, you agree to be bound by these terms.
                    </p>

                    <div className="leading-relaxed text-muted-foreground [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:mt-1 [&_strong]:text-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_p+p]:mt-3">
                    <h2>1. Acceptance of Terms</h2>
                    <p>
                        By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using this websites particular services, you shall be subject to any posted guidelines or rules applicable to such services.
                    </p>

                    <h2>2. Description of Service</h2>
                    <p>
                        DevArena provides a platform for developers to practice coding challenges, submit solutions, and receive AI-driven feedback. We reserve the right to modify, suspend, or discontinue the service at any time without notice.
                    </p>

                    <h2>3. User Conduct</h2>
                    <p>
                        You agree to use the service only for lawful purposes. You are prohibited from posting or transmitting any unlawful, threatening, libelous, defamatory, obscene, scandalous, inflammatory, pornographic, or profane material.
                    </p>

                    <h2>4. Intellectual Property</h2>
                    <p>
                        All content included on this site, such as text, graphics, logos, button icons, images, audio clips, digital downloads, data compilations, and software, is the property of DevArena or its content suppliers and protected by international copyright laws.
                    </p>

                    <h2>5. Disclaimer of Warranties</h2>
                    <p>
                        The site and its original content, features, and functionality are owned by DevArena and are protected by international copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.
                    </p>
                    </div>
                </article>
            </main>

            <Footer />
        </div>
    )
}
