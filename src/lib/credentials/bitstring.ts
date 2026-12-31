export function createEmptyBitstring(size = 1024): string {
  const bytes = Buffer.alloc(Math.ceil(size / 8), 0);
  return bytes.toString("base64url");
}

export function setRevoked(encoded: string, index: number, revoked: boolean): string {
  const bytes = Buffer.from(encoded, "base64url");
  const byteIndex = Math.floor(index / 8);
  const bit = 7 - (index % 8);
  if (byteIndex >= bytes.length) {
    throw new Error("Índice fuera de la lista de estado.");
  }
  if (revoked) {
    bytes[byteIndex] = (bytes[byteIndex] ?? 0) | (1 << bit);
  } else {
    bytes[byteIndex] = (bytes[byteIndex] ?? 0) & ~(1 << bit);
  }
  return bytes.toString("base64url");
}

export function isRevoked(encoded: string, index: number): boolean {
  const bytes = Buffer.from(encoded, "base64url");
  const byteIndex = Math.floor(index / 8);
  const bit = 7 - (index % 8);
  const value = bytes[byteIndex] ?? 0;
  return (value & (1 << bit)) !== 0;
}
