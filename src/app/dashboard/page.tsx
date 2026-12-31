import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { isMissingRelationError, loadProfile } from "@/lib/auth/profile";
import { requireUser } from "@/lib/auth/require-user";
import { getCatalog } from "@/lib/content/repository";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Panel" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const catalog = getCatalog();
  const supabase = await createClient();
  const loaded = await loadProfile(user);

  let continueHref = "/aprender/m0-pensamiento-computacional/algoritmo-y-descomposicion";
  let continueLabel = "Empieza por el Módulo 0";

  if (supabase) {
    const { data, error } = await supabase
      .from("user_lesson_progress")
      .select("lesson_id, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data?.lesson_id) {
      const lesson = catalog.lessons.find((item) => item.id === data.lesson_id);
      if (lesson) {
        continueHref = `/aprender/${lesson.moduleSlug}/${lesson.slug}`;
        continueLabel = `Continuar: ${lesson.title}`;
      }
    } else if (error && !isMissingRelationError(error)) {
      const fallback = await supabase
        .from("user_progress")
        .select("lesson_slug, last_activity_at")
        .eq("user_id", user.id)
        .order("last_activity_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const lessonSlug = fallback.data?.lesson_slug;
      if (lessonSlug) {
        const lesson = catalog.lessons.find(
          (item) => item.id === lessonSlug || item.slug === lessonSlug,
        );
        if (lesson) {
          continueHref = `/aprender/${lesson.moduleSlug}/${lesson.slug}`;
          continueLabel = `Continuar: ${lesson.title}`;
        }
      }
    }
  }

  return (
    <AppShell schemaMissing={loaded.schemaMissing}>
      <h1 className="text-3xl font-bold">
        Hola{loaded.profile.full_name ? `, ${loaded.profile.full_name}` : ", tu panel de aprendizaje"}
      </h1>
      <p className="mt-2 text-slate-700">
        Retoma la última lección, revisa el avance por ruta y abre tus insignias.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link href={continueHref}>{continueLabel}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/aprender">Ver catálogo</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/certificados">Ver insignias</Link>
        </Button>
      </div>
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {catalog.tracks.map((track) => (
          <article key={track.slug} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">{track.title}</h2>
            <p className="mt-2 text-sm text-slate-700">{track.description}</p>
            <p className="mt-3 text-sm font-medium text-teal-800">
              {catalog.modules.filter((courseModule) => courseModule.trackSlug === track.slug).length}{" "}
              módulos
            </p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
