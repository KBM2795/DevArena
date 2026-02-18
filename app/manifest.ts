import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'DevArena',
        short_name: 'DevArena',
        description: 'The Playground for Future Engineering Leaders',
        start_url: '/',
        display: 'standalone',
        background_color: '#F6F6F3',
        theme_color: '#000000',
        icons: [
            {
                src: '/favicon.ico',
                sizes: 'any',
                type: 'image/x-icon',
            },
        ],
    }
}
