"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { AlertBanner } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema } from "@/shared/validators/auth";

export function ForgotPasswordForm() {
  const { toast } = useToast();
  const reducedMotion = usePrefersReducedMotion();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldError(undefined);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.requestPasswordReset({
        email: parsed.data.email,
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (res.error) {
        throw new Error(res.error.message ?? "Could not send reset link.");
      }
      setSent(true);
      toast({
        title: "Reset link sent",
        description: "Check your inbox and spam folder for the link.",
        variant: "success",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-roadix-navy-deep">
          Reset your password
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Enter the email you used to sign up and we&apos;ll send you a reset
          link.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="sent"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.25,
              ease: ROADIX_EASE,
            }}
            className="space-y-4"
          >
            <AlertBanner
              variant="success"
              title="Reset link sent"
              description="If an account matches this email, a password reset link has been sent. Please check your inbox and spam folder."
            />
            <ChamferButton
              label="Back to Sign In"
              href="/login"
              variant="navy"
              size="lg"
              fullWidth
            />
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-4"
            noValidate
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError(undefined);
              }}
              error={fieldError}
              required
            />

            <AnimatePresence>
              {error ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{
                    duration: reducedMotion ? 0.01 : 0.2,
                    ease: ROADIX_EASE,
                  }}
                >
                  <AlertBanner variant="error" description={error} />
                </motion.div>
              ) : null}
            </AnimatePresence>

            <ChamferButton
              type="submit"
              label={loading ? "Sending reset link..." : "Send Reset Link"}
              variant="navy"
              size="lg"
              fullWidth
              loading={loading}
              disabled={loading}
            />
          </motion.form>
        )}
      </AnimatePresence>

      <p className="flex flex-wrap items-center justify-center gap-1 border-t border-border/80 pt-4 text-center font-sans text-sm text-slate-600">
        <span>Remembered your password?</span>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-roadix-red-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
        >
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
