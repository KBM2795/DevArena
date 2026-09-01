import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'DevArena - Verified Developer Showcase & Proof of Work',
        short_name: 'DevArena',
        description: 'Where real projects have real value. Showcase verified video demos, solve engineering challenges with AI code reviews, and climb the global leaderboard.',
        start_url: '/',
        display: 'standalone',
        background_color: '#09090b',
        theme_color: '#000000',
        categories: ['developer tools', 'education', 'productivity', 'social'],
        icons: [
            {
                src: '/favicon.ico',
                sizes: 'any',
                type: 'image/x-icon',
            },
        ],
    }
}
