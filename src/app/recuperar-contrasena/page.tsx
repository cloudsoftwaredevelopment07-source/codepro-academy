import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecoveryForm } from "@/components/auth/auth-forms";
import { BrandLogo } from "@/components/brand/logo";

export const metadata = {
  title: "Recuperar contraseña",
};

export default function RecuperarContrasenaPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <BrandLogo />
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl shadow-black/40 sm:p-8">
          <div className="mb-5 space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Recuperar acceso
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Escribe tu correo registrado y te enviaremos un enlace seguro para definir una nueva
              contraseña.
            </p>
          </div>

          <RecoveryForm />

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Volver a iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
