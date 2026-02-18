"use client"

import * as React from 'react'
import Link from "next/link"
import Image from "next/image"
import { useSignUp } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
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

  if (!signUp) return null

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
      setError('Last name cannot contain spaces')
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
      setMessage('verification code has been sent')
    } catch (err) {
      console.error(err)
      setError('An error occurred during resend verification')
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

        <div className="relative w-full max-w-[600px] aspect-square z-10">
          <Image
            src="/assets/clay/signup.png"
            alt="DevArena Clay Signup"
            fill
            className="object-contain drop-shadow-2xl"
            priority
          />
        </div>

        <div className="relative z-10 text-center max-w-md">
          <h2 className="text-3xl font-bold text-foreground mb-4">Join the Arena</h2>
          <p className="text-muted-foreground text-lg">
            Create your account and start measuring your skills against the best.
          </p>
        </div>

        {/* Background blobs */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
      </div>

      {/* Right Side - Form */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="mx-auto w-full max-w-[400px] space-y-6">

          {error && (
            <div className="p-3 mb-4 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/20 rounded-md">
              {error}
            </div>
          )}

          {verifying ? (
            /* Verification Form */
            <div className="flex flex-col space-y-2 text-center lg:text-left">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Verify your email</h1>
              <p className="text-muted-foreground">
                Enter the verification code sent to your email.
              </p>
              <form onSubmit={handleVerify} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label htmlFor="code" className="text-sm font-medium leading-none text-foreground">Verification Code</label>
                  <Input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="123456"
                    required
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
                  {message && <p className="text-sm text-muted-foreground">{message}</p>}
                </div>

                <Button type="submit" className="w-full h-12 text-base font-semibold bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                  Verify
                </Button>
              </form>
            </div>
          ) : (
            /* Signup Form */
            <>
              <div className="flex flex-col space-y-2 text-center lg:text-left">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Create an account</h1>
                <p className="text-muted-foreground">
                  Enter your email below to create your account
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="first-name" className="text-sm font-medium leading-none text-foreground">First name</label>
                    <Input
                      id="first-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="John"
                      required
                      className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="last-name" className="text-sm font-medium leading-none text-foreground">Last name</label>
                    <Input
                      id="last-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Doe"
                      required
                      className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium leading-none text-foreground">Email</label>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="m@example.com"
                    required
                    className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium leading-none text-foreground">Password</label>
                  <Input
                    id="password"
                    type="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 bg-muted/50 border-input focus:bg-background transition-all"
                  />
                </div>

                <div id="clerk-captcha" />

                <Button type="submit" className="w-full h-12 text-base font-semibold bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5" size="lg">
                  {!isLoaded ? "Loading..." : "Sign Up"}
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
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline cursor-pointer">
                  Log in
                </Link>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}