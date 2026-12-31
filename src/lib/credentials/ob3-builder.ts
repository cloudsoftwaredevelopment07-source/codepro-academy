export const VC_CONTEXT = "https://www.w3.org/ns/credentials/v2";
export const OB_CONTEXT = "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json";

export type Alignment = {
  type: "Alignment";
  targetName: string;
  targetUrl: string;
  targetFramework: string;
};

export function buildUnsignedCredential(input: {
  id: string;
  issuerDid: string;
  issuerName: string;
  issuerUrl: string;
  validFrom: string;
  recipientName: string;
  identityHash: string;
  identitySalt: string;
  achievementName: string;
  achievementDescription: string;
  criteria: string;
  alignments: Alignment[];
  evidenceUrl: string;
  statusListIndex: number;
  statusListUrl: string;
}): Record<string, unknown> {
  return {
    "@context": [VC_CONTEXT, OB_CONTEXT],
    id: input.id,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: {
      id: input.issuerDid,
      type: ["Profile"],
      name: input.issuerName,
      url: input.issuerUrl,
    },
    validFrom: input.validFrom,
    name: input.achievementName,
    credentialSubject: {
      type: ["AchievementSubject"],
      identifier: [
        {
          type: "IdentityObject",
          identityHash: input.identityHash,
          salt: input.identitySalt,
          hashed: true,
        },
      ],
      achievement: {
        id: `${input.issuerUrl}/achievements/${encodeURIComponent(input.achievementName)}`,
        type: ["Achievement"],
        name: input.achievementName,
        description: input.achievementDescription,
        criteria: {
          narrative: input.criteria,
        },
        alignment: input.alignments,
      },
    },
    evidence: [
      {
        type: ["Evidence"],
        id: input.evidenceUrl,
        narrative: `Entregas aprobadas de ${input.recipientName} verificadas por CodePro Academy.`,
      },
    ],
    credentialStatus: {
      type: "BitstringStatusListEntry",
      statusPurpose: "revocation",
      statusListIndex: String(input.statusListIndex),
      statusListCredential: input.statusListUrl,
    },
  };
}

export function assertOb3Shape(credential: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const context = credential["@context"];
  if (!Array.isArray(context) || context[0] !== VC_CONTEXT || context[1] !== OB_CONTEXT) {
    errors.push("El @context no respeta el orden obligatorio.");
  }
  const type = credential.type;
  if (!Array.isArray(type) || !type.includes("OpenBadgeCredential")) {
    errors.push("Falta OpenBadgeCredential.");
  }
  if (typeof credential.validFrom !== "string") {
    errors.push("Falta validFrom.");
  }
  if ("issuanceDate" in credential) {
    errors.push("No debe usarse issuanceDate.");
  }
  return errors;
}
