import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";

export const metadata = {
  title: "Términos de Uso",
};

export default function TerminosPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-5 py-12">
      <div className="flex items-center justify-between">
        <Link href="/">
          <BrandLogo />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Volver al inicio
        </Link>
      </div>

      <article className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Términos de Uso</h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Al utilizar CodePro Academy aceptas emplear los laboratorios interactivos y motores de
          ejecución con fines exclusivamente educativos, respetando los límites de tasa y la
          integridad de las evaluaciones automáticas.
        </p>
        <section className="space-y-2">
          <h2 className="text-base font-semibold">Integridad académica</h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Los intentos de eludir suites de pruebas ocultas (por ejemplo, forzar salidas prematuras
            del proceso o inspeccionar el entorno de calificación) invalidan el envío y se registran
            para mantener la credibilidad de las certificaciones emitidas.
          </p>
        </section>
      </article>
    </main>
  );
}
