import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ROADIX — Roadside Assistance & Smart Mechanic Dispatch",
    template: "%s | ROADIX",
  },
  description:
    "Emergency-first roadside assistance and verified mechanic dispatch platform for Bangladesh.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white text-roadix-navy-deep antialiased"
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
