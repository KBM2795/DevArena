"use client"

import * as React from 'react'
import Link from "next/link"
import Image from "next/image"
import { useSignIn } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import type { EmailCodeFactor } from '@clerk/types'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Github } from "lucide-react"

// Google Logo SVG Component
const GoogleLogo = () => (
  <svg role="img" viewBox="0 0 24 24" className="w-5 h-5 mr-2">
    <path
      fill="currentColor"
      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.347.533 12S5.867 24 12.48 24c3.44 0 6.12-1.133 8.16-3.253 2.08-2.12 2.76-4.907 2.76-7.16 0-.693-.053-1.347-.147-1.92h-10.773z"
    />
  </svg>
)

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
    <div className="w-full h-[100vh] min-h-screen lg:grid lg:grid-cols-2">
      {/* Left Side - Clay Visual */}
      <div className="hidden lg:flex flex-col relative bg-muted/30 dark:bg-muted/10 items-center justify-center p-12 overflow-hidden">
        <div className="absolute top-8 left-8 z-20">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-medium cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>

        <div className="relative w-[770px] aspect-square z-10">
          <Image
            src="/assets/clay/login.png"
            alt="DevArena Clay Login"
            fill
            className="object-contain drop-shadow-2xl"
            priority
          />
        </div>

        <div className="relative z-16 md:bottom-18 bottom-8 text-center max-w-md">
          <h2 className="text-3xl font-bold text-foreground mb-4">Welcome Back!</h2>
          <p className="text-muted-foreground text-lg">
            Ready to solve your next challenge? Jump back into the arena.
          </p>
        </div>

        {/* Background blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
      </div>

      {/* Right Side - Form */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="mx-auto w-full max-w-[400px] space-y-6">

          {/* Error Message Display */}
          {error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/20 rounded-md">
              {error}
            </div>
          )}

          {showForgotPassword ? (
            <div className="flex flex-col space-y-2 text-center lg:text-left">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                {successfulCreation ? 'Reset Password' : 'Forgot Password'}
              </h1>
              <p className="text-muted-foreground">
                {successfulCreation
                  ? 'Enter new password and the verification code sent to your email.'
                  : 'Enter your email address to verify your account.'}
              </p>

              {!successfulCreation ? (
                <form onSubmit={createResetCode} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label htmlFor="reset-email" className="text-sm font-medium leading-none text-foreground">Email</label>
                    <Input
                      id="reset-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="m@example.com"
                      required
                      className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 text-base font-semibold bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                    Send Reset Code
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setShowForgotPassword(false)
                      setError('')
                      setMessage('')
                    }}
                    className="w-full"
                  >
                    Back to Login
                  </Button>
                </form>
              ) : (
                <form onSubmit={resetPassword} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label htmlFor="new-password" className="text-sm font-medium leading-none text-foreground">New Password</label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="reset-code" className="text-sm font-medium leading-none text-foreground">Reset Code</label>
                    <Input
                      id="reset-code"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="123456"
                      required
                      className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12 text-base font-semibold bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                    Reset Password
                  </Button>
                </form>
              )}
            </div>
          ) : showEmailCode ? (
            /* Email Code Verification Form */
            <div className="flex flex-col space-y-2 text-center lg:text-left">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Verify your email</h1>
              <p className="text-muted-foreground">
                A verification code has been sent to your email.
              </p>
              <form onSubmit={handleEmailCode} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label htmlFor="code" className="text-sm font-medium leading-none text-foreground">Verification Code</label>
                  <Input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="123456"
                    required
                    inputMode="numeric"
                    className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                  />
                </div>
                <div>
                  <p>Didn&apos;t receive a code?</p>
                  <Button
                    onClick={() => {
                      handleResend()
                    }}
                    type="button" variant="link" className="h-auto p-0 font-normal">
                    Resend Code
                  </Button>
                </div>
                {message && <p className="text-sm text-muted-foreground">{message}</p>}

                <Button type="submit" className="w-full h-12 text-base font-semibold bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                  Verify
                </Button>
              </form>
            </div>
          ) : (
            /* Login Form */
            <>
              <div className="flex flex-col space-y-2 text-center lg:text-left">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Log in</h1>
                <p className="text-muted-foreground">
                  Enter your email below to login to your account
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium leading-none text-foreground">Email</label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="m@example.com"
                    required
                    className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium leading-none text-foreground">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(true)
                        setError('')
                        setMessage('')
                      }}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-500 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                  />
                </div>

                <Button type="submit" className="w-full h-12 text-base font-semibold bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5" size="lg">
                  {!isLoaded ? "Loading..." : "Sign In"}
                </Button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => handleOAuth('oauth_google')}
                    className="w-full h-12 text-base font-medium border-input hover:bg-muted hover:text-foreground transition-all"
                  >
                    <GoogleLogo />
                    Google
                  </Button>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => handleOAuth('oauth_github')}
                    className="w-full h-12 text-base font-medium border-input hover:bg-muted hover:text-foreground transition-all"
                  >
                    <Github className="w-5 h-5 mr-2" />
                    GitHub
                  </Button>
                </div>
              </form>

              <div className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link href="/sign-up" className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline cursor-pointer">
                  Sign up
                </Link>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}