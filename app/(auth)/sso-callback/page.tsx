"use client"

import { useClerk } from '@clerk/nextjs'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { marketingClass } from '@/components/marketing/fonts'

/**
 * SSO Callback page that handles both sign-in and sign-up OAuth flows.
 * 
 * This handles the "transfer" flow: when a user tries to sign in via OAuth 
 * but doesn't have an account, we transfer them to sign-up automatically.
 * This prevents duplicate users in Clerk.
 */
export default function SSOCallback() {
    const { handleRedirectCallback } = useClerk()
    const router = useRouter()
    const processedRef = useRef(false)

    useEffect(() => {
        // Prevent double processing in React Strict Mode
        if (processedRef.current) return
        processedRef.current = true

        const handleCallback = async () => {
            try {
                await handleRedirectCallback({
                    // After successful sign-in, go to home
                    signInFallbackRedirectUrl: '/home',
                    // After successful sign-up, go to onboarding
                    signUpFallbackRedirectUrl: '/onboarding',

                    // Handle the transfer flow: when sign-in OAuth user doesn't exist,
                    // automatically transfer them to sign-up flow
                    firstFactorUrl: '/sign-up',
                    secondFactorUrl: '/sign-up',

                    // If sign-up is attempted but user already exists, transfer to sign-in
                    continueSignUpUrl: '/sign-up',
                })
            } catch (error) {
                console.error('SSO callback error:', error)
                // On error, redirect to login page
                router.push('/login')
            }
        }

        handleCallback()
    }, [handleRedirectCallback, router])

    return (
        <div className={`${marketingClass} flex min-h-screen items-center justify-center gap-3`} role="status">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-muted-foreground">Signing you in…</span>
        </div>
    )
}
