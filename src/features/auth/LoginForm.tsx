"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { AlertBanner } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { loginSchema } from "@/shared/validators/auth";

interface LoginFormProps {
  nextPath: string;
  googleEnabled: boolean;
  resetSuccess: boolean;
}

export function LoginForm({
  nextPath,
  googleEnabled,
  resetSuccess,
}: LoginFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const reducedMotion = usePrefersReducedMotion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "email") nextErrors.email = issue.message;
        if (issue.path[0] === "password") nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (res.error) {
        throw new Error(res.error.message ?? "Invalid email or password.");
      }

      toast({
        title: "Welcome back",
        description: "Signed in successfully. Opening roadside assistance.",
        variant: "success",
      });

      // shortcut: route signed-in users to /sos by default until Steps 8-10 build /motorist, /mechanic, and /admin.
      const destination =
        nextPath.startsWith("/sos") || nextPath.startsWith("/requests/")
          ? nextPath
          : "/sos";
      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not sign in. Please check your details and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setGoogleLoading(true);
    try {
      const callbackURL =
        nextPath.startsWith("/sos") || nextPath.startsWith("/requests/")
          ? nextPath
          : "/sos";
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (res.error) {
        throw new Error(res.error.message ?? "Google sign-in failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-roadix-navy-deep">
          Sign in to get roadside help
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Sign in so we can send a verified mechanic to your location and keep
          your repair quotes in one place.
        </p>
      </div>

      {resetSuccess ? (
        <AlertBanner
          variant="success"
          title="Password updated"
          description="Your password has been updated. Please sign in with your new password."
        />
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          label="Email Address"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          error={fieldErrors.email}
          required
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="password"
              className="block font-sans text-sm font-semibold text-roadix-navy"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="inline-flex min-h-11 items-center rounded-lg px-2 font-sans text-sm font-semibold text-roadix-navy underline-offset-4 transition hover:text-roadix-red-dark hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
              className={`min-h-11 w-full rounded-xl border bg-white py-2.5 pr-12 pl-3.5 text-base text-roadix-navy-deep shadow-soft-xs placeholder:text-slate-400 transition-all duration-150 focus:outline-none sm:text-sm ${
                fieldErrors.password
                  ? "border-roadix-red focus:border-roadix-red focus:ring-4 focus:ring-roadix-red/15"
                  : "border-input hover:border-roadix-navy/50 focus:border-roadix-navy focus:ring-4 focus:ring-roadix-navy/10"
              }`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-xl text-roadix-navy/75 transition hover:bg-slate-100/80 hover:text-roadix-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p
              id="password-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-roadix-red-dark"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.password}</span>
            </p>
          ) : null}
        </div>

        <AnimatePresence>
          {error ? (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: ROADIX_EASE }}
            >
              <AlertBanner variant="error" description={error} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <ChamferButton
          type="submit"
          label={loading ? "Signing you in..." : "Sign In"}
          variant="navy"
          size="lg"
          fullWidth
          loading={loading}
          disabled={loading || googleLoading}
        />
      </form>

      {googleEnabled ? (
        <div className="space-y-3 border-t border-border/80 pt-4">
          <p className="text-center font-sans text-xs font-medium text-slate-600">
            Or continue with
          </p>
          <ChamferButton
            type="button"
            label={
              googleLoading ? "Connecting to Google..." : "Continue with Google"
            }
            variant="outline-dark"
            size="md"
            fullWidth
            loading={googleLoading}
            disabled={loading || googleLoading}
            onClick={() => void handleGoogleSignIn()}
          />
        </div>
      ) : null}

      <p className="flex flex-wrap items-center justify-center gap-1 border-t border-border/80 pt-4 text-center font-sans text-sm text-slate-600">
        <span>New to ROADIX?</span>
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-roadix-red-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
