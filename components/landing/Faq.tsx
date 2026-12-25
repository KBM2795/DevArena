import { Plus } from "lucide-react"

import { Clay } from "@/components/marketing/Clay"

const questions = [
  {
    q: "Do I have to solve challenges?",
    a: "No. You can publish any project of your own. Challenges are there when you want a brief to build against.",
  },
  {
    q: "Where do I write my code?",
    a: "In your own editor. DevArena takes a link to your GitHub repository, so your code and history stay with you.",
  },
  {
    q: "Is a video demo required?",
    a: "No, but it helps. People can watch your project work before they read a line of code.",
  },
  {
    q: "Who can see my projects?",
    a: "Projects you submit appear in the showcase and on your profile. You can delete them at any time.",
  },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 px-5 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.7fr]">
        <div aria-hidden className="mx-auto hidden w-64 lg:block">
          <div className="float mx-auto w-44 [--float-time:4s]">
            <Clay name="badges" className="w-full" sizes="180px" />
          </div>
          <Clay name="pillar" className="w-full" sizes="260px" />
        </div>
        <div>
          <h2 className="font-display text-5xl font-extrabold tracking-[-0.035em] md:text-6xl">Good questions</h2>
          <div className="mt-8 space-y-3">
            {questions.map((item) => (
              <details key={item.q} name="faq" className="faq group rounded-[1.75rem] bg-card shadow-[inset_0_-4px_0_rgb(0_0_0/0.05)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-[1.75rem] px-6 py-5 font-display text-xl font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-2xl [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted transition-transform duration-300 group-open:rotate-[135deg]">
                    <Plus className="size-5" />
                  </span>
                </summary>
                <p className="max-w-xl px-6 pb-6 text-lg leading-snug text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
