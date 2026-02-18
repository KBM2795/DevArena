export { }

declare global {
    interface CustomJwtSessionClaims {
        metadata: {
            onboardingComplete?: boolean
            experience?: string
            paths?: string[]
            technologies?: string[]
        }
    }
}
