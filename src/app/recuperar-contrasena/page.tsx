import { PublicHeader } from "@/components/layout/public-header";
import { RecoverForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Recuperar contraseña" };

export default function RecoverPage() {
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-md px-4 py-10">
        <h1 className="text-3xl font-bold">Recuperar contraseña</h1>
        <p className="mt-2 text-slate-700">
          Te enviaremos un enlace si el correo está registrado.
        </p>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <RecoverForm />
        </div>
      </main>
    </div>
  );
}
