import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/auth/require-user";
import { getCatalog, getExercises, getGlossary } from "@/lib/content/repository";

export const metadata = { title: "Administración" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const catalog = getCatalog();
  return (
    <AppShell>
      <h1 className="text-3xl font-bold">Panel de autoría</h1>
      <p className="mt-2 text-slate-700">
        Vista protegida para revisar el currículo, la salud del sistema y el contenido
        validado con Zod.
      </p>
      <ul className="mt-6 grid gap-3 md:grid-cols-3">
        <li className="rounded-2xl bg-white p-4">Rutas: {catalog.tracks.length}</li>
        <li className="rounded-2xl bg-white p-4">Módulos: {catalog.modules.length}</li>
        <li className="rounded-2xl bg-white p-4">Lecciones: {catalog.lessons.length}</li>
        <li className="rounded-2xl bg-white p-4">Términos: {getGlossary().terms.length}</li>
        <li className="rounded-2xl bg-white p-4">Ejercicios: {getExercises().items.length}</li>
      </ul>
      <p className="mt-4">
        <a className="text-teal-800 underline" href="/api/health">
          Ver salud del sistema
        </a>
      </p>
    </AppShell>
  );
}
