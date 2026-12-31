import { PublicHeader } from "@/components/layout/public-header";
import { lookupPublicCredential } from "@/lib/credentials/registry";

export const dynamic = "force-dynamic";

export default async function VerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const result = await lookupPublicCredential(code);

  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold">Verificación de credencial</h1>
        <p className="mt-3 text-slate-700">
          Código consultado: <strong>{code}</strong>
        </p>
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          {result.status === "not_found" ? (
            <p>No encontramos una credencial pública con ese código.</p>
          ) : (
            <>
              <p>
                Estado:{" "}
                <strong>{result.revoked || result.status === "revoked" ? "revocada" : "activa"}</strong>
              </p>
              <p className="mt-2">Competencia: {result.achievementName ?? "Credencial CodePro"}</p>
              <p className="mt-2">
                Firma Ed25519: {result.signatureValid ? "válida" : "no válida"}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Este portal no muestra el correo ni la sal de identidad.
              </p>
              {result.credential ? (
                <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-50">
                  {JSON.stringify(result.credential, null, 2)}
                </pre>
              ) : null}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
