
import type { WhatsAppMember, WhatsAppRecipient } from "./types";

export function normalizeSriLankaPhone(
  phone: string | null
): string | null {
  if (!phone) return null;

  const digits = phone.replace(/\D/g, "");

  // Local format: 0771234567
  if (digits.length === 10 && digits.startsWith("0")) {
    const international = `94${digits.slice(1)}`;

    return international.length === 11
      ? international
      : null;
  }

  // International format: 94771234567
  if (
    digits.length === 11 &&
    digits.startsWith("94") &&
    digits.charAt(2) === "7"
  ) {
    return digits;
  }

  // Local format without leading zero: 771234567
  if (digits.length === 9 && digits.startsWith("7")) {
    return `94${digits}`;
  }

  return null;
}

export function createWhatsAppUrl(
  phone: string,
  message: string
): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function prepareWhatsAppRecipient(
  member: WhatsAppMember,
  message: string
): WhatsAppRecipient | null {
  const whatsappNumber = normalizeSriLankaPhone(
    member.phone_number
  );

  if (!whatsappNumber) return null;

  return {
    ...member,
    whatsappNumber,
    whatsappUrl: createWhatsAppUrl(
      whatsappNumber,
      message
    ),
  };
}
