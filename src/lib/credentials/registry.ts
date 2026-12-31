import { createHash, randomBytes } from "node:crypto";
import { getURLOrigin } from "@/lib/auth/get-url";
import { createEmptyBitstring, isRevoked } from "@/lib/credentials/bitstring";
import { loadIssuerKeys } from "@/lib/credentials/keys";
import { buildUnsignedCredential } from "@/lib/credentials/ob3-builder";
import { signCredential, verifyCredentialSignature } from "@/lib/credentials/signer";
import { getUpstashConfig } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { Redis } from "@upstash/redis";

export type PublicCredential = {
  verificationCode: string;
  status: "active" | "revoked" | "not_found";
  recipientName: string | null;
  achievementName: string | null;
  credential: Record<string, unknown> | null;
  signatureValid: boolean;
  revoked: boolean;
};

const memoryCache = new Map<string, { expiresAt: number; value: PublicCredential }>();
let demoCredential: PublicCredential | null = null;
let revocationList = createEmptyBitstring();

function cacheKey(code: string): string {
  return `codepro:verify:${code}`;
}

async function readCache(code: string): Promise<PublicCredential | null> {
  const config = getUpstashConfig();
  if (config) {
    const redis = new Redis({ url: config.url, token: config.token });
    const cached = await redis.get<PublicCredential>(cacheKey(code));
    return cached ?? null;
  }
  const local = memoryCache.get(code);
  if (!local || local.expiresAt < Date.now()) {
    memoryCache.delete(code);
    return null;
  }
  return local.value;
}

async function writeCache(code: string, value: PublicCredential): Promise<void> {
  const config = getUpstashConfig();
  if (config) {
    const redis = new Redis({ url: config.url, token: config.token });
    await redis.set(cacheKey(code), value, { ex: 300 });
    return;
  }
  memoryCache.set(code, { expiresAt: Date.now() + 300_000, value });
}

async function buildDemoCredential(): Promise<PublicCredential> {
  if (demoCredential) return demoCredential;

  const keys = await loadIssuerKeys();
  const origin = getURLOrigin();
  if ("error" in keys) {
    demoCredential = {
      verificationCode: "CP-DEMO-M0",
      status: "not_found",
      recipientName: null,
      achievementName: null,
      credential: null,
      signatureValid: false,
      revoked: false,
    };
    return demoCredential;
  }

  const salt = randomBytes(8).toString("hex");
  const identityHash = `sha256$${createHash("sha256").update(`demo-student:${salt}`).digest("hex")}`;
  const unsigned = buildUnsignedCredential({
    id: `${origin}credentials/CP-DEMO-M0`,
    issuerDid: keys.did,
    issuerName: "CodePro Academy",
    issuerUrl: origin.slice(0, -1),
    validFrom: "2026-12-31T00:00:00Z",
    recipientName: "Estudiante de demostración",
    identityHash,
    identitySalt: salt,
    achievementName: "Pensamiento computacional",
    achievementDescription:
      "Completó el Módulo 0: algoritmo, descomposición y máquina nocional.",
    criteria: "Aprobar las lecciones del Módulo 0 y su laboratorio introductorio.",
    alignments: [
      {
        type: "Alignment",
        targetName: "Programación",
        targetUrl: "https://joint-research-centre.ec.europa.eu/digcomp_en",
        targetFramework: "DigComp 3.0",
      },
      {
        type: "Alignment",
        targetName: "Software Development Fundamentals",
        targetUrl: "https://csed.acm.org/",
        targetFramework: "ACM/IEEE CS2023",
      },
      {
        type: "Alignment",
        targetName: "Programming/software development",
        targetUrl: "https://sfia-online.org/",
        targetFramework: "SFIA 9 PROG nivel 2",
      },
    ],
    evidenceUrl: `${origin}aprender/m0-pensamiento-computacional/algoritmo-y-descomposicion`,
    statusListIndex: 0,
    statusListUrl: `${origin}api/credentials/status-list`,
  });

  const signed = await signCredential(unsigned);
  if ("error" in signed) {
    demoCredential = {
      verificationCode: "CP-DEMO-M0",
      status: "not_found",
      recipientName: null,
      achievementName: null,
      credential: null,
      signatureValid: false,
      revoked: false,
    };
    return demoCredential;
  }

  const verified = await verifyCredentialSignature(signed);
  demoCredential = {
    verificationCode: "CP-DEMO-M0",
    status: "active",
    recipientName: "Estudiante de demostración",
    achievementName: "Pensamiento computacional",
    credential: signed,
    signatureValid: verified.verified,
    revoked: isRevoked(revocationList, 0),
  };
  return demoCredential;
}

export async function lookupPublicCredential(code: string): Promise<PublicCredential> {
  const cached = await readCache(code);
  if (cached) return cached;

  const admin = createAdminClient();
  if (admin) {
    const { data } = await admin.rpc("get_public_credential", { p_code: code });
    const row = Array.isArray(data) ? data[0] : data;
    if (row && typeof row === "object" && "ob3_jsonld" in row) {
      const credential = row.ob3_jsonld as Record<string, unknown>;
      const verified = await verifyCredentialSignature(credential);
      const status = row.status === "revoked" ? "revoked" : "active";
      const result: PublicCredential = {
        verificationCode: code,
        status,
        recipientName: null,
        achievementName: typeof credential.name === "string" ? credential.name : null,
        credential,
        signatureValid: verified.verified,
        revoked: status === "revoked",
      };
      await writeCache(code, result);
      return result;
    }
  }

  if (code === "CP-DEMO-M0") {
    const demo = await buildDemoCredential();
    await writeCache(code, demo);
    return demo;
  }

  const missing: PublicCredential = {
    verificationCode: code,
    status: "not_found",
    recipientName: null,
    achievementName: null,
    credential: null,
    signatureValid: false,
    revoked: false,
  };
  await writeCache(code, missing);
  return missing;
}

export function getRevocationList(): string {
  return revocationList;
}

export function revokeDemoCredential(): void {
  revocationList = createEmptyBitstring();
  demoCredential = null;
}
