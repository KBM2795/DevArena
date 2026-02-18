import { Header } from "@/components/landing/Header"
import { Footer } from "@/components/landing/Footer"

export default function PrivacyPage() {
    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-primary/20">
            <Header />

            <section className="pt-32 pb-20 px-4 md:px-8">
                <div className="container mx-auto max-w-4xl">
                    <div className="bg-card rounded-[48px] shadow-xl p-8 md:p-20 relative overflow-hidden text-card-foreground">
                        {/* Decorative Background Fade */}
                        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-muted/50 to-transparent pointer-events-none" />

                        <div className="relative z-10 prose prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-indigo-600 hover:prose-a:text-indigo-500">
                            <h1 className="text-4xl md:text-5xl mb-8 text-foreground">Privacy Policy</h1>
                            <p className="lead text-xl text-muted-foreground mb-12">
                                Your privacy is important to us. It is DevArena&apos;s policy to respect your privacy regarding any information we may collect from you.
                            </p>

                            <h3 className="text-foreground">1. Information We Collect</h3>
                            <p>
                                We only ask for personal information when we truly need it to provide a service to you. We collect it by fair and lawful means, with your knowledge and consent. We also let you know why we’re collecting it and how it will be used.
                            </p>
                            <ul>
                                <li><strong>Account Data:</strong> Name, email address, and GitHub profile information.</li>
                                <li><strong>Usage Data:</strong> Challenge submissions, scores, and interaction logs.</li>
                            </ul>

                            <h3 className="text-foreground">2. How We Use Your Information</h3>
                            <p>
                                We use the information we collect in various ways, including to:
                            </p>
                            <ul>
                                <li>Provide, operate, and maintain our website</li>
                                <li>Improve, personalize, and expand our website</li>
                                <li>Understand and analyze how you use our website</li>
                                <li>Develop new products, services, features, and functionality</li>
                            </ul>

                            <h3 className="text-foreground">3. Log Files</h3>
                            <p>
                                DevArena follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do this and a part of hosting services&apos; analytics.
                            </p>

                            <h3 className="text-foreground">4. Security</h3>
                            <p>
                                We value your trust in providing us your Personal Information, thus we are striving to use commercially acceptable means of protecting it. But remember that no method of transmission over the internet, or method of electronic storage is 100% secure and reliable, and we cannot guarantee its absolute security.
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
