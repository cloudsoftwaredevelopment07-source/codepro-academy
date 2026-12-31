import { crc32 } from "node:zlib";

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const KEYWORD = "openbadgecredential";

function chunk(type: string, data: Buffer): Buffer {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])) >>> 0);
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

function readChunks(png: Buffer): Array<{ type: string; data: Buffer }> {
  if (!png.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error("El archivo no es un PNG válido.");
  }
  const chunks: Array<{ type: string; data: Buffer }> = [];
  let offset = 8;
  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.subarray(offset + 4, offset + 8).toString("ascii");
    const data = png.subarray(offset + 8, offset + 8 + length);
    chunks.push({ type, data });
    offset += 12 + length;
    if (type === "IEND") break;
  }
  return chunks;
}

export function bakeCredentialPng(png: Buffer, jsonLd: string): Buffer {
  const chunks = readChunks(png).filter((item) => item.type !== "IEND");
  const itxt = Buffer.concat([
    Buffer.from(KEYWORD, "latin1"),
    Buffer.from([0, 0, 0, 0, 0]),
    Buffer.from(jsonLd, "utf8"),
  ]);
  const rebuilt: Buffer[] = [PNG_SIG];
  for (const item of chunks) {
    rebuilt.push(chunk(item.type, Buffer.from(item.data)));
  }
  rebuilt.push(chunk("iTXt", itxt));
  rebuilt.push(chunk("IEND", Buffer.alloc(0)));
  return Buffer.concat(rebuilt);
}

export function extractCredentialPng(png: Buffer): string | null {
  for (const item of readChunks(png)) {
    if (item.type !== "iTXt" && item.type !== "tEXt") continue;
    const zero = item.data.indexOf(0);
    if (zero < 0) continue;
    const keyword = item.data.subarray(0, zero).toString("latin1");
    if (keyword !== KEYWORD) continue;
    if (item.type === "tEXt") {
      return item.data.subarray(zero + 1).toString("utf8");
    }
    const text = item.data.subarray(zero + 5).toString("utf8");
    return text;
  }
  return null;
}
