/**
 * @vitest-environment node
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { assertOb3Shape, buildUnsignedCredential, OB_CONTEXT, VC_CONTEXT } from "@/lib/credentials/ob3-builder";
import { bakeCredentialPng, extractCredentialPng } from "@/lib/credentials/png-baker";
import { buildLinkedInAddUrl } from "@/lib/credentials/linkedin";
import { createEmptyBitstring, isRevoked, setRevoked } from "@/lib/credentials/bitstring";
import { renderCertificatePdf } from "@/lib/credentials/pdf-certificate";
import { signCredential, verifyCredentialSignature } from "@/lib/credentials/signer";

describe("Open Badges 3.0", () => {
  const unsigned = buildUnsignedCredential({
    id: "https://example.test/credentials/1",
    issuerDid: "did:web:localhost:3000",
    issuerName: "CodePro Academy",
    issuerUrl: "https://example.test",
    validFrom: "2026-12-31T00:00:00Z",
    recipientName: "Ana Pérez",
    identityHash: "sha256$abc",
    identitySalt: "sal",
    achievementName: "Módulo 0",
    achievementDescription: "Pensamiento computacional",
    criteria: "Completar las lecciones del módulo 0.",
    alignments: [
      {
        type: "Alignment",
        targetName: "Programación",
        targetUrl: "https://example.test/digcomp",
        targetFramework: "DigComp 3.0",
      },
    ],
    evidenceUrl: "https://example.test/evidence/1",
    statusListIndex: 1,
    statusListUrl: "https://example.test/api/credentials/status-list",
  });

  it("respeta el esquema OB 3.0", () => {
    expect(assertOb3Shape(unsigned)).toEqual([]);
    expect(unsigned["@context"]).toEqual([VC_CONTEXT, OB_CONTEXT]);
    expect(unsigned.validFrom).toBe("2026-12-31T00:00:00Z");
  });

  it("firma y detecta alteración de un carácter", async () => {
    const signed = await signCredential(unsigned);
    expect("error" in signed).toBe(false);
    if ("error" in signed) return;
    const ok = await verifyCredentialSignature(signed);
    expect(ok.verified).toBe(true);
    const tampered = { ...signed, name: "Módulo X" };
    const bad = await verifyCredentialSignature(tampered);
    expect(bad.verified).toBe(false);
  });

  it("hornea y extrae el JSON-LD en PNG iTXt", () => {
    const png = readFileSync(join(process.cwd(), "public/icons/icon-192.png"));
    const baked = bakeCredentialPng(png, JSON.stringify(unsigned));
    expect(extractCredentialPng(baked)).toContain("OpenBadgeCredential");
  });

  it("revoca mediante Bitstring Status List", () => {
    const encoded = setRevoked(createEmptyBitstring(), 3, true);
    expect(isRevoked(encoded, 3)).toBe(true);
    expect(isRevoked(encoded, 2)).toBe(false);
  });

  it("genera un PDF válido y una URL de LinkedIn", async () => {
    const pdf = await renderCertificatePdf({
      studentName: "Ana Pérez",
      achievement: "Módulo 0",
      alignments: ["DigComp 3.0"],
      verificationCode: "ABC",
      verifyUrl: "https://example.test/verify/ABC",
    });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const url = buildLinkedInAddUrl({
      name: "Módulo 0",
      issueYear: 2026,
      issueMonth: 12,
      certId: "ABC",
      certUrl: "https://example.test/verify/ABC",
    });
    expect(url).toContain("organizationName=CodePro+Academy");
    expect(url).toContain("certId=ABC");
  });
});
