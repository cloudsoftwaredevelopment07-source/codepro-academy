import { NextResponse } from "next/server";
import { lookupPublicCredential } from "@/lib/credentials/registry";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const result = await lookupPublicCredential(code);
  if (result.status === "not_found" || !result.credential) {
    return NextResponse.json({ error: "Credencial no encontrada." }, { status: 404 });
  }
  return NextResponse.json({
    verificationCode: result.verificationCode,
    status: result.status,
    signatureValid: result.signatureValid,
    credential: result.credential,
  });
}
