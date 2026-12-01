const KEY_BYTES = 32;

export function isEncryptionKeyConfigured(): boolean {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (!raw) return false;
  try {
    return Buffer.from(raw, "base64").length === KEY_BYTES;
  } catch {
    return false;
  }
}

export async function checkEncryption() {
  if (!isEncryptionKeyConfigured()) {
    const raw = process.env.APP_ENCRYPTION_KEY;
    return raw
      ? { ok: false, message: "مفتاح التشفير غير صالح." }
      : { ok: false, message: "مفتاح التشفير غير مضبوط." };
  }
  return { ok: true, message: "مفتاح التشفير مضبوط." };
}
