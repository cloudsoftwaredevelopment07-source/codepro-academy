import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LessonLab } from "@/components/lab/lesson-lab";
import { loadProfile } from "@/lib/auth/profile";
import { getOptionalUser } from "@/lib/auth/require-user";
import { getCatalog, getExercises, getGlossary, getLesson } from "@/lib/content/repository";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ moduleSlug: string; lessonSlug: string }>;
}) {
  const user = await getOptionalUser();
  const { moduleSlug, lessonSlug } = await params;
  const lesson = getLesson(moduleSlug, lessonSlug);
  if (!lesson) notFound();
  const catalog = getCatalog();
  const moduleItem = catalog.modules.find((item) => item.slug === moduleSlug);
  const glossary = getGlossary().terms.filter((term) => lesson.glossarySlugs.includes(term.slug));
  const exercise = getExercises().items.find((item) => item.slug === lesson.primm.make.exerciseSlug);
  const loaded = user ? await loadProfile(user) : null;

  return (
    <AppShell signedIn={Boolean(user)} schemaMissing={loaded?.schemaMissing ?? false}>
      <p className="text-sm font-semibold text-teal-800">{moduleItem?.code}</p>
      <h1 className="text-3xl font-bold">{lesson.title}</h1>
      <p className="mt-2 text-slate-600">{lesson.estimatedMinutes} minutos estimados</p>
      <p className="mt-1 text-sm text-slate-600">Sección: {moduleItem?.title}</p>
      <div className="mt-6">
        <LessonLab lesson={lesson} glossary={glossary} exercise={exercise ?? null} />
      </div>
    </AppShell>
  );
}
