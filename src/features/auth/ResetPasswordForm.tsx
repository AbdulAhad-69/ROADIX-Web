"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema } from "@/shared/validators/auth";

export function ResetPasswordForm({ token }: { token: string | undefined }) {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (!token) {
    return (
      <div className="space-y-5">
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
          [ AUTH // INVALID TOKEN ]
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-roadix-navy-deep">
          Reset link missing or expired
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Request a fresh password reset link to continue.
        </p>
        <ChamferButton
          label="REQUEST NEW RESET LINK"
          href="/forgot-password"
          variant="navy"
          fullWidth
        />
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.resetPassword({
        newPassword: parsed.data.newPassword,
        token,
      });
      if (res.error) {
        throw new Error(res.error.message ?? "Could not reset password.");
      }

      router.push("/login?reset=success");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Password reset failed or expired.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
          [ AUTH // NEW PASSWORD ]
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-roadix-navy-deep">
          Set a new password
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Choose a strong password of at least 8 characters.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          label="New Password"
          placeholder="Minimum 8 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={fieldErrors.newPassword}
          required
        />

        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          label="Confirm New Password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          required
        />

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
          label={loading ? "UPDATING..." : "UPDATE PASSWORD"}
          variant="navy"
          fullWidth
          disabled={loading}
        />
      </form>

      <p className="border-t border-border pt-4 text-center font-mono text-xs text-muted-foreground">
        <Link href="/login" className="font-semibold text-roadix-red hover:underline">
          <GlitchText text="BACK TO SIGN IN" />
        </Link>
      </p>
    </div>
  );
}
