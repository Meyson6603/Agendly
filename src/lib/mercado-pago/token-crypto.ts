import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { getMercadoPagoTokenEncryptionKey } from "./config";

export function encryptMercadoPagoToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    getMercadoPagoTokenEncryptionKey(),
    iv,
  );
  const ciphertext = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(":");
}

export function decryptMercadoPagoToken(value: string): string {
  const [version, encodedIv, encodedTag, encodedCiphertext, extra] = value.split(":");
  if (version !== "v1" || !encodedIv || !encodedTag || !encodedCiphertext || extra) {
    throw new Error("Credencial Mercado Pago armazenada em formato inválido.");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getMercadoPagoTokenEncryptionKey(),
    Buffer.from(encodedIv, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(encodedTag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encodedCiphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
