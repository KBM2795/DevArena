"use client"

import * as React from 'react'
import Link from "next/link"
import { useSignIn } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import type { EmailCodeFactor } from '@clerk/types'
import { AuthShell } from "@/components/auth/AuthShell"
import { AuthError, AuthHeading, Field, OAuthButtons, SubmitButton, textLink } from "@/components/auth/fields"

export default function LoginPage() {
  const { isLoaded, signIn, setActive } = useSignIn()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [code, setCode] = React.useState('')
  const [showEmailCode, setShowEmailCode] = React.useState(false)
  const [error, setError] = React.useState('')
  const router = useRouter()
  const [message, setMessage] = React.useState('')
  const [showForgotPassword, setShowForgotPassword] = React.useState(false)
  const [successfulCreation, setSuccessfulCreation] = React.useState(false)
  const [resetCode, setResetCode] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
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

  // Send password reset code
  const createResetCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email) {
      setError('Please enter your email address')
      return
    }

    try {
      await signIn?.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      })
      setSuccessfulCreation(true)
      setError('')
      setMessage('Reset code sent to your email')
    } catch (err: unknown) {
      const error = err as { errors?: { longMessage?: string }[] }
      console.error('error', error.errors?.[0]?.longMessage)
      setError(error.errors?.[0]?.longMessage || 'An error occurred')
    }
  }

  // Reset password
  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLoaded || !signIn || !setActive) return

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: resetCode,
        password: newPassword,
      })

      if (result.status === 'complete') {
        await setActive({
          session: result.createdSessionId,
          navigate: async () => {
            router.push('/home')
          },
        })
      } else {
        setError('Failed to reset password. Please try again.')
      }
    } catch (err: unknown) {
      const error = err as { errors?: { longMessage?: string }[] }
      console.error('error', error.errors?.[0]?.longMessage)
      setError(error.errors?.[0]?.longMessage || 'An error occurred')
    }
  }

  // Handle the submission of the sign-in form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLoaded) return

    try {
      const signInAttempt = await signIn.create({
        identifier: email,
        password,
      })

      if (signInAttempt.status === 'complete') {
        await setActive({
          session: signInAttempt.createdSessionId,
          navigate: async () => {
            router.push('/home')
          },
        })
      } else if (signInAttempt.status === 'needs_second_factor') {
        const emailCodeFactor = signInAttempt.supportedSecondFactors?.find(
          (factor): factor is EmailCodeFactor => factor.strategy === 'email_code',
        )

        if (emailCodeFactor) {
          await signIn.prepareSecondFactor({
            strategy: 'email_code',
            emailAddressId: emailCodeFactor.emailAddressId,
          })
          setShowEmailCode(true)
        } else {
          setError('This account needs a second step that this page does not support yet.')
        }
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2))
        setError('Something went wrong during sign in.')
      }
    } catch (err: unknown) {
      const error = err as { errors?: { message?: string; longMessage?: string }[] }
      console.error(JSON.stringify(err, null, 2))
      setError(error.errors?.[0]?.message || error.errors?.[0]?.longMessage || 'An error occurred during sign in')
    }
  }

  // Handle the submission of the email verification code
  const handleEmailCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLoaded) return

    try {
      const signInAttempt = await signIn.attemptSecondFactor({
        strategy: 'email_code',
        code,
      })

      if (signInAttempt.status === 'complete') {
        await setActive({
          session: signInAttempt.createdSessionId,
          navigate: async () => {
            router.push('/home')
          },
        })
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2))
        setError('Verification failed. Please try again.')
      }
    } catch (err: unknown) {
      const error = err as { errors?: { message?: string; longMessage?: string }[] }
      console.error(JSON.stringify(err, null, 2))
      setError(error.errors?.[0]?.message || error.errors?.[0]?.longMessage || 'An error occurred during verification')
    }
  }

  const handleResend = async () => {
    if (!signIn || !isLoaded) return

    try {
      await signIn.prepareSecondFactor({
        strategy: 'email_code',
      })
      setMessage('Verification code has been sent')
    } catch (err) {
      console.error(err)
      setError('An error occurred during resend verification')
    }
  }

  const handleOAuth = async (strategy: 'oauth_google' | 'oauth_github') => {
    if (!signIn || !isLoaded) return null

    try {
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/home',
      })
    } catch (err) {
      console.error(err)
      setError('An error occurred during OAuth sign in')
    }
  }

  return (
    <AuthShell scene="login">
      <AuthError message={error} />

      {showForgotPassword ? (
        <>
          <AuthHeading
            title={successfulCreation ? 'Set a new password' : 'Reset your password'}
            text={successfulCreation
              ? 'Enter the code we emailed you and choose a new password.'
              : 'Enter your email and we will send you a reset code.'}
          />

          {!successfulCreation ? (
            <form onSubmit={submit(createResetCode)} className="space-y-4">
              <Field id="reset-email" label="Email" type="email" autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              <SubmitButton pending={pending}>Send reset code</SubmitButton>
            </form>
          ) : (
            <form onSubmit={submit(resetPassword)} className="space-y-4">
              <Field id="reset-code" label="Reset code" inputMode="numeric" autoComplete="one-time-code" value={resetCode}
                onChange={(e) => setResetCode(e.target.value)} placeholder="123456" required />
              <Field id="new-password" label="New password" type="password" autoComplete="new-password" value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)} required />
              <SubmitButton pending={pending}>Reset password</SubmitButton>
            </form>
          )}

          <p className="text-center text-sm">
            <button
              type="button"
              className={textLink}
              onClick={() => {
                setShowForgotPassword(false)
                setError('')
                setMessage('')
              }}
            >
              Back to log in
            </button>
          </p>
        </>
      ) : showEmailCode ? (
        <>
          <AuthHeading title="Check your email" text="Enter the verification code we sent you." />
          <form onSubmit={submit(handleEmailCode)} className="space-y-4">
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
          <AuthHeading title="Log in" text="Welcome back to DevArena." />

          <form onSubmit={submit(handleSubmit)} className="space-y-4">
            <Field id="email" label="Email" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            <Field
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              action={
                <button
                  type="button"
                  className={`${textLink} text-sm`}
                  onClick={() => {
                    setShowForgotPassword(true)
                    setError('')
                    setMessage('')
                  }}
                >
                  Forgot password?
                </button>
              }
            />
            <SubmitButton pending={pending || !isLoaded}>Log in</SubmitButton>
          </form>

          <OAuthButtons onSelect={handleOAuth} />

          <p className="text-center text-sm text-muted-foreground">
            New to DevArena?{' '}
            <Link href="/sign-up" className={textLink}>
              Create account
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  )
}
