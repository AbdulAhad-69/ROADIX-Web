import { cn } from "@/lib/utils";

interface GlitchTextProps {
  text: string;
  trigger?: number;
  className?: string;
}

export function GlitchText({ text, className }: GlitchTextProps) {
  return <span className={cn("inline-block", className)}>{text}</span>;
}
