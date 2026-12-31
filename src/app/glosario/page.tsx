import { AppShell } from "@/components/layout/app-shell";
import { GlossaryPreview } from "@/components/landing/glossary-preview";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Glosario Vivo",
};

export default async function GlosarioPage() {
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
            Glosario Vivo · Español técnico
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Conceptos fundamentales con analogías y rigor real
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Cada término combina una definición precisa, una analogía cotidiana, su límite exacto y
            código real en Python 3.14, Java 25 y C# 14.
          </p>
        </div>

        <GlossaryPreview />
      </div>
    </AppShell>
  );
}
