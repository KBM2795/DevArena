import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://devarena.com'

    return {
        rules: [
            {
                userAgent: '*',
                allow: [
                    '/',
                    '/showcase',
                    '/leaderboard',
                    '/challenges',
                    '/users/',
                    '/terms',
                    '/privacy',
                ],
                disallow: [
                    '/api/',
                    '/onboarding',
                    '/sso-callback',
                    '/stats/projects',
                    '/challenges/*/review',
                ],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
        host: baseUrl,
    }
}
