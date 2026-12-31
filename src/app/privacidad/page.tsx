import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";

export const metadata = {
  title: "Política de Privacidad",
};

export default function PrivacidadPage() {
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
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Cumplimiento Ley 787 (Nicaragua) · GDPR (UE) · COPPA
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Política de Privacidad y Protección de Datos
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          En CodePro Academy recolectamos únicamente los datos mínimos necesarios para autenticar tu
          cuenta, sincronizar tu avance académico en la nube y emitir credenciales verificables Open
          Badges 3.0 bajo control exclusivo del estudiante.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">1. Datos tratados y finalidad</h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Nombre para mostrar, correo electrónico, progreso de lecciones, borradores de ejercicios
            e historial de envíos calificados. En las credenciales públicas verificables jamás
            exponemos tu correo en texto plano: utilizamos un hash SHA-256 con sal criptográfica
            conforme a Open Badges 3.0.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">
            2. Derechos ARCO, portabilidad y eliminación (Ley 787 y GDPR)
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Desde tu perfil puedes descargar una exportación completa en JSON de todos tus datos
            personales y solicitar la eliminación o anonimización inmediata de tu cuenta, eligiendo
            si deseas mantener vigentes tus credenciales emitidas o revocarlas en la lista pública.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">3. Protección a menores (COPPA)</h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            No desplegamos publicidad conductual ni vendemos datos de estudiantes a terceros. Los
            menores de 13 años deben contar con autorización verificable de madre, padre o tutor
            legal para crear una cuenta.
          </p>
        </section>
      </article>
    </main>
  );
}
