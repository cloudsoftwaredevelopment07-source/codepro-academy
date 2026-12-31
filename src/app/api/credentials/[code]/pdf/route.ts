import { renderCertificatePdf } from "@/lib/credentials/pdf-certificate";
import { getURLOrigin } from "@/lib/auth/get-url";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const pdf = await renderCertificatePdf({
    studentName: "Estudiante CodePro",
    achievement: "Competencia verificable",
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
