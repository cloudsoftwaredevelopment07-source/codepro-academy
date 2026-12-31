// @vitest-environment node
import { describe, expect, it } from "vitest";
import { BADGE_TEMPLATES, DEMO_CREDENTIAL_CODE } from "@/lib/credentials/catalog";
import { buildLinkedInAddCertificationUrl } from "@/lib/credentials/linkedin";
import {
  OB3_CONTEXT_URL,
  VC_V2_CONTEXT_URL,
  issueOb3Credential,
  verifyOb3Credential,
} from "@/lib/credentials/ob3-issuer";
import { renderCertificatePdfBuffer } from "@/lib/credentials/pdf-certificate";
import {
  bakeOpenBadgePng,
  extractOpenBadgeFromPng,
  generateBadgePngBase,
} from "@/lib/credentials/png-baking";

describe("H5: Open Badges 3.0, Ed25519, PNG iTXt, PDF QR y LinkedIn", () => {
  const template0 = BADGE_TEMPLATES[0]!;
  const template1 = BADGE_TEMPLATES[1]!;

  it("emite una credencial OB 3.0 / W3C VC 2.0 con @context exacto, validFrom, hash salado y SFIA 9 PROG N2+", async () => {
    const issued = await issueOb3Credential({
      template: template0,
      verificationCode: DEMO_CREDENTIAL_CODE,
      recipientEmail: "estudiante@codepro.academy",
      origin: "https://codepro-academy.vercel.app",
    });

    expect(issued.credential["@context"][0]).toBe(VC_V2_CONTEXT_URL);
    expect(issued.credential["@context"][1]).toBe(OB3_CONTEXT_URL);
    expect(issued.credential.validFrom).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(issued.identityHash).toMatch(/^sha256\$[a-f0-9]{64}$/);
    expect(issued.credential.credentialSubject.identifier[0]?.salt).toBe(issued.salt);

    const sfia = issued.credential.credentialSubject.achievement.alignment.find((a) =>
      a.targetFramework.includes("SFIA"),
    );
    expect(sfia?.targetCode).toMatch(/^PROG-L[2-7]/);

    expect(issued.signed).toBe(true);
    const verified = await verifyOb3Credential(
      issued.credential,
      "https://codepro-academy.vercel.app",
    );
    expect(verified.verified).toBe(true);
  });

  it("hornea y extrae el chunk PNG iTXt con palabra clave openbadgecredential", async () => {
    const issued = await issueOb3Credential({
      template: template1,
      verificationCode: "cp-test-png-01",
      recipientEmail: "dev@codepro.academy",
      origin: "https://codepro-academy.vercel.app",
    });

    const basePng = generateBadgePngBase(192, template1.accentHex);
    const baked = bakeOpenBadgePng(basePng, issued.credential);
    const extracted = extractOpenBadgeFromPng(baked);

    expect(extracted).not.toBeNull();
    expect(extracted?.id).toBe(issued.credential.id);
  });

  it("genera un certificado PDF válido con @react-pdf/renderer y QR sin Puppeteer", async () => {
    const pdf = await renderCertificatePdfBuffer({
      recipientName: "Sofía Mendoza",
      template: template0,
      verificationCode: DEMO_CREDENTIAL_CODE,
      verifyUrl: `https://codepro-academy.vercel.app/verify/${DEMO_CREDENTIAL_CODE}`,
      issuedAtIso: "2026-06-15T00:00:00Z",
      issuerDid: "did:web:codepro-academy.vercel.app",
    });

    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.byteLength).toBeGreaterThan(2000);
  });

  it("construye el enlace oficial de LinkedIn para agregar certificación", () => {
    const url = buildLinkedInAddCertificationUrl({
      name: template0.name,
      verificationCode: DEMO_CREDENTIAL_CODE,
      verifyUrl: `https://codepro-academy.vercel.app/verify/${DEMO_CREDENTIAL_CODE}`,
      issuedAtIso: "2026-06-15T00:00:00Z",
    });
    expect(url).toContain("https://www.linkedin.com/profile/add");
    expect(url).toContain("startTask=CERTIFICATION_NAME");
    expect(url).toContain("organizationName=CodePro+Academy");
  });
});
