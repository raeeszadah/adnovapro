"use client"

import * as React from "react"
import { Fingerprint, KeyRound, LogIn, UserPlus, X, EyeOff, LockKeyhole } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogOverlay,
  DialogClose,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type AuthMode = "signIn" | "signUp"

export interface AuthenticationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultMode?: AuthMode
  className?: string
  style?: React.CSSProperties
  onEmailPasswordAuth?: (payload: {
    mode: AuthMode
    email: string
    password: string
    name?: string
  }) => Promise<void>
  onGoogleAuth?: () => Promise<void>
  onMicrosoftAuth?: () => Promise<void>
}

export default function AuthenticationModal({
  open,
  onOpenChange,
  defaultMode = "signIn",
  className,
  style,
  onEmailPasswordAuth,
  onGoogleAuth,
  onMicrosoftAuth,
}: AuthenticationModalProps) {
  const [mode, setMode] = React.useState<AuthMode>(defaultMode)
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [name, setName] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [oauthLoading, setOauthLoading] = React.useState<"google" | "microsoft" | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) {
      // Reset all state on close to ensure clean re-open
      setMode(defaultMode)
      setEmail("")
      setPassword("")
      setConfirmPassword("")
      setName("")
      setShowPassword(false)
      setLoading(false)
      setOauthLoading(null)
      setError(null)
    }
  }, [open, defaultMode])

  function validate(): boolean {
    setError(null)
    const emailRegex =
      // Basic, user-friendly validation
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.")
      return false
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return false
    }
    if (mode === "signUp") {
      if (name.trim().length < 2) {
        setError("Please enter your name.")
        return false
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.")
        return false
      }
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    try {
      setLoading(true)
      if (onEmailPasswordAuth) {
        await onEmailPasswordAuth({
          mode,
          email: email.trim(),
          password,
          name: mode === "signUp" ? name.trim() : undefined,
        })
      } else {
        // Fallback demo behavior
        await new Promise((res) => setTimeout(res, 900))
        // Fake error for demo invalid credentials
        if (mode === "signIn" && password === "wrongpass") {
          throw new Error("Invalid email or password.")
        }
      }
      toast.success(mode === "signIn" ? "Signed in successfully" : "Account created")
      onOpenChange(false)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleOAuth = async (provider: "google" | "microsoft") => {
    try {
      setOauthLoading(provider)
      setError(null)
      if (provider === "google") {
        if (onGoogleAuth) {
          await onGoogleAuth()
        } else {
          await new Promise((res) => setTimeout(res, 800))
        }
      } else {
        if (onMicrosoftAuth) {
          await onMicrosoftAuth()
        } else {
          await new Promise((res) => setTimeout(res, 800))
        }
      }
      toast.success(
        provider === "google" ? "Signed in with Google" : "Signed in with Microsoft"
      )
      onOpenChange(false)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Authentication failed. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setOauthLoading(null)
    }
  }

  const title = mode === "signIn" ? "Welcome back" : "Create your account"
  const subtitle =
    mode === "signIn"
      ? "Sign in to continue to AdNova AI"
      : "Join AdNova AI to start generating videos"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogOverlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogContent
        className={cn(
          "bg-card text-card-foreground p-6 sm:p-8 rounded-xl border border-border shadow-2xl w-full max-w-md",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95",
          "focus:outline-none",
          className
        )}
        style={style}
        aria-describedby="auth-description"
      >
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-xl sm:text-2xl font-semibold tracking-[-0.01em]">
            {title}
          </DialogTitle>
          <DialogDescription
            id="auth-description"
            className="text-muted-foreground text-sm"
          >
            {subtitle}
          </DialogDescription>
        </DialogHeader>

        <DialogClose asChild>
          <button
            type="button"
            aria-label="Close"
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </DialogClose>

        <div className="mt-4 space-y-4">
          <div className="grid gap-3">
            <Button
              variant="default"
              type="button"
              onClick={() => handleOAuth("google")}
              disabled={Boolean(oauthLoading) || loading}
              aria-busy={oauthLoading === "google"}
              className={cn(
                "w-full justify-center gap-2 rounded-lg",
                "bg-accent text-accent-foreground hover:bg-accent/90"
              )}
            >
              <Fingerprint className="h-4 w-4" aria-hidden="true" />
              <span className="font-medium">
                {oauthLoading === "google" ? "Connecting..." : "Continue with Google"}
              </span>
            </Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => handleOAuth("microsoft")}
              disabled={Boolean(oauthLoading) || loading}
              aria-busy={oauthLoading === "microsoft"}
              className={cn(
                "w-full justify-center gap-2 rounded-lg",
                "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span className="font-medium">
                {oauthLoading === "microsoft" ? "Connecting..." : "Continue with Microsoft"}
              </span>
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-full">
            {mode === "signUp" && (
              <div className="grid gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading || Boolean(oauthLoading)}
                  className="bg-input border-border placeholder:text-muted-foreground/60"
                />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading || Boolean(oauthLoading)}
                className={cn(
                  "bg-input border-border placeholder:text-muted-foreground/60",
                  error?.toLowerCase().includes("email") ? "border-destructive" : ""
                )}
                aria-invalid={error?.toLowerCase().includes("email") ? "true" : "false"}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signIn" ? "current-password" : "new-password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading || Boolean(oauthLoading)}
                  className={cn(
                    "bg-input border-border pr-10 placeholder:text-muted-foreground/60",
                    error?.toLowerCase().includes("password") ? "border-destructive" : ""
                  )}
                  aria-invalid={error?.toLowerCase().includes("password") ? "true" : "false"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Use at least 8 characters.
              </p>
            </div>

            {mode === "signUp" && (
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading || Boolean(oauthLoading)}
                  className={cn(
                    "bg-input border-border placeholder:text-muted-foreground/60",
                    error?.toLowerCase().includes("match") ? "border-destructive" : ""
                  )}
                  aria-invalid={error?.toLowerCase().includes("match") ? "true" : "false"}
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 text-destructive px-3 py-2 text-sm break-words"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || Boolean(oauthLoading)}
              aria-busy={loading}
              className={cn(
                "w-full justify-center gap-2 rounded-lg",
                "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              {mode === "signIn" ? (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span className="font-medium">
                    {loading ? "Signing in..." : "Sign In"}
                  </span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span className="font-medium">
                    {loading ? "Creating account..." : "Create Account"}
                  </span>
                </>
              )}
            </Button>
          </form>

          <div className="text-center text-sm text-muted-foreground">
            {mode === "signIn" ? (
              <span>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signUp")
                    setError(null)
                  }}
                  className="text-accent hover:opacity-90 font-medium underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  Sign up
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signIn")
                    setError(null)
                  }}
                  className="text-accent hover:opacity-90 font-medium underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  Sign in
                </button>
              </span>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}