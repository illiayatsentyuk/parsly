/**
 * Low-level helpers shared by the task codec: UTF-8 bytes, base64url,
 * the 64-bit FNV-style hash and the XOR keystream.
 *
 * The algorithms match the design prototype byte for byte, so tasks encoded by
 * one implementation decode in the other.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

export function toUtf8Bytes(text: string): Uint8Array {
  return textEncoder.encode(text);
}

/** Returns `null` when the bytes are not valid UTF-8. */
export function fromUtf8Bytes(bytes: Uint8Array): string | null {
  try {
    return textDecoder.decode(bytes);
  } catch {
    return null;
  }
}

export function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Throws a `TaskDecodeError` when the input is not valid base64url. */
export function fromBase64Url(value: string): Uint8Array {
  let base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }

  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    throw new TaskDecodeError("The value is not valid base64url.");
  }

  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/** Two 32-bit FNV-1a style hashes concatenated into 16 hex characters. */
export function hashString(text: string): string {
  let first = 0x811c9dc5;
  let second = 0x01000193;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    first = Math.imul(first ^ code, 16777619) >>> 0;
    second = Math.imul(second ^ code, 2246822507) >>> 0;
  }
  return first.toString(16).padStart(8, "0") + second.toString(16).padStart(8, "0");
}

/**
 * XORs bytes with a linear congruential keystream seeded from `key`.
 * Applying it twice with the same key restores the input.
 */
export function xorWithKey(bytes: Uint8Array, key: string): Uint8Array {
  let seed = Number.parseInt(hashString(key).slice(0, 8), 16);
  return bytes.map((byte) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return byte ^ (seed >>> 24);
  });
}

export class TaskDecodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskDecodeError";
  }
}
