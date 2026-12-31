import { NextResponse, type NextRequest } from "next/server";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { buildIssuerDidDocument } from "@/lib/credentials/did";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = originFromIncomingRequest(request);
  const didDoc = await buildIssuerDidDocument(origin);
  return NextResponse.json(didDoc, {
    headers: {
      "Content-Type": "application/did+ld+json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
