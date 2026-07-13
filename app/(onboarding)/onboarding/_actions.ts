'use server'

import { auth, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import axios from 'axios'

interface OnboardingData {
    experience: string
    paths: string[]
    technologies: string[]
}

export const completeOnboarding = async (data: OnboardingData, token: string) => {
    const { userId } = await auth()

    if (!userId) {
        return { error: 'No authenticated user found' }
    }

    const client = await clerkClient()
    const clerkUser = await client.users.getUser(userId)

    const displayName = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || clerkUser.username || 'Developer'
    const username = clerkUser.username || ''
    const avatarUrl = clerkUser.imageUrl || ''

    try {
        const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
        const payload = {
            ...data,
            username,
            display_name: displayName,
            avatar_url: avatarUrl
        }

        const response = await axios.post(`${NEXT_PUBLIC_API_URL}/api/v1/onboarding`, JSON.stringify(payload), {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        })

        if (response.status !== 200) {
            throw new Error('Failed to complete onboarding')
        }

        const res = await client.users.updateUser(userId, {
            publicMetadata: {
                onboardingComplete: true,
                experience: data.experience,
                paths: data.paths,
                technologies: data.technologies,
            },
        })
        return { message: 'Onboarding completed successfully', metadata: res.publicMetadata }
    } catch (err) {
        console.error('Error updating user metadata:', err)
        return { error: 'There was an error completing onboarding. Please try again.' }
    }
}
