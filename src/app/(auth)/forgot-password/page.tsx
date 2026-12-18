import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your ROADIX account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
