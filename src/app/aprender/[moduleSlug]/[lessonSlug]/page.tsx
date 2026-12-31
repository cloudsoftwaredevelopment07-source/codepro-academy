import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LessonInteractiveLab } from "@/components/learn/lesson-interactive-lab";
import { getGlossaryTermsForLesson, getLessonByRoute } from "@/content";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

type Params = Promise<{ moduleSlug: string; lessonSlug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { moduleSlug, lessonSlug } = await params;
  const resolved = getLessonByRoute(moduleSlug, lessonSlug);
  if (!resolved) {
    return { title: "Lección no encontrada" };
  }
  return {
    title: `${resolved.lesson.title} · ${resolved.module.code}`,
    description: resolved.lesson.subtitle,
  };
}

export default async function LessonPage({ params }: { params: Params }) {
  const { moduleSlug, lessonSlug } = await params;
  const resolved = getLessonByRoute(moduleSlug, lessonSlug);
  if (!resolved) {
    notFound();
  }

  const user = await getAuthenticatedUser();
  const loaded = user ? await loadProfile(user) : null;
  const profile = loaded?.profile ?? null;
  const summary = await getStudentProgressSummary(user?.id ?? null);
  const glossaryTerms = getGlossaryTermsForLesson(resolved.lesson);
  const initialCompleted = summary.completedSlugs.includes(resolved.lesson.slug);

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
      <LessonInteractiveLab
        curriculumModule={resolved.module}
        sectionTitle={resolved.sectionTitle}
        lesson={resolved.lesson}
        glossaryTerms={glossaryTerms}
        index={resolved.index}
        total={resolved.total}
        previous={resolved.previous}
        next={resolved.next}
        initialCompleted={initialCompleted}
        isAuthenticated={Boolean(user)}
      />
    </AppShell>
  );
}
