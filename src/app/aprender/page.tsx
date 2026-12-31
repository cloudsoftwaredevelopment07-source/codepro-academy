import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/require-user";
import { getCatalog } from "@/lib/content/repository";

export const metadata = { title: "Aprender" };
export const dynamic = "force-dynamic";

export default async function LearnPage() {
  await requireUser();
  const catalog = getCatalog();

  return (
    <AppShell>
      <h1 className="text-3xl font-bold">Catálogo de aprendizaje</h1>
      <p className="mt-2 text-slate-700">
        Recorre módulos, secciones y lecciones. Cada lección sigue el ciclo PRIMM.
      </p>
      <div className="mt-8 space-y-8">
        {catalog.tracks.map((track) => (
          <section key={track.slug}>
            <h2 className="text-2xl font-semibold">{track.title}</h2>
            <p className="mt-1 text-slate-700">{track.description}</p>
            <div className="mt-4 grid gap-4">
              {catalog.modules
                .filter((module) => module.trackSlug === track.slug)
                .map((module) => (
                  <article key={module.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm font-semibold text-teal-800">{module.code}</p>
                    <h3 className="text-xl font-semibold">{module.title}</h3>
                    <p className="mt-2 text-sm text-slate-700">{module.summary}</p>
                    <ul className="mt-3 space-y-2">
                      {catalog.lessons
                        .filter((lesson) => lesson.moduleSlug === module.slug)
                        .map((lesson) => (
                          <li key={lesson.id}>
                            <Link
                              href={`/aprender/${module.slug}/${lesson.slug}`}
                              className="inline-flex min-h-11 items-center text-teal-800 underline"
                            >
                              {lesson.title}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
