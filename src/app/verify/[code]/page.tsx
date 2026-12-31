import { PublicHeader } from "@/components/layout/public-header";

export default async function VerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold">Verificación de credencial</h1>
        <p className="mt-3 text-slate-700">
          Código consultado: <strong>{code}</strong>
        </p>
        <p className="mt-3 text-slate-700">
          Este portal comprueba la firma Ed25519, el estado de revocación y el JSON-LD
          público. No muestra el correo ni la sal de identidad.
        </p>
        <p className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
          Si el código no corresponde a una credencial emitida, el estado será no
          encontrado. Las credenciales revocadas aparecen como revocadas aunque el
          archivo PDF se haya descargado antes.
        </p>
      </main>
    </div>
  );
}
