"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Car, Eye, EyeOff, Wrench } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  AnimatedCheckmark,
  SquashToggleWrap,
} from "@/components/motion/MicroInteractions";
import { ROADIX_EASE } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { AlertBanner } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { registerSchema } from "@/shared/validators/auth";

interface RegisterFormProps {
  initialRole: "motorist" | "mechanic";
  googleEnabled: boolean;
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] ?? "Weak" };
}

export function RegisterForm({
  initialRole,
  googleEnabled,
}: RegisterFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const reducedMotion = usePrefersReducedMotion();
  const [requestedRole, setRequestedRole] = useState<"motorist" | "mechanic">(
    initialRole,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const strength = getPasswordStrength(password);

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

    const parsed = registerSchema.safeParse({
      name,
      email,
      phone,
      requestedRole,
      password,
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
      const res = await authClient.signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        ...({
          phone: parsed.data.phone,
          requestedRole: parsed.data.requestedRole,
        } as Record<string, unknown>),
      });

      if (res.error) {
        throw new Error(res.error.message ?? "Could not create account.");
      }

      toast({
        title: "Account created",
        description: "Welcome to ROADIX. You can request roadside help right away.",
        variant: "success",
      });

      // shortcut: route to /sos until Steps 8-9 implement /motorist and /mechanic dashboards.
      router.push("/sos");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setError(null);
    setGoogleLoading(true);
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/sos",
      });
      if (res.error) {
        throw new Error(res.error.message ?? "Google sign-up failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-up failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-roadix-navy-deep">
          Create your ROADIX account
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Set up your profile in under a minute so you can request roadside help
          whenever you need it.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <fieldset className="space-y-2.5">
          <legend className="font-sans text-sm font-semibold text-roadix-navy">
            How will you use ROADIX?
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                {
                  id: "motorist",
                  icon: Car,
                  label: "Motorist",
                  hint: "Request roadside help",
                  unselectedIconClass:
                    "border-roadix-navy/15 bg-[#E6EEF9] text-roadix-navy",
                },
                {
                  id: "mechanic",
                  icon: Wrench,
                  label: "Mechanic",
                  hint: "Run a workshop or tow",
                  unselectedIconClass:
                    "border-roadix-red/18 bg-[#FCECEC] text-roadix-red",
                },
              ] as const
            ).map((option) => {
              const active = requestedRole === option.id;
              const Icon = option.icon;
              return (
                <SquashToggleWrap
                  key={option.id}
                  disabled={reducedMotion}
                  className="h-full"
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRequestedRole(option.id)}
                    className={`relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy ${
                      active
                        ? "border-roadix-navy bg-roadix-navy text-white shadow-soft-md ring-2 ring-roadix-navy/15"
                        : "border-[#CBD5E1] bg-[#F1F5FA] text-roadix-navy-deep shadow-soft-xs hover:border-roadix-navy/45 hover:bg-[#E8EFF8] hover:shadow-soft-sm"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId={reducedMotion ? undefined : "register-role-active"}
                        transition={
                          reducedMotion
                            ? { duration: 0.01 }
                            : {
                                type: "spring",
                                stiffness: 380,
                                damping: 32,
                              }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[11px] bg-roadix-navy"
                      />
                    ) : null}

                    <span className="relative z-10 flex w-full items-center justify-between gap-2">
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border transition-colors ${
                          active
                            ? "border-white/20 bg-white/15 text-white"
                            : option.unselectedIconClass
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <span
                        aria-hidden="true"
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                          active
                            ? "bg-roadix-red text-white"
                            : "border-2 border-slate-300 bg-white"
                        }`}
                      >
                        {active ? (
                          <AnimatedCheckmark className="h-3 w-3" strokeWidth={2.6} />
                        ) : null}
                      </span>
                    </span>

                    <span className="relative z-10 mt-3 block min-w-0 space-y-0.5">
                      <span className="block font-display text-[15px] leading-snug font-bold">
                        {option.label}
                      </span>
                      <span
                        className={`block font-sans text-xs leading-snug ${
                          active ? "text-blue-100" : "text-slate-600"
                        }`}
                      >
                        {option.hint}
                      </span>
                    </span>
                  </button>
                </SquashToggleWrap>
              );
            })}
          </div>
          <AnimatePresence>
            {requestedRole === "mechanic" ? (
              <motion.div
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0 }
                }
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, height: "auto" }
                }
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, height: 0 }
                }
                transition={{
                  duration: reducedMotion ? 0.01 : 0.22,
                  ease: ROADIX_EASE,
                }}
                className="overflow-hidden"
              >
                <AlertBanner
                  variant="info"
                  description="Mechanic accounts start with standard driver access until our team verifies your workshop."
                  className="py-3"
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="name"
            autoComplete="name"
            label="Full Name"
            placeholder="Arafat Hossain"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError("name");
            }}
            error={fieldErrors.name}
            required
          />

          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            label="Phone (Optional)"
            placeholder="017XXXXXXXX"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError("phone");
            }}
            error={fieldErrors.phone}
          />
        </div>

        <Input
          id="email"
          type="email"
          autoComplete="email"
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
          error={fieldErrors.email}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block font-sans text-sm font-semibold text-roadix-navy"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="8+ characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "register-password-error" : undefined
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
                id="register-password-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs font-medium text-roadix-red-dark"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.password}</span>
              </p>
            ) : null}
          </div>

          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            error={fieldErrors.confirmPassword}
            required
          />
        </div>

        <AnimatePresence>
          {password.length > 0 ? (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.18,
                ease: ROADIX_EASE,
              }}
              className="space-y-1.5"
            >
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((seg) => (
                  <span
                    key={seg}
                    className={`h-2 rounded-full transition-colors duration-200 ${
                      seg <= strength.score
                        ? strength.score <= 1
                          ? "bg-roadix-red"
                          : strength.score === 2
                            ? "bg-amber-500"
                            : strength.score === 3
                              ? "bg-roadix-navy"
                              : "bg-status-success-ink"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <p
                className={`font-sans text-xs font-semibold ${
                  strength.score <= 1
                    ? "text-roadix-red-dark"
                    : strength.score === 2
                      ? "text-status-warning-ink"
                      : strength.score === 4
                        ? "text-status-success-ink"
                        : "text-roadix-navy"
                }`}
              >
                Password strength: {strength.label}
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>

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
          label={loading ? "Creating your account..." : "Create Account"}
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
            onClick={() => void handleGoogleSignUp()}
          />
        </div>
      ) : null}

      <p className="flex flex-wrap items-center justify-center gap-1 border-t border-border/80 pt-4 text-center font-sans text-sm text-slate-600">
        <span>Already have an account?</span>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-roadix-red-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
