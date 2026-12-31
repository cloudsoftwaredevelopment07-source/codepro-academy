import { NextResponse } from "next/server";
import { getRevocationList } from "@/lib/credentials/registry";
import { getURLOrigin } from "@/lib/auth/get-url";

export async function GET() {
  return NextResponse.json({
    "@context": ["https://www.w3.org/ns/credentials/v2"],
    type: ["VerifiableCredential", "BitstringStatusListCredential"],
    issuer: `${getURLOrigin()}`,
    credentialSubject: {
      type: "BitstringStatusList",
      statusPurpose: "revocation",
      encodedList: getRevocationList(),
    },
  });
}
