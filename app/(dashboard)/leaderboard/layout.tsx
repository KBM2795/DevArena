import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Global Developer Leaderboard & Rankings",
    description:
        "Check live global developer standings. Compare total scores, solved engineering challenges, active streaks, and see who holds the top podium on DevArena.",
    keywords: [
        "developer leaderboard",
        "coding rankings",
        "engineering competition",
        "global developer rankings",
        "programming streaks",
        "top coders",
    ],
    openGraph: {
        title: "Global Developer Leaderboard & Rankings | DevArena",
        description:
            "Compare skill points, completed challenges, streaks, and see who leads the global DevArena podium.",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Global Developer Leaderboard & Rankings | DevArena",
        description:
            "Track global developer standings, skill scores, and climb the DevArena podium.",
    },
}

export default function LeaderboardLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
