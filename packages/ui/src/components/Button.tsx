import type { ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export type ButtonVariant = "primary" | "accent" | "secondary";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-button px-6 py-4 text-body font-medium leading-none transition-colors " +
  "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-cloud disabled:text-dusk";

const variants: Record<ButtonVariant, string> = {
  // Ink with white text: the default action.
  primary: "bg-ink text-white hover:bg-ink/90",
  // Terracotta Deep: at most once per page.
  accent: "bg-terracotta-deep text-white hover:bg-terracotta-deep/90",
  secondary: "border-[1.5px] border-ink text-ink hover:bg-ink hover:text-white",
};

/** Button styles, for elements that are not <button> (e.g. a Next.js <Link>). */
export function buttonClasses(variant: ButtonVariant = "primary", className?: string): string {
  return cn(base, variants[variant], className);
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...props} />;
}
