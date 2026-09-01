import type { Metadata } from "next"

export async function generateMetadata({
    params,
}: {
    params: Promise<{ username: string }>
}): Promise<Metadata> {
    const resolved = await params
    const cleanUsername = decodeURIComponent(resolved?.username || "").replace(/^@/, "")

    if (!cleanUsername) {
        return {
            title: "Developer Profile",
            description: "Explore developer profiles, project showcases, and engineering proofs of work on DevArena.",
        }
    }

    return {
        title: `@${cleanUsername} - Developer Profile & Video Showcases`,
        description: `Explore @${cleanUsername}'s developer profile on DevArena. View project video demos, solved engineering challenges, global ranking, and proof-of-work repositories.`,
        openGraph: {
            title: `@${cleanUsername} | DevArena Developer Profile`,
            description: `Explore @${cleanUsername}'s developer profile, video walkthroughs, and engineering solutions on DevArena.`,
            type: "profile",
        },
        twitter: {
            card: "summary",
            title: `@${cleanUsername} | DevArena Developer Profile`,
            description: `View @${cleanUsername}'s developer profile and video showcases on DevArena.`,
        },
    }
}

export default function UserProfileLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
