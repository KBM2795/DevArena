import { Header } from "@/components/landing/Header"
import { Footer } from "@/components/landing/Footer"
import { marketingClass } from "@/components/marketing/fonts"

export default function PrivacyPage() {
    return (
        <div className={`${marketingClass} min-h-screen selection:bg-primary/25`}>
            <Header />

            <main className="px-5 py-16 md:py-24">
                <article className="mx-auto max-w-2xl">
                    <h1 className="font-display text-4xl font-bold tracking-[-0.025em] md:text-5xl">Privacy Policy</h1>
                    <p className="mt-3 text-sm text-muted-foreground">Last updated: December 10, 2025</p>
                    <p className="mt-8 text-xl leading-relaxed">
                        Your privacy is important to us. It is DevArena&apos;s policy to respect your privacy regarding any information we may collect from you.
                    </p>

                    <div className="leading-relaxed text-muted-foreground [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:mt-1 [&_strong]:text-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_p+p]:mt-3">
                    <h2>1. Information We Collect</h2>
                    <p>
                        We only ask for personal information when we truly need it to provide a service to you. We collect it by fair and lawful means, with your knowledge and consent. We also let you know why we’re collecting it and how it will be used.
                    </p>
                    <ul>
                        <li><strong>Account Data:</strong> Name, email address, and GitHub profile information.</li>
                        <li><strong>Usage Data:</strong> Challenge submissions, scores, and interaction logs.</li>
                    </ul>

                    <h2>2. How We Use Your Information</h2>
                    <p>
                        We use the information we collect in various ways, including to:
                    </p>
                    <ul>
                        <li>Provide, operate, and maintain our website</li>
                        <li>Improve, personalize, and expand our website</li>
                        <li>Understand and analyze how you use our website</li>
                        <li>Develop new products, services, features, and functionality</li>
                    </ul>

                    <h2>3. Log Files</h2>
                    <p>
                        DevArena follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do this and a part of hosting services&apos; analytics.
                    </p>

                    <h2>4. Security</h2>
                    <p>
                        We value your trust in providing us your Personal Information, thus we are striving to use commercially acceptable means of protecting it. But remember that no method of transmission over the internet, or method of electronic storage is 100% secure and reliable, and we cannot guarantee its absolute security.
                    </p>
                    </div>
                </article>
            </main>

            <Footer />
        </div>
    )
}
