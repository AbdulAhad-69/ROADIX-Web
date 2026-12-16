"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import { Input } from "@/components/ui/input";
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

      // shortcut: route signed-in users to /sos by default until Steps 8-10 build /motorist, /mechanic, and /admin.
      const destination =
        nextPath.startsWith("/sos") || nextPath.startsWith("/requests/")
          ? nextPath
          : "/sos";
      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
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
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
          [ AUTH // SIGN IN ]
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-roadix-navy-deep">
          Access your ROADIX account
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sign in to request roadside assistance, inspect itemized quotes, or
          manage dispatch jobs.
        </p>
      </div>

      {resetSuccess ? (
        <div
          role="status"
          className="border border-roadix-navy/30 bg-roadix-navy-soft px-3.5 py-2.5 text-xs font-medium text-roadix-navy"
        >
          Password updated. Sign in with your new credentials.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          label="Email Address"
          placeholder="driver@roadix.bd"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="font-mono text-[11px] font-medium tracking-[0.08em] text-roadix-navy/75 uppercase hover:text-roadix-red"
            >
              <GlitchText text="Forgot password?" />
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
              className={`w-full border bg-white py-2.5 pr-11 pl-3.5 text-sm text-roadix-navy-deep placeholder:text-slate-400 transition focus:border-roadix-navy focus:ring-2 focus:ring-roadix-navy/20 focus:outline-none ${
                fieldErrors.password
                  ? "border-roadix-red"
                  : "border-input hover:border-roadix-navy/60"
              }`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-roadix-navy/60 hover:text-roadix-navy"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p id="password-error" className="text-xs font-medium text-roadix-red">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <AnimatePresence>
          {error ? (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: ROADIX_EASE }}
              role="alert"
              className="border border-roadix-red/40 bg-roadix-red-soft px-3.5 py-2.5 text-xs font-medium text-roadix-red-dark"
            >
              {error}
            </motion.p>
          ) : null}
        </AnimatePresence>

        <ChamferButton
          type="submit"
          label={loading ? "SIGNING IN..." : "SIGN IN TO ROADIX"}
          variant="navy"
          fullWidth
          disabled={loading}
        />
      </form>

      {googleEnabled ? (
        <div className="space-y-3 border-t border-border pt-4">
          <p className="text-center font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase">
            [ OR CONTINUE WITH ]
          </p>
          <ChamferButton
            type="button"
            label={googleLoading ? "CONNECTING GOOGLE..." : "SIGN IN WITH GOOGLE"}
            variant="outline-dark"
            fullWidth
            disabled={googleLoading}
            onClick={() => void handleGoogleSignIn()}
          />
        </div>
      ) : null}

      <p className="border-t border-border pt-4 text-center font-mono text-xs text-muted-foreground">
        NEW TO ROADIX?{" "}
        <Link
          href="/register"
          className="font-semibold text-roadix-red hover:underline"
        >
          <GlitchText text="CREATE ACCOUNT" />
        </Link>
      </p>
    </div>
  );
}
