import { createHash } from "node:crypto";
import * as Ed25519Multikey from "@digitalbazaar/ed25519-multikey";
import type { MultikeyKeyPair } from "@digitalbazaar/ed25519-multikey";
import { getURLOrigin } from "@/lib/auth/get-url";
import { getOb3PrivateKey } from "@/lib/env";

export interface IssuerDidDocument {
  "@context": string[];
  id: string;
  verificationMethod: {
    id: string;
    type: "Multikey";
    controller: string;
    publicKeyMultibase: string;
  }[];
  authentication: string[];
  assertionMethod: string[];
}

export function getIssuerOrigin(overrideOrigin?: string): string {
  const base = (overrideOrigin || getURLOrigin()).replace(/\/+$/, "");
  return base;
}

export function buildDidWebId(origin?: string): string {
  const url = new URL(getIssuerOrigin(origin));
  const encodedHost = url.port
    ? `${url.hostname}%3A${url.port}`
    : url.hostname;
  return `did:web:${encodedHost}`;
}

function deriveSeedBytes(): Uint8Array {
  const envSecret = getOb3PrivateKey();
  if (envSecret) {
    // Permite seed hexadecimal de 64 chars, base64 de 32 bytes o secreto textual estable
    const hexCandidate = envSecret.replace(/^0x/i, "").trim();
    if (/^[0-9a-fA-F]{64}$/.test(hexCandidate)) {
      return Uint8Array.from(Buffer.from(hexCandidate, "hex"));
    }
    const b64 = Buffer.from(envSecret, "base64");
    if (b64.length === 32) {
      return Uint8Array.from(b64);
    }
    return Uint8Array.from(createHash("sha256").update(envSecret).digest());
  }

  // Degradación controlada cuando no se ha inyectado secreto en build o preview
  return Uint8Array.from(
    createHash("sha256")
      .update("codepro-academy-ob3-dev-deterministic-seed-v2")
      .digest(),
  );
}

const keyPairCache = new Map<string, Promise<MultikeyKeyPair>>();

export async function getIssuerKeyPair(origin?: string): Promise<MultikeyKeyPair> {
  const did = buildDidWebId(origin);
  const existing = keyPairCache.get(did);
  if (existing) return existing;

  const promise = Ed25519Multikey.generate({
    controller: did,
    seed: deriveSeedBytes(),
  });
  keyPairCache.set(did, promise);
  return promise;
}

export async function buildIssuerDidDocument(origin?: string): Promise<IssuerDidDocument> {
  const did = buildDidWebId(origin);
  const keyPair = await getIssuerKeyPair(origin);

  return {
    "@context": [
      "https://www.w3.org/ns/did/v1",
      "https://w3id.org/security/multikey/v1",
    ],
    id: did,
    verificationMethod: [
      {
        id: keyPair.id,
        type: "Multikey",
        controller: did,
        publicKeyMultibase: keyPair.publicKeyMultibase,
      },
    ],
    authentication: [keyPair.id],
    assertionMethod: [keyPair.id],
  };
}
