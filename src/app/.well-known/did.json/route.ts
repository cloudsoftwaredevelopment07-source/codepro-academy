import { NextResponse } from "next/server";
import { loadIssuerKeys } from "@/lib/credentials/keys";

export async function GET() {
  const keys = await loadIssuerKeys();
  if ("error" in keys) {
    return NextResponse.json(
      { error: keys.error },
      { status: 503 },
    );
  }

  const publicKey = await keys.keyPair.export({ publicKey: true, includeContext: true });
  return NextResponse.json({
    "@context": ["https://www.w3.org/ns/did/v1", "https://w3id.org/security/multikey/v1"],
    id: keys.did,
    verificationMethod: [
      {
        ...publicKey,
        id: keys.keyId,
        controller: keys.did,
      },
    ],
    assertionMethod: [keys.keyId],
  });
}
