import { deflateSync } from "node:zlib";

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = (CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8)) >>> 0;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [59, 130, 246];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * Genera una insignia PNG limpia en memoria (RGBA) con estética dark comercial y aro de acento.
 */
export function generateBadgePngBase(size = 256, accentHex = "#3B82F6"): Buffer {
  const [ar, ag, ab] = hexToRgb(accentHex);
  const rawRows: Buffer[] = [];
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.46;
  const innerR = size * 0.39;
  const coreR = size * 0.24;

  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 4);
    row[0] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const offset = 1 + x * 4;

      let r = 9;
      let g = 9;
      let b = 11;
      const a = 255;

      if (dist <= outerR && dist >= innerR) {
        r = ar;
        g = ag;
        b = ab;
      } else if (dist < innerR) {
        r = 18;
        g = 22;
        b = 34;
        if (dist <= coreR && Math.abs(dx) < size * 0.14 && Math.abs(dy) < size * 0.14) {
          // Emblema geométrico central <>
          const diag = Math.abs(Math.abs(dx) - Math.abs(dy));
          if (diag < size * 0.032) {
            r = 244;
            g = 244;
            b = 245;
          }
        }
      }

      row[offset] = r;
      row[offset + 1] = g;
      row[offset + 2] = b;
      row[offset + 3] = a;
    }
    rawRows.push(row);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = deflateSync(Buffer.concat(rawRows));

  return Buffer.concat([
    PNG_SIGNATURE,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

/**
 * Hornea un documento JSON-LD Open Badges 3.0 dentro del chunk PNG iTXt con keyword `openbadgecredential`.
 */
export function bakeOpenBadgePng(
  basePng: Buffer,
  credentialJson: Record<string, unknown>,
): Buffer {
  if (!basePng.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("El buffer proporcionado no es un PNG válido.");
  }

  const keyword = Buffer.from("openbadgecredential", "latin1");
  const textPayload = Buffer.from(JSON.stringify(credentialJson), "utf8");
  // iTXt format: keyword \0 compressionFlag(0) compressionMethod(0) langTag("") \0 translatedKeyword("") \0 text
  const itxtData = Buffer.concat([
    keyword,
    Buffer.from([0, 0, 0, 0, 0]),
    textPayload,
  ]);
  const itxtChunk = makeChunk("iTXt", itxtData);

  // Inserta el chunk iTXt justo antes de IEND (últimos 12 bytes del PNG)
  const iendStart = basePng.length - 12;
  return Buffer.concat([
    basePng.subarray(0, iendStart),
    itxtChunk,
    basePng.subarray(iendStart),
  ]);
}

/**
 * Extrae el JSON-LD Open Badges 3.0 horneado en el chunk `iTXt` (`openbadgecredential`).
 */
export function extractOpenBadgeFromPng(png: Buffer): Record<string, unknown> | null {
  if (!png.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  let offset = 8;
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.subarray(offset + 4, offset + 8).toString("ascii");
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > png.length) break;

    if (type === "iTXt") {
      const chunk = png.subarray(dataStart, dataEnd);
      const zeroIdx = chunk.indexOf(0);
      if (zeroIdx > 0) {
        const keyword = chunk.subarray(0, zeroIdx).toString("latin1");
        if (keyword === "openbadgecredential") {
          // Saltar \0 + compressionFlag + compressionMethod + langTag\0 + translated\0
          let cursor = zeroIdx + 3;
          const langEnd = chunk.indexOf(0, cursor);
          if (langEnd !== -1) cursor = langEnd + 1;
          const transEnd = chunk.indexOf(0, cursor);
          if (transEnd !== -1) cursor = transEnd + 1;
          const rawJson = chunk.subarray(cursor).toString("utf8");
          return JSON.parse(rawJson) as Record<string, unknown>;
        }
      }
    }

    offset = dataEnd + 4;
  }
  return null;
}
