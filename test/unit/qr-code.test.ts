import jsQR from "jsqr";
import { describe, expect, it } from "vitest";
import { createQrCodeSvg, type QrCodeSvg } from "~/utils/parsly/qr-code";

const MODULE_PIXELS = 4;

/** Rasterizes the SVG path ("M{x} {y}h1v1h-1z" per dark module) into RGBA pixels. */
function rasterize(qr: QrCodeSvg): { data: Uint8ClampedArray; size: number } {
  const modules = Number(qr.viewBox.split(" ")[2]);
  const size = modules * MODULE_PIXELS;
  const data = new Uint8ClampedArray(size * size * 4).fill(255);

  for (const match of qr.path.matchAll(/M(\d+) (\d+)/g)) {
    const moduleX = Number(match[1]);
    const moduleY = Number(match[2]);
    for (let dy = 0; dy < MODULE_PIXELS; dy++) {
      for (let dx = 0; dx < MODULE_PIXELS; dx++) {
        const offset = ((moduleY * MODULE_PIXELS + dy) * size + moduleX * MODULE_PIXELS + dx) * 4;
        data[offset] = 0;
        data[offset + 1] = 0;
        data[offset + 2] = 0;
      }
    }
  }
  return { data, size };
}

describe("createQrCodeSvg", () => {
  it("produces a code that a scanner reads back as the same UTF-8 text", () => {
    const text = 'PARSLY:1:{"t":"Знайти максимум у списку","b":["return best"]}';

    const qr = createQrCodeSvg(text);
    const { data, size } = rasterize(qr!);
    const scanned = jsQR(data, size, size);

    expect(new TextDecoder().decode(new Uint8Array(scanned!.binaryData))).toBe(text);
  });

  it("reports the version and module count", () => {
    const qr = createQrCodeSvg("PARSLY");

    expect(qr?.version).toBe(1);
    expect(qr?.moduleCount).toBe(21);
  });

  it("returns null when the text does not fit into one code", () => {
    expect(createQrCodeSvg("x".repeat(3000))).toBeNull();
  });
});
