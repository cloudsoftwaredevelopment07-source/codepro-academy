import { createHash, randomBytes } from "node:crypto";
import { DataIntegrityProof } from "@digitalbazaar/data-integrity";
import { cryptosuite } from "@digitalbazaar/eddsa-rdfc-2022-cryptosuite";
import jsigs, { type DocumentLoader } from "jsonld-signatures";
import credentialsV2Context from "@/lib/credentials/contexts/credentials-v2.json";
import dataIntegrityV2Context from "@/lib/credentials/contexts/data-integrity-v2.json";
import didV1Context from "@/lib/credentials/contexts/did-v1.json";
import multikeyV1Context from "@/lib/credentials/contexts/multikey-v1.json";
import ob303Context from "@/lib/credentials/contexts/ob-3.0.3.json";
import type { BadgeTemplate } from "@/lib/credentials/catalog";
import {
  buildDidWebId,
  buildIssuerDidDocument,
  getIssuerKeyPair,
  getIssuerOrigin,
  type IssuerDidDocument,
} from "@/lib/credentials/did";

export const VC_V2_CONTEXT_URL = "https://www.w3.org/ns/credentials/v2";
export const OB3_CONTEXT_URL = "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json";
export const DATA_INTEGRITY_V2_URL = "https://w3id.org/security/data-integrity/v2";

const STATIC_CONTEXTS: Record<string, Record<string, unknown>> = {
  [VC_V2_CONTEXT_URL]: credentialsV2Context as Record<string, unknown>,
  [OB3_CONTEXT_URL]: ob303Context as Record<string, unknown>,
  [DATA_INTEGRITY_V2_URL]: dataIntegrityV2Context as Record<string, unknown>,
  "https://www.w3.org/ns/did/v1": didV1Context as Record<string, unknown>,
  "https://w3id.org/security/multikey/v1": multikeyV1Context as Record<string, unknown>,
};

export interface Ob3CredentialDocument extends Record<string, unknown> {
  "@context": string[];
  id: string;
  type: string[];
  name: string;
  issuer: {
    id: string;
    type: string[];
    name: string;
    url: string;
  };
  validFrom: string;
  credentialSubject: {
    type: string[];
    identifier: {
      type: "IdentityObject";
      hashed: true;
      identityType: "emailAddress";
      identityHash: string;
      salt: string;
    }[];
    achievement: {
      id: string;
      type: string[];
      name: string;
      description: string;
      criteria: { narrative: string };
      alignment: BadgeTemplate["alignments"];
    };
  };
  credentialStatus: {
    id: string;
    type: "BitstringStatusListEntry";
    statusPurpose: "revocation";
    statusListIndex: string;
    statusListCredential: string;
  };
  proof?: Record<string, unknown>;
}

export function hashRecipientIdentity(
  email: string,
  salt?: string,
): { identityHash: string; salt: string } {
  const effectiveSalt = salt ?? randomBytes(16).toString("hex");
  const normalized = email.trim().toLowerCase();
  const digest = createHash("sha256")
    .update(`${normalized}${effectiveSalt}`)
    .digest("hex");
  return {
    identityHash: `sha256$${digest}`,
    salt: effectiveSalt,
  };
}

export function createOfflineDocumentLoader(didDoc: IssuerDidDocument): DocumentLoader {
  return async (url: string) => {
    const known = STATIC_CONTEXTS[url];
    if (known) {
      return {
        contextUrl: null,
        documentUrl: url,
        document: known,
      };
    }

    if (url === didDoc.id) {
      return {
        contextUrl: null,
        documentUrl: url,
        document: didDoc as unknown as Record<string, unknown>,
      };
    }

    const method = didDoc.verificationMethod.find((vm) => vm.id === url);
    if (method) {
      return {
        contextUrl: null,
        documentUrl: url,
        document: {
          "@context": "https://w3id.org/security/multikey/v1",
          ...method,
        },
      };
    }

    throw new Error(`Contexto o recurso JSON-LD no autorizado offline: ${url}`);
  };
}

export async function issueOb3Credential(params: {
  template: BadgeTemplate;
  verificationCode: string;
  recipientEmail: string;
  recipientSalt?: string;
  statusListIndex?: number;
  validFromIso?: string;
  origin?: string;
}): Promise<{
  credential: Ob3CredentialDocument;
  identityHash: string;
  salt: string;
  signed: boolean;
}> {
  const origin = getIssuerOrigin(params.origin);
  const did = buildDidWebId(origin);
  const validFrom = params.validFromIso ?? new Date().toISOString();
  const { identityHash, salt } = hashRecipientIdentity(
    params.recipientEmail,
    params.recipientSalt,
  );
  const statusIndex = params.statusListIndex ?? 0;

  // Orden exacto exigido por OB 3.0 / W3C VC 2.0: credentials/v2 -> ob/v3p0
  const unsignedDoc: Ob3CredentialDocument = {
    "@context": [VC_V2_CONTEXT_URL, OB3_CONTEXT_URL, DATA_INTEGRITY_V2_URL],
    id: `${origin}/verify/${params.verificationCode}`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    name: params.template.name,
    issuer: {
      id: did,
      type: ["Profile"],
      name: "CodePro Academy",
      url: origin,
    },
    validFrom,
    credentialSubject: {
      type: ["AchievementSubject"],
      identifier: [
        {
          type: "IdentityObject",
          hashed: true,
          identityType: "emailAddress",
          identityHash,
          salt,
        },
      ],
      achievement: {
        id: `${origin}/certificados#${params.template.slug}`,
        type: ["Achievement"],
        name: params.template.name,
        description: params.template.description,
        criteria: {
          narrative: params.template.criteriaNarrative,
        },
        alignment: params.template.alignments,
      },
    },
    credentialStatus: {
      id: `${origin}/api/credentials/status-list/1#${statusIndex}`,
      type: "BitstringStatusListEntry",
      statusPurpose: "revocation",
      statusListIndex: String(statusIndex),
      statusListCredential: `${origin}/api/credentials/status-list/1`,
    },
  };

  try {
    const keyPair = await getIssuerKeyPair(origin);
    const didDoc = await buildIssuerDidDocument(origin);
    const suite = new DataIntegrityProof({
      signer: keyPair.signer(),
      cryptosuite,
      date: validFrom,
    });
    const signed = (await jsigs.sign(unsignedDoc, {
      suite,
      purpose: new jsigs.purposes.AssertionProofPurpose(),
      documentLoader: createOfflineDocumentLoader(didDoc),
    })) as Ob3CredentialDocument;

    return {
      credential: signed,
      identityHash,
      salt,
      signed: Boolean(signed.proof),
    };
  } catch {
    return {
      credential: unsignedDoc,
      identityHash,
      salt,
      signed: false,
    };
  }
}

export async function verifyOb3Credential(
  credential: Ob3CredentialDocument,
  origin?: string,
): Promise<{ verified: boolean; reason: string }> {
  if (!credential.proof) {
    return {
      verified: false,
      reason: "La credencial no incluye prueba criptográfica eddsa-rdfc-2022.",
    };
  }

  try {
    const didDoc = await buildIssuerDidDocument(origin);
    const suite = new DataIntegrityProof({ cryptosuite });
    const result = await jsigs.verify(credential, {
      suite,
      purpose: new jsigs.purposes.AssertionProofPurpose(),
      documentLoader: createOfflineDocumentLoader(didDoc),
    });

    return result.verified
      ? { verified: true, reason: "Firma criptográfica Ed25519 (eddsa-rdfc-2022) verificada." }
      : { verified: false, reason: "La firma criptográfica no coincide con el emisor." };
  } catch (err) {
    return {
      verified: false,
      reason: err instanceof Error ? err.message : "Error al verificar la firma Ed25519.",
    };
  }
}
