import { MetadataRoute } from 'next'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://devarena.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${BASE_URL}`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1.0,
        },
        {
            url: `${BASE_URL}/showcase`,
            lastModified: new Date(),
            changeFrequency: 'hourly',
            priority: 0.95,
        },
        {
            url: `${BASE_URL}/leaderboard`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/challenges`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/login`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/sign-up`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/terms`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${BASE_URL}/privacy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
    ]

    // Fetch dynamic challenges for search engines
    let challengeRoutes: MetadataRoute.Sitemap = []
    try {
        const res = await fetch(`${API_BASE_URL}/api/v1/challenges`, {
            next: { revalidate: 3600 },
        })
        if (res.ok) {
            const data = await res.json()
            const challenges = data.challenges || data.data || []
            challengeRoutes = challenges.map((c: { id: string; updated_at?: string }) => ({
                url: `${BASE_URL}/challenges/${c.id}`,
                lastModified: c.updated_at ? new Date(c.updated_at) : new Date(),
                changeFrequency: 'weekly' as const,
                priority: 0.85,
            }))
        }
    } catch {
        // Fallback gracefully during static compilation or if backend is offline
    }

    // Fetch top developer profiles for search engines
    let profileRoutes: MetadataRoute.Sitemap = []
    try {
        const res = await fetch(`${API_BASE_URL}/api/v1/leaderboard?limit=50`, {
            next: { revalidate: 3600 },
        })
        if (res.ok) {
            const data = await res.json()
            const users = data.data || []
            profileRoutes = users
                .filter((u: { username?: string }) => Boolean(u.username))
                .map((u: { username: string }) => ({
                    url: `${BASE_URL}/users/${u.username}`,
                    lastModified: new Date(),
                    changeFrequency: 'daily' as const,
                    priority: 0.8,
                }))
        }
    } catch {
        // Fallback gracefully
    }

    return [...staticRoutes, ...challengeRoutes, ...profileRoutes]
}
