import { Clay, type ArtName } from "@/components/marketing/Clay"

/* Titles from the seeded challenges in Backend/migrations. */
const names = [
  "Infinite Scroll",
  "API Rate Limiter",
  "Three.js Cube",
  "Go Concurrency",
  "Multiplayer Board Game",
  "SQL Complex Join",
  "Live Data Dashboard",
  "Browser-Based 2D Game",
  "AI Meal Planner",
  "Collaborative Canvas",
]
const more = [
  "CSS Flexbox Froggy",
  "Next.js Blog",
  "Sentiment Analysis",
  "Custom Dropdown",
  "Node.js File Upload",
  "Task Manager",
  "Image Classification",
  "Mobile Recipe Finder",
  "React Counter",
]
const beads: ArtName[] = ["gem-pink", "star", "gem-green", "ring", "gem-violet", "ball"]

export function Ribbon() {
  const strip = (list: string[], hidden: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {list.map((name, i) => (
        <li key={name} className="flex items-center whitespace-nowrap font-display text-2xl font-bold md:text-4xl">
          {name}
          <Clay name={beads[i % beads.length]} className="mx-6 w-8 md:mx-9 md:w-11" sizes="48px" />
        </li>
      ))}
    </ul>
  )

  return (
    <section aria-label="Some of the challenges you can build" className="marquee-wrap relative z-10 -mt-6 overflow-x-clip py-14">
      <div className="ribbon -mx-4 rotate-[2.6deg] bg-[#3f78c8] py-4 text-white md:py-5">
        <div className="marquee-back flex w-max">
          {strip(more, false)}
          {strip(more, true)}
        </div>
      </div>
      <div className="ribbon relative -mx-4 -mt-10 -rotate-2 bg-[var(--ribbon)] py-4 text-[#2a1c02] md:-mt-14 md:py-5">
        <div className="marquee flex w-max">
          {strip(names, false)}
          {strip(names, true)}
        </div>
      </div>
    </section>
  )
}
