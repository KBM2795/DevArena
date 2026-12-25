import { CTA } from "@/components/landing/CTA"
import { Faq } from "@/components/landing/Faq"
import { Features } from "@/components/landing/Features"
import { Footer } from "@/components/landing/Footer"
import { Header } from "@/components/landing/Header"
import { Hero } from "@/components/landing/Hero"
import { HowItWorks } from "@/components/landing/HowItWorks"
import { Ribbon } from "@/components/landing/Ribbon"
import { Scoring } from "@/components/landing/Scoring"
import { StackPit } from "@/components/landing/StackPit"
import { marketingClass } from "@/components/marketing/fonts"

export default function Home() {
  return (
    <div className={`${marketingClass} min-h-screen w-full selection:bg-primary/25`}>
      <Header />
      <main>
        <Hero />
        <Ribbon />
        <Features />
        <HowItWorks />
        <StackPit />
        <Scoring />
        <Faq />
        <CTA />
      </main>
      <Footer />
    </div>
  )
}
