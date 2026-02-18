import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher(['/login(.*)', '/sign-up(.*)', '/', '/terms(.*)', '/privacy(.*)', '/about(.*)', '/sso-callback(.*)'])
const isOnboardingRoute = createRouteMatcher(['/onboarding(.*)'])

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims } = await auth()

  // Handle public routes
  if (isPublicRoute(req)) {
    // Redirect logged in users away from auth pages
    if (userId && (req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/sign-up'))) {
      return NextResponse.redirect(new URL('/home', req.url))
    }
    return NextResponse.next()
  }

  // Protect non-public routes
  if (!userId) {
    return (await auth()).redirectToSignIn({ returnBackUrl: req.url })
  }

  // Allow access to onboarding route for authenticated users
  if (isOnboardingRoute(req)) {
    return NextResponse.next()
  }

  // Redirect users who haven't completed onboarding
  if (!sessionClaims?.metadata?.onboardingComplete) {
    return NextResponse.redirect(new URL('/onboarding', req.url))
  }

  return NextResponse.next()
})
export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};