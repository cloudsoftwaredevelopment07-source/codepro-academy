import { NextResponse } from "next/server";
import { createEmptyBitstring } from "@/lib/credentials/bitstring";
import { getURLOrigin } from "@/lib/auth/get-url";

export async function GET() {
  return NextResponse.json({
    "@context": ["https://www.w3.org/ns/credentials/v2"],
    type: ["VerifiableCredential", "BitstringStatusListCredential"],
    issuer: `${getURLOrigin()}`,
    credentialSubject: {
      type: "BitstringStatusList",
      statusPurpose: "revocation",
      encodedList: createEmptyBitstring(),
    },
  });
}
