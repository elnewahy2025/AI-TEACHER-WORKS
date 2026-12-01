export function getAllowedEmail(): string {
  const value = process.env.ALLOWED_EMAIL?.trim().toLowerCase();
  if (!value) {
    throw new Error("ALLOWED_EMAIL is not configured");
  }
  return value;
}

export function isAllowedEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === getAllowedEmail();
}
