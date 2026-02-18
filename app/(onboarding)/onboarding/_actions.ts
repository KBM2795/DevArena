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

    try {
        const backend_url = process.env.BACKEND_URL || 'http://localhost:8080'
        const response = await axios.post(`${backend_url}/api/v1/onboarding`, JSON.stringify(data), {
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
