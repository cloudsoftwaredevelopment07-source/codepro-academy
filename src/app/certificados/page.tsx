import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/require-user";
import { buildLinkedInAddUrl } from "@/lib/credentials/linkedin";
import { lookupPublicCredential } from "@/lib/credentials/registry";
import { getURLOrigin } from "@/lib/auth/get-url";

export const metadata = { title: "Certificados" };
export const dynamic = "force-dynamic";

export default async function CertificatesPage() {
  await requireUser();
  const demoCode = "CP-DEMO-M0";
  const credential = await lookupPublicCredential(demoCode);
  const linkedIn = buildLinkedInAddUrl({
    name: credential.achievementName ?? "Pensamiento computacional CodePro",
    issueYear: 2026,
    issueMonth: 12,
    certId: demoCode,
    certUrl: `${getURLOrigin()}/verify/${demoCode}`,
  });

  return (
    <AppShell>
      <h1 className="text-3xl font-bold">Tus certificados</h1>
      <p className="mt-2 text-slate-700">
        Descarga el JSON-LD firmado, el PDF con código QR y añade la credencial a LinkedIn.
      </p>
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold">
          {credential.achievementName ?? "Billetera de competencias"}
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          Estado: {credential.status === "active" ? "activa" : credential.status}. Firma:{" "}
          {credential.signatureValid ? "válida" : "pendiente de clave de emisor"}.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            className="inline-flex min-h-11 items-center rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white"
            href={`/verify/${demoCode}`}
          >
            Abrir verificación pública
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold"
            href={`/api/credentials/${demoCode}`}
          >
            Descargar JSON-LD
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold"
            href={`/api/credentials/${demoCode}/pdf`}
          >
            Descargar PDF
          </Link>
          <a
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold"
            href={linkedIn}
          >
            Agregar a LinkedIn
          </a>
        </div>
      </article>
    </AppShell>
  );
}
