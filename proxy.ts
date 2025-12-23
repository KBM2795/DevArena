import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher(['/login(.*)', '/sign-up(.*)', '/', '/terms(.*)', '/privacy(.*)', '/about(.*)', '/sso-callback(.*)'])

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    // If it's a public route, do nothing or handle redirect for logged in users
    const { userId } = await auth()
    if (userId && (req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/sign-up'))) {
      return Response.redirect(new URL('/home', req.url))
    }
  } else {
    // If it's not a public route, protect it
    await auth.protect()
  }
})
export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};