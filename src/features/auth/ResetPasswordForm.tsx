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
import { resetPasswordSchema } from "@/shared/validators/auth";

export function ResetPasswordForm({ token }: { token: string | undefined }) {
  const router = useRouter();
  const { toast } = useToast();
  const reducedMotion = usePrefersReducedMotion();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (!token) {
    return (
      <div className="space-y-5">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-roadix-navy-deep">
            Reset link missing or expired
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            This password reset link is no longer valid. Request a fresh link to
            set a new password.
          </p>
        </div>
        <AlertBanner
          variant="warning"
          title="Link unavailable"
          description="Password reset links expire quickly for your security. Request a new one below."
        />
        <ChamferButton
          label="Request New Reset Link"
          href="/forgot-password"
          variant="navy"
          size="lg"
          fullWidth
        />
        <p className="flex justify-center border-t border-border/80 pt-4 text-center font-sans text-sm">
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

  function clearFieldError(field: string) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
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

      toast({
        title: "Password updated",
        description: "You can now sign in with your new password.",
        variant: "success",
      });

      router.push("/login?reset=success");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "This reset link may have expired. Please request a new one.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-roadix-navy-deep">
          Choose a new password
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Enter a new password that is at least 8 characters long.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="newPassword"
            className="block font-sans text-sm font-semibold text-roadix-navy"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                clearFieldError("newPassword");
              }}
              aria-invalid={Boolean(fieldErrors.newPassword)}
              aria-describedby={
                fieldErrors.newPassword ? "newPassword-error" : undefined
              }
              className={`min-h-11 w-full rounded-xl border bg-white py-2.5 pr-12 pl-3.5 text-base text-roadix-navy-deep shadow-soft-xs placeholder:text-slate-400 transition-all duration-150 focus:outline-none sm:text-sm ${
                fieldErrors.newPassword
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
          {fieldErrors.newPassword ? (
            <p
              id="newPassword-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-roadix-red-dark"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.newPassword}</span>
            </p>
          ) : null}
        </div>

        <Input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          label="Confirm New Password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            clearFieldError("confirmPassword");
          }}
          error={fieldErrors.confirmPassword}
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
          label={loading ? "Saving new password..." : "Save New Password"}
          variant="navy"
          size="lg"
          fullWidth
          loading={loading}
          disabled={loading}
        />
      </form>

      <p className="flex justify-center border-t border-border/80 pt-4 text-center font-sans text-sm">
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
