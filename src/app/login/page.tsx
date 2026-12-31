import { PublicHeader } from "@/components/layout/public-header";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Entrar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-md px-4 py-10">
        <h1 className="text-3xl font-bold">Entrar a CodePro Academy</h1>
        <p className="mt-2 text-slate-700">
          Usa Google o tu correo para continuar tu ruta de aprendizaje.
        </p>
        {params.error === "config" ? (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Falta configurar Supabase en el entorno de despliegue.
          </p>
        ) : null}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <LoginForm next={params.next} />
        </div>
      </main>
    </div>
  );
}
