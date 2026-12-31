import { gzipSync } from "node:zlib";
import { NextResponse, type NextRequest } from "next/server";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { buildDidWebId } from "@/lib/credentials/did";
import { VC_V2_CONTEXT_URL } from "@/lib/credentials/ob3-issuer";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function GET(request: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const origin = originFromIncomingRequest(request);
  const did = buildDidWebId(origin);

  // Bitstring mínimo de 16 KB (131,072 posiciones) inicializado en 0 conforme W3C Bitstring Status List v1.0
  const bitstring = Buffer.alloc(16 * 1024, 0);
  const encodedList = `u${gzipSync(bitstring).toString("base64url")}`;

  return NextResponse.json(
    {
      "@context": [VC_V2_CONTEXT_URL],
      id: `${origin}/api/credentials/status-list/${id}`,
      type: ["VerifiableCredential", "BitstringStatusListCredential"],
      issuer: did,
      validFrom: "2026-01-01T00:00:00Z",
      credentialSubject: {
        id: `${origin}/api/credentials/status-list/${id}#list`,
        type: "BitstringStatusList",
        statusPurpose: "revocation",
        encodedList,
      },
    },
    {
      headers: {
        "Content-Type": "application/vc+ld+json; charset=utf-8",
        "Cache-Control": "public, max-age=60",
      },
    },
  );
}
