"use client"

import * as React from 'react'
import Link from "next/link"
import { useSignUp } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { AuthShell } from "@/components/auth/AuthShell"
import { AuthError, AuthHeading, Field, OAuthButtons, SubmitButton, textLink } from "@/components/auth/fields"

export default function SignupPage() {
  const { isLoaded, signUp, setActive } = useSignUp()
  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [firstName, setFirstName] = React.useState('')
  const [lastName, setLastName] = React.useState('')
  const [verifying, setVerifying] = React.useState(false)
  const [code, setCode] = React.useState('')
  const [error, setError] = React.useState('')
  const [message, setMessage] = React.useState('')
  const router = useRouter()
  const [pending, setPending] = React.useState(false)

  // Disables the submit button while a Clerk request is in flight
  const submit = (handler: (e: React.FormEvent) => Promise<void>) => async (e: React.FormEvent) => {
    e.preventDefault()
    setPending(true)
    try {
      await handler(e)
    } finally {
      setPending(false)
    }
  }

  const validateForm = (emailAddress: string, password: string, firstName: string, lastName: string) => {
    if (!emailAddress || !password || !firstName || !lastName) {
      setError('All fields are required')
      return false
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return false
    }

    if (!emailAddress.trim()) {
      setError('Email cannot be empty')
      return false
    }

    if (!firstName.trim()) {
      setError('First name cannot be empty')
      return false
    }

    if (!lastName.trim()) {
      setError('Last name cannot be empty')
      return false
    }

    return true
  }

  // Handle submission of the sign-up form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLoaded) return

    if (!validateForm(emailAddress, password, firstName, lastName)) return

    // Start the sign-up process using the email and password provided
    try {
      await signUp.create({
        firstName,
        lastName,
        emailAddress,
        password,
      })

      // Send the user an email with the verification code
      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      })

      // Set 'verifying' true to display second form
      // and capture the code
      setVerifying(true)
    } catch (err: unknown) {
      const error = err as { errors?: { message?: string; longMessage?: string }[] }
      console.error(JSON.stringify(err, null, 2))
      setError(error.errors?.[0]?.message || error.errors?.[0]?.longMessage || 'An error occurred during sign up')
    }
  }

  // Handle the submission of the verification form
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLoaded) return

    try {
      // Use the code the user provided to attempt verification
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code,
      })

      // If verification was completed, set the session to active
      // and redirect the user
      if (signUpAttempt.status === 'complete') {
        await setActive({
          session: signUpAttempt.createdSessionId,
          navigate: async () => {
            // Basic redirect to /home as requested
            router.push('/home')
          },
        })
      } else {
        console.error('Sign-up attempt not complete:', signUpAttempt)
        console.error('Sign-up attempt status:', signUpAttempt.status)
        setError('Verification failed. Please try again.')
      }
    } catch (err: unknown) {
      const error = err as { errors?: { message?: string; longMessage?: string }[] }
      console.error(JSON.stringify(err, null, 2))
      setError(error.errors?.[0]?.message || error.errors?.[0]?.longMessage || 'An error occurred during verification')
    }
  }

  const handleOAuth = async (strategy: 'oauth_google' | 'oauth_github') => {
    if (!signUp || !isLoaded) return null

    try {
      await signUp.authenticateWithRedirect({
        strategy,
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/home',
      })
    } catch (err) {
      console.error(err)
      setError('An error occurred during OAuth sign up')
    }
  }

  const handleResend = async () => {
    if (!signUp || !isLoaded) return

    try {
      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      })
      setMessage('Verification code sent')
    } catch (err) {
      console.error(err)
      setError('An error occurred during resend verification')
    }
  }

  return (
    <AuthShell scene="signup">
      <AuthError message={error} />

      {verifying ? (
        <>
          <AuthHeading title="Check your email" text={`Enter the verification code we sent to ${emailAddress}.`} />
          <form onSubmit={submit(handleVerify)} className="space-y-4">
            <Field id="code" label="Verification code" inputMode="numeric" autoComplete="one-time-code" value={code}
              onChange={(e) => setCode(e.target.value)} placeholder="123456" required />
            <SubmitButton pending={pending}>Verify</SubmitButton>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Didn&apos;t get it?{' '}
            <button type="button" className={textLink} onClick={handleResend}>
              Resend code
            </button>
          </p>
          {message && <p role="status" className="text-center text-sm text-muted-foreground">{message}</p>}
        </>
      ) : (
        <>
          <AuthHeading title="Create your account" text="Then tell us what you like to build." />

          <form onSubmit={submit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field id="first-name" label="First name" autoComplete="given-name" value={firstName}
                onChange={(e) => setFirstName(e.target.value)} required />
              <Field id="last-name" label="Last name" autoComplete="family-name" value={lastName}
                onChange={(e) => setLastName(e.target.value)} required />
            </div>
            <Field id="email" name="email" label="Email" type="email" autoComplete="email" value={emailAddress}
              onChange={(e) => setEmailAddress(e.target.value)} placeholder="you@example.com" required />
            <Field id="password" name="password" label="Password" type="password" autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required />

            <div id="clerk-captcha" />

            <SubmitButton pending={pending || !isLoaded}>Create account</SubmitButton>
          </form>

          <OAuthButtons onSelect={handleOAuth} />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className={textLink}>
              Log in
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  )
}
