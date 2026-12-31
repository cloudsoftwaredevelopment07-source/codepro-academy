import { AppShell } from "@/components/layout/app-shell";
import { CurriculumCatalog } from "@/components/learn/curriculum-catalog";
import { LESSONS_BY_SLUG, MODULES } from "@/content";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Currículo interactivo",
};

export default async function AprenderPage() {
  const user = await getAuthenticatedUser();
  const loaded = user ? await loadProfile(user) : null;
  const profile = loaded?.profile ?? null;
  const summary = await getStudentProgressSummary(user?.id ?? null);

  return (
    <AppShell
      user={
        user
          ? {
              id: user.id,
              email: user.email ?? "",
              fullName: profile?.full_name ?? user.email?.split("@")[0] ?? "Estudiante",
            }
          : null
      }
      completedLessonSlugs={summary.completedSlugs}
    >
      <div className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Currículo M0 → M7
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ruta completa de programación profesional
          </h1>
          <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
            Filtra por ecosistema, revisa tu progreso por módulo y abre cualquier lección para
            practicar con Ondas Semánticas, PRIMM y laboratorio de código en vivo.
          </p>
        </div>

        <CurriculumCatalog
          modules={MODULES}
          lessonsBySlug={LESSONS_BY_SLUG}
          completedSlugs={summary.completedSlugs}
        />
      </div>
    </AppShell>
  );
}
