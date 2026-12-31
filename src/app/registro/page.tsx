import { PublicHeader } from "@/components/layout/public-header";
import { RegisterForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Crear cuenta" };

export default function RegisterPage() {
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-md px-4 py-10">
        <h1 className="text-3xl font-bold">Crear cuenta</h1>
        <p className="mt-2 text-slate-700">
          El registro pide año de nacimiento y consentimiento informado. La cuenta
          autónoma requiere 16 años o más.
        </p>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
