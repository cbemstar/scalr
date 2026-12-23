/** Spots contact details in a chat message. Used by the chat route and, for counting enquiries, the widget. */

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
/** NZ-style or international phone numbers: 8+ digits, allowing spaces, dashes and brackets. */
const PHONE = /(?:\+?\d[\d\s().-]{7,}\d)/

export function findContact(text: string): { email?: string; phone?: string } | null {
  const email = text.match(EMAIL)?.[0]
  const phoneRaw = text.match(PHONE)?.[0]
  const phone = phoneRaw && phoneRaw.replace(/\D/g, "").length >= 8 ? phoneRaw.trim() : undefined
  return email || phone ? { email, phone } : null
}
