import { createHash } from "node:crypto";
import * as Ed25519Multikey from "@digitalbazaar/ed25519-multikey";
import { getOb3PrivateKey, getOb3PublicKey, getURLOriginSafe } from "@/lib/credentials/site";

export type IssuerKeys = {
  did: string;
  keyId: string;
  keyPair: Ed25519Multikey.MultikeyPair;
};

let cachedTestKeys: IssuerKeys | null = null;

function deterministicSeed(): Uint8Array {
  return createHash("sha256").update("codepro-academy-test-ob3-seed").digest();
}

export async function loadIssuerKeys(): Promise<IssuerKeys | { error: string }> {
  const origin = getURLOriginSafe();
  const did = `did:web:${new URL(origin).host}`;
  const privateKey = getOb3PrivateKey();
  const publicKey = getOb3PublicKey();

  if (privateKey && publicKey) {
    const keyPair = await Ed25519Multikey.from({
      "@context": "https://w3id.org/security/multikey/v1",
      type: "Multikey",
      controller: did,
      id: `${did}#key-1`,
      publicKeyMultibase: publicKey,
      secretKeyMultibase: privateKey,
    });
    return { did, keyId: `${did}#key-1`, keyPair };
  }

  if (process.env.NODE_ENV === "test") {
    return loadDeterministicIssuerKeys(did);
  }

  return {
    error:
      "La emisión de credenciales está pendiente: falta OB3_ISSUER_PRIVATE_KEY_ED25519.",
  };
}

export async function loadDemoIssuerKeys(): Promise<IssuerKeys> {
  const origin = getURLOriginSafe();
  const did = `did:web:${new URL(origin).host}`;
  return loadDeterministicIssuerKeys(did);
}

async function loadDeterministicIssuerKeys(did: string): Promise<IssuerKeys> {
  if (cachedTestKeys && cachedTestKeys.did === did) {
    return cachedTestKeys;
  }
  const generated = await Ed25519Multikey.generate({
    controller: did,
    id: `${did}#key-1`,
    seed: deterministicSeed(),
  });
  cachedTestKeys = { did, keyId: `${did}#key-1`, keyPair: generated };
  return cachedTestKeys;
}
