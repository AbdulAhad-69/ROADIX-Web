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
import { registerSchema } from "@/shared/validators/auth";

interface RegisterFormProps {
  initialRole: "motorist" | "mechanic";
  googleEnabled: boolean;
}

function getPasswordStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  const labels = ["TOO SHORT", "WEAK", "FAIR", "GOOD", "STRONG"];
  return { score, label: labels[score] ?? "WEAK" };
}

export function RegisterForm({
  initialRole,
  googleEnabled,
}: RegisterFormProps) {
  const router = useRouter();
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

      // shortcut: route to /sos until Steps 8-9 implement /motorist and /mechanic dashboards.
      router.push("/sos");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Account creation failed.");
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
        throw new Error(res.error.message ?? "Google registration failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google registration failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
          [ AUTH // REGISTER ]
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-roadix-navy-deep">
          Create your ROADIX profile
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Choose Motorist for emergency SOS requests or Mechanic Partner to apply
          for dispatch verification.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <fieldset className="space-y-1.5">
          <legend className="font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase">
            Account Role Intent
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "motorist", code: "01", label: "Motorist" },
                { id: "mechanic", code: "02", label: "Mechanic" },
              ] as const
            ).map((option) => {
              const active = requestedRole === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRequestedRole(option.id)}
                  className={`relative flex cursor-pointer items-center justify-between border px-3 py-2.5 text-left font-mono text-xs font-medium uppercase transition-colors ${
                    active
                      ? "border-roadix-navy text-white"
                      : "border-border bg-[#f8fafc] text-roadix-navy/75 hover:border-roadix-navy hover:text-roadix-navy"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="register-role-active"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 bg-roadix-navy"
                    />
                  ) : null}
                  <span className="relative z-10">
                    <span className={active ? "text-red-400" : "text-roadix-navy/45"}>
                      {option.code}
                    </span>{" "}
                    <GlitchText text={option.label} />
                  </span>
                  <span
                    className={`relative z-10 h-2 w-2 ${active ? "bg-roadix-red" : "bg-border"}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
          <AnimatePresence>
            {requestedRole === "mechanic" ? (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: ROADIX_EASE }}
                className="overflow-hidden border-l-2 border-roadix-red bg-[#f8fafc] px-3 py-2 font-mono text-[11px] leading-relaxed text-roadix-navy/85"
              >
                Mechanic partners start with standard motorist privileges until an
                administrator verifies their workshop profile.
              </motion.p>
            ) : null}
          </AnimatePresence>
        </fieldset>

        <Input
          id="name"
          autoComplete="name"
          label="Full Name"
          placeholder="Arafat Hossain"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
          required
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            label="Email"
            placeholder="you@roadix.bd"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            required
          />
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            label="Phone (Optional)"
            placeholder="017XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={fieldErrors.phone}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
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

          <AnimatePresence>
            {password.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: ROADIX_EASE }}
                className="space-y-1 pt-0.5"
              >
                <div className="grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((seg) => (
                    <span
                      key={seg}
                      className={`h-1 transition-colors duration-200 ${
                        seg <= strength.score
                          ? strength.score <= 1
                            ? "bg-roadix-red"
                            : "bg-roadix-navy"
                          : "bg-border"
                      }`}
                    />
                  ))}
                </div>
                <p className="font-mono text-[10px] font-medium tracking-[0.1em] text-muted-foreground">
                  STRENGTH: {strength.label}
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {fieldErrors.password ? (
            <p className="text-xs font-medium text-roadix-red">
              {fieldErrors.password}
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
          label={loading ? "CREATING ACCOUNT..." : "CREATE ROADIX ACCOUNT"}
          variant="navy"
          fullWidth
          disabled={loading}
        />
      </form>

      {googleEnabled ? (
        <div className="space-y-3 border-t border-border pt-4">
          <ChamferButton
            type="button"
            label={googleLoading ? "CONNECTING GOOGLE..." : "CONTINUE WITH GOOGLE"}
            variant="outline-dark"
            fullWidth
            disabled={googleLoading}
            onClick={() => void handleGoogleSignUp()}
          />
        </div>
      ) : null}

      <p className="border-t border-border pt-4 text-center font-mono text-xs text-muted-foreground">
        ALREADY REGISTERED?{" "}
        <Link href="/login" className="font-semibold text-roadix-red hover:underline">
          <GlitchText text="SIGN IN" />
        </Link>
      </p>
    </div>
  );
}
