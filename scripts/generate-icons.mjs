#!/usr/bin/env node
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

function png(size, maskable) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const i = row + 1 + x * 4;
      const inset = maskable ? size * 0.1 : 0;
      const inside =
        x > inset && y > inset && x < size - inset && y < size - inset;
      raw[i] = inside ? 15 : 248;
      raw[i + 1] = inside ? 118 : 250;
      raw[i + 2] = inside ? 110 : 252;
      raw[i + 3] = 255;
      const cx = size / 2;
      const cy = size / 2;
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy < (size * 0.18) ** 2) {
        raw[i] = 255;
        raw[i + 1] = 255;
        raw[i + 2] = 255;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const dir = join(process.cwd(), "public/icons");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "icon-192.png"), png(192, false));
writeFileSync(join(dir, "icon-512.png"), png(512, false));
writeFileSync(join(dir, "icon-192-maskable.png"), png(192, true));
writeFileSync(join(dir, "icon-512-maskable.png"), png(512, true));
console.log("Iconos PWA generados.");
