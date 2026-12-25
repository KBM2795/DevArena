"use client"

import * as React from "react"
import { Eye, EyeOff, Github, Loader2 } from "lucide-react"

import { primaryButton, secondaryButton } from "@/components/marketing/buttons"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const inputClass = "h-13 rounded-2xl bg-card px-4 text-base shadow-[inset_0_3px_4px_rgb(10_16_40/0.06)] dark:bg-card md:text-base"

type FieldProps = React.ComponentProps<"input"> & {
  id: string
  label: string
  /** Sits opposite the label, e.g. a "Forgot password?" button. */
  action?: React.ReactNode
}

export function Field({ id, label, action, className, type, ...props }: FieldProps) {
  const [visible, setVisible] = React.useState(false)
  const isPassword = type === "password"

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {action}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={isPassword && visible ? "text" : type}
          className={cn(inputClass, isPassword && "pr-12", className)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-2xl text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
    </div>
  )
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className={cn(primaryButton, "h-13 w-full text-lg disabled:opacity-60")}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  )
}

export function AuthHeading({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h1 className="font-display text-5xl font-extrabold leading-none tracking-[-0.035em]">{title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{text}</p>
    </div>
  )
}

export function AuthError({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
      {message}
    </p>
  )
}

export function OAuthButtons({ onSelect }: { onSelect: (strategy: "oauth_google" | "oauth_github") => void }) {
  return (
    <>
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => onSelect("oauth_google")} className={cn(secondaryButton, "h-12")}>
          <svg aria-hidden viewBox="0 0 24 24" className="size-4">
            <path
              fill="currentColor"
              d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.347.533 12S5.867 24 12.48 24c3.44 0 6.12-1.133 8.16-3.253 2.08-2.12 2.76-4.907 2.76-7.16 0-.693-.053-1.347-.147-1.92h-10.773z"
            />
          </svg>
          Google
        </button>
        <button type="button" onClick={() => onSelect("oauth_github")} className={cn(secondaryButton, "h-12")}>
          <Github className="size-4" />
          GitHub
        </button>
      </div>
    </>
  )
}

export const textLink =
  "cursor-pointer rounded font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
