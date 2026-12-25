import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { fontVariables } from "@/components/marketing/fonts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://devarena.com";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "DevArena - Verified Developer Showcase | Real Projects, Real Proof of Work",
    template: "%s | DevArena",
  },
  description:
    "DevArena is the authentic proof-of-work platform for software engineers. Publish real projects with a GitHub repo and video demo, take on build challenges, discuss with other developers and climb the leaderboard.",
  keywords: [
    "verified developer portfolio",
    "real project showcase",
    "proof of work for developers",
    "no fake projects",
    "project video demos",
    "developer project feedback",
    "real world coding challenges",
    "developer leaderboard",
    "developer social network",
    "software engineering reputation",
    "build in public",
    "hire real developers",
  ],
  authors: [{ name: "DevArena Team", url: APP_URL }],
  creator: "DevArena",
  publisher: "DevArena",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    title: "DevArena - Verified Developer Showcase | Real Projects, Real Proof of Work",
    description:
      "The platform where real projects have real value. Publish working video demos, solve build challenges, get replies from developers and climb the leaderboard.",
    siteName: "DevArena",
    images: [
      {
        url: "/assets/devarena-og.png",
        width: 1200,
        height: 630,
        alt: "DevArena - Authentic Proof-of-Work and Verified Developer Showcase",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DevArena - Verified Developer Showcase | Real Projects, Real Proof of Work",
    description:
      "Stop watching tutorials and pasting clones. Showcase real working video demos, solve engineering challenges, and prove your real value on DevArena.",
    images: ["/assets/devarena-og.png"],
    creator: "@devarena",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      "url": APP_URL,
      "name": "DevArena",
      "description":
        "The verified proof-of-work developer platform: real working projects, video demos, community discussion and leaderboard rankings.",
      "potentialAction": {
        "@type": "SearchAction",
        "target": `${APP_URL}/showcase?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      "name": "DevArena",
      "url": APP_URL,
      "logo": `${APP_URL}/favicon.ico`,
      "sameAs": ["https://github.com/DevArena"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </head>
        <body
          className={`${fontVariables} ${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground h-screen overflow-x-hidden`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
