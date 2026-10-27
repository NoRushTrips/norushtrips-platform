// Ways to reach a person at NoRush (owner decision, 26 October 2026: WhatsApp).

/**
 * A WhatsApp chat link with a ready-written first message, or undefined when no number is set, so
 * the link is hidden rather than broken. The number comes from Business identity in the admin;
 * NEXT_PUBLIC_WHATSAPP_NUMBER is the fallback until it is filled in.
 */
export function whatsAppLink(message: string, number?: string | null): string | undefined {
  const digits = (number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  if (digits.length < 8) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
