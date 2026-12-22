/**
 * Reads the pixel size and type of a JPEG, PNG, WebP or GIF from its header,
 * so uploads can be shown with next/image (which needs width and height)
 * without an image library. Returns null for anything else.
 */

export type ImageInfo = { type: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; width: number; height: number };

export function imageInfo(buf: Uint8Array): ImageInfo | null {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const ascii = (start: number, length: number) => String.fromCharCode(...buf.subarray(start, start + length));
  if (buf.length < 30) return null;

  // PNG: signature, then the IHDR chunk.
  if (buf[0] === 0x89 && ascii(1, 3) === "PNG") {
    return { type: "image/png", width: view.getUint32(16), height: view.getUint32(20) };
  }

  if (ascii(0, 4) === "GIF8") {
    return { type: "image/gif", width: view.getUint16(6, true), height: view.getUint16(8, true) };
  }

  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
    const chunk = ascii(12, 4);
    if (chunk === "VP8X") {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { type: "image/webp", width: w, height: h };
    }
    if (chunk === "VP8 ") {
      return { type: "image/webp", width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
    if (chunk === "VP8L") {
      const bits = view.getUint32(21, true);
      return { type: "image/webp", width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    return null;
  }

  // JPEG: walk the segments to the start-of-frame marker.
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) return null;
      const marker = buf[offset + 1];
      if (marker === 0xff) {
        offset += 1;
        continue;
      }
      const length = view.getUint16(offset + 2);
      const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isFrame) {
        return { type: "image/jpeg", width: view.getUint16(offset + 7), height: view.getUint16(offset + 5) };
      }
      offset += 2 + length;
    }
  }
  return null;
}
