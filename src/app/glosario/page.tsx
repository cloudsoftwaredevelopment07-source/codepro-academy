import { GlossaryCatalog } from "@/components/glossary/glossary-catalog";
import { AppShell } from "@/components/layout/app-shell";
import { GLOSSARY_TERMS } from "@/content";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Glosario Vivo",
};

type SearchParams = Promise<{ q?: string }>;

export default async function GlosarioPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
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
            Glosario Vivo · {GLOSSARY_TERMS.length} términos en español
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Conceptos fundamentales con analogías, límites y código real
          </h1>
          <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
            Busca instantáneamente en español (sin preocuparte por tildes) y compara cada concepto
            entre Python 3.14, Java 25 LTS y C# 14.
          </p>
        </div>

        <GlossaryCatalog terms={GLOSSARY_TERMS} initialQuery={params.q ?? ""} />
      </div>
    </AppShell>
  );
}
