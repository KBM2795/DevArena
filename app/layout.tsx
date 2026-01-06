import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DevArena - The Playground for Future Engineering Leaders",
    template: "%s | DevArena",
  },
  description: "Build real-world projects, ship code, and get hired. DevArena helps developers bridge the gap between learning and earning with AI-driven feedback.",
  keywords: ["developer", "coding challenges", "engineering career", "learn to code", "programming", "tech jobs", "AI code review"],
  authors: [{ name: "DevArena Team" }],
  creator: "DevArena",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://devarena.com",
    title: "DevArena - Ship Code, Get Hired",
    description: "Join thousands of developers building real-world projects. Get instant AI feedback and connect with top startups.",
    siteName: "DevArena",
    images: [
      {
        url: "/assets/devarena-og.png", // Assuming we might have this or use a generic one
        width: 1200,
        height: 630,
        alt: "DevArena Platform Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DevArena - The Playground for Future Engineering Leaders",
    description: "Stop watching tutorials. Start shipping code. Join DevArena today.",
    images: ["/assets/devarena-og.png"],
    creator: "@devarena",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

import { ThemeProvider } from "@/components/theme-provider"
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner"

// ... imports

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground h-screen overflow-x-hidden`}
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
