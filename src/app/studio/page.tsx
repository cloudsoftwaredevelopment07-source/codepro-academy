import { AppShell } from "@/components/layout/app-shell";
import { CodeStudioIde } from "@/components/studio/code-studio-ide";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "CodePro Studio — IDE Multi-Archivo",
};

export default async function StudioPage() {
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
      fullBleed
    >
      <CodeStudioIde userId={user?.id ?? null} />
    </AppShell>
  );
}
