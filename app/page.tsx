import { Header } from "@/components/landing/Header"
import { Hero } from "@/components/landing/Hero"
import { HowItWorks } from "@/components/landing/HowItWorks"
import { WhyDevArena } from "@/components/landing/WhyDevArena"
import { ChallengeSneakPeek } from "@/components/landing/ChallengeSneakPeek"
import { SocialProof } from "@/components/landing/SocialProof"
import { CTA } from "@/components/landing/CTA"
import { Footer } from "@/components/landing/Footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary/20 w-full">
      <Header />
      <Hero />
      <HowItWorks />
      <WhyDevArena />
      <ChallengeSneakPeek />
      <SocialProof />
      <CTA />
      <Footer />
    </main>
  )
}
