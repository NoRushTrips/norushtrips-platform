// Ways to reach a person at NoRush (owner decision, 26 October 2026: WhatsApp).

/**
 * A WhatsApp chat link with a ready-written first message, or undefined when no number is
 * configured (NEXT_PUBLIC_WHATSAPP_NUMBER, international format, e.g. +91 98765 43210), so the
 * link is hidden rather than broken.
 */
export function whatsAppLink(message: string): string | undefined {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  if (digits.length < 8) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
