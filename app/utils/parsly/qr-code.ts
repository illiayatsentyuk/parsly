import { encode } from "uqr";
import { toUtf8Bytes } from "./encoding";

/** Byte capacity of the largest QR code (version 40) at error correction level M. */
export const QR_CAPACITY_BYTES = 2331;

/** Above this size the code gets dense and hard to scan from a projector. */
export const QR_DENSE_BYTES = 1200;

export interface QrCodeSvg {
  /** SVG path data with one 1×1 square per dark module. */
  path: string;
  viewBox: string;
  version: number;
  /** Modules per side without the quiet zone. */
  moduleCount: number;
}

const QUIET_ZONE = 4;

/**
 * Encodes text into QR code SVG path data.
 * Returns `null` when the text does not fit into a single QR code.
 */
export function createQrCodeSvg(text: string): QrCodeSvg | null {
  // uqr turns strings into bytes with encodeURI; passing UTF-8 bytes keeps any text safe.
  const bytes = Array.from(toUtf8Bytes(text));

  let result: ReturnType<typeof encode>;
  try {
    result = encode(bytes, { ecc: "M", border: QUIET_ZONE });
  } catch (error) {
    if (error instanceof RangeError) {
      return null;
    }
    throw error;
  }

  let path = "";
  result.data.forEach((row, y) => {
    row.forEach((isDark, x) => {
      if (isDark) {
        path += `M${x} ${y}h1v1h-1z`;
      }
    });
  });

  return {
    path,
    viewBox: `0 0 ${result.size} ${result.size}`,
    version: result.version,
    moduleCount: result.size - QUIET_ZONE * 2,
  };
}
