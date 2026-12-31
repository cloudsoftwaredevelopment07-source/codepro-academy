import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { getOptionalUser } from "@/lib/auth/require-user";
import { loadProfile } from "@/lib/auth/profile";
import { getCatalog } from "@/lib/content/repository";

export const metadata = { title: "Aprender" };
export const dynamic = "force-dynamic";

export default async function LearnPage() {
  const user = await getOptionalUser();
  const catalog = getCatalog();
  const loaded = user ? await loadProfile(user) : null;

  return (
    <AppShell signedIn={Boolean(user)} schemaMissing={loaded?.schemaMissing ?? false}>
      <h1 className="text-3xl font-bold">Catálogo de aprendizaje</h1>
      <p className="mt-2 text-slate-700">
        Recorre rutas, módulos, secciones y lecciones. Cada lección sigue el ciclo PRIMM.
      </p>
      <div className="mt-8 space-y-8">
        {catalog.tracks.map((track) => (
          <section key={track.slug}>
            <h2 className="text-2xl font-semibold">{track.title}</h2>
            <p className="mt-1 text-slate-700">{track.description}</p>
            <div className="mt-4 grid gap-4">
              {catalog.modules
                .filter((courseModule) => courseModule.trackSlug === track.slug)
                .map((courseModule) => (
                  <article key={courseModule.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm font-semibold text-teal-800">{courseModule.code}</p>
                    <h3 className="text-xl font-semibold">{courseModule.title}</h3>
                    <p className="mt-2 text-sm text-slate-700">{courseModule.summary}</p>
                    <div className="mt-4">
                      <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                        Sección: Contenido
                      </h4>
                      <ul className="mt-3 space-y-2">
                        {catalog.lessons
                          .filter((lesson) => lesson.moduleSlug === courseModule.slug)
                          .map((lesson) => (
                            <li key={lesson.id}>
                              <Link
                                href={`/aprender/${courseModule.slug}/${lesson.slug}`}
                                className="inline-flex min-h-11 items-center text-teal-800 underline"
                              >
                                {lesson.title}
                              </Link>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
