import crypto from "crypto";

// 使用 Node.js 内置 scrypt 实现口令加密与校验
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 32); // 32字节密钥
  return `scrypt:${salt}:${key.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, salt, hex] = stored.split(":");
    if (scheme !== "scrypt" || !salt || !hex) return false;
    const derived = crypto.scryptSync(password, salt, 32);
    return crypto.timingSafeEqual(Buffer.from(hex, "hex"), derived);
  } catch {
    return false;
  }
}

