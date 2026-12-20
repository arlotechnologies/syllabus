import crypto from 'node:crypto';

const ALGO = 'aes-256-gcm';
const IV_LENGTH = 12; // 96-bit NIST-recommended IV for GCM
const TAG_LENGTH = 16; // 128-bit auth tag
const PREFIX = 'enc.v1.';

let devFallbackKey: Buffer | null = null;

function resolveKey(): Buffer {
  const raw = process.env.ENCRYPTION_KEY || process.env.SESSION_SECRET || '';
  if (raw.length >= 16) {
    return crypto.createHash('sha256').update(raw, 'utf8').digest();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('ENCRYPTION_KEY (or SESSION_SECRET) must be configured in production.');
  }
  if (!devFallbackKey) {
    devFallbackKey = crypto.randomBytes(32);
  }
  return devFallbackKey;
}

/**
 * Encrypts sensitive strings using AES-256-GCM authenticated encryption.
 * Output format: `enc.v1.<base64url(iv)>.<base64url(tag)>.<base64url(ciphertext)>`
 */
export function encryptField(plaintext: string): string {
  const key = resolveKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, key, iv, { authTagLength: TAG_LENGTH });
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

/**
 * Decrypts payloads produced by `encryptField()`. Throws if tampered or invalid.
 */
export function decryptField(payload: string): string {
  if (!payload.startsWith(PREFIX)) {
    throw new Error('Invalid encrypted payload format.');
  }
  const parts = payload.slice(PREFIX.length).split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted payload.');
  }
  const [ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64, 'base64url');
  const tag = Buffer.from(tagB64, 'base64url');
  const ciphertext = Buffer.from(dataB64, 'base64url');
  if (iv.length !== IV_LENGTH || tag.length !== TAG_LENGTH) {
    throw new Error('Invalid IV or authentication tag length.');
  }
  const key = resolveKey();
  const decipher = crypto.createDecipheriv(ALGO, key, iv, { authTagLength: TAG_LENGTH });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

/** Computes an HMAC-SHA256 signature (hex). */
export function hmacSign(data: string): string {
  return crypto.createHmac('sha256', resolveKey()).update(data, 'utf8').digest('hex');
}

/** Constant-time verification of an HMAC-SHA256 hex signature. */
export function hmacVerify(data: string, signatureHex: string): boolean {
  const expected = Buffer.from(hmacSign(data), 'hex');
  const actual = Buffer.from(signatureHex, 'hex');
  if (expected.length !== actual.length) { return false; }
  return crypto.timingSafeEqual(expected, actual);
}

/** One-way SHA-256 hash (safe for anonymized IP / audit fingerprints). */
export function hashSensitive(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

/** Generates a cryptographically strong base64url token. */
export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}
