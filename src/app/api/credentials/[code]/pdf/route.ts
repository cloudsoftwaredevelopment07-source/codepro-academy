import { NextResponse, type NextRequest } from "next/server";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { buildDidWebId } from "@/lib/credentials/did";
import { renderCertificatePdfBuffer } from "@/lib/credentials/pdf-certificate";
import { getPublicCredentialByCode } from "@/lib/credentials/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ code: string }>;

export async function GET(request: NextRequest, { params }: { params: Params }) {
  const { code } = await params;
  const origin = originFromIncomingRequest(request);
  const record = await getPublicCredentialByCode(code, origin);

  if (!record) {
    return NextResponse.json({ error: "Credencial no encontrada." }, { status: 404 });
  }

  const verifyUrl = `${origin}/verify/${record.verificationCode}`;
  const pdfBuffer = await renderCertificatePdfBuffer({
    recipientName: record.recipientDisplayName,
    template: record.template,
    verificationCode: record.verificationCode,
    verifyUrl,
    issuedAtIso: record.issuedAt,
    issuerDid: buildDidWebId(origin),
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="codepro-${record.verificationCode}.pdf"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
