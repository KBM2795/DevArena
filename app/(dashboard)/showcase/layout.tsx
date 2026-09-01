import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Verified Project Showcase & Video Demos | Real Value, No Clones",
    description:
        "The home for authentic developer proof-of-work. Explore real working software projects with video demonstrations, verified code repositories, and genuine architectural value—no tutorial copies.",
    keywords: [
        "real project showcase",
        "verified developer projects",
        "proof of work software",
        "no fake projects",
        "video demos",
        "open source repositories",
        "genuine developer portfolio",
    ],
    openGraph: {
        title: "Verified Project Showcase & Video Demos | DevArena",
        description:
            "Where real projects have real value. Explore working software video demos and authentic developer creations—zero fluff, pure code.",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Verified Project Showcase & Video Demos | DevArena",
        description:
            "Explore authentic developer creations with verified working code and video proof of work.",
    },
}

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}
