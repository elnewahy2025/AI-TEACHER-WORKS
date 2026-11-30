import { beforeEach, describe, expect, it } from "vitest";
import { decrypt } from "./decrypt";
import { encrypt } from "./encrypt";
import { maskSecret } from "./mask";

const KEY = Buffer.alloc(32, 7).toString("base64");
const OTHER_KEY = Buffer.alloc(32, 8).toString("base64");

beforeEach(() => {
  process.env.APP_ENCRYPTION_KEY = KEY;
});

describe("crypto", () => {
  it("round trips plaintext", () => {
    const payload = encrypt("secret-value");
    expect(decrypt(payload)).toBe("secret-value");
  });

  it("fails when ciphertext is tampered", () => {
    const payload = encrypt("secret-value");
    const bytes = Buffer.from(payload, "base64");
    bytes[bytes.length - 1] ^= 1;
    const tampered = bytes.toString("base64");
    expect(() => decrypt(tampered)).toThrow();
  });

  it("fails when key is wrong", () => {
    const payload = encrypt("secret-value");
    process.env.APP_ENCRYPTION_KEY = OTHER_KEY;
    expect(() => decrypt(payload)).toThrow();
  });

  it("masks secrets", () => {
    expect(maskSecret("abcdx9f2")).toBe("••••x9f2");
  });
});
