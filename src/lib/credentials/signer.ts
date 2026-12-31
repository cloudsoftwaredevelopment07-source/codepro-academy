import { DataIntegrityProof } from "@digitalbazaar/data-integrity";
import { cryptosuite as eddsaRdfc2022CryptoSuite } from "@digitalbazaar/eddsa-rdfc-2022-cryptosuite";
import jsigs from "jsonld-signatures";
import { loadDemoIssuerKeys, loadIssuerKeys, type IssuerKeys } from "@/lib/credentials/keys";
import { OB_CONTEXT, VC_CONTEXT } from "@/lib/credentials/ob3-builder";
import credentialsV2 from "@/lib/credentials/contexts/credentials-v2.json";
import obContext from "@/lib/credentials/contexts/ob-3.0.3.json";
import dataIntegrityV2 from "@/lib/credentials/contexts/data-integrity-v2.json";
import multikeyV1 from "@/lib/credentials/contexts/multikey-v1.json";
import didV1 from "@/lib/credentials/contexts/did-v1.json";

const CONTEXTS: Record<string, unknown> = {
  [VC_CONTEXT]: credentialsV2,
  [OB_CONTEXT]: obContext,
  "https://w3id.org/security/data-integrity/v2": dataIntegrityV2,
  "https://w3id.org/security/multikey/v1": multikeyV1,
  "https://www.w3.org/ns/did/v1": didV1,
};

async function documentLoader(url: string) {
  if (CONTEXTS[url]) {
    return { contextUrl: null, documentUrl: url, document: CONTEXTS[url] };
  }

  const configured = await loadIssuerKeys();
  const keySets: IssuerKeys[] = [];
  if (!("error" in configured)) keySets.push(configured);
  keySets.push(await loadDemoIssuerKeys());

  for (const keys of keySets) {
    if (url === keys.did) {
      const publicKey = await keys.keyPair.export({ publicKey: true, includeContext: true });
      return {
        contextUrl: null,
        documentUrl: url,
        document: {
          "@context": ["https://www.w3.org/ns/did/v1", "https://w3id.org/security/multikey/v1"],
          id: keys.did,
          assertionMethod: [keys.keyId],
          verificationMethod: [publicKey],
        },
      };
    }
    if (url === keys.keyId) {
      const publicKey = await keys.keyPair.export({ publicKey: true, includeContext: true });
      return { contextUrl: null, documentUrl: url, document: publicKey };
    }
  }

  try {
    const response = await fetch(url);
    if (response.ok) {
      return { contextUrl: null, documentUrl: url, document: await response.json() };
    }
  } catch {
    // Fall through to the controlled error.
  }

  throw new Error(`No se pudo cargar el documento JSON-LD: ${url}`);
}

async function signWithKeys(
  unsigned: Record<string, unknown>,
  keys: IssuerKeys,
): Promise<Record<string, unknown>> {
  const suite = new DataIntegrityProof({
    signer: keys.keyPair.signer(),
    cryptosuite: eddsaRdfc2022CryptoSuite,
  });

  return jsigs.sign(unsigned, {
    suite,
    purpose: new jsigs.purposes.AssertionProofPurpose(),
    documentLoader,
  });
}

export async function signCredential(
  unsigned: Record<string, unknown>,
): Promise<Record<string, unknown> | { error: string }> {
  const keys = await loadIssuerKeys();
  if ("error" in keys) return keys;
  return signWithKeys(unsigned, keys);
}

export async function signDemoCredential(
  unsigned: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const configured = await loadIssuerKeys();
  const keys = "error" in configured ? await loadDemoIssuerKeys() : configured;
  return signWithKeys(unsigned, keys);
}

export async function verifyCredentialSignature(
  credential: Record<string, unknown>,
): Promise<{ verified: boolean; error?: string }> {
  try {
    const suite = new DataIntegrityProof({
      cryptosuite: eddsaRdfc2022CryptoSuite,
    });
    const result = await jsigs.verify(credential, {
      suite,
      purpose: new jsigs.purposes.AssertionProofPurpose(),
      documentLoader,
    });
    return { verified: result.verified, error: result.error?.message };
  } catch (error) {
    return {
      verified: false,
      error: error instanceof Error ? error.message : "No se pudo verificar la firma.",
    };
  }
}
