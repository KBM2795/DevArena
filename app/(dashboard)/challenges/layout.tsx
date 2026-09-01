import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Engineering Challenges & AI Code Reviews",
    description:
        "Tackle hands-on, real-world coding challenges across backend, frontend, and systems engineering. Build features, receive instant AI code reviews, and earn rank on DevArena.",
    keywords: [
        "coding challenges",
        "engineering challenges",
        "AI code review",
        "system design challenges",
        "fullstack coding",
        "programming practice",
        "software engineering skills",
    ],
    openGraph: {
        title: "Engineering Challenges & AI Code Reviews | DevArena",
        description:
            "Solve real-world coding challenges with instant AI code reviews, automated test feedback, and skill scoring.",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Engineering Challenges & AI Code Reviews | DevArena",
        description:
            "Tackle hands-on engineering challenges and receive instant AI code reviews on DevArena.",
    },
}

export default function ChallengesLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
