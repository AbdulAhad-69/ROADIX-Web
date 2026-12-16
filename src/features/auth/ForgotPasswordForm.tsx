"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema } from "@/shared/validators/auth";

export function ForgotPasswordForm() {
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
        throw new Error(res.error.message ?? "Could not send recovery link.");
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not process reset request.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
          [ AUTH // RECOVERY ]
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-roadix-navy-deep">
          Reset your password
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Enter your registered email address to receive a time-limited password
          recovery link.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: ROADIX_EASE }}
            className="space-y-4 border border-roadix-navy/30 bg-roadix-navy-soft p-4 text-xs leading-relaxed text-roadix-navy"
          >
            <p className="font-mono font-semibold uppercase">
              [ RECOVERY DISPATCHED ]
            </p>
            <p>
              If an account exists for <strong>{email}</strong>, a reset link has
              been generated. In local development, check the Next.js server terminal
              for the signed recovery URL.
            </p>
            <ChamferButton label="RETURN TO SIGN IN" href="/login" variant="navy" />
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-4"
            noValidate
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              label="Registered Email"
              placeholder="you@roadix.bd"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError}
              required
            />

            {error ? (
              <p
                role="alert"
                className="border border-roadix-red/40 bg-roadix-red-soft px-3.5 py-2.5 text-xs font-medium text-roadix-red-dark"
              >
                {error}
              </p>
            ) : null}

            <ChamferButton
              type="submit"
              label={loading ? "SENDING LINK..." : "SEND RESET LINK"}
              variant="navy"
              fullWidth
              disabled={loading}
            />
          </motion.form>
        )}
      </AnimatePresence>

      <p className="border-t border-border pt-4 text-center font-mono text-xs text-muted-foreground">
        REMEMBERED IT?{" "}
        <Link href="/login" className="font-semibold text-roadix-red hover:underline">
          <GlitchText text="BACK TO SIGN IN" />
        </Link>
      </p>
    </div>
  );
}
