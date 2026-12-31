import { NextResponse, type NextRequest } from "next/server";
import { originFromIncomingRequest } from "@/lib/auth/get-url";
import { bakeOpenBadgePng, generateBadgePngBase } from "@/lib/credentials/png-baking";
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

  const basePng = generateBadgePngBase(256, record.template.accentHex);
  const bakedPng = bakeOpenBadgePng(basePng, record.credentialJson);

  return new NextResponse(new Uint8Array(bakedPng), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="codepro-badge-${record.verificationCode}.png"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
