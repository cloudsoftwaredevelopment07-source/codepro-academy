import { renderCertificatePdf } from "@/lib/credentials/pdf-certificate";
import { getURLOrigin } from "@/lib/auth/get-url";
import { lookupPublicCredential } from "@/lib/credentials/registry";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const credential = await lookupPublicCredential(code);
  if (credential.status === "not_found") {
    return Response.json({ error: "Credencial no encontrada." }, { status: 404 });
  }

  const pdf = await renderCertificatePdf({
    studentName: credential.recipientName ?? "Estudiante CodePro",
    achievement: credential.achievementName ?? "Competencia verificable",
    alignments: ["DigComp 3.0 · 3.4", "CS2023 SDF", "SFIA 9 PROG 2"],
    verificationCode: code,
    verifyUrl: `${getURLOrigin()}/verify/${code}`,
  });

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="codepro-${code}.pdf"`,
    },
  });
}
