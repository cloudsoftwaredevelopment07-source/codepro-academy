import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/require-user";
import { buildLinkedInAddUrl } from "@/lib/credentials/linkedin";
import { getURLOrigin } from "@/lib/auth/get-url";

export const metadata = { title: "Certificados" };
export const dynamic = "force-dynamic";

export default async function CertificatesPage() {
  await requireUser();
  const demoCode = "CP-DEMO-M0";
  const linkedIn = buildLinkedInAddUrl({
    name: "Pensamiento computacional CodePro",
    issueYear: 2026,
    issueMonth: 12,
    certId: demoCode,
    certUrl: `${getURLOrigin()}/verify/${demoCode}`,
  });

  return (
    <AppShell>
      <h1 className="text-3xl font-bold">Tus certificados</h1>
      <p className="mt-2 text-slate-700">
        Cuando completes los criterios de un módulo, aquí podrás descargar el JSON-LD,
        el PNG horneado, el PDF con código QR y añadir la credencial a LinkedIn.
      </p>
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold">Billetera de competencias</h2>
        <p className="mt-2 text-sm text-slate-700">
          Las credenciales reales se emiten al aprobar los laboratorios. Mientras tanto
          puedes abrir el portal público de verificación con un código.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="inline-flex min-h-11 items-center rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white" href={`/verify/${demoCode}`}>
            Abrir verificación pública
          </Link>
          <a className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold" href={linkedIn}>
            Agregar a LinkedIn
          </a>
        </div>
      </article>
    </AppShell>
  );
}
