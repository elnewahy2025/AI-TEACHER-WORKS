import { createDecipheriv } from "node:crypto";
import { getEncryptionKey } from "./key";

const IV_BYTES = 12;
const TAG_BYTES = 16;
const MIN_BYTES = IV_BYTES + TAG_BYTES + 1;

export function decrypt(payload: string): string {
  const data = Buffer.from(payload, "base64");
  if (data.length < MIN_BYTES) {
    throw new Error("INVALID_SECRET_PAYLOAD");
  }
  const iv = data.subarray(0, IV_BYTES);
  const tag = data.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const ciphertext = data.subarray(IV_BYTES + TAG_BYTES);

  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
