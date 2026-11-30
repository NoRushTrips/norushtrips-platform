import type { ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export type ButtonVariant = "primary" | "accent" | "secondary";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-button px-6 py-4 text-body font-medium leading-none transition-colors " +
  "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-cloud disabled:text-dusk";

const variants: Record<ButtonVariant, string> = {
  // The default action. Colours come from the action tokens (tokens.css): Ink in the admin,
  // yellow on the V1 website.
  primary:
    "bg-action text-action-ink hover:bg-action-hover hover:text-action-hover-ink",
  // Terracotta Deep in the admin: at most once per page. On the V1 website it is the same
  // yellow as primary (apps/web/app/globals.css).
  accent: "bg-accent-action text-accent-action-ink hover:bg-accent-action-hover",
  secondary:
    "border-[1.5px] border-outline text-outline hover:bg-outline hover:text-white",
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
